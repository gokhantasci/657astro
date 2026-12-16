import inventory as inv
from inventory import *
import tempfile
def validate_snapshot(c):
    if c.execute("select 1 from main.candidate where lease>unixepoch()").fetchone():raise RuntimeError('worker running')
    for table,cols in [('manifest','file,info'),('candidate','id'),('trace','file,line,id,ref,answer_hash')]:
        for a,b in [('main','snap'),('snap','main')]:
            if c.execute(f"select {cols} from {a}.{table} except select {cols} from {b}.{table} limit 1").fetchone():
                raise RuntimeError('archive drift '+table)
    if c.execute("""select 1 from main.candidate a join snap.candidate b using(id)
        where a.rev>0 and a.match is not b.match limit 1""").fetchone():
        raise RuntimeError('reviewed target drift')
def refresh():
    c=db()
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        inv.OUT=P(tmp)
        try: inv.run()
        finally: inv.OUT=OUT
        c.execute('attach database ? as snap',(str(P(tmp)/'registry.sqlite'),))
        c.execute('begin immediate')
        validate_snapshot(c)
        expected=json.loads(c.execute("select v from snap.meta where k='bankHashes'").fetchone()[0])
        if expected!={f.name:digest(f) for f in (ROOT/'src/data').glob('gys-sorular*.json')}:
            raise RuntimeError('bank changed during refresh')
        c.execute('create table if not exists history as select * from main.meta where 0')
        c.execute('insert into history select * from main.meta')
        c.execute('replace into main.meta select * from snap.meta')
        c.execute("""update main.candidate as a set match=b.match,similarity=b.similarity,status=case when a.rev=0 then b.status else a.status end
                     from snap.candidate b where a.id=b.id""")
        c.commit()
        c.execute('detach database snap')
        print('bank refreshed')
if __name__=='__main__':refresh()
