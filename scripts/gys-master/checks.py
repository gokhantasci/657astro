"""Incremental local checks, never write to source files or infer legal correctness."""
from inventory import ROOT, items, digest, norm, sha
from pipeline import valid_choices

def flags(a):
    found=[]
    if not norm(str(a.get('soru') or '')):found.append('stem')
    right,wrong=a.get('dogru'),a.get('yanlis')
    if not all(isinstance(x,list) for x in (right,wrong)) or not all(
            isinstance(s,str) and norm(s) for s in right+wrong):
        found.append('choices')
    else:
        if not valid_choices(right,wrong):found.append('pool')
        if {norm(x) for x in right} & {norm(x) for x in wrong}:found.append('conflict')
    if not a.get('aciklama'):found.append('explanation')
    if not a.get('bolum'):found.append('category')
    if not (a.get('maddeler') or a.get('kaynak') or a.get('mevzuatUrl')):found.append('source')
    return ','.join(found)

def scan(c,folder=ROOT/'src/data',limit=120):
    c.executescript("""
        create table if not exists bank_scan(file text primary key,hash text,pos integer,done integer);
        create table if not exists bank_check(file text,n integer,qid text,stem text,active integer,flags text,
            primary key(file,n));
        create index if not exists bank_check_stem on bank_check(stem);
    """)
    paths=sorted(folder.glob('gys-sorular*.json'))
    if not paths:raise RuntimeError('bank missing')
    # Only hashed stems, local identifiers and reasons. Changed files invalidate their own results.
    c.execute('begin immediate')
    try:
        names={f.name for f in paths}
        for name, in c.execute('select file from bank_scan').fetchall():
            if name not in names:
                c.execute('delete from bank_check where file=?',(name,))
                c.execute('delete from bank_scan where file=?',(name,))
        prior={r[0]:tuple(r[1:]) for r in c.execute('select * from bank_scan')}
        jobs=[]
        for f in paths:
            sig=digest(f)
            old,pos,done=prior.get(f.name,(None,0,0))
            if sig!=old:
                c.execute('delete from bank_check where file=?',(f.name,))
                c.execute('insert or replace into bank_scan values(?,?,0,0)',(f.name,sig))
                pos,done=0,0
            if not done:jobs.append((f,sig,pos))
        processed=0
        for f,sig,pos in jobs:
            block=[]
            done=1
            for n,a in enumerate(items(f,'item')):
                if n<pos:continue
                if processed+len(block)>=limit:
                    done=0
                    break
                stem=norm(str(a.get('soru') or ''))
                block.append((f.name,n,a['id'],sha(stem) if stem else None,int(not a.get('pasif')),flags(a)))
            if digest(f)!=sig:raise RuntimeError('bank drift during check')
            c.executemany('insert into bank_check values(?,?,?,?,?,?)',block)
            c.execute('update bank_scan set pos=?,done=? where file=?',(pos+len(block),done,f.name))
            processed+=len(block)
            if processed>=limit:break
        c.commit()
        return processed
    finally:
        if c.in_transaction:c.rollback()

def counts(c):
    return dict(zip(('checked','active','flaggedActive','conflictingActive','remainingFiles'),
        c.execute("""select count(*),coalesce(sum(active),0),count(*) filter(where active and flags!=''),
          count(*) filter(where active and instr(flags,'conflict')>0),
          (select count(*) from bank_scan where done=0) from bank_check""").fetchone()))
