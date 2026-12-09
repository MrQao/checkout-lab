"""Local .env settings. Never return the key to the browser or evaluate env text."""
import json
import os
from pathlib import Path
import re
import tempfile
import threading

MODELS = {'deepseek-flash', 'deepseek-v4-pro'}
LOCK = threading.RLock()


def read_settings(path):
    result = {'key': '', 'model': 'deepseek-flash'}
    with LOCK:
        try:
            lines = Path(path).read_text().splitlines()
        except FileNotFoundError:
            return result
        for line in lines:
            name, sep, raw = line.strip().partition('=')
            if not sep or name not in {'DEEPSEEK_API_KEY', 'DEEPSEEK_MODEL'}:
                continue
            raw = raw.strip()
            try:
                value = json.loads(raw) if raw.startswith('"') else raw
            except ValueError:
                continue
            if name == 'DEEPSEEK_API_KEY' and isinstance(value, str) and (not value or re.fullmatch(r'[^\s]{8,256}', value)):
                result['key'] = value
            elif name == 'DEEPSEEK_MODEL' and isinstance(value, str) and value in MODELS:
                result['model'] = value
    return result


def save_settings(path, payload):
    if not isinstance(payload, dict) or set(payload) - {'key', 'model', 'clear'}:
        raise ValueError('设置格式不正确。')
    if 'clear' in payload and payload['clear'] is not True:
        raise ValueError('清除设置格式不正确。')
    if 'model' in payload and (not isinstance(payload['model'], str) or payload['model'] not in MODELS):
        raise ValueError('聊天模型不受支持。')
    if 'key' in payload and (not isinstance(payload['key'], str) or not re.fullmatch(r'[^\s]{8,256}', payload['key'])):
        raise ValueError('Key 格式不正确，请重新粘贴。')
    path = Path(path)
    with LOCK:
        settings = read_settings(path)
        if 'key' in payload:
            settings['key'] = payload['key']
        if payload.get('clear'):
            settings['key'] = ''
        settings['model'] = payload.get('model', settings['model'])
        try:
            lines = path.read_text().splitlines()
        except FileNotFoundError:
            lines = []
        lines = [line for line in lines if line.strip().partition('=')[0] not in {'DEEPSEEK_API_KEY', 'DEEPSEEK_MODEL'}]
        lines += ['DEEPSEEK_API_KEY=' + json.dumps(settings['key']), 'DEEPSEEK_MODEL=' + json.dumps(settings['model'])]
        fd, temporary = tempfile.mkstemp(prefix='.env-', dir=path.parent)
        try:
            with os.fdopen(fd, 'w', encoding='utf-8') as out:
                out.write('\n'.join(lines) + '\n')
            os.chmod(temporary, 0o600)
            os.replace(temporary, path)
        finally:
            if os.path.exists(temporary):
                os.unlink(temporary)
    return {'configured': bool(settings['key']), 'model': settings['model'], 'storage': 'env'}
