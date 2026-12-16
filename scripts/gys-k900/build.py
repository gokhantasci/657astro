"""K-900: isolated corrections, no active-bank writer and no network."""
import sys, json, re, random, subprocess, html, collections
from pathlib import Path
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'gys-master'))
from inventory import ROOT, OUT, db, items, sha, digest, norm, concept
from pipeline import checkpoint,claim
DATA=OUT/'k900'
ART=ROOT/'public/dosyalar/gys-mevzuat'
DOC=ROOT/'docs/gys-k900'
Q={'0468':'100 mülga. Eski soruşturma kuralı kullanılamaz.','0508':'104/17 yürütme sınırı, saklı kanun alanı ve mevcut kanunlarla çatışma denetlenmeli.'}
ALIASES={'0328':'0310','0329':'0311'}
TDK={'04':'04-sayilarin-yazilisi','05':'05-buyuk-harflerin-kullanildigi-yerler','09':'09-noktalama-isaretleri'}
def read(f):return json.loads(f.read_text('utf-8-sig'))
def fingerprint(o):return sha(json.dumps(o,ensure_ascii=False,sort_keys=True))
def ensure(v,msg):
    if not v:raise ValueError(msg)
def group(id):
    return {'ortak-5302ilozel':'TR','5271-korumaarama':'CMK','anayasa-genelesaslar':'AY'}[id.rsplit('-',2)[0]]
def code(id):return id.split('-')[-2]
def authority(article):
    return {'kanun':'anayasa','madde':str(article)}
def legal_refs(rule,law):
    vals=[]
    for item in rule.split(','):
        no,_,para=item.partition('/')
        ref={'kanun':law,'madde':no}
        if para:ref['fikra']=para
        vals.append(ref)
    return vals
def category(g,refs):
    if g=='TR':return 'ortak:turkce-yazisma'
    if g=='CMK':return '5271:yazi-isleri-kapsam'
    return 'anayasa:temel' if int(refs[0]['madde'])<75 else 'anayasa:organlar'
def validate(r):
    g=group(r['id']);refs=r['maddeler'];num=code(r['id'])
    ensure(r['pasif'] is True and r['state'] in ['HOLD','QUARANTINE','DUPLICATE'],'active')
    ensure(r['bolum']==category(g,refs),'category')
    ensure(len(set(map(fingerprint,refs)))==len(refs),'duplicate norm')
    if g=='TR':
        ensure(not refs and r['url'].startswith('https://yazim.tdk.gov.tr/content/'),'TDK')
    elif g=='CMK':
        ensure(refs and all(m['kanun']=='5271' and m['madde']!='314' for m in refs),'wrong law')
        if num=='0412':ensure(r['crossRefs']==legal_refs('220,314','5237'),'TCK')
    else:
        ensure(all(m['kanun']=='anayasa' and 12<=int(m['madde'])<=160 for m in refs),'constitution')
        if num in Q:ensure(r['state']=='QUARANTINE' and not r.get('draft'),'quarantine')
        else:ensure(not any(m['madde'] in {'100','143','145','156','157'} for m in refs),'repealed')
    if num in ALIASES and g=='TR':ensure(r['state']=='DUPLICATE' and code(r['alias'])==ALIASES[num] and not r.get('draft'),'alias')
    if r['state']=='HOLD':
        d=r['draft']
        ensure(len(d['choices'])==len(set(d['choices']))==5 and all(s.strip() for s in d['choices']) and type(d['correct'])==int and 0<=d['correct']<5,'options')
        ensure(not re.search(r'\b[A-E](?:\)|\.| şıkkı| seçeneği)',d['explanation']),'letter')
        ensure(d['question'].endswith('?') and d['explanation'],'missing')
def make():
    rows=[read(f) for f in sorted(DATA.glob('*.json'))]
    byid={x['question']['id']:x for x in rows}
    ensure(len(rows)==len(byid)==50,'API count')
    original={x['id']:x for x in items(ROOT/'src/data/gys-sorular-eski-havuz-imported.json','item') if x['id'] in byid}
    active={x['id'] for x in items(ROOT/'public/dosyalar/gys-sorular-havuz.json','item')}
    laws={x:read(ART/(x+'.json')) for x in ['2709','5271','5237']}
    docs={k:DATA/(n+'.html') for k,n in TDK.items()}
    docs['aym']=DATA/'aym.html'
    for k,t in [('04','SAYILARIN YAZILIŞI'),('05','BÜYÜK HARFLERİN'),('09','NOKTALAMA İŞARETLERİ'),('aym','Anayasa Mahkemesi')]:
        ensure(t in html.unescape(docs[k].read_text('utf8')),k)
    inputs={}
    for stem in ['turkce','hukuk']:
        for line in (HERE/(stem+'.txt')).read_text('utf8').splitlines():
            no,rule,skill,question,answer,*options,why=line.split('|')
            key=stem,no
            ensure(key not in inputs,'repeated key')
            inputs[key]=(rule,skill,question,answer,options,why)
    out=[]
    trids={code(i):i for i in byid if group(i)=='TR'}
    for id,v in byid.items():
        g=group(id);n=code(id);q=v['question'];old=original[id];rv=v['review']
        ensure(q['pasif'] and old['pasif'] and id not in active and old['soru']==q['soru'] and rv['question_id']==id,'source '+id)
        ensure(rv['verdict']==('quarantine' if n in Q else 'needs_fix'),'decision')
        alias=ALIASES.get(n) if g=='TR' else None
        state='QUARANTINE' if n in Q else 'DUPLICATE' if alias else 'HOLD'
        r=dict(id=id,state=state,pasif=True,sourceFile=q['fileName'],oldCategory=q['bolum'],revision=q['revision'],
            reviewedAt=rv['created_at'],priorScore=rv['score'],priorDecision=rv['verdict'],reviewHash=fingerprint(rv),
            originHash=fingerprint(old),sourceHash=sha(norm(q['soru'])),apiHash=fingerprint(q),rights='DISCOVERY_ONLY',
            approval=None,crossRefs=[],newScore=None)
        if alias:r.update(alias=trids[alias],reason='Aynı kazanım ve yakın soru kalıbı',skill='Ara söz' if n=='0328' else 'Tırnaksız aktarma');rule='09'
        elif n in Q:r.update(reason=Q[n],skill='Yasama' if n=='0468' else 'Yürütme');rule='100' if n=='0468' else '104/17'
        else:
            rule,skill,question,answer,options,why=inputs.pop(('turkce' if g=='TR' else 'hukuk',n))
            choices=[answer]+options;random.Random(id).shuffle(choices)
            r.update(skill=skill,draft=dict(question=question,choices=choices,correct=choices.index(answer),explanation=why))
        if g=='TR':
            refs=[];url='https://yazim.tdk.gov.tr/content/'+TDK[rule]+'.html'
            r.update(version=digest(docs[rule]),sourceKind='TDK',rule=TDK[rule])
        else:
            law='5271' if g=='CMK' else '2709';url=laws[law]['mevzuatUrl']
            refs=legal_refs(rule,'5271' if g=='CMK' else 'anayasa')
            if n=='0412':r['crossRefs']=legal_refs('220,314','5237')
            r.update(version=laws[law]['surum'],sourceKind=law,rule=rule)
            for m in refs+r['crossRefs']:
                k='2709' if m['kanun']=='anayasa' else m['kanun']
                article=next(t for t in laws[k]['maddeler'] if t['no']==m['madde'])
                ensure(state=='QUARANTINE' or not article['fikralar'][0].startswith('(Mülga:'),'repealed')
        r.update(url=url,maddeler=refs,bolum=category(g,refs))
        validate(r);out.append(r)
    ensure(not inputs,'unused')
    check=json.loads(subprocess.check_output(['node',str(HERE/'check.mjs')],input=json.dumps(out).encode(),cwd=ROOT))
    ensure(len(check)==50 and all(check),'category map or K17')
    return out
def matches(out):
    drafts=[r for r in out if 'draft' in r]
    keys=[concept(norm(r['draft']['question'])) for r in drafts]
    for r in drafts:r['near']=[]
    def score(id,stem):
        ws=concept(norm(stem))
        for r,k in zip(drafts,keys):
            if r['id']==id:continue
            v=2*len(k&ws)/(len(k)+len(ws))
            if v>=.80:r['near'].append([id,round(v,4)])
    for f in sorted((ROOT/'src/data').glob('gys-sorular*.json')):
        for q in items(f,'item'):score(q['id'],q['soru'])
    for r in drafts:score(r['id'],r['draft']['question'])
def save(c,out):
    c.execute('create table if not exists k17_revision(id text,sourceRevision int,hash text,payload text,primary key(id,sourceRevision))')
    c.execute('begin immediate')
    try:
        if c.execute('select 1 from candidate where lease>unixepoch()').fetchone():raise RuntimeError('writer busy')
        for r in out:
            v=(r['id'],r['revision'],fingerprint(r),json.dumps(r,ensure_ascii=False))
            c.execute('insert or ignore into k17_revision values(?,?,?,?)',v)
            ensure(c.execute('select hash from k17_revision where id=? and sourceRevision=?',v[:2]).fetchone()[0]==v[2],'revision conflict')
        c.commit()
    finally:
        if c.in_transaction:c.rollback()
if __name__=='__main__':
    out=make();matches(out)
    c=db();save(c,out);save(c,out)
    DOC.mkdir(exist_ok=True)
    result=dict(finding='fnd_42bf8d223c32101c7cdc79f6',dot='cmt_7853b9a64cefd4584bf874bd',groupCounts=collections.Counter(map(group,[x['id'] for x in out])),states=collections.Counter(x['state'] for x in out),sources={f.name:digest(f) for f in [ART/(k+'.json') for k in ('2709','5271','5237')]+[DATA/'aym.html']+[DATA/(s+'.html') for s in TDK.values()]},items=out)
    target=DOC/'pasif.json'
    target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n','utf8')
    print(result['groupCounts'],result['states'],digest(target),sum(bool(r.get('near')) for r in out))
