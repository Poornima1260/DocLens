import unittest,tempfile,base64,json,httpx,pymupdf
from pathlib import Path
from book19 import anchor,narrative
from native17 import analyze
from reader17_host import Claim

class Narrative(unittest.TestCase):
    def setUp(self):
        self.src=[f'The keeper recorded observation number {i} at dawn.' for i in range(1,31)]
    def test_clustered_ids(self):
        result=narrative(self.src,[Claim(id=n,text='Mira discovered treasure',quote='') for n in range(1,9)])
        self.assertEqual([result[0]['id'],result[-1]['id']],[1,30])
        self.assertTrue(all(c['excerpt'] and c['partial'] for c in result))
    def test_reordered_anchors(self):
        result=narrative(self.src,[Claim(id=i,text=self.src[n],quote=self.src[n]) for i,n in enumerate([28,2,15],1)])
        self.assertEqual([c['id'] for c in result],[3,16,29])
        self.assertTrue(all(c['quote']==self.src[c['id']-1] for c in result))
    def test_duplicate(self):
        self.assertIsNone(anchor(self.src+[self.src[0]],3,self.src[0],self.src[0]))
    def test_inverted(self):
        self.assertIsNone(anchor(['Ada rescued Mira in the harbor.'],1,'Ada rescued Mira in the harbor.','Mira rescued Ada in the harbor.'))
    def test_clipped_negation(self):
        self.assertIsNone(anchor(['The group was not approved by the panel.'],1,'approved by the panel','approved by the panel'))
    def test_partial(self):
        c=Claim(id=1,text=self.src[0],quote=self.src[0])
        result=narrative(self.src,[c])
        self.assertTrue(result[0]['partial'])
        self.assertFalse(result[0].get('excerpt'))
        self.assertEqual(result[-1]['stage'],'Closing')
    def test_native(self):
        with pymupdf.open() as doc:
            for text in self.src:doc.new_page().insert_text((50,60),text)
            raw=base64.b64encode(doc.tobytes()).decode()
        def reply(req):
            answer=dict(claims=[dict(page=1,text=self.src[29],quote=self.src[29]),dict(page=2,text='Fabricated fact',quote='unsupported quotation')])
            return httpx.Response(200,json={'candidates':[{'finishReason':'STOP','content':{'parts':[{'text':json.dumps(answer)}]}}]})
        with tempfile.TemporaryDirectory() as tmp:
            result=analyze(dict(consent=True,type='application/pdf',file=raw,question='Summarize this book'),Path(tmp)/'test.db',lambda:'mock',httpx.MockTransport(reply))
        self.assertEqual(result['claims'][0]['page'],30)
        self.assertEqual(result['missing'],['Opening','Middle'])
        self.assertEqual(result['rejected'],1)
