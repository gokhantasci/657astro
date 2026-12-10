import json, os, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MEV = os.path.join(ROOT, 'public', 'dosyalar', 'gys-mevzuat')
SRC = {'k': '7201', 'u': 'uets-yon', 't': 'tebligat-yon', 'sc': 'segbis-ceza', 'sh': 'segbis-hukuk'}
AD = {'k': '7201 s.K. m. ', 'u': 'Elektronik Tebligat Yön. m. ', 't': 'Tebligat Yön. m. ',
      'sc': 'Ceza SEGBİS Yön. m. ', 'sh': 'Hukuk SEGBİS Yön. m. '}
KAD = {'k': '7201 sayılı Tebligat Kanunu m. ', 'u': 'Elektronik Tebligat Yönetmeliği m. ',
       't': 'Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. ',
       'sc': 'Ceza Muhakemesinde SEGBİS Yönetmeliği m. ', 'sh': 'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. '}
DATA = {}
for key, f in SRC.items():
    d = json.load(open(os.path.join(MEV, f + '.json'), encoding='utf-8'))
    DATA[key] = {'url': d['mevzuatUrl'], 'm': {m['id']: ' '.join(m['fikralar']) for m in d['maddeler']}}

def mid(src, no):
    s = str(no)
    if s.lower().startswith('ek madde'):
        return 'ek' + s.split()[-1]
    if src == 'k':
        return 'm' + s.lower().replace('/', '')
    return 'm' + s

_sira = {}
def Q(bolum, seviye, tur, md, alinti, soru, dogru, yanlis, aciklama, on):
    """md: [(src, no)], alinti: [(src, no, snippet)]"""
    assert len(yanlis) >= 4, soru[:50]
    assert not (set(dogru) & set(yanlis))
    allx = dogru + yanlis
    assert len(set(allx)) == len(allx), soru[:60]
    for part in [soru, aciklama] + allx:
        assert '—' not in part, part[:50]
    parts = []
    for src, no, sn in alinti:
        t = DATA[src]['m'][mid(src, no)]
        assert sn in t, (src, no, sn)
        parts.append(sn)
    n = _sira.get(on, 0) + 1
    _sira[on] = n
    kanun = 'segbis' if bolum.startswith('segbis') else '7201'
    s0 = md[0][0]
    madde = ', '.join(AD[s] + str(no) for s, no in md)
    kaynak = '; '.join(KAD[s] + str(no) for s, no in md)
    # mevzuatUrl: ilk kaynağın adresi
    url = DATA[s0]['url']
    mm = []
    for s, no in md:
        mm.append({'kanun': SRC[s], 'madde': str(no)})
    return {
        'id': 'gece-c-%s-%03d' % (on, n), 'kanun': kanun, 'bolum': bolum, 'seviye': seviye, 'tur': tur,
        'surum': '2026-12-09', 'kaynakTuru': 'ozgun', 'madde': madde, 'maddeler': mm,
        'kaynak': kaynak + ' (' + url + ')', 'mevzuatUrl': url, 'mevzuatAlinti': ' '.join(parts),
        'soru': soru, 'dogru': dogru, 'yanlis': yanlis, 'aciklama': aciklama, 'guven': 95,
    }

def K(kok):
    return '**' + kok + '**'
