"""Check the packaged reader without starting a service or contacting Gemini."""
import unittest

from backend.server import HOST, create


class ReaderLayout(unittest.TestCase):
    def test_local_assets(self):
        client = create().test_client()
        for path, fragment in [
            ('/', b'/desktop.js'),
            ('/desktop.js', b'offerGemini'),
            ('/reader.js', b'const Reader'),
            ('/site.css', b'body'),
        ]:
            with self.subTest(path=path), client.get('http://' + HOST + path) as response:
                self.assertEqual(response.status_code, 200)
                self.assertIn(fragment, response.data)

    def test_backend_source_is_not_public(self):
        client = create().test_client()
        for path in ['/server.py', '/backend/server.py', '/_headers', '/package.json']:
            with self.subTest(path=path), client.get('http://' + HOST + path) as response:
                self.assertEqual(response.status_code, 404)
