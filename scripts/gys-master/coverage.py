"""Local subject hints only. Never infer license, enactment or exam eligibility."""
from inventory import *

def canonical(label):
    s=norm(label)
    if not s:return 'HOLD'
    if 'turkiye cumhuriyeti anayasasi' in s:return 'Anayasa'
    if s in ('turkce','matematik','halkla iliskiler'):return label
    m=re.match(r'^(\d+) sayili ',s)
    if m and 'kanun' in s and 'kararname' not in s:
        return {'6100':'HMK','5271':'CMK','5237':'TCK','2004':'İcra'}.get(m[1],m[1])
    return 'unit:'+sha(s)[:24]

def group_units(c):
    c.executescript("""
    create table if not exists unit_map(unit text primary key,code text);
    create table if not exists local_subject(id text primary key,code text,method text);
    """)
    c.execute('begin immediate')
    try:
        if c.execute('select 1 from local_subject limit 1').fetchone():return
        c.executemany('insert or ignore into unit_map values(?,?)',
            [(s,canonical(s)) for s, in c.execute("select distinct unit from trace where file='sorular.txt' and unit<>''")])
        c.execute("""insert into local_subject
          select a.id,case when count(distinct u.code)=1 then min(u.code) else 'HOLD' end,
          case when count(distinct u.code)=1 then 'source-unit' else 'unit-conflict' end
          from candidate a join trace t using(id) join unit_map u using(unit)
          where a.topic='?' and t.file='sorular.txt' group by a.id""")
        c.commit()
    finally:
        if c.in_transaction:c.rollback()

def batch_local(c,limit=2500):
    group_units(c)
    rows=c.execute("""select t.file,t.line,t.id from trace t join candidate a using(id)
      left join local_subject s using(id) where a.topic='?' and s.id is null
      and t.file in ('sorular.txt','kamusinav_sorular.txt') order by t.file,t.line limit ?""",(limit,)).fetchall()
    if not rows:return 0
    byfile=collections.defaultdict(dict)
    for file,line,key in rows:byfile[file][line]=key
    rules={'Anayasa':r'\b(anayasa\w*|tbmm|yasama yetkisi)\b','CMK':r'\b(ceza muhakemesi|iddianame|sorusturma evresi)\b',
      'İcra':r'\b(icra mudur\w*|icra daire\w*|haciz|iflas)\b','657':r'\b(devlet memurlari kanunu\w*|kademe ilerlemesi\w*)\b',
      'Türkçe':r'\b(yazim yanlisi|noktalama isaret\w*|cumlelerin hangisinde|sozcuk turu|anlatim bozuklugu)\b',
      'Matematik':r'\b(denklemi\w*|tam sayi\w*|dogal sayi\w*|carpanlarina)\b',
      'Halkla ilişkiler':r'\b(halkla iliskiler\w*|beden dili\w*)\b','Tarih':r'\b(osmanli|kurtulus savasi|lozan|mondros)\b'}
    out=[]
    for file,ids in byfile.items():
        last=max(ids)
        for line,(_,parts) in enumerate(txt(SRC/file),1):
            if line>last:break
            if line not in ids:continue
            stem=norm(' '.join(parts[:next((i for i,t in enumerate(parts) if re.match(r'^[A-E][.)]',t)),len(parts))]))
            labels=[k for k,r in rules.items() if re.search(r,stem)]
            out.append((ids[line],labels[0] if len(labels)==1 else 'HOLD','local-rule'))
    c.execute('begin immediate')
    try:
        c.executemany('insert or ignore into local_subject values(?,?,?)',out)
        c.commit()
    finally:
        if c.in_transaction:c.rollback()
    return len(out)
