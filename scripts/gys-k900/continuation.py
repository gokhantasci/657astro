"""Reconcile Dot 12/16/20 lists. No writes to any active question source."""
from build import ART,DATA,DOC,ROOT,read,ensure,fingerprint,db,save,matches,sha,norm,digest,items,HERE
from collections import Counter
from pathlib import Path
import json,random,subprocess,re
LOCAL=DATA.parent/'k900-more'
PREV=read(DOC/'pasif.json')['items']
K={'anayasa':'anayasa-genelesaslar-','turkce':'ortak-5302ilozel-','cmk':'5271-korumaarama-'}
LINK={'anayasa-0178':'anayasa-0190','anayasa-0185':'anayasa-0180','anayasa-0186':'anayasa-0181',
 'anayasa-0187':'anayasa-0176','anayasa-0188':'anayasa-0179','anayasa-0399':'anayasa-0397',
 'cmk-0679':'cmk-0575','turkce-0375':'turkce-0368','md-0830':'md-0829',
 'uyap-ortak-0075':'uyap-ortak-0009','uyap-ortak-0090':'uyap-ortak-0009'}
MAP={'5271':'5271:yazi-isleri-kapsam','5275':'5275:infaz','7201':'7201:usul','5393':'ortak:5393-belediye',
 '6245':'6245:harcirah','4735':'4735:ihale-sozlesme','6100':'6100:usul','2576':'2576:bim-idare-vergi',
 '2577':'2577:ikinci-ucuncu-bolum','4734':'4734:kamu-ihale','7126':'7126:sivil-savunma','4787':'4787:aile-mahkemeleri',
 'adli-yazi':'adli:yazi-isleri-yonetmeligi','idari-yazi':'idari:yazi-isleri-yonetmeligi','492':'492:harclar','TDK':'ortak:turkce-yazisma'}
TDK={'03':LOCAL/'tdk03.html','09':DATA/'09-noktalama-isaretleri.html'}
EXTRA={'5275-infaz-0070':[('5271','280','3'),('5271','306',None)],'anayasa-0500':[('2709','175',None)],'anayasa-0535':[('2709','15',None)],'anayasa-0270':[('2709','15',None)]}
def key(id):
    for group,prefix in K.items():
        if id.startswith(prefix):return group+'-'+id.split('-')[-2]
    return re.sub(r'-[a-f0-9]{8}$','',id)
def parse():
    drafts={}
    for group in [*K,'diger']:
        for line in (HERE/('ikinci-'+group+'.txt')).read_text('utf8').splitlines():
            name,*row=line.split('|')
            if group=='diger':law=row.pop(0)
            else:
                name=group+'-'+name
                law={'anayasa':'2709','cmk':'5271','turkce':'TDK'}[group]
            ensure(len(row)==8 and name not in drafts,name)
            refs,stem,answer,*bad,why=row
            ensure(len(set([answer]+bad))==5 and stem.endswith('?') and len(why)>35 and not re.search(r'\b[A-E] (şıkkı|seçeneği)',why),name)
            choices=[answer]+bad;random.Random(name).shuffle(choices)
            drafts[name]=(law,refs,dict(question=stem,choices=choices,correct=choices.index(answer),explanation=why))
    return drafts
def verify_source(v,original,live):
    q=v['question'];rv=v['review'];id=q['id']
    ensure(q['pasif'] and original['pasif'] and id not in live and original['id']==id and original['soru']==q['soru'],id)
    ensure(rv['question_id']==id and rv['verdict']=={'F':'needs_fix','Q':'quarantine'}[v['decision']],id)
    ensure(v['hour'] in [12,16,20] and q['revision']>=1 and rv['score']<85,id)
def quarantine(k):
    if k=='7201-cezai-0064':return '7201 m.46, 3220/21 ile mülga. Eski alıntı kullanılamaz.'
    if k=='7201-cezai-0056':return 'Tarihî askerî yargı hükmü ile güncel madde bağı uyuşmuyor.'
    if k=='cmk-0136':return 'Kökte bulunmayan öncül ve birden fazla yanlış seçenek.'
    if k in ('md-0146','md-0260','md-0261','md-0281'):return 'Yürürlük tablosu veya editör satırı, soru değil.'
    if k.startswith('c23-'):return 'Çıkmış soru, iptal edilmiş dayanak ve izin incelemesi.'
    if k.startswith('ks-sem-'):return 'Üçüncü taraf kaynağı, izin ve asıl dayanak doğrulanmadı.'
    if k.startswith('md-'):return 'Tarihî veya geçici düzenleme. Güncel genel hükme dönüştürülmez.'
    return 'Resmî kaynakta istisna ve yürürlük doğrulanmadı.'
def make():
    allrows=[read(f) for f in sorted(LOCAL.glob('*.json'))]
    old={r['id'] for r in PREV}
    ids={v['question']['id'] for v in allrows}
    ensure(len(allrows)==len(ids)==150 and not ids&old,'repeat')
    ensure(Counter((x['hour'],x['decision']) for x in allrows)=={(12,'F'):44,(12,'Q'):6,(16,'F'):43,(16,'Q'):7,(20,'F'):31,(20,'Q'):19},'Dot lists')
    src={}
    for f in {x['question']['fileName'] for x in allrows}:
        ensure(re.fullmatch('gys-sorular-[a-z0-9-]+[.]json',f),f)
        for q in items(ROOT/'src/data'/f,'item'):
            if q['id'] in ids:src[f,q['id']]=q
    live={q['id'] for q in items(ROOT/'public/dosyalar/gys-sorular-havuz.json','item')}
    index={key(i):i for i in ids|old};ensure(len(index)==200,'short key collision')
    out=[];drafts=parse();laws={};sources={}
    def document(law):
        if law not in laws:
            f=ART/(law+'.json');laws[law]=read(f);sources[f.name]=digest(f)
        return laws[law]
    def ref(law,n,part=None):
        doc=document(law)
        m=next((x for x in doc['maddeler'] if x['no']==n),None)
        ensure(m and not re.search('^.{0,40}[(]Mülga:',m['fikralar'][0]),(law,n))
        return dict(kanun='anayasa' if law=='2709' else law,madde=n,**({'fikra':part} if part else {}))
    for v in allrows:
        q=v['question'];id=q['id'];k=key(id);rv=v['review'];s=src[q['fileName'],id]
        verify_source(v,s,live)
        r=dict(id=id,revision=q['revision'],sourceFile=q['fileName'],hour=v['hour'],comment=v['comment'],
          reviewHash=fingerprint(rv),sourceHash=sha(norm(q['soru'])),originHash=fingerprint(s),apiHash=fingerprint(q),
          oldCategory=q['bolum'],priorScore=rv['score'],priorDecision=rv['verdict'],reviewedAt=rv['created_at'],
          evidenceUrls=re.findall(r'https://[^\s;]+',rv['source_check'] or ''),rights='DISCOVERY_ONLY',pasif=True,
          newScore=None,approval=None,maddeler=[],crossRefs=[],bolum=None)
        if v['decision']=='Q':r.update(state='QUARANTINE',reason=quarantine(k))
        elif k in LINK:r.update(state='DUPLICATE',alias=index[LINK[k]],reason='Aynı kazanım. İkinci kopya açılmadı.')
        elif k.startswith('guvenlik-'):r.update(state='NEEDS_SOURCE',reason='5188 kapsamı dışında. Millî güç ve güvenlik için doğrulanmış konu ve ders kaynağı gerekli.')
        elif k=='md-0202':r.update(state='ARCHIVE',reason='Anayasa geçici 21/B. Tarihî altı aylık Meclis görevini sürekli yetki gibi kullanma.')
        elif k=='uyap-ortak-0046':r.update(state='CONFLICT',reason='Adli yönetmelik 5/9 ile HMK 445/3 imza koşullarını ayır. Resmî sürüm bağımsız teyit bekliyor.',bolum=MAP['adli-yazi'],maddeler=[ref('adli-yazi','5','9')],crossRefs=[ref('6100','445','3')])
        else:
            law,rule,draft=drafts.pop(k)
            if k=='anayasa-0138':
                rule='83'
                EXTRA[k]=[('2709','14',None)]
            if k=='mu-055':
                r['targetUnits']=['admm-4787','admy-4787']
                r['assignment']='PROPOSED_ONLY'
            topic=('anayasa:temel' if int(rule.split(',')[0])<75 else 'anayasa:organlar') if law=='2709' else MAP[law]
            if k=='yd-012':topic='7201:kaza-idari-mali'
            if law=='TDK':
                page=TDK[rule];version=digest(page);sources[page.name]=version
                url='https://yazim.tdk.gov.tr/content/'+('03-bazi-kelime-ve-eklerin-yazilisi.html' if rule=='03' else page.name)
            else:
                doc=document(law);url=doc['mevzuatUrl'];version=doc['surum']
                r['maddeler']=[ref(law,n) for n in rule.split(',')]
                r['crossRefs']=[ref(*x) for x in EXTRA.get(k,[])]
            r.update(state='HOLD',sourceKind=law,rule=rule,bolum=topic,url=url,version=version,draft=draft)
            if k=='md-1266':r['conflict']='15 gün, Kuruma bildirimden sonra Resmî Gazete yayımı içindir. Denetim notuyla farklılık var.'
        out.append(r)
    ensure(not drafts,'unused')
    lookup={x['id']:x for x in PREV+out}
    for r in out:
        if 'alias' in r:
            t=lookup[r['alias']];ensure(t['state']=='HOLD',r['id'])
            for f in ('bolum','maddeler','crossRefs','url','version','sourceKind','rule'):r[f]=t[f]
    staged=[r for r in out if r['state'] in ['HOLD','DUPLICATE']]
    checks=json.loads(subprocess.check_output(['node',str(HERE/'matrix.mjs')],input=json.dumps(staged).encode(),cwd=ROOT))
    ensure(len(checks)==len(staged) and all(checks),[r['id'] for r,b in zip(staged,checks) if not b])
    return out,sources
if __name__=='__main__':
    rows,sources=make()
    matches(PREV+rows)
    c=db();save(c,rows);save(c,rows)
    data=dict(finding='fnd_42bf8d223c32101c7cdc79f6',sources=sources,states=Counter(r['state'] for r in rows),items=rows)
    path=DOC/'devam.json'
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n','utf8')
    print(data['states'],digest(path),sum(bool(r.get('near')) for r in rows))
