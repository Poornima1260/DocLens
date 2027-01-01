import unittest,tempfile,base64,json,httpx,pymupdf
from pathlib import Path
from backend.narrative import anchor,narrative
from backend.documents import analyze
from backend.server import Claim

from backend.audit import audit

class Narrative(unittest.TestCase):
    def test_fallback_is_not_generated(self):
        rows=[dict(page=1,text='Chapter 1 — A storm began.')]
        r=dict(claims=[dict(id=1,page=1,quote=rows[0]['text'],excerpt=True)])
        stats=audit(r,['A storm began.'],rows)
        self.assertTrue(r['claims'][0]['page_match'])
        self.assertEqual(stats['generated'],0)
        self.assertEqual(stats['matched_physical_thirds'],[])
        self.assertEqual(stats['status'],'no_generated_summary')
    def test_heading_alone_is_not_digest_evidence(self):
        rows=[dict(page=1,text='Chapter I — A storm began.')]
        result=dict(claims=[dict(id=1,page=1,quote='Chapter I')])
        stats=audit(result,['Chapter I A storm began.'],rows)
        self.assertEqual(stats['exact_page_matches'],0)

    def test_unlabelled_excerpt_keeps_its_text(self):
        source='At dawn — a storm began.'
        result=dict(claims=[dict(id=1,page=1,quote=source,excerpt=True)])
        audit(result,['a storm began.'],[dict(page=1,text=source)])
        self.assertFalse(result['claims'][0]['page_match'])
        audit(result,[source],[dict(page=1,text=source)])
        self.assertTrue(result['claims'][0]['page_match'])

    def test_misattributed_page(self):
        r=dict(claims=[dict(id=1,page=2,quote='A storm began.')])
        stats=audit(r,['A storm began.','A storm began.'],[dict(page=1,text='A storm began.')])
        self.assertEqual(stats['exact_page_matches'],0)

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
    def test_clipped_values(self):
        for full,short in [('150','15'),('15.75','15'),('15%','15'),('1500','150')]:
            claim='Orion received '+short
            self.assertIsNone(anchor(['Orion received '+full],1,claim,claim))
        self.assertEqual(anchor(['Orion received 150.'],1,'Orion received 150','Orion received 150')[0],1)
    def test_clipped_adverb(self):
        for prefix in ['did not actually', "didn’t ever", 'could never quite']:
            self.assertIsNone(anchor(['Ada '+prefix+' reach the harbor.'],1,'reach the harbor','reach the harbor'))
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

class MiddleEvidence(unittest.TestCase):
    def test_condition_and_speaker_qualification(self):
        for prefix in ('If the pier opens, ', 'I dare say ', 'I suspect '):
            claim='Mira will visit the station.'
            source=prefix+claim
            self.assertIsNone(anchor([source],1,source,claim))
            self.assertIsNone(anchor([source],1,claim,claim))
            self.assertEqual(anchor([source],1,source,source),(1,source))

    def test_middle_omission_uses_only_originals(self):
        rows=[f'The log recorded observation {i}.' for i in range(30)]
        rows[12]='The crew discovered a fracture in the bridge.'
        rows[16]='The board reversed its decision to reopen the bridge.'
        claims=[Claim(id=i,text=rows[i-1],quote=rows[i-1]) for i in [1,30]]
        result=narrative(rows,claims,retain_sources=True)
        middle=[r for r in result if r['stage']=='Middle']
        self.assertTrue({13,17}.issubset(r['id'] for r in middle))
        self.assertTrue(all(r['partial'] for r in result))
        self.assertTrue(all(r['excerpt'] and r['quote']==rows[r['id']-1] for r in middle))

class ChapterReview(unittest.TestCase):
    def test_outline_and_guards(self):
        from backend.narrative import chapter_outline,chapter_summary
        from backend.server import Claim
        lines=['Did the panel approve the project?',
               'The panel released a report about the project.',
               'The council feared the crossing was closed.',
               'The team discovered a fault in the bridge.',
               'The crew repaired the east support.',
               'The bridge reopened for passenger service.']
        sources=[f'Section {i} — {line}' for i,line in enumerate(lines,1)]
        outline=chapter_outline(sources)
        self.assertEqual(outline['Middle']['Section 4'][0]['source'],'S004')
        claims=[Claim(id=i,text=text,quote=lines[i-1]) for i,text in [
            (1,'The panel approved the project.'),(2,lines[1]),
            (3,'The crossing was closed.'),(4,lines[3]),(6,lines[5])]]
        result=chapter_summary(sources,claims)
        self.assertEqual([r['id'] for r in result],[2,4,6])
        self.assertEqual([r['stage'] for r in result],['Opening','Middle','Closing'])
        self.assertEqual([r['quote'] for r in result],[lines[1],lines[3],lines[5]])

    def test_uneven_sections_and_ambiguous_evidence(self):
        from backend.narrative import chapter_summary
        from backend.server import Claim
        duplicate='The committee reviewed the original decision.'
        rows=['Section 1 — '+duplicate]*7+['Section 2 — The court reversed the ruling.',
            'Section 3 — The final order took effect today.']
        claims=[Claim(id=8,text=duplicate,quote=duplicate),
                Claim(id=8,text='The court reversed the ruling.',quote='The court reversed the ruling.')]
        result=chapter_summary(rows,claims)
        self.assertEqual([(r['id'],r['stage']) for r in result if not r.get('excerpt')],[(8,'Middle')])

class ClauseEvidence(unittest.TestCase):
    def test_exact_leading_clause_and_permission(self):
        from backend.narrative import chapter_summary
        from backend.server import Claim
        fact='Maya completed the coastal survey'
        line=fact+'; she retained the right to visit the island.'
        def accepted(source,claim):
            rows=['Section 1 — '+source,'Section 2 — Another event occurred today.',
                  'Section 3 — The archive closed on Tuesday.']
            cs=chapter_summary(rows,[Claim(id=1,text=claim,quote=fact)])
            return [c['quote'] for c in cs if not c.get('excerpt')]
        self.assertEqual(accepted(line,fact+'.'),[fact])
        self.assertEqual(accepted(line,'Maya completed the coastal survey and visited the island.'),[])
        self.assertEqual(accepted(fact+'; this was false and she had only the right to visit.',fact+'.'),[])

    def test_plan_is_not_an_outcome(self):
        from backend.narrative import chapter_summary
        from backend.server import Claim
        line='Mira hoped to retain the right to use the workshop.'
        sources=['Section 1 — '+line,'Section 2 — The workshop closed for repairs.',
                 'Section 3 — Repairs were complete on Monday.']
        claim=Claim(id=1,text='Mira retained the right to use the workshop.',quote=line)
        self.assertTrue(all(r.get('excerpt') for r in chapter_summary(sources,[claim])))
