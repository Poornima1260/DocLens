"""Run with python -m frontend.test_rag from the repository root, with local MiniLM installed."""
from pathlib import Path
import json,subprocess,threading,tempfile
import httpx,pymupdf
from werkzeug.serving import make_server
from backend.server import create

def fixtures(folder):
    with pymupdf.open() as doc:
        for i in range(1,212):
            page=doc.new_page()
            text=f'Inventory entry {i} covers shelving and storage.'
            if i==104:
                text='Passengers departing by rail should note the following.\nThe last train leaves at 22:47 from platform nine.'
            page.insert_text((40,80),text)
        doc.save(folder/'rail.pdf')
    with pymupdf.open() as doc:
        page=doc.new_page(width=660,height=180)
        page.insert_text((20,90),'Museum admission costs 37 euros.',fontsize=32)
        page.get_pixmap(matrix=pymupdf.Matrix(2,2)).save(folder/'museum.png')

def run():
    with tempfile.TemporaryDirectory() as tmp:
        folder=Path(tmp)
        fixtures(folder)
        calls=[]
        def answer(req):
            sources=json.loads(json.loads(req.content)['messages'][1]['content'][0]['text'])['sources']
            calls.append(sources)
            fact='The last train leaves at 22:47 from platform nine.'
            assert len(sources)==1 and fact in sources[0]['text']
            assert 'Passengers departing by rail' in sources[0]['text']
            reply=json.dumps({'claims':[dict(id=1,text='The final railway service departs at 22:47.',quote=fact),dict(id=1,text='The last train leaves at 23:59.',quote=fact)]})
            return httpx.Response(200,json={'choices':[{'finish_reason':'stop','message':{'content':reply}}]})
        server=make_server('127.0.0.1',8744,create(folder/'usage.db',lambda:'mock',httpx.MockTransport(answer)))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            subprocess.run(['node','frontend/rag.cjs',tmp],check=True,timeout=130)
            assert len(calls)==1
        finally:
            server.shutdown()
if __name__=='__main__':run()
