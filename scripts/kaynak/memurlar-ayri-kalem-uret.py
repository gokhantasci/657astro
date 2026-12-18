"""Memurlar.net listesinde olup hesap motorunda bulunmayan 657 unvanları (K-975).

memurlar-ek-kadro-uret.py yalnız temel 657 kalemlerini kabul eder. Bu üretici makam, görev,
temsil, fazla mesai, tayin, denetim ve üniversite kalemlerini motorun mevcut alanlarına eşler;
emekli keseneği ve GSS matrahındaki tazminat payını (tazminatPrimGostergesi) kaynak bordrodaki
GSS ve MYÖ tutarlarından çözer. Kalem, toplam ve iki prim uzlaşmadan derece yayımlanmaz.

Ayrı rejimler (2802 kıstas aylığı, sözleşme/ücret göstergesi, ilave ücret) burada üretilmez:
bunlar için kaynak bordro ile kanun metni çelişebilir; bekleyen listesine nedeniyle yazılır.
Kullanım: py -3 scripts/kaynak/memurlar-ayri-kalem-uret.py
"""
import json, re, zlib
from collections import defaultdict
from pathlib import Path

KOK = Path(__file__).resolve().parents[2]
read = lambda p: json.loads((KOK / p).read_text(encoding='utf-8'))


def sayi(s):
    s = str(s).replace('₺', '').replace(',', '').replace('%', '').replace('‰', '').strip()
    try: return float(s)
    except ValueError: return None


def norm(s):
    s = re.sub(r'\([^)]*\)', ' ', s or '').replace('I', 'ı').replace('İ', 'i').lower()
    s = s.replace('â', 'a').replace('î', 'i').replace('û', 'u')
    return re.sub(r'[^a-z0-9çğıöşü]+', ' ', s).strip()


# memurlar.net unvan listesi (Salary_Position) ve bizim motor adları
liste = read('src/data/memurlar-unvan-listesi.json')['unvanlar']
yerel = set()
for f in ['memur-maas-secenekler', 'unvan-ek-kurallari', 'standart-kadro-kurallari', 'memurlar-ek-kurallari']:
    for u in read(f'src/data/{f}.json')['unvanlar']: yerel.add(norm(u['ad']))
esler = {norm(k): norm(v) for k, v in read('src/data/memurlar-unvan-listesi.json')['esAdlar'].items()}
names = {u['slug']: u['ad'] for u in liste if norm(u['ad']) not in yerel and esler.get(norm(u['ad'])) not in yerel}
# K-982: 375 sayılı KHK ek madde 10 kadroları. Klasik 657 hâli motorda zaten var (belediye, üniversite vb.);
# bakanlık ve bağlı kuruluşlardaki ücret + tazminat göstergesi rejimi ayrı unvan olarak eklenir.
# Yalnız bordrosunda 'Ücret Göstergesi' bulunan kaynak koşulları alınır.
EK10_SLUG = ['genel-mudur', 'daire-baskani', 'il-muduru', 'bolge-muduru', 'il-emniyet-muduru', 'genel-mudur-yardimcisi', '1-hukuk-musaviri',
             'mufettis', 'mufettis-yardimcisi', 'mali-hizmetler-uzmani', 'mali-hizmetler-uzman-yardimcisi', 'basmufettis']
EK10 = {u['slug']: u['ad'] for u in liste if u['slug'] in EK10_SLUG}
assert len(EK10) == len(EK10_SLUG), set(EK10_SLUG) - set(EK10)
adlar = {**names, **{s: f'{ad} (375 KHK ek 10)' for s, ad in EK10.items()}}
EK10_UYARI = ('375 sayılı KHK ek madde 10 kapsamındaki kadrolar (bakanlıklar, bağlı ve ilgili kuruluşlar, Cumhurbaşkanlığına bağlı başkanlıklar, TBMM, SGK, YÖK, ÖSYM vb.) '
              'aylık, ek gösterge, zam ve tazminat yerine (II) veya (III) sayılı cetveldeki ücret göstergesi ile tazminat göstergesini alır; göstergeler ek madde 38 ve 2025/1 Hakem Kurulu Kararı 19. madde artışlarını içerir. '
              'Belediye, üniversite ve kapsam dışı kurumlarda aynı kadro klasik 657 hesabıyla ödenir; onun için unvanın ek 10 ibaresi olmayan hâlini seçin. Koşul ve tutarlar Memurlar.net bordrosuyla kalem kalem sağlanmıştır. ')

data = {}
for p in ['artifacts/kaynak-onbellek/memurlar-sinir-profilleri.json', 'artifacts/kaynak-onbellek/memurlar-ek-tum-dereceler.json', 'artifacts/kaynak-onbellek/memurlar-ayri-profiller.json']:
    if (KOK / p).exists(): data.update(read(p)['profiller'])
settings = read('src/data/ayarlar.json')
k = next(x for x in settings['donemler'] if x['baslangic'] == '2026-07-01')
a, b, y = k['memur_maas_aylik_katsayi'], k['taban_aylik_katsayi'], k['yan_odeme_katsayi']
mh = settings['maas_parametreleri']['maas_hesaplama_gosterge']
seyyanen = settings['sabitler']['seyyanen_zam_gosterge']
r = lambda x: round(x + 1e-8, 2)

TEMEL = {'Gösterge Aylığı', 'Ek Gösterge Aylığı', 'Taban Aylığı', 'Yan Ödeme Aylığı', 'Özel Hizmet Tazminatı', 'Ek Ödeme', 'İlave Seyyanen Ödenek'}
EK = {'Makam Tazminatı', 'Görev Tazminatı', 'Temsil Tazminatı', 'Fazla Mesai', 'Tayin Bedeli', 'Denetim Tazminatı',
      'Üniversite Ödeneği', 'Yükseköğretim Tazminatı', 'Eğitim Öğretim Ödeneği'}
# Gösterge × aylık katsayı olarak ödenen ayrı kalemler; değer: gelir vergisi matrahına girer mi.
# Tazminat göstergesi 657 tazminatları gibi yalnız damga vergisine tabi kabul edilir; test GV'yi %15 ile sağlar.
AYRI = {'Ücret Göstergesi': True, 'Tazminat Göstergesi': False, 'Taban Aylık İlave Ödemesi': True, 'Sözleşme Ücreti': True, 'İlave Ücret': True, 'Afad İlave Ücret': True}
YASA_DISI = {'hakim', 'hakim-adayi'}
# 2/7/2018 tarihli 703 sayılı KHK ile kaldırılan kadrolar: güncel maaş sayfası yanıltıcı olur.
KALDIRILAN = {'basbakanlik-mustesari': 'Başbakanlık 703 sayılı KHK ile 2018’de kaldırıldı; kadro bulunmadığından güncel maaş yayımlanmaz.',
              'mustesar': 'Bakanlık müsteşarlığı 703 sayılı KHK ile 2018’de kaldırıldı (yerine bakan yardımcılığı geldi); kaynak bordrodaki koşullar müfettiş kadrolarını karıştırıyor. Güncel maaş yayımlanmaz.',
              'mustesar-yardimcisi': 'Bakanlık müsteşar yardımcılığı 703 sayılı KHK ile 2018’de kaldırıldı.'}
KALDIRILAN_KOSUL = {'basbakanlik-mustesari': '', 'mustesar': 'Lisans Mezunu', 'mustesar-yardimcisi': 'Lisans Mezunu - Diğer'}
KAYNAK_UYARISI = 'Bu unvanın maaşı mevzuat ve erişilebilen kaynaklara göre bu şekilde hesaplanıyor. Bordronuzla farklılık varsa bildirmeniz hâlinde düzeltilebilecektir.'
KALDIRILAN_UYARI = {'basbakanlik-mustesari': 'Başbakanlık 703 sayılı KHK ile 2018’de kaldırıldı; bu kadroya güncel atama yapılmaz. Tutar, kaynakta eski müsteşar ödemeleriyle (sözleşme ücreti 56.400 gösterge, özel hizmet %345, fazla mesai %35, makam tazminatı) güncel katsayıyla hesaplanmış hâlidir; bu ödemeler bugün 375 sayılı KHK ek 34 ile Cumhurbaşkanlığı İdari İşler Başkanına yapılır.',
                    'mustesar': 'Bakanlık müsteşarlığı 703 sayılı KHK ile 2018’de kaldırıldı; yerini bakan yardımcılığı aldı. Tutar, kaynakta ücret göstergesi ve tazminat göstergesi rejimiyle 1. derece için hesaplanmış hâlidir.',
                    'mustesar-yardimcisi': 'Bakanlık müsteşar yardımcılığı 703 sayılı KHK ile 2018’de kaldırıldı. Tutar, kaynakta ücret göstergesi ve tazminat göstergesi rejimiyle 1. derece için hesaplanmış hâlidir.'}  # 2802 rejimi: ayri-rejim.json kanun metninden kurulur


def gosterge_karsiligi(tutar):
    """r2(a × g) = tutar veren en sade gösterge (tam sayı, sonra bir ve iki ondalık)."""
    for basamak in (0, 1, 2):
        g = round(tutar / a, basamak)
        if abs(r(a * g) - tutar) < .006: return int(g) if basamak == 0 else g
    return None


groups = defaultdict(dict); fixtures = []; pending = []; gorulen = set()
for key, v in data.items():
    slug, _istenen, degree = key.split('|')
    if (slug not in names and slug not in EK10) or slug in YASA_DISI: continue
    sel = v['secimler']; rows = v['sonuclar']; rec = {row[0]: row for row in rows if len(row) >= 3}
    # Kaynak, tanımadığı koşul adında varsayılan koşulu hesaplar: sonuç sayfasında seçili kalan koşul esas alınır.
    condition = sel.get('Salary_Condition', '')
    if sel.get('Salary_Position') != slug or sel.get('Salary_Degree') != degree or (slug, condition, degree) in gorulen: continue
    # K-982: kaldırılan kadrolar yalnız kaynağın unvana ait koşulu ve 1. derece ile, uyarıyla alınır.
    if slug in KALDIRILAN and (condition != KALDIRILAN_KOSUL[slug] or degree != '1'): continue
    gorulen.add((slug, condition, degree)); key = f'{slug}|{condition}|{degree}'
    i0 = next((i for i, row in enumerate(rows) if row and row[0] == 'İstihaklar'), -1)
    i1 = next((i for i, row in enumerate(rows) if row and row[0] == 'Kesintiler'), -1)
    income = rows[i0 + 1:i1] if i0 >= 0 and i1 > i0 else []
    etiket = lambda row: 'Gösterge Aylığı' if row[0].startswith('Gösterge Aylığı (') else row[0]
    bilinmeyen = [row[0] for row in income if row and etiket(row) not in TEMEL | EK | set(AYRI)]
    if bilinmeyen: pending.append({'key': key, 'ad': adlar[slug], 'neden': 'ayri-rejim-kalemleri', 'kalemler': bilinmeyen}); continue
    if slug in EK10 and 'Ücret Göstergesi' not in rec: continue
    val = lambda l: abs(sayi(rec[l][2]) or 0) if l in rec else 0
    rate = lambda l: (sayi(rec[l][1]) or 0) if l in rec else 0
    ind = next((row for row in income if row[0] == f'Gösterge Aylığı ({degree}/1)'), None)
    aylik_yok = not any(etiket(row) == 'Gösterge Aylığı' for row in income) and any(l in rec for l in ('Ücret Göstergesi', 'Sözleşme Ücreti'))
    if not ind and not aylik_yok: pending.append({'key': key, 'ad': adlar[slug], 'neden': 'derece-kademe-uyusmuyor'}); continue
    gosterge = 0 if aylik_yok else sayi(ind[1])
    rule = {'ekGosterge': rate('Ek Gösterge Aylığı'), 'yanOdeme': rate('Yan Ödeme Aylığı'), 'ozelHizmet': rate('Özel Hizmet Tazminatı'), 'ekOdeme': rate('Ek Ödeme')}
    hata = None
    makam = sum(val(l) for l in ('Makam Tazminatı', 'Görev Tazminatı'))
    if makam:
        rule['makamGorev'] = gosterge_karsiligi(makam) if 'Görev Tazminatı' not in rec or 'Makam Tazminatı' not in rec else None
        if rule['makamGorev'] is None:
            g1, g2 = gosterge_karsiligi(val('Makam Tazminatı')), gosterge_karsiligi(val('Görev Tazminatı'))
            rule['makamGorev'] = (g1 or 0) + (g2 or 0) if g1 is not None and g2 is not None else None
        if rule['makamGorev'] is None: hata = 'makam-gosterge'
    if 'Temsil Tazminatı' in rec:
        rule['temsil'] = gosterge_karsiligi(val('Temsil Tazminatı'))
        if rule['temsil'] is None: hata = 'temsil-gosterge'
    if 'Fazla Mesai' in rec: rule['fazlaMesai'] = rate('Fazla Mesai')
    if 'Tayin Bedeli' in rec: rule['tayin'] = rate('Tayin Bedeli')
    if 'Denetim Tazminatı' in rec: rule['denetim'] = rate('Denetim Tazminatı')
    if 'Üniversite Ödeneği' in rec: rule['universite'] = rate('Üniversite Ödeneği')
    if 'Yükseköğretim Tazminatı' in rec: rule['yuksekogretim'] = rate('Yükseköğretim Tazminatı')
    if 'Eğitim Öğretim Ödeneği' in rec:
        eo = val('Eğitim Öğretim Ödeneği') / (mh * a) * 100
        rule['egitimOgretim'] = next((round(eo, d) for d in (0, 1, 2, 3, 4) if abs(r(mh * a * round(eo, d) / 100) - val('Eğitim Öğretim Ödeneği')) < .006), None)
        if rule['egitimOgretim'] is None: hata = 'egitim-ogretim-orani'
    ek_kalemler = []
    for l, vergili in AYRI.items():
        if l not in rec: continue
        gk = gosterge_karsiligi(val(l))
        if gk is None: hata = 'ayri-kalem-gosterge'; break
        ek_kalemler.append({'ad': l[0] + l[1:].replace('İ', 'i').replace('I', 'ı').lower() if l != 'Afad İlave Ücret' else 'AFAD ilave ücret', 'gosterge': gk, **({'vergili': True} if vergili else {})})
    if ek_kalemler: rule['ekKalemler'] = ek_kalemler; rule['yalniz5510'] = True
    if aylik_yok: rule['aylikYok'] = True
    if hata: pending.append({'key': key, 'ad': adlar[slug], 'neden': hata}); continue
    # Motorun döktüğü tutarlarla kalem kalem karşılaştırma
    beklenen = {f'Gösterge Aylığı ({degree}/1)': r(gosterge * a), 'Ek Gösterge Aylığı': r(rule['ekGosterge'] * a), 'Taban Aylığı': 0 if aylik_yok else r(1000 * b),
                'Yan Ödeme Aylığı': r(rule['yanOdeme'] * y), 'Özel Hizmet Tazminatı': r(rule['ozelHizmet'] * mh * a / 100), 'Ek Ödeme': r(rule['ekOdeme'] * mh * a / 100),
                'İlave Seyyanen Ödenek': r(seyyanen * a), 'Fazla Mesai': r(mh * a * rule.get('fazlaMesai', 0) / 100), 'Tayin Bedeli': r(a * rule.get('tayin', 0)),
                'Denetim Tazminatı': r(mh * a * rule.get('denetim', 0) / 100), 'Üniversite Ödeneği': r(mh * a * rule.get('universite', 0) / 100),
                'Yükseköğretim Tazminatı': r(mh * a * rule.get('yuksekogretim', 0) / 100), 'Eğitim Öğretim Ödeneği': r(mh * a * rule.get('egitimOgretim', 0) / 100),
                'Temsil Tazminatı': r(a * rule.get('temsil', 0))}
    gelir = sum(beklenen.values()) + r(a * rule.get('makamGorev', 0)) + sum(r(a * k['gosterge']) for k in ek_kalemler)
    if any(abs(t - val(l)) > .011 for l, t in beklenen.items()) or abs(gelir - val('İstihaklar Toplamı')) > .031:
        pending.append({'key': key, 'ad': adlar[slug], 'neden': 'gelir-uyusmuyor'}); continue
    # Prim matrahı: motorun 5510 formülü + tazminat prim göstergesi
    if aylik_yok:
        # Bordroda görünmeyen taban aylığı matraha girebilir (ör. müsteşar: taban + 68.920 gösterge).
        uyan = None
        for taban in (False, True):
            ek = r(1000 * b) if taban else 0
            ham = (val('G.S.S. Primi') / .05 - ek) / a
            # Önce tam sayı gösterge; kaynak matrahı birden çok yuvarlanmış parçadan kurduğunda iki ondalık.
            for pg in [round(ham)] + [round(ham + d / 100, 2) for d in range(-8, 9)]:
                m = r(a * pg) + ek
                if abs(r(m * .05) - val('G.S.S. Primi')) < .006 and abs(r(m * .09) - val('M.Y.Ö. Sigortası')) < .006: uyan = (pg, taban); break
            if uyan: break
        if uyan is None: pending.append({'key': key, 'ad': adlar[slug], 'neden': 'prim-matrahi-cozulmedi'}); continue
        rule['primGosterge'] = uyan[0]; tpg = 0
        if uyan[1]: rule['primTaban'] = True
    std = r(gosterge * a) + r(rule['ekGosterge'] * a) + r(1000 * b) + r(rule['ozelHizmet'] * mh * a / 100) + beklenen['Denetim Tazminatı'] + beklenen['Üniversite Ödeneği']
    hedef = val('G.S.S. Primi') / .05
    if aylik_yok: adaylar_tpg = []
    else: tpg = None; adaylar_tpg = None
    for aday in [] if aylik_yok else sorted({max(0, round((hedef - std) / a)) + d for d in range(-2, 3)} | {0}):
        mk = min(aday, rule.get('makamGorev', 0)); m = std + r(a * mk) + r(a * (aday - mk))
        if abs(r(m * .05) - val('G.S.S. Primi')) < .006 and abs(r(m * .09) - val('M.Y.Ö. Sigortası')) < .006: tpg = aday; break
    if tpg is None and ek_kalemler and not aylik_yok:
        m = std + sum(r(a * k['gosterge']) for k in ek_kalemler)
        if abs(r(m * .05) - val('G.S.S. Primi')) < .006 and abs(r(m * .09) - val('M.Y.Ö. Sigortası')) < .006:
            tpg = 0
            for k_ in ek_kalemler: k_['prim'] = True
    if tpg is None: pending.append({'key': key, 'ad': adlar[slug], 'neden': 'prim-matrahi-cozulmedi'}); continue
    if tpg: rule['tazminatPrimGostergesi'] = tpg
    code = 100000000 + zlib.crc32((('ayri-ek10:' if slug in EK10 else 'ayri:') + slug).encode()); variant = 'm' + str(zlib.crc32(condition.encode()))
    groups[(slug, condition, variant, code)][degree] = rule
    fixtures.append({'key': key, 'kod': code, 'kosul': variant, 'derece': degree + '/1', 'gelir': val('İstihaklar Toplamı'), 'emKes': val('M.Y.Ö. Sigortası'),
                     'gss': val('G.S.S. Primi'), 'damga': val('Damga Vergisi'), 'gv': val('Gelir Vergisi'), 'net': val('Net Maaş'),
                     **({'gvMatrahi': val('Gelir Vergisi Matrahı')} if 'Gelir Vergisi Matrahı' in rec else {})})

# K-982: kaynak bordroda kanunla çelişen yazım hatası. 375 KHK (II) cetvel sıra 9-a tazminat göstergesi 27.950 + ek 38 (6.000) = 33.950;
# kaynak 3.395 yazıyor. Kanundaki değer yayımlanır, bu koşulun kaynak bordrosu sağlama fikstürüne alınmaz.
KAYNAK_DUZELT = {('bolge-muduru', 'Lisans Mezunu - Bakanlık - Ankara, İstanbul, İzmir'): {'Tazminat göstergesi': (3395, 33950)}}
for (slug, condition, variant, code), rules in groups.items():
    duz = KAYNAK_DUZELT.get((slug, condition))
    if not duz: continue
    for rule in rules.values():
        for k_ in rule.get('ekKalemler', []):
            if k_['ad'] in duz:
                eski, yeni = duz[k_['ad']]; assert k_['gosterge'] == eski, (slug, k_); k_['gosterge'] = yeni
    fixtures = [f for f in fixtures if not (f['kod'] == code and f['kosul'] == variant)]
families = {}; titles = {}
for (slug, condition, variant, code), rules in groups.items():
    tid = 'memurlar-ayri-' + ('ek10-' if slug in EK10 else '') + slug
    family = tid + '-' + variant
    egitim = 2 if re.search(r'lise|ortaokul|ilkokul', condition, re.I) and not re.search(r'lisans|yüksek', condition, re.I) else 1
    families[family] = {'dereceler': dict(sorted(rules.items(), key=lambda x: int(x[0]))), 'adalet': False, 'mezuniyet': egitim,
                        'aciklama': 'Makam, temsil, fazla mesai ve benzeri kalemleri ile iki prim matrahı denetlenmiş 657 profili. Yalnız kaydedilen dereceler desteklenir.'}
    if slug not in titles:
        titles[slug] = {'id': tid, 'ad': adlar[slug], 'kod': code, 'aile': family, 'varyantlar': [],
                        'dusuk': {'derece': str(max(map(int, rules))) + '/1', 'hizmetYili': 0, 'mezuniyet': egitim},
                        **({'uyari': KALDIRILAN_UYARI[slug] + ' ' + KAYNAK_UYARISI, 'kaynakUyarisi': True} if slug in KALDIRILAN else {}),
                        **({'uyari': EK10_UYARI + KAYNAK_UYARISI, 'kaynakUyarisi': True} if slug in EK10 else {})}
    titles[slug]['varyantlar'].append({'id': variant, 'ad': condition or 'Standart görev', 'aile': family})
out = {'kaynak': 'https://www.memurlar.net/maas/', 'gozlemTarihi': '2026-10-30', 'aileler': families, 'unvanlar': sorted(titles.values(), key=lambda u: u['ad'])}
(KOK / 'src/data/memurlar-ayri-kurallari.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
(KOK / 'tests/fixtures/memurlar-ayri-bordrolar.json').write_text(json.dumps(fixtures, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
(KOK / 'artifacts/kaynak-onbellek/memurlar-ayri-bekleyen.json').write_text(json.dumps(pending, ensure_ascii=False, indent=1), encoding='utf-8')
print('unvan', len(titles), 'kosul', len(families), 'bordro', len(fixtures), 'bekleyen', len(pending))
for p in pending: print(' -', p['ad'], '|', p['neden'], '|', ', '.join(p.get('kalemler', []))[:90])

# Motora girmeyen unvanlar ve gerekçeleri: aylık robot yeni eksikleri bunlardan ayırır, test listeyi tamamlar.
NEDEN = {'ayri-rejim-kalemleri': 'Kaynak bordroda motorun tanımadığı ödeme kalemi var', 'derece-kademe-uyusmuyor': 'Kaynak derece ve kademe seçimi bordroya yansımıyor',
         'gelir-uyusmuyor': 'Kalem tutarları gösterge ya da oranla kuruşu kuruşuna sağlanamadı', 'prim-matrahi-cozulmedi': 'Emekli keseneği ve GSS matrahı çözülemedi',
         'makam-gosterge': 'Makam tazminatı göstergesi sağlanamadı', 'temsil-gosterge': 'Temsil tazminatı göstergesi sağlanamadı', 'ayri-kalem-gosterge': 'Ayrı kalem göstergesi sağlanamadı',
         'egitim-ogretim-orani': 'Eğitim öğretim ödeneği oranı sağlanamadı'}
ELLE = {
    'hakim': 'Hâkim aylığı 2802 m.103 ile kıstas aylığın sınıf ve derece oranıdır (%41–%100); yargı ödeneği %10 ve ek tazminat (22.500–40.000 gösterge) m.106 ile damga vergisi dışında vergi ve kesintiye tabi değildir. Kıstas aylığın vergiye ve emekli keseneğine tabi kısmı resmî bordro örneği olmadan belirlenemiyor; Memurlar.net hesabı da m.106 ek tazminat göstergeleriyle çelişiyor (1. sınıfa ayrılmış hâkime 26.000 yerine 30.000). Net maaş yayımlanmaz.',
}
yayinda = {u['ad'] for u in titles.values()}
eksik = []
for slug, ad in sorted(names.items(), key=lambda x: x[1]):
    if ad in yayinda or slug in ('hakim-adayi', 'hakim'): continue  # 2802 rejimleri ayri-rejim.json'dan (hakim-rejim-uret.mjs)
    nedenler = sorted({p['neden'] for p in pending if p['ad'] == ad})
    kalemler = sorted({k_ for p in pending if p['ad'] == ad for k_ in p.get('kalemler', [])})
    gerekce = ELLE.get(slug) or ('; '.join(NEDEN[n] for n in nedenler) + (f" ({', '.join(kalemler)})" if kalemler else '') if nedenler else 'Kaynak önbellekte bordro yok; koşul ve derece sorgusu sonuç döndürmedi')
    eksik.append({'slug': slug, 'ad': ad, 'gerekce': gerekce})
(KOK / 'src/data/unvan-eksikleri.json').write_text(json.dumps({'aciklama': 'Memurlar.net kadrolu unvan listesinde olup hesap motoruna doğrulanarak alınamayan unvanlar (K-975). Tahmin üretilmez; aylık robot yeni eksikleri bunlardan ayırır.', 'gozlemTarihi': '2026-12-18', 'unvanlar': eksik}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('gerekceli eksik', len(eksik))
