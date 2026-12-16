"""Audit only. Compare both local API snapshots and the persisted revisions."""
from collections import Counter
import json
import sqlite3
from build import DOC, DATA, ROOT, digest, ensure, fingerprint, items, read

files = [DOC/'pasif.json', DOC/'devam.json']
first, more = [read(f)['items'] for f in files]
rows = first + more
ids = {r['id'] for r in rows}
ensure(len(first)==50 and len(more)==150 and len(ids)==200, 'manifest')
windows = []
for folder in ['k900-more','k900-more-b']:
    snapshots = {f.stem:read(f) for f in (DATA.parent/folder).glob('*.json')}
    ensure(set(snapshots)=={r['id'] for r in more}, 'snapshot ids')
    for r in more:
        v = snapshots[r['id']]
        ensure(fingerprint(v['question'])==r['apiHash'] and
               fingerprint(v['review'])==r['reviewHash'], r['id'])
    times = sorted(v['at'] for v in snapshots.values())
    windows.append(dict(start=times[0], end=times[-1], checked=len(times)))
ensure(windows[0]['end'] < windows[1]['start'], 'overlapping reads')
with sqlite3.connect((DATA.parent/'registry.sqlite').as_uri()+'?mode=ro', uri=True) as c:
    persisted = {(i,n):(h,p) for i,n,h,p in c.execute(
        'select id,sourceRevision,hash,payload from k17_revision')}
for r in rows:
    h,p = persisted[r['id'],r['revision']]
    ensure(h==fingerprint(r)==fingerprint(json.loads(p)), r['id'])
bank = ROOT/'public/dosyalar/gys-sorular-havuz.json'
active = [q['id'] for q in items(bank,'item')]
ensure(ids.isdisjoint(active), 'active overlap')
result = dict(finding=read(files[1])['finding'], sha256={f.name:digest(f) for f in files+[bank]},
              windows=windows, changed=0, registryMatched=len(rows), active=len(active), activeOverlap=0,
              combined=Counter(r['state'] for r in rows), continuation=Counter(r['state'] for r in more))
target = DOC/'makbuz.json'
target.write_bytes((json.dumps(result, indent=2)+'\n').encode())
print(digest(target),result)
