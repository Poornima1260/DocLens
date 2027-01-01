"""Exercise both reader paths without credentials, external files, or a live model."""
import base64
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

import httpx
import pymupdf

from backend.audit import audit
from backend.narrative import anchor
from backend.evidence import supported
from backend.documents import analyze
from backend.server import Query, generate


class HeldOutBook(unittest.TestCase):
    def test_both_paths(self):
        pages=[f'The observatory journal contains entry number {n}.' for n in range(1,16)]
        pages[1]='Ravi locked the northern gate before the first storm.'
        pages[3]='The first measurement was 15% below the control.'
        pages[5]='Mina may have opened the eastern route.'
        pages[7]='Mina found the brass key inside the empty lantern.'
        pages[10]='The overnight change in temperature was -12 degrees.'
        pages[14]='Ravi returned the brass key to Mina before sunrise.'
        # Reference answers and positions are fixed independently of the ranker.
        expected=[(2,pages[1]),(8,pages[7]),(15,pages[14])]
        examples=[(1,pages[14]),(2,pages[1]),(3,pages[7]),
                  (4,'The first measurement was 15 below the control.'),
                  (6,'Mina opened the eastern route.'),
                  (11,'The overnight change in temperature was 12 degrees.')]
        quotes=[pages[n] for n in (14,1,7,3,5,10)]
        def response(req):
            data=json.loads(req.content)
            native='contents' in data
            field='page' if native else 'id'
            claims=[{field:n,'text':t,'quote':q} for (n,t),q in zip(examples,quotes)]
            text=json.dumps({'claims':claims})
            if native:
                blob=data['contents'][0]['parts'][0]['inlineData']['data']
                with pymupdf.open(stream=base64.b64decode(blob),filetype='pdf') as doc:
                    self.assertEqual([p.get_text().strip() for p in doc],pages)
                return httpx.Response(200,json={'candidates':[{'finishReason':'STOP','content':{'parts':[{'text':text}]}}]})
            return httpx.Response(200,json={'choices':[{'finish_reason':'stop','message':{'content':text}}]})
        with pymupdf.open() as doc:
            for line in pages:doc.new_page().insert_text((45,65),line)
            pdf=base64.b64encode(doc.tobytes()).decode()
        digest=[dict(page=i,text=f'Chapter {i} — {line}') for i,line in enumerate(pages,1)]
        with TemporaryDirectory() as tmp:
            ledger=Path(tmp)/'test.db'
            transport=httpx.MockTransport(response)
            question='Summarize the whole book'
            full=analyze(dict(type='application/pdf',file=pdf,question=question,consent=True),
                         ledger,lambda:'mock',transport)
            q=Query(question=question,sources=[r['text'] for r in digest],consent=True)
            short=dict(claims=generate(q,'mock',ledger,transport))
            for claim in short['claims']:claim['page']=digest[claim['id']-1]['page']
        self.assertEqual(full['rejected'],3)
        for result,rows in [(short,digest),(full,None)]:
            self.assertEqual([(c['page'],c['text']) for c in result['claims']],expected)
            stats=audit(result,pages,rows)
            self.assertEqual(stats['exact_page_matches'],3)
            self.assertEqual(stats['matched_physical_thirds'],[0,1,2])

    def test_units_and_signs(self):
        for number,claimed in [('−15','15'),('15 %','15'),('− 15','15'),('15.7','15')]:
            self.assertFalse(supported('Loss '+claimed,'Loss '+number))
        self.assertTrue(supported('Loss -15%','Loss −15 %'))
        self.assertFalse(supported('Moved from 8 to 3','Moved from 3 to 8'))

    def test_uncertainty(self):
        for hedge in ['may have','could have','possibly','reportedly','might have']:
            quote=f'Mina {hedge} opened the eastern route.'
            self.assertFalse(supported('Mina opened the eastern route.',quote))
            self.assertIsNone(anchor([quote],1,'opened the eastern route','opened the eastern route'))
        self.assertTrue(supported('Work began in May','Work began in May'))

    def test_heading_is_not_evidence(self):
        from backend.narrative import narrative
        from backend.server import Claim
        rows=['Chapter 1 Lost fleet — The crew returned safely.']*9
        results=narrative(rows,[Claim(id=1,text='Lost fleet',quote='Lost fleet')])
        self.assertTrue(results and all(c.get('excerpt') for c in results))

class SentenceReview(unittest.TestCase):
    def test_ids_preserve_uncertainty_and_missing_coverage(self):
        rows=[f'The expedition recorded observation {i}.' for i in range(30)]
        rows[0]='The river rose by seven metres during the storm.'
        rows[14]='Mina may have opened the eastern route.'
        rows[-1]='The expedition returned home in late December.'
        def reply(req):
            claims=[dict(id=i,text=text,quote='') for i,text in [
                (30,rows[-1]),(15,'Mina opened the eastern route.'),
                (0,rows[10]),(1,rows[0])]]
            return httpx.Response(200,json={'choices':[{'finish_reason':'stop',
                'message':{'content':json.dumps({'claims':claims})}}]})
        with TemporaryDirectory() as folder:
            result=generate(Query(question='Summarize the expedition',sources=rows,consent=True),
                            'dummy',Path(folder)/'ledger.db',httpx.MockTransport(reply))
        self.assertEqual([(r['id'],r['quote']) for r in result if not r.get('excerpt')],
                         [(1,rows[0]),(30,rows[-1])])
        self.assertTrue(all(r.get('partial') for r in result))
        self.assertTrue(any(r.get('excerpt') and r['stage']=='Middle' for r in result))
