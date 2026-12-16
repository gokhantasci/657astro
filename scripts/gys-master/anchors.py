"""Offline evidence only. No changes to candidate status, rights or exam scope."""
from inventory import SRC,ROOT,source,sha,digest,norm,db
import json,re,collections

RULE='explicit-v1'
COMMON={
 'Türkçe':r'\b(?:alt[i] cizili (?:soz|kelime|cumle)\w*|ses olayi|yazim kurallari|birlesik sozcuk|yuklem\w*|fiilimsi\w*|paragraf\w* (?:ana dusunce|anlam butunlugu)|bu parcada|bu parcaya gore|cumlenin ogeleri)\b',
 'Matematik':r'\b(?:asal sayi\w*|rasyonel sayi\w*|aritmetik ortalama|eskenar ucgen|dik ucgen|karekok\w*|bolumunden kalan|pozitif tamsayi\w*)\b',
 'Tarih':r'\b(?:amasya genelgesi|sivas kongresi|erzurum kongresi|birinci dunya savasi|misaki milli|kuvayi milliye|mudanya ateskes|tanzimat fermani)\b',
 'Coğrafya':r'\b(?:akarsu\w*|bitki ortusu|karasal iklim|daglarin uzanis\w*|izohips\w*|yagis rejimi|nufus yogunlugu|iklim tipi\w*)\b'
}

def catalog():
    laws={}
    for f in sorted((ROOT/'public/dosyalar/gys-mevzuat').glob('*.json')):
        if not f.stem.isdigit() or f.stem=='63':continue
        data=json.loads(f.read_text('utf-8-sig'))
        title=re.sub(r'^\d+ sayili ','',norm(data['ad'])).split(' kanunu')[0]
        laws[f.stem]=dict(version=data['surum'],sha256=digest(f),url=data['mevzuatUrl'],
            title=title+' kanunu' if ' kanunu' in norm(data['ad']) and len(title)>4 else '')
    return laws

def classify(s,laws):
    hits=set(re.findall(r'\b(\d+) sayili\b',s))
    if re.search(r'\bsayili (?:karar|khk|yonetmelik|teblig|genelge|cumhurbaskanligi|tuzuk)',s):
        return 'ambiguous','HOLD'
    if hits and not re.search(r'\bkanun\w*\b',s):return 'unknown','HOLD'
    for n,d in laws.items():
        if n=='5393' and 'buyuksehir belediye' in s:continue
        if d['title'] and re.search(r'\b'+d['title']+r'(?:nun|na|nda|ndan|nu|yla)?\b',s):hits.add(n)
    if len(hits)>1:return 'multiple','HOLD'
    if hits:
        n=hits.pop()
        return ('law',n) if n in laws else ('unknown','HOLD')
    topics=[k for k,v in COMMON.items() if re.search(v,s)]
    return ('subject',topics[0]) if len(topics)==1 else ('ambiguous','HOLD')

def run(c):
    laws=catalog()
    marker=sha(json.dumps(laws,sort_keys=True)+digest(ROOT/'scripts/gys-master/anchors.py'))
    expected=dict(c.execute('select file,info from manifest'))
    todo=collections.defaultdict(dict)
    for file,line,key,method in c.execute("""select file,line,id,method from trace join local_subject using(id)
      where code='HOLD' or method in ('explicit-law','explicit-subject')"""):
        todo[file][line]=(key,method)
    rows={}
    for name,index in todo.items():
        if name not in ('sorular.txt','kamusinav_sorular.txt'):raise ValueError('unexpected source')
        f=SRC/name
        check=json.loads(expected[name])['sha256']
        if digest(f)!=check:raise ValueError('source drift')
        for i,(_,text,*_) in enumerate(source(f),1):
            if i not in index:continue
            key,method=index[i]
            s=norm(text)
            if sha(s)!=key:raise ValueError('trace mismatch')
            if key in rows:continue
            reason,code=classify(s,laws)
            if method=='unit-conflict':reason='conflict-'+reason
            rows[key]=(reason,code)
        if digest(f)!=check:raise ValueError('source drift')
    if set(rows)!={k for index in todo.values() for k,_ in index.values()}:raise ValueError('missing trace')
    c.execute('begin immediate')
    try:
        if c.execute('select 1 from candidate where lease>unixepoch()').fetchone():raise RuntimeError('busy')
        c.execute('create table if not exists anchor(id text primary key,rule text,reason text,code text)')
        if c.execute('select 1 from anchor where rule<>?',(marker,)).fetchone():raise RuntimeError('review changed rules')
        c.executemany('insert or ignore into anchor values(?,?,?,?)',[(k,marker,r,n) for k,(r,n) in rows.items()])
        if {k:(r,n) for k,r,n in c.execute('select id,reason,code from anchor')}!=rows:raise ValueError('anchor drift')
        c.executemany("""update local_subject set code=?,method=? where id=? and method='local-rule' and code='HOLD'""",
            [(n,'explicit-'+r,k) for k,(r,n) in rows.items() if r in ('law','subject')])
        c.commit()
    finally:
        if c.in_transaction:c.rollback()
    data=dict(rule=RULE,hash=marker,counts=collections.Counter(r for r,n in rows.values()),
        hints=collections.Counter(n for r,n in rows.values() if r in ('law','subject')),
        remaining=c.execute("select count(*) from local_subject where code='HOLD'").fetchone()[0],
        sources=laws,rights='DISCOVERY_ONLY',scope='Provisional local hints. All conflicting units remain on hold.')
    path=ROOT/'docs/gys-master-k882/anchors.json'
    path.write_bytes(json.dumps(data,ensure_ascii=False,sort_keys=True,indent=2).encode())
    print(data['counts'],data['remaining'],digest(path))

if __name__=='__main__':run(db())
