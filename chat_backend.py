"""DeepSeek relay. Keys are request-scoped and never stored or logged."""
import json
import re
import socket
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

MODELS = {'deepseek-flash', 'deepseek-v4-pro'}


def validate_payload(payload):
    if not isinstance(payload, dict) or payload.get('model') not in MODELS:
        raise ValueError('聊天模型不受支持。')
    messages = payload.get('messages')
    if not isinstance(messages, list) or not 2 <= len(messages) <= 17:
        raise ValueError('聊天记录格式不正确。')
    result, total = [], 0
    for index, message in enumerate(messages):
        if not isinstance(message, dict):
            raise ValueError('聊天内容格式不正确。')
        role, content = message.get('role'), message.get('content')
        allowed = {'system'} if index == 0 else {'user', 'assistant'}
        if role not in allowed or not isinstance(content, str) or not content.strip() or len(content) > (24000 if index == 0 else 6000):
            raise ValueError('聊天内容格式不正确或过长。')
        total += len(content)
        result.append({'role': role, 'content': content})
    if total > 70000 or result[-1]['role'] != 'user':
        raise ValueError('请缩短对话后重新发送。')
    return {'model': payload['model'], 'messages': result, 'max_tokens': 1800,
            'stream': False, 'thinking': {'type': 'disabled'}}


def relay_chat(payload, authorization, opener=urlopen):
    if not re.fullmatch(r'Bearer [^\s]{8,256}', authorization):
        return 401, {'error': '请先在小窗设置中填入 DeepSeek API Key。'}
    try:
        body = validate_payload(payload)
    except ValueError as exc:
        return 400, {'error': str(exc)}
    request = Request('https://api.deepseek.com/chat/completions',
                      data=json.dumps(body, ensure_ascii=False).encode(),
                      headers={'Content-Type': 'application/json', 'Authorization': authorization}, method='POST')
    try:
        with opener(request, timeout=85) as response:
            data = json.loads(response.read(256 * 1024))
        choice = data.get('choices', [{}])[0]
        content = choice.get('message', {}).get('content')
        if not isinstance(content, str) or not content.strip():
            return 502, {'error': 'DeepSeek 没有返回正文，请再试一次。'}
        return 200, {'content': content[:24000], 'truncated': choice.get('finish_reason') == 'length'}
    except HTTPError as exc:
        messages = {401: 'DeepSeek Key 无效，请检查后重新配置。', 402: 'DeepSeek 余额不足，请充值后再试。',
                    429: 'DeepSeek 请求较多，请稍后重试。', 400: '模型或请求不受支持，请检查模型设置。'}
        return exc.code if exc.code in {401, 402, 429} else 502, {'error': messages.get(exc.code, 'DeepSeek 暂时不可用，请稍后重试。')}
    except (URLError, OSError, socket.timeout):
        return 504, {'error': '连接 DeepSeek 超时或中断。可以手动重试，不会自动重复请求。'}
    except (ValueError, TypeError, IndexError, AttributeError):
        return 502, {'error': 'DeepSeek 返回格式异常，请稍后重试。'}
