# -*- coding: utf-8 -*-
# gece-d-: 63 / 6245 / 2802 / 3717 / 4982 / 5510 / 5302 ozgun sorulari (yardimci modul)
import json, re, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MEV = os.path.join(ROOT, 'public', 'dosyalar', 'gys-mevzuat')

KAYNAK = {
    '63':   dict(f='63.json',   kanun='63',   bolum='63cbk:suctan-magdurlar', etiket='63 sayılı CBK'),
    '6245': dict(f='6245.json', kanun='6245', bolum='6245:harcirah', etiket='6245 s.K.'),
    '2802': dict(f='2802.json', kanun='2802', bolum='yargi:komisyon-orgut', etiket='2802 s.K.'),
    '3717': dict(f='3717.json', kanun='3717', bolum='3717:yol-gideri-tazminat', etiket='3717 s.K.'),
    '4982': dict(f='4982.json', kanun='4982', bolum='4982:bilgi-edinme', etiket='4982 s.K.'),
    '5510': dict(f='5510.json', kanun='5510', bolum='5510:idari-para-cezalari', etiket='5510 s.K.'),
    '5302': dict(f='5302.json', kanun='ortak', bolum='ortak:5302-il-ozel', etiket='5302 s.K.'),
}
_cache = {}
def _yukle(k):
    if k not in _cache:
        with open(os.path.join(MEV, KAYNAK[k]['f']), encoding='utf-8') as fh:
            d = json.load(fh)
        _cache[k] = (d, {m['id']: m for m in d['maddeler']})
    return _cache[k]

def _n(s):
    return re.sub(r'\s+', ' ', s).strip()

SORULAR = []
HATA = []
_sayac = {}

def Q(k, sev, tur, mid, alinti, soru, dogru, yanlis, acik, fikra=None, ek=None):
    """k: kanun anahtari; mid: madde id (m6 ...); fikra: bent/fikra etiketi; ek: [(mid,fikra)] capraz"""
    kk = KAYNAK[k]
    d, mp = _yukle(k)
    _sayac[k] = _sayac.get(k, 0) + 1
    sid = 'gece-d-%s-%03d' % (k, _sayac[k])
    ids = [(mid, fikra)] + list(ek or [])
    hepsi = ''
    maddeler = []
    etik = []
    for i, f in ids:
        m = mp[i]
        hepsi += ' ' + ' '.join(m['fikralar'])
        no = m['no']
        o = {'kanun': k, 'madde': no}
        if f:
            o['fikra'] = f
        maddeler.append(o)
        etik.append(no + ('/' + f if f else ''))
    al = alinti if isinstance(alinti, list) else [alinti]
    for a in al:
        for p in [x.strip() for x in a.split('...') if x.strip()]:
            if _n(p) not in _n(hepsi):
                HATA.append('%s: alinti metinde yok: %s' % (sid, p[:90]))
    if len(yanlis) < 5: HATA.append('%s: yanlis<5' % sid)
    if not dogru: HATA.append('%s: dogru yok' % sid)
    tum = soru + ' ' + acik + ' '.join(dogru + yanlis)
    if '—' in tum: HATA.append('%s: uzun tire' % sid)
    if len(set(dogru + yanlis)) != len(dogru + yanlis): HATA.append('%s: yinelenen sik' % sid)
    SORULAR.append({
        'id': sid, 'kanun': kk['kanun'], 'bolum': kk['bolum'], 'seviye': sev, 'tur': tur,
        'surum': '2026-12-09', 'kaynakTuru': 'ozgun',
        'madde': kk['etiket'] + ' m. ' + ', m. '.join(etik),
        'maddeler': maddeler,
        'kaynak': kk['etiket'] + ' m. ' + ', m. '.join(etik) + ' (' + d['mevzuatUrl'] + ')',
        'mevzuatUrl': d['mevzuatUrl'],
        'mevzuatAlinti': ' ... '.join(_n(x) for x in al),
        'soru': soru, 'dogru': dogru, 'yanlis': yanlis, 'aciklama': acik, 'guven': 95,
    })

def yaz():
    if HATA:
        print('HATA', len(HATA))
        for h in HATA: print(' ', h)
        raise SystemExit(1)
    yol = os.path.join(ROOT, 'src', 'data', 'gys-sorular-ozgun-mevzuat-d-02.json')
    with open(yol, 'w', encoding='utf-8') as fh:
        json.dump(SORULAR, fh, ensure_ascii=False, indent=2)
        fh.write('\n')
    print('yazildi', len(SORULAR), yol)
