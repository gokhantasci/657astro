"""Read-only verification of the local registry. Export only aggregate and redacted evidence."""
from worker import *
from progress import stamp

def reviewed_draft(c,row,review):
    rev=review.get('draftRevision',row['rev']-1)
    if type(rev)!=int or not 0<rev<row['rev']:raise ValueError('invalid draft revision')
    src=c.execute("select rev,payload from audit where id=? and rev<? and stage='DRAFT_PENDING_INDEPENDENT_REVIEW' order by rev desc limit 1",
        (row['id'],row['rev'])).fetchone()
    if not src or src[0]!=rev or ('draftHash' in review and review['draftHash']!=sha(src[1])):
        raise ValueError('draft mismatch')
    return src[1]

def receipt(c):
    files=inputs(c)
    pulse=c.execute('select comment,receipt from pulse order by slot desc limit 1').fetchone()
    s=json.loads(pulse['receipt'])
    if s['error'] or s['screened']!=s['distinct']:raise ValueError('incomplete pulse')
    current=dict(c.execute('select k,v from meta'))
    old=json.loads(c.execute("select v from history where k='bankHashes' order by rowid limit 1").fetchone()[0])
    new=json.loads(current['bankHashes'])
    changes={k:[old.get(k),new.get(k)] for k in sorted(set(old)|set(new)) if old.get(k)!=new.get(k)}
    cases=[]
    for row in c.execute("""select a.id,a.status,h.stage,h.rev,h.payload,h.ts,a.match from audit h
      join candidate a using(id) where h.stage in ('PILOT','BLIND_FOLLOWUP') order by h.ts,h.rowid"""):
        q=json.loads(row['payload'])
        if row['stage']=='PILOT':
            result=q['review'];correct=q['correct'];draft=q['question']
        else:
            result=q;correct=q['correctIndex']
            draft=reviewed_draft(c,row,q)
        cases.append(dict(id=row['id'],revision=row['rev'],time=stamp(row['ts']),stage=row['stage'],
            currentState=row['status'],currentTarget=row['match'],draftSHA256=sha(draft),
            score=result['score'],rubric=result['rubric'],answerMatch=result['answer']==correct,
            provider=result['provider'],effective=result.get('effective'),reviewSHA256=sha(row['payload'])))
    if s['snapshot']!=current['sig'] or len(cases)!=s['reviewEvents']:raise RuntimeError('pulse stale')
    return dict(comment=pulse['comment'],receiptSHA256=sha(pulse['receipt']),counters=s,
        packages=len(files),bank=int(current['bank']),bankDelta=changes,lawHash=L,pgmHash=G,
        sources={a:json.loads(b)['sha256'] for a,b in c.execute('select * from manifest')},
        localMethods=[list(x) for x in c.execute("select method,count(*),sum(code!='HOLD') from local_subject group by method")],
        events=cases,scope='Local passive registry only. No API bank synchronization or publication.')

if __name__=='__main__':
    c=db();c.execute('pragma query_only=ON');c.execute('begin')
    result=receipt(c)
    target=ROOT/'docs/gys-master-k882'/('receipt-'+result['comment']+'.json')
    data=json.dumps(result,ensure_ascii=False,indent=2).encode()
    if target.exists() and target.read_bytes()!=data:raise ValueError('immutable receipt')
    if not target.exists():target.write_bytes(data)
    print(target.name,digest(target),len(result['bankDelta']),len(result['events']))
