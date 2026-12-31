"""Offline regressions. No credential, hosted requests or private fixtures."""
import json,tempfile,unittest
from pathlib import Path
import httpx
from backend.evidence import supported
from backend.server import generate,Query

class EvidenceTests(unittest.TestCase):
    def test_negation(self):
        self.assertFalse(supported("Orion was approved","Orion was not approved"))
    def test_amount(self):
        self.assertFalse(supported("Orion paid 610 euros","Orion paid 160 euros"))
    def test_entity(self):
        self.assertFalse(supported("Vega received approval","Orion received approval"))
    def test_file(self):
        self.assertFalse(supported("File B approved Orion","File A approved Orion"))
    def test_reversal(self):
        self.assertFalse(supported("Orion budget increased","Orion budget decreased"))
    def answer(self,sources,claims):
        def response(req):
            answer=json.dumps({'claims':[dict(text=t,id=i,quote='') for i,t in claims]})
            return httpx.Response(200,json={'choices':[{'finish_reason':'stop','message':{'content':answer}}]})
        with tempfile.TemporaryDirectory() as tmp:
            return generate(Query(question='Summarize',sources=sources,consent=True),'mock',
                Path(tmp)/'usage.sqlite',httpx.MockTransport(response))
    def test_book_coverage(self):
        sources=[f'Chapter {i} — The group visited village {i}.' for i in range(1,123)]
        fallback=self.answer(sources,[(i,'An unsupported event') for i in range(1,9)])
        self.assertEqual([fallback[0]['id'],fallback[-1]['id']],[1,122])
        self.assertTrue(all(x['quote']==sources[x['id']-1] for x in fallback))
        good=self.answer(sources,[(n,f'The group visited village {n}.') for n in (1,61,122)])
        self.assertEqual([r['id'] for r in good],[1,61,122])
        self.assertTrue(all('visited' in r['text'] for r in good))
    def test_compare(self):
        src=['File A: Orion budget 420 euros','File B: Orion budget 480 euros','File C: Vega budget 600 euros']
        results=self.answer(src,[(1,'Orion budget 420 euros'),(2,'Orion budget 480 euros'),(3,'Orion budget 600 euros')])
        self.assertEqual([r['id'] for r in results],[1,2])
