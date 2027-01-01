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
