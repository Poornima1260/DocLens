import os
import unittest
from backend.evidence import supported
from backend.narrative import anchor
from backend.server import create, HOST


class Retrieval(unittest.TestCase):
    def setUp(self):
        self.client = create().test_client()
        self.headers = {'Origin': 'http://'+HOST, 'X-DocLens': 'reader', 'Host': HOST}

    def test_access_is_not_action(self):
        quote = 'Lena retained the right of visiting the museum.'
        self.assertFalse(supported('Lena continued visiting the museum.', quote))
        self.assertTrue(supported(quote, quote))

    def test_typography_restores_original(self):
        source = 'Mira·s report lists twelve cases.'
        self.assertEqual(anchor([source], 1, source.replace('·', "'"), source), (1, source))

    def test_private_and_bounded(self):
        data = dict(question='Who wrote it?', rows=['A passage']*97)
        self.assertEqual(self.client.post('/rank', json=data, headers={'Host':HOST}).status_code,403)
        self.assertEqual(self.client.post('/rank', json=data, headers=self.headers).status_code,400)

    @unittest.skipUnless(os.getenv('DOCLENS_MINILM'), 'Optional local weights')
    def test_paraphrases(self):
        rows = ['The author is Mira Patel.', 'Tickets cost twelve euros.',
                'The train departs at noon.']
        for index, q in enumerate(['Who wrote the novel?', 'How much is admission?',
                                   'When does the railway service leave?']):
            res = self.client.post('/rank', headers=self.headers, json=dict(question=q, rows=rows))
            self.assertEqual(res.json['indices'][0], index, res.json)
            self.assertIn('no-store', res.headers['Cache-Control'])
