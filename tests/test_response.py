import unittest
from backend.documents import parse_claims, Blocked

class ResponseTests(unittest.TestCase):
    def test_split(self):
        parts=[dict(thought=True,text='ignore'),dict(text='```json\n{"cl'),dict(text='aims":[{"page":3}]}\n```')]
        self.assertEqual(parse_claims(parts),[dict(page=3)])

    def test_reject_incomplete_or_wrong_shape(self):
        for text in ['{"claims":[', '{"claims":[1]}','prefix {"claims":[]}']:
            with self.assertRaises(Blocked):
                parse_claims([dict(text=text)])

class BookOverviewTests(unittest.TestCase):
    def test_cross_page_quote_is_only_an_excerpt(self):
        from backend.documents import review_overview
        pages=['The committee met on Monday to examine the new proposal',
               'and deferred its final decision until Friday.']
        quote=' '.join(pages)
        claim=dict(page=1,quote=quote,text='The committee approved the new proposal.')
        result=review_overview(pages,[claim],True)
        item=result['claims'][0]
        self.assertTrue(item['excerpt'])
        self.assertEqual((item['page'],item['endPage'],item['text']),(1,2,quote))
        self.assertIn('Opening',result['missing'])
        self.assertFalse(review_overview(pages,[dict(claim,quote=quote.replace('Friday','Sunday'))],True)['claims'])

    def test_only_text_books_use_numbered_pages(self):
        from backend.documents import analyze
        import base64, httpx, json, pymupdf, tempfile
        from pathlib import Path
        with pymupdf.open() as pdf:
            for n in range(30):
                pdf.new_page().insert_textbox((40,40,500,700),f'Chapter {n+1}\n'+'The council funded the west crossing. '*12)
            encoded=base64.b64encode(pdf.tobytes()).decode()
        requests=[]
        def capture(req):
            requests.append(json.loads(req.content)['contents'][0]['parts'])
            return httpx.Response(200,json={'candidates':[{'finishReason':'STOP','content':{'parts':[{'text':'{"claims":[]}'}]}}]})
        with tempfile.TemporaryDirectory() as tmp:
            for q in ['Summarize the book','Summarize the diagrams']:
                analyze(dict(file=encoded,type='application/pdf',consent=True,question=q),Path(tmp)/'usage.db',lambda:'test',httpx.MockTransport(capture))
        pages=json.loads(requests[0][0]['text'])['pages']
        self.assertEqual([p['page'] for p in pages],list(range(1,31)))
        self.assertIn('Chapter 30',pages[-1]['text'])
        self.assertIn('inlineData',requests[1][0])
