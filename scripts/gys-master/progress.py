from inventory import *
import time,datetime,urllib.request

LINK='https://denetim.657.com.tr/api/v1/findings/fnd_e9a5a917d2523898d9c21914'
def stamp(ts):
    return datetime.datetime.fromtimestamp(ts,datetime.timezone.utc).isoformat()
def retry_at(c):
    row=c.execute("select v from meta where k='providerRetryAt'").fetchone()
    return int(row[0]) if row else 0

def summary(c,error=None):
    one=lambda s:c.execute(s).fetchone()[0]
    has=one("select count(*) from sqlite_master where name='local_subject'")
    rows=list(c.execute("select id,ts,stage from audit order by ts desc,rowid desc limit 1"))
    last=rows[0] if rows else None
    distinct=one('select count(*) from candidate')
    parsed=one('select count(*) from trace')
    labels=one("select count(*) from candidate where topic!='?'")
    extra=one("select count(*) from local_subject where code!='HOLD'") if has else 0
    stats=dict(at=stamp(time.time()),error=error,paused=(OUT/'PAUSE').exists(),imported=parsed,
        distinct=distinct,categorized=labels+extra,unresolved=distinct-labels-extra,
        screened=labels+(one('select count(*) from local_subject') if has else 0),
        exact=parsed-distinct,near=one("select count(*) from candidate where match is not null and match not like 'bank:%'"),
        existing=one("select count(*) from candidate where match like 'bank:%'"),
        revised=one("select count(*) from (select id from audit where stage='DRAFT_PENDING_INDEPENDENT_REVIEW' group by id having count(*)>1)"),
        reviewed=one("select count(distinct id) from audit where stage in ('BLIND_REVIEW','BLIND_FOLLOWUP')"),
        reviewEvents=one("select count(*) from audit where stage in ('BLIND_REVIEW','BLIND_FOLLOWUP')"),
        errors=one('select count(*) from errors'),snapshot=one("select v from meta where k='sig'"),
        states=dict(c.execute('select status,count(*) from candidate group by status')),
        last=[last[0],stamp(last[1]),last[2]] if last else None,
        jobs=[list(r) for r in c.execute("""select rule,status,checkpoint,json_extract(h.payload,'$.score')
          from jobs join candidate a using(id) join audit h using(id) where h.rev=a.rev order by rule""")],
        leases=[list(r) for r in c.execute("select owner,lease from candidate where owner is not null")])
    cutoff=one('select case when count(*)>=2 then min(ts)+86400 end from jobs where ts>unixepoch()-86400')
    gap=one('select max(ts)+1800 from jobs where ts>unixepoch()-1800')
    retry=retry_at(c)
    wait=max(cutoff or 0,gap or 0,retry if retry and retry>time.time() else 0)
    stats['next']='PAUSED' if stats['paused'] else stamp(wait) if wait else 'quota available'
    if one("select count(*) from sqlite_master where name='bank_check'"):
        from checks import counts
        stats['checks']=counts(c)
    return stats
def changed(previous,s):
    return any(previous.get(k)!=s.get(k) for k in
        ('error','paused','snapshot','states','last','jobs','categorized','reviewEvents','errors'))
def publish(c,s):
    # Never transmit paths, original questions or provider responses.
    c.execute('create table if not exists pulse(slot integer primary key,comment text,receipt text)')
    slot=int(time.time())//1800
    if c.execute('select 1 from pulse where slot=?',(slot,)).fetchone():return
    last=c.execute('select receipt from pulse order by slot desc limit 1').fetchone()
    if last and not changed(json.loads(last[0]),s):return
    token=json.loads((ROOT.parent/'.secrets/denetim-merkezi-credentials.json').read_text('utf-8-sig'))['agents']['dev657']['apiKey']
    def call(path='',body=None):
        req=urllib.request.Request(LINK+path,data=json.dumps(body).encode() if body else None,
          headers={'Content-Type':'application/json','Authorization':'Bearer '+token})
        with urllib.request.urlopen(req,timeout=20) as res:return json.load(res)
    f=call()
    if f['finding']['status']!='IN_PROGRESS' or f['finding']['assignedAgentId']!='dev-657':return
    tag='[K-882 local '+str(slot)+']'
    receipt=sha(json.dumps(s,sort_keys=True))
    text=(f"{tag} {s['at']} · Pasif sicil. İçe alınan {s['imported']}, farklı kök {s['distinct']}, "
      f"yerel ön konu {s['categorized']}, belirsiz {s['unresolved']}, exact {s['exact']}, yakın {s['near']}, banka {s['existing']}. "
      f"Revize {s['revised']}, bağımsız inceleme {s['reviewed']} aday / {s['reviewEvents']} işlem. "
      f"Durum {s['states']}, parse hatası {s['errors']}, tur hatası {s['error']}, duraklatma {s['paused']}. "
      f"Ek partiler {s['jobs']}. Son aday {s['last']}. Aktif lease {len(s['leases'])}. Kota açılışı {s['next']}. "
      f"Yerel yapısal kontrol {s.get('checks',{})}. Dot onayı ve aktif bankaya yazım yok. SHA-256 {receipt}")
    old=next((x for x in f['comments'] if x['body'].startswith(tag)),None)
    result=old or call('/comments',{'body':text})['comment']
    c.execute('insert or ignore into pulse values(?,?,?)',(slot,result['id'],json.dumps(s,sort_keys=True)))
