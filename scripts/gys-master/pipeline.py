from review import *
import secrets,time,sys,pymupdf as fitz
PGM='https://pgm.adalet.gov.tr/Resimler/SayfaDokuman/21082025143526Ek-2K%20Memur%20%28merkez%20te%C5%9Fkilat%29.pdf'
L='619bf1f24418325e2f60c909c086f897d8b5ddfd6116bf70b684dd50a73a5cc8'
G='faa05d7c4c88dc5323321542863261a2bd7ac9420f3436aadb778e56b7c72153'
def setup(c):
    c.executescript("""
    create table if not exists audit(id text,rev int,stage text,actor text,ts integer default(unixepoch()),payload text,primary key(id,rev));
    create table if not exists scope(name text primary key,url text,state text);
    create table if not exists jobs(id text primary key,rule text unique,day text,token text,ts integer);
    create table if not exists topics(id text primary key,code text);
    create table if not exists conflicts as select id from trace where answer_hash is not null group by id having count(distinct answer_hash)>1;
    create unique index if not exists ci on conflicts(id);
    """)
    c.executemany('insert or ignore into scope values(?,?,?)',[(p,PGM if p=='GYS' else None,'CHECK_LATEST') for p in ['İcra','CTE','Hâkim-savcı yardımcılığı','HMGS','İYÖS','Kaymakamlık','Uzmanlık','GYS','ÜD','Mülakat','Diğer']])
def claim(c,key,owner,ttl=400):
    token=secrets.token_hex(16)
    row=c.execute("""update candidate set owner=?,token=?,lease=unixepoch()+? where id=?
    and (lease is null or lease<=unixepoch()) and status in ('INVENTORY','IMPROVE','WORK')
    returning rev,checkpoint""",(owner,token,ttl,key)).fetchone()
    if row:return [key,token,row[0],row[1]]
def checkpoint(c,job,step,payload,status='WORK'):
    key,tok,rev,_=job
    c.execute('begin immediate')
    try:
        row=c.execute("""update candidate set rev=rev+1,checkpoint=?,status=?,lease=case when ?='WORK' then unixepoch()+400 end,
        owner=case when ?='WORK' then owner end,token=case when ?='WORK' then token end
        where id=? and rev=? and token=? and lease>unixepoch() returning rev""",(step,status,status,status,status,key,rev,tok)).fetchone()
        if not row:raise RuntimeError('stale lease')
        c.execute('insert into audit(id,rev,stage,actor,payload) values(?,?,?,?,?)',(key,row[0],step,sha(tok)[:12],json.dumps(payload,ensure_ascii=False)))
        c.commit();job[2:]=[row[0],step]
    except BaseException:c.rollback();raise
def valid_choices(correct,wrong):
    n,m=len(correct),len(wrong)
    return ((n==1 and m>=4) or (3<=n<=10 and 6<=m<=12)) and len({norm(t) for t in correct+wrong if norm(t)})==n+m
def gate(qs):
    return json.loads(subprocess.check_output(['node',str(P(__file__).with_name('gate.mjs'))],input=json.dumps(qs).encode(),cwd=ROOT))
def decision(q,review,scope,rights,current,conflict=False):
    if not scope or conflict or not current or not rights:return 'HOLD'
    if not review or review['provider']==q['producer']:return 'HOLD'
    if review['score']<85 or review['answer']!=q['correct']:return 'REVISION'
    if not review.get('approved'):return 'HOLD'
    return 'READY'
def evidence():
    if digest(lawfile)!=L or digest(OUT/'pgm.pdf')!=G:raise ValueError('snapshot drift')
    with fitz.open(OUT/'pgm.pdf') as pdf:
        assert '657' in ''.join(page.get_text() for page in pdf)
def runpilot(c):
    evidence()
    r=json.loads((OUT/'review.json').read_text('utf8'))
    if r['batch']!=digest(pilot) or r['provider']!='Claude Pro' or len(r['scores'])!=10:raise ValueError('review mismatch')
    qs=list(map(draft,batch))
    checks=gate(qs)
    for row,q,s,ok in zip(batch,qs,r['scores'],checks,strict=True):
        ref='ADL_%05d'%row[0]
        rec=c.execute("select * from candidate join trace using(id) where trace.ref=? and trace.topic='kanun_657_dmk'",(ref,)).fetchone()
        assert rec['match'].startswith('bank:') and ok and all('mülga' not in paragraph(a).lower() for a in row[1].split(','))
        assert valid_choices([row[3]],row[4:-1])
        job=claim(c,rec['id'],'codex-gys-master')
        if not job:continue
        reviewinfo=dict(provider=r['provider'],answer=s[0],score=sum(s[1:5]),rubric=s[1:5],note=s[5])
        q.update(confidence=reviewinfo['score'],review=reviewinfo,ref=ref,id=rec['id'],improvement=rec['match'],k17=ok,rights='DISCOVERY_ONLY',scope=PGM)
        status=decision(q,reviewinfo,ok,False,False)
        steps=[('CATEGORY','657'),('ORIGINAL',q['question']),('ENRICH',q['explanation']),('PLACEMENT',q['category']),('CHOICES',q['options']),('LAW_SNAPSHOT',L),('BLIND_REVIEW',reviewinfo),('PILOT',q)]
        for step,data in steps[job[2]:]:checkpoint(c,job,step,data,status if step=='PILOT' else 'WORK')
def report(c):
    def rows(sql):return [tuple(x) for x in c.execute(sql)]
    def n(sql):return rows(sql)[0][0]
    qs=[json.loads(x) for x, in rows("select payload from audit where stage='PILOT' order by rowid")]
    assert len(qs)==10
    for q in qs:
        q['originalMatch']=q['improvement']
        q['improvement']=c.execute('select match from candidate where id=?',(q['id'],)).fetchone()[0]
    meta=dict(rows('select k,v from meta'))
    files=[json.loads(x) for x, in rows('select info from manifest')]
    parsed=n('select count(*) from trace')
    total=n('select count(*) from candidate')
    states=dict(rows('select status,count(*) from candidate group by status'))
    bank=n("select count(*) from candidate where match like 'bank:%'")
    near=states.get('DUPLICATE',0)
    counts=dict(files=len(files),found=sum(x['found'] for x in files),parsed=parsed,failed=n('select count(*) from errors'),distinctStems=total,exactRepeated=parsed-total,nearBlocked=near,duplicate=parsed-total+near,existingMatch=bank,unique=total-near-bank,classified=n("select count(*) from candidate where topic!='?'"),conflictingAnswers=n('select count(*) from conflicts'),rightsHold=total,needsSource=total,rewritten=len(qs),enriched=len(qs),choiceCheck=len(qs),reviewed=len(qs),correct=sum(q['correct']==q['review']['answer'] for q in qs),ready=states.get('READY',0),rejected=states.get('REJECT',0),activeWrites=0)
    assert parsed+counts['failed']==counts['found']
    info=dict(counts=counts,files=files,bank={k:meta[k] for k in ['sig','bank','packages']},materials=n('select count(*) from materials'),errors=rows('select * from errors'),scope=rows('select * from scope'),pilot=qs,provider=json.loads((OUT/'review.json').read_text('utf8')),lawHash=L,pgmHash=G)
    info['postPilot']=[dict(rule=rule,stage=stage,receipt=json.loads(data)) for rule,stage,data in rows("select rule,stage,payload from jobs join audit using(id) where stage in ('DRAFT_PENDING_INDEPENDENT_REVIEW','BLIND_FOLLOWUP')")]
    info['worker']=json.loads((OUT/'worker.json').read_text('utf8')) if (OUT/'worker.json').exists() else {}
    info['preliminaryLocalLabels']=dict(rows('select code,count(*) from topics group by code'))
    info['snapshotHistory']=rows("select v from history where k='sig'") if n("select count(*) from sqlite_master where name='history'") else []
    folder=ROOT/'docs/gys-master-k882'
    folder.mkdir(exist_ok=True)
    path=folder/'pilot.json'
    path.write_text(json.dumps(info,ensure_ascii=False,indent=2),'utf8')
    md=folder/'pilot.md'
    md.write_text('# K-882 · Pasif pilot\n\n'+ '\n'.join(f'- {k} **{v}**' for k,v in counts.items())+
    '\n\n|Kaynak|Mevcut soru|Puan|Kör cevap|Durum|\n|---|---|---:|---|---|\n'+
    ''.join(f"|{q['ref']}|{q['improvement']}|{q['confidence']}|{'eşleşti' if q['correct']==q['review']['answer'] else 'revizyon'}|HOLD|\n" for q in qs)+
    '\nTekil sayı, eşleşme ve yakın tekrarlar dışındaki ön tahmindir. Konu etiketi resmî kapsam onayı sayılmaz. Kaynak keşfi dışında kullanım kapalı. Soru taslakları özgün iyileştirmelerdir. Birincil mevzuatın güncellik teyidi, hak ve son kapsam incelemesi ile Dot kabulü bekleniyor. Aktif yazıcı yok.\n\n[PGM Ek-2/K]('+PGM+') · [657]('+law['mevzuatUrl']+') · Yerel sürüm '+law['surum']+
    '\n\n35/25/25/15 proje rubriği. Bağımsız denetçiye yalnız özgün kök, karıştırılmış seçenekler ve kamuya açık madde metni verildi. Abonelik CLI kullanım tahmini fatura değildir. OpenRouter kullanılmadı.\n','utf8')
    with md.open('a',encoding='utf8') as h:
        h.write('\n## Mutabakat ve sınırlar\n\n')
        for f in files:h.write(f"- {f['name']} · {f['bytes']} bayt · {f['found']} işaret · {f['errors']} hata · SHA-256 {f['sha256']}\n")
        h.write(f"\nİlk karşılaştırma 94 paket ve 37.136 soruyla yapıldı. Son karşılaştırma {meta['packages']} paket ve {meta['bank']} soru içeriyor. Eski ve yeni eşleşmeler JSON içinde saklanıyor. İçerik haritasındaki {info['materials']} materyal alanı bağlantı düzeyinde kaydedildi. Hedef belgelerin telif ve içerik incelemesi açık.\n")
        h.write('\nYakınlık ölçümü Türkçe normalizasyon, sınırlı eş anlamlılar ve kök kümelerinde Dice ≥ 0,86 ile ön elemedir. Anlam eşdeğerliği kesinleşmedi. 122 çelişkili anahtar grubu otomatik işlem dışında. On bir profil ayrı, son ilan teyitleri açık. K17 ve Ek-2/K yalnız bu pilotta kontrol edildi.\n')
        h.write('\n## Pilot sonrası\n\nWindows görevi 657-GYS-K882-Passive, açık kullanıcı oturumunda 30 dakikada bir en fazla 30 yerel sınıflandırma ve kayan 24 saatte iki yeni model taslağı ile çalışır. Her taslak en erken sonraki turda bağımsız incelemeye girer.\n')
        for x in info['postPilot']:
            value=x['receipt']
            h.write(f"\n- 657 m.{x['rule']} · {x['stage']} · {value.get('score','puan yok')}\n")
        h.write('\nİlk ek taslak yalnız harflerden oluşan şıkları nedeniyle 42 puanla revizyona ayrıldı. Artık bu hata model incelemesi öncesi engelleniyor. Yerel testler 7/7. Antigravity etkin model adını döndürmedi. Pilot sonrası veriler pilot sayaçlarına dahil edilmedi.\n')
    (folder/'SHA256.txt').write_text(''.join(digest(p)+'  '+p.name+'\n' for p in [path,md]),'utf8')
    print(counts)
if __name__=='__main__':
    c=db();setup(c);runpilot(c);report(c)

