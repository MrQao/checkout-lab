import io
import json
import unittest
from urllib.error import HTTPError, URLError
from chat_backend import relay_chat, validate_payload

class ChatTests(unittest.TestCase):
    def payload(self):
        return {'model': 'deepseek-flash', 'messages': [{'role': 'system', 'content': '先讲解'}, {'role': 'user', 'content': '订单是什么？'}]}

    def test_key_required(self):
        self.assertEqual(relay_chat(self.payload(), '')[0], 401)

    def test_fixed_endpoint_and_answer(self):
        def opener(request, timeout):
            self.assertEqual(request.full_url, 'https://api.deepseek.com/chat/completions')
            self.assertEqual(json.loads(request.data)['thinking']['type'], 'disabled')
            return io.BytesIO(json.dumps({'choices': [{'message': {'content': '购买记录'}, 'finish_reason': 'stop'}]}).encode())
        self.assertEqual(relay_chat(self.payload(), 'Bearer test-key-not-real', opener), (200, {'content': '购买记录', 'truncated': False}))

    def test_safe_errors(self):
        for code in (401, 402, 429, 500):
            def opener(request, timeout):
                raise HTTPError(request.full_url, code, 'secret', {}, None)
            status, result = relay_chat(self.payload(), 'Bearer test-key-not-real', opener)
            self.assertGreaterEqual(status, 400)
            self.assertNotIn('secret', str(result))
        def failed(request, timeout):
            raise URLError('secret')
        self.assertEqual(relay_chat(self.payload(), 'Bearer test-key-not-real', failed)[0], 504)

    def test_bad_role_and_size(self):
        bad = self.payload(); bad['messages'][1]['role'] = 'system'
        with self.assertRaises(ValueError): validate_payload(bad)
        bad = self.payload(); bad['messages'][1]['content'] = 'x' * 6001
        self.assertEqual(relay_chat(bad, 'Bearer test-key-not-real')[0], 400)

if __name__ == '__main__': unittest.main()
