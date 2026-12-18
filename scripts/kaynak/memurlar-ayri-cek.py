"""K-975: motorda bulunmayan Memurlar.net unvanlarının bütün koşullarını sağlama için çeker.

Kaynak koşul adını Windows-1254 kodlamasıyla bekler; UTF-8 gönderilen koşul sessizce varsayılana
döner (eski önbellekteki aynı sonuçlu koşulların nedeni). Seçili kalan koşul sonuç sayfasından okunur.
Çıktı: artifacts/kaynak-onbellek/memurlar-ayri-profiller.json (git dışı önbellek).
"""
import hashlib, html, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import memurlar as m

KOK = m.KOK
liste = json.loads((KOK / 'src/data/memurlar-unvan-listesi.json').read_text(encoding='utf-8'))
hedef = sys.argv[1:] or [u['slug'] for u in liste['unvanlar']]
DERECELER = ['1', '9', '13']
_son = [0.0]


def getir(slug, params):
    url = f'https://www.memurlar.net/maas/{slug}/?' + urllib.parse.urlencode(params, encoding='cp1254')
    dosya = m.ONBELLEK / ('cp' + hashlib.sha1(url.encode()).hexdigest() + '.html')
    if dosya.exists(): return dosya.read_text(encoding='utf-8')
    bekle = 1.2 - (time.time() - _son[0])
    if bekle > 0: time.sleep(bekle)
    for deneme in range(4):
        try:
            ham = urllib.request.urlopen(urllib.request.Request(url, headers=m.H), timeout=90).read()
            try: t = ham.decode('utf-8')
            except UnicodeDecodeError: t = ham.decode('cp1254', 'replace')
            _son[0] = time.time(); dosya.write_text(t, encoding='utf-8'); return t
        except Exception:
            time.sleep(3 * (deneme + 1))
    return ''


def secili(t, ad):
    s = re.search(r'<select[^>]*name="%s"[^>]*>(.*?)</select>' % ad, t, re.S)
    if not s: return ''
    o = re.search(r'<option[^>]*selected[^>]*>(.*?)</option>', s.group(1), re.S)
    return re.sub(r'\s+', ' ', html.unescape(o.group(1))).strip() if o else ''


cikti_yolu = KOK / 'artifacts/kaynak-onbellek/memurlar-ayri-profiller.json'
cikti = json.loads(cikti_yolu.read_text(encoding='utf-8')) if cikti_yolu.exists() else {'profiller': {}}
for slug in hedef:
    ilk = getir(slug, {**m.TEMEL})
    kosullar = [v for v, _ in m.secenekler(ilk, 'Salary_Condition')] or ['']
    for kosul in kosullar:
        for d in DERECELER:
            t = getir(slug, {**m.TEMEL, 'Salary_Condition': kosul, 'Salary_Degree': d, 'Salary_Grade': '1'})
            if not t: continue
            sec = {'Salary_Position': slug, 'Salary_Condition': secili(t, 'Salary_Condition'), 'Salary_Degree': secili(t, 'Salary_Degree')}
            # Seçenek değeri çift boşluk taşıyabilir; sonuç sayfası boşlukları tekleştirir.
            if sec['Salary_Condition'] != ' '.join(kosul.split()) or sec['Salary_Degree'] != d: continue
            cikti['profiller'][f'{slug}|{kosul}|{d}'] = {'secimler': sec, 'sonuclar': m.satirlar(t)}
    print(slug, len(kosullar), flush=True)
cikti_yolu.write_text(json.dumps(cikti, ensure_ascii=False), encoding='utf-8')
print('profil', len(cikti['profiller']))
