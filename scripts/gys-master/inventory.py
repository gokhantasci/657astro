import hashlib, json, pathlib, re, sqlite3, unicodedata, os, collections
import ijson

P=pathlib.Path
ROOT=P(__file__).resolve().parents[2]
SRC=P('D:/Eski Soru Havuzu')
OUT=P(os.environ['LOCALAPPDATA'])/'657-gys-master'
OUT.mkdir(exist_ok=True)
def db():
    c=sqlite3.connect(OUT/'registry.sqlite',timeout=40,isolation_level=None)
    c.row_factory=sqlite3.Row
    c.execute('pragma journal_mode=wal')
    return c
def sha(s): return hashlib.sha256(s.encode()).hexdigest()
def digest(f):
    with f.open('rb') as h: return hashlib.file_digest(h,'sha256').hexdigest()
def norm(s):
    return ' '.join(re.findall(r'[a-z0-9]+',unicodedata.normalize('NFKD',s.lower().replace('ı','i')).encode('ascii','ignore').decode()))
def items(f,k):
    with f.open('rb') as h: yield from ijson.items(h,k)
def txt(f):
    with f.open('rb') as h:
        key=None
        for line in h:
            t=line.decode('utf8','replace').strip()
            if t.startswith(('SORU NO:','SORU ID:')):
                if key: yield key,rows
                key=t.split(':')[1].strip()
                rows=[]
            elif key and t and not t.startswith('===='): rows.append(t)
        if key: yield key,rows
def classify(s):
    for term,label in [('657','657'),('anayasa','Anayasa'),('6100','HMK'),('5271','CMK'),('5237','TCK'),('2004 sayili','İcra'),('halkla iliskiler','Halkla ilişkiler'),('turkce','Türkçe'),('matematik','Matematik'),('ataturk','Atatürk'),('tebligat','Tebligat')]:
        if re.search(r'\b'+term+r'\b',s): return label
    return '?'
def source(f):
    if f.suffix=='.txt':
        for key,rows in txt(f):
            meta=rows.pop(0) if rows and ' #'+key in rows[0] else ''
            stem=' '.join(rows[:next((i for i,t in enumerate(rows) if re.match(r'^[A-E][.)]',t)),len(rows))])
            yield key,stem,'',classify(norm(meta+' '+stem)),['belirsiz'],meta.split('·')[-1].strip()[:90] if '·' in meta else ''
    elif 'MASTER_SORULAR' in f.name:
        for q in items(f,'questions.item'):
            yield q['id'],q['text'],q['options'].get(q['answer'],''),q['topicId'] or '?',q['profiles'],q.get('altKonu')
def concept(s):
    # Conservative blocking keys. Preserve numbers and flag possible polarity conflicts for review.
    words=[]
    for w in s.split():
        if w in {'asagidakilerden','hangisi','gore','sayili','kanununa','bir','ve','olan','icin','ile','olarak','kac','ne','bu'}:continue
        words.append(next((v for k,v in [('sure','sure'),('ayliksiz','ayliksiz'),('muddet','sure'),('zaman','sure'),('memur','memur'),('personel','memur'),('basvuru','talep'),('istek','talep'),('vefat','olum'),('yil','yil'),('sene','yil'),('ucretsiz','ayliksiz')] if w.startswith(k)),w[:7]))
    return set(words)
def run():
    c=db()
    c.executescript("""
    create table if not exists candidate(id text primary key,topic text,match text,similarity real,status text,rev integer default 0,owner text,lease integer,token text,checkpoint text);
    create table if not exists trace(file text,line integer,ref text,id text,answer_hash text,profiles text,topic text,unit text,primary key(file,line));
    create index if not exists tr on trace(id);
    create table if not exists manifest(file text primary key,info text);
    create table if not exists materials(profile text,topic text,kind text,refhash text,rights text);
    create table if not exists errors(file text,line integer,reason text);
    create table if not exists meta(k text primary key,v text);
    """)
    files=sorted(x for x in SRC.rglob('*') if x.is_file())
    bank=sorted((ROOT/'src/data').glob('gys-sorular*.json'))
    hashes={f:digest(f) for f in files+bank}
    sig=sha(str([(f.name,h) for f,h in hashes.items()]))
    c.execute('begin immediate')
    prev=c.execute("select v from meta where k='sig'").fetchone()
    if prev:
        if prev[0]!=sig:raise ValueError('source drift: snapshot review required')
        print('same snapshot');c.close();return
    exact={}; blocks=collections.defaultdict(list); tokens={}; bankids=set()
    def index(key,s,ws):
        exact.setdefault(sha(s),key)
        tokens[key]=ws
        for w in ws:
            if len(blocks[w])<301:blocks[w].append(key)
    for f in bank:
        for a in items(f,'item'):
            s=norm(a['soru']);bankids.add(a['id'])
            index('bank:'+a['id'],s,concept(s))
    print('bank',len(bankids),flush=True)
    for f in files:
        name=str(f.relative_to(SRC))
        m=dict(name=name,sha256=hashes[f],bytes=f.stat().st_size,format=f.suffix,rights='HOLD/discovery only',found=0,errors=0,exam='GYS/ÜD scope unconfirmed' if f.suffix=='.json' else 'unknown',topics=collections.Counter())
        if 'MASTER_ICERIK' in name:
            m['profiles']=sum(1 for path,e,v in ijson.parse(f.open('rb')) if path=='profiles' and e=='map_key')
            for a in items(f,'contents.item'):
                m['topics'][a['topicId']]=len(a['items'])
                for item in a['items']:
                    for kind in ['pdf','sunum','video','podcast']:
                        if item.get(kind):c.execute('insert into materials values(?,?,?,?,?)',(json.dumps(a['profiles']),a['topicId'],kind,sha(str(item[kind])),'HOLD'))
        elif f.suffix!='.txt' and 'MASTER_SORULAR' not in name:
            m['errors']=1;c.execute('insert into errors values(?,?,?)',(name,0,'unsupported'))
        for i,(ref,stem,answer,topic,profiles,unit) in enumerate(source(f),1):
            m['found']+=1
            s=norm(stem)
            if len(s)<8 or '�' in stem:
                m['errors']+=1;c.execute('insert into errors values(?,?,?)',(name,i,'short/encoding'));continue
            key=sha(s);m['topics'][topic]+=1
            if key not in tokens:
                ws=concept(s); match=exact.get(key);score=float(bool(match))
                if not match and len(ws)>=5:
                    pool=set()
                    for w in sorted(ws,key=lambda w:(len(blocks[w]),w))[:4]:
                        if len(blocks[w])<=300:pool.update(blocks[w])
                    for k in sorted(pool):
                        other=tokens[k]
                        if min(len(ws),len(other))<.7*max(len(ws),len(other)):continue
                        sim=2*len(ws&other)/(len(ws)+len(other))
                        if sim>=.86 and sim>score:score,match=sim,k
                state='IMPROVE' if match and match.startswith('bank:') else 'DUPLICATE' if match else 'INVENTORY'
                c.execute('insert into candidate(id,topic,match,similarity,status) values(?,?,?,?,?)',(key,topic,match,score,state))
                index(key,s,ws)
            c.execute('insert into trace values(?,?,?,?,?,?,?,?)',(name,i,ref,key,sha(norm(str(answer))) if answer else None,json.dumps(profiles),topic,unit))
        print(name,m['found'],m['errors'],flush=True)
        c.execute('insert into manifest values(?,?)',(name,json.dumps(m,ensure_ascii=False)))
    if any(digest(f)!=h for f,h in hashes.items()):raise ValueError('source changed')
    c.executemany('insert into meta values(?,?)',[('sig',sig),('bank',str(len(bankids))),('packages',str(len(bank))),('bankHashes',json.dumps({f.name:hashes[f] for f in bank}))])
    c.commit();c.close()
if __name__=='__main__':run()

