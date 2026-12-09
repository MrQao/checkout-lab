import http.client
import json
import subprocess
import threading
import tempfile
from pathlib import Path
import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch
from http.server import ThreadingHTTPServer
import local_server as app


class QueueTests(unittest.TestCase):
    def test_fixed_thread_and_literal_text(self):
        runner = Mock(return_value=SimpleNamespace(returncode=0, stdout='', stderr=''))
        text = '我的答案 $(echo bad) --thread other'
        self.assertTrue(app.queue_assignment(text, '/codex', runner)['queued'])
        argv = runner.call_args.args[0]
        self.assertEqual(argv, ['/codex', 'queue', '--thread', app.PROJECT_THREAD, '--message', text, '--resume'])
        self.assertNotIn('shell', runner.call_args.kwargs)

    def test_resume_warning_does_not_claim_review_complete(self):
        runner = Mock(return_value=SimpleNamespace(returncode=0, stdout='', stderr='Warning: resume unavailable'))
        self.assertTrue(app.queue_assignment('作业', '/codex', runner)['needsOpen'])
        runner.return_value.returncode = 1
        with self.assertRaises(RuntimeError):
            app.queue_assignment('作业', '/codex', runner)


class BridgeTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.env_path = Path(self.directory.name) / '.env'
        self.server = ThreadingHTTPServer(('127.0.0.1', 0), app.make_handler('/codex', 'test-token', self.env_path))
        self.worker = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.worker.start()
        self.origin = f'http://127.0.0.1:{self.server.server_port}'

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.worker.join()
        self.directory.cleanup()

    def post(self, payload, origin=None, token='test-token', path='/api/assignments', authorization=''):
        c = http.client.HTTPConnection('127.0.0.1', self.server.server_port)
        c.request('POST', path, json.dumps(payload), {'Content-Type':'application/json', 'Origin':origin or self.origin, 'X-Assignment-CSRF':token, 'Authorization':authorization})
        response = c.getresponse()
        result = response.status, json.loads(response.read())
        c.close()
        return result

    @patch.object(app, 'relay_chat')
    def test_chat_endpoint_checks_origin_and_forwards_key_without_storing(self, relay):
        relay.return_value = (200, {'content': '讲解', 'truncated': False})
        payload = {'model': 'deepseek-flash', 'messages': []}
        self.assertEqual(self.post(payload, path='/api/chat', authorization='Bearer test-key')[0], 200)
        relay.assert_called_once_with(payload, 'Bearer test-key')
        relay.reset_mock()
        self.assertEqual(self.post(payload, path='/api/chat', origin='https://other.example')[0], 403)
        self.assertEqual(self.post(payload, path='/api/chat', token='wrong')[0], 403)
        relay.assert_not_called()

    @patch.object(app, 'relay_chat')
    def test_env_persistence_metadata_chat_and_clear(self, relay):
        self.env_path.write_text('OTHER_SETTING=keep\n')
        secret = 'dummy-key-for-test-only'
        status, saved = self.post({'key': secret, 'model': 'deepseek-v4-pro'}, path='/api/chat-settings')
        self.assertEqual(status, 200)
        self.assertTrue(saved['configured'])
        self.assertNotIn(secret, json.dumps(saved))
        self.assertEqual(self.env_path.stat().st_mode & 0o777, 0o600)
        self.assertEqual(app.read_settings(self.env_path)['key'], secret)
        self.assertIn('OTHER_SETTING=keep', self.env_path.read_text())
        c = http.client.HTTPConnection('127.0.0.1', self.server.server_port)
        c.request('GET', '/api/chat-settings')
        response = c.getresponse()
        metadata = json.loads(response.read()); c.close()
        self.assertTrue(metadata['configured'])
        self.assertNotIn(secret, json.dumps(metadata))
        relay.return_value = (200, {'content': 'ok'})
        payload = {'model': 'deepseek-v4-pro', 'messages': []}
        self.assertEqual(self.post(payload, path='/api/chat')[0], 200)
        relay.assert_called_once_with(payload, 'Bearer ' + secret)
        self.assertEqual(self.post({'clear': True}, path='/api/chat-settings')[0], 200)
        self.assertEqual(app.read_settings(self.env_path)['key'], '')
        self.assertNotIn(secret, self.env_path.read_text())

    def test_env_rejects_foreign_writes_invalid_key_and_bad_model(self):
        endpoint = '/api/chat-settings'
        self.assertEqual(self.post({'key': 'dummy-test-key'}, path=endpoint, origin='https://other.example')[0], 403)
        self.assertEqual(self.post({'key': 'dummy-test-key'}, path=endpoint, token='wrong')[0], 403)
        for payload in ({'key': 'bad\nkey'}, {'model': []}, {'clear': False}, {'key': 'x'}):
            self.assertEqual(self.post(payload, path=endpoint)[0], 400)
        self.assertFalse(self.env_path.exists())

    @patch.object(app, 'queue_assignment')
    def test_submission_and_idempotency(self, queue):
        queue.return_value = {'queued':True, 'message':'queued'}
        payload = {'prompt':'我的小作业', 'requestId':'one'}
        self.assertEqual(self.post(payload)[0], 200)
        self.assertEqual(self.post(payload)[0], 200)
        queue.assert_called_once_with('我的小作业', '/codex')
        self.assertEqual(self.post({**payload, 'prompt':'其他内容'})[0], 409)

    @patch.object(app, 'queue_assignment')
    def test_rejects_external_origins_and_arbitrary_targets(self, queue):
        payload = {'prompt':'我的小作业', 'requestId':'one'}
        self.assertEqual(self.post(payload, origin='https://external.example')[0], 403)
        self.assertEqual(self.post(payload, token='wrong')[0], 403)
        self.assertEqual(self.post({**payload, 'threadId':'another'})[0], 400)
        self.assertEqual(self.post({**payload, 'prompt':''})[0], 400)
        queue.assert_not_called()

    @patch.object(app, 'queue_assignment', side_effect=subprocess.TimeoutExpired('codex', 25))
    def test_timeout_is_uncertain_and_not_retried(self, queue):
        payload = {'prompt':'我的小作业', 'requestId':'timeout'}
        self.assertEqual(self.post(payload), (504, {'error':'提交处理超时，结果未知。请先到项目会话核对，勿重复提交。', 'uncertain':True}))
        self.post(payload)
        self.assertEqual(queue.call_count, 1)


if __name__ == '__main__':
    unittest.main()
