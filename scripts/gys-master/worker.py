from pipeline import *
from followup import audit_next, reviewable
from checks import scan
RULES=['104/B','104/F','105/5','108/E','108/G','103/1','102/1','99/1','101/1','21/1','22/1','23/1','26/1','27/1','28/1','29/1','30/1','31/1','94/1','94/2','97/1']
def inputs(c):
    evidence()
    hashes=dict(c.execute('select k,v from meta'))
    files=sorted((ROOT/'src/data').glob('gys-sorular*.json'))
    if {f.name:digest(f) for f in files}!=json.loads(hashes['bankHashes']):raise RuntimeError('bank drift')
    if {str(f.relative_to(SRC)):digest(f) for f in SRC.rglob('*') if f.is_file()}!={a:json.loads(b)['sha256'] for a,b in c.execute('select * from manifest')}:raise RuntimeError('source drift')
    return files
def classify_batch(c):
    # Local only. Keep uncertain stems out of the production queue.
    ids=dict(c.execute("""select t.line,t.id from trace t join candidate a using(id) where t.file='sorular.txt'
      and a.topic='?' and a.status='INVENTORY' and not exists(select 1 from topics where id=a.id) order by t.line limit 30"""))
    if not ids:return
    signals={'Anayasa':['yasama','anayasa','tbmm'],'HMK':['hukuk muhakemeleri','on inceleme durusmasi'],'CMK':['ceza muhakemesi','supheli','iddianame'],'İcra':['icra muduru','haciz','iflas'],'657':['devlet memur','kademe ilerlemesi'],'Türkçe':['yazim yanlisi','noktalama','cumle'],'Matematik':['denklemi','tam sayi','dogal sayi'],'Halkla ilişkiler':['halkla iliskiler','beden dili']}
    for line,(_,r) in enumerate(txt(SRC/'sorular.txt'),1):
        if line>max(ids):break
        if line not in ids:continue
        s=norm(' '.join(r))
        labels=[k for k,v in signals.items() if any(t in s for t in v)]
        c.execute('insert or ignore into topics values(?,?)',(ids[line],labels[0] if len(labels)==1 else 'HOLD'))
def reserve(c,files):
    mapping=dict(c.execute("""select match,id from candidate where topic='kanun_657_dmk' and status='IMPROVE'
       and id not in (select id from conflicts) and id not in (select id from jobs) order by id"""))
    pool={}
    for f in files:
        for a in items(f,'item'):
            k='bank:'+a['id']
            if k in mapping and a.get('bolum')=='657:temel':
                for m in a.get('maddeler',[]):
                    if m.get('kanun')=='657':pool.setdefault(str(m['madde']),mapping[k])
    c.execute('begin immediate')
    try:
        for rule in RULES:
            key=pool.get(rule.split('/')[0])
            if not key or c.execute('select 1 from jobs where rule=? or id=?',(rule,key)).fetchone():continue
            if c.execute("select count(*) from jobs where ts>unixepoch()-86400").fetchone()[0]>=2:break
            if c.execute("select 1 from jobs where ts>unixepoch()-1800").fetchone():break
            if rule=='97/1':continue  # opening sentence is split from its conditions
            text=paragraph(rule)
            if len(text)<45 or 'mülga' in text.lower():continue
            job=claim(c,key,'local-gys-worker')
            if not job:continue
            c.execute("insert into jobs values(?,?,date('now'),?,unixepoch())",(key,rule,sha(job[1]),))
            c.commit()
            return job,rule,text
    finally:
        if c.in_transaction:c.rollback()
def complete(d):
    return (isinstance(d.get('question'),str) and len(d['question'])>=60 and d['question'].strip().endswith('?')
        and isinstance(d.get('explanation'),str) and len(d['explanation'])>30
        and isinstance(d.get('wrong'),list) and len(d['wrong'])==4
        and all(isinstance(x,str) and len(norm(x))>2 for x in [d.get('correct')]+d['wrong'])
        and valid_choices([d['correct']],d['wrong']))
def tick(c,*,allow_generation=False):
    if (OUT/'PAUSE').exists():return
    if not allow_generation:return
    try:files=inputs(c)
    except RuntimeError as e:
        if str(e)!='bank drift':raise
        from refresh import refresh
        refresh()
        files=inputs(c)
    from coverage import batch_local
    batch_local(c)
    for key, in c.execute("select id from candidate where owner='local-gys-worker' and lease<=unixepoch()").fetchall():
        j=claim(c,key,'local-gys-worker')
        if j:checkpoint(c,j,'INTERRUPTED','Check last receipt before retry','HOLD')
    if reviewable(c):
        audit_next(c)
        return
    if not due(c):return
    available=json.loads(subprocess.check_output(['node',str(P(__file__).with_name('generate.mjs')),'--check-only'],
        cwd=ROOT,timeout=45,stderr=subprocess.DEVNULL))
    if available.get('status')!='CONNECTED':
        raise ProviderUnavailable()
    plan=reserve(c,files)
    if not plan:
        c.execute("insert or replace into meta(k,v) values('providerRetryAt',?)",(str(int(time.time())+1800),))
        return
    job,rule,text=plan
    try:
        q=dict(reference=rule,category='657:temel',url=law['mevzuatUrl'],snapshot=law['surum'],active=False,confidence=None)
        if not gate([q])[0]:raise ValueError('K17')
        checkpoint(c,job,'PUBLIC_RULE',q)
        # Only the hash-pinned public provision crosses the provider boundary.
        raw=subprocess.check_output(['node',str(P(__file__).with_name('generate.mjs'))],input=(rule+' '+text).encode(),timeout=200,cwd=ROOT,stderr=subprocess.DEVNULL)
        result=json.loads(raw)
        if result.get('status')!='PASSED':raise ProviderUnavailable()
        d=result.pop('data')
        if not complete(d):
            checkpoint(c,job,'INCOMPLETE_CHOICES',result,'REVISION')
            return
        q.update(d,provider=result)
        stem=norm(q['question']);ws=concept(stem)
        matches=[]
        for f in files:
            for a in items(f,'item'):
                other=concept(norm(a['soru']))
                if 2*len(other&ws)>=.86*(len(other)+len(ws)):matches.append(a['id'])
        q['bankMatches']=matches
        q['archiveExact']=bool(c.execute('select 1 from candidate where id=?',(sha(stem),)).fetchone())
        suspect=matches or q['archiveExact']
        checkpoint(c,job,'DUPLICATE_CHECK' if suspect else 'DRAFT_PENDING_INDEPENDENT_REVIEW',q,'HOLD')
    except Exception as e:
        checkpoint(c,job,'FAILED',type(e).__name__,'HOLD')
        # A failed provider must not stop local checks or the independent review queue.
        raise
class ProviderUnavailable(RuntimeError):pass

def due(c):
    if reviewable(c):return True
    if c.execute("select 1 from candidate where owner='local-gys-worker' and lease<=unixepoch()").fetchone():return True
    if c.execute("select 1 from jobs where ts>unixepoch()-1800").fetchone():return False
    backoff=c.execute("select v from meta where k='providerRetryAt'").fetchone()
    if backoff and int(backoff[0])>time.time():return False
    return c.execute("select count(*) from jobs where ts>unixepoch()-86400").fetchone()[0]<2

def run(*,allow_generation=False):
    c=db();setup(c)
    from progress import summary,publish
    error=None
    panel={}
    try:
        if not (OUT/'PAUSE').exists():
            scan(c)
            if allow_generation and due(c):
                try:tick(c,allow_generation=True)
                except (ProviderUnavailable,subprocess.SubprocessError):
                    c.execute("insert or replace into meta(k,v) values('providerRetryAt',?)",(str(int(time.time())+1800),))
                    raise
            # Refresh an existing read-only panel snapshot without blocking local checks on an outage.
            queue=OUT/'queues.json'
            if queue.exists():
                from queues import refresh
                attempt=OUT/'queues-last-attempt'
                if not attempt.exists() or time.time()-attempt.stat().st_mtime>=900:
                    attempt.touch()
                    try:
                        refresh()
                        attempt.write_text('ok','utf8')
                    except Exception as e:
                        attempt.write_text(type(e).__name__,'utf8')
                panel=dict(ageSeconds=int(time.time()-queue.stat().st_mtime),
                    lastAttempt=attempt.read_text('utf8') if attempt.exists() else 'unknown')
    except Exception as e:
        error=type(e).__name__+(' drift' if 'drift' in str(e) else '')
        raise
    finally:
        result=summary(c,error)
        result['mode']='production' if allow_generation else 'checks-only'
        result['panel']=panel
        if not allow_generation:result['next']='generation disabled'
        tmp=OUT/('worker-'+str(os.getpid())+'.tmp')
        tmp.write_text(json.dumps(result,ensure_ascii=False),'utf8')
        tmp.replace(OUT/'worker.json')
        if allow_generation:publish(c,result)

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser()
    parser.add_argument('--allow-generation',action='store_true')
    run(allow_generation=parser.parse_args().allow_generation)

