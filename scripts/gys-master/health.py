"""Read-only worker check. Does not load secrets, call a model or use the network."""
import datetime,json,time,sqlite3
from inventory import OUT
from progress import stamp

def age(doc,now):
    return int(now-datetime.datetime.fromisoformat(doc['at']).timestamp())

def inspect(worker,queue,now):
    checks=worker.get('checks',{})
    problems=[]
    if not 0<=age(worker,now)<=240:problems.append('WORKER_STALE')
    if worker.get('paused'):problems.append('PAUSED')
    if worker.get('error'):problems.append('WORKER_ERROR')
    if worker.get('panel',{}).get('lastAttempt')!='ok' or not 0<=age(queue,now)<=1200:
        problems.append('PANEL_STALE')
    if not checks:problems.append('NO_SCAN')
    return dict(at=stamp(now),mode=worker.get('mode'),workerAge=age(worker,now),
        queueAge=age(queue,now),alerts=problems,checks=checks,
        lanes={k:len(v) for k,v in queue['lanes'].items()},
        independent=[] if 'PANEL_STALE' in problems else [r['link'] for r in queue['lanes']['independent']])

def local():
    worker,queue=[json.loads((OUT/f).read_text('utf8')) for f in ('worker.json','queues.json')]
    result=inspect(worker,queue,time.time())
    c=sqlite3.connect((OUT/'registry.sqlite').as_uri()+'?mode=ro',uri=True)
    try:
        c.execute('pragma query_only=ON')
        result['pending']=[dict(rule=r[0],stage=r[1],state=r[2],revision=r[3])
            for r in c.execute("""select rule,checkpoint,status,rev from jobs join candidate using(id)
                where status in ('HOLD','REVISION','WORK') order by ts""")]
        result['staleLeases']=c.execute("select count(*) from candidate where lease<=unixepoch() and owner is not null").fetchone()[0]
        if result['staleLeases']:result['alerts'].append('STALE_LEASE')
    finally:c.close()
    return result

if __name__=='__main__':
    try:report=local()
    except (OSError,sqlite3.Error,ValueError,KeyError,TypeError) as e:
        report={'alerts':['STATUS_UNAVAILABLE',type(e).__name__]}
    print(json.dumps(report,ensure_ascii=False,indent=2))
    raise SystemExit(1 if report['alerts'] else 0)
