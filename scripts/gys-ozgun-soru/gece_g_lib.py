# -*- coding: utf-8 -*-
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MEV = os.path.join(ROOT, 'public', 'dosyalar', 'gys-mevzuat')
SRC = {'u': 'uets-yon', 't': 'tebligat-yon', 'i': '2577', 'm': '5018', 'h': '4734'}
KODU = {'u': 'uets-yon', 't': 'tebligat-yon', 'i': '2577', 'm': '5018', 'h': '4734'}
AD = {'u': 'Elektronik Tebligat Yön. m. ', 't': 'Tebligat Yön. m. ', 'i': '2577 s.K. m. ',
      'm': '5018 s.K. m. ', 'h': '4734 s.K. m. '}
KAD = {'u': 'Elektronik Tebligat Yönetmeliği m. ',
       't': 'Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. ',
       'i': '2577 sayılı İdari Yargılama Usulü Kanunu m. ',
       'm': '5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanunu m. ',
       'h': '4734 sayılı Kamu İhale Kanunu m. '}
DATA = {}
for key, f in SRC.items():
    d = json.load(open(os.path.join(MEV, f + '.json'), encoding='utf-8'))
    m = {}
    for x in d['maddeler']:
        if x['no'] not in m:
            m[x['no']] = ' '.join(x['fikralar'])
        m[x['id']] = ' '.join(x['fikralar'])
    DATA[key] = {'url': d['mevzuatUrl'], 'm': m}

_sira = {}


def K(kok):
    return '**' + kok + '**'


def Q(bolum, kanun, seviye, tur, md, alinti, soru, dogru, yanlis, aciklama, on):
    """md: [(src, no[, fikra])], alinti: [(src, no, snippet)]"""
    assert len(yanlis) >= 5, soru[:60]
    assert not (set(dogru) & set(yanlis)), soru[:60]
    allx = dogru + yanlis
    assert len(set(allx)) == len(allx), soru[:60]
    for part in [soru, aciklama] + allx:
        assert '—' not in part and '–' not in part, part[:60]
    assert soru.count('**') % 2 == 0, soru[:60]
    parts = []
    for src, no, sn in alinti:
        t = DATA[src]['m'][str(no)]
        assert sn in t, (src, no, sn)
        parts.append(sn)
    n = _sira.get(on, 0) + 1
    _sira[on] = n
    s0 = md[0][0]
    def et(x):
        no = str(x[1])
        if no.startswith('gecici-'):
            return AD[x[0]].replace(' m. ', ' ') + 'Geçici Madde ' + no.split('-')[1]
        return AD[x[0]] + no + ('/' + x[2] if len(x) > 2 else '')
    madde = ', '.join(et(x) for x in md)
    kaynak = '; '.join(KAD[x[0]].replace(' m. ', ' ') + 'Geçici Madde ' + str(x[1]).split('-')[1] if str(x[1]).startswith('gecici-') else KAD[x[0]] + str(x[1]) for x in md)
    url = DATA[s0]['url']
    mm = []
    for x in md:
        o = {'kanun': KODU[x[0]], 'madde': str(x[1])}
        if len(x) > 2:
            o['fikra'] = x[2]
        mm.append(o)
    return {
        'id': 'gece-g-%s-%03d' % (on, n), 'kanun': kanun, 'bolum': bolum, 'seviye': seviye, 'tur': tur,
        'surum': '2026-12-09', 'kaynakTuru': 'ozgun', 'madde': madde, 'maddeler': mm,
        'kaynak': kaynak + ' (' + url + ')', 'mevzuatUrl': url, 'mevzuatAlinti': ' '.join(parts),
        'soru': soru, 'dogru': dogru, 'yanlis': yanlis, 'aciklama': aciklama, 'guven': 95,
    }
