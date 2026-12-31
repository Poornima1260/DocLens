"""Loopback test server reproducing the Pages CSP rules for the JS harness."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,threading,subprocess,sys
from pathlib import Path
os.chdir(Path(__file__).parent/'public')
rules={}
for line in Path('_headers').read_text().splitlines():
    if line.startswith('/'):key=line
    elif line.strip():
        k,v=line.split(': ',1)
        rules.setdefault(key,[]).append((k.strip(),v))
class Local(SimpleHTTPRequestHandler):
    def end_headers(self):
        for k,v in rules['/*']+rules.get(self.path,[]):self.send_header(k,v)
        super().end_headers()
    def log_message(self,*a):pass
    def guess_type(self,path):
        return 'application/octet-stream' if path.endswith('.gz') else 'application/javascript' if path.endswith('.mjs') else super().guess_type(path)
server=ThreadingHTTPServer(('127.0.0.1',0),Local)
threading.Thread(target=server.serve_forever,daemon=True).start()
raise SystemExit(subprocess.call(['node','../'+sys.argv[1]+'.cjs','http://127.0.0.1:'+str(server.server_port),*sys.argv[2:]]))
