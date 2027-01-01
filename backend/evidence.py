"""Conservative support checks, not a proof of entailment."""
import re
def supported(text,quote):
    def numbers(t):
        t=re.sub(r'(?<=\d)\s+(?=%)', '', t.replace('−','-'))
        t=re.sub(r'(?<!\w)([+-])\s+(?=\d)',r'\1',t)
        return re.findall(r'(?<!\w)[+-]?\d+(?:[.,]\d+)*%?',t)
    def words(t):return set(re.findall(r'[^\W\d_]{4,}',t.casefold()))
    # Keep amounts in order, including repeated amounts.
    amounts=iter(numbers(quote))
    if not quote.strip() or any(value not in amounts for value in numbers(text)):return False
    if re.search(r'\[\d+\]',text):return False
    neg=r"\b(no|never|not|without|cannot|neither|none)\b|n['’]t\b"
    if bool(re.search(neg,text,re.I))!=bool(re.search(neg,quote,re.I)):return False
    for a,b in [('approved','rejected'),('increased','decreased'),('before','after'),('passed','failed'),('paid','unpaid')]:
        if any(x in words(text) and y in words(quote) and x not in words(quote) for x,y in [(a,b),(b,a)]):return False
    uncertain=r'\b(?:might|possibly|perhaps|allegedly|reportedly|could|(?-i:may)(?=\s+[a-z]))\b'
    if re.search(uncertain,quote,re.I) and not re.search(uncertain,text,re.I):return False
    # Access or permission alone does not establish that an action occurred.
    if re.search(r"\b(?:right|permission|option|opportunity) (?:of|to)\b",quote,re.I):
        if not re.search(r"\b(?:right|permission|option|opportunity)\b",text,re.I):
            return False
    keys=words(text)-set('that this with from they their there about were have been which into when'.split())
    if keys and len(keys&words(quote))/len(keys)<.45:return False
    names=set(re.findall(r'\b[A-Z][a-z]{2,}\b',text))
    names-=set('The This That When After Before During Despite Finally Later However His Her Their She They Its While Although According Both Chapter File Source Document Budget Original Revised In Under'.split())
    if any(not re.search(r'\b'+re.escape(n)+r'\b',quote,re.I) for n in names):return False
    for label in re.findall(r'\bFile [A-Z]\b',text):
        if label not in quote:return False
    return True
