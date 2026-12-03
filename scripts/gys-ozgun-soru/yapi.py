import json, re, sys, os
ROOT = 'D:/657astro/'
MEV = ROOT + 'public/dosyalar/gys-mevzuat/'
OUT = ROOT + 'src/data/gys-sorular-mevzuat-ozgun.json'
_cache = {}

def _alnum(s):
    s = s.replace('İ', 'i').replace('I', 'ı').lower()
    s = s.replace('â', 'a').replace('î', 'i').replace('û', 'u')
    return re.sub(r'[^0-9a-zçğıöşüâîû]', '', s)

def metin(kod):
    if kod in _cache:
        return _cache[kod]
    d = json.load(open(MEV + kod + '.json', encoding='utf-8'))
    parts = []
    for m in d['maddeler']:
        t = ' '.join(m['fikralar'])
        t = re.sub(r'\((?:Değişik|Ek|Mülga|İptal|Yeniden|Ek fıkra|Değişik fıkra)[^)]*\)\s*', '', t)
        t = re.sub(r'(?<![\w/])(?:\d{1,2}\.|[a-zçğıöşüâA-ZÇĞİÖŞÜ]{1,2}\))\s+', '', t)
        t = re.sub(r'Madde\s+(?:Ek\s+Madde\s+|Geçici\s+Madde\s+)?\d+(?:/[A-Za-z])?\s*[–-]\s*', '', t)
        parts.append(t)
    _cache[kod] = (_alnum(' '.join(parts)), d)
    return _cache[kod]

def url(kod):
    return metin(kod)[1].get('mevzuatUrl', '')

KANUN = {'ortak': 'ortak', 'anayasa': 'anayasa', 'yargi': 'yargi', 'adalet': 'adalet', 'adli': 'adli',
         'idari': 'idari', 'uyap': 'uyap', 'genelge': 'genelge', 'segbis': 'segbis', 'bigm': 'bigm', 'uds': 'uds'}

_muf = json.load(open(ROOT + 'src/data/gys-mufredat.json', encoding='utf-8'))
BOLUM_KANUN = {b['id']: k['id'] for k in _muf['kanunlar'] for b in k['bolumler']}
HATALAR = []
SAYAC = {}
TAG = 'x'

def Q(kod, bolum, seviye, tur, madde, maddeler, alinti, soru, dogru, yanlis, aciklama, kaynakkod=None):
    """kod: mevzuat json kodu (alıntı doğrulaması + URL); kaynakkod: alıntının aranacağı ek kodlar"""
    kodlar = [kod] + (kaynakkod or [])
    # alıntı doğrulama: " / " ile ayrılmış her parça kanun metninde geçmeli
    for parca in re.split(r'\s+/\s+|…|\.\.\.', alinti):
        p = _alnum(re.sub(r'(?<![\w/])(?:\d{1,2}\.|[a-zçğıöşüâA-ZÇĞİÖŞÜ]{1,2}\))\s+', '', parca))
        if len(p) < 12:
            continue
        if not any(p in metin(k)[0] for k in kodlar):
            # en uzun eşleşen önek
            lo, hi = 0, len(p)
            while lo < hi:
                mid = (lo + hi + 1) // 2
                if any(p[:mid] in metin(k)[0] for k in kodlar): lo = mid
                else: hi = mid - 1
            HATALAR.append((bolum, madde, 'ALINTI BULUNAMADI (eşleşen %d/%d): ...%s | SONRA: %s' % (lo, len(p), p[max(0,lo-25):lo], p[lo:lo+40])))
    kanun = BOLUM_KANUN.get(bolum)
    if not kanun:
        HATALAR.append((bolum, madde, 'bölüm müfredatta yok'))
    SAYAC[bolum] = SAYAC.get(bolum, 0) + 1
    qid = 'oz-%s-%s-%03d' % (TAG, bolum.replace(':', '-'), SAYAC[bolum])
    if len(dogru) == 0 or len(yanlis) < 4:
        HATALAR.append((bolum, madde, 'şık sayısı yetersiz'))
    return {
        'id': qid, 'kanun': kanun, 'bolum': bolum, 'seviye': seviye, 'tur': tur,
        'madde': madde, 'maddeler': [dict(zip(('kanun', 'madde', 'fikra'), m)) if len(m) == 3 else dict(zip(('kanun', 'madde'), m)) for m in maddeler],
        'surum': '2025-08-20', 'kaynak': url(kod), 'mevzuatUrl': url(kod),
        'mevzuatAlinti': alinti, 'soru': soru, 'dogru': dogru, 'yanlis': yanlis, 'aciklama': aciklama,
    }

def kaydet(liste, ek=True):
    mevcut = []
    if os.path.exists(OUT):
        mevcut = json.load(open(OUT, encoding='utf-8'))
    onek = 'oz-%s-' % TAG
    mevcut = [q for q in mevcut if not q['id'].startswith(onek)]
    tum = mevcut + liste
    json.dump(tum, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    return len(tum)
