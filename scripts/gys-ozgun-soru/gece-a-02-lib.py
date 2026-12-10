import json, re
BASE = 'd:/Yazılım/657astro/'
_cache = {}
def mev(kod):
    if kod not in _cache:
        _cache[kod] = json.load(open(BASE + f'public/dosyalar/gys-mevzuat/{kod}.json', encoding='utf-8'))
    return _cache[kod]

def alinti(kod, no, idxs=(0,)):
    d = mev(kod)
    m = next(x for x in d['maddeler'] if x['no'] == no)
    parts = []
    for i in idxs:
        f = m['fikralar'][i]
        f = re.sub(r'^Madde\s+.*?\s[\u2014\u2013-]\s+', '', f, count=1)
        f = re.sub(r'^\((?:De[gğ]i[sş]ik|Ek|Mülga)[^)]*\)\s*', '', f)
        parts.append(f.strip())
    t = ' '.join(parts)
    assert '\u2014' not in t and '\u2013' not in t, (kod, no, t)
    return t

OUT = []
def Q(id, kod, bolum, kanun, sev, tur, madde_lbl, maddeler, nos, soru, dogru, yanlis, acik, kaynak=None):
    d = mev(kod)
    al = ' | '.join(alinti(kod, n, ix) for n, ix in nos)
    for s in dogru + yanlis + [soru, acik]:
        assert '\u2014' not in s, (id, s)
    assert len(yanlis) >= 5, id
    assert len(set(dogru + yanlis)) == len(dogru + yanlis), id
    OUT.append({
        'id': id, 'kanun': kanun, 'bolum': bolum, 'seviye': sev, 'tur': tur,
        'surum': '2026-12-09', 'kaynakTuru': 'ozgun', 'madde': madde_lbl,
        'maddeler': [dict(kanun=k, madde=m) for k, m in maddeler],
        'kaynak': kaynak or f"{d['ad']} ({madde_lbl}); yerel resmî metin: {d['mevzuatUrl']}",
        'mevzuatUrl': d['mevzuatUrl'], 'mevzuatAlinti': al,
        'soru': soru, 'dogru': dogru, 'yanlis': yanlis, 'aciklama': acik, 'guven': 95})
