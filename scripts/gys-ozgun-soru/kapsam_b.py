# Kapsam B: sınav kapsamında olup hiç aktif sorusu bulunmayan 492, 488, 4734 ve 4735 maddeleri
import json
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
exec(compile(open(D + 'gece-a-02-lib.py', encoding='utf-8').read(), 'lib', 'exec'))

def alinti(kod, no, idxs=(0,)):
    d = mev(kod)
    m = next(x for x in d['maddeler'] if x['no'] == no)
    parts = []
    for i in idxs:
        f = m['fikralar'][i]
        f = re.sub(r'^Madde\s+.*?\s[\u2014\u2013-]\s+', '', f, count=1)
        f = re.sub(r'^\((?:De[gğ]i[sş]ik|Ek|Mülga)[^)]*\)\s*', '', f)
        f = re.sub(r'\s*\([^()]*[\u2013\u2014][^()]*\)', '', f)
        parts.append(f.strip())
    t_ = ' '.join(parts)
    assert '\u2014' not in t_ and '\u2013' not in t_, (kod, no, t_)
    return t_


LAW = {
    '492': ('icra', 'icra:vergi-harc', '492 s. Harçlar Kanunu m. '),
    '488': ('icra', 'icra:vergi-harc', '488 s. Damga Vergisi Kanunu m. '),
    '4734': ('4734', '4734:kamu-ihale', '4734 s. Kamu İhale Kanunu m. '),
    '4735': ('4734', '4735:ihale-sozlesme', '4735 s. Kamu İhale Sözleşmeleri Kanunu m. '),
}
_n = [0]
COVER = set()


def t(law, sev, tur, mno, nos, soru, dogru, yanlis, acik, bolum=None, lbl=None):
    """nos: (madde, fikra-indeksleri) ya da (kanun, madde, fikra-indeksleri) listesi."""
    _n[0] += 1
    yanlis = [(lambda x: x[:1].upper() + x[1:] if s0[:1].isupper() else x)(re.sub(r'\b[Yy]alnızca ', '', s0)) for s0 in yanlis]
    norm = [(n[0], n[1], n[2]) if len(n) == 3 else (law, n[0], n[1]) for n in nos]
    kanun, blm, etiket = LAW[law]
    if bolum:
        blm = bolum
    if lbl is None:
        lbl = etiket + mno
    for k, no, _ in norm:
        COVER.add((k, no))
    d = mev(law)
    al = ' | '.join(alinti(k, no, ix) for k, no, ix in norm)
    for s in dogru + yanlis + [soru, acik]:
        assert '\u2014' not in s and '\u2013' not in s, (_n[0], s)
    assert len(yanlis) >= 5, _n[0]
    assert len(set(dogru + yanlis)) == len(dogru + yanlis), _n[0]
    ms = []
    for k, no, _ in norm:
        if (k, no) not in ms:
            ms.append((k, no))
    OUT.append({
        'id': 'kapsam-b-%03d' % _n[0], 'kanun': kanun, 'bolum': blm, 'seviye': sev, 'tur': tur,
        'surum': '2026-12-10', 'kaynakTuru': 'ozgun', 'madde': lbl,
        'maddeler': [dict(kanun=k, madde=m) for k, m in ms],
        'kaynak': f"{d['ad']} ({lbl}); yerel resmî metin: {d['mevzuatUrl']}",
        'mevzuatUrl': d['mevzuatUrl'], 'mevzuatAlinti': al,
        'soru': soru, 'dogru': dogru, 'yanlis': yanlis, 'aciklama': acik, 'guven': 95})


K492 = '492 sayılı Harçlar Kanunu’na göre'
K488 = '488 sayılı Damga Vergisi Kanunu’na göre'
K4734 = '4734 sayılı Kamu İhale Kanunu’na göre'
K4735 = '4735 sayılı Kamu İhale Sözleşmeleri Kanunu’na göre'
# ---------------- 492: Noter, tapu, konsolosluk ----------------
t('492', 'kolay', 'madde', '39', [('39', (0,))],
  f'{K492}, kamu hukuku ile ilgili işlerde yetkili makamların istedikleri suretlere ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Bu suretlerden harç alınmaz.'],
  ['Bu suretlerden yarım harç alınır.', 'Bu suretlerden tam harç alınır.', 'Bu suretlerden yalnızca maktu harç alınır.', 'Bu suretlerden harç alınır, sonradan iade edilir.', 'Bu suretlerden harç, talep eden makamdan tahsil edilir.', 'Bu suretlerden harç, noter masraflarıyla birlikte alınır.'],
  '492 sayılı Kanun m. 39 uyarınca kamu hukuku ile ilgili işlerde yetkili makamların istedikleri suretlerden harç alınmaz.')

t('492', 'orta', 'vaka-yorum', '39', [('39', (0,))],
  'Bir icra dairesi, kamu hukukunu ilgilendiren bir işte yetkili makam sıfatıyla bir noterden bazı belgelerin suretlerini istemiştir.\n**Buna göre bu suretler için 492 sayılı Harçlar Kanunu bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Harç alınmaz.'],
  ['Maktu harç alınır.', 'Nispi harç alınır.', 'Yarı harç alınır.', 'Harç, işlem sonunda alınır.', 'Harç peşin alınır ve iade edilmez.'],
  '492 sayılı Kanun m. 39 uyarınca kamu hukuku ile ilgili işlerde yetkili makamların istedikleri suretlerden harç alınmaz.')

t('492', 'kolay', 'madde', '41', [('41', (0,))],
  f'{K492}, noter harçları aşağıdaki tarifelerden hangisinde yazılı işlemlerden alınır?',
  ['(2) sayılı tarife'],
  ['(1) sayılı tarife', '(3) sayılı tarife', '(4) sayılı tarife', '(5) sayılı tarife', '(6) sayılı tarife', '(7) sayılı tarife'],
  '492 sayılı Kanun m. 41 uyarınca noter harçları (2) sayılı tarifede yazılı işlemlerden, değer veya ağırlık ölçüsüne göre nispi, işlemin nevi ve mahiyetine göre maktu esas üzerinden alınır.')

t('492', 'orta', 'madde', '41 ve 45', [('41', (0,)), ('45', (0,))],
  f'{K492}, noter harçlarının alınma ölçüsü ve nispeti bakımından aşağıdakilerden hangisi doğrudur?',
  ['Değer veya ağırlığa göre nispi, işlemin nevine göre maktu esas alınır; nispetler (2) sayılı tarifededir.'],
  ['Yalnızca maktu esas alınır; nispetler (2) sayılı tarifededir.', 'Yalnızca nispi esas alınır; nispetler (1) sayılı tarifededir.', 'Değer veya ağırlığa göre nispi esas alınır; nispetler (4) sayılı tarifededir.', 'İşlemin nevine göre maktu esas alınır; nispetler (5) sayılı tarifededir.', 'Nispi ve maktu esaslar birlikte uygulanamaz; nispetler (6) sayılı tarifededir.', 'Ağırlık ölçüsü esas alınmaz; nispetler (3) sayılı tarifededir.'],
  '492 sayılı Kanun m. 41 uyarınca noter harçları (2) sayılı tarifedeki işlemlerden değer veya ağırlık ölçüsüne göre nispi, işlemin nevi ve mahiyetine göre maktu esas üzerinden alınır; m. 45 uyarınca noter harcı (2) sayılı tarifede yazılı nispetler üzerinden alınır.')

t('492', 'orta', 'madde', '60', [('60', (0,))],
  f'{K492}, tapu ve kadastro harçları hangi esas üzerinden alınır?',
  ['Değer esası üzerinden, işlemin nevi ve mahiyetine göre nispi veya maktu olarak'],
  ['Ağırlık esası üzerinden, yalnızca nispi olarak', 'Yüzölçümü esası üzerinden, yalnızca maktu olarak', 'Kayıt sayısı esası üzerinden, yalnızca maktu olarak', 'Değer esası üzerinden, yalnızca nispi olarak', 'İşlem tarihine göre, her yıl belirlenen oranlarla', 'Taraf sayısı esası üzerinden, işlem başına maktu olarak'],
  '492 sayılı Kanun m. 60 uyarınca tapu ve kadastro harçları, (4) sayılı tarifede yazılı işlemlerden, işlemlerin nevi ve mahiyetine göre, değer esası üzerinden nispi veya maktu olarak alınır.')

t('492', 'kolay', 'madde', '61', [('61', (0,))],
  f'{K492}, değer ölçüsüne göre harca tabi tapu ve kadastro işlemlerinde esas alınacak değerler hangisinde yazılıdır?',
  ['(4) sayılı tarifede'],
  ['(2) sayılı tarifede', '(5) sayılı tarifede', '(6) sayılı tarifede', '(7) sayılı tarifede', '(8) sayılı tarifede', '(9) sayılı tarifede'],
  '492 sayılı Kanun m. 61 uyarınca değer ölçüsüne göre harca tabi işlemlerde (4) sayılı tarifede yazılı değerler esastır.')

t('492', 'zor', 'capraz-madde', '41, 60, 75, 83, 99, 108 ve 118', [('41', (0,)), ('60', (0,)), ('75', (0,)), ('83', (0,)), ('99', (0,)), ('108', (0,)), ('118', (0,))],
  f'{K492}, harç türleri ile bunların dayandığı tarifeler eşleştirildiğinde aşağıdakilerden hangisi __yanlıştır__?',
  ['Konsolosluk harçları, (4) sayılı tarifede yazılı işlemlerden alınır.', 'Trafik harçları, (7) sayılı tarifede yazılı işlemlerden alınır.', 'Gemi ve liman harçları, (9) sayılı tarifede yazılı işlemlerden alınır.'],
  ['Noter harçları, (2) sayılı tarifede yazılı işlemlerden alınır.', 'Tapu ve kadastro harçları, (4) sayılı tarifede yazılı işlemlerden alınır.', 'Konsolosluk harçları, (5) sayılı tarifede yazılı işlemlerden alınır.', 'Pasaport ve ikamet tezkeresi harçları, (6) sayılı tarifede yazılı işlemlerden alınır.', 'Gemi ve liman harçları, (7) sayılı tarifede yazılı işlemlerden alınır.', 'İmtiyazname, ruhsatname ve diploma harçları, (8) sayılı tarifede yazılı işlemlerden alınır.', 'Trafik harçları, (9) sayılı tarifede yazılı işlemlerden alınır.'],
  'Noter (m. 41, tarife 2), tapu ve kadastro (m. 60, tarife 4), konsolosluk (m. 75, tarife 5), pasaport ve benzeri (m. 83, tarife 6), gemi ve liman (m. 99, tarife 7), imtiyazname, ruhsatname ve diploma (m. 108, tarife 8) ve trafik (m. 118, tarife 9) eşleşmeleri doğrudur. Konsolosluk harcının (4), trafik harcının (7) ve gemi ve liman harcının (9) sayılı tarifeye bağlanması yanlıştır.')

t('492', 'orta', 'capraz-madde', '66, 77, 106, 112 ve 122', [('66', (0,)), ('77', (0,)), ('106', (0,)), ('112', (0,)), ('122', (0,)), ('93', (0,))],
  f'{K492}, aşağıdaki harçlardan hangisi makbuz karşılığında ödenebileceği gibi basılı damga konulması suretiyle de alınabilir?',
  ['Pasaport, ikamet tezkeresi ve tasdik işlemlerinden alınan harçlar'],
  ['Tapu ve kadastro işlemlerinden alınan harçlar', 'Konsolosluk işlemlerinden alınan harçlar', 'Gemi ve liman işlemlerinden alınan harçlar', 'İmtiyazname ve ruhsatname işlemlerinden alınan harçlar', 'Trafik işlemlerinden alınan harçlar'],
  '492 sayılı Kanun m. 93 uyarınca pasaport, ikamet tezkeresi, çalışma izni, çalışma izni muafiyeti, vize ve Dışişleri Bakanlığı tasdik harçları makbuz karşılığında veya basılı damga konulması suretiyle alınır. Tapu ve kadastro (m. 66), konsolosluk (m. 77), gemi ve liman (m. 106), imtiyazname, ruhsatname ve diploma (m. 112) ile trafik (m. 122) harçları makbuz karşılığında ödenir.')

t('492', 'orta', 'madde', '72 ve 76', [('72', (1,)), ('76', (2,))],
  f'{K492}, konsolosların yaptıkları noter işlemlerinde hangi harç hükümleri ve hangi tarifedeki nispetler uygulanır?',
  ['Noter harçlarına ait hükümler ve (2) sayılı tarifedeki nispetler'],
  ['Konsolosluk harçlarına ait hükümler ve (5) sayılı tarifedeki nispetler', 'Noter harçlarına ait hükümler ve (5) sayılı tarifedeki nispetler', 'Konsolosluk harçlarına ait hükümler ve (2) sayılı tarifedeki nispetler', 'Yargı harçlarına ait hükümler ve (1) sayılı tarifedeki nispetler', 'Tapu ve kadastro harçlarına ait hükümler ve (4) sayılı tarifedeki nispetler', 'Pasaport harçlarına ait hükümler ve (6) sayılı tarifedeki nispetler'],
  '492 sayılı Kanun m. 72 uyarınca konsoloslar tarafından yapılacak noter işlemlerinde kanunun noter harçlarına ait hükümleri uygulanır; m. 76/3 uyarınca bu işlemlerde (2) sayılı tarifede yazılı nispetler uygulanır.')

t('492', 'orta', 'vaka-yorum', '72 ve 76', [('72', (1,)), ('76', (1, 2))],
  'Yurt dışında bulunan bir vatandaşın bir konsolosluk nezdinde yaptırdığı noter niteliğindeki işlem için harç hesaplanacaktır.\n**Buna göre 492 sayılı Harçlar Kanunu’na göre hesaplamada esas alınacak nispetler aşağıdakilerden hangisinde yazılıdır?**',
  ['(2) sayılı tarifede'],
  ['(5) sayılı tarifede', '(1) sayılı tarifede', '(4) sayılı tarifede', '(6) sayılı tarifede', '(8) sayılı tarifede'],
  '492 sayılı Kanun m. 76 uyarınca konsolosluk harçları (5) sayılı tarifedeki nispetler üzerinden alınır; ancak konsoloslar tarafından yapılacak noter işlemlerinde (2) sayılı tarifede yazılı nispetler uygulanır (m. 72 ve m. 76/3).')

t('492', 'kolay', 'madde', '73', [('73', (0,))],
  f'{K492}, konsolosluk harçlarını ödemekle yükümlü olanlar aşağıdakilerden hangisidir?',
  ['Harca mevzu olan işlemin yapılmasını isteyen kişiler'],
  ['Harca mevzu işlemi yapan konsolosluk görevlileri', 'Harca mevzu işlemden doğrudan yararlanan kamu kurumları', 'İşlemi onaylayan Dışişleri Bakanlığı görevlileri', 'Harca mevzu işlemi kayda geçiren sicil görevlileri', 'İşlemin yapıldığı ülkenin vatandaşları', 'İşlem belgesini Türkiye’de kullanacak kurumlar'],
  '492 sayılı Kanun m. 73 uyarınca konsolosluk harçlarını, harca mevzu olan işlemin yapılmasını isteyen kişiler ödemekle mükelleftirler.')

t('492', 'zor', 'madde', '74', [('74', (0, 1, 2, 3, 4, 5, 6))],
  f'**{K492}, konsolosluk harçlarında harçtan müstesna mevzular arasında aşağıdakilerden hangisi __sayılmamıştır__?**',
  ['Konsolosluklarca yapılan vekâletname düzenleme işlemleri', 'Konsolosluklarca düzenlenen evlilik belgeleri', 'Yabancı memleketlerde yapılan ticari sözleşme tasdikleri'],
  ['Yabancı memleketlere tedavi maksadıyla gidenlere ait işlemler', 'Doğum ve ölüm ilmuhaberleri', 'Konsoloslukların yetkilerine giren askerî işlemlere ait her türlü kâğıtların düzenlenmesi veya onaylanması', 'Öğrenci müfettişliği bulunmayan yerlerde müfettişlik görevi yapan konsoloslukların düzenleyecekleri kâğıtlar', 'Hibe olarak gönderilecek mal, malzeme, araç ve gereçler için düzenlenecek hibe senetleri', 'Yabancı memleketlerde öğrenim için bulunduğu sırada ölen öğrencilerin terekeleriyle ilgili işlemler'],
  '492 sayılı Kanun m. 74 konsolosluk harçlarında müstesna mevzuları sınırlı olarak sayar: tedavi amacıyla gidenlere ait işlemler, belirli kişilerin terekeleriyle ilgili işlemler, doğum ve ölüm ilmuhaberleri, askerî işlemlere ait kâğıtlar, öğrenci müfettişliği görevi yapan konsolosluklarca düzenlenen kâğıtlar ve hibe senetleri. Vekâletname, evlilik belgesi ve ticari sözleşme tasdikleri bu listede yer almaz.')

t('492', 'orta', 'madde', '75 ve 76', [('75', (0,)), ('76', (1,))],
  f'{K492}, konsolosluk harçları hangi esaslarla ve hangi tarifeye göre alınır?',
  ['(5) sayılı tarifede yazılı işlemlerden, değer veya ağırlık ölçüsüne göre nispi, işlemin nevine göre maktu esasla'],
  ['(2) sayılı tarifede yazılı işlemlerden, yalnızca maktu esasla', '(4) sayılı tarifede yazılı işlemlerden, yalnızca değer esasına göre nispi esasla', '(6) sayılı tarifede yazılı işlemlerden, yalnızca maktu esasla', '(5) sayılı tarifede yazılı işlemlerden, yalnızca nispi esasla', '(7) sayılı tarifede yazılı işlemlerden, değer veya ağırlık ölçüsüne göre nispi esasla', '(9) sayılı tarifede yazılı işlemlerden, işlemin nevine göre maktu esasla'],
  '492 sayılı Kanun m. 75 uyarınca konsolosluk harçları (5) sayılı tarifede yazılı işlemlerden değer veya ağırlık ölçüsüne göre nispi, işlemin nevi ve mahiyetine göre maktu esas üzerinden alınır; m. 76 uyarınca nispetler yine (5) sayılı tarifedendir.')

t('492', 'orta', 'madde', '78', [('78', (0,))],
  f'{K492}, konsolosluk harçları ne zaman ödenir?',
  ['İlgili işlemin sona ermesinden önce peşin olarak'],
  ['İlgili işlemin sona ermesinden sonra yedi gün içinde', 'İlgili işlemin başlamasından itibaren otuz gün içinde', 'İlgili işlemin sonunda iki eşit taksitle', 'İlgili işlemin yapıldığı ayı izleyen ayın sonuna kadar', 'İlgili işlemin tebliğinden sonra bir yıl içinde', 'İlgili işlemin sona ermesinden itibaren üç ay içinde'],
  '492 sayılı Kanun m. 78 uyarınca konsolosluk harçları, ilgili işlemin sona ermesinden önce peşin olarak ödenir.')

t('492', 'orta', 'madde', '79', [('79', (1,))],
  f'{K492}, yabancı para ile tahsil edilecek konsolosluk harçlarının hesabında aşağıdakilerden hangisi esas alınır?',
  ['Tespit ve ilan edilen döviz kurları ile tarifelere emsal uygulanması'],
  ['İşlemin yapıldığı ülkenin merkez bankası kurunun işlem günündeki değeri', 'Harcı ödeyenin beyan ettiği kur', 'Konsolosluk görevlisince belirlenen serbest piyasa kuru', 'Önceki yıl ortalama kuru ile asgari harç tutarı', 'Harç tutarının Türk lirası karşılığının yarısı', 'İşlemin tarafları arasında kararlaştırılan kur'],
  '492 sayılı Kanun m. 79 uyarınca konsolosluk harçları, tespit ve ilan edilecek döviz kurlarına göre ve işlemlerle ilgili tarifelere ayrı ayrı veya birlikte emsal uygulanmak suretiyle hesap edilerek tahsil edilir.')

t('492', 'orta', 'madde', '83 ve 89', [('83', (0,)), ('89', (0,))],
  f'{K492}, pasaport, ikamet tezkeresi, çalışma izni, vize ve Dışişleri Bakanlığı tasdik işlemlerine ilişkin harçlar hangi tarifeye bağlıdır ve hangi esasla alınır?',
  ['(6) sayılı tarifeye bağlıdır; işlemin nevine ve mahiyetine göre maktu esasla alınır.'],
  ['(5) sayılı tarifeye bağlıdır; işlemin nevine ve mahiyetine göre maktu esasla alınır.', '(6) sayılı tarifeye bağlıdır; değer esasına göre nispi esasla alınır.', '(4) sayılı tarifeye bağlıdır; işlemin nevine ve mahiyetine göre maktu esasla alınır.', '(8) sayılı tarifeye bağlıdır; ağırlık ölçüsüne göre nispi esasla alınır.', '(6) sayılı tarifeye bağlıdır; değer veya ağırlık ölçüsüne göre nispi esasla alınır.', '(9) sayılı tarifeye bağlıdır; işlemin nevine ve mahiyetine göre maktu esasla alınır.'],
  '492 sayılı Kanun m. 83 uyarınca bu işlemlerden (6) sayılı tarifede yazılı olanlar harca tabidir; m. 89 uyarınca harçlar işlemin nevi ve mahiyetine göre maktu esas üzerinden alınır.')

t('492', 'kolay', 'madde', '84', [('84', (0,))],
  f'{K492}, pasaport, ikamet tezkeresi, çalışma izni ve tasdik harçlarını kimler öder?',
  ['Harca mevzu olan işlemin yapılmasını isteyen kişiler'],
  ['İşlemi yapan memurlar', 'Pasaportu düzenleyen kurum', 'İşlemin yapıldığı kurumun bağlı olduğu bakanlık', 'Yabancı memleketlerdeki konsolosluklar', 'Belgenin kullanılacağı yabancı devlet makamları', 'İşlem sonucunda belgeyi imzalayan yetkililer'],
  '492 sayılı Kanun m. 84 uyarınca pasaport, ikamet tezkeresi, çalışma izni, çalışma izni muafiyeti ve tasdik harçlarını, harca mevzu olan işlemin yapılmasını isteyen kişiler ödemekle mükelleftir.')

t('492', 'zor', 'madde', '85', [('85', (0, 1, 2, 3, 4, 5, 6, 7, 8))],
  f'**{K492}, aşağıdakilerden hangisi pasaport, ikamet tezkeresi, çalışma izni ve tasdik harçlarından müstesna işlemler arasında __sayılmamıştır__?**',
  ['Turistik amaçla seyahat edenlere verilen umuma mahsus pasaportlar', 'Ticari faaliyet için yurt dışına çıkanlara verilen pasaportlar', 'Yurt dışında çalışmak üzere gidenlere verilen pasaportlar'],
  ['Diplomatik, hususi ve hizmet pasaportları', 'Yabancı memleketlere münhasıran öğrenim için gideceklere verilecek pasaportlar', 'Yabancı memleketlerde yoksul kalmış Türk vatandaşlarına Türkiye’ye dönüş yolculuğu için verilen pasaportlar', 'Tahsilde olup 25 yaşını doldurmamış olanlara verilecek pasaportlar', 'Türk konsoloslukları tarafından düzenlenen evrakın Dışişleri Bakanlığınca tasdiki', 'Türkiye’deki yabancı konsolosluk müstahdemlerine karşılıklı olmak şartıyla verilecek ikamet tezkereleri'],
  '492 sayılı Kanun m. 85 harçtan müstesna işlemleri sınırlı olarak sayar: diplomatik, hususi ve hizmet pasaportları, öğrenim için gideceklere verilen pasaportlar, yoksul kalmış vatandaşlara dönüş pasaportları, belirli gezi grupları, tasdik işlemleri, karşılıklılık şartlı ikamet tezkereleri ve 25 yaşını doldurmamış öğrencilerin pasaportları. Turistik, ticari veya çalışma amaçlı pasaportlar bu listede yer almaz.')

t('492', 'orta', 'madde', '85/c', [('85', (3,))],
  f'{K492}, yabancı memleketlerde yoksul kalmış olduğu sabit olan Türk vatandaşlarına Türkiye’ye dönüş yolculuğu için verilen pasaportlar, veriliş tarihinden itibaren en fazla ne kadar süre içinde kullanılmak üzere harçtan müstesnadır?',
  ['Üç ay'],
  ['Bir ay', 'İki ay', 'Dört ay', 'Altı ay', 'Bir yıl', 'İki yıl'],
  '492 sayılı Kanun m. 85/c uyarınca yoksul kalmış Türk vatandaşlarına konsoloslukça münhasıran Türkiye’ye dönüş yolculuğu için muteber olmak ve veriliş tarihinden itibaren en fazla üç ay içinde kullanılmak üzere verilen pasaportlar harçtan müstesnadır.')

t('492', 'orta', 'vaka-yorum', '85/h', [('85', (8,))],
  'Yirmi dört yaşında bir üniversite öğrencisi, tahsilde bulunduğunu belgeleyerek pasaport başvurusunda bulunmuştur.\n**Buna göre bu pasaport için 492 sayılı Harçlar Kanunu bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Pasaport harçtan müstesnadır.'],
  ['Pasaport için yarım harç alınır.', 'Pasaport için tam harç alınır ve sonradan iade edilmez.', 'Pasaport için yalnızca ilk başvuruda harç alınmaz.', 'Pasaport için harç taksitle ödenir.', 'Pasaport için harç üçte bir oranında alınır.'],
  '492 sayılı Kanun m. 85/h uyarınca tahsilde olup 25 yaşını doldurmamış olanlara verilecek pasaportlar harçtan müstesnadır.')

t('492', 'zor', 'madde', '87', [('87', (0, 1, 2))],
  f'{K492}, harçsız vize verilmesine ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Turizm, tedavi veya hava değişimi için Cumhurbaşkanınca belirlenen yerlere gelenlere, belirlenen şartlarla harçsız vize verilir.'],
  ['Turizm amacıyla Türkiye’ye gelen her yabancıya hiçbir şart aranmaksızın harçsız vize verilir.', 'Harçsız vize, festival ve kongrelere katılmak için gelenlere sınırsız olarak verilir.', 'Harçsız vize, Dışişleri Bakanlığınca belirlenen yerlere gelenlere belirlenen şartlarla verilir.', 'Harçsız giriş vizeleri üzerine “Transit” damgası vurulur ve süre sınırı uygulanmaz.', 'Harçsız vize, ancak bir kurumun daveti üzerine yirmi yaşını doldurmamış turistlere verilir.', 'Harçsız vize, tedavi amacıyla gelenlere verilmez, yalnızca turistlere verilir.'],
  '492 sayılı Kanun m. 87 uyarınca Cumhurbaşkanınca belli edilecek yerlere turizm, tedavi veya hava değişimi maksadıyla geleceklere tespit edilen şartlara bağlı olmak üzere harçsız vize verilir; maddede yazılı giriş vizeleri “Turist” damgasını taşır.')

t('492', 'orta', 'madde', '87/3', [('87', (2,))],
  f'{K492}, harçsız verilen giriş vizeleri hangi damgayı taşır?',
  ['Turist'],
  ['Transit', 'Ticari', 'Misafir', 'Öğrenci', 'Diplomatik', 'Geçici'],
  '492 sayılı Kanun m. 87/3 uyarınca maddede yazılı giriş vizeleri (Turist) damgasını taşıyacaktır.')

t('492', 'zor', 'madde', '88', [('88', (0, 1, 2, 3, 4, 5, 6, 7, 8, 9))],
  f'**{K492}, ikamet tezkeresinin harçsız olarak verileceği yabancılar arasında aşağıdakilerden hangisi __sayılmamıştır__?**',
  ['Türkiye’de taşınmaz edinen yabancılar', 'Ticari faaliyette bulunmak üzere gelen yabancılar', 'Türkiye’de serbest meslek icra eden yabancılar'],
  ['Türk okullarında veya fakültelerinde okuyan öğrenciler', 'Münhasıran basın ve yayın kuruluşları için muhabirlik yapanlar', 'Mali durumlarının bozuk olduğuna kanaat getirilen yoksullar', 'Türk aslından olup Türk kültürüne bağlı ecnebi uyruklular', 'Uzun dönem ikamet izni bulunanlar', 'İnsan ticareti suçunun mağduru olanlar', 'Turkuaz Kart sahibi yabancılar'],
  '492 sayılı Kanun m. 88 ikamet tezkeresinin harçsız verileceği yabancıları sınırlı olarak sayar. Taşınmaz edinme, ticari faaliyet veya serbest meslek icrası bu listede yer alan bir sebep değildir.')

t('492', 'orta', 'vaka-yorum', '88/a', [('88', (0, 1))],
  'Bir yabancı uyruklu kişi, Türkiye’deki bir fakültede öğrenim görmektedir ve ikamet tezkeresi almak istemektedir.\n**Buna göre 492 sayılı Harçlar Kanunu bakımından bu tezkere için aşağıdakilerden hangisi doğrudur?**',
  ['Tezkere harçsız olarak verilir.'],
  ['Tezkere yarı harçla verilir.', 'Tezkere tam harçla verilir.', 'Tezkere yalnızca bir yıllık süre için harçsız verilir.', 'Tezkere harçlı verilir, harç sonradan iade edilir.', 'Tezkere harçla verilir, ancak çocuklar için harç alınmaz.'],
  '492 sayılı Kanun m. 88/a uyarınca Türk okullarında veya fakültelerinde okuyan öğrencilere ikamet tezkeresi harçsız olarak verilir.')

t('492', 'orta', 'madde', '90', [('90', (0,))],
  f'{K492}, kaybolan ikamet tezkerelerinin, çalışma izinlerinin ve çalışma izni muafiyetlerinin yenilenmesi hâlinde ne kadar harç alınır?',
  ['Yarı harç'],
  ['Tam harç', 'Harç alınmaz', 'Üçte bir harç', 'Beşte bir harç', 'İki katı harç', 'Dörtte üç harç'],
  '492 sayılı Kanun m. 90 uyarınca süreleri sona erdiği için yenilenen belgelerden tam, kaybolan belgelerin yenilenmesi hâlinde yarı harç alınır.')

t('492', 'orta', 'vaka-yorum', '90 ve 91', [('90', (0,)), ('91', (0,))],
  'Bir yabancının ikamet tezkeresinin süresi dolmuş ve yenilenmesi istenmiştir. Aynı ailedeki on yedi yaşındaki çocuğa ise ilk defa ikamet tezkeresi verilecektir.\n**Buna göre 492 sayılı Harçlar Kanunu’na göre tezkerelerden alınacak harçlar aşağıdakilerden hangisidir?**',
  ['Yenilenen tezkereden tam harç, çocuğa verilen tezkereden esas harcın yarısı'],
  ['Yenilenen tezkereden yarı harç, çocuğa verilen tezkereden tam harç', 'Yenilenen tezkereden tam harç, çocuğa verilen tezkereden harç alınmaz', 'Yenilenen tezkereden yarı harç, çocuğa verilen tezkereden esas harcın yarısı', 'Her iki tezkereden de tam harç', 'Her iki tezkereden de yarı harç', 'Yenilenen tezkereden harç alınmaz, çocuğa verilen tezkereden tam harç'],
  '492 sayılı Kanun m. 90 uyarınca süresi sona erdiği için yenilenen ikamet tezkerelerinden tam harç alınır; m. 91 uyarınca onsekiz yaşını bitirmeyen çocuklara verilecek ikamet tezkerelerinden esas harcın yarısı alınır.')

t('492', 'kolay', 'madde', '91', [('91', (0,))],
  f'{K492}, hangi yaşı bitirmeyen çocuklara verilecek ikamet tezkerelerinden esas harcın yarısı alınır?',
  ['On sekiz'],
  ['On beş', 'On altı', 'On yedi', 'Yirmi', 'Yirmi bir', 'Yirmi beş'],
  '492 sayılı Kanun m. 91 uyarınca onsekiz yaşını bitirmeyen çocuklara verilecek ikamet tezkerelerinden esas harcın yarısı alınır.')

t('492', 'orta', 'madde', '92', [('92', (0,))],
  f'{K492}, tasdik harçlarını karşılık esasına göre bazı devletler uyrukları hakkında artırmaya ve gerektiğinde esas miktarına indirmeye yetkili makam aşağıdakilerden hangisidir?',
  ['Dışişleri Bakanlığı'],
  ['Adalet Bakanlığı', 'İçişleri Bakanlığı', 'Gelir İdaresi Başkanlığı', 'Göç İdaresi Başkanlığı', 'Cumhurbaşkanlığı İletişim Başkanlığı', 'Konsolosluklar Genel Müdürlüğü'],
  '492 sayılı Kanun m. 92 uyarınca Dışişleri Bakanlığınca alınacak tasdik harçlarını karşılık esasına göre bazı devletler uyrukları hakkında artırmaya ve gerektiğinde esas miktarına indirmeye adı geçen Bakanlık yetkilidir.')

t('492', 'orta', 'madde', '94', [('94', (0,))],
  f'{K492}, pasaport, ikamet tezkeresi, çalışma izni, çalışma izni muafiyeti ve tasdik harçları ne zaman alınır?',
  ['Peşin olarak ödenir'],
  ['İşlem tamamlandıktan sonra yedi gün içinde', 'Belge teslim edildikten sonra bir ay içinde', 'İki eşit taksitle', 'Belgenin süresi dolduğunda', 'Mali yılın sonunda toplu olarak', 'Belge yenileme sırasında'],
  '492 sayılı Kanun m. 94 uyarınca pasaport, ikamet tezkeresi, çalışma izni, çalışma izni muafiyeti ve tasdik harçları peşin olarak alınır.')

t('492', 'kolay', 'madde', '95', [('95', (0,))],
  f'{K492}, gemi ve liman işlemlerinden hangi tarifede yazılı olanlar gemi ve liman harçlarına tabidir?',
  ['(7) sayılı tarifede yazılı olanlar'],
  ['(4) sayılı tarifede yazılı olanlar', '(5) sayılı tarifede yazılı olanlar', '(6) sayılı tarifede yazılı olanlar', '(8) sayılı tarifede yazılı olanlar', '(9) sayılı tarifede yazılı olanlar', '(2) sayılı tarifede yazılı olanlar'],
  '492 sayılı Kanun m. 95 uyarınca gemi ve liman işlemlerinden bu kanuna bağlı (7) sayılı tarifede yazılı olanlar gemi ve liman harçlarına tabidir.')

t('492', 'orta', 'madde', '96', [('96', (0, 1))],
  f'{K492}, inşa hâlindeki gemilere mahsus sicilde kayıtlı bir geminin asıl sicile geçirilmesinde, evvelce yapılmış ve harca tabi tutulmuş işlemlerden ne yapılır?',
  ['Ayrıca harç alınmaz.'],
  ['Yarı oranında ayrıca harç alınır.', 'Tam harç yeniden alınır.', 'Harç, geminin değerine göre yeniden hesaplanır.', 'Ayrıca harç alınır, ancak önceki harç mahsup edilmez.', 'Ayrıca harç alınır, ancak yalnızca nispi kısmı alınır.', 'Harç, yeni sicil memuru tarafından takdir edilir.'],
  '492 sayılı Kanun m. 96 uyarınca inşa hâlindeki gemilere mahsus sicil işlemleri de gemi sicil işlemleri gibi harca tabidir; ancak inşa hâlindeki gemilere mahsus sicilde kayıtlı bir geminin asıl sicile geçirilmesinde evvelce yapılmış ve harca tabi tutulmuş işlemlerden ayrıca harç alınmaz.')

t('492', 'orta', 'vaka-yorum', '97', [('97', (0, 1, 2, 3))],
  'Taraflar gemi ve liman harçlarının kim tarafından ödeneceği konusunda bir anlaşma yapmamışlardır. Bir gemi üzerinde ipotek tesis edilecektir.\n**Buna göre 492 sayılı Harçlar Kanunu’na göre ipotek işlemine ilişkin harcı kim öder?**',
  ['İpoteği tesis eden kişi'],
  ['İpoteğin lehine tesis edildiği alacaklı', 'Gemi sicil memuru', 'Geminin eski maliki', 'Gemiyi iktisap eden kişi', 'Geminin kaptanı', 'Liman başkanlığı'],
  '492 sayılı Kanun m. 97 uyarınca gemi ve liman harçları, taraflarca aksi kararlaştırılmamışsa mülkiyet hakkını iktisap edenler, ipoteklerde ipoteği tesis edenler, bunlar dışında kalan işlemlerde lehine işlem yapılmış olanlar tarafından ödenir.')

t('492', 'orta', 'madde', '97/a', [('97', (0, 1))],
  f'{K492}, taraflarca aksi kararlaştırılmamışsa bir geminin mülkiyet hakkını birden fazla kişi iktisap ederse gemi ve liman harçları nasıl ödenir?',
  ['İktisap eden kişiler harçları hisseleri oranında öderler.'],
  ['İktisap eden kişiler harçları eşit olarak öderler.', 'Harcı yalnızca en yüksek hisseli kişi öder.', 'Harcı yalnızca ilk iktisap eden kişi öder.', 'Harç, geminin eski maliki ile iktisap edenler arasında yarı yarıya paylaşılır.', 'Harcı gemi sicil memuru öder ve kişilerden tahsil eder.', 'Harç, hisselerden bağımsız olarak kişi başına maktu alınır.'],
  '492 sayılı Kanun m. 97/a uyarınca mülkiyet hakkını iktisap edenler harçları öder; iktisap eden kişiler birden fazla ise harçları hisseleri oranında öderler.')

t('492', 'zor', 'madde', '98', [('98', (0, 1, 2, 3))],
  f'**{K492}, gemi ve liman harçlarında harçtan müstesna tutulan mevzular arasında aşağıdakilerden hangisi __sayılmamıştır__?**',
  ['Yük taşımacılığı yapan ticaret gemilerinin liman çıkış belgeleri', 'Yolcu taşımacılığı yapan gemilerin denize elverişlilik belgeleri'],
  ['İlgililerin kusurları olmaksızın gemi sicil memurlarınca yapılan hatalarla ilgili düzeltmeler', 'Mahkemeler, icra ve iflas daireleri ve diğer resmî dairelerce istenecek suretler', 'Mücbir sebeplerden dolayı limana uğrayan ticaret gemilerine verilecek liman çıkış belgeleri', 'Turist nakleden ve başkaca ticari işlemde bulunmayan turist gemilerinin liman çıkış belgeleri', 'İlmî mevzularda kullanılan gemilerin liman çıkış belgeleri', 'Av, havuz, depo gibi özel tertibatı bulunan millî balık ve sünger gemilerine verilecek liman çıkış belgeleri'],
  '492 sayılı Kanun m. 98 gemi ve liman harçlarında müstesna mevzuları sınırlı olarak sayar: kusursuz sicil hatalarının düzeltilmesi ve resmî dairelerce istenen suretler, mücbir sebeple limana uğrayan ticaret gemileri ile özel tertibatlı millî balık ve sünger gemilerinin liman çıkış belgeleri ile turist ve ilmî gemilerin liman çıkış belgeleri. Yük taşıyan ticaret gemileri ve yolcu gemilerinin denize elverişlilik belgeleri bu listede yer almaz.')

t('492', 'orta', 'madde', '99, 100 ve 101', [('99', (0,)), ('100', (0,)), ('101', (0,))],
  f'{K492}, gemi ve liman harçlarının alınmasına ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Muhtelif işlemlerin aynı zamanda yapılması hâlinde her işlemden ayrı ayrı harç alınır.'],
  ['Muhtelif işlemlerin aynı zamanda yapılması hâlinde yalnızca en yüksek harç alınır.', 'Muhtelif işlemler için tek bir maktu harç alınır.', 'Muhtelif işlemlerin aynı zamanda yapılması hâlinde yarı oranında harç alınır.', 'Gemi ve liman harçları yalnızca maktu esas üzerinden alınır.', 'Gemi ve liman harçları (8) sayılı tarifedeki nispetler üzerinden alınır.', 'Değer ve ağırlık ölçüsüne göre harca tabi işlemlerde (4) sayılı tarifedeki değerler esastır.'],
  '492 sayılı Kanun m. 99 ve m. 100 gemi ve liman harçlarında (7) sayılı tarifeyi esas alır; m. 101 uyarınca muhtelif işlemlerin aynı zamanda yapılması hâlinde her işlemden ayrı ayrı harç alınır.')

t('492', 'orta', 'madde', '102', [('102', (0,))],
  f'{K492}, Türkiye limanları arasında muntazam seferler yapan ticaret gemilerinden, dönüşlerine kadar uğrayacakları liman ve iskelelerde liman çıkış belgesi harcı hangi oranda alınır?',
  ['1/5 oranında'],
  ['Tam olarak', '1/2 oranında', '1/3 oranında', '1/4 oranında', '2/3 oranında', '1/10 oranında'],
  '492 sayılı Kanun m. 102 uyarınca Türkiye limanları arasında muntazam seferler yapan ticaret gemilerinden hareketlerinde tam, dönüşlerine kadar uğrayacakları liman ve iskelelerde 1/5 nispetinde liman çıkış belgesi harcı alınır.')

t('492', 'zor', 'capraz-madde', '102, 103, 104 ve 105', [('102', (0,)), ('103', (0,)), ('104', (0,)), ('105', (0,))],
  f'{K492}, gemi ve liman harçlarındaki indirimler ile uygulanan oranlar eşleştirildiğinde aşağıdakilerden hangisi __yanlıştır__?',
  ['Ölçme belgelerinden, gemide yapılacak tadiller veya makine değişimi dolayısıyla verilenlerde yarı nispetinde harç alınır.', 'Denize elverişlilik belgesi harcı, uluslararası tanınmış tasnif kurulundan belge alınıp denetleme yapılmamışsa 1/5 nispetinde alınır.', 'Değiştirme veya kaybedilme sebebiyle verilecek gemi tasdiknamelerinden tarifedeki miktarın 1/3’ü nispetinde harç alınır.'],
  ['Muntazam seferli ticaret gemilerinden dönüşlerine kadar uğranacak liman ve iskelelerde 1/5 nispetinde liman çıkış belgesi harcı alınır.', 'Ticari işlemlerde bulunmayan ticaret gemilerinden 1/5 nispetinde liman çıkış belgesi harcı alınır.', 'Uluslararası tanınmış tasnif kurulundan belge alınıp ayrıca denetleme yapılmamış veya kısmen yapılmışsa denize elverişlilik belgesi harcı yarı nispetinde alınır.', 'Gemide yapılacak tadiller veya makine değişimi dolayısıyla verilecek ölçme belgelerinden 1/3 nispetinde harç alınır.', 'Değiştirme veya kaybedilme sebebiyle verilecek gemi tasdiknamelerinden tarifede yazılı miktarın 1/5’i nispetinde harç alınır.', 'Muntazam seferli ticaret gemilerinden hareketlerinde liman çıkış belgesi harcı tam alınır.'],
  '492 sayılı Kanun m. 102 liman çıkış belgesinde 1/5, m. 103 denize elverişlilik belgesinde yarı, m. 104 ölçme belgelerinde 1/3 ve m. 105 gemi tasdiknamelerinde tarifedeki miktarın 1/5’i nispetini öngörür. Ölçme belgesinde yarı, denize elverişlilikte 1/5 ve tasdiknamede 1/3 oranları bu nedenle yanlıştır.')

t('492', 'orta', 'vaka-yorum', '103', [('103', (0,))],
  'Bir ticaret gemisi, uluslararası tanınmış bir gemi tasnif kurulundan belge almıştır. Gemi için ayrıca bir denetleme yapılmamıştır.\n**Buna göre bu gemiye verilecek denize elverişlilik belgesinin harcı hangi oranda alınır?**',
  ['Yarı nispetinde'],
  ['Tam olarak', '1/3 nispetinde', '1/5 nispetinde', '1/10 nispetinde', '2/3 nispetinde'],
  '492 sayılı Kanun m. 103 uyarınca uluslararası tanınmış gemi tasnif kurullarından belge alındığı takdirde, ayrıca denetleme yapılmamışsa veya kısmen yapılmışsa denize elverişlilik belgesi harcı yarı nispetinde alınır.')

t('492', 'orta', 'vaka-yorum', '104 ve 105', [('104', (0,)), ('105', (0,))],
  'Bir gemi sahibi, geminin gemi tasdiknamesini kaybetmiştir ve ayrıca gemide yapılan makine değişimi nedeniyle yeni bir ölçme belgesi almıştır.\n**Buna göre 492 sayılı Harçlar Kanunu’na göre bu belgelerden alınacak harçlar aşağıdakilerden hangisidir?**',
  ['Tasdikname için tarifedeki miktarın 1/5’i, ölçme belgesi için 1/3 nispetinde harç'],
  ['Tasdikname için tarifedeki miktarın 1/3’ü, ölçme belgesi için 1/5 nispetinde harç', 'Tasdikname için yarı nispetinde, ölçme belgesi için 1/3 nispetinde harç', 'Tasdikname için tam, ölçme belgesi için 1/5 nispetinde harç', 'Tasdikname için 1/5, ölçme belgesi için yarı nispetinde harç', 'Her iki belge için 1/5 nispetinde harç', 'Her iki belge için tam harç'],
  '492 sayılı Kanun m. 105 uyarınca kaybedilme sebebiyle verilecek gemi tasdiknamelerinden tarifede yazılı miktarın 1/5’i, m. 104 uyarınca gemide yapılacak tadiller veya makine değişimi dolayısıyla verilecek ölçme belgelerinden 1/3 nispetinde harç alınır.')

t('492', 'orta', 'madde', '107', [('107', (0, 1))],
  f'{K492}, liman başkanlığı bulunmayan iskelelere uğrayan gemilerden liman çıkış belgesi harcı nerede tahsil edilir?',
  ['İlk uğradığı liman başkanlığı bulunan limanda'],
  ['Son uğradığı limanda', 'Geminin sicil limanında', 'Uğranılan iskelenin bağlı olduğu belediyede', 'Geminin varış limanında', 'En yakın vergi dairesinde', 'Geminin sahibinin ikametgâhındaki gümrük idaresinde'],
  '492 sayılı Kanun m. 107/2 uyarınca liman başkanlığı bulunmayan iskelelere uğrayan gemilerden liman çıkış belgesi harcı ilk uğradığı liman başkanlığı bulunan limanda tahsil edilir.')

t('492', 'orta', 'madde', '107/1', [('107', (0,))],
  f'{K492}, gemi ve liman harçlarının tamamı peşin olarak ödenmedikçe aşağıdakilerden hangisi gerçekleşir?',
  ['Harca mevzu olan işlem yapılmaz.'],
  ['Harca mevzu olan işlem yapılır, ancak belge verilmez.', 'Harca mevzu olan işlem yapılır ve harç sonradan tahsil edilir.', 'İşlem yapılır, ancak yarı harç ayrıca tahsil edilir.', 'Harç, gemi sahibinin teminat göstermesiyle ertelenir.', 'Harca mevzu işlem yapılır ve harç iki ay içinde ödenir.', 'İşlem yapılır, harç mali yıl sonunda toplu olarak tahsil edilir.'],
  '492 sayılı Kanun m. 107/1 uyarınca gemi ve liman harçlarının tamamı peşin olarak ödenmedikçe harca mevzu olan işlem yapılmaz.')

t('492', 'kolay', 'madde', '108 ve 110', [('108', (0,)), ('110', (0,))],
  f'{K492}, imtiyazname, ruhsatname ve diploma harçları hangi tarifede yazılı belgelerden ve hangi esasla alınır?',
  ['(8) sayılı tarifede yazılı belgelerden, belgenin nevine ve mahiyetine göre maktu esasla'],
  ['(6) sayılı tarifede yazılı belgelerden, belgenin nevine ve mahiyetine göre maktu esasla', '(8) sayılı tarifede yazılı belgelerden, belgenin değerine göre nispi esasla', '(7) sayılı tarifede yazılı belgelerden, belgenin nevine ve mahiyetine göre maktu esasla', '(9) sayılı tarifede yazılı belgelerden, belgenin ağırlığına göre nispi esasla', '(8) sayılı tarifede yazılı belgelerden, hem maktu hem nispi esasla', '(2) sayılı tarifede yazılı belgelerden, belgenin nevine ve mahiyetine göre maktu esasla'],
  '492 sayılı Kanun m. 108 uyarınca imtiyazname, ruhsatname ve diplomalardan (8) sayılı tarifede yazılı olanlar harca tabidir; m. 110 uyarınca bu harçlar belgenin nevi ve mahiyetine göre maktu esas üzerinden alınır.')

t('492', 'kolay', 'madde', '109', [('109', (0,))],
  f'{K492}, imtiyazname, ruhsatname ve diploma harçlarını ödemekle yükümlü olanlar aşağıdakilerden hangisidir?',
  ['Kendilerine bu belgeler verilen kişiler'],
  ['Bu belgeleri düzenleyen kamu kurumları', 'Bu belgelerin düzenlenmesini onaylayan makamlar', 'Bu belgeleri imzalayan yetkililer', 'Bu belgelerin kaydını tutan sicil görevlileri', 'Bu belgelerin verilmesini isteyen aileler', 'Bu belgelerle işlem yapan üçüncü kişiler'],
  '492 sayılı Kanun m. 109 uyarınca imtiyazname, ruhsatname ve diploma harçlarını kendilerine bu belgeler verilen kişiler ödemekle mükelleftirler.')

t('492', 'orta', 'madde', '111', [('111', (0, 1))],
  f'{K492}, imtiyazname, ruhsatname ve diploma harçlarına tabi belgelerin yenilenmesinde veya devir suretiyle başkalarına intikalinde, kanunda ve tarifede aksine hüküm bulunmayan hâllerde ne kadar harç alınır?',
  ['Tekrar tam harç'],
  ['Yarı harç', 'Harç alınmaz', 'Üçte bir harç', 'Beşte bir harç', 'Yalnızca nispi harç', 'Yalnızca fark harcı'],
  '492 sayılı Kanun m. 111 uyarınca bu kısımda yazılı olup harca tabi tutulmuş belgelerin yenilenmelerinde veya devir suretiyle başkalarına intikallerinde ve iptal edildikten sonra yenilenmelerinde, aksine hüküm bulunmayan hâllerde tekrar tam harç alınır.')

t('492', 'orta', 'vaka-yorum', '111/2', [('111', (1,))],
  'Beratlı bir ihtiranın tadil ve ıslahı için verilecek tasdikname yerine, ihtira sahibi yeni bir berat istemiştir.\n**Buna göre 492 sayılı Harçlar Kanunu’na göre yeni berat bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Yeniden harç alınır.'],
  ['Harç alınmaz.', 'Yalnızca yarı harç alınır.', 'Önceki harç mahsup edilir ve fark alınmaz.', 'Yalnızca nispi harç alınır.', 'Harç, tasdikname harcı ile aynı tutarda indirimli alınır.'],
  '492 sayılı Kanun m. 111/2 uyarınca beratlı bir ihtiranın tadil ve ıslahı veya yapılacak ilaveler için verilecek tasdikname yerine yeni bir berat istenirse yeniden harç alınır.')

t('492', 'kolay', 'madde', '113/1', [('113', (0,))],
  f'{K492}, imtiyazname, ruhsatname ve diploma harçları (yıllık harçlar hariç) ne zaman alınır?',
  ['Peşin olarak alınır'],
  ['Belge teslim edildikten sonra otuz gün içinde', 'Belgenin geçerlilik süresi sonunda', 'Takip eden mali yılın başında', 'Belgenin yenilenmesi sırasında', 'İki eşit taksitle', 'Belge sahibinin vergi beyannamesiyle birlikte'],
  '492 sayılı Kanun m. 113/1 uyarınca bu harçlar peşin olarak alınır.')

t('492', 'orta', 'madde', '113/2', [('113', (1,))],
  f'{K492}, yıllık harçlar her yıl hangi ayın başında tahakkuk ettirilmiş sayılır ve hangi ay içinde ödenir?',
  ['Ocak ayının başında tahakkuk ettirilmiş sayılır; ocak ayı içinde ödenir.'],
  ['Ocak ayının başında tahakkuk ettirilmiş sayılır; mayıs ayı içinde ödenir.', 'Mart ayının başında tahakkuk ettirilmiş sayılır; mart ayı içinde ödenir.', 'Nisan ayının başında tahakkuk ettirilmiş sayılır; nisan ayı içinde ödenir.', 'Temmuz ayının başında tahakkuk ettirilmiş sayılır; temmuz ayı içinde ödenir.', 'Ocak ayının başında tahakkuk ettirilmiş sayılır; haziran ayı sonuna kadar ödenir.', 'Aralık ayının başında tahakkuk ettirilmiş sayılır; ocak ayı içinde ödenir.'],
  '492 sayılı Kanun m. 113/2 uyarınca yıllık harçlar, her yıl ocak ayının başında yıllık olarak tahakkuk ettirilmiş sayılır; tahakkuk ettirilen harçlar ayrıca mükellefe tebliğ olunmaz ve ocak ayı içerisinde ödenir.')

t('492', 'zor', 'madde', '113/2', [('113', (1,))],
  f'{K492}, denetim kuruluşları yetkilendirme belgesi harçları, kurumlar vergisi beyannamesi verme süresi içinde verilen bildirim üzerine hangi esas alınarak tahakkuk ettirilir ve hangi ay içinde ödenir?',
  ['Bağımsız denetim faaliyetlerinden elde edilen gayrisafi iş hasılatı esas alınır; mayıs ayı içinde ödenir.'],
  ['Bağımsız denetim faaliyetlerinden elde edilen net kâr esas alınır; mayıs ayı içinde ödenir.', 'Bağımsız denetim faaliyetlerinden elde edilen gayrisafi iş hasılatı esas alınır; ocak ayı içinde ödenir.', 'Denetim kuruluşunun sermayesi esas alınır; mayıs ayı içinde ödenir.', 'Denetim kuruluşunun personel sayısı esas alınır; ocak ayı içinde ödenir.', 'Bağımsız denetim faaliyetlerinden elde edilen gayrisafi iş hasılatı esas alınır; haziran ayı sonuna kadar ödenir.', 'Denetim kuruluşunun aktif toplamı esas alınır; nisan ayı içinde ödenir.'],
  '492 sayılı Kanun m. 113/2 uyarınca denetim kuruluşları yetkilendirme belgesi harçları, kurumlar vergisi beyannamesi verme süresi içerisinde verilen bildirim üzerine bağımsız denetim faaliyetlerinden elde edilen gayrisafi iş hasılatı esas alınarak tahakkuk ettirilir, ayrıca mükellefe tebliğ edilmez ve mayıs ayı içerisinde ödenir.')

t('492', 'zor', 'madde', '113/3', [('113', (2,))],
  f'{K492}, genel bütçe geliri olarak kaydedilen elektrik üretimi lisans harçlarından hidrolik kaynaklara dayalı elektrik üretim lisans harçlarının yüzde kaçı, haziran ayının sonuna kadar tesisin bulunduğu yerin il özel idaresine aktarılır?',
  ['Yüzde doksanı'],
  ['Yüzde onu', 'Yüzde yirmi beşi', 'Yüzde ellisi', 'Yüzde yetmiş beşi', 'Yüzde altmışı', 'Yüzde yüzü'],
  '492 sayılı Kanun m. 113/3 uyarınca genel bütçe geliri olarak kaydedilen elektrik üretimi lisans harçlarından hidrolik kaynaklara dayalı elektrik üretim lisans harçlarının %90’ı, haziran ayının sonuna kadar, hidrolik kaynaklara dayalı elektrik üretimi yapan tesisin bulunduğu yerin il özel idaresine, il özel idaresi bulunmayan yerlerde büyükşehir belediyesine aktarılır.')

t('492', 'orta', 'madde', '114', [('114', (0,))],
  f'{K492}, yıllık harca tabi bir belge yıl ortasında alınırsa ne zamana kadar muteber olur?',
  ['Verildiği mali yılın sonuna kadar'],
  ['Verildiği tarihten itibaren on iki ay boyunca', 'Verildiği tarihi izleyen yılın ocak ayı sonuna kadar', 'Verildiği tarihten itibaren altı ay boyunca', 'Verildiği mali yılı izleyen yılın sonuna kadar', 'Belgenin yenilenmesine kadar süresiz olarak', 'Verildiği tarihten itibaren üç yıl boyunca'],
  '492 sayılı Kanun m. 114 uyarınca yıllık harca tabi olanlar yıl ortasında alınırsa ancak verildiği mali yılın sonuna kadar muteber olurlar.')

t('492', 'orta', 'madde', '114', [('114', (0,))],
  f'{K492}, kanunlarda aksi yazılı olmadıkça her yıl alınacak harçlarda yıl kesirleri hangi şekilde harca tabidir?',
  ['Tam yıl gibi'],
  ['Ay hesabıyla orantılı olarak', 'Yarım yıl gibi', 'Gün hesabıyla orantılı olarak', 'Yarı oranında', 'Üç aylık dönemler hâlinde', 'Harca tabi olmaz'],
  '492 sayılı Kanun m. 114 uyarınca kanunlarda aksi yazılı olmadıkça, her yıl alınacak harçlarda yıl kesirleri tam yıl gibi harca tabidir.')

t('492', 'orta', 'vaka-yorum', '114', [('114', (0,))],
  'Yıllık harca tabi bir belgesini kaybeden kişi, belgenin yeniden verilmesini istemiştir.\n**Buna göre 492 sayılı Harçlar Kanunu’na göre yeniden alınan belge hangi süre kadar muteberdir?**',
  ['Kaybolan asıllarının süresi kadar'],
  ['Yeniden verildiği tarihten itibaren bir yıl', 'Yalnızca verildiği mali yılın sonuna kadar', 'Kaybolan belgenin süresinin yarısı kadar', 'Yeniden verildiği tarihten itibaren altı ay', 'Belge sahibinin ölümüne kadar'],
  '492 sayılı Kanun m. 114 uyarınca kaybedilmeleri sebebiyle yeniden alınacak belgeler, kaybolan asıllarının süresi kadar muteberdir.')

t('492', 'orta', 'vaka-yorum', '116', [('116', (0,))],
  'Bir üniversite mezunu, diploma harcını ödememiştir ve resmî bir dairenin istemesi üzerine mezuniyetine ilişkin yazı yazılmasını istemiştir.\n**Buna göre 492 sayılı Harçlar Kanunu bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Diploma harcı ödenmedikçe mezuniyete ait yazı yazılamaz ve vesika verilemez.'],
  ['Mezuniyete ait yazı yazılır, ancak diploma verilmez.', 'Yazı yazılır ve vesika verilir, harç sonradan tahsil edilir.', 'Yazı yazılır, ancak vesika yalnızca özel müesseselere verilir.', 'Yazı yazılmaz, ancak vesika verilir.', 'Yazı yazılır, harç cezası ile birlikte iki ay içinde ödenir.'],
  '492 sayılı Kanun m. 116 uyarınca diploma harcı ödenmedikçe resmî veya özel daire ve müesseselere mezuniyete ait yazılar yazılamayacağı gibi buna ait bir vesika da verilemez.')

t('492', 'orta', 'madde', '117', [('117', (0,))],
  f'{K492}, imtiyazname, ruhsatname ve diploma harçları kısmında sınıfa göre harca tabi tutulmuş işlerde sınıf dereceleri kim tarafından tayin olunur?',
  ['Harç mevzuu olan işlemi yapan makamlar'],
  ['Harcı ödeyen kişiler', 'Vergi daireleri', 'Takdir komisyonları', 'Dışişleri Bakanlığı', 'Mahalli sulh hukuk mahkemeleri', 'Belgeyi alan kişilerin bağlı olduğu meslek odaları'],
  '492 sayılı Kanun m. 117 uyarınca bu kısımda yazılı olup sınıfa göre harca tabi tutulmuş olan işlerde sınıf dereceleri harç mevzuu olan işlemi yapan makamlar tarafından tayin olunur.')

t('492', 'kolay', 'madde', '118 ve 121', [('118', (0,)), ('121', (0,))],
  f'{K492}, trafik harçları hangi tarifede yazılı işlemlerden ve hangi esasla alınır?',
  ['(9) sayılı tarifede yazılı işlemlerden, işlemin nevine ve mahiyetine göre maktu esasla'],
  ['(7) sayılı tarifede yazılı işlemlerden, işlemin nevine ve mahiyetine göre maktu esasla', '(9) sayılı tarifede yazılı işlemlerden, değer esasına göre nispi esasla', '(8) sayılı tarifede yazılı işlemlerden, işlemin nevine ve mahiyetine göre maktu esasla', '(6) sayılı tarifede yazılı işlemlerden, ağırlık esasına göre nispi esasla', '(9) sayılı tarifede yazılı işlemlerden, hem maktu hem nispi esasla', '(4) sayılı tarifede yazılı işlemlerden, işlemin nevine ve mahiyetine göre maktu esasla'],
  '492 sayılı Kanun m. 118 uyarınca trafik işlemlerinden (9) sayılı tarifede yazılı olanlar trafik harçlarına tabidir; m. 121 uyarınca trafik harçları işlemin nevi ve mahiyetine göre maktu esas üzerinden alınır.')

t('492', 'orta', 'madde', '119', [('119', (0,))],
  f'{K492}, trafik harçları bakımından aşağıdakilerden hangisi harçtan muaftır?',
  ['Askerî ehliyetnameli askerî şoförlerin ehliyetnameleri, imtihanları ve ehliyetname vizeleri'],
  ['Kamu kurumlarında çalışan şoförlerin sürücü belgeleri ve vizeleri', 'Ticari taksi şoförlerinin sürücü belgelerinin vizeleri', 'Yaşlı vatandaşların sürücü belgelerinin yenilenmesi işlemleri', 'Özel sektörde çalışan kamyon şoförlerinin sürücü imtihanları', 'Ticari araçların ruhsat ve tescil işlemleri', 'Öğrencilerin sürücü belgesi sınavlarına katılması işlemleri'],
  '492 sayılı Kanun m. 119 uyarınca askerî ehliyetnameyi haiz askerî şoförlerden muayene ve imtihan komisyonlarınca yapılacak imtihanı mütaakıp kazananların askerî şoför ehliyetnameleri, imtihanları ve ehliyetname vizeleri harçtan muaftır.')

t('492', 'kolay', 'madde', '120 ve 122', [('120', (0,)), ('122', (0,))],
  f'{K492}, trafik harçlarını kimler öder ve nasıl ödenir?',
  ['İşlemin yapılmasını isteyen kişiler öder; harçlar makbuz karşılığında ödenir.'],
  ['İşlemi yapan memurlar öder; harçlar makbuz karşılığında ödenir.', 'İşlemin yapılmasını isteyen kişiler öder; harçlar basılı damga ile alınır.', 'Araç sahipleri öder; harçlar taksitle ödenir.', 'İşlemin yapılmasını isteyen kişiler öder; harçlar yıl sonunda toplu ödenir.', 'Trafik şubesi öder; harçlar makbuz karşılığında ödenir.', 'Sigorta şirketleri öder; harçlar peşin olarak makbuz karşılığında ödenir.'],
  '492 sayılı Kanun m. 120 uyarınca trafik harçlarını harca mevzu olan işlemin yapılmasını isteyen kişiler ödemekle mükelleftir; m. 122 uyarınca trafik harçları makbuz karşılığında ödenir.')

t('492', 'zor', 'capraz-madde', '73, 84, 109 ve 120', [('73', (0,)), ('84', (0,)), ('109', (0,)), ('120', (0,))],
  f'{K492}, aşağıdaki harçlardan hangisinde mükellef, harca mevzu olan işlemin yapılmasını isteyen kişi değil kendisine belge verilen kişidir?',
  ['İmtiyazname, ruhsatname ve diploma harçları'],
  ['Konsolosluk harçları', 'Pasaport, ikamet tezkeresi ve çalışma izni harçları', 'Trafik harçları', 'Vize ve Dışişleri Bakanlığı tasdik harçları', 'Çalışma izni muafiyeti harçları'],
  '492 sayılı Kanun m. 109 imtiyazname, ruhsatname ve diploma harçlarını kendilerine bu belgeler verilen kişilere yükler. Konsolosluk (m. 73), pasaport ve benzeri (m. 84) ile trafik (m. 120) harçlarını ise harca mevzu işlemin yapılmasını isteyen kişiler öder.')
# ---------------- 492: ortak hükümler, ek ve geçici maddeler ----------------
t('492', 'orta', 'madde', '124', [('124', (0,))],
  f'{K492}, yabancı devletlerin Türkiye’de bulunan elçi, maslahatgüzar ve konsoloslarının bu sıfatlarından dolayı yapacakları harca mevzu işlemlerin harçtan muafiyeti hangi şarta bağlıdır?',
  ['Karşılıklı olmak şartına'],
  ['Üç yıldan fazla görev yapmış olmak şartına', 'Yazılı beyanda bulunmak şartına', 'Türk uyruklu personel çalıştırmak şartına', 'Dışişleri Bakanlığından izin almak şartına', 'Aynı devletin ülkemizde mülk edinmiş olması şartına', 'İşlemin kamu yararına olması şartına'],
  '492 sayılı Kanun m. 124 uyarınca yabancı devletlerin Türkiye’de bulunan elçi, maslahatgüzar ve konsolosları ile mensup memurlarının bu sıfatlarından dolayı yapacakları harca mevzu işlemler, karşılıklı olmak şartıyla bu kanunda yazılı harçlardan muaftır.')

t('492', 'orta', 'vaka-yorum', '124', [('124', (0,))],
  'Türkiye’de bulunan yabancı bir devletin konsolosluğuna mensup ve o devletin uyrukluğunda olan bir memur, görevi sebebiyle harca mevzu bir işlem yaptırmıştır. İki devlet arasında karşılıklılık bulunmaktadır.\n**Buna göre 492 sayılı Harçlar Kanunu bakımından aşağıdakilerden hangisi doğrudur?**',
  ['İşlem, bu kanunda yazılı harçlardan muaftır.'],
  ['İşlemden yarı harç alınır.', 'İşlemden tam harç alınır ve sonradan iade edilir.', 'İşlemden yalnızca nispi harç alınır.', 'İşlem, ancak Dışişleri Bakanlığının onayıyla muaf olur.', 'İşlemden harç alınır, ancak ceza uygulanmaz.'],
  '492 sayılı Kanun m. 124 uyarınca yabancı devletlerin Türkiye’deki elçi, maslahatgüzar ve konsolosları ile o memleketin uyrukluğunda bulunan mensup memurlarının sıfatlarından dolayı yapacakları harca mevzu işlemler, karşılıklı olmak şartıyla muaftır.')

t('492', 'orta', 'madde', '125', [('125', (0,))],
  f'{K492}, kanunun ilgili kısımlarında mükellefiyet hakkında konulmuş hükümlerin aksine özel kanunlarda hüküm bulunduğu takdirde hangi hüküm uygulanır?',
  ['Özel kanun hükmü'],
  ['Harçlar Kanunu hükmü', 'Mali yıl içinde daha sonra yürürlüğe giren hüküm', 'Mükellefin lehine olan hüküm', 'Vergi Usul Kanunu hükmü', 'Dışişleri Bakanlığınca belirlenen hüküm', 'Hâkimin takdir edeceği hüküm'],
  '492 sayılı Kanun m. 125 uyarınca kanunun ilgili kısımlarında mükellefiyet hakkında konulmuş hükümlerin aksine, özel kanunlarda hüküm bulunduğu takdirde özel kanun hükmü uygulanır.')

t('492', 'orta', 'madde', '126', [('126', (0,))],
  f'{K492}, herhangi bir istek olmaksızın re’sen yapılan işlemlere ait harçlar, kanunda aksine hüküm yoksa kimlerden alınır?',
  ['Lehine işlem yapılan kişilerden'],
  ['İşlemi re’sen yapan makamdan', 'Aleyhine işlem yapılan kişilerden', 'İşlemi yapan memurdan', 'İşleme itiraz eden kişilerden', 'Maliye hazinesinden', 'İşlemin yapıldığı yerin mülki amirinden'],
  '492 sayılı Kanun m. 126 uyarınca herhangi bir istek olmaksızın re’sen yapılacak işlemlere ait harçlar, bu kanunda aksine hüküm yoksa lehine işlem yapılan kişilerden alınır.')

t('492', 'zor', 'madde', '128', [('128', (0,))],
  f'{K492}, gerekli harçları tamamen almadan işlem yapan memurların sorumluluğu aşağıdakilerden hangisidir?',
  ['Harcın ödenmesinden mükelleflerle müteselsilen sorumlu olmak'],
  ['Eksik harcın yalnızca yarısından sorumlu olmak', 'Harcın ödenmesinden yalnızca kendi maaşı oranında sorumlu olmak', 'Sadece disiplin cezasıyla sorumlu olmak', 'Harcın ödenmesinden mükelleflerle kefil sıfatıyla sorumlu olmak', 'Harcın ödenmesinden sorumlu olmamak, yalnızca bildirimde bulunmak', 'Harcın iki katından sorumlu olmak'],
  '492 sayılı Kanun m. 128 uyarınca gerekli harçları tamamen almadan işlem yapan memurlar, harcın ödenmesinden mükellefler ile müteselsilen sorumludurlar.')

t('492', 'zor', 'madde', '134', [('134', (0, 1))],
  f'{K492}, harçları tahsile salahiyetli memurların hesaplarını teftiş ve kontrole her hâl ve takdirde yetkili olanlar aşağıdakilerden hangileridir?',
  ['Vergi müfettişleri ve vergi müfettiş yardımcıları', 'Mahallin en büyük mal memuru'],
  ['Hâkim ve savcılar', 'Noterler birliği denetçileri', 'Valiler ve kaymakamlar', 'İcra müdürleri', 'Sayıştay savcıları', 'Adalet müfettişleri'],
  '492 sayılı Kanun m. 134 uyarınca vergi müfettişleri ve vergi müfettiş yardımcıları ile mahallin en büyük mal memurları her hâl ve takdirde harçları tahsile salahiyetli memurların hesaplarını teftiş ve kontrole yetkilidir; mahallin en büyük mal memuru kontrol memurlarına da bu hususta yetki verebilir.')

t('492', 'orta', 'madde', '135', [('135', (0,))],
  f'{K492}, harçlar sayfa üzerine hesap edildiği hâllerde bir sayfa ve bir satır kaç satır ve kaç harf itibar olunur?',
  ['Sayfa 20 satır, satır 50 harf'],
  ['Sayfa 25 satır, satır 50 harf', 'Sayfa 20 satır, satır 40 harf', 'Sayfa 30 satır, satır 60 harf', 'Sayfa 15 satır, satır 45 harf', 'Sayfa 20 satır, satır 60 harf', 'Sayfa 25 satır, satır 40 harf'],
  '492 sayılı Kanun m. 135 uyarınca harçlar sayfa üzerine hesap edildiği hâllerde 20 satır bir sayfa ve 50 harf bir satır itibar olunur; son sayfa 20 satırdan eksik olsa da bir sayfa sayılır.')

t('492', 'orta', 'vaka-yorum', '135', [('135', (0,))],
  'Sayfa üzerine harç hesaplanan bir belgede toplam 45 sayfa ile son sayfada yalnızca 7 satır bulunmaktadır.\n**Buna göre 492 sayılı Harçlar Kanunu’na göre son sayfanın harç hesabındaki durumu aşağıdakilerden hangisidir?**',
  ['Son sayfa da bir sayfa sayılır.'],
  ['Son sayfa yarım sayfa sayılır.', 'Son sayfa hesaba katılmaz.', 'Son sayfa satır oranında hesaplanır.', 'Son sayfa önceki sayfaya eklenir ve ayrıca sayılmaz.', 'Son sayfa için maktu harç alınır.'],
  '492 sayılı Kanun m. 135 uyarınca son sayfa 20 satırdan eksik olsa da bir sayfa sayılır.')

t('492', 'orta', 'madde', '138', [('138', (0,))],
  f'{K492}, kanunda takdir olunacak değer üzerinden harç ödenmesi lazım gelen hâllerde bu değer hangi kanunda yazılı takdir komisyonlarınca tespit olunur?',
  ['Vergi Usul Kanunu'],
  ['Emlak Vergisi Kanunu', 'Gelir Vergisi Kanunu', 'Damga Vergisi Kanunu', 'Kamu İhale Kanunu', 'Tapu Kanunu', 'Kamulaştırma Kanunu'],
  '492 sayılı Kanun m. 138 uyarınca bu kanunda takdir olunacak değer üzerinden harç ödenmesi lazım gelen hâllerde bu değer Vergi Usul Kanununda yazılı takdir komisyonlarınca tespit olunur.')

t('492', 'orta', 'madde', 'Mükerrer 138/2', [('Mükerrer Madde 138', (2,))],
  f'{K492}, tarifelerde yer alan maktu harçlar her takvim yılı başından geçerli olmak üzere nasıl artırılır?',
  ['Önceki yılda uygulanan maktu harçlar, o yıl için tespit ve ilan olunan yeniden değerleme oranında artırılır.'],
  ['Önceki yılda uygulanan maktu harçlar, her yıl Hâkimler ve Savcılar Kurulunca belirlenen oranda artırılır.', 'Önceki yılda uygulanan maktu harçlar, her yıl Resmî Gazetede ilan edilen enflasyon oranında artırılır.', 'Önceki yılda uygulanan maktu harçlar, Türkiye İstatistik Kurumunun açıkladığı üretici fiyat endeksi oranında artırılır.', 'Önceki yılda uygulanan maktu harçlar, her yıl Meclis kararıyla yeniden belirlenir.', 'Önceki yılda uygulanan maktu harçlar, her yıl sabit olarak yüzde yirmi oranında artırılır.', 'Önceki yılda uygulanan maktu harçlar, Merkez Bankası faiz oranı kadar artırılır.'],
  '492 sayılı Kanun mükerrer m. 138/2 uyarınca her takvim yılı başından geçerli olmak üzere önceki yılda uygulanan maktu harçlar (maktu ve nispi harçların asgari ve azami miktarlarını belirleyen hadler dâhil), o yıl için tespit ve ilan olunan yeniden değerleme oranında artırılır.')

t('492', 'zor', 'madde', 'Ek 1/1', [('Ek Madde 1', (1, 2, 3, 4, 5, 6, 7, 8, 9, 10))],
  f'**{K492}, ihracat ve ihracata ilişkin olduğunun tevsiki kaydıyla harçlardan müstesna işlemler arasında aşağıdakilerden hangisi __sayılmamıştır__?**',
  ['İç piyasaya yönelik toptan satış işlemleri', 'İthal edilen malın nihai tüketiciye satışı', 'İç piyasada kullanılmak üzere yapılan mal alımları'],
  ['İhracat karşılığı yapılacak ödemeler', 'İhracattan doğan alacağın ihracatçı tarafından temliki', 'İhracat bağlantıları için düzenlenecek anlaşmalar', 'Transit ticarete konu malın satın alınması ve satılması', 'Tedarik edildikleri şekliyle ihraç edilmek üzere mal alımı', 'Dahilde işleme izni kapsamında iznin geçerli olduğu süre içerisinde yapılan ithalat'],
  '492 sayılı Kanun Ek m. 1/1 ihracat ve ihracata ilişkin olduğunun tevsiki kaydıyla müstesna işlemleri sınırlı olarak sayar. İç piyasaya yönelik satışlar, nihai tüketiciye satış ve iç piyasada kullanılacak mal alımları bu listede yer almaz.')

t('492', 'zor', 'madde', 'Ek 1/3', [('Ek Madde 1', (39, 40))],
  f'{K492}, Vergi, Resim, Harç İstisnası Belgesine bağlanan işlemlerde belge sahibi firmaların belge konusu işe ilişkin mal, malzeme veya hizmet temin ettiği kişi ve kurumlarla yapacağı işlemlere harç istisnası uygulanması için hangi şart aranır?',
  ['Her iki işlem tarafının da o işle ilgili olarak düzenlenmiş belgeye sahip olması'],
  ['Yalnızca belge sahibi firmanın işlemi bildirmesi', 'Karşı tarafın tam mükellef olması', 'Karşı tarafın yurt dışında yerleşik olması', 'İşlem bedelinin yabancı para ile ödenmesi', 'İşlemin noterde düzenlenmesi', 'Karşı tarafın belge numarasını beyan etmesi'],
  '492 sayılı Kanun Ek m. 1/3 uyarınca belge sahibi firmaların belge konusu işe ilişkin mal, malzeme veya hizmet temin ettiği kişi ve kurumlarla yapacağı işlemlere harç istisnası uygulanması için her iki işlem tarafının da o işle ilgili olarak düzenlenmiş belgeye sahip olması şarttır.')

t('492', 'orta', 'madde', 'Ek 1/5', [('Ek Madde 1', (46,))],
  f'{K492}, istisna kapsamında sayılan işlem veya faaliyetlerin kısmen veya tamamen gerçekleştirilmemesi hâlinde gerçekleşmeyen kısma ait alınmayan harç nasıl tahsil edilir?',
  ['213 sayılı Vergi Usul Kanunu hükümlerine göre ceza ve gecikme faizi ile birlikte geri alınır.'],
  ['Hiçbir ceza uygulanmaksızın yalnızca aslı geri alınır.', 'Yalnızca gecikme faizi alınır, harcın aslı tahsil edilmez.', 'Harç, 6183 sayılı Kanuna göre ceza uygulanmadan geri alınır.', 'Alınmayan harcın yarısı geri alınır.', 'Harç, ilgili kuruluşun görevlilerinden maaş kesintisiyle tahsil edilir.', 'Harç, mükelleften beş yıl sonra ceza ile birlikte tahsil edilir.'],
  '492 sayılı Kanun Ek m. 1/5 uyarınca sayılan işlem veya faaliyetlerin kısmen veya tamamen gerçekleştirilmemesi hâlinde gerçekleşmeyen kısma ait alınmayan harç, mükelleflerden 213 sayılı Vergi Usul Kanunu hükümlerine göre ceza ve gecikme faizi ile birlikte geri alınır.')

t('492', 'orta', 'capraz-madde', 'Ek 1/5 ve 488 Ek 2/5', [('492', 'Ek Madde 1', (47,)), ('488', 'Ek Madde 2', (47,))],
  f'{K492} ve {K488}, harç veya damga vergisi istisnası uygulamak suretiyle işlem yapan kuruluşlar, istisnaya konu işlemin mahiyeti ile alınmayan tutarı işlemin yapıldığı tarihi takip eden kaç gün içinde vergi dairesine bildirmeye mecburdur?',
  ['Otuz gün'],
  ['On beş gün', 'Kırk beş gün', 'Altmış gün', 'Yedi gün', 'Doksan gün', 'Bir yıl'],
  'Hem 492 sayılı Kanun Ek m. 1/5 hem 488 sayılı Kanun Ek m. 2/5 uyarınca istisna uygulamak suretiyle işlem yapan kuruluşlar, istisnaya konu işlemin mahiyeti ile alınmayan harç veya vergi tutarını, işlemin yapıldığı tarihi takip eden otuz gün içinde ilgililerin gelir veya kurumlar vergisi bakımından bağlı bulunduğu vergi dairesine bildirmeye mecburdurlar.',
  lbl='492 s. Harçlar Kanunu Ek m. 1/5; 488 s. Damga Vergisi Kanunu Ek m. 2/5')

t('492', 'zor', 'madde', 'Ek 1/5', [('Ek Madde 1', (48,))],
  f'{K492}, istisna kapsamındaki işlem veya faaliyetlerin gerçekleşmediğinin tespit edildiği tarihi takip eden otuz gün içinde bu durumu vergi dairesine bildirmeyen kuruluşların sorumluluğu aşağıdakilerden hangisidir?',
  ['Harç ile ceza ve gecikme faizinin ödenmesinden ilgililerle birlikte müteselsilen sorumlu olmak'],
  ['Yalnızca idari para cezası ödemekle sorumlu olmak', 'Harcın yarısının ödenmesinden sorumlu olmak', 'Yalnızca gecikme faizinden ilgililerle birlikte sorumlu olmak', 'Harcın ödenmesinden ilgililerle birlikte kefil sıfatıyla sorumlu olmak', 'Harç ile cezanın ödenmesinden bildirim yapana kadar sorumlu olmak', 'Hiçbir sorumluluğu bulunmamak'],
  '492 sayılı Kanun Ek m. 1/5 uyarınca işlem veya faaliyetlerin gerçekleşmediğinin tespit edildiği tarihi takip eden otuz gün içinde bu durumu vergi dairesine bildirmeyen kuruluşlar harç ile ceza ve gecikme faizinin ödenmesinden ilgililerle birlikte müteselsilen sorumludurlar.')

t('492', 'orta', 'madde', 'Ek 1/3', [('Ek Madde 1', (39,))],
  f'{K492}, Vergi, Resim, Harç İstisnası Belgesi almak amacıyla proje formu ekinde verilecek taahhütnamelere ilişkin olarak aşağıdakilerden hangisi doğrudur?',
  ['Belge aranmaksızın resen harç istisnası uygulanır.'],
  ['Harç istisnası, belge alındıktan sonra uygulanır.', 'Harç alınır ve belge alındığında iade edilir.', 'Yarı oranında harç istisnası uygulanır.', 'Harç istisnası ancak vergi dairesinin onayıyla uygulanır.', 'Taahhütnameler harca tabi tutulur ve mahsup edilmez.', 'Harç istisnası yalnızca yatırım teşvik belgeli taahhütnamelere uygulanır.'],
  '492 sayılı Kanun Ek m. 1/3 uyarınca Vergi, Resim, Harç İstisnası Belgesi almak amacıyla proje formu ekinde verilecek taahhütnameler ile belirli bentlerde sayılan işlem ve faaliyetlere ilişkin sözleşme safhasından önceki teminatlar ve ihale kararlarına belge aranmaksızın resen harç istisnası uygulanır.')

t('492', 'orta', 'madde', 'Geçici 1', [('Geçici Madde 1', (0, 5, 6, 7, 8, 9))],
  f'{K492}, yeniden bir tahrir yapılıncaya kadar tapu ve kadastro harçlarının hesabında, 1 Mart 1947 ile 11 Mayıs 1953 tarihleri (bu tarihler dâhil) arasında tahrir veya tadil suretiyle gayrisafi iratları takdir edilmiş binaların vergi değeri kaç misli olarak kabul edilir?',
  ['İki misli'],
  ['Aynen', 'Dört misli', 'Altı misli', 'On misli', 'Üç misli', 'Beş misli'],
  '492 sayılı Kanun geçici m. 1 uyarınca bu tarihler arasında tahrir veya tadil suretiyle gayrisafi iratları takdir edilmiş binaların Vergi Usul Kanununa göre bulunacak vergi değerlerinin 2 misli esas alınır; 12 Mayıs 1953’ten sonra takdir edilenlerde vergi değeri aynen, 1 Haziran 1942’den önce takdir edilenlerde 6 misli, 1 Haziran 1942 ile 28 Şubat 1947 arasında takdir edilenlerde 4 misli uygulanır.')

t('492', 'orta', 'madde', 'Geçici 2', [('Geçici Madde 2', (0, 1))],
  f'{K492}, kanunun yürürlüğe girmesinden evvelki zamanlara ait harçlarla ilgili işlemler hangi hükümlere tabidir ve cezalar bakımından hangi hüküm uygulanır?',
  ['Eski hükümlere tabidir; cezalara ait hükümlerden mükellefin lehine olan uygulanır.'],
  ['Yeni hükümlere tabidir; cezalara ait hükümlerden mükellefin aleyhine olan uygulanır.', 'Eski hükümlere tabidir; cezalara ait hükümlerden yeni olan uygulanır.', 'Yeni hükümlere tabidir; cezalar hiç uygulanmaz.', 'Eski hükümlere tabidir; cezalara ait hükümlerden en ağır olan uygulanır.', 'Eski ve yeni hükümler birlikte uygulanır; cezalar yarı oranında uygulanır.', 'Yeni hükümlere tabidir; cezalara ait hükümlerden mükellefin lehine olan uygulanır.'],
  '492 sayılı Kanun geçici m. 2 uyarınca kanunun yürürlüğe girmesinden evvelki zamanlara ait harçlarla ilgili işlemler eski hükümlere tabidir; ancak cezalara ait hükümlerden hangisi mükellefin lehine ise o uygulanır.')

t('492', 'zor', 'madde', 'Geçici 4', [('Geçici Madde 4', (0,))],
  '492 sayılı Harçlar Kanunu’nun yürürlüğe girdiği tarihte, evvelki hükümlere göre bir yıl muteber olmak üzere harçları ödenerek alınmış ruhsatname, satış tezkereleri ve benzeri vesikalar hakkında geçiş hükmü uygulanmıştır.\n**Bu vesikalar, kanunun yürürlüğe girdiği mali yılın sonuna kadar mı yoksa başka bir süre için mi muteberdir?**',
  ['Yürürlüğe girdiği mali yılın sonuna kadar muteberdir.'],
  ['Alındıkları tarihten itibaren bir yıl muteberdir.', 'Yürürlüğe girdiği tarihten itibaren iki yıl muteberdir.', 'Yürürlüğe girdiği mali yılı izleyen yılın sonuna kadar muteberdir.', 'Yürürlüğe girdiği tarihten itibaren altı ay muteberdir.', 'Yeni harç ödenmesi şartıyla süresiz muteberdir.', 'Yürürlüğe girdiği tarihte hükümsüz hâle gelir.'],
  '492 sayılı Kanun geçici m. 4 uyarınca kanunun yürürlük tarihinde evvelki hükümlere göre bir yıl muteber olmak üzere harçları ödenerek alınmış ruhsatname, satış tezkereleri ve benzeri vesikalar ancak kanunun yürürlüğe girdiği mali yılın sonuna kadar muteberdir.')

t('492', 'orta', 'madde', 'Geçici 3', [('Geçici Madde 3', (0,))],
  '492 sayılı Harçlar Kanunu’nun yürürlüğe girdiği tarihe kadar 5887 sayılı kanun gereğince tahakkuk etmiş olup tahsil edilmemiş harç ve cezalardan, bu kanuna göre harç mevzuu dışında kalan işlemler sebebiyle veya harçtan muaf tutulan kişiler adına tahakkuk edenlere ilişkin geçiş hükmü uygulanacaktır.\n**Bu harç ve cezaların durumu aşağıdakilerden hangisidir?**',
  ['Harç ve cezalar terkin olunur.'],
  ['Yarı oranında tahsil edilir.', 'Faizsiz olarak taksitle tahsil edilir.', 'Yeni kanunun tarifelerine göre yeniden hesaplanır.', 'Yalnızca cezaları terkin edilir, harçlar tahsil edilir.', 'İki yıl içinde tahsil edilir.'],
  '492 sayılı Kanun geçici m. 3 uyarınca bu kanuna göre harç mevzuu dışında kalan işlemler sebebiyle veya harçtan muaf tutulan kişiler adına 5887 sayılı kanun gereğince kanunun yürürlüğe girdiği tarihe kadar tahakkuk etmiş olup da tahsil edilmemiş bulunan harç ve cezalar terkin olunur.')

t('492', 'orta', 'madde', 'Geçici 5', [('Geçici Madde 5', (1,))],
  '492 sayılı Harçlar Kanunu’nun geçici hükmüne göre Emlak Vergisi Kanununun geçici 18 inci maddesi uyarınca 1/11/1999 ile 31/12/1999 tarihleri arasında yeniden beyanda bulunan mükelleflerin beyan ettikleri değerler tapu ve kadastro harçları uygulamasında esas alınmaktadır.\n**Bu değerler tapu ve kadastro harçları uygulamasında nasıl kabul edilir?**',
  ['Kayıtlı değer veya emlak vergisi değeri olarak'],
  ['Yalnızca takdir komisyonunca belirlenen rayiç değer olarak', 'Yalnızca ipotek değeri olarak', 'Yalnızca satış bedeli olarak', 'Yalnızca kamulaştırma bedeli olarak', 'Sigorta değeri olarak', 'Harç hesabında dikkate alınmayan değer olarak'],
  '492 sayılı Kanun geçici m. 5 uyarınca Emlak Vergisi Kanununun geçici 18 inci maddesi uyarınca 1/11/1999 ile 31/12/1999 tarihleri arasında yeniden beyanda bulunan mükelleflerin beyan ettikleri değerler tapu ve kadastro harçları uygulamasında kayıtlı değer veya emlak vergisi değeri olarak kabul edilir ve müteakip yıllarda yeniden değerlemeye tabi tutularak harcın hesabında dikkate alınır.')

t('492', 'orta', 'capraz-madde', '140 ve 488 m. 32', [('492', '140', (0,)), ('488', '32', (0,))],
  f'{K492} ve {K488}, her iki kanunun yürürlük hükümlerine göre kanunlar yayımlarını takip eden aybaşından itibaren ne kadar süre sonra yürürlüğe girer?',
  ['Üç ay'],
  ['Bir ay', 'İki ay', 'Altı ay', 'Dokuz ay', 'Yayımı tarihinde', 'Bir yıl'],
  '492 sayılı Kanun m. 140 ve 488 sayılı Kanun m. 32 uyarınca kanun hükümleri yayımını takip eden aybaşından itibaren 3 ay sonra yürürlüğe girer.',
  lbl='492 s. Harçlar Kanunu m. 140; 488 s. Damga Vergisi Kanunu m. 32')

# ---------------- 488: Damga Vergisi ----------------
t('488', 'orta', 'madde', 'Mükerrer 30/1', [('Mükerrer Madde 30', (1,))],
  f'{K488}, kanuna ekli (1) sayılı tabloda yer alan maktu vergiler her takvim yılı başından geçerli olmak üzere nasıl artırılır?',
  ['Önceki yılda uygulanan maktu vergiler, o yıl için tespit ve ilan olunan yeniden değerleme oranında artırılır.'],
  ['Önceki yılda uygulanan maktu vergiler, her yıl Resmî Gazetede ilan edilen enflasyon oranında artırılır.', 'Önceki yılda uygulanan maktu vergiler, her yıl Türkiye İstatistik Kurumunca ilan edilen oranda artırılır.', 'Önceki yılda uygulanan maktu vergiler, her yıl Hâkimler ve Savcılar Kurulunca belirlenen oranda artırılır.', 'Önceki yılda uygulanan maktu vergiler, her yıl sabit olarak yüzde on oranında artırılır.', 'Önceki yılda uygulanan maktu vergiler, Merkez Bankası politika faizi oranında artırılır.', 'Önceki yılda uygulanan maktu vergiler, her beş yılda bir yeniden belirlenir.'],
  '488 sayılı Kanun mükerrer m. 30/1 uyarınca her takvim yılı başından geçerli olmak üzere önceki yılda uygulanan maktu vergiler (maktu ve nispi vergilerin asgari ve azami miktarlarını belirleyen hadler dâhil), o yıl için tespit ve ilan olunan yeniden değerleme oranında artırılır.')

t('488', 'zor', 'madde', 'Mükerrer 30/3', [('Mükerrer Madde 30', (3,))],
  f'{K488}, Cumhurbaşkanı ekli (1) sayılı tabloda yer alan vergileri kâğıt türleri itibarıyla artırma ve indirme yetkisini hangi sınırlar içinde kullanır?',
  ['Maktu vergilerde on katına, nispi vergilerde bir katına kadar artırabilir; maktu vergileri yarısına kadar, nispi vergileri sıfıra kadar indirebilir.'],
  ['Maktu vergilerde bir katına, nispi vergilerde on katına kadar artırabilir; maktu vergileri sıfıra kadar, nispi vergileri yarısına kadar indirebilir.', 'Maktu ve nispi vergilerde on katına kadar artırabilir; her ikisini de sıfıra kadar indirebilir.', 'Maktu vergilerde yirmi katına, nispi vergilerde bir katına kadar artırabilir; maktu vergileri yarısına kadar, nispi vergileri sıfıra kadar indirebilir.', 'Maktu vergilerde on katına, nispi vergilerde yüzde elliye kadar artırabilir; her ikisini de yarısına kadar indirebilir.', 'Maktu vergilerde beş katına, nispi vergilerde iki katına kadar artırabilir; maktu vergileri yarısına kadar, nispi vergileri sıfıra kadar indirebilir.', 'Yalnızca nispi vergileri bir katına kadar artırabilir; maktu vergilere dokunamaz.'],
  '488 sayılı Kanun mükerrer m. 30/3 uyarınca Cumhurbaşkanı ekli (1) sayılı tablodaki maktu vergileri veya yeniden değerleme oranıyla belirlenmiş tutarlarını ve nispi vergileri, kâğıt türleri itibarıyla ayrı ayrı veya birlikte olmak üzere maktu vergilerde on katına, nispi vergilerde bir katına kadar artırmaya, uygulanmakta olan maktu vergileri yarısına kadar, nispi vergileri ise sıfıra kadar indirmeye yetkilidir.')

t('488', 'zor', 'madde', 'Mükerrer 30/2', [('Mükerrer Madde 30', (2,))],
  f'{K488}, Cumhurbaşkanı hangi kâğıtların tâbi olduğu damga vergisi nispet ve maktu tutarlarını ibraz yerleri itibarıyla sıfıra kadar indirmeye yetkilidir?',
  ['Elektronik ortamda gönderilenler ile SPK ve BDDK tarafından düzenlenmesi öngörülen kâğıtlar'],
  ['Mahkemelerde düzenlenen, harca tabi bütün kâğıt türleri', 'Yalnızca noterlerce düzenlenen kâğıtlar ve onaylı sureti', 'Kamu ihale sözleşmeleri ile bunlara ilişkin tüm kâğıtlar', 'Bankalarca düzenlenen kredi sözleşmeleri ve ekleri', 'Vergi dairelerine verilen beyannameler ile ekleri', 'Yabancı memleketlerde düzenlenen bütün kâğıt türleri'],
  '488 sayılı Kanun mükerrer m. 30/2 uyarınca Cumhurbaşkanı, elektronik ortamda gönderilenler ile Sermaye Piyasası Kanunu ve Bankacılık Kanununun uygulanmasıyla ilgili olarak Sermaye Piyasası Kurulu ile Bankacılık Düzenleme ve Denetleme Kurumunca düzenlenmesi öngörülen kâğıtların tâbi olduğu damga vergisi nispet ve maktu tutarlarını ibraz yerleri itibarıyla sıfıra kadar indirmeye yetkilidir.')

t('488', 'orta', 'madde', '31', [('31', (0, 2, 3, 5))],
  f'{K488}, aşağıdakilerden hangileri bu kanunla yürürlükten kaldırılan kanun ve hükümler arasında yer alır?',
  ['Tayyare Resmi hakkındaki 2459 sayılı kanun ile ek ve değişiklikleri', 'Gümrüklerde istimal edilen bazı evraka müdafaa pulu ilsakı hakkındaki 2456 sayılı kanun', 'Tütün ve Tütün İnhisarı Kanununun 112 nci maddesi'],
  ['Veraset ve İntikal Vergisi Kanunu', 'Harçlar Kanununun 1 inci maddesi', 'Emlak Vergisi Kanunu', 'Gelir Vergisi Kanununun 1 inci maddesi', 'Kurumlar Vergisi Kanunu', 'Katma Değer Vergisi Kanununun 1 inci maddesi'],
  '488 sayılı Kanun m. 31 uyarınca 1324 sayılı Damga Resmi Kanunu (belirli istisnalar hariç), gümrüklerde istimal edilen bazı evraka müdafaa pulu ilsakı hakkındaki 2456 sayılı kanun, Tayyare Resmi hakkındaki 2459 sayılı kanun, fevkalade zam kanunlarının ilgili hükümleri ve 3437 sayılı Kanunun 112 nci maddesi gibi hükümler yürürlükten kaldırılmıştır.')

t('488', 'orta', 'madde', 'Ek 1', [('Ek Madde 1', (1,))],
  f'{K488}, aşağıdaki kâğıtlardan hangisi damga vergisinden istisnadır?',
  ['Avrupa İnsan Hakları Mahkemesi kararlarına dayanılarak yapılacak ödemelere ilişkin kâğıtlar'],
  ['Anayasa Mahkemesi kararlarına dayanılarak yapılacak ödemelere ilişkin kâğıtlar', 'Uluslararası Adalet Divanı kararlarına dayanılarak yapılacak ödemelere ilişkin kâğıtlar', 'Danıştay kararlarına dayanılarak yapılacak ödemelere ilişkin kâğıtlar', 'Yargıtay kararlarına dayanılarak yapılacak ödemelere ilişkin kâğıtlar', 'Avrupa Birliği Adalet Divanı kararlarına dayanılarak yapılacak ödemelere ilişkin kâğıtlar', 'Sayıştay kararlarına dayanılarak yapılacak ödemelere ilişkin kâğıtlar'],
  '488 sayılı Kanun Ek m. 1 uyarınca Avrupa İnsan Hakları Mahkemesi kararlarına dayanılarak yapılacak ödemeler ile dostane çözüm bağlamında yapılacak ödemelere ilişkin olarak düzenlenecek kâğıtlar damga vergisinden istisnadır.')

t('488', 'orta', 'vaka-yorum', 'Ek 1', [('Ek Madde 1', (1,))],
  'Bir kişiye, dostane çözüm bağlamında Avrupa İnsan Hakları Mahkemesi önünde varılan anlaşma uyarınca ödeme yapılacak ve bu ödeme için bir ödeme belgesi düzenlenecektir.\n**Buna göre bu belge 488 sayılı Damga Vergisi Kanunu bakımından aşağıdakilerden hangisi gibi değerlendirilir?**',
  ['Damga vergisinden istisna kâğıt'],
  ['Maktu damga vergisine tabi kâğıt', 'Nispi damga vergisine tabi kâğıt', 'Yarı oranında damga vergisine tabi kâğıt', 'Yalnızca noterde onaylanırsa vergiden istisna kâğıt', 'Yalnızca Adalet Bakanlığınca düzenlenirse vergiden istisna kâğıt'],
  '488 sayılı Kanun Ek m. 1 uyarınca Avrupa İnsan Hakları Mahkemesi kararlarına dayanılarak yapılacak ödemeler ile dostane çözüm bağlamında yapılacak ödemelere ilişkin kâğıtlar damga vergisinden istisnadır.')

t('488', 'zor', 'madde', 'Ek 2/1', [('Ek Madde 2', (1, 2, 3, 4, 5, 6, 7, 8, 9, 10))],
  f'**{K488}, ihracat ve ihracata ilişkin olduğunun tevsiki kaydıyla düzenlenen kâğıtlardan damga vergisinden müstesna olanlar arasında aşağıdakilerden hangisi __sayılmamıştır__?**',
  ['İç piyasadaki perakende satışlara ilişkin kâğıtlar', 'Yurt içi kira sözleşmelerine ilişkin kâğıtlar', 'Yurt içi konut satışlarına ilişkin kâğıtlar'],
  ['İhracat karşılığı yapılacak ödemelere ilişkin kâğıtlar', 'İhracattan doğan alacağın ihracatçı tarafından temlikine ilişkin kâğıtlar', 'İhracat bağlantıları için düzenlenecek anlaşmalar', 'Transit ticarete konu malın satın alınması ve satılmasına ilişkin kâğıtlar', 'Tedarik edildikleri şekliyle ihraç edilmek üzere mal alımına ilişkin kâğıtlar', 'Dahilde işleme izni kapsamında yapılan ithalata ilişkin kâğıtlar'],
  '488 sayılı Kanun Ek m. 2/1 ihracat ve ihracata ilişkin olduğunun tevsiki kaydıyla damga vergisinden müstesna kâğıtları sınırlı olarak sayar. İç piyasaya yönelik perakende satış, yurt içi kira ve konut satışı kâğıtları bu listede yer almaz.')

t('488', 'zor', 'madde', 'Ek 2/3', [('Ek Madde 2', (39, 40))],
  f'{K488}, Vergi, Resim, Harç İstisnası Belgesine bağlanan işlemlerde belge sahibi firmaların belge konusu işe ilişkin mal, malzeme veya hizmet temin ettiği kişi ve kurumlarla yapacağı işlemler nedeniyle düzenlenen kâğıtlara damga vergisi istisnası uygulanması için hangi şart aranır?',
  ['Her iki işlem tarafının da o işle ilgili olarak düzenlenmiş belgeye sahip olması'],
  ['Yalnızca belge sahibi firmanın beyanda bulunması', 'Karşı tarafın dar mükellef olması', 'Kâğıdın noterde onaylanmış olması', 'İşlemin bedelinin yurt dışından transfer edilmesi', 'Karşı tarafın belge sahibinin ortağı olması', 'Kâğıdın yabancı dilde düzenlenmiş olması'],
  '488 sayılı Kanun Ek m. 2/3 uyarınca belge sahibi firmaların belge konusu işe ilişkin mal, malzeme veya hizmet temin ettiği kişi ve kurumlarla yapacağı işlemler nedeniyle düzenlenen kâğıtlara damga vergisi istisnası uygulanması için her iki işlem tarafının da o işle ilgili olarak düzenlenmiş belgeye sahip olması şarttır.')

t('488', 'orta', 'madde', 'Ek 2/5', [('Ek Madde 2', (46, 48))],
  f'{K488}, istisna kapsamındaki işlem veya faaliyetlerin kısmen veya tamamen gerçekleştirilmemesi hâlinde gerçekleşmeyen kısma ait alınmayan damga vergisi hangi esasla geri alınır?',
  ['213 sayılı Vergi Usul Kanunu hükümlerine göre ceza ve gecikme faizi ile birlikte'],
  ['Hiçbir ceza veya faiz uygulanmaksızın yalnızca aslı olarak', 'Yalnızca gecikme faizi olarak, verginin aslı tahsil edilmez', '6183 sayılı Kanuna göre ceza uygulanmaksızın', 'Alınmayan verginin yarısı oranında', 'İlgili kuruluşun görevlilerinden maaş kesintisiyle', 'Beş yıl sonra ceza ile birlikte'],
  '488 sayılı Kanun Ek m. 2/5 uyarınca sayılan işlem veya faaliyetlerin kısmen veya tamamen gerçekleştirilmemesi hâlinde gerçekleşmeyen kısma ait alınmayan damga vergisi, mükelleflerden 213 sayılı Vergi Usul Kanunu hükümlerine göre ceza ve gecikme faizi ile birlikte geri alınır.')

t('488', 'orta', 'madde', 'Geçici 1', [('Geçici Madde 1', (0,))],
  '488 sayılı Damga Vergisi Kanunu’nun yürürlüğe girdiği tarihten evvel mükellefiyet konusuna giren kâğıtlar hakkında geçiş hükmü uygulanmaktadır.\n**Bu kâğıtlar hakkında aşağıdakilerden hangisi uygulanır?**',
  ['Eski hükümler uygulanır.'],
  ['Yeni kanunun hükümleri', 'Yeni kanunun tarifeleri, eski kanunun cezaları', 'Eski kanunun tarifeleri, yeni kanunun cezaları', 'Mükellefin seçtiği kanunun hükümleri', 'Yalnızca damga vergisinden muafiyet hükümleri'],
  '488 sayılı Kanun geçici m. 1 uyarınca bu kanunun yürürlüğe girdiği tarihten evvel mükellefiyet konusuna giren kâğıtlar hakkında eski hükümler uygulanır.')

t('488', 'zor', 'madde', 'Geçici 2', [('Geçici Madde 2', (0,))],
  '488 sayılı Damga Vergisi Kanunu’nun geçiş hükümlerine göre basılı damga konulması suretiyle resmi peşin alınan kâğıtlar bakımından yeni hükümlere göre noksan alınmış vergiler ve tarife değişikliği dolayısıyla fazla alınmış resimler söz konusu olabilmektedir.\n**Bu durumda tarife değişikliği dolayısıyla fazla alınmış bulunan resimler için aşağıdakilerden hangisi uygulanır?**',
  ['İade edilir.'],
  ['Mükellefe tamamlattırılır.', 'Devlete irat kaydedilir.', 'Gelecek yıl vergisine mahsup edilmez.', 'Yarısı iade edilir.', 'Hâkim kararıyla iade edilir.'],
  '488 sayılı Kanun geçici m. 2 uyarınca basılı damga konulması suretiyle resmi peşin alınan kâğıtların yeni hükümlere göre noksan alınmış vergileri mükellefe tamamlattırılır; vergi mevzuu dışında kalanlardan henüz kullanılmamış olanlarla tarife değişikliği dolayısıyla fazla alınmış bulunan resimler iade edilir.')

t('488', 'orta', 'madde', 'Geçici 5', [('Geçici Madde 5', (1,))],
  '488 sayılı Damga Vergisi Kanunu’na göre Toplu Konut İdaresi Başkanlığınca sosyal konut ve konut ile birlikte ihaleye çıkılan yapım işlerine ilişkin ihalelerde alınan ihale kararları ve işi yüklenenlerle düzenlenen sözleşmeler damga vergisinden istisnadır.\n**Bu istisna süresini üç yıla kadar uzatmaya kim yetkilidir?**',
  ['Cumhurbaşkanı'],
  ['Toplu Konut İdaresi Başkanı', 'Hazine ve Maliye Bakanı', 'Gelir İdaresi Başkanı', 'Kamu İhale Kurulu', 'Türkiye Büyük Millet Meclisi Genel Kurulu', 'Çevre, Şehircilik ve İklim Değişikliği Bakanı'],
  '488 sayılı Kanun geçici m. 5 uyarınca belirtilen yapım işlerine ilişkin ihalelerde alınan ihale kararları ve sözleşmeler damga vergisinden istisnadır; bu süreyi üç yıla kadar uzatmaya Cumhurbaşkanı yetkilidir.')
# ---------------- 4734 Kamu İhale Kanunu ----------------
t('4734', 'orta', 'capraz-madde', '31', [('31', (0,))],
  f'{K4734}, ön yeterliğe katılabilme şartı olarak istenilen bütün belgeler hangi maddedeki esas ve usullere uygun olarak idareye sunulur?',
  ['30 uncu maddenin birinci ve üçüncü fıkralarındaki esas ve usullere'],
  ['29 uncu maddenin birinci ve ikinci fıkralarındaki esas ve usullere', '32 nci maddenin birinci ve üçüncü fıkralarındaki esas ve usullere', '30 uncu maddenin ikinci ve dördüncü fıkralarındaki esas ve usullere', '35 inci maddenin birinci ve ikinci fıkralarındaki esas ve usullere', '17 nci maddenin birinci ve üçüncü fıkralarındaki esas ve usullere', '13 üncü maddenin birinci ve ikinci fıkralarındaki esas ve usullere'],
  '4734 sayılı Kanun m. 31 uyarınca ön yeterliğe katılabilme şartı olarak istenilen bütün belgeler 30 uncu maddenin birinci ve üçüncü fıkralarında belirtilen esas ve usullere uygun olarak idareye sunulur.')

t('4734', 'orta', 'madde', '57', [('57', (0,))],
  f'{K4734}, şikâyetler ile ilgili Kamu İhale Kurumu tarafından verilen nihai kararlara karşı dava açılmasına ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Nihai kararlar Türkiye Cumhuriyeti mahkemelerinde dava konusu edilebilir ve bu davalar öncelikle görülür.'],
  ['Nihai kararlar yalnızca Danıştayda dava konusu edilebilir ve bu davalar sıradan işlerle birlikte görülür.', 'Nihai kararlara karşı yargı yolu kapalıdır, yalnızca Kuruma yeniden başvurulabilir.', 'Nihai kararlar yalnızca idare mahkemelerinde dava konusu edilebilir ve bu davalar ivedilikle görülür.', 'Nihai kararlar ancak Sayıştaya itiraz edilerek dava konusu edilebilir.', 'Nihai kararlara karşı dava açılması için önce Maliye Bakanlığına başvurulması zorunludur.', 'Nihai kararlar yalnızca ihaleye katılan isteklilerce dava konusu edilebilir ve bu davalar sonuçlanıncaya kadar ihale durdurulur.'],
  '4734 sayılı Kanun m. 57 uyarınca şikâyetler ile ilgili Kurum tarafından verilen nihai kararlar Türkiye Cumhuriyeti mahkemelerinde dava konusu edilebilir ve bu davalar öncelikle görülür.')

t('4734', 'orta', 'madde', 'Ek 1/1', [('Ek Madde 1', (1,))],
  f'{K4734}, alım, ihale ve sözleşme süreçlerine ilişkin işlem, onay, bildirim ve tebligatlar ile şikâyet ve itirazen şikâyet başvuruları kısmen veya tamamen hangi platform üzerinden gerçekleştirilebilir?',
  ['Kurum tarafından kurulan ve işletilen Elektronik Kamu Alımları Platformu'],
  ['Hazine ve Maliye Bakanlığı tarafından işletilen Merkezî Harcama Sistemi', 'Sayıştay tarafından kurulan Denetim Bilgi Sistemi', 'Devlet Malzeme Ofisi tarafından işletilen Satın Alma Portalı', 'Resmî Gazete Müdürlüğü tarafından işletilen İlan Sistemi', 'Her idare tarafından ayrı ayrı kurulan ihale portalları', 'Türkiye Odalar ve Borsalar Birliği tarafından işletilen Ticaret Sistemi'],
  '4734 sayılı Kanun Ek m. 1/1 uyarınca yaklaşık maliyetin ve dokümanların hazırlanması, ilanların yayımlanması, tekliflerin sunulması ve değerlendirilmesi gibi her türlü işlem, onay, bildirim ve tebligatlar ile şikayet ve itirazen şikayet başvuruları kısmen veya tamamen Kurum tarafından kurulan ve işletilen Elektronik Kamu Alımları Platformu (EKAP) üzerinden gerçekleştirilebilir.')

t('4734', 'orta', 'madde', 'Ek 1/2 ve 3', [('Ek Madde 1', (2, 3))],
  f'{K4734}, 13 üncü madde uyarınca yapılacak bütün ilanlar ayrıca hangi platformda da yayımlanır ve EKAP üzerinden yapılması zorunlu işlemleri belirlemeye kim yetkilidir?',
  ['Elektronik Kamu Alımları Platformunda; Kurum'],
  ['Elektronik Kamu Alımları Platformunda; Cumhurbaşkanı', 'Resmî Gazete internet sayfasında; Kurum', 'Elektronik Kamu Alımları Platformunda; ilgili idare', 'Kamu İhale Bülteninde; Maliye Bakanlığı', 'Elektronik Kamu Alımları Platformunda; Sayıştay', 'Basın İlan Kurumu internet sayfasında; Kurum'],
  '4734 sayılı Kanun Ek m. 1/2 uyarınca Kurum, EKAP üzerinden yapılması zorunlu işlemleri belirlemeye yetkilidir; Ek m. 1/3 uyarınca 13 üncü madde uyarınca yapılacak bütün ilanlar aynı zamanda Elektronik Kamu Alımları Platformunda da yayımlanır.')

t('4734', 'zor', 'madde', 'Ek 1/4', [('Ek Madde 1', (4,))],
  f'{K4734}, aday veya isteklilerin yeterliğinin tespitine ilişkin olarak Elektronik Kamu Alımları Platformu üzerinden kurulabilen sistemlerin kurulması, kurdurulması, denetlenmesi ve yetkilendirilen kuruluşların yetkilerinin iptal edilmesi hususlarında yetkili makam hangisidir?',
  ['Kamu İhale Kurumu'],
  ['İhaleyi yapan idare', 'Sayıştay', 'Hazine ve Maliye Bakanlığı', 'Devlet Malzeme Ofisi', 'Cumhurbaşkanlığı İletişim Başkanlığı', 'Türkiye Odalar ve Borsalar Birliği'],
  '4734 sayılı Kanun Ek m. 1/4 uyarınca aday veya isteklilerin yeterliğinin tespitine ilişkin olarak EKAP üzerinden sistemler kurulabilir; bu sistemlerin kurulması, kurdurulması, denetlenmesi, yetkilendirilen kuruluşların yetkilerinin iptal edilmesi veya tedbir niteliğinde kararlar alınması hususlarında Kurum yetkilidir.')

t('4734', 'orta', 'madde', 'Ek 2/3', [('Ek Madde 2', (3,))],
  f'{K4734}, çerçeve anlaşmalar en fazla ne kadar süreyle imzalanabilir?',
  ['Kırk sekiz ayı geçmemek üzere'],
  ['Oniki ayı geçmemek üzere', 'Yirmi dört ayı geçmemek üzere', 'Otuz altı ayı geçmemek üzere', 'Altmış ayı geçmemek üzere', 'Yetmiş iki ayı geçmemek üzere', 'Kırk beş ayı geçmemek üzere'],
  '4734 sayılı Kanun Ek m. 2/3 uyarınca süresi kırksekiz ayı geçmemek üzere çerçeve anlaşma imzalanır ve sonuçlar Kamu İhale Bülteninde ilan edilir.')

t('4734', 'zor', 'madde', 'Ek 2/4', [('Ek Madde 2', (4,))],
  f'{K4734}, birden fazla istekli ile yapılacak çerçeve anlaşmalarda anlaşmaya taraf olacak istekli sayısı en az kaç olarak ihale dokümanında belirtilir ve taraf sayısı kaçın altına inerse mevcut çerçeve anlaşmanın sona erdiği taraflara bildirilir?',
  ['Üçten az olmamak üzere; üçün altına inmesi hâlinde'],
  ['İkiden az olmamak üzere; ikinin altına inmesi hâlinde', 'Beşten az olmamak üzere; beşin altına inmesi hâlinde', 'Dörtten az olmamak üzere; üçün altına inmesi hâlinde', 'Üçten az olmamak üzere; ikinin altına inmesi hâlinde', 'Yediden az olmamak üzere; yedinin altına inmesi hâlinde', 'Onbirden az olmamak üzere; beşin altına inmesi hâlinde'],
  '4734 sayılı Kanun Ek m. 2/4 uyarınca birden fazla istekli ile yapılacak çerçeve anlaşmalarda çerçeve anlaşmaya taraf olacak istekli sayısı üçten az olmamak üzere ihale dokümanında belirtilir; çerçeve anlaşmaya taraf olan istekli sayısının üçün altına inmesi hâlinde mevcut çerçeve anlaşmanın sona erdiği taraflara bildirilir.')

t('4734', 'orta', 'madde', 'Ek 2/7', [('Ek Madde 2', (7,))],
  f'{K4734}, çerçeve anlaşmaya taraf istekliler yeterliklerinin devam ettiğini ne sıklıkla belgelendirir?',
  ['Oniki ayda bir'],
  ['Üç ayda bir', 'Altı ayda bir', 'Yirmi dört ayda bir', 'Her teklif sunumunda', 'Otuz altı ayda bir', 'Kırk sekiz ayda bir'],
  '4734 sayılı Kanun Ek m. 2/7 uyarınca çerçeve anlaşmaya taraf istekliler yeterliklerinin devam ettiğini oniki ayda bir belgelendirir.')

t('4734', 'zor', 'madde', 'Ek 2/7 ve 8', [('Ek Madde 2', (7, 8))],
  f'{K4734}, aşağıdaki hâllerden hangisinde çerçeve anlaşma feshedilir?',
  ['Teklif vermeye davet edildiği hâlde iki kez geçerli teklif vermeyen istekliyle yapılan çerçeve anlaşma', 'Yeterliği devam etmeyen istekliyle yapılan çerçeve anlaşma', 'Münferit sözleşmeye davet edildiği hâlde ihale dokümanında belirtilen süre içinde sözleşme imzalamayan istekliyle yapılan çerçeve anlaşma'],
  ['Teklif vermeye davet edildiği hâlde bir kez geçerli teklif vermeyen istekliyle yapılan çerçeve anlaşma', 'İdarenin alım yapmaması durumunda çerçeve anlaşma', 'İstekli sayısının dörde inmesi durumunda çerçeve anlaşma', 'Çerçeve anlaşmanın süresinin iki yılı aşması durumunda çerçeve anlaşma', 'Sözleşme imzalayan isteklinin ilk teklifini aşan yeni teklif vermesi durumunda çerçeve anlaşma', 'Yeni bir istekli çerçeve anlaşmaya katılmak istediğinde çerçeve anlaşma'],
  '4734 sayılı Kanun Ek m. 2/7 uyarınca yeterliği devam etmeyenler ile teklif vermeye davet edildiği hâlde iki kez geçerli teklif vermeyen isteklilerin çerçeve anlaşmaları feshedilir; Ek m. 2/8 uyarınca münferit sözleşmeye davet edildiği hâlde süre içinde sözleşme imzalamayan istekliyle yapılan çerçeve anlaşma feshedilir ve 58 inci madde hükümleri uygulanır.')

t('4734', 'orta', 'vaka-yorum', 'Ek 2/10', [('Ek Madde 2', (10,))],
  'Bir idare, ihtiyaçları için bir istekliyle çerçeve anlaşma imzalamış, ancak ihtiyacını bu anlaşma yerine kanundaki diğer usullerle temin etmeyi düşünmektedir.\n**Buna göre 4734 sayılı Kamu İhale Kanunu bakımından aşağıdakilerden hangisi doğrudur?**',
  ['İdare, ihtiyacını diğer usulleri kullanarak da temin edebilir; çerçeve anlaşma alım yapma yükümlülüğü getirmez.'],
  ['İdare, çerçeve anlaşma kapsamındaki bütün ihtiyaçlarını anlaşmayla karşılamak zorundadır.', 'İdare, anlaşma bedelinin yarısı kadar alım yapmak zorundadır.', 'İdare, diğer usulleri ancak Kurumun izniyle kullanabilir.', 'İdare, diğer usullere başvurursa çerçeve anlaşma kendiliğinden feshedilir.', 'İdare, alım yapmazsa isteklilere tazminat ödemek zorundadır.', 'İdare, diğer usulleri yalnızca olağanüstü hâllerde kullanabilir.'],
  '4734 sayılı Kanun Ek m. 2/10 uyarınca çerçeve anlaşma yapılmış olması idareye alım yapma yükümlülüğü getirmez; idare, çerçeve anlaşma kapsamındaki ihtiyaçlarını kanunda yer alan diğer usulleri kullanmak suretiyle de temin edebilir.')

t('4734', 'orta', 'madde', 'Ek 2/1 ve 2', [('Ek Madde 2', (1, 2))],
  f'{K4734}, çerçeve anlaşma yapılabilmesi için hangi ihale usullerinden birinin uygulanması gerekir?',
  ['Açık ihale veya belli istekliler arasında ihale usulü'],
  ['Pazarlık usulü veya doğrudan temin', 'Yalnızca doğrudan temin', 'Yalnızca açık ihale usulü', 'Belli istekliler arasında ihale veya pazarlık usulü', 'Yalnızca pazarlık usulü', 'Doğrudan temin veya belli istekliler arasında ihale usulü'],
  '4734 sayılı Kanun Ek m. 2/1 uyarınca idareler ihtiyaç duydukları alımlara ilişkin olarak açık ihale veya belli istekliler arasında ihale usulünü uygulamak kaydıyla çerçeve anlaşmalar yapabilir; Ek m. 2/2 uyarınca bu alımlar 13 üncü maddeye göre ilan edilir.')

t('4734', 'orta', 'madde', 'Ek 3', [('Ek Madde 3', (1,))],
  f'{K4734}, bedeli yabancı para cinsinden sabit fiyatlarla sözleşmeye bağlanan yapım ve yapımla ilgili hizmet işlerinde fiyat farkı esaslarını belirlemeye ve sözleşmelerin tadil veya tasfiye edilmesine imkân veren kararlar çıkarmaya kim yetkilidir?',
  ['Cumhurbaşkanı'],
  ['Kamu İhale Kurulu', 'Hazine ve Maliye Bakanı', 'Sayıştay Başkanı', 'Türkiye Büyük Millet Meclisi', 'İhaleyi yapan idarenin en üst yöneticisi', 'Devlet Malzeme Ofisi Genel Müdürü'],
  '4734 sayılı Kanun Ek m. 3 uyarınca belirtilen işlere uygulanmak üzere fiyat farkı esasları belirlemeye, sözleşmelerin tadil veya tasfiye edilmesine imkân veren kararlar çıkarmaya Cumhurbaşkanı yetkilidir.')

t('4734', 'orta', 'madde', 'Ek 4/1', [('Ek Madde 4', (1,))],
  f'{K4734}, dinamik alım sistemi hangi alımlarda kullanılabilir ve sistemin kurulmasında hangi ihale usulü uygulanır?',
  ['Piyasada mamul olarak bulunan malların elektronik ortamda alımında; açık ihale usulü'],
  ['Her türlü yapım işlerinin alımında; açık ihale usulü', 'Piyasada mamul olarak bulunan malların alımında; pazarlık usulü', 'Danışmanlık hizmetlerinin elektronik ortamda alımında; açık ihale usulü', 'Piyasada mamul olarak bulunan malların alımında; belli istekliler arasında ihale usulü', 'Yalnızca ilaç ve tıbbi malzeme alımında; doğrudan temin', 'Piyasada mamul olarak bulunan malların elektronik ortamda alımında; doğrudan temin'],
  '4734 sayılı Kanun Ek m. 4/1 uyarınca dinamik alım sistemi piyasada mamul olarak bulunan malların elektronik ortamda alımında kullanılabilir; sistemin kurulmasında açık ihale usulü uygulanır.')

t('4734', 'zor', 'madde', 'Ek 4/4 ve 5', [('Ek Madde 4', (4, 5))],
  f'{K4734}, dinamik alım sisteminde ön tekliflerin değerlendirilmesi, verildikleri tarihten itibaren en geç kaç gün içinde tamamlanır ve sisteme kabul veya ret kararı isteklilere en geç kaç gün içinde bildirilir?',
  ['Onbeş gün; karar alındıktan sonra en geç üç gün'],
  ['Yedi gün; karar alındıktan sonra en geç üç gün', 'Onbeş gün; karar alındıktan sonra en geç yedi gün', 'Otuz gün; karar alındıktan sonra en geç üç gün', 'Onbeş gün; karar alındıktan sonra en geç onbeş gün', 'On gün; karar alındıktan sonra en geç iki gün', 'Kırk beş gün; karar alındıktan sonra en geç beş gün'],
  '4734 sayılı Kanun Ek m. 4/4 uyarınca ön tekliflerin değerlendirilmesi verildikleri tarihten itibaren onbeş gün içinde tamamlanır; Ek m. 4/5 uyarınca ön tekliflerin sisteme kabul veya reddedildikleri hususu isteklilere karar alındıktan sonra en geç üç gün içinde bildirilir.')

t('4734', 'zor', 'madde', 'Ek 4/6 ve 8', [('Ek Madde 4', (6, 8))],
  f'{K4734}, dinamik alım sisteminde yapılacak alımlar, teklif vermeye davetten en az kaç gün önce basitleştirilmiş ilan yoluyla duyurulur ve sistemin süresi en fazla kaç ay olabilir?',
  ['Onbeş gün; kırk sekiz ay'],
  ['Yedi gün; kırk sekiz ay', 'Onbeş gün; yirmi dört ay', 'Otuz gün; kırk sekiz ay', 'Onbeş gün; altmış ay', 'Yedi gün; yirmi dört ay', 'Otuz gün; otuz altı ay'],
  '4734 sayılı Kanun Ek m. 4/6 uyarınca yapılacak alımlar teklif vermeye davetten en az onbeş gün önce basitleştirilmiş ilan yoluyla duyurulur; Ek m. 4/8 uyarınca dinamik alım sisteminin süresi kırk sekiz aydan fazla olamaz.')

t('4734', 'orta', 'madde', 'Ek 4/9', [('Ek Madde 4', (9,))],
  f'{K4734}, dinamik alım sisteminde yapılacak ihalelerde hangi platform kullanılır ve sisteme kabul edilmeye ilişkin ücret konusunda aşağıdakilerden hangisi doğrudur?',
  ['Elektronik Kamu Alımları Platformu kullanılır; herhangi bir ücret talep edilmez.'],
  ['Elektronik Kamu Alımları Platformu kullanılır; yıllık sabit ücret talep edilir.', 'İdarenin kendi sistemi kullanılır; herhangi bir ücret talep edilmez.', 'Elektronik Kamu Alımları Platformu kullanılır; teklif bedelinin yüzde biri ücret olarak alınır.', 'İdarenin kendi sistemi kullanılır; kayıt ücreti talep edilir.', 'Elektronik Kamu Alımları Platformu kullanılır; yalnızca yabancı isteklilerden ücret talep edilir.', 'Resmî Gazete sistemi kullanılır; ilan ücreti istekliden alınır.'],
  '4734 sayılı Kanun Ek m. 4/9 uyarınca dinamik alım sisteminde yapılacak ihalelerde Elektronik Kamu Alımları Platformu kullanılır; sisteme kabul edilmeye ve sistemin yürütülmesine ilişkin olarak herhangi bir ücret talep edilmez.')

t('4734', 'orta', 'madde', 'Ek 5/1', [('Ek Madde 5', (1,))],
  f'{K4734}, hangi ihale usulüyle yapılan danışmanlık hizmet alımı ihalelerinde elektronik eksiltme uygulanmaz?',
  ['48 inci madde uyarınca yapılan danışmanlık hizmet alımı ihalelerinde'],
  ['Açık ihale usulüyle yapılan mal alımı ihalelerinde', 'Belli istekliler arasında ihale usulüyle yapılan yapım işlerinde', '21 inci maddenin (a) bendi uyarınca yapılan pazarlık usulü ihalelerde', 'Dinamik alım sistemi kapsamında yapılan ihalelerde', 'Çerçeve anlaşma kapsamında yapılan ihalelerde', '21 inci maddenin (d) bendi uyarınca yapılan pazarlık usulü ihalelerde'],
  '4734 sayılı Kanun Ek m. 5/1 uyarınca elektronik eksiltme açık ihale, belli istekliler arasında ihale ve 21 inci maddenin (a), (d) ve (e) bentleri uyarınca yapılan pazarlık usulü ihalede; dinamik alım sistemi ve çerçeve anlaşma kapsamında yapılan ihalelerde de uygulanabilir, ancak 48 inci madde uyarınca yapılan danışmanlık hizmet alımı ihalelerinde uygulanmaz.')

t('4734', 'orta', 'madde', 'Ek 5/2', [('Ek Madde 5', (2,))],
  f'{K4734}, elektronik eksiltme ancak hangi hâllerde kullanılabilir?',
  ['İhale konusu alımın bütün teknik özelliklerinin net olarak belirlendiği hâllerde'],
  ['İhale konusu alımın teknik özelliklerinin henüz belirlenmediği hâllerde', 'İhale konusu alımın yaklaşık maliyetinin belirlenemediği hâllerde', 'Yalnızca ihtiyacın acil olduğu hâllerde', 'Yalnızca yabancı isteklilerin katıldığı hâllerde', 'Yalnızca tek bir isteklinin teklif verdiği hâllerde', 'Yalnızca fiyat dışı unsurların bulunmadığı hâllerde'],
  '4734 sayılı Kanun Ek m. 5/2 uyarınca elektronik eksiltme ancak ihale konusu alımın bütün teknik özelliklerinin net olarak belirlendiği hâllerde kullanılabilir.')

t('4734', 'zor', 'madde', 'Ek 5/4', [('Ek Madde 5', (4,))],
  f'{K4734}, elektronik eksiltme için davetin gönderildiği tarihten itibaren eksiltmeye en erken ne zaman başlanabilir?',
  ['İki iş günü geçtikten sonra'],
  ['Aynı gün', 'Bir iş günü geçtikten sonra', 'Üç iş günü geçtikten sonra', 'Beş iş günü geçtikten sonra', 'Yedi takvim günü geçtikten sonra', 'On beş gün geçtikten sonra'],
  '4734 sayılı Kanun Ek m. 5/4 uyarınca davetin gönderildiği tarihten iki iş günü geçmeden eksiltmeye başlanamaz.')

t('4734', 'zor', 'madde', 'Ek 5/6', [('Ek Madde 5', (6,))],
  f'{K4734}, elektronik eksiltme süresince isteklilere ilişkin aşağıdakilerden hangisi yapılamaz?',
  ['İsteklilerin kimliklerinin açıklanması'],
  ['İsteklilerin o andaki sıralamalarını öğrenebilmeleri için gerekli bilgilerin iletilmesi', 'Dokümanda belirtilmesi kaydıyla diğer isteklilerin teklifleri hakkında bilgi verilmesi', 'Dokümanda belirtilmesi kaydıyla eksiltmenin herhangi bir aşamasındaki istekli sayısının duyurulması', 'Sıralama bilgisinin isteklilere anında ulaştırılması', 'Eksiltmenin her aşamasında yeni tekliflerin alınması', 'Eksiltmenin zaman çizelgesine göre yürütülmesi'],
  '4734 sayılı Kanun Ek m. 5/6 uyarınca elektronik eksiltmenin her aşamasında sıralama bilgisi anında isteklilere ulaştırılır ve ihale dokümanında belirtilmesi kaydıyla diğer isteklilerin teklifleri hakkında bilgiler ve istekli sayısı duyurulabilir; ancak elektronik eksiltme süresince isteklilerin kimlikleri açıklanamaz.')

t('4734', 'zor', 'madde', 'Ek 5/7', [('Ek Madde 5', (7, 8, 9, 10))],
  f'{K4734}, aşağıdakilerden hangisi elektronik eksiltmenin sona erdirileceği durumlardan biridir?',
  ['Davette eksiltmenin tamamlanacağı belirtilen tarih ve saatin dolması', 'Davette bildirilen bekleme süresi içinde asgari fark aralığını sağlayan tekliflerin alınamaması', 'Davette bildirilen tur sayısının tamamlanması'],
  ['İsteklilerden birinin eksiltmeden çekildiğini bildirmesi', 'İdarenin yaklaşık maliyeti aşan bir teklif alması', 'Eksiltmeye katılan istekli sayısının üçün altına inmesi', 'İdarenin eksiltme sırasında ihale dokümanında değişiklik yapması', 'İsteklilerden birinin kimliğinin açıklanması', 'En düşük teklifin yaklaşık maliyetin yarısına inmesi'],
  '4734 sayılı Kanun Ek m. 5/7 uyarınca elektronik eksiltme; davette belirtilen tarih ve saatin dolması, bekleme süresi içinde asgari fark aralığını sağlayan tekliflerin alınamaması veya davette bildirilen tur sayısının tamamlanması durumlarından biri veya birkaçının gerçekleşmesi hâlinde sona erdirilir.')

t('4734', 'kolay', 'madde', 'Ek 6', [('Ek Madde 6', (1,))],
  f'{K4734}, kanun kapsamındaki idarelerin finansal kiralama suretiyle yapacakları mal alımlarında uygulanacak esas ve usulleri kim belirler?',
  ['Kamu İhale Kurumu'],
  ['İhaleyi yapan idare', 'Cumhurbaşkanı', 'Sayıştay', 'Devlet Malzeme Ofisi', 'Hazine ve Maliye Bakanlığı', 'İlgili idarenin en üst yöneticisi'],
  '4734 sayılı Kanun Ek m. 6 uyarınca kanun kapsamındaki idarelerin finansal kiralama suretiyle yapacakları mal alımlarında uygulanacak esas ve usuller Kurum tarafından belirlenir.')

t('4734', 'orta', 'madde', 'Ek 7/1 ve 2', [('Ek Madde 7', (1, 2))],
  f'{K4734}, birden fazla idarenin ortak ihtiyaçları için tek bir ihale yapılması hâlinde idareler, hangi işlemler hariç olmak üzere diğer ihale işlemlerini bir idareye yaptırabilir?',
  ['Kesin teminatın alınması ve sözleşmenin imzalanması'],
  ['İlanın yayımlanması ve ihale dokümanının hazırlanması', 'Tekliflerin değerlendirilmesi ve ihale kararının alınması', 'Yaklaşık maliyetin hesaplanması ve onay belgesinin düzenlenmesi', 'İhale komisyonunun oluşturulması ve ihalenin yapılması', 'Şikâyet başvurularının incelenmesi', 'Geçici teminatların alınması ve iadesi'],
  '4734 sayılı Kanun Ek m. 7/2 uyarınca idareler, düzenlenecek bir protokol ile kendi aralarından bir idareyi, kesin teminatın alınması ve sözleşmenin imzalanması hariç olmak üzere diğer ihale işlemlerini bu idareler adına gerçekleştirmek üzere görevlendirir.')

t('4734', 'orta', 'madde', 'Ek 7/3', [('Ek Madde 7', (3,))],
  f'{K4734}, birden fazla idarenin ortak ihtiyaçları için yapılan tek ihalede sözleşme nasıl imzalanır?',
  ['Protokole taraf her idare ile ihalenin üzerine bırakıldığı istekli arasında ayrı ayrı sözleşme imzalanır.'],
  ['Görevlendirilen idare ile istekli arasında tek sözleşme imzalanır.', 'Kurum ile istekli arasında tek sözleşme imzalanır.', 'Protokole taraf idareler birlikte imzalayacağı tek sözleşmeyi yapar.', 'Sözleşme yalnızca en yüksek payı alan idare ile yapılır.', 'Sözleşme imzalanmaz, yalnızca ihale kararı yeterlidir.', 'Taraf idarelerin bağlı olduğu bakanlıklar adına tek sözleşme imzalanır.'],
  '4734 sayılı Kanun Ek m. 7/3 uyarınca protokole taraf olan her bir idare ile ihalenin üzerine bırakılmasına karar verilen istekli veya istekliler arasında ayrı ayrı sözleşme imzalanır.')

t('4734', 'zor', 'madde', 'Ek 7/4', [('Ek Madde 7', (4,))],
  f'{K4734}, ortak ihtiyaçlar için yapılan ihalede aşağıdakilerden hangisi görevlendirilen idarenin yapacağı ihaleye de katılamaz?',
  ['Protokole taraf diğer idarelerin ihalelerinde 10 uncu ve 11 inci maddelere göre ihale dışı bırakılacak olanlar'],
  ['Protokole taraf diğer idarelerin ihalelerinde yalnızca teklifi geçersiz sayılanlar', 'Görevlendirilen idarenin ihalelerine daha önce katılmış olanlar', 'Protokole taraf idarelerle daha önce sözleşme yapmış olanlar', 'Yalnızca yabancı uyruklu istekliler', 'Yalnızca sözleşmesi feshedilmiş olan istekliler', 'Protokole taraf idarelerin ihalelerinde ikinci sırada kalan istekliler'],
  '4734 sayılı Kanun Ek m. 7/4 uyarınca protokole taraf diğer idarelerin ihalelerinde 10 uncu ve 11 inci maddelere göre ihale dışı bırakılacak ve ihaleye katılamayacak olanlar ile 58 inci maddenin üçüncü fıkrası gereğince ihaleye iştirak ettirilmeyecek olanlar, görevlendirilen idarenin yapacağı ihaleye de katılamaz.')

t('4734', 'zor', 'madde', 'Ek 8/3', [('Ek Madde 8', (3,))],
  f'{K4734}, personel çalıştırılmasına dayalı hizmet alımı ihaleleri çerçevesinde çalıştırılan personelin sözleşme konusu işler dışında çalıştırılması nedeniyle idare aleyhine zarar ortaya çıkması hâlinde, zarara neden olduğu tespit edilenlere ayrıca uygulanacak idari para cezası aşağıdakilerden hangisidir?',
  ['Yapılan bir aylık net ödemelerin beş katı tutarında idari para cezası'],
  ['Yapılan bir aylık net ödemelerin iki katı tutarında idari para cezası', 'Yapılan üç aylık net ödemelerin toplamı tutarında idari para cezası', 'Yapılan bir aylık net ödemelerin yarısı tutarında idari para cezası', 'Yapılan bir aylık net ödemelerin on katı tutarında idari para cezası', 'Zararın iki katı tutarında idari para cezası', 'Yapılan altı aylık net ödemelerin beş katı tutarında idari para cezası'],
  '4734 sayılı Kanun Ek m. 8/3 uyarınca oluşan zararlar zarara neden olduğu tespit edilenlere rücu edilmek suretiyle tahsil edilir; ayrıca bu kişilere her türlü aylık, ödenek, zam, tazminat dâhil yapılan bir aylık net ödemelerin beş katı tutarında idari para cezası uygulanır. İtiraz veya diğer kanun yollarına başvurmayan kişilere ise iki katı tutarında idari para cezası uygulanır.')

t('4734', 'orta', 'madde', 'Ek 8/2', [('Ek Madde 8', (2,))],
  f'{K4734}, personel çalıştırılmasına dayalı hizmetler için uygun görüş alınmadan ihaleye çıkılmasına ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Uygun görüş alınmadan bu hizmetler için ihaleye çıkılamaz.'],
  ['Uygun görüş alınmadan ihaleye çıkılabilir, ancak sözleşme imzalanamaz.', 'Uygun görüş ihale sonrasında alınabilir.', 'Uygun görüş yalnızca yapım işlerinde aranır.', 'Uygun görüş yalnızca yabancı personel çalıştırılacaksa aranır.', 'Uygun görüş alınmadan ihaleye çıkılması yalnızca disiplin cezasını gerektirir.', 'Uygun görüş yerine ilgili idarenin yazılı beyanı yeterlidir.'],
  '4734 sayılı Kanun Ek m. 8/2 uyarınca uygun görüş alınmadan personel çalıştırılmasına dayalı hizmetler için ihaleye çıkılamaz.')

t('4734', 'zor', 'madde', 'Ek 9/4', [('Ek Madde 9', (4,))],
  f'{K4734}, kamu alımlarının bölgesel kalkınma ve teknolojik gelişme amaçlı kullanımına ilişkin madde kapsamındaki mal alımlarında, yurt içinde üretilen malları teklif eden isteklilerin katılımına açık olan alımlarda bölgesel kalkınma programı uygulanan illerde üretilen malları teklif eden istekliler lehine en fazla yüzde kaç oranına kadar fiyat avantajı sağlanabilir?',
  ['Yüzde on beş'],
  ['Yüzde beş', 'Yüzde on', 'Yüzde yirmi', 'Yüzde yirmi beş', 'Yüzde otuz', 'Yüzde elli'],
  '4734 sayılı Kanun Ek m. 9/4 uyarınca yurt içinde üretilen malları teklif eden isteklilerin katılımına açık olan mal alımlarında, bölgesel kalkınma programı uygulanan illerde üretilen malları teklif eden istekliler lehine %15 oranına kadar fiyat avantajı sağlanabilir.')

t('4734', 'zor', 'madde', 'Ek 9/9', [('Ek Madde 9', (9,))],
  f'{K4734}, bölgesel kalkınma ve teknolojik gelişme amaçlı alımlarda hangi hükümler hariç olmak üzere 4734 ve 4735 sayılı Kanun hükümleri ile ilgili mevzuatında yüklenmeyle ilgili süre, konu ve diğer sınırlamalar uygulanmaz?',
  ['Ceza, ihalelerden yasaklama ve sonuç bildirimine ilişkin hükümler'],
  ['Teminata, ihale komisyonuna ve itirazen şikâyete ilişkin hükümler', 'İlan, ihale dokümanı ve yaklaşık maliyete ilişkin hükümler', 'Ceza, ilan ve teminata ilişkin hükümler', 'Şikâyet, itirazen şikâyet ve sözleşme devrine ilişkin hükümler', 'Yaklaşık maliyet, ihale usulü ve sonuç bildirimine ilişkin hükümler', 'İhalelerden yasaklama, teminat ve fiyat farkına ilişkin hükümler'],
  '4734 sayılı Kanun Ek m. 9/9 uyarınca bu madde kapsamında yapılacak alımlarda, ceza, ihalelerden yasaklama ve sonuç bildirimine ilişkin hükümleri hariç olmak üzere 4734 ve 4735 sayılı Kanun hükümleri ile ilgili mevzuatında yüklenmeyle ilgili süre, konu ve diğer sınırlamalar uygulanmaz.')

t('4734', 'orta', 'madde', 'Ek 10', [('Ek Madde 10', (1,))],
  f'{K4734}, Eğitimde Fırsatları Artırma ve Teknolojiyi İyileştirme Hareketi (FATİH) Projesi kapsamında Millî Eğitim Bakanlığı tarafından yapılacak mal ve hizmet alımları ile yapım işlerinde, hangi hükümler hariç olmak üzere kanun hükümlerine tabi olunmaz?',
  ['Ceza ve ihalelerden yasaklama hükümleri'],
  ['İlan ve ihale dokümanı hükümleri', 'Teminat ve sözleşme hükümleri', 'Şikâyet ve itirazen şikâyet hükümleri', 'Yaklaşık maliyet ve ihale komisyonu hükümleri', 'Ceza ve teminat hükümleri', 'Fiyat farkı ve sözleşme devri hükümleri'],
  '4734 sayılı Kanun Ek m. 10 uyarınca FATİH Projesi kapsamında Millî Eğitim Bakanlığı tarafından yapılacak mal ve hizmet alımları ile yapım işleri, ceza ve ihalelerden yasaklama hükümleri hariç, bu Kanun hükümlerine tabi değildir.')

t('4734', 'orta', 'madde', 'Ek 11/1', [('Ek Madde 11', (1,))],
  f'{K4734}, kanunun 3 üncü maddesinin (b), (d), (e), (f), (h), (i), (j), (k), (l), (n), (u), (y) ve (z) bentlerinde yer alan istisnalara ilişkin usul ve esasları kim belirler?',
  ['Cumhurbaşkanı'],
  ['Kamu İhale Kurulu', 'Hazine ve Maliye Bakanlığı', 'Kamu İhale Kurumu Başkanı', 'Sayıştay', 'İhaleyi yapan idare', 'Devlet Malzeme Ofisi Genel Müdürlüğü'],
  '4734 sayılı Kanun Ek m. 11/1 uyarınca kanunun 3 üncü maddesinin (b), (d), (e), (f), (h), (i), (j), (k), (l), (n), (u), (y) ve (z) bentlerine ilişkin usul ve esaslar Cumhurbaşkanınca belirlenir.')

t('4734', 'zor', 'madde', 'Ek 12', [('Ek Madde 12', (1, 3, 4, 5))],
  f'{K4734}, Devlet Malzeme Ofisi Genel Müdürlüğü tarafından idareler adına yapılacak taşıt alımı, taşıt kiralama, akaryakıt alımı ile ilaç, tıbbi malzeme ve tıbbi cihaz alımlarında aşağıdakilerden hangisi doğrudur?',
  ['Ceza, ihalelerden yasaklama ve sonuç bildirimine ilişkin hükümler hariç kanun hükümleri uygulanmaz.'],
  ['Kanunun bütün hükümleri hiçbir istisna olmaksızın aynen uygulanır.', 'Belirtilen satın alma yöntemleriyle çerçeve anlaşma yapılması mümkün değildir.', 'Uygulanacak esas ve usuller Kurum tarafından yönetmelikle belirlenir.', 'Yalnızca açık ihale usulü ile alım yapılabilir, başka yöntem uygulanamaz.', 'Ceza ve ihalelerden yasaklama hükümleri de uygulanmaz.', 'Uygulanacak esas ve usuller doğrudan Cumhurbaşkanı kararıyla belirlenir.'],
  '4734 sayılı Kanun Ek m. 12 uyarınca bu kapsamdaki alımlarda belirtilen satın alma yöntemleri uygulanmak kaydıyla çerçeve anlaşmalar yapılabilir; ceza, ihalelerden yasaklama ve sonuç bildirimine ilişkin hükümler hariç olmak üzere bu Kanun hükümleri uygulanmaz; esas ve usuller Kurumun görüşü alınarak Devlet Malzeme Ofisi Genel Müdürlüğü tarafından yönetmelikle belirlenir.')

t('4734', 'orta', 'madde', 'Ek 13', [('Ek Madde 13', (1,))],
  f'{K4734}, yerli isteklilere, yerli malına ve bu malı teklif eden isteklilere tanınan hak ve avantajların Avrupa Birliği üyesi devletlerde yerleşik isteklilere mütekabiliyet esasları çerçevesinde kısmen ya da tamamen tanınması hususunda kim yetkilidir?',
  ['Cumhurbaşkanı'],
  ['Kamu İhale Kurulu', 'Ticaret Bakanı', 'Hazine ve Maliye Bakanı', 'Dışişleri Bakanı', 'İhaleyi yapan idare', 'Türkiye Büyük Millet Meclisi'],
  '4734 sayılı Kanun Ek m. 13 uyarınca yerli istekliler, yerli malı ve bu malı teklif eden istekliler lehine tanınan hak ve avantajların Avrupa Birliği üyesi devletlerde yerleşik isteklilere, Avrupa Birliği menşeli mala ve bu malı teklif eden isteklilere de mütekabiliyet esasları çerçevesinde ülke ve/veya ürüne göre kısmen ya da tamamen tanınması hususunda Cumhurbaşkanı yetkilidir.')

t('4734', 'orta', 'capraz-madde', 'Geçici 2, 8 ve 14', [('Geçici Madde 2', (0,)), ('Geçici Madde 8', (1,)), ('Geçici Madde 14', (1,))],
  f'{K4734}, bir değişikliğin yürürlüğe girdiği tarihe kadar ilan edilmiş veya yazılı olarak duyurulmuş ihaleler hakkında geçiş hükümlerine göre aşağıdakilerden hangisi uygulanır?',
  ['İlanın veya duyurunun yapıldığı tarihte yürürlükte bulunan hükümlerin uygulanmasına devam olunur.'],
  ['Yeni hükümler derhâl uygulanır ve ihaleler yeniden ilan edilir.', 'İhaleler iptal edilir ve yeni usullerle yeniden yapılır.', 'Yeni hükümler yalnızca ihale sonuçlanmadan sözleşme imzalanırsa uygulanır.', 'İhaleler Kurulun onayıyla yeni hükümlere göre sonuçlandırılır.', 'Eski ve yeni hükümler birlikte uygulanır.', 'Yeni hükümler yalnızca sözleşme aşamasında uygulanır.'],
  '4734 sayılı Kanun geçici m. 2, m. 8 ve m. 14 uyarınca ilgili tarihten önce ihale edileceği yazılı olarak duyurulmuş veya ilan edilmiş işler, ilanın veya duyurunun yapıldığı tarihte yürürlükte bulunan kanun ve usullere göre sonuçlandırılır.')

t('4734', 'zor', 'madde', 'Geçici 4/3', [('Geçici Madde 4', (2,))],
  f'{K4734}, enerji, su, ulaştırma ve telekomünikasyon sektöründe faaliyet gösteren teşebbüs, işletme ve şirketler özel kanunları yürürlüğe girinceye kadar kanunun hangi hükmüne tâbi olurlar?',
  ['3 üncü maddenin (g) bendi hükmüne; bu bent kapsamında yer almayan alımlarda kanunun diğer hükümlerine'],
  ['3 üncü maddenin (b) bendi hükmüne; bu bent kapsamında yer almayan alımlarda kanunun diğer hükümlerine', '3 üncü maddenin (g) bendi hükmüne; bu bent kapsamında yer almayan alımlarda hiçbir hükme', '21 inci maddenin (a) bendi hükmüne; bu bent kapsamında yer almayan alımlarda 3 üncü maddenin (g) bendine', 'Kanunun hiçbir hükmüne; yalnızca ceza hükümlerine', '13 üncü maddeye; diğer alımlarda 21 inci maddeye', '3 üncü maddenin (g) bendi hükmüne; bu bent kapsamında yer almayan alımlarda 3 üncü maddenin (b) bendine'],
  '4734 sayılı Kanun geçici m. 4/3 uyarınca enerji, su, ulaştırma ve telekomünikasyon sektöründe faaliyet gösteren teşebbüs, işletme ve şirketler, özel kanunları yürürlüğe girinceye kadar kanunun 3 üncü maddesinin (g) bendi hükmüne, bu bent kapsamında yer almayan mal ve hizmet alımları ile yapım işlerinde ise kanunun diğer hükümlerine tâbi olurlar.')

t('4734', 'orta', 'madde', 'Geçici 4/2', [('Geçici Madde 4', (1,))],
  f'{K4734}, 3 üncü maddenin (g) bendi kapsamındaki mal ve hizmetleri kim belirler?',
  ['İlgili kuruluşların talebi üzerine Kurum'],
  ['İlgili kuruluşların talebi üzerine Cumhurbaşkanı', 'İlgili kuruluşların talebi üzerine Hazine ve Maliye Bakanlığı', 'Kamu İhale Kurulu kendiliğinden', 'İhaleyi yapan idarenin en üst yöneticisi', 'İlgili kuruluşların talebi üzerine Sayıştay', 'Devlet Malzeme Ofisi Genel Müdürlüğü'],
  '4734 sayılı Kanun geçici m. 4/2 uyarınca kanunun 3 üncü maddesinin (g) bendi kapsamındaki mal ve hizmetler, ilgili kuruluşların talebi üzerine Kurum tarafından belirlenir.')

t('4734', 'orta', 'madde', 'Geçici 4/4', [('Geçici Madde 4', (3,))],
  f'{K4734}, geçiş hükmü kapsamında Devlet Malzeme Ofisi Genel Müdürlüğü tarafından yapılacak alımlarda uygulanacak usul ve esaslar kim tarafından belirlenir ve ihaleler nasıl gerçekleştirilir?',
  ['Kurum görüşü üzerine Devlet Malzeme Ofisi Genel Müdürlüğü; ihaleler en yüksek katılımı sağlayacak şekilde gerçekleştirilir.'],
  ['Cumhurbaşkanı kararıyla; ihaleler yalnızca kapalı teklif usulüyle gerçekleştirilir.', 'Kamu İhale Kurulu kararıyla; ihaleler en düşük fiyat esasına göre gerçekleştirilir.', 'Hazine ve Maliye Bakanlığı; ihaleler en yüksek katılımı sağlayacak şekilde gerçekleştirilir.', 'Kurum görüşü üzerine Devlet Malzeme Ofisi Genel Müdürlüğü; ihaleler yalnızca belli istekliler arasında gerçekleştirilir.', 'Devlet Malzeme Ofisi Genel Müdürlüğü Kurum görüşü alınmaksızın; ihaleler pazarlık usulüyle gerçekleştirilir.', 'Sayıştay görüşü üzerine Kurum; ihaleler en yüksek katılımı sağlayacak şekilde gerçekleştirilir.'],
  '4734 sayılı Kanun geçici m. 4/4 uyarınca Devlet Malzeme Ofisi Genel Müdürlüğü tarafından yapılacak alımlarda uygulanacak usul ve esaslar Kurum görüşü üzerine Devlet Malzeme Ofisi Genel Müdürlüğü tarafından belirlenir; bu kapsamda yapılacak alımlarda kanunun 5 inci maddesinin birinci fıkrasındaki temel ilkelere uyularak ihaleler en yüksek katılımı sağlayacak şekilde gerçekleştirilir.')

t('4734', 'orta', 'madde', 'Geçici 10 ve 11', [('Geçici Madde 10', (1,)), ('Geçici Madde 11', (1,))],
  f'{K4734}, geçiş hükümlerine göre Kamu İhale Kurulunun mevcut başkan ve üyelerinden, başka bir üyenin görev süresini tamamlamak üzere atanmış olanların görev süreleri atandıkları tarihten itibaren kaç yıl olarak uygulanır?',
  ['Beş yıl'],
  ['Üç yıl', 'Dört yıl', 'Altı yıl', 'Yedi yıl', 'İki yıl', 'On yıl'],
  '4734 sayılı Kanun geçici m. 10 uyarınca Kurulun mevcut başkan ve üyelerinden kanunun yürürlüğe girdiği tarihten önce başka bir üyenin görev süresini tamamlamak üzere atanmış olanların görev süreleri atandıkları tarihten itibaren beş yıl olarak uygulanır; geçici m. 11 uyarınca mevcut Kurul üyeleri görev sürelerini tamamlayıncaya kadar görevlerine devam eder.')

t('4734', 'orta', 'madde', 'Geçici 9', [('Geçici Madde 9', (1,))],
  '4734 sayılı Kamu İhale Kanunu’na göre 31/5/2008 tarihinden önce 53 üncü maddenin (i) fıkrasının son paragrafı uyarınca Kurumda kamu ihale uzmanı olarak görevlendirilenlerden fiilen görev yapanların durumu bir geçiş hükmüyle düzenlenmiştir.\n**Bu görevlendirmelerle ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Görevlendirmeler Kurumun ihtiyacına göre devam ettirilebilir.'],
  ['Görevlendirmeler kendiliğinden kalıcı atamaya dönüşür.', 'Görevlendirmeler hiçbir şekilde devam ettirilemez.', 'Görevlendirmeler yalnızca bir yıl daha devam eder.', 'Görevlendirmeler yalnızca Kamu İhale Kurulunun kararıyla devam ettirilebilir.', 'Görevlendirmeler yalnızca bağlı oldukları kurumun talebiyle devam ettirilebilir.', 'Görevlendirmeler Cumhurbaşkanı onayıyla süresiz devam eder.'],
  '4734 sayılı Kanun geçici m. 9 uyarınca 31/5/2008 tarihinden önce 53 üncü maddenin (i) fıkrasının son paragrafına göre Kurumda kamu ihale uzmanı olarak görevlendirilenlerden fiilen görev yapanların görevlendirmeleri Kurumun ihtiyacına göre devam ettirilebilir.')

t('4734', 'zor', 'madde', 'Geçici 12', [('Geçici Madde 12', (1, 3))],
  '4734 sayılı Kamu İhale Kanunu’na göre Kamu İhale Kurumunda Başkan Yardımcısı, Baş Hukuk Danışmanı ve Daire Başkanı unvanlı görevlerde bulunanlara ilişkin bir geçiş hükmü bulunmaktadır.\n**Bu kişilerin görevleri ilgili Kanun Hükmünde Kararnamenin yürürlüğe girdiği tarihte sona erdiğinde hangi unvana atanmış sayılırlar?**',
  ['Başkanlık Müşaviri unvanına, hiçbir işleme gerek kalmaksızın'],
  ['Kamu ihale uzmanı unvanına, Kurulun kararıyla', 'Genel Müdür Yardımcısı unvanına, Cumhurbaşkanı onayıyla', 'Hukuk Müşaviri unvanına, hiçbir işleme gerek kalmaksızın', 'Başkanlık Müşaviri unvanına, Kurul onayıyla', 'Daire Başkanı unvanına, Başkanın teklifiyle', 'Uzman Yardımcısı unvanına, sınav sonucuna göre'],
  '4734 sayılı Kanun geçici m. 12 uyarınca Kurumda Başkan Yardımcısı, Baş Hukuk Danışmanı ve Daire Başkanı unvanlı görevlerde bulunanların görevleri ilgili Kanun Hükmünde Kararnamenin yürürlüğe girdiği tarihte sona erer ve bunlar ekli (3) sayılı liste ile ihdas edilen Başkanlık Müşaviri unvanlarına hiçbir işleme gerek kalmaksızın atanmış sayılırlar.')

t('4734', 'orta', 'madde', 'Geçici 18', [('Geçici Madde 18', (1,))],
  '4734 sayılı Kamu İhale Kanunu’nun 11 inci maddesinin birinci fıkrasının (g) bendi hükümlerinin uygulanmayacağı şirketler bir geçiş hükmüyle belirlenmiştir.\n**Bu bent hükümleri aşağıdaki şirketlerden hangisi hakkında uygulanmaz?**',
  ['Kayyımlık yetkisi Tasarruf Mevduatı Sigorta Fonuna devredilen şirketler'],
  ['Kayyım olarak mahkemece avukat atanan şirketler', 'Konkordato ilan etmiş şirketler', 'Tasfiye hâlindeki bütün şirketler', 'Sermayesinin tamamı kamuya ait şirketler', 'İflası ertelenmiş şirketler', 'Yabancı sermayeli şirketler'],
  '4734 sayılı Kanun geçici m. 18 uyarınca 11 inci maddenin birinci fıkrasının (g) bendi hükümleri, 6758 sayılı Kanunun 19 uncu maddesi kapsamında kayyımlık yetkisi Tasarruf Mevduatı Sigorta Fonuna devredilen veya Fonun kayyım olarak atandığı şirketler hakkında uygulanmaz.')

t('4734', 'zor', 'madde', 'Geçici 20', [('Geçici Madde 20', (1,))],
  '4734 sayılı Kamu İhale Kanunu’nun Ek 11 inci maddesinde belirtilen usul ve esaslar yürürlüğe konuluncaya kadar, geçiş hükmü uyarınca daha önce yürürlüğe konulmuş usul ve esaslar bakımından bir uygulama öngörülmüştür.\n**Bu geçiş döneminde aşağıdakilerden hangisi uygulanır?**',
  ['Geçici 4 üncü maddenin birinci paragrafına göre daha önce yürürlüğe konulan usul ve esasların uygulamasına devam olunur.'],
  ['Hiçbir usul ve esas uygulanmaz, doğrudan kanun hükümleri uygulanır.', 'Kurum tarafından yeniden belirlenecek usul ve esaslar derhâl uygulanır.', 'Geçici 4 üncü maddenin üçüncü paragrafına göre belirlenen usul ve esaslar uygulanır.', 'İdarelerin kendi belirleyeceği usul ve esaslar uygulanır.', 'Yalnızca Devlet Malzeme Ofisinin usul ve esasları uygulanır.', 'Daha önce yürürlüğe konulan usul ve esaslar kendiliğinden hükümsüz olur.'],
  '4734 sayılı Kanun geçici m. 20 uyarınca Ek 11 inci maddede belirtilen usul ve esaslar yürürlüğe konuluncaya kadar bu maddenin yayımı tarihinden önce geçici 4 üncü maddenin birinci paragrafına göre yürürlüğe konulan usul ve esasların uygulamasına devam olunur.')
# ---------------- 4735 Kamu İhale Sözleşmeleri Kanunu ----------------
t('4735', 'kolay', 'madde', '36', [('36', (0,))],
  f'{K4735}, kanunda hüküm bulunmayan hâllerde hangi kanunun hükümleri uygulanır?',
  ['Borçlar Kanunu hükümleri'],
  ['Medenî Kanun hükümleri', 'Ticaret Kanunu hükümleri', 'Kamu İhale Kanunu hükümleri', 'Hukuk Muhakemeleri Kanunu hükümleri', 'İcra ve İflas Kanunu hükümleri', 'Vergi Usul Kanunu hükümleri'],
  '4735 sayılı Kanun m. 36 uyarınca bu Kanunda hüküm bulunmayan hâllerde Borçlar Kanunu hükümleri uygulanır.')

t('4735', 'kolay', 'madde', '37', [('37', (0,))],
  f'{K4735}, kanunda hüküm bulunmayan hâllerde yapılacak tebliğler hakkında hangi kanunun hükümleri uygulanır?',
  ['Tebligat Kanunu hükümleri'],
  ['Borçlar Kanunu hükümleri', 'Hukuk Muhakemeleri Kanunu hükümleri', 'Kamu İhale Kanunu hükümleri', 'Posta Kanunu hükümleri', 'İdari Yargılama Usulü Kanunu hükümleri', 'Elektronik İmza Kanunu hükümleri'],
  '4735 sayılı Kanun m. 37 uyarınca bu Kanunda hüküm bulunmayan hâllerde yapılacak tebliğler hakkında Tebligat Kanunu hükümleri uygulanır.')

t('4735', 'zor', 'capraz-madde', '36 ve 37', [('36', (0,)), ('37', (0,))],
  '4735 sayılı Kamu İhale Sözleşmeleri Kanunu’nda hüküm bulunmayan hâllerde sözleşme hükümleri ile yapılacak tebliğler için sırasıyla hangi kanunların hükümleri uygulanır?\n**Bu sorudaki iki hükme göre aşağıdakilerden hangisi doğrudur?**',
  ['Sözleşme hükümlerinde Borçlar Kanunu, tebliğlerde Tebligat Kanunu'],
  ['Sözleşme hükümlerinde Tebligat Kanunu, tebliğlerde Borçlar Kanunu', 'Sözleşme hükümlerinde Ticaret Kanunu, tebliğlerde Tebligat Kanunu', 'Sözleşme hükümlerinde Borçlar Kanunu, tebliğlerde Posta Kanunu', 'Sözleşme hükümlerinde Kamu İhale Kanunu, tebliğlerde Borçlar Kanunu', 'Sözleşme hükümlerinde Medenî Kanun, tebliğlerde Hukuk Muhakemeleri Kanunu', 'Sözleşme hükümlerinde İdari Yargılama Usulü Kanunu, tebliğlerde Tebligat Kanunu'],
  '4735 sayılı Kanun m. 36 uyarınca hüküm bulunmayan hâllerde Borçlar Kanunu hükümleri, m. 37 uyarınca hüküm bulunmayan hâllerde yapılacak tebliğler hakkında Tebligat Kanunu hükümleri uygulanır.')

t('4735', 'orta', 'madde', '38', [('38', (0,))],
  f'{K4735}, kanun hükümlerine ilişkin değişiklikler hangi yolla düzenlenebilir?',
  ['Yalnızca bu Kanuna hüküm eklenmek veya bu Kanunda değişiklik yapılmak suretiyle'],
  ['Kamu İhale Kurumunun yönetmelikleriyle', 'Başka kanunlara hüküm eklenmek suretiyle de', 'Yalnızca Cumhurbaşkanı kararnameleriyle', 'İhaleyi yapan idarelerin genel düzenleyici işlemleriyle', 'Kamu İhale Kurulunun ilke kararlarıyla', 'Bakanlıkların genelgeleriyle'],
  '4735 sayılı Kanun m. 38 uyarınca bu Kanun hükümlerine ilişkin değişiklikler, ancak bu Kanuna hüküm eklenmek veya bu Kanunda değişiklik yapılmak suretiyle düzenlenir.')

t('4735', 'orta', 'madde', 'Ek 2/1', [('Ek Madde 2', (1,))],
  f'{K4735}, sözleşmenin uygulanmasından kaynaklanan anlaşmazlıkların çözümü için Yüksek Fen Kuruluna başvurulabilmesi hangi şarta bağlıdır?',
  ['Anlaşmazlığın yargılama veya Sayıştay incelemesine konu edilmemiş olması'],
  ['Anlaşmazlığın yalnızca yüklenici tarafından ileri sürülmüş olması', 'Sözleşme bedelinin belirli bir tutarı aşması', 'Sözleşmenin kesin kabulünün yapılmış olması', 'Anlaşmazlığın Kamu İhale Kuruluna önceden bildirilmiş olması', 'Sözleşmenin yurt dışı finansmanla yapılmış olması', 'Anlaşmazlığın idari yargıda dava konusu edilmiş olması'],
  '4735 sayılı Kanun Ek m. 2/1 uyarınca yüklenici veya idareler, sözleşmenin uygulanmasından kaynaklanan anlaşmazlıklar nedeniyle yargılama veya Sayıştay incelemesine konu edilmemiş olmak şartıyla anlaşmazlığın çözümü için Yüksek Fen Kuruluna başvurabilirler.')

t('4735', 'zor', 'madde', 'Ek 2/2', [('Ek Madde 2', (2,))],
  f'{K4735}, yüklenici itirazlarının idarelerce en geç kaç gün içinde Yüksek Fen Kuruluna gönderilmesi ve Yüksek Fen Kurulunun itirazları en geç kaç gün içinde karara bağlaması gerekir?',
  ['Otuz gün; altmış gün'],
  ['Onbeş gün; otuz gün', 'Otuz gün; doksan gün', 'Altmış gün; otuz gün', 'Yedi gün; onbeş gün', 'Altmış gün; doksan gün', 'Kırk beş gün; altmış gün'],
  '4735 sayılı Kanun Ek m. 2/2 uyarınca yüklenici itirazları, sözleşmeyi düzenleyen idarelere kesin kabul aşaması tamamlanıncaya kadar yazılı olarak yapılır; ilgili idareler tarafından en geç otuz gün içinde Yüksek Fen Kuruluna gönderilir ve Yüksek Fen Kurulu, itirazları en geç altmış gün içinde karara bağlar.')

t('4735', 'orta', 'madde', 'Ek 2/2', [('Ek Madde 2', (2,))],
  f'{K4735}, yüklenici itirazları kime ve ne zamana kadar yapılır?',
  ['Sözleşmeyi düzenleyen idarelere, kesin kabul aşaması tamamlanıncaya kadar yazılı olarak'],
  ['Doğrudan Yüksek Fen Kuruluna, geçici kabul aşaması tamamlanıncaya kadar yazılı olarak', 'Sözleşmeyi düzenleyen idarelere, sözleşmenin imzalanmasından itibaren yedi gün içinde yazılı olarak', 'Kamu İhale Kurumuna, kesin kabul aşaması tamamlanıncaya kadar yazılı olarak', 'Sözleşmeyi düzenleyen idarelere, sözleşme sona erdikten sonra bir yıl içinde sözlü olarak', 'Sayıştaya, kesin hesap çıkarılıncaya kadar yazılı olarak', 'Sözleşmeyi düzenleyen idarelere, ilk hakedişin ödenmesine kadar yazılı olarak'],
  '4735 sayılı Kanun Ek m. 2/2 uyarınca yüklenici itirazları, sözleşmeyi düzenleyen idarelere, kesin kabul aşaması tamamlanıncaya kadar yazılı olarak yapılır.')

t('4735', 'orta', 'madde', 'Ek 2/3', [('Ek Madde 2', (3,))],
  f'{K4735}, Yüksek Fen Kurulunun anlaşmazlığın çözümü için verdiği kararın ilgili idarece uygulanmasından kaynaklı davalar hangi merciler önünde görülür?',
  ['Sözleşmenin tarafları arasında adli yargı mercilerinde'],
  ['Danıştayda doğrudan dava yoluyla', 'İdare mahkemelerinde idari dava olarak', 'Vergi mahkemelerinde vergi davası olarak', 'Sayıştay Daireleri Kurulunda inceleme yoluyla', 'Kamu İhale Kurulu nezdinde itiraz yoluyla', 'Uyuşmazlık Mahkemesinde görev uyuşmazlığı olarak'],
  '4735 sayılı Kanun Ek m. 2/3 uyarınca anlaşmazlığın çözümü için verilen kararın ilgili idarece uygulanmasından kaynaklı davalar sözleşmenin tarafları arasında adli yargı mercilerinde görülür.')

t('4735', 'zor', 'madde', 'Ek 2/4 ve 5', [('Ek Madde 2', (4, 5))],
  f'{K4735}, Yüksek Fen Kurulu Başkan ve üyeleri hakkında hangi kanun hükümleri kıyasen uygulanır ve birinci ile ikinci fıkraların uygulanmasına ilişkin usul ve esaslar ne şekilde belirlenir?',
  ['5411 sayılı Bankacılık Kanununun 104 üncü maddesi; ilgili bakanlıkça çıkarılacak yönetmelikle'],
  ['657 sayılı Devlet Memurları Kanununun 104 üncü maddesi; ilgili bakanlıkça çıkarılacak yönetmelikle', '5411 sayılı Bankacılık Kanununun 104 üncü maddesi; Cumhurbaşkanı kararnamesiyle', '4734 sayılı Kanunun 104 üncü maddesi; Kurum kararıyla', '5411 sayılı Bankacılık Kanununun 4 üncü maddesi; Kamu İhale Kurulu kararıyla', '6098 sayılı Türk Borçlar Kanununun 104 üncü maddesi; ilgili bakanlıkça çıkarılacak yönetmelikle', '5271 sayılı Ceza Muhakemesi Kanununun 104 üncü maddesi; Cumhurbaşkanı kararıyla'],
  '4735 sayılı Kanun Ek m. 2/4 uyarınca Yüksek Fen Kurulu Başkan ve üyeleri hakkında 5411 sayılı Bankacılık Kanununun 104 üncü maddesi hükümleri kıyasen uygulanır; Ek m. 2/5 uyarınca birinci ve ikinci fıkraların uygulanmasına ilişkin usul ve esaslar ilgili bakanlıkça çıkarılacak yönetmelikle belirlenir.')

t('4735', 'orta', 'madde', 'Geçici 2', [('Geçici Madde 2', (1,))],
  '4735 sayılı Kamu İhale Sözleşmeleri Kanunu’na göre 31/5/2008 tarihinden önce 4734 sayılı Kanuna göre ihalesi yapılmış yapım işlerinde, malzeme fiyatlarında beklenmeyen artışlar nedeniyle fiyat farkı verilebilmesine ilişkin esas ve usuller bir geçiş hükmüyle düzenlenmiştir.\n**Bu esas ve usulleri Kurumun teklifi üzerine tespite kim yetkilidir?**',
  ['Cumhurbaşkanı'],
  ['Kamu İhale Kurulu', 'Hazine ve Maliye Bakanı', 'Yüksek Fen Kurulu', 'Sayıştay Başkanı', 'İhaleyi yapan idare', 'Türkiye Büyük Millet Meclisi'],
  '4735 sayılı Kanun geçici m. 2 uyarınca 31/5/2008 tarihinden önce ihalesi yapılmış yapım işlerinde, 1/1/2008 tarihinden sonra yapılan ve yapılacak imalatlar için fiyat farkı verilebilmesine ilişkin esas ve usulleri tespite Kurumun teklifi üzerine Cumhurbaşkanı yetkilidir.')

t('4735', 'zor', 'madde', 'Geçici 3', [('Geçici Madde 3', (1,))],
  '4735 sayılı Kamu İhale Sözleşmeleri Kanunu’nun geçiş hükmüne göre ilanı veya duyurusu 24/2/2018 tarihinden önce yapılarak ihale edilen ve ihale dokümanında fiyat farkı hesaplanacağına ilişkin hüküm bulunan elektrik alım sözleşmeleri için ek fiyat farkı ödenebilmesine veya kesilebilmesine ilişkin esas ve usuller belirlenecektir.\n**Bu esas ve usulleri Kurumun teklifi üzerine tespite kim yetkilidir?**',
  ['Cumhurbaşkanı'],
  ['Elektrik Piyasası Düzenleme Kurulu', 'Kamu İhale Kurulu', 'Enerji ve Tabii Kaynaklar Bakanı', 'Yüksek Fen Kurulu', 'Hazine ve Maliye Bakanı', 'Görevli tedarik şirketleri'],
  '4735 sayılı Kanun geçici m. 3 uyarınca görevli tedarik şirketlerinin yüklenicisi olduğu sözleşmeler hariç olmak üzere ilgili elektrik alım sözleşmelerinden belirtilen kısımlar için ek fiyat farkı ödenebilmesi veya kesilebilmesine ilişkin esas ve usulleri tespite Kurumun teklifi üzerine Cumhurbaşkanı yetkilidir.')

t('4735', 'zor', 'madde', 'Geçici 4/1', [('Geçici Madde 4', (1,))],
  '4735 sayılı Kamu İhale Sözleşmeleri Kanunu’nun geçiş hükmüne göre 31/8/2018 tarihinden önce ihalesi yapılan ve geçiş hükmünün yürürlüğe girdiği tarih itibarıyla devam eden sözleşmeler, imalat girdilerinin fiyatlarında beklenmeyen artışlar nedeniyle feshedilip tasfiye edilebilir veya devredilebilir.\n**Bu hâlde yüklenicinin idareye yazılı olarak başvurması için öngörülen süre aşağıdakilerden hangisidir?**',
  ['Hükmün yürürlüğe girdiği tarihten sonraki 60 gün'],
  ['Hükmün yürürlüğe girdiği tarihten sonraki 15 gün', 'Hükmün yürürlüğe girdiği tarihten sonraki 30 gün', 'Hükmün yürürlüğe girdiği tarihten sonraki 90 gün', 'Hükmün yürürlüğe girdiği tarihten sonraki 180 gün', 'Hükmün yürürlüğe girdiği tarihten sonraki 7 gün', 'Hükmün yürürlüğe girdiği tarihten sonraki 1 yıl'],
  '4735 sayılı Kanun geçici m. 4 uyarınca sözleşmeler, hükmün yürürlüğe girdiği tarihten sonraki 60 gün içinde yüklenicinin idareye yazılı olarak başvurması kaydıyla, Hazine ve Maliye Bakanlığının görüşü alınarak idarenin onayına bağlı olarak feshedilip tasfiye edilebilir veya devredilebilir.')

t('4735', 'orta', 'capraz-madde', 'Geçici 4/2 ve 5/2', [('Geçici Madde 4', (2,)), ('Geçici Madde 5', (2,))],
  f'{K4735}, geçiş hükümleri kapsamında feshedilen veya devredilen sözleşmeler nedeniyle düzenlenecek fesihnamelerden ve devredilecek sözleşmelerden hangi vergi alınmaz?',
  ['Damga vergisi'],
  ['Katma değer vergisi', 'Gelir vergisi', 'Kurumlar vergisi', 'Özel tüketim vergisi', 'Harç', 'Emlak vergisi'],
  '4735 sayılı Kanun geçici m. 4/2 uyarınca bu madde kapsamında düzenlenecek fesihnamelerden ve devredilecek sözleşmelerden, geçici m. 5/2 uyarınca bu kapsamda devredilecek sözleşmelerden damga vergisi alınmaz.')

t('4735', 'zor', 'madde', 'Geçici 5/2', [('Geçici Madde 5', (2,))],
  '4735 sayılı Kamu İhale Sözleşmeleri Kanunu’nun geçiş hükmü kapsamında devredilen sözleşmelerde yüklenimin ortak girişim tarafından yürütülmesi hâlinde ortaklar arasında devir veya hisse devirleri söz konusu olabilir.\n**Bu hâlde ilk ihaledeki yeterlik şartlarına ilişkin aşağıdakilerden hangisi doğrudur?**',
  ['Ortaklar arasında devir veya hisse devirlerinde ilk ihaledeki yeterlik şartları aranmaz.'],
  ['Yeterlik şartları devir tarihi itibarıyla aynen aranır.', 'Yeterlik şartları yalnızca yurt dışı ortaklar için aranır.', 'Devir ancak Kamu İhale Kurulunun izniyle yapılabilir.', 'Devir, yalnızca yüzde elliden fazla hisse devrinde serbesttir.', 'Yeterlik şartları kesin teminatın iadesinden sonra aranır.', 'Devir yapılamaz, yalnızca fesih mümkündür.'],
  '4735 sayılı Kanun geçici m. 5/2 uyarınca yüklenimi ortak girişim tarafından yürütülen sözleşmelerde ortaklar arasında devir veya hisse devirlerinde ilk ihaledeki yeterlik şartları aranmaz.')

t('4735', 'zor', 'madde', 'Geçici 6/5', [('Geçici Madde 6', (5,))],
  '4735 sayılı Kamu İhale Sözleşmeleri Kanunu’nun geçiş hükmüne göre 1/1/2022 tarihinden önce ihale edilen ve devam eden Türk lirası sözleşmelerden, gerçekleşme oranı belirli bir orana kadar olanlar yüklenicinin başvurusu üzerine feshedilip tasfiye edilir.\n**Bu hükümde ilk sözleşme bedelinin yüzde kaçına kadar gerçekleşme oranına sahip sözleşmeler (bu oran dâhil) feshedilip tasfiye edilebilir?**',
  ['Yüzde on beş'],
  ['Yüzde beş', 'Yüzde on', 'Yüzde yirmi beş', 'Yüzde otuz', 'Yüzde elli', 'Yüzde yetmiş beş'],
  '4735 sayılı Kanun geçici m. 6 uyarınca belirtilen sözleşmelerden, gerçekleşme oranı ilk sözleşme bedelinin yüzde 15’ine kadar olanlar (bu oran dâhil) yüklenicinin başvurusu üzerine feshedilip tasfiye edilir.')

t('4735', 'orta', 'madde', 'Geçici 6/5', [('Geçici Madde 6', (5,))],
  '4735 sayılı Kamu İhale Sözleşmeleri Kanunu’nun geçiş hükmü uyarınca bir sözleşme yüklenicinin başvurusu üzerine feshedilip tasfiye edilmiştir.\n**Bu durumda yüklenicinin teminatı ve fesihten kaynaklanan kısıtlama ve yaptırımlar bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Yüklenici hakkında kısıtlama ve yaptırım uygulanmaz ve teminatı iade edilir.'],
  ['Yüklenici hakkında yasaklama uygulanır ve teminatı gelir kaydedilir.', 'Yüklenicinin teminatı yarı oranında iade edilir.', 'Yüklenici hakkında kısıtlama uygulanır, ancak teminatı iade edilir.', 'Yüklenicinin teminatı iade edilmez ve ek bir ceza alınır.', 'Yüklenici hakkında yaptırım uygulanmaz, ancak teminatı gelir kaydedilir.', 'Yüklenici fesih tarihinden itibaren iki yıl ihalelere katılamaz.'],
  '4735 sayılı Kanun geçici m. 6 uyarınca sözleşmenin feshi hâlinde yüklenici hakkında fesihten kaynaklanan kısıtlama ve yaptırımlar uygulanmaz ve yüklenicinin teminatı iade edilir.')

t('4735', 'orta', 'madde', 'Geçici 7/4', [('Geçici Madde 7', (1, 4))],
  '4735 sayılı Kamu İhale Sözleşmeleri Kanunu’nun geçiş hükmüne göre 1/3/2023 tarihinden önce ihalesi yapılan ve devam eden yapım işlerine ilişkin Türk lirası sözleşmelerde, belirli bir dönemde gerçekleştirilen kısımlar için fiyat farkı ve süre uzatımı verilebilmektedir.\n**Bu hükme göre idarece en fazla ne kadar süre uzatımı verilebilir?**',
  ['Altı ayı geçmemek üzere'],
  ['Üç ayı geçmemek üzere', 'Dokuz ayı geçmemek üzere', 'Oniki ayı geçmemek üzere', 'Onsekiz ayı geçmemek üzere', 'Kırk beş günü geçmemek üzere', 'İki yılı geçmemek üzere'],
  '4735 sayılı Kanun geçici m. 7 uyarınca belirtilen sözleşmelerde altı ayı geçmemek üzere idarece bu maddeye göre süre uzatımı verilebilir.')

t('4735', 'zor', 'madde', 'Geçici 7/3', [('Geçici Madde 7', (3,))],
  '4735 sayılı Kamu İhale Sözleşmeleri Kanunu’nun geçiş hükmüne göre ihale dokümanında fiyat farkı hesaplanmasına ilişkin hüküm bulunmayan sözleşmelerde, Türkiye İstatistik Kurumunca aylık yayımlanan yurt içi üretici fiyatı genel endeksindeki değişimin belirli bir kısmına kadar fiyat farkı hesaplanabilir.\n**Bu kısım aşağıdakilerden hangisidir?**',
  ['Yüzde on beşine kadar'],
  ['Yüzde onuna kadar', 'Yüzde yirmisine kadar', 'Yüzde yirmi beşine kadar', 'Yüzde ellisine kadar', 'Yüzde beşine kadar', 'Yüzde yüzüne kadar'],
  '4735 sayılı Kanun geçici m. 7 uyarınca fiyat farkı hesaplanmasına ilişkin hüküm bulunmayan sözleşmelerde, Türkiye İstatistik Kurumu tarafından aylık olarak yayımlanan yurt içi üretici fiyatı genel endeksinde ihale tarihinin içinde bulunduğu aydan uygulama ayına kadar gerçekleşen değişimin yüzde on beşine kadar fiyat farkı hesaplanabilir.')

t('4735', 'orta', 'capraz-madde', '4734 m. 69 ve 4735 m. 40', [('4734', '69', (0,)), ('4735', '40', (0,))],
  '4734 sayılı Kamu İhale Kanunu’nun (53 üncü madde, geçici 1 ve geçici 5 inci maddeler hariç) diğer maddeleri ile 4735 sayılı Kamu İhale Sözleşmeleri Kanunu’na göre, bu hükümler hangi tarihte yürürlüğe girer?',
  ['1/1/2003'],
  ['1/1/2002', '1/7/2002', '1/1/2004', '1/1/2005', '1/7/2003', '4/1/2002'],
  '4734 sayılı Kanun m. 69 uyarınca 53 üncü madde ile geçici 1 ve geçici 5 inci maddeler yayımı tarihinde, diğer maddeler 1.1.2003 tarihinde yürürlüğe girer; 4735 sayılı Kanun m. 40 uyarınca bu Kanun 1.1.2003 tarihinde yürürlüğe girer.',
  bolum='4735:ihale-sozlesme', lbl='4734 s. Kamu İhale Kanunu m. 69; 4735 s. Kamu İhale Sözleşmeleri Kanunu m. 40')

import collections
OUTF = 'd:/Yazılım/657astro/src/data/gys-sorular-ozgun-kapsam-b.json'
json.dump(OUT, open(OUTF, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
girdi = json.load(open(D + 'kapsam-girdi-b.json', encoding='utf-8'))
eksik = {(k, m) for k, v in girdi.items() for m in v['eksikMaddeler']}
kap = COVER & eksik
print('soru', len(OUT), 'kapsanan madde', len(kap), '/', len(eksik))
print('kapsanmayan:', sorted(eksik - COVER))
