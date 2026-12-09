"""Local-only learning workspace and fixed-project Codex queue bridge."""
import argparse
import hashlib
import hmac
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import threading
import webbrowser
from chat_backend import relay_chat
from local_settings import read_settings, save_settings
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PROJECT_THREAD = '01a1f80c-7358-7d10-8783-0b828d2a1d60'
ROOT = Path(__file__).resolve().parent
MAX_BODY = 128 * 1024


def queue_assignment(prompt, executable, runner=subprocess.run):
    result = runner([executable, 'queue', '--thread', PROJECT_THREAD, '--message', prompt, '--resume'],
                    cwd=str(ROOT.parent), capture_output=True, text=True, timeout=25)
    if result.returncode:
        raise RuntimeError('Codex 未确认入队。请先打开项目会话并检查本机 Codex 是否可用。')
    # CLI documents that resume failure still exits successfully. Never claim model completion.
    warning = 'warn' in (result.stdout + result.stderr).lower()
    return {'queued': True, 'needsOpen': warning,
            'message': '本段作业已加入项目会话队列。' + ('请打开该会话查看是否已开始评审。' if warning else '请到项目会话查看 GPT 的评审。')}


def make_handler(executable, csrf, env_path=None):
    env_path = Path(env_path) if env_path is not None else ROOT / ".env"
    requests = {}
    lock = threading.Lock()

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(ROOT / 'dist'), **kwargs)

        def log_message(self, fmt, *args):
            # Do not log learner text or command output.
            pass

        def end_headers(self):
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('Content-Security-Policy', "frame-ancestors 'self'" if self.path.startswith('/drawio/') else "frame-ancestors 'none'")
            super().end_headers()

        def json_response(self, code, value):
            body = json.dumps(value, ensure_ascii=False).encode()
            self.send_response(code)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def valid_host(self):
            return self.headers.get('Host') in {f'127.0.0.1:{self.server.server_port}', f'localhost:{self.server.server_port}'}

        def do_GET(self):
            if not self.valid_host():
                return self.json_response(403, {'error': '仅允许本机访问。'})
            if self.path == '/api/chat-settings':
                try:
                    saved = read_settings(env_path)
                    return self.json_response(200, {'configured': bool(saved['key']), 'model': saved['model'], 'storage': 'env'})
                except OSError:
                    return self.json_response(500, {'error': 'Cannot read local settings.'})
            if self.path == '/api/assignment-config':
                return self.json_response(200, {'csrf': csrf, 'threadId': PROJECT_THREAD})
            if self.path.startswith('/api/'):
                return self.json_response(404, {'error': '不存在的接口。'})
            super().do_GET()

        def do_chat(self):
            if self.headers.get_content_type() != 'application/json':
                return self.json_response(415, {'error': '请求格式错误。'})
            try:
                size = int(self.headers.get('Content-Length', '0'))
                if not 0 < size <= MAX_BODY:
                    return self.json_response(413, {'error': '聊天内容过长，请开启新对话。'})
                payload = json.loads(self.rfile.read(size))
            except (ValueError, TypeError, UnicodeDecodeError):
                return self.json_response(400, {'error': '聊天请求格式不正确。'})
            authorization = self.headers.get('Authorization', '')
            if not authorization:
                try:
                    saved = read_settings(env_path)
                except OSError:
                    return self.json_response(500, {'error': 'Cannot read local settings.'})
                if saved['key']:
                    authorization = 'Bearer ' + saved['key']
            code, result = relay_chat(payload, authorization)
            try:
                self.json_response(code, result)
            except (BrokenPipeError, ConnectionResetError):
                pass  # The learner stopped waiting or closed the panel.

        def do_POST(self):
            origin = self.headers.get('Origin')
            expected = {f'http://127.0.0.1:{self.server.server_port}', f'http://localhost:{self.server.server_port}'}
            token = self.headers.get('X-Assignment-CSRF', '')
            if not self.valid_host() or origin not in expected or not hmac.compare_digest(token, csrf):
                return self.json_response(403, {'error': '请在本地学习网站中点击提交。'})
            if self.path == '/api/chat-settings':
                if self.headers.get_content_type() != 'application/json':
                    return self.json_response(415, {'error': 'Invalid settings format.'})
                try:
                    size = int(self.headers.get('Content-Length', '0'))
                    if not 0 < size <= 2048:
                        raise ValueError('Settings too large.')
                    result = save_settings(env_path, json.loads(self.rfile.read(size)))
                except (ValueError, TypeError, UnicodeDecodeError):
                    return self.json_response(400, {'error': 'Key or model settings are invalid.'})
                except OSError:
                    return self.json_response(500, {'error': 'Unable to save local .env settings.'})
                return self.json_response(200, result)
            if self.path == '/api/chat':
                return self.do_chat()
            if self.path != '/api/assignments':
                return self.json_response(404, {'error': '不存在的接口。'})
            if self.headers.get_content_type() != 'application/json':
                return self.json_response(415, {'error': '请求格式错误。'})
            try:
                size = int(self.headers.get('Content-Length', '0'))
                if not 0 < size <= MAX_BODY:
                    return self.json_response(413, {'error': '本段内容过长，请拆成更小的作业。'})
                payload = json.loads(self.rfile.read(size))
                if not isinstance(payload, dict):
                    raise ValueError()
                prompt, request_id = payload.get('prompt'), payload.get('requestId')
                if not isinstance(prompt, str) or not prompt.strip() or len(prompt) > 30000 or not isinstance(request_id, str) or not 1 <= len(request_id) <= 80:
                    raise ValueError()
                if set(payload) != {'prompt', 'requestId'}:
                    raise ValueError()
            except (ValueError, TypeError, UnicodeDecodeError):
                return self.json_response(400, {'error': '请填写有效的小作业内容。'})
            digest = hashlib.sha256(prompt.encode()).hexdigest()
            with lock:
                prior = requests.get(request_id)
                if prior:
                    if prior['digest'] != digest:
                        return self.json_response(409, {'error': '请求编号冲突，未再次提交。'})
                    return self.json_response(prior['code'], prior['result'])
                if len(requests) >= 1000:
                    return self.json_response(429, {'error': '本次服务提交数量已达上限，请重新启动学习工作台。'})
                requests[request_id] = {'digest': digest, 'code': 409, 'result': {'error': '提交正在处理或结果待核对，请查看项目会话。', 'uncertain': True}}
            try:
                result = queue_assignment(prompt, executable)
                code = 200
            except subprocess.TimeoutExpired:
                result, code = {'error': '提交处理超时，结果未知。请先到项目会话核对，勿重复提交。', 'uncertain': True}, 504
            except (RuntimeError, OSError) as exc:
                result, code = {'error': str(exc) if isinstance(exc, RuntimeError) else '无法启动本机 Codex，请重新打开应用后再试。'}, 502
            with lock:
                requests[request_id] = {'digest': digest, 'code': code, 'result': result}
            self.json_response(code, result)

    return Handler


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=4173)
    parser.add_argument('--open', action='store_true')
    args = parser.parse_args()
    codex = shutil.which('codex')
    bundled = '/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex'
    if not codex and os.path.isfile(bundled):
        codex = bundled
    if not codex:
        raise SystemExit('未找到本机 Codex。请先打开已安装的 Codex/ChatGPT 桌面应用。')
    server = ThreadingHTTPServer(('127.0.0.1', args.port), make_handler(codex, secrets.token_urlsafe(32)))
    print(f'学习工作台：http://127.0.0.1:{args.port}', flush=True)
    print('指导按钮会打开本项目新对话并预填内容；关闭此窗口会停止本地页面服务。', flush=True)
    if args.open:
        webbrowser.open(f'http://127.0.0.1:{args.port}')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
