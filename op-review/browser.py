"""Derlenmiş sayfaları canlıya veri yazmadan doğrula."""
import http.server,subprocess,threading,functools,sys,json
from pathlib import Path
out=Path(__file__).resolve().parent
base=out.parent
site=base/'dist'
log=out
assert (site/'on-parmak-app/gecmis/index.html').exists()
class Server(http.server.ThreadingHTTPServer):
    request_queue_size=128
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_error(self,fmt,*args):
        subprocess.run(['node','node_modules/@playwright/test/cli.js','test',
        *['tests/on-parmak-'+s+'.spec.ts'for s in ['hsk','ozet','yerel','tamekran-kart','siralama-adi']],
        '--workers','1','--timeout','45000'],env=env,cwd=base,check=True,timeout=560)
    subprocess.run(['node','op-review/yedek-kontrol.mjs',env['PLAYWRIGHT_BASE_URL']+'/on-parmak-app/gecmis/','candidate'],cwd=base,check=True,timeout=300)
    srv.shutdown()
