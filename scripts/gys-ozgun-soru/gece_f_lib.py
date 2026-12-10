# -*- coding: utf-8 -*-
# gece-f-: adalet genelgeleri, disiplin, atama, gys yonetmeligi, bigm (yardimci modul)
import json, re, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MEV = os.path.join(ROOT, 'public', 'dosyalar', 'gys-mevzuat')
_d = {}
def _load(f):
    if f not in _d:
        with open(os.path.join(MEV, f + '.json'), encoding='utf-8') as fh:
            d = json.load(fh)
        d['_idx'] = {m['id']: m for m in d['maddeler']}
        _d[f] = d
    return _d[f]

# anahtar: (dosya, etiket, onek)
KAYNAK = {
 'dis': ('adalet-disiplin', 'Adalet Bakanlığı Disiplin Yönetmeliği', 'dis'),
 'atm': ('adalet-atama', 'Adalet Bakanlığı Memur Sınav, Atama ve Nakil Yönetmeliği', 'atm'),
 'gys': ('adalet-gys', 'Adalet Bakanlığı Personeli Görevde Yükselme ve Ünvan Değişikliği Yönetmeliği', 'gys'),
}
SORULAR, HATA = [], []
_say = {}

def Q(b, sev, tur, mid, alinti, soru, dogru, yanlis, acik, ek=None):
    f, etiket, onek = KAYNAK[b] if b in KAYNAK else (b, None, None)
    d = _load(f)
    if etiket is None:
        etiket = d['ad']
        onek = b.replace('adalet-genelge-', 'g').replace('bigm-', 'b').replace('bigm', 'bigm')
    _say[onek] = _say.get(onek, 0) + 1
    sid = 'gece-f-%s-%03d' % (onek, _say[onek])
    ids = [mid] + list(ek or [])
    metin, maddeler, et = '', [], []
    for i in ids:
        m = d['_idx'][i]
        metin += ' ' + ' '.join(m['fikralar'])
        no = m['no']
        et.append(no)
        maddeler.append({'kanun': d['kod'], 'madde': no})
    n = lambda s: re.sub(r'\s+', ' ', s).strip()
    al = alinti if isinstance(alinti, list) else [alinti]
    fold = lambda t: t.translate(str.maketrans('âîûÂÎÛ', 'aiuAIU'))
    ns = n(metin); fs = fold(ns)
    yeni = []
    for a in al:
        parca = []
        for p in [x.strip() for x in a.split('...') if x.strip()]:
            j = fs.find(fold(n(p)))
            if j < 0:
                HATA.append('%s: alinti yok: %s' % (sid, p[:80]))
            else:
                parca.append(ns[j:j + len(n(p))])
        yeni.append(' ... '.join(parca))
    al = yeni
    if len(yanlis) < 5: HATA.append('%s: yanlis<5' % sid)
    for t in [soru, acik] + dogru + yanlis:
        if '—' in t: HATA.append('%s: uzun tire' % sid)
    gen = d['kod'].startswith('adalet-genelge') or d['kod'].startswith('bigm')
    if gen:
        madde = '%s, %s' % (etiket, ', '.join(et))
    else:
        madde = '%s m. %s' % (etiket, ', m. '.join(et))
    SORULAR.append({
        'id': sid, 'kanun': d['kod'], 'bolum': d['bolumler'][0], 'seviye': sev, 'tur': tur,
        'surum': '2026-12-09', 'kaynakTuru': 'ozgun', 'madde': madde, 'maddeler': maddeler,
        'kaynak': madde + ' (' + d['mevzuatUrl'] + ')', 'mevzuatUrl': d['mevzuatUrl'],
        'mevzuatAlinti': ' ... '.join(n(a) for a in al),
        'soru': soru, 'dogru': dogru, 'yanlis': yanlis, 'aciklama': acik, 'guven': 95})

def yaz(ad):
    out = os.path.join(ROOT, 'src', 'data', ad)
    allq = SORULAR
    ids = [q['id'] for q in allq]
    assert len(ids) == len(set(ids))
    if HATA:
        sys.stdout.reconfigure(encoding='utf-8'); print('HATA:'); [print(' ', h) for h in HATA]; sys.exit(1)
    with open(out, 'w', encoding='utf-8') as fh:
        json.dump(allq, fh, ensure_ascii=False, indent=2); fh.write('\n')
    print(len(allq), 'soru yazildi ->', out)
