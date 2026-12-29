from pathlib import Path
import json,os,secrets,socket,subprocess,sys,tempfile,time,urllib.request

root=Path(__file__).resolve().parents[1]/'services'
sys.path.insert(0,str(root/'oneriler'))
from app import create_app
origin='https://onparmak.657.com.tr'
with tempfile.TemporaryDirectory() as temp:
    with socket.socket() as s:
        s.bind(('127.0.0.1',0))
        port=s.getsockname()[1]
    os.environ['DUELLO_AD_ANAHTARI']=secrets.token_hex(32)
    client=create_app(dict(TESTING=True,LOCAL=True,SECRET_KEY=secrets.token_hex(32),
        DATABASE=str(Path(temp)/'db.sqlite'),ORIGINS=[origin])).test_client()
    def ticket(num):
        response=client.post('/api/klavye/ad',headers={'Origin':origin},json=dict(
            kimlik='deneme-kimlik-000000'+str(num),sifat='Usta',isim='Serçe',numara=str(num)))
        assert response.status_code==200,response.status_code
        return response.get_json()['duello']
    def online(t,**kw):
        req=urllib.request.Request(f'http://127.0.0.1:{port}/api/cevrimici',
            data=json.dumps(dict(bilet=t,lobi=True,**kw)).encode(),
            headers={'Content-Type':'application/json','Origin':origin})
        with urllib.request.urlopen(req,timeout=3)as r:
            assert r.headers.get('Access-Control-Allow-Origin')==origin
            return [a['ad']for a in json.load(r)['oyuncular']]
    proc=subprocess.Popen(['node','server.js'],cwd=root/'onparmak-duello',
        env=dict(os.environ,PORT=str(port),DUELLO_STATS_FILE=str(Path(temp)/'stats.json')),
        stdout=subprocess.DEVNULL)
    try:
        for i in range(50):
            try:
                with socket.create_connection(('127.0.0.1',port),.2):break
            except OSError:time.sleep(.2)
        a,b=ticket(1),ticket(2)
        assert online(a)==[]
        assert online(b)==['Usta Serçe 1']
        assert online(a)==['Usta Serçe 2']
        assert online(b,gizle=True)==[] and online(a)==[]
        print('PASS isolated names, signed sessions, hide, CORS, temporary storage')
        if '--browser' in sys.argv:
            from duello_ui import check
            check(root.parent/'dist',client,port)
    finally:
        if proc.poll() is None: proc.terminate()
        proc.wait(timeout=10)
