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

    def test_embedding_boundaries(self):
        for batch in [[],[' '],['x']*97,['x'*601]]:
            response=self.client.post('/embed',headers=self.headers,json={'rows':batch})
            self.assertEqual(response.status_code,400)
        self.assertEqual(self.client.post('/embed',headers={'Host':HOST},json={'rows':['test']}).status_code,403)

    @unittest.skipUnless(os.getenv('DOCLENS_MINILM'), 'Optional local weights')
    def test_dense_passage_tail(self):
        import numpy as np
        rows=['a '*260+'train arrives at noon','a '*260+'meeting canceled']
        res=self.client.post('/embed',headers=self.headers,json={'rows':rows})
        self.assertEqual(res.status_code,200)
        self.assertIn('no-store',res.headers['Cache-Control'])
        vectors=np.frombuffer(res.data,dtype='<f4').reshape(2,384)
        self.assertTrue(np.allclose(np.linalg.norm(vectors,axis=1),1))
        self.assertFalse(np.allclose(vectors[0],vectors[1]))
