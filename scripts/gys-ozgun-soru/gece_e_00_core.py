# -*- coding: utf-8 -*-
# gece-e-: 4787 / 5395 / cocuk-teslim-yon / adli-destek (yon + 63 CBK) / 1 sayili CBK ozgun sorulari (yardimci modul)
import json, re, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MEV = os.path.join(ROOT, 'public', 'dosyalar', 'gys-mevzuat')

KAYNAK = {
    'af': dict(f='4787.json', kod='4787', bolum='4787:aile-mahkemeleri', etiket='4787 s.K.'),
    'ck': dict(f='5395.json', kod='5395', bolum='5395:cocuk-koruma', etiket='5395 s.K.'),
    'ct': dict(f='cocuk-teslim-yon.json', kod='cocuk-teslim-yon', bolum='5395:cocuk-koruma', etiket='Çocuk Teslimi ve Çocukla Kişisel İlişki Kurulmasına İlişkin İlam ve Tedbir Kararlarının Yerine Getirilmesine Dair Yönetmelik'),
    'ad': dict(f='adli-destek-yon.json', kod='adli-destek-yon', bolum='adli-destek:yonetmelik', etiket='Adli Destek ve Mağdur Hizmetleri Yönetmeliği'),
    'cb': dict(f='adli-destek.json', kod='adli-destek', bolum='63cbk:suctan-magdurlar', etiket='63 sayılı CBK'),
    'c1': dict(f='1-cbk.json', kod='1-cbk', bolum='1cbk:adalet-merkez', etiket='1 sayılı CBK'),
}
_cache = {}
_url = {}

def _yukle(b):
    f = KAYNAK[b]['f']
    if f not in _cache:
        with open(os.path.join(MEV, f), encoding='utf-8') as fh:
            d = json.load(fh)
        m = {}
        for x in d['maddeler']:
            m.setdefault(x['id'], x)
        _cache[f] = m
        _url[b] = d['mevzuatUrl']
    return _cache[f]

def _n(s):
    return re.sub(r'\s+', ' ', s).strip()

SORULAR = []
HATA = []
_sayac = {}

def Q(b, sev, tur, mid, alinti, soru, dogru, yanlis, acik, ek=None):
    """ek: [(kaynak, madde_id)] ek maddeler (capraz-madde)"""
    k = KAYNAK[b]
    _yukle(b)
    _sayac[b] = _sayac.get(b, 0) + 1
    sid = 'gece-e-%s-%03d' % (b, _sayac[b])
    liste = [(b, mid)] + list(ek or [])
    metin = ''
    maddeler = []
    etiketler = []
    for (bb, mm) in liste:
        mp = _yukle(bb)
        m = mp[mm]
        metin += ' ' + ' '.join(m['fikralar'])
        kk = KAYNAK[bb]
        no = m['no'].replace('Ek Madde ', 'Ek ').replace('Geçici Madde ', 'Geçici ')
        maddeler.append({'kanun': kk['kod'], 'madde': no})
        etiketler.append('%s m. %s' % (kk['etiket'], no))
    alintilar = alinti if isinstance(alinti, list) else [alinti]
    for a in alintilar:
        for x in [x.strip() for x in a.split('...') if x.strip()]:
            if _n(x) not in _n(metin):
                HATA.append('%s: alinti metinde yok: %s' % (sid, x[:90]))
    if len(yanlis) < 5:
        HATA.append('%s: yanlis < 5' % sid)
    if len(set(dogru + yanlis)) != len(dogru + yanlis):
        HATA.append('%s: tekrarlayan sik' % sid)
    for t in [soru, acik] + dogru + yanlis:
        if '—' in t:
            HATA.append('%s: uzun tire' % sid)
    kay = '; '.join(etiketler)
    SORULAR.append({
        'id': sid, 'kanun': 'magdur-cocuk-aile' if b != 'c1' else '1cbk',
        'bolum': k['bolum'], 'seviye': sev, 'tur': tur, 'surum': '2026-12-09', 'kaynakTuru': 'ozgun',
        'madde': kay, 'maddeler': maddeler,
        'kaynak': kay + ' (' + _url[b] + ')', 'mevzuatUrl': _url[b],
        'mevzuatAlinti': ' ... '.join(_n(a) for a in alintilar),
        'soru': soru, 'dogru': dogru, 'yanlis': yanlis, 'aciklama': acik, 'guven': 95,
    })
