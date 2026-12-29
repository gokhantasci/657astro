"""Derlenmiş sayfaları canlıya veri yazmadan doğrula."""
import http.server,subprocess,threading,functools,os
from pathlib import Path
out=Path(__file__).resolve().parent
base=out.parent
site=base/'dist'
assert (site/'on-parmak-app/gecmis/index.html').exists()
class Server(http.server.ThreadingHTTPServer):
    request_queue_size=128
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        if self.path.split('?',1)[0] in ['/duello/','/duello']:
            self.path='/on-parmak-app'+self.path
        super().do_GET()
with Server(('127.0.0.1',0),functools.partial(Handler,directory=str(site))) as srv:
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    env=dict(os.environ,PLAYWRIGHT_BASE_URL=f'http://127.0.0.1:{srv.server_port}')
    try:
        subprocess.run(['node','node_modules/@playwright/test/cli.js','test',
        *['tests/on-parmak-'+s+'.spec.ts'for s in ['hsk','ozet','yerel','tamekran-kart','siralama-adi']],
        '--workers','1','--timeout','45000'],env=env,cwd=base,check=True,timeout=560)
        subprocess.run(['node','op-review/yedek-kontrol.mjs',env['PLAYWRIGHT_BASE_URL']+'/on-parmak-app/gecmis/','candidate'],cwd=base,check=True,timeout=300)
    finally:
        srv.shutdown()
