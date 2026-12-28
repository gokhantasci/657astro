from pathlib import Path
import json, csv, sys
from collections import Counter

def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8-sig'))

def inventory(catalog, active):
    _, profiles, _, refs = catalog
    if len({p['id'] for p in profiles}) != len(profiles):
        raise ValueError('Aynı profil iki kez bulundu')
    missing = set().union(*map(set,refs)) - active
    if missing:
        raise ValueError(f'Katalogda pakette olmayan {len(missing)} soru var')
    for p in profiles:
        empty = []
        allocations = []
        partial = []
        for name, group, quota, index, key, parts in p['units']:
            if not refs[index]:
                empty.append(name)
            if not quota:
                partial.append(name)
                continue
            # Alt kotalar belirsizse üst konu doluluğu resmî dağılımı kanıtlamaz.
            if parts and all(t[1] for t in parts) and sum(t[1] for t in parts) == quota:
                for title, n, j in parts:
                    allocations.append((name+' / '+title,n,sorted(set(refs[j]) & set(refs[index]))))
            else:
                if parts:
                    partial.append(name)
                allocations.append((name,quota,sorted(set(refs[index]))))
        owner = {}
        def assign(k, seen):
            if k in seen:
                return False
            seen.add(k)
            for q in allocations[k][2]:
                if q not in owner or assign(owner[q],seen):
                    owner[q] = k
                    return True
            return False
        for k, (_, n, _) in enumerate(allocations):
            for i in range(n):
                if not assign(k,set()):
                    break
        counts = Counter(owner.values())
        needs = [f'{title} ({n-counts[k]})' for k,(title,n,_) in enumerate(allocations) if counts[k]<n]
        total = sum(t[1] for t in allocations)
        yield [p['id'],p['tab'],p['name'],p['date'],p['target'],p['filled'],
               'arşiv' if not p['target'] else 'var' if p['planAvailable'] else 'yok',
               total,len(owner),len(empty),' | '.join(empty),' | '.join(needs),
               ' | '.join(partial),p.get('sourceUrl')]

if __name__ == '__main__':
    path = Path(sys.argv[1] if len(sys.argv)>1 else 'gys-kapsam.csv')
    catalog = read('src/gys-panel/katalog.json')
    bank = read('public/dosyalar/gys-sorular-havuz.json')
    active = {q['id'] for q in bank if not q.get('pasif')}
    if len(active)!=len(bank):
        raise ValueError('Aktif pakette pasif veya çift kimlik var')
    rows = list(inventory(catalog,active))
    with path.open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter=';')
        w.writerow(['Profil','Grup','Unvan','Tarih','Hedef','Panel doluluk','Plan','Açık kota toplamı',
                    'Tekil eşleşme','Boş konu sayısı','Boş konular','Karşılanamayan açık kotalar',
                    'Kota ayrıntısı belirsiz','Kaynak'])
        w.writerows(rows)
    print('Profil',len(rows),'Boş konu',sum(r[9] for r in rows),'Plan',Counter(r[6] for r in rows))
    print('Tekil eşleşme açığı olan planlar',[(r[0],r[7],r[8]) for r in rows if r[6]=='var' and r[7]!=r[8]])
