# -*- coding: utf-8 -*-
# gece-b-: 7126 / 5188 / adli-onleme / 3071 ozgun sorulari (yardimci modul)
import json, re, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MEV = os.path.join(ROOT, 'public', 'dosyalar', 'gys-mevzuat')

def _load(f):
    with open(os.path.join(MEV, f), encoding='utf-8') as fh:
        return json.load(fh)

KAYNAK = {
    'sv': dict(f='7126.json', kod='7126', bolum='7126:sivil-savunma', kanun='guvenlik', etiket='7126 s.K.'),
    'og': dict(f='7126-5188.json', kod='5188', bolum='5188:ozel-guvenlik', kanun='guvenlik', etiket='5188 s.K.'),
    'ad': dict(f='onleme-arama-yon.json', kod='onleme-arama-yon', bolum='adli:onleme-aramalari', kanun='guvenlik', etiket='Adli ve Önleme Aramaları Yön.'),
    'di': dict(f='3071.json', kod='3071', bolum='3071:dilekce', kanun='3071', etiket='3071 s.K.'),
}
URL = {
    'sv': 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=7126&MevzuatTur=1&MevzuatTertip=3',
    'og': 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5188&MevzuatTur=1&MevzuatTertip=5',
    'ad': 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=8203&MevzuatTur=7&MevzuatTertip=5',
    'di': 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=3071&MevzuatTur=1&MevzuatTertip=5',
}
_cache = {}
def _madde_metin(b, mid):
    k = KAYNAK[b]
    if k['f'] not in _cache:
        d = _load(k['f'])
        _cache[k['f']] = {m['id']: m for m in d['maddeler']}
    m = _cache[k['f']][mid]
    return m, ' '.join(m['fikralar'])

def _n(s):
    return re.sub(r'\s+', ' ', s).strip()

SORULAR = []
HATA = []
_sayac = {'sv': 0, 'og': 0, 'ad': 0, 'di': 0}
_ONEK = {'sv': 'sv', 'og': 'og', 'ad': 'ad', 'di': 'di'}

def Q(b, sev, tur, mid, alinti, soru, dogru, yanlis, acik, ek=None):
    """mid: madde id (m7, ek12 ...); ek: ek (kanun,mid) listesi capraz maddeler icin"""
    k = KAYNAK[b]
    _sayac[b] += 1
    sid = 'gece-b-%s-%03d' % (_ONEK[b], _sayac[b])
    ids = [mid] + [x for x in (ek or [])]
    metin_hepsi = ''
    maddeler = []
    etiketler = []
    for i in ids:
        m, t = _madde_metin(b, i)
        metin_hepsi += ' ' + t
        no = m['no']
        mk = no.replace('Ek Madde ', 'Ek ').replace('Geçici Madde ', 'Geçici ')
        maddeler.append({'kanun': k['kod'], 'madde': re.sub(r'^Ek ', 'Ek ', mk)})
        etiketler.append(mk)
    alintilar = alinti if isinstance(alinti, list) else [alinti]
    for a in alintilar:
        parcalar = [x.strip() for x in a.split('...') if x.strip()]
        if not all(_n(x) in _n(metin_hepsi) for x in parcalar):
            HATA.append('%s: alinti metinde yok: %s' % (sid, a[:80]))
    # yanlis/dogru kontrolleri
    if len(yanlis) < 5:
        HATA.append('%s: yanlis < 5' % sid)
    if '—' in soru or any('—' in x for x in dogru + yanlis) or '—' in acik:
        HATA.append('%s: uzun tire' % sid)
    SORULAR.append({
        'id': sid,
        'kanun': k['kanun'],
        'bolum': k['bolum'],
        'seviye': sev,
        'tur': tur,
        'surum': '2026-12-09',
        'kaynakTuru': 'ozgun',
        'madde': k['etiket'] + ' m. ' + ', m. '.join(etiketler),
        'maddeler': maddeler,
        'kaynak': k['etiket'] + ' m. ' + ', m. '.join(etiketler) + ' (' + URL[b] + ')',
        'mevzuatUrl': URL[b],
        'mevzuatAlinti': ' ... '.join(_n(a) for a in alintilar),
        'soru': soru,
        'dogru': dogru,
        'yanlis': yanlis,
        'aciklama': acik,
        'guven': 95,
    })
