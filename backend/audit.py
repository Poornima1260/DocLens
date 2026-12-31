"""Independent, exact page checks. These do not measure semantic entailment."""
def audit(result,pages,digest=None):
    if 'error' in result:return {'status':'unavailable'}
    generated=matched=fallback=0
    thirds=set()
    for claim in result['claims']:
        page=claim.get('page')
        quote=claim.get('quote','')
        if digest is not None:
            n=claim.get('id')
            row=digest[n-1] if type(n) is int and 1<=n<=len(digest) else {}
            if page!=row.get('page') or quote not in row.get('text',''):
                quote=''
            elif claim.get('excerpt'):
                quote=quote.partition(' — ')[2]
        ok=bool(type(page) is int and 1<=page<=len(pages) and quote.strip()
                and quote in pages[page-1])
        claim['page_match']=ok
        if claim.get('excerpt'):
            fallback+=1
            continue
        generated+=1
        if ok:
            matched+=1
            thirds.add((page-1)*3//len(pages))
    return dict(status='needs_review' if generated else 'no_generated_summary',
                generated=generated,exact_page_matches=matched,original_excerpts=fallback,
                matched_physical_thirds=sorted(thirds))
