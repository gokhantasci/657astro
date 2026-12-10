import json, sys
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
for f in ['gece-a-02-lib.py', 'gece-a-02-492a.py', 'gece-a-02-492b.py', 'gece-a-02-4721.py']:
    exec(compile(open(D + f, encoding='utf-8').read(), f, 'exec'))
ids = [q['id'] for q in OUT]
assert len(ids) == len(set(ids))
json.dump(OUT, open('d:/Yazılım/657astro/src/data/gys-sorular-ozgun-mevzuat-a-02.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(OUT))
