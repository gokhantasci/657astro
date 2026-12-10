# 2004 İcra ve İflas Kanunu B partisi: satış, ihale, sıra cetveli, rehnin paraya çevrilmesi, kambiyo takibi, iflas, konkordato (icra:iik)
import json
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
exec(compile(open(D + 'gece-a-02-lib.py', encoding='utf-8').read(), 'lib', 'exec'))

_alinti_orj = alinti
def alinti(kod, no, idxs=(0,)):
    # kaynak metindeki sıra numarası ayracı (uzun tire) tireyle değiştirilir
    import re as _re
    _al = _alinti_orj.__globals__['mev'](kod)
    m = next(x for x in _al['maddeler'] if x['no'] == no)
    parts = []
    for i in idxs:
        f = m['fikralar'][i]
        f = _re.sub(r'^Madde\s+.*?\s[\u2014\u2013-]\s+', '', f, count=1)
        f = _re.sub(r'^\((?:De[gğ]i[sş]ik|Ek|Mülga)[^)]*\)\s*', '', f)
        parts.append(f.strip())
    t = ' '.join(parts).replace('\u2014', '-').replace('\u2013', '-')
    return t

_n = [0]
def s(sev, tur, mlbl, nos, soru, dogru, yanlis, acik):
    _n[0] += 1
    nums = []
    for no, _ in nos:
        if no not in nums:
            nums.append(no)
    Q('icra-iik-b-%03d' % _n[0], '2004', 'icra:iik', 'icra', sev, tur,
      '2004 s. İcra ve İflas Kanunu m. ' + mlbl, [('2004', x) for x in nums], nos, soru, dogru, yanlis, acik)

def K(x): return '**' + x + '**'
SIRA = '\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**'

# ---------------- Satış isteme, satış, ihale (m.106-137) ----------------
s('kolay', 'madde', '106/1', [('106', (1,))],
  K('Hacizden sonra mahcuz malın satışının istenebileceği süre, İcra ve İflas Kanunu’na göre alacaklı ve borçlu bakımından ne kadardır?'),
  ['Bir yıl'], ['Altı ay', 'İki yıl', 'Üç ay', 'İki ay', 'Bir ay', 'On beş gün'],
  'İİK m. 106/1 uyarınca alacaklı veya borçlu, hacizden itibaren bir yıl içinde haczolunan malın satışını isteyebilir.')

s('zor', 'madde', '106/2', [('106', (2,))],
  K('İcra ve İflas Kanunu’na göre bir yıllık süre içinde satışı istenip de artırma sonucu satışı gerçekleştirilemeyen mahcuz bakımından, satış isteyen alacaklının satış isteme süresi ne olur?'),
  ['Bir yıl daha uzar.'], ['Altı ay daha uzar.', 'İki yıl daha uzar.', 'Üç ay daha uzar.', 'Süre uzamaz, haciz kalkar.', 'Süre uzamaz, yeniden haciz gerekir.'],
  'İİK m. 106/2 gereğince artırma sonucu satışı gerçekleştirilemeyen mahcuz hakkındaki satış isteme süresi, satış isteyen alacaklı bakımından asıl sürenin bitiminden itibaren bir yıl daha uzar.')

s('orta', 'madde', '106/3 ve 106/5', [('106', (3, 5))],
  K('İcra ve İflas Kanunu’na göre satış talebiyle birlikte kıymet takdiri ve satış giderlerinin tamamı peşin yatırılmazsa ne olur?'),
  ['Satış talebi vaki olmamış sayılır.'], ['Talep reddedilir ve haciz kalkar.', 'Talep icra mahkemesine havale edilir.', 'Eksik gider borçludan tahsil edilir.', 'Satış yapılır, gider sonradan alınır.', 'Alacaklıya bir yıl ek süre verilir.'],
  'İİK m. 106/3 ve 106/5 uyarınca satış talebiyle birlikte kıymet takdiri ve satış giderlerinin tamamı peşin yatırılmazsa satış talebi vaki olmamış sayılır.')

s('orta', 'madde', '106/6', [('106', (6,))],
  K('İcra ve İflas Kanunu’na göre satış talebiyle yatırılan peşin miktar satış işlemleri sırasında yetersiz kalırsa icra müdürü satış isteyene kaç günlük süre verir?'),
  ['On beş gün'], ['Yedi gün', 'Otuz gün', 'Üç gün', 'On gün', 'Bir ay'],
  'İİK m. 106/6 gereğince peşin yatırılan miktar yetersiz kalırsa icra müdürü satış isteyene on beş günlük süre verir; eksik tamamlanmazsa satış talebi vaki olmamış sayılır.')

s('zor', 'madde', '106/4', [('106', (4,))],
  K('İcra ve İflas Kanunu’na göre sicile kayıtlı motorlu kara araçlarının satış talebiyle birlikte hangi giderlerin peşin yatırılması zorunludur?'),
  ['Muhafaza gideri', 'Kıymet takdiri gideri', 'Satış gideri'],
  ['Tapu harcı gideri', 'Vekâlet ücreti gideri', 'Sigorta bedeli gideri', 'Noter satış gideri', 'Haciz harcı gideri'],
  'İİK m. 106/4 uyarınca sicile kayıtlı motorlu kara araçlarında muhafaza, kıymet takdiri ve satış talebinin birlikte yapılması ve bunlara ilişkin giderlerin tamamının peşin yatırılması zorunludur.')

s('orta', 'vaka-yorum', '108', [('108', (0, 1))],
  'Bir alacaklının borçlu aleyhine muvakkat haciz koydurduğu malın satışı için icra dairesine başvurduğu varsayılsın.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Haczi muvakkat olan alacaklı satış talebinde bulunamaz.'],
  ['Alacaklı bir yıl içinde satış talebinde bulunabilir.', 'Alacaklı teminat göstererek satış isteyebilir.', 'Satış talebi icra mahkemesinin iznine bağlıdır.', 'Alacaklı yalnızca borçlunun rızasıyla satış isteyebilir.', 'Satış talebi altı ay içinde yapılmalıdır.'],
  'İİK m. 108/1 gereğince haczi muvakkat olan alacaklı satış talebinde bulunamaz ve hakkında 106. maddedeki süreler işlemez.')

s('orta', 'madde', '109', [('109', (1,))],
  K('İcra ve İflas Kanunu’na göre satış bedeli, hakkında haciz kesinleşmiş alacakların toplam miktarına ulaşırsa ne olur?'),
  ['Satış tatil edilir.'], ['Satış tüm mallar için tamamlanır.', 'Kalan mallar pazarlıkla satılır.', 'Satış icra mahkemesinin onayına sunulur.', 'Borçludan yeni mal beyanı istenir.', 'Satış bedeli Hazineye irat kaydedilir.'],
  'İİK m. 109 uyarınca satış bedeli haklarında haciz kesinleşmiş alacakların toplam miktarına ulaşırsa satış tatil edilir.')

s('orta', 'madde', '110/1', [('110', (1,))],
  K('İcra ve İflas Kanunu’na göre mahcuz malın satış talebini geri almak, kanuni süre içinde kaç defa mümkündür?'),
  ['Bir defa'], ['İki defa', 'Üç defa', 'Sınırsız sayıda', 'Hiçbir zaman', 'Dört defa'],
  'İİK m. 110/1 son cümlesine göre hacizli malın satılması yönündeki talep bir defa geri alınabilir.')

s('zor', 'vaka-yorum', '110/3', [('110', (1, 3))],
  'Alacaklı, mahcuz malın satışını kanuni süre içinde istemediği için haciz kalkmıştır.\n**Buna göre haczin konulması ve muhafazası gibi giderlerden kim sorumludur?**',
  ['Haczin kalkmasına sebebiyet veren alacaklı'], ['Borçlu', 'Hazine', 'Muhafaza görevlisi', 'İcra dairesi', 'Haciz koydurmayan diğer alacaklılar'],
  'İİK m. 110/3 uyarınca haczin kalkmasına sebebiyet veren alacaklı, o mala yönelik haczin konulması ve muhafazası gibi tüm giderlerden sorumlu olur.')

s('orta', 'madde', '111/1', [('111', (0, 1))],
  'İcra ve İflas Kanunu’na göre borçlunun satış talebinden önce taksitle ödeme taahhüdünde bulunması hâlinde taksitlerin - - - - verilmesi ve süresinin - - - - fazla olmaması şarttır.' + SIRA,
  ['aydan aya - üç aydan'], ['haftadan haftaya - üç aydan', 'aydan aya - altı aydan', 'üç ayda bir - altı aydan', 'aydan aya - bir yıldan', 'yıldan yıla - üç aydan', 'üç ayda bir - üç aydan'],
  'İİK m. 111/2 uyarınca her taksit borcun dörtte birinden aşağı olmamalı, aydan aya verilmeli ve müddet üç aydan fazla olmamalıdır.')

s('zor', 'madde', '111/2', [('111', (2,))],
  K('İcra ve İflas Kanunu’na göre icra dairesinde yapılan taksit sözleşmelerinin devamı süresince 106. ve 150/e maddelerindeki süreler işlemez; ancak sözleşmelerin toplam süresi kaç yılı aşarsa süreler kaldığı yerden işlemeye başlar?'),
  ['On yıl'], ['Beş yıl', 'Üç yıl', 'İki yıl', 'On beş yıl', 'Yirmi yıl'],
  'İİK m. 111/3 gereğince taksit sözleşmeleri süresince 106 ve 150/e süreleri işlemez; ancak toplam süre on yılı aşarsa aştığı tarihten itibaren süreler kaldığı yerden işlemeye başlar.')

s('orta', 'madde', '111/a', [('111/a', (1,))],
  K('İcra ve İflas Kanunu’na göre borçlu, kıymet takdirinin tebliğinden itibaren kaç gün içinde haczedilen malının rızaen satışı için kendisine yetki verilmesini talep edebilir?'),
  ['Yedi gün'], ['On beş gün', 'Üç gün', 'Otuz gün', 'On gün', 'Beş gün'],
  'İİK m. 111/a/1 uyarınca borçlu, kıymet takdirinin tebliğinden itibaren yedi gün içinde rızaen satış yetkisi talep edebilir.')

s('zor', 'madde', '111/a', [('111/a', (2,))],
  'İcra ve İflas Kanunu’na göre borçlunun rızai satışında bedel, malın muhammen kıymetinin yüzde - - - - ına karşılık gelen miktardan az olamaz; ayrıca rüçhanlı alacaklarla masrafların toplamıyla da karşılaştırılır.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['doksan'], ['elli', 'yetmiş', 'yetmiş beş', 'seksen', 'yüz'],
  'İİK m. 111/a/2 uyarınca rızai satışta bedel, muhammen kıymetin yüzde doksanına karşılık gelen miktar ile rüçhanlı alacaklar toplamından hangisi fazla ise bu miktar ve takip masraflarından az olamaz.')

s('akademik', 'madde', '111/a', [('111/a', (1, 3))],
  'İcra ve İflas Kanunu’na göre rızai satışta icra müdürü borçluya - - - - günlük süre verir; icra mahkemesi dosya üzerinden en geç - - - - gün içinde kesin olarak karar verir.' + SIRA,
  ['on beş - on'], ['yedi - on', 'on beş - yedi', 'on - on beş', 'otuz - on', 'on beş - otuz', 'yedi - üç'],
  'İİK m. 111/a uyarınca icra müdürü borçluya on beş günlük süre verir; alıcı bedeli bu sürede öderse dosya icra mahkemesine gönderilir ve mahkeme en geç on gün içinde kesin olarak karar verir.')

s('kolay', 'madde', '111/b', [('111/b', (2,))],
  K('İcra ve İflas Kanunu’na göre elektronik satış portalında yapılan açık artırmada teklif verme süresi kaç gündür?'),
  ['Yedi gün'], ['Üç gün', 'Beş gün', 'On gün', 'On beş gün', 'Bir gün'],
  'İİK m. 111/b/2 uyarınca açık artırmada teklif verme süresi yedi gündür.')

s('zor', 'madde', '111/b', [('111/b', (4,))],
  K('İcra ve İflas Kanunu’na göre elektronik açık artırmada teklifler arasındaki fark, muhammen kıymetin en az kaçta kaçı olmalıdır?'),
  ['Binde beş'], ['Yüzde bir', 'Binde bir', 'Binde iki', 'Yüzde beş', 'Binde on'],
  'İİK m. 111/b/4 uyarınca teklifler arasındaki fark, satışa çıkarılan malın muhammen kıymetinin binde beşinden az olamaz.')

s('orta', 'capraz-madde', '112 ve 123', [('112', (0,)), ('123', (0,))],
  'İcra ve İflas Kanunu’na göre taşınır mallar satış talebinden nihayet - - - - içinde, taşınmazlar ise satış talebinden nihayet - - - - içinde satılır.' + SIRA,
  ['iki ay - üç ay'], ['bir ay - iki ay', 'üç ay - altı ay', 'iki ay - bir yıl', 'altı ay - bir yıl', 'üç ay - iki ay', 'bir ay - üç ay'],
  'İİK m. 112 uyarınca taşınır mallar satış talebinden nihayet iki ay içinde, m. 123 uyarınca taşınmazlar nihayet üç ay içinde satılır.')

s('orta', 'madde', '112/2', [('112', (1,))],
  K('İcra ve İflas Kanunu’na göre aşağıdakilerden hangisi borçlunun muvafakati olmadıkça satılamaz?'),
  ['Yetişmemiş mahsuller'], ['Altın ve gümüş eşya', 'Borsada fiyatı olan kıymetli evrak', 'Kıymeti hızla düşen mallar', 'Muhafazası masraflı mallar', 'Rehinli taşınır mallar'],
  'İİK m. 112/2 uyarınca yetişmemiş mahsuller borçlunun muvafakati olmadıkça satılamaz.')

s('orta', 'vaka-yorum', '113', [('113', (0, 1))],
  'İhtiyaten haczedilen bir mal, depolanma koşulları nedeniyle kısa sürede değer kaybetmektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['İcra memuru, kıymeti süratle düşen malın satışına her zaman karar verebilir.'],
  ['Satış için bir yıllık sürenin dolması beklenmelidir.', 'Satış ancak alacaklının talebiyle yapılabilir.', 'Satış ancak icra mahkemesi kararıyla yapılabilir.', 'Satış için borçlunun muvafakati şarttır.', 'Satış ancak haciz kesinleştikten sonra yapılabilir.'],
  'İİK m. 113/2 uyarınca icra memuru kıymeti süratle düşen veya muhafazası masraflı malların satılmasına her zaman karar verebilir; m. 108/2 ihtiyaten haczedilen malların ancak bu hâllerde satılabileceğini belirtir.')

s('orta', 'madde', '114/2', [('114', (2,))],
  'İcra ve İflas Kanunu’na göre birinci ve ikinci artırmanın gün ve saat aralığı artırmaya başlangıç tarihinden en az - - - - gün önce ilan edilir; ikinci artırmanın başlangıcı birinci artırmanın bitiminden itibaren - - - - geçmeyecek şekilde belirlenir.' + SIRA,
  ['on beş - bir ayı'], ['yedi - bir ayı', 'on beş - iki ayı', 'otuz - bir ayı', 'on beş - on beş günü', 'üç - bir haftayı', 'on - üç ayı'],
  'İİK m. 114/2 uyarınca artırma ilanı başlangıçtan en az on beş gün önce yapılır ve ikinci artırmanın başlangıç tarihi birinci artırmanın bitiminden itibaren bir ayı geçmeyecek şekilde belirlenir.')

s('orta', 'madde', '114/14', [('114', (14,))],
  K('İcra ve İflas Kanunu’na göre elektronik portalda yapılan artırmaya katılabilmek için mahcuzun kıymetinin yüzde kaçı tutarında teminat yatırılması zorunludur?'),
  ['Yüzde on'], ['Yüzde beş', 'Yüzde yirmi', 'Yüzde yirmi beş', 'Yüzde elli', 'Yüzde otuz'],
  'İİK m. 114 uyarınca portalda yapılacak ilanda, artırmaya katılabilmek için mahcuzun kıymetinin yüzde onunu karşılayacak tutarda teminat yatırılmasının zorunlu olduğu belirtilir.')

s('orta', 'madde', '115/1', [('115', (1,))],
  K('İcra ve İflas Kanunu’na göre birinci ve ikinci ihale, haczedilen malın muhammen kıymetinin yüzde kaçı üzerinden başlatılır?'),
  ['Yüzde elli'], ['Yüzde yirmi beş', 'Yüzde yetmiş', 'Yüzde yüz', 'Yüzde seksen', 'Yüzde kırk'],
  'İİK m. 115/1 uyarınca birinci ve ikinci ihale muhammen kıymetin yüzde ellisi üzerinden başlatılır; ancak artırma bedeli rüçhanlı alacaklarla masrafları da geçmelidir.')

s('orta', 'vaka-yorum', '115/3', [('115', (3,))],
  'Elektronik artırmada en yüksek teklifi veren kişi, süresi içinde ihale bedelini yatırmamıştır.\n**Buna göre yatırdığı teminat hakkında aşağıdakilerden hangisi doğrudur?**',
  ['İade edilmez; öncelikle satış masraflarından düşülüp hak sahiplerine alacaklarına mahsuben ödenir.'],
  ['İade edilir ve ihale iptal olunur.', 'Yarısı iade edilir, yarısı alıkonulur.', 'Borçluya ödenir.', 'Hazineye irat kaydedilir.', 'İkinci artırmaya katılımda mahsup edilir.'],
  'İİK m. 115/3 uyarınca en yüksek teklifi verip süresinde ihale bedelini yatırmayanın teminatı iade edilmez; öncelikle satış masraflarından düşülür ve hak sahiplerine alacaklarına mahsuben ödenir.')

s('zor', 'madde', '115/5', [('115', (5,))],
  K('İcra ve İflas Kanunu’na göre teklif verme başladıktan sonra satış talebi ve borcun ödenmesi bakımından aşağıdakilerden hangisi doğrudur?'),
  ['Satış talebi geri alınamaz; teklif verme süresi bitene kadar borç tamamen ödenirse satış durdurulur.'],
  ['Satış talebi serbestçe geri alınabilir ve yeniden yapılabilir.', 'Satış talebi yalnızca borçlunun muvafakatiyle geri alınabilir.', 'Satış talebi icra müdürünün iznine bağlı olarak geri alınabilir.', 'Borç ödenirse de satış sonuna kadar sürer.', 'Borç ödenirse satış icra mahkemesi kararıyla durdurulur.'],
  'İİK m. 115/5 uyarınca satış talebi teklif verme başladıktan sonra geri alınamaz; teklif verme süresinin bitimine kadar borcun tamamen ödenmesi hâlinde satış durdurulur.')

s('orta', 'madde', '115/4', [('115', (4,))],
  K('İcra ve İflas Kanunu’na göre icra müdürü, elektronik satış portalında artırma sonuç tutanağını ne zaman düzenler?'),
  ['Artırma bittikten sonraki ilk iş gününde'], ['Artırma bittiği gün saat 23.59’da', 'Artırma bittikten sonraki yedinci günde', 'İhale kesinleştiği gün', 'Artırmanın bitiminden önceki iş gününde', 'İhale bedelinin yatırıldığı gün'],
  'İİK m. 115/4 uyarınca icra müdürü artırma bittikten sonraki ilk iş gününde artırma sonuç tutanağı düzenler ve aynı gün satış portalında ilan eder.')

s('zor', 'capraz-madde', '117 ve 119', [('117', (0,)), ('119', (1, 2, 3, 4))],
  'Artırmada maden kıymetini bulmamış bir altın eşya hakkında kıymet teklif edilmektedir.\n**Buna göre İcra ve İflas Kanunu m. 117 ve 119 bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Eşya, maden kıymeti verilirse pazarlık suretiyle satılabilir.'],
  ['Eşya ikinci artırmada muhammen kıymetin yarısına satılır.', 'Eşya alacaklıya takdir edilen bedelle devredilir.', 'Eşya borçluya iade edilir ve haciz kalkar.', 'Eşya mahkeme kararıyla serbestçe satılır.', 'Eşya maden kıymetinin altında bir bedelle de satılabilir.'],
  'İİK m. 117 altın ve gümüş eşyanın maden hâlindeki kıymetinden aşağı bedelle satılamayacağını söyler; m. 119/3 artırmada maden kıymetini bulmamış eşyaya bu kıymet verilirse pazarlık suretiyle satış yapılabilmesine imkân tanır.')

s('zor', 'madde', '119', [('119', (1, 2, 3, 4))],
  K('İcra ve İflas Kanunu’na göre aşağıdakilerden hangileri satışın pazarlık suretiyle yapılabileceği hâllerdendir?'),
  ['Bütün alakadarların istemesi', 'Borsa veya piyasada fiyatı bulunan malın günün piyasasında mukarrer fiyatla teklif edilmesi', 'Artırmada maden kıymetini bulmamış altın eşyaya bu kıymetin verilmesi'],
  ['Yalnızca borçlunun istemesi', 'Yalnızca alacaklının istemesi', 'İcra mahkemesinin izin vermesi', 'Haczin üzerinden bir yıl geçmesi', 'Mahcuzun ikinci artırmada satılamaması'],
  'İİK m. 119 pazarlıkla satış hâllerini sınırlı sayar: bütün alakadarların istemesi, piyasada fiyatı bulunan mallar için mukarrer fiyat teklifi, maden kıymetini bulmamış altın ve gümüş eşyaya bu kıymetin verilmesi ve 113/2 hâlleri.')

s('orta', 'madde', '120', [('120', (0,))],
  K('İcra ve İflas Kanunu’na göre borçlunun borsada ve piyasada fiyatı olmayan alacaklarının ödeme yerine devredilebilmesi için hangi şart aranır?'),
  ['Hacze iştirak eden bütün alacaklıların muvafakati'], ['Alacaklıların çoğunluğunun muvafakati', 'Yalnızca satış isteyen alacaklının muvafakati', 'Borçlunun yazılı onayı', 'İcra mahkemesinin izni', 'Üçüncü kişinin rızası'],
  'İİK m. 120/1 uyarınca bu alacaklar, ancak hacze iştirak eden bütün alacaklılar muvafakat ederse ödeme yerine geçmek üzere itibari kıymetleriyle devredilebilir.')

s('orta', 'vaka-yorum', '121', [('121', (0, 1))],
  'Borçlunun taksim edilmemiş bir miras hissesi haczedilmiştir.\n**Buna göre bu payın satışının nasıl yapılacağını icra memuru kimden sorar?**',
  ['İcra mahkemesinden'], ['Asliye hukuk mahkemesinden', 'Sulh hukuk mahkemesinden', 'Asliye ticaret mahkemesinden', 'Tapu müdürlüğünden', 'Alacaklılar toplantısından'],
  'İİK m. 121 uyarınca iştirak hâlinde mülkiyet hisselerinin satılması gerektiğinde icra memuru satışın nasıl yapılacağını icra mahkemesinden sorar; mahkeme açık artırma yaptırabilir, satış için memur tayin edebilir veya gerekli diğer tedbiri alabilir.')

s('zor', 'madde', '125', [('125', (0, 3))],
  K('İcra ve İflas Kanunu’na göre taşınmaz satışında artırma şartnamesinde aşağıdakilerden hangileri açıkça belirtilir?'),
  ['Taşınmazın üzerindeki irtifak haklarıyla birlikte satıldığı', 'Taşınmazın ipotekli borç senetleriyle birlikte satıldığı', 'Hangi masrafların müşteriye ait olacağı'],
  ['Borçlunun ticari unvanı', 'Alacaklı vekilinin ücret miktarı', 'Teklif verecek kişilerin sayısı', 'Alacaklının banka hesap numarası', 'Taşınmaz üzerindeki bütün sınırlı ayni hakların kalkacağı'],
  'İİK m. 125 uyarınca şartnamede taşınmazın irtifak hakları, taşınmaz mükellefiyetleri, ipotekler, ipotekli borç senetleri ve irat senetleriyle birlikte satıldığı ve hangi masrafların müşteriye ait olacağı belirtilir.')

s('zor', 'madde', '125/3', [('125', (2,))],
  K('İcra ve İflas Kanunu’na göre taşınmaz rehinle temin edilmiş muaccel borçlar satış sonunda nasıl işlem görür?'),
  ['Müşteriye devredilmez, satış bedelinden tercihen ödenir.'],
  ['Müşteriye devrolunur.', 'Satış bedelinden en son ödenir.', 'Bir yıl sonra ödenir.', 'İflas masasına bildirilir.', 'Borçlunun diğer mallarından ödenir.'],
  'İİK m. 125/3 uyarınca taşınmaz rehinle temin edilmiş muaccel borçlar müşteriye devredilmeyip satış bedelinden tercihen ödenir.')

s('akademik', 'madde', '125/2', [('125', (1,))],
  'İcra ve İflas Kanunu’na göre ipotek veya ipotekli borç senediyle temin edilmiş borcun müşteriye devri hâlinde asıl borçlunun kurtulması, alacaklının müracaat hakkının saklı olduğunu ihaleden itibaren - - - - içinde kendisine bildirmemiş olmasına bağlıdır.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['bir sene'], ['altı ay', 'iki yıl', 'otuz gün', 'üç ay', 'beş yıl'],
  'İİK m. 125/2 uyarınca asıl borçlunun kurtulması, alacaklının müracaat hakkının saklı olduğunu ihaleden itibaren bir sene içinde kendisine bildirmemiş olmasına bağlıdır.')

s('orta', 'madde', '126/2', [('126', (2,))],
  K('İcra ve İflas Kanunu’na göre taşınmaz satış ilanında ipotek sahibi alacaklılar ile diğer ilgililerin haklarını evrakıyla birlikte kaç gün içinde icra dairesine bildirmeleri gerektiği belirtilir?'),
  ['On beş gün'], ['Yedi gün', 'On gün', 'Otuz gün', 'Üç gün', 'Bir ay'],
  'İİK m. 126/2 uyarınca ilanda ilgililerin haklarını faiz ve masrafa dair iddialarıyla birlikte on beş gün içinde bildirmeleri, aksi hâlde hakları tapu siciliyle sabit olmadıkça paylaşmadan hariç kalacakları belirtilir.')

s('orta', 'madde', '127', [('127', (1,))],
  K('İcra ve İflas Kanunu’na göre taşınmaz satış ilanının birer sureti aşağıdakilerden hangilerine ayrıca tebliğ olunur?'),
  ['Borçluya', 'Alacaklıya', 'Taşınmazın tapu siciline kayıtlı ilgililerine'],
  ['Taşınmazın komşularına', 'Belediye başkanlığına', 'Vergi dairesine', 'Satışa katılacak isteklilere', 'Bilirkişiye'],
  'İİK m. 127 uyarınca ilanın birer sureti borçluya, alacaklıya ve taşınmazın tapu siciline kayıtlı bulunan ilgililerine tebliğ olunur.')

s('orta', 'madde', '128/1', [('128', (0,))],
  K('İcra ve İflas Kanunu’na göre icra memuru taşınmaz üzerindeki mükellefiyetlerin listesini haczedenlere ve borçluya tebliğ ederek itirazlarını bildirmeleri için kaç gün mühlet verir?'),
  ['Üç gün'], ['Yedi gün', 'On beş gün', 'Beş gün', 'On gün', 'Otuz gün'],
  'İİK m. 128/1 uyarınca icra memuru satışa başlamadan önce mükellefiyet listesini yapıp haczedenlerle borçluya tebliğ eder ve itirazlarını bildirmeleri için üç gün mühlet verir.')

s('orta', 'capraz-madde', '128/a', [('128/a', (1, 2))],
  'İcra ve İflas Kanunu’na göre kıymet takdirine şikâyet süresi raporun tebliğinden itibaren - - - - gündür; kesinleşen kıymet takdirinin yapıldığı tarihten itibaren - - - - geçmedikçe yeniden kıymet takdiri istenemez.' + SIRA,
  ['yedi - iki yıl'], ['on beş - iki yıl', 'yedi - bir yıl', 'yedi - altı ay', 'on - iki yıl', 'üç - beş yıl', 'otuz - bir yıl'],
  'İİK m. 128/a uyarınca kıymet takdirine şikâyet raporun tebliğinden itibaren yedi gün içinde icra mahkemesine yapılır; kesinleşen takdirden itibaren iki yıl geçmedikçe yeniden kıymet takdiri istenemez (doğal afet ve imar değişikliği hâlleri saklıdır).')

s('zor', 'vaka-yorum', '128/a', [('128/a', (1,))],
  'Kıymet takdiri raporunun kendisine tebliğ edilmesi üzerine süresinde şikâyette bulunan bir ilgili, şikâyet tarihinden itibaren yedi gün içinde gerekli masraf ve ücreti mahkeme veznesine yatırmamıştır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Başka bir işleme gerek olmaksızın şikâyet kesin olarak reddedilir.'],
  ['Şikâyet esastan incelenir.', 'Mahkeme masrafın yatırılması için yeni süre verir.', 'Şikâyet kabul edilmiş sayılır.', 'Mahkeme resen bilirkişi görevlendirir.', 'Şikâyet icra müdürüne havale edilir.'],
  'İİK m. 128/a/1 uyarınca şikâyet tarihinden itibaren yedi gün içinde gerekli masraf ve ücret yatırılmazsa başka bir işleme gerek olmaksızın şikâyet kesin olarak reddedilir.')

s('orta', 'madde', '128/5', [('128', (4,))],
  K('İcra ve İflas Kanunu’na göre ticari ve ekonomik bütünlük arz eden mal ve haklar nasıl paraya çevrilir?'),
  ['Bir bütün olarak'], ['Ayrı ayrı parçalar hâlinde', 'Yalnızca pazarlıkla', 'Borçlunun belirleyeceği sırayla', 'Yalnızca ikinci artırmada', 'Paydaşlar arasında hisse hâlinde'],
  'İİK m. 128/5 uyarınca ticari ve ekonomik bütünlük arz eden ya da bir bütün hâlinde satıldığı takdirde daha yüksek gelir elde edileceği anlaşılan mal ve haklar bir bütün olarak paraya çevrilir.')

s('orta', 'capraz-madde', '118 ve 130', [('118', (1,)), ('130', (1,))],
  K('İcra ve İflas Kanunu’na göre ihale alıcısı, ihalenin feshi talep edilmiş olsa dahi artırma sonuç tutanağının ilanından itibaren kaç gün içinde satış bedelini nakden ödemek zorundadır?'),
  ['Yedi gün'], ['On beş gün', 'Üç gün', 'On gün', 'Otuz gün', 'İki ay'],
  'İİK m. 118/1 (taşınır) ve m. 130 (taşınmaz) uyarınca ihale alıcısı, ihalenin feshi talep edilmiş olsa dahi artırma sonuç tutanağının ilanından itibaren yedi gün içinde satış bedelini nakden ödemek zorundadır.')

s('orta', 'madde', '134/2', [('134', (2,))],
  K('İcra ve İflas Kanunu’na göre ihalenin feshi, ihale tarihinden itibaren kaç gün içinde icra mahkemesinden şikâyet yoluyla istenebilir?'),
  ['Yedi gün'], ['On beş gün', 'On gün', 'Otuz gün', 'Beş gün', 'Üç gün'],
  'İİK m. 134/2 uyarınca ihalenin feshi, sayılan kişilerce ihale tarihinden itibaren yedi gün içinde icra mahkemesinden şikâyet yoluyla istenebilir.')

s('zor', 'madde', '134/2', [('134', (2,))],
  K('İcra ve İflas Kanunu’na göre aşağıdakilerden hangileri ihalenin feshini icra mahkemesinden isteyebilir?'),
  ['Satış isteyen alacaklı', 'Borçlu', 'Mahcuzun resmî sicilinde kayıtlı olan ilgililer', 'Pey sürmek suretiyle ihaleye iştirak edenler'],
  ['İhaleye katılmayan üçüncü kişiler', 'Satışı izleyen yurttaşlar', 'Yalnızca ihale alıcısı', 'İhaleyi yapan icra müdürü', 'Bilirkişi', 'Mahcuzun komşuları'],
  'İİK m. 134/2 uyarınca ihalenin feshini yalnız satış isteyen alacaklı, borçlu, mahcuzun resmî sicilinde kayıtlı ilgililer ve sınırlı ayni hak sahipleri ile pey sürmek suretiyle ihaleye iştirak edenler isteyebilir.')

s('zor', 'madde', '134/5', [('134', (5,))],
  K('İcra ve İflas Kanunu’na göre icra mahkemesi, ihalenin feshi talebi üzerine talep tarihinden itibaren kaç gün içinde duruşma yapar?'),
  ['Yirmi gün'], ['On gün', 'Otuz gün', 'On beş gün', 'Yedi gün', 'Kırk beş gün'],
  'İİK m. 134/5 uyarınca icra mahkemesi, ihalenin feshi talebi üzerine talep tarihinden itibaren yirmi gün içinde duruşma yapar ve taraflar gelmeseler bile gereken kararı verir.')

s('akademik', 'capraz-madde', '134', [('134', (4, 9))],
  'İcra ve İflas Kanunu’na göre ihalenin feshini isteyen ve sayılan ilgililer dışında kalan kişi, ihale bedelinin yüzde - - - - oranında teminat göstermek zorundadır; talebin reddi hâlinde ise ihale bedelinin yüzde - - - - na kadar para cezasına mahkûm edilir.' + SIRA,
  ['beş - on'], ['on - beş', 'beş - yirmi', 'iki - on', 'beş - elli', 'on - yirmi', 'üç - on'],
  'İİK m. 134/4 uyarınca teminat ihale bedelinin yüzde beşidir; m. 134/6 uyarınca talebin reddi hâlinde feshi isteyen ihale bedelinin yüzde onuna kadar para cezasına mahkûm edilir (konut finansmanı alacaklarında oran yüzde yirmidir).')

s('zor', 'madde', '134/14', [('134', (14,))],
  K('İcra ve İflas Kanunu’na göre satış ilanı tebliğ edilmemiş olması nedeniyle şikâyet müddeti ıttıla tarihinden başlıyorsa, bu müddet ihalenin yapıldığına ilişkin kararın elektronik satış portalında ilanından itibaren en çok ne kadar sürebilir?'),
  ['Bir sene'], ['Altı ay', 'İki sene', 'Üç ay', 'Bir ay', 'Beş sene'],
  'İİK m. 134/14 uyarınca ıttıla tarihinden başlayan şikâyet müddeti, ihalenin yapıldığına ilişkin kararın elektronik satış portalında ilan edildiği tarihten itibaren bir seneyi geçemez.')

s('zor', 'madde', '134/16', [('134', (16,))],
  K('İcra ve İflas Kanunu’na göre tescil için tapu idaresine yapılacak tebligat ne zaman yapılır?'),
  ['Şikâyet süresinin geçmesinden veya şikâyet edilmişse kararın kesinleşmesinden sonra'],
  ['İhalenin yapıldığı gün', 'İhale bedelinin yatırıldığı gün', 'Artırma sonuç tutanağının ilanıyla birlikte', 'İhaleden itibaren yedi gün dolmadan', 'Şikâyet karar verilir verilmez'],
  'İİK m. 134/16 uyarınca tescil için tapu idaresine yapılacak tebligat, şikâyet için belirlenen sürenin geçmesinden veya şikâyet edilmişse şikâyeti neticelendiren kararın kesinleşmesinden sonra yapılır.')

s('zor', 'vaka-yorum', '134/13', [('134', (13,))],
  'Taşınmaz ihalesi yapılmış ancak ihale konusu malın alıcıya teslim edilemeyeceği veya teslime hazır hâle getirilemeyeceği anlaşılmıştır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['İhale icra müdürü tarafından iptal olunur ve ihale bedeli alıcısına ödenir.'],
  ['İhale kesinleşir ve bedel alacaklılara ödenir.', 'İhale bedeli Hazineye irat kaydedilir.', 'Alıcıdan bedel yeniden istenir.', 'İhale mahkemece iptal edilir ve bedel borçluya verilir.', 'İhale bedeli icra dairesinde süresiz bekletilir.'],
  'İİK m. 134/13 uyarınca ihale konusu malın teslim edilemeyeceği veya teslime hazır hâle getirilemeyeceği durumlarda ihale icra müdürü tarafından iptal olunarak ihale bedeli alıcısına ödenir.')

s('zor', 'madde', '134/12', [('134', (12,))],
  K('İcra ve İflas Kanunu’na göre ödenen ihale bedeli, ihalenin feshine yönelik şikâyet sonucunda verilecek karar kesinleşinceye kadar ne yapılır?'),
  ['Bankalarda nemalandırılır.'], ['Alacaklılara dağıtılır.', 'Borçluya avans olarak verilir.', 'İhale alıcısına iade edilir.', 'Hazine hesabına aktarılır.', 'En eski sıradaki alacaklıya ödenir.'],
  'İİK m. 134/12 uyarınca icra müdürü, ödenen ihale bedelini şikâyet sonucunda verilecek karar kesinleşinceye kadar bankalarda nemalandırır; karar kesinleşince ihale bedeli nemaları ile birlikte hak sahiplerine ödenir.')

s('orta', 'vaka-yorum', '135', [('135', (1,))],
  'İhale edilen taşınmazı, hacizden önceki tarihli resmî bir belgeyle belgelenmiş akte dayanmaksızın bir kişi işgal etmektedir.\n**Buna göre bu kişiye tahliye emri hangi süre içinde tahliyesi için tebliğ edilir?**',
  ['On beş gün'], ['Yedi gün', 'On gün', 'Otuz gün', 'Üç gün', 'Bir ay'],
  'İİK m. 135/2 uyarınca bu hâlde on beş gün içinde tahliyesi için tahliye emri tebliğ edilir; bu müddet içinde tahliye edilmezse zorla çıkarılıp taşınmaz alıcıya teslim olunur.')

s('akademik', 'vaka-yorum', '135', [('135', (1,))],
  'İhale alıcısı adına tescil yapılmış, henüz tahliye gerçekleşmeden alıcı taşınmazı bir üçüncü kişiye satmıştır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Taşınmazı ihale alıcısından satın alan da tahliye isteme hakkına sahiptir.'],
  ['Yalnızca ihale alıcısı tahliye isteyebilir.', 'Tahliye için yeni bir ihale yapılması gerekir.', 'Tahliye hakkı borçluya geçer.', 'Tahliye istemi icra mahkemesinin iznine bağlıdır.', 'Tahliye hakkı satış tarihinden itibaren bir ayda düşer.'],
  'İİK m. 135/2 son cümlesi uyarınca taşınmazın ihale alıcısı adına tescilinden sonra henüz tahliye yapılmadan taşınmazı ihale alıcısından satın alan da tahliye isteme hakkına sahiptir.')

s('orta', 'madde', '136', [('136', (1,))],
  K('İcra ve İflas Kanunu’na göre taşınmaz satışı hükümlerinin gemilere uygulanmasında, bu hükümlerde geçen “ipotek” terimi neyi ifade eder?'),
  ['Gemi ipoteklerini'], ['Gemi alacağı rehnini', 'Gemi üzerindeki hapis hakkını', 'Armatör borcunu', 'Tekne sigorta poliçesini', 'Gemi kira sözleşmesini'],
  'İİK m. 136 uyarınca taşınmaz satışına ilişkin hükümlerde geçen “tapu sicili” terimi gemi sicilini, “ipotek” terimi gemi ipoteklerini, “irtifak hakkı” terimi ise sicile kayıtlı gemiler üzerindeki intifa hakkını ifade eder.')

# ---------------- Paylaştırma, sıra cetveli, aciz vesikası (m.105, 138-144) ----------------
s('orta', 'madde', '138/2', [('138', (1,))],
  K('İcra ve İflas Kanunu’na göre haciz, paraya çevirme ve paylaştırma gibi bütün alacaklıları ilgilendiren masraflar nasıl karşılanır?'),
  ['Önce satış tutarından alınır.'], ['Paylaştırmadan sonra alacaklılardan alınır.', 'Borçludan ayrıca tahsil edilir.', 'Yalnızca satış isteyen alacaklıdan alınır.', 'En son sıradaki alacaklıdan alınır.', 'Hazineden karşılanır.'],
  'İİK m. 138/2 uyarınca bütün alacaklıları ilgilendiren masraflar önce satış tutarından alınır; artan para takip masrafları ve işlemiş faizler dâhil alacakları nispetinde paylaştırılır.')

s('orta', 'madde', '138/3', [('138', (2,))],
  K('İcra ve İflas Kanunu’na göre vekil vasıtasıyla yapılan takiplerde vekâlet ücretinin miktarı nasıl belirlenir?'),
  ['Sözleşmeye bakılmaksızın icra memuru tarafından avukatlık ücret tarifesine göre hesaplanır.'],
  ['Alacaklı ile vekil arasındaki sözleşmeye göre belirlenir.', 'İcra mahkemesi tarafından takdir edilir.', 'Barolar birliğinin belirlediği orana göre hesaplanır.', 'Takip masraflarına dâhil edilmez.', 'Borçlu ile alacaklı arasındaki anlaşmaya göre belirlenir.'],
  'İİK m. 138/3 uyarınca vekil vasıtasıyla yapılan takiplerde vekâlet ücreti, alacaklı ile borçlu arasındaki sözleşmeye bakılmaksızın icra memuru tarafından avukatlık ücret tarifesine göre hesaplanır ve takip masraflarına dâhildir.')

s('orta', 'madde', '138/4', [('138', (3,))],
  K('İcra ve İflas Kanunu’na göre muvakkat hacizler için ayrılmış hisseler, durum anlaşılıncaya kadar nereye yatırılır?'),
  ['Sağlam bir bankaya'], ['Alacaklıya avans olarak verilir.', 'Borçluya iade edilir.', 'Diğer alacaklılar arasında paylaştırılır.', 'Hazineye irat kaydedilir.', 'İcra müdürünün kasasında saklanır.'],
  'İİK m. 138/4 uyarınca muvakkat hacizler için ayrılmış hisseler vaziyet anlaşılıncaya kadar sağlam bir bankaya, banka bulunmayan yerlerde mahkeme veya icra sandıklarına yatırılır.')

s('zor', 'vaka-yorum', '139', [('139', (0,))],
  'Mahcuz malların satış tutarı bütün alacakları ödemeye yetmemiştir.\n**Buna göre icra memuru İcra ve İflas Kanunu m. 139 uyarınca ne yapar?**',
  ['Kendiliğinden yeni hacizler yaparak haczi tamamlar.'], ['Alacaklıdan yeni satış talebi bekler.', 'Aciz vesikası düzenleyip dosyayı kapatır.', 'Borçludan yeni mal beyanı ister.', 'İcra mahkemesinden izin ister.', 'Alacaklıya on beş gün süre verir.'],
  'İİK m. 139 uyarınca satış tutarı bütün alacakları ödemeye yetmezse icra memuru kendiliğinden yeni hacizler yaparak haczi tamamlar; yeniden haczedilen mallar ayrıca satış talebine gerek kalmaksızın satılır.')

s('zor', 'madde', '140', [('140', (1, 2))],
  K('İcra ve İflas Kanunu’na göre sıra cetvelinde ilk üç sıraya kayıt için muteber olan tarih aşağıdakilerden hangisidir?'),
  ['Haciz talebi tarihi'], ['Hacizin fiilen yapıldığı tarih', 'Takip talebi tarihi', 'Ödeme emrinin tebliğ tarihi', 'Alacağın doğduğu tarih', 'Takibin kesinleştiği tarih'],
  'İİK m. 140/3 uyarınca ilk üç sıraya kayıt için muteber olan tarih haciz talebi tarihidir.')

s('orta', 'madde', '142', [('142', (1, 2, 3))],
  'İcra ve İflas Kanunu’na göre sıra cetveline itiraz davası - - - - yargılama usulüyle görülür; itiraz alacağın esas ve miktarına değil yalnız sıraya ilişkinse - - - - yoluyla icra mahkemesine arzolunur.' + SIRA,
  ['basit - şikâyet'], ['yazılı - itiraz', 'basit - istinaf', 'yazılı - şikâyet', 'basit - temyiz', 'çekişmesiz - şikâyet', 'basit - ihbar'],
  'İİK m. 142 uyarınca cetvele itiraz davası basit yargılama usulüyle görülür; itiraz yalnız sıraya ilişkinse şikâyet yoluyla icra mahkemesine arzolunur.')

s('orta', 'madde', '142/1', [('142', (1,))],
  K('İcra ve İflas Kanunu’na göre sıra cetveli suretinin tebliğinden itibaren cetvel münderecatına itiraz davası kaç gün içinde açılır?'),
  ['Yedi gün'], ['On beş gün', 'Otuz gün', 'Üç gün', 'On gün', 'Bir ay'],
  'İİK m. 142/1 uyarınca her alacaklı, cetvel suretinin tebliğinden itibaren yedi gün içinde takibin icra edildiği mahal mahkemesinde alakadarlar aleyhine dava etmek suretiyle cetvel münderecatına itiraz edebilir.')

s('zor', 'vaka-yorum', '142/3', [('142', (3,))],
  'Bir alacaklı sıra cetvelinde alacağının esas ve miktarına değil, yalnızca cetveldeki sırasına itiraz etmek istemektedir.\n**Buna göre bu alacaklının başvuracağı yol aşağıdakilerden hangisidir?**',
  ['İcra mahkemesine şikâyet'], ['Genel mahkemede itiraz davası', 'Asliye ticaret mahkemesinde dava', 'İcra ceza mahkemesine şikâyet', 'Sulh hukuk mahkemesine başvuru', 'İcra müdürlüğüne itiraz dilekçesi'],
  'İİK m. 142/3 uyarınca itiraz alacağın esas ve miktarına ilişkin olmayıp yalnız sıraya ilişkinse şikâyet yoluyla icra mahkemesine arzolunur.')

s('zor', 'madde', '142/a', [('142/a', (1,))],
  K('İcra ve İflas Kanunu’na göre sıra cetvelinde hak sahibi görünen alacaklı, payını tahsil edebilmek için dosyaya hangi belgeyi ibraz eder?'),
  ['Bir bankanın kesin ve süresiz teminat mektubunu'], ['Noter onaylı kefaletnameyi', 'Bir bankanın süreli teminat mektubunu', 'Gayrimenkul ipoteğini', 'Borçlunun yazılı muvafakatini', 'İcra mahkemesinin izin kararını'],
  'İİK m. 142/a uyarınca sıra cetvelinde hak sahibi görünen her alacaklı, bir bankanın kesin ve süresiz teminat mektubunu dosyaya ibraz ederek payına düşen meblağı tahsil edebilir.')

s('orta', 'madde', '143/7', [('143', (6,))],
  K('İcra ve İflas Kanunu’na göre aciz vesikasında yazılı borç, borçluya karşı aciz vesikasının düzenlenmesinden itibaren kaç yıl geçmesiyle zamanaşımına uğrar?'),
  ['Yirmi yıl'], ['On yıl', 'Beş yıl', 'On beş yıl', 'Otuz yıl', 'Bir yıl'],
  'İİK m. 143/7 uyarınca aciz vesikasına bağlı borç, aciz vesikasının düzenlenmesinden itibaren yirmi yıl geçmesiyle zamanaşımına uğrar.')

s('orta', 'vaka-yorum', '143/4', [('143', (3,))],
  'Alacaklı, aldığı aciz vesikasına dayanarak vesikanın alındığı tarihten sekiz ay sonra takibe teşebbüs etmiştir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Yeniden ödeme emri tebliğine lüzum yoktur.'], ['Yeniden ödeme emri tebliği zorunludur.', 'Takip icra mahkemesinin iznine bağlıdır.', 'Aciz vesikası geçersiz hâle gelmiştir.', 'Yalnızca iflas yoluyla takip yapılabilir.', 'Borçlunun yazılı onayı gerekir.'],
  'İİK m. 143/4 uyarınca alacaklı aciz vesikasını aldığı tarihten bir sene içinde takibe teşebbüs ederse yeniden ödeme emri tebliğine lüzum yoktur.')

s('akademik', 'capraz-madde', '105, 143 ve 150/f', [('105', (0, 1)), ('143', (1, 2)), ('150/f', (1,))],
  'İcra ve İflas Kanunu’na göre haczi kabil mal bulunmazsa haciz tutanağı - - - - hükmündedir; icraca takdir edilen kıymete göre haczi kabil malların kifayetsizliği anlaşılırsa tutanak - - - - yerine geçer.' + SIRA,
  ['aciz vesikası - muvakkat aciz vesikası'],
  ['muvakkat aciz vesikası - aciz vesikası', 'rehin açığı belgesi - muvakkat aciz vesikası', 'aciz vesikası - rehin açığı belgesi', 'aciz vesikası - muvakkat rehin açığı belgesi', 'muvakkat rehin açığı belgesi - aciz vesikası'],
  'İİK m. 105/1 uyarınca haczi kabil mal bulunmazsa haciz tutanağı aciz vesikası hükmündedir; m. 105/2 uyarınca kıymete göre malların kifayetsizliği anlaşılırsa tutanak muvakkat aciz vesikası yerine geçer. Rehin açığı belgeleri ise rehnin paraya çevrilmesi takibine özgüdür (m. 150/f, 152).')

s('orta', 'madde', '144/2', [('144', (1,))],
  K('İcra ve İflas Kanunu’na göre alacağının yalnız bir kısmı ödenmiş olan alacaklı senedini geri alırsa icra dairesi ne yapar?'),
  ['Senede bundan sonra ne miktar para için muteber olacağını yazar.'], ['Senedi iptal edip borçluya verir.', 'Senedin geri alınmasına izin vermez.', 'Senedi icra mahkemesine gönderir.', 'Senedi yalnızca onaylı sureti ile iade eder.', 'Senedi borçlu adına tapuya bildirir.'],
  'İİK m. 144/2 uyarınca alacağının yalnız bir kısmı ödenmiş alacaklı senedini geri alabilir; icra dairesi senede bundan sonra ne miktar para için muteber olacağını yazar.')

s('zor', 'madde', '144/4', [('144', (3,))],
  K('İcra ve İflas Kanunu’na göre bir taşınmazı paraya çeviren icra dairesi, taşınmaz üzerindeki irtifak, mükellefiyet ve rehin haklarına ait kayıtların terkin ve nakillerini nasıl yaptırır?'),
  ['Kendisi yaptırır.'], ['Tapu müdürlüğü resen yapar.', 'İhale alıcısı mahkemeden ister.', 'Alacaklı tapuya başvurur.', 'Borçlu yaptırmakla yükümlüdür.', 'İcra mahkemesi kararıyla yapılır.'],
  'İİK m. 144/4 uyarınca taşınmazı paraya çeviren icra dairesi, o taşınmaz üzerindeki irtifak haklarına, taşınmaz mükellefiyetlerine ve rehin haklarına dair kayıtların tapu sicilinden terkin ve nakillerini de yaptırır.')

# ---------------- Rehnin paraya çevrilmesi yoluyla takip (m.145-153/a) ----------------
s('orta', 'madde', '146', [('146', (1, 2, 3))],
  'İcra ve İflas Kanunu’na göre taşınır rehninin paraya çevrilmesi yoluyla takipte ödeme emrinde ödeme müddeti - - - - gün, itiraz müddeti - - - - gündür.' + SIRA,
  ['on beş - yedi'], ['yedi - on beş', 'on - beş', 'otuz - yedi', 'on beş - beş', 'on beş - on', 'otuz - on beş'],
  'İİK m. 146 uyarınca ödeme emrinde ödeme müddeti on beş gündür; yedi gün içinde itiraz olunmaz ve on beş gün içinde borç ödenmezse rehnin satılacağı bildirilir.')

s('zor', 'capraz-madde', '146 ve 149', [('146', (2,)), ('149', (2,))],
  'İcra ve İflas Kanunu’na göre taşınır rehninin paraya çevrilmesi takibinde ödeme emrinde ödeme müddeti - - - - gün, ipotek akit tablosuna dayanan takipte icra emrinde borcun ödenmesi için verilen müddet ise - - - - gündür.' + SIRA,
  ['on beş - otuz'], ['otuz - on beş', 'on beş - on beş', 'yedi - otuz', 'on beş - altmış', 'otuz - otuz', 'on - otuz'],
  'İİK m. 146/1 uyarınca taşınır rehni takibinde ödeme müddeti on beş gün, m. 149/2 uyarınca ipotek akit tablosuna dayalı icra emrinde borcun ödenmesi müddeti otuz gündür.')

s('orta', 'madde', '150', [('150', (1,))],
  K('İcra ve İflas Kanunu’na göre ipoteğin paraya çevrilmesi yoluyla takipte borçlu ödeme emrinin tebliğinden itibaren kaç gün içinde itirazda bulunabilir?'),
  ['Yedi gün'], ['Beş gün', 'On gün', 'On beş gün', 'Otuz gün', 'Üç gün'],
  'İİK m. 150/1 uyarınca borçlu veya üçüncü şahıs ödeme emrinin tebliğinden itibaren yedi gün içinde itirazda bulunabilir; ancak rehin hakkı itiraz konusu yapılamaz.')

s('zor', 'madde', '150', [('150', (1,))],
  K('İcra ve İflas Kanunu’na göre ipoteğin paraya çevrilmesi takibinde ödeme emrine itirazda aşağıdakilerden hangisi itiraz konusu yapılamaz?'),
  ['Rehin hakkı'], ['Borcun varlığı', 'Borcun miktarı', 'Borcun ödendiği', 'Alacağın zamanaşımına uğradığı', 'Alacağın muaccel olmadığı'],
  'İİK m. 150/1 uyarınca ipoteğin paraya çevrilmesi takibinde rehin hakkı itiraz konusu yapılamaz; borca ilişkin itirazlar ise 150/a gereğince 62 ila 72. maddelere göre incelenir.')

s('akademik', 'vaka-yorum', '147', [('147', (3,))],
  'Taşınır rehninin paraya çevrilmesi takibinde borçlu, yalnızca rehin hakkına itiraz etmiştir.\n**Buna göre alacaklı aşağıdakilerden hangisini yapabilir?**',
  ['Rehnin paraya çevrilmesi yoluyla takipten vazgeçip takibin haciz yoluyla devamını isteyebilir.'],
  ['Rehni derhâl satışa çıkarabilir.', 'Takibi iflas yoluyla sürdürmek zorundadır.', 'Rehin hakkı için yeniden ödeme emri çıkarabilir.', 'İtirazın kaldırılması için icra mahkemesine başvuramaz, takip düşer.', 'Borçlu aleyhine yeniden takip başlatamaz.'],
  'İİK m. 147/2 uyarınca sırf rehin hakkına itiraz olunursa alacaklı, rehnin paraya çevrilmesi yolundan vazgeçerek takibin haciz yoluyla devamını isteyebilir; bu takdirde borçluya mal beyanı için yedi gün mühlet verilir.')

s('zor', 'madde', '147/1', [('147', (2,))],
  K('İcra ve İflas Kanunu’na göre ödeme emrine itirazda rehin hakkına açıkça itiraz edilmemişse alacaklının rehin hakkı hakkında aşağıdakilerden hangisi doğrudur?'),
  ['Takip safhası içinde artık tartışma konusu olamaz.'], ['Yeniden ispat edilmesi gerekir.', 'Yalnızca icra mahkemesinde tartışılabilir.', 'Takip rehinsiz alacak takibine dönüşür.', 'İkinci bir itirazla tartışılabilir.', 'Rehnin kıymeti yeniden takdir ettirilir.'],
  'İİK m. 147 son hükmüne göre rehin hakkına açıkça itiraz edilmemişse alacaklının rehin hakkı takip safhası içinde artık tartışma konusu olamaz.')

s('orta', 'vaka-yorum', '150/b', [('150/b', (1,))],
  'İpotekli taşınmaz kiracılara kiraya verilmiştir ve ipoteğin paraya çevrilmesi takibi başlamıştır.\n**Buna göre alacaklının talebi üzerine icra memuru ne yapar?**',
  ['Takibin kesinleşmesini beklemeden kiracıları haberdar eder ve işleyecek kiraların icra dairesine ödenmesini emreder.'],
  ['Kiracılara ancak takip kesinleştikten sonra haber verir.', 'Kiracıların haberdar edilmesi için icra mahkemesinin iznini alır.', 'Kiracıları tahliye ettirir.', 'Kiraların borçluya ödenmeye devamını bildirir.', 'Kira bedellerinin tapu idaresine yatırılmasını emreder.'],
  'İİK m. 150/b uyarınca rehin kiraya verilmiş bir taşınmaz ise icra memuru alacaklının talebi üzerine takibin kesinleşmesini beklemeden kiracıları takipten haberdar eder ve işleyecek kiraların icra dairesine ödenmesini emreder.')

s('zor', 'vaka-yorum', '150/c', [('150/c', (1,))],
  'İpoteğin paraya çevrilmesi takibinin başladığı tapu siciline şerh edilmiştir. Bir kişi taşınmazı bu şerh tarihinden sonra iktisap etmiştir.\n**Buna göre bu kişiye aşağıdakilerden hangisi yapılır?**',
  ['İcra veya ödeme emri tebliğ olunmaz.'], ['Yeni bir ödeme emri tebliğ edilir.', 'Takip bu kişi bakımından düşer.', 'Taşınmazı iade etmesi istenir.', 'Takip yeniden başlatılır.', 'İcra emri yalnızca ilanen tebliğ edilir.'],
  'İİK m. 150/c uyarınca icra memuru takibin başladığını tapu idaresine bildirir, tapu memuru bunu siciline şerh verir ve taşınmazı bu şerh tarihinden sonra iktisap edenlere icra veya ödeme emri tebliğ olunmaz.')

s('orta', 'madde', '150/d', [('150/d', (1,))],
  K('İcra ve İflas Kanunu’na göre ipoteğin paraya çevrilmesi takibinde icra dairesi kıymet takdirini ne zaman yaptırır?'),
  ['Takip talebi üzerine, takibin kesinleşmesini beklemeden'], ['Takibin kesinleşmesinden sonra', 'İtiraz süresinin bitiminden sonra', 'Alacaklının satış talebinden sonra', 'Ödeme emri tebliğinden bir ay sonra', 'İcra mahkemesinin onayından sonra'],
  'İİK m. 150/d uyarınca icra dairesi takip talebi üzerine satış hazırlıklarına başlar ve takibin kesinleşmesini beklemeden kıymet takdirini yaptırır.')

s('orta', 'madde', '150/e', [('150/e', (1,))],
  'İcra ve İflas Kanunu’na göre alacaklı, ödeme veya icra emrinin tebliğinden itibaren taşınır rehnin satışını - - - - içinde, taşınmaz rehnin satışını - - - - içinde isteyebilir.' + SIRA,
  ['altı ay - bir yıl'], ['bir yıl - altı ay', 'üç ay - altı ay', 'altı ay - iki yıl', 'bir yıl - iki yıl', 'üç ay - bir yıl', 'altı ay - altı ay'],
  'İİK m. 150/e/1 uyarınca alacaklı taşınır rehnin satışını tebliğden itibaren altı ay, taşınmaz rehnin satışını bir yıl içinde isteyebilir.')

s('zor', 'vaka-yorum', '150/e', [('150/e', (1, 2))],
  'Alacaklı, ipotekli taşınmazın satışını ödeme emrinin tebliğinden itibaren bir yıl içinde istememiştir.\n**Buna göre rehnin paraya çevrilmesi yoluyla takip bakımından sonuç aşağıdakilerden hangisidir?**',
  ['Takip düşer.'], ['Dosya muameleden kaldırılır.', 'Rehin üzerindeki haciz kalkar.', 'Takip haciz yoluna dönüşür.', 'Takip icra mahkemesine devredilir.', 'Alacak zamanaşımına uğrar.'],
  'İİK m. 150/e/2 uyarınca satış kanuni müddetlerde istenmez veya talep geri alınıp müddetlerde yenilenmezse takip düşer.')

s('akademik', 'capraz-madde', '78, 110 ve 150/e', [('78', (4,)), ('110', (1,)), ('150/e', (1, 2))],
  K('İcra ve İflas Kanunu’na göre süre ve sonuç ilişkisine dair aşağıdaki ifadelerden hangisi __yanlıştır__?'),
  ['Haciz yoluyla takipte satış kanuni müddet içinde istenmezse takip düşer.', 'Rehnin paraya çevrilmesi takibinde satış süresi içinde istenmezse rehin üzerindeki haciz kalkar.', 'Haciz talebi kanuni müddet içinde yapılmazsa mal üzerindeki haciz kalkar.'],
  ['Haciz yoluyla takipte satış kanuni müddet içinde istenmezse mal üzerindeki haciz kalkar.', 'Rehnin paraya çevrilmesi takibinde satış süresi içinde istenmezse takip düşer.', 'Haciz talebi kanuni müddet içinde yapılmazsa dosya muameleden kaldırılır.', 'Hacizli malın satışı yönündeki talep bir defa geri alınabilir.', 'Taksit sözleşmesi süresince 106 ve 150/e maddelerindeki süreler işlemez.'],
  'İİK m. 78/5 haciz talebi süresinde yapılmazsa dosyanın muameleden kaldırılmasını, m. 110 satışın süresinde istenmemesi hâlinde haczin kalkmasını, m. 150/e ise rehin takibinde satış süresinin geçmesi hâlinde takibin düşmesini öngörür. Yanlış ifadeler bu sonuçları birbirine karıştırmaktadır.')

s('orta', 'vaka-yorum', '150/f', [('150/f', (1,))],
  'Rehnin paraya çevrilmesi takibinde alacaklının satış talebinden sonra takdir edilen ve kesinleşen kıymete göre rehnin alacağı karşılamayacağı anlaşılmıştır.\n**Buna göre alacaklıya talebi üzerine hangi belge verilir?**',
  ['Muvakkat rehin açığı belgesi'], ['Rehin açığı belgesi', 'Aciz vesikası', 'Muvakkat aciz vesikası', 'İcra emri', 'Tahsil belgesi'],
  'İİK m. 150/f uyarınca satış talebinden sonra kesinleşen kıymete göre rehnin alacağı karşılamayacağı anlaşılırsa alacaklıya talebi üzerine açık kalan miktar için muvakkat rehin açığı belgesi verilir.')

s('zor', 'madde', '150/f', [('150/f', (2,))],
  K('İcra ve İflas Kanunu’na göre muvakkat rehin açığı belgesine dayanan alacaklı, rehnin satışı sonucunda tahsil edilemeyen alacağını borçlunun diğer mahcuz mallarından nasıl alır?'),
  ['Rüçhansız olarak'], ['Rüçhanlı olarak', 'İlk sırada', 'Rehin sırasına göre', 'Yarı rüçhanla', 'Birinci derecede'],
  'İİK m. 150/f/2 uyarınca bu belgeye dayanan alacaklı, rehnin satışı sonucunda tahsil edilemeyen kısmını borçlunun diğer mahcuz mallarından rüçhansız olarak alır.')

s('orta', 'madde', '151', [('151', (1,))],
  K('İcra ve İflas Kanunu’na göre rehin bedeli alacaklıların alacağını ödemeye yetmezse alacaklıların sıra ve paylarını kim tayin eder?'),
  ['İcra memuru'], ['İcra mahkemesi', 'Alacaklılar toplantısı', 'Satış memuru', 'Tapu müdürü', 'Bilirkişi'],
  'İİK m. 151/2 uyarınca satış tutarı alacaklıların alacağını ödemeye yetmezse icra memuru 206. maddenin ikinci ve üçüncü fıkralarına göre alacaklıların her birine ait sıra ve payları tayin eder.')

s('orta', 'vaka-yorum', '152', [('152', (1,))],
  'İcra ve İflas Kanunu’na göre rehinli taşınmaz satılmış ancak satış bedeli takip olunan alacağa yetmemiştir.\n**Buna göre alacaklıya aşağıdakilerden hangisi verilir?**',
  ['Rehin açığı belgesi'], ['Muvakkat rehin açığı belgesi', 'Aciz vesikası', 'Muvakkat aciz vesikası', 'Tahsil makbuzu', 'İhale tutanağı'],
  'İİK m. 152/1 uyarınca rehin satılıp da tutarı takip olunan alacağa yetmezse alacaklıya geri kalan alacağı için bir belge (rehin açığı belgesi) verilir.')

s('orta', 'madde', '152/3', [('152', (3,))],
  K('İcra ve İflas Kanunu’na göre rehin açığı belgesi alan alacaklı, satış yapılmışsa satışın kesinleşmesi tarihinden itibaren ne kadar süre içinde haciz yoluyla takip talebinde bulunursa yeniden ödeme emri tebliğine lüzum yoktur?'),
  ['Bir sene'], ['Altı ay', 'İki sene', 'Üç ay', 'Otuz gün', 'On beş gün'],
  'İİK m. 152/3 uyarınca alacaklı, satış yapılmamışsa artırma gününden, yapılmışsa satışın kesinleşmesi tarihinden itibaren bir sene içinde haciz yoluyla takip talebinde bulunursa yeniden icra veya ödeme emri tebliğine lüzum yoktur.')

s('orta', 'madde', '152/4', [('152', (4,))],
  K('İcra ve İflas Kanunu’na göre rehin açığı belgesi hangi niteliktedir?'),
  ['Borç ikrarını mutazammın senet mahiyetindedir.'], ['İlam niteliğindedir.', 'Kambiyo senedi niteliğindedir.', 'Mahkeme kararı niteliğindedir.', 'Tapu senedi niteliğindedir.', 'Noter senedi niteliğindedir.'],
  'İİK m. 152/4 uyarınca rehin açığı belgesi borç ikrarını mutazammın senet mahiyetindedir.')

s('orta', 'madde', '153', [('153', (0,))],
  K('İcra ve İflas Kanunu’na göre ipotekli alacağın alacaklısı gaip veya borcu almaktan imtina ediyorsa icra dairesi, alacaklıya parayı almak ve ipoteği çözmek üzere gelmesini kaç gün içinde tebliğ eder?'),
  ['On beş gün'], ['Yedi gün', 'On gün', 'Otuz gün', 'Üç gün', 'Bir ay'],
  'İİK m. 153 uyarınca icra dairesi on beş gün içinde daireye gelerek parayı almasını ve ipoteği çözmesini alacaklıya usulüne göre tebliğ eder; gelmezse icra mahkemesi paranın alacaklı namına hıfzına ve ipotek kaydının terkinine karar verir.')

s('zor', 'madde', '149/a', [('149/a', (2,))],
  K('İcra ve İflas Kanunu’na göre konut finansmanı alacakları dışındaki ipotek takiplerinde, icranın geri bırakılması isteminin reddi kararına karşı istinaf yoluna başvuran borçlu, takip konusu alacağın yüzde kaçı nispetinde teminat yatırmazsa satış durmaz?'),
  ['Yüzde on beş'], ['Yüzde on', 'Yüzde yirmi', 'Yüzde beş', 'Yüzde elli', 'Yüzde yirmi beş'],
  'İİK m. 149/a/2 uyarınca istinaf yoluna başvuran borçlu veya üçüncü şahıs takip konusu alacağın yüzde onbeşi nispetinde teminat yatırmazsa satış durmaz; bölge adliye mahkemesince talebin reddi hâlinde teminat alacaklıya tazminat olarak ödenir.')

s('zor', 'madde', '150/a', [('150/a', (2,))],
  K('İcra ve İflas Kanunu’na göre ipotek, cari hesap veya işleyecek kredi gibi bir mukavelenin teminatı olarak verilmişse, icra mahkemesinin itirazı incelemedeki yetkisi hakkında aşağıdakilerden hangisi doğrudur?'),
  ['Mukaveleyi ve ilgili belge ve makbuzları 68. maddedeki esaslara göre incelemeye yetkilidir.'],
  ['Yalnızca ipotek akit tablosunu inceleyebilir.', 'Sözleşmeyi incelemeden görevsizlik kararı verir.', 'Dosyayı asliye hukuk mahkemesine gönderir.', 'Yalnızca bilirkişi raporuna göre karar verir.', 'Sözleşmeyi inceleyemez, yalnızca ödeme belgesine bakar.'],
  'İİK m. 150/a/1 uyarınca ipotek bir cari hesap veya işleyecek kredi gibi bir mukavelenin teminatı olarak verilmişse icra mahkemesi bu mukavele ve bununla ilgili sair belge ve makbuzları 68. maddedeki esaslara göre incelemek yetkisini haizdir.')

s('akademik', 'madde', '150/ı', [('150/ı', (1,))],
  K('İcra ve İflas Kanunu’na göre kredi kullandıran tarafın noterden tebliğ ettiği hesap özetine kredi kullanan taraf kaç gün içinde noter aracılığıyla itiraz ettiğini ispat ederek icra mahkemesine şikâyette bulunabilir?'),
  ['Sekiz gün'], ['Yedi gün', 'On gün', 'Beş gün', 'On beş gün', 'Otuz gün'],
  'İİK m. 150/ı uyarınca krediyi kullanan taraf, hesap özetine veya ihtara tebliğ tarihinden itibaren sekiz gün içinde noter aracılığıyla itiraz etmiş olduğunu ispat ederek icra mahkemesine şikâyette bulunabilir.')

s('orta', 'madde', '153/a', [('153/a', (3, 4))],
  K('İcra ve İflas Kanunu’na göre gemiler üzerindeki rehin haklarının paraya çevrilmesinde, 150/e maddesinin birinci fıkrasında öngörülen süre bütün gemiler için ne kadardır?'),
  ['Üç ay'], ['Altı ay', 'Bir yıl', 'İki ay', 'Bir ay', 'İki yıl'],
  'İİK m. 153/a/4 uyarınca 150/e/1 maddesindeki süre, bayrağına ve sicile kayıtlı olup olmadığına bakılmaksızın bütün gemiler için üç aydır.')

# ---------------- İflas yoluyla takip (m.154-166) ----------------
s('orta', 'madde', '154/3', [('154', (3,))],
  K('İcra ve İflas Kanunu’na göre iflas davası hangi mahkemede açılır?'),
  ['Borçlunun muamele merkezinin bulunduğu yer ticaret mahkemesinde'],
  ['Taraflarca yazılı kararlaştırılan yer ticaret mahkemesinde', 'Alacaklının yerleşim yeri ticaret mahkemesinde', 'Alacağın ifa yeri ticaret mahkemesinde', 'Takibin yapıldığı yer icra mahkemesinde', 'Borçlunun yerleşim yeri asliye hukuk mahkemesinde'],
  'İİK m. 154/3 uyarınca iflas davaları için yetki sözleşmesi yapılamaz ve iflas davası mutlaka borçlunun muamele merkezinin bulunduğu yer ticaret mahkemesinde açılır.')

s('orta', 'madde', '155', [('155', (1,))],
  K('İcra ve İflas Kanunu’na göre iflas yoluyla takipte ödeme emrine kaç gün içinde borç ödenmezse alacaklı mahkemeye başvurarak iflas talebinde bulunabilir?'),
  ['Yedi gün'], ['Beş gün', 'On gün', 'On beş gün', 'Otuz gün', 'Üç gün'],
  'İİK m. 155 uyarınca ödeme emrine yedi gün içinde borç ödenmezse alacaklı mahkemeye müracaatla iflas talebinde bulunabilir.')

s('akademik', 'capraz-madde', '156 ve 157', [('156', (4,)), ('157', (0,))],
  'İcra ve İflas Kanunu’na göre iflas talebini geri alan alacaklı - - - - geçmedikçe bu talebini yenileyemez; iflas istemek hakkı ödeme emrinin tebliği tarihinden - - - - sonra düşer.' + SIRA,
  ['bir ay - bir sene'], ['bir ay - altı ay', 'on beş gün - bir sene', 'üç ay - bir sene', 'bir ay - iki sene', 'bir sene - bir ay', 'bir hafta - üç ay'],
  'İİK m. 157 uyarınca iflas talebini geri alan alacaklı bir ay geçmedikçe talebi yenileyemez; m. 156/4 uyarınca iflas istemek hakkı ödeme emrinin tebliği tarihinden bir sene sonra düşer.')

s('orta', 'madde', '158/1', [('158', (1,))],
  K('İcra ve İflas Kanunu’na göre iflas talebinin ilanından itibaren diğer alacaklılar kaç gün içinde davaya müdahale veya itiraz ederek talebin reddini isteyebilir?'),
  ['On beş gün'], ['Yedi gün', 'Otuz gün', 'On gün', 'Beş gün', 'Bir ay'],
  'İİK m. 158/1 uyarınca iflas talebinin ilanından itibaren on beş gün içinde diğer alacaklılar davaya müdahale veya itiraz ederek iflası gerektiren bir hâl bulunmadığını ileri sürüp talebin reddini isteyebilir.')

s('zor', 'vaka-yorum', '159', [('159', (1, 2))],
  'İflas talebinde bulunan alacaklıya karşı borçlu ödeme emrine itiraz etmemiştir ve alacaklı muhafaza tedbirleri istemektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Mahkeme muhafaza tedbirlerine karar vermeye mecburdur ve teminat aranmaz.'],
  ['Mahkeme tedbiri takdiren reddedebilir.', 'Tedbir ancak teminat karşılığında verilir.', 'Tedbir kararını icra dairesi verir.', 'Tedbir için ilk alacaklılar toplantısı beklenir.', 'Mahkeme tedbiri reddetmek zorundadır.'],
  'İİK m. 159 uyarınca borçlu ödeme emrine itiraz etmemişse alacaklının talebi üzerine mahkeme mutlaka muhafaza tedbirlerine karar vermeye mecburdur; borçlu ödeme emrine itiraz etmemiş veya alacak bir ilama bağlı ise teminat da aranmaz.')

s('orta', 'madde', '160', [('160', (1,))],
  K('İcra ve İflas Kanunu’na göre iflas isteyen alacaklı hangi masraflardan sorumludur?'),
  ['İlk alacaklılar toplantısına kadar olan masraflardan'], ['İflasın kapanmasına kadar olan masraflardan', 'Yalnızca tebliğ masraflarından', 'Yalnızca ilan masraflarından', 'İflas masasının tüm borçlarından', 'İkinci alacaklılar toplantısına kadar olan masraflardan'],
  'İİK m. 160/1 uyarınca iflas isteyen alacaklı ilk alacaklılar toplantısına kadar olan masraflardan sorumludur.')

s('orta', 'madde', '163', [('163', (1,))],
  K('İcra ve İflas Kanunu’na göre mahkemece uzatılmamışsa borçluya ait malların defteri, yapıldığı tarihten itibaren ne kadar süre sonra kendiliğinden ortadan kalkar?'),
  ['Dört ay'], ['İki ay', 'Altı ay', 'Bir yıl', 'Üç ay', 'On beş gün'],
  'İİK m. 163/2 uyarınca defterin hükmü mahkemece temdit edilmemişse yapıldığı tarihten dört ay sonra kendiliğinden ortadan kalkar.')

s('orta', 'madde', '164/2', [('164', (2,))],
  K('İcra ve İflas Kanunu’na göre ticaret mahkemesinin nihai kararlarına karşı tebliğ tarihinden itibaren kaç hafta içinde istinaf yoluna başvurulabilir?'),
  ['İki hafta'], ['Bir hafta', 'Üç hafta', 'Dört hafta', 'Altı hafta', 'On gün'],
  'İİK m. 164/2 uyarınca bu kararlara karşı tebliğ tarihinden itibaren iki hafta içinde istinaf yoluna başvurulabilir; bölge adliye mahkemesi kararına karşı da iki hafta içinde temyiz yoluna başvurulabilir.')

s('akademik', 'madde', '164/3', [('164', (3,))],
  K('İcra ve İflas Kanunu’na göre iflas kararına karşı kanun yoluna başvurulmasının sonuçları bakımından aşağıdakilerden hangisi doğrudur?'),
  ['İflasın ilânına ve masanın teşkiline mâni değildir; ikinci alacaklılar toplantısı karar kesinleşmedikçe yapılamaz.'],
  ['İflasın ilânına mâni değildir; ilk alacaklılar toplantısı yapılamaz.', 'Masanın teşkiline mâni olur; ikinci alacaklılar toplantısı yapılabilir.', 'İflasın ilânına ve ikinci alacaklılar toplantısına mâni değildir.', 'Yalnızca iflas idaresinin satış işlemlerini durdurur.', 'İflas kararı kesinleşinceye kadar ilan edilmez.'],
  'İİK m. 164/3 uyarınca iflas kararına karşı kanun yoluna başvurulması iflasın ilânına ve masanın teşkiline mâni değildir; yalnız ikinci alacaklılar toplantısı iflas kararı kesinleşmedikçe yapılamaz.')

s('orta', 'madde', '165', [('165', (1,))],
  K('İcra ve İflas Kanunu’na göre iflasa karar verilmesinden sonra iflas davasından feragat edilmesinin sonucu nedir?'),
  ['Geçersizdir.'], ['İflası kaldırır.', 'Mahkemenin onayıyla geçerli olur.', 'İlk alacaklılar toplantısına kadar geçerlidir.', 'Alacaklıların muvafakatiyle geçerli olur.', 'Yalnızca masa yetersizse geçerli olur.'],
  'İİK m. 165/2 uyarınca iflasa karar verilmesinden sonra iflas davasından feragat geçersizdir.')

# ---------------- Kambiyo senetlerine özgü takip (m.167-176/b) ----------------
s('orta', 'madde', '167', [('167', (1,))],
  K('İcra ve İflas Kanunu’na göre alacağı aşağıdakilerden hangisine dayanan alacaklı, kambiyo senetlerine mahsus özel takip yollarına başvurabilir?'),
  ['Çek', 'Poliçe', 'Emre muharrer senet'],
  ['Adi senet', 'Kira sözleşmesi', 'Alacağın temliki sözleşmesi', 'Cari hesap ekstresi', 'Noter onaylı borç ikrarı'],
  'İİK m. 167/1 uyarınca alacağı çek, poliçe veya emre muharrer senede müstenit olan alacaklı, alacak rehinle temin edilmiş olsa bile kambiyo senetlerine özgü haciz veya iflas yoluyla takipte bulunabilir.')

s('orta', 'madde', '167/2', [('167', (2,))],
  K('İcra ve İflas Kanunu’na göre kambiyo senedine dayalı takip talebine aşağıdakilerden hangisi eklenir?'),
  ['Kambiyo senedinin aslı ile borçlu adedi kadar tasdikli örneği'], ['Yalnızca senedin aslı', 'Yalnızca senedin onaylı bir örneği', 'Senedin aslı ile iki tasdikli örneği', 'Senedin noter onaylı çevirisi', 'Senedin fotokopisi ile borçlunun adresi'],
  'İİK m. 167/2 uyarınca alacaklı takip talebine kambiyo senedinin aslını ve borçlu adedi kadar tasdikli örneğini eklemek zorundadır.')

s('orta', 'capraz-madde', '168 ve 171', [('168', (3,)), ('171', (4,))],
  'İcra ve İflas Kanunu’na göre kambiyo senetlerine mahsus haciz yoluyla takipte borç ve masraflar ödeme emrinin tebliğinden itibaren - - - - gün, iflas yoluyla takipte ise - - - - gün içinde ödenmelidir.' + SIRA,
  ['on - beş'], ['yedi - beş', 'on - yedi', 'on beş - on', 'beş - on', 'otuz - beş', 'on - on beş'],
  'İİK m. 168/2 uyarınca haciz yoluyla kambiyo takibinde ödeme süresi on gün, m. 171 uyarınca iflas yoluyla kambiyo takibinde ödeme süresi beş gündür.')

s('orta', 'madde', '168/3', [('168', (4,))],
  K('İcra ve İflas Kanunu’na göre kambiyo senetlerine mahsus haciz yoluyla takipte borçlu, takibe dayanak senedin kambiyo senedi vasfını taşımadığını nasıl ileri sürer?'),
  ['Beş gün içinde icra mahkemesine şikâyet ederek'], ['Yedi gün içinde icra mahkemesine şikâyet ederek', 'Beş gün içinde icra dairesine itiraz ederek', 'Yedi gün içinde icra dairesine itiraz ederek', 'On gün içinde icra mahkemesine şikâyet ederek', 'Beş gün içinde ticaret mahkemesine dava açarak'],
  'İİK m. 168/3 uyarınca takibin müstenidi senet kambiyo senedi vasfını haiz değilse borçlu ödeme emrinin tebliğinden itibaren beş gün içinde icra mahkemesine şikâyet etmelidir.')

s('orta', 'madde', '172', [('172', (1,))],
  K('İcra ve İflas Kanunu’na göre kambiyo senedine dayalı iflas yoluyla takipte borçlu, itiraz ve şikâyetlerini ödeme emrinin tebliğinden itibaren hangi sürede ve kime bildirir?'),
  ['Beş gün içinde icra dairesine'], ['Beş gün içinde icra mahkemesine', 'Yedi gün içinde icra dairesine', 'Beş gün içinde ticaret mahkemesine', 'Yedi gün içinde icra mahkemesine', 'On gün içinde asliye hukuk mahkemesine'],
  'İİK m. 172 uyarınca ödeme emrine itiraz veya şikâyet etmek isteyen borçlu, tebliğden itibaren beş gün içinde her türlü itiraz ve şikâyetini sebepleriyle birlikte dilekçe ile icra dairesine bildirmek zorundadır.')

s('zor', 'madde', '168/6', [('168', (7,))],
  'İcra ve İflas Kanunu’na göre kambiyo senedine dayalı haciz yolunda ödeme emri uyarınca borçlu, itiraz edilmediği ve borç ödenmediği takdirde - - - - gün içinde, itiraz edilip reddedildiği takdirde ise - - - - gün içinde mal beyanında bulunmalıdır.' + SIRA,
  ['on - üç'], ['beş - üç', 'on - yedi', 'yedi - üç', 'on - beş', 'on beş - üç', 'üç - on'],
  'İİK m. 168/6 uyarınca ödeme emrinde, itiraz edilmeyip borç ödenmezse on gün içinde, itiraz edilip reddedilirse üç gün içinde mal beyanında bulunulması ve bulunulmazsa hapisle tazyik edileceği ihtar edilir.')

s('orta', 'madde', '169', [('169', (1,))],
  K('İcra ve İflas Kanunu’na göre kambiyo senetlerine mahsus haciz yolunda borçlunun icra mahkemesine bildirdiği borca itiraz hangi icra muamelesini durdurur?'),
  ['Yalnızca satışı'], ['Bütün takip muamelelerini', 'Yalnızca haczi', 'Yalnızca mal beyanını', 'Hiçbir muameleyi', 'Yalnızca tahsili'],
  'İİK m. 169/1 uyarınca bu itiraz satıştan başka icra takip muamelelerini durdurmaz.')

s('orta', 'madde', '169/a', [('169/a', (1,))],
  K('İcra ve İflas Kanunu’na göre kambiyo takibinde borçlunun borca itirazını icra mahkemesi hâkimi hangi tür belgeyle ispat edilmişse kabul eder?'),
  ['Resmî veya imzası ikrar edilmiş belge'], ['Tanık beyanı', 'Bilirkişi raporu', 'Yemin delili', 'Herhangi bir adi yazılı belge', 'İmzası inkâr edilmiş belge'],
  'İİK m. 169/a/1 uyarınca hâkim, borcun olmadığının veya itfa veya imhal edildiğinin resmî veya imzası ikrar edilmiş bir belge ile ispatı hâlinde itirazı kabul eder.')

s('orta', 'madde', '169/a', [('169/a', (1,))],
  K('İcra ve İflas Kanunu’na göre icra mahkemesi hâkimi, kambiyo takibinde itiraz sebeplerinin tahkiki için tarafları en geç kaç gün içinde duruşmaya çağırır?'),
  ['Otuz gün'], ['Yedi gün', 'On beş gün', 'On gün', 'Kırk beş gün', 'Altmış gün'],
  'İİK m. 169/a/1 uyarınca icra mahkemesi hâkimi itiraz sebeplerinin tahkiki için iki tarafı en geç otuz gün içinde duruşmaya çağırır.')

s('zor', 'vaka-yorum', '169/a', [('169/a', (5,))],
  'Kambiyo senedine dayalı haciz takibinde icra mahkemesi borçlunun itirazını kabul etmiştir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Takip durur; alacaklının genel hükümlere göre dava açma hakkı saklıdır.'],
  ['Takip düşer ve alacak sona erer.', 'Takip iflas yoluyla devam eder.', 'Alacaklı genel mahkemede dava açamaz.', 'Senet kambiyo vasfını kaybeder.', 'Takip yalnızca haciz yoluyla sürdürülür.'],
  'İİK m. 169/a/6 uyarınca itirazın kabulü kararı ile takip durur; alacaklının genel hükümlere göre dava açmak hakkı saklıdır.')

s('akademik', 'madde', '169/a', [('169/a', (7,))],
  K('İcra ve İflas Kanunu’na göre kambiyo takibinde itirazın reddi kararına karşı istinaf yoluna başvurulmasının sonucu aşağıdakilerden hangisidir?'),
  ['Hiçbir icra muamelesini durdurmaz; ancak borçlu teminat gösterirse icra durur.'],
  ['Bütün icra muamelelerini durdurur.', 'Yalnızca satışı durdurur.', 'Yalnızca haczi durdurur.', 'Takibi kendiliğinden düşürür.', 'Ödeme emrini iptal eder.'],
  'İİK m. 169/a son fıkrası uyarınca itirazın reddi kararına karşı istinaf yoluna başvurulması hiçbir icra muamelesini durdurmaz; ancak borçlu 33. maddenin üçüncü fıkrasına göre teminat gösterirse icra durur.')

s('zor', 'madde', '170/2', [('170', (2,))],
  K('İcra ve İflas Kanunu’na göre kambiyo senedindeki imzaya itirazı ciddi gören icra mahkemesi duruşmadan önce ne yapabilir?'),
  ['Alacaklıya tebliğe gerek görmeden takibi geçici olarak durdurabilir.'],
  ['Alacaklıyı dinlemeden takibi iptal edebilir.', 'Takibi kesin olarak durdurabilir.', 'İtirazı alacaklıya tebliğ etmeden reddedebilir.', 'Senedi borçlu adına mühürletebilir.', 'Teminat almadan takibi düşürebilir.'],
  'İİK m. 170/2 uyarınca icra mahkemesi duruşmadan önce itirazı ciddi görürse alacaklıya tebliğe gerek görmeden itirazla ilgili kararına kadar icra takibinin geçici olarak durdurulmasına evrak üzerinde karar verebilir.')

s('akademik', 'capraz-madde', '168 ve 170', [('170', (3,))],
  K('İcra ve İflas Kanunu’na göre kambiyo senedindeki imzaya itiraz reddedilir ve takip geçici olarak durdurulmuşsa borçlu hangi yaptırıma uğrar?'),
  ['Alacağın yüzde yirmisinden aşağı olmamak üzere tazminata ve yüzde onu oranında para cezasına mahkûm edilir.'],
  ['Alacağın yüzde onundan aşağı olmamak üzere tazminata ve yüzde yirmisi oranında para cezasına mahkûm edilir.', 'Alacağın yüzde yirmisi oranında tazminata ve yüzde yirmisi oranında para cezasına mahkûm edilir.', 'Alacağın yüzde beşinden aşağı olmamak üzere tazminata ve yüzde onu oranında para cezasına mahkûm edilir.', 'Alacağın yüzde yirmisinden aşağı olmamak üzere tazminata ve yüzde yirmi beşi oranında para cezasına mahkûm edilir.', 'Yalnızca yüzde onu oranında para cezasına mahkûm edilir.'],
  'İİK m. 170/3 uyarınca inkâr edilen imzanın borçluya ait olduğu anlaşılır ve takip geçici durdurulmuşsa borçlu takip konusu alacağın yüzde yirmisinden aşağı olmamak üzere inkâr tazminatına ve yüzde onu oranında para cezasına mahkûm edilir.')

s('akademik', 'vaka-yorum', '170/a', [('170/a', (2,))],
  'Kambiyo senedine dayalı takipte süresinde yapılan şikâyet dolayısıyla dosya icra mahkemesine intikal etmiştir. Mahkeme, takibin müstenidi senedin kambiyo senedi vasfını taşımadığını görmüştür.\n**Buna göre mahkeme aşağıdakilerden hangisini yapabilir?**',
  ['Bunu resen dikkate alarak kambiyo takibini iptal edebilir.'],
  ['Yalnızca borçlunun talebi hâlinde takibi iptal edebilir.', 'Dosyayı ticaret mahkemesine gönderir.', 'Takibi genel haciz yoluna çevirir.', 'Alacaklıya yeni süre vererek takibi sürdürür.', 'Takibi iptal edemez, yalnızca para cezasına hükmeder.'],
  'İİK m. 170/a/2 uyarınca icra mahkemesi, müddetinde yapılan şikâyet veya itiraz dolayısıyla kendisine intikal eden işlerde senedin kambiyo senedi vasfını haiz olmadığını veya alacaklının kambiyo hukuku mucibince takip hakkına sahip bulunmadığını re’sen nazara alarak takibi iptal edebilir.')

s('zor', 'capraz-madde', '170/b', [('170/b', (1,))],
  K('İcra ve İflas Kanunu’na göre kambiyo senetlerine mahsus haciz yolu ile takipte, bu fasıl hükümlerine aykırı olmadıkça genel haciz yoluyla takibe ilişkin hangi maddeler uygulanır?'),
  ['62 ilâ 72. maddeler'], ['58 ilâ 61. maddeler', '73 ilâ 77. maddeler', '62 ilâ 66. maddeler', '67 ilâ 69. maddeler', '100 ilâ 110. maddeler'],
  'İİK m. 170/b uyarınca 61. maddenin ikinci ila beşinci fıkraları ve 62 ilâ 72. maddeler (itiraz, itirazın iptali, menfi tespit ve istirdat hükümleri dâhil) bu fasıl hükümlerine aykırı olmadıkça kambiyo senetlerine mahsus haciz yoluyla takipte de uygulanır.')

s('orta', 'madde', '173', [('173', (1, 3))],
  'Kambiyo senedine dayalı iflas takibinde borçlu, ödeme emrinde yazılı müddetin geçmesinden sonra borcu ödediğine dair resmî bir belge ibraz etmiştir.\n**Buna göre İcra ve İflas Kanunu m. 173 uyarınca aşağıdakilerden hangisi doğrudur?**',
  ['İflas yolu ile takip talebi ve iflas davası düşer.'], ['İflas kararı yine verilir.', 'Borçlu para cezasına mahkûm edilir.', 'Dava devam eder ancak iflas ertelenir.', 'Mahkeme yeni bir mühlet verir.', 'Dosya icra mahkemesine devredilir.'],
  'İİK m. 173/4 uyarınca borçlu ödeme emrinde yazılı müddetin geçmesinden sonra borcu ödediğine dair resmî belge ibraz ederse iflas yolu ile takip talebi ve iflas davası düşer.')

s('orta', 'madde', '173/2', [('173', (2,))],
  K('İcra ve İflas Kanunu’na göre kambiyo takibinde iflas talebinin ilanından itibaren diğer alacaklılar kaç gün içinde davaya müdahale veya itiraz edebilir?'),
  ['On beş gün'], ['Yedi gün', 'Otuz gün', 'On gün', 'Beş gün', 'Bir ay'],
  'İİK m. 173/2 uyarınca iflas talebinin ilanından itibaren on beş gün içinde diğer alacaklılar davaya müdahale veya itiraz ederek iflası gerektiren bir hâl bulunmadığını ileri sürebilirler.')

s('orta', 'madde', '175', [('175', (1,))],
  K('İcra ve İflas Kanunu’na göre iflas takibine itiraz etmemesi yüzünden borçlu olmadığı bir parayı ödeyen kimse bu parayı geri almak için hangi davayı açabilir?'),
  ['İstirdat davası'], ['Menfi tespit davası', 'İtirazın iptali davası', 'Tazminat davası', 'Alacak davası', 'İhalenin feshi davası'],
  'İİK m. 175 uyarınca iflas takibine itiraz etmemesi yüzünden borçlu olmadığı parayı ödeyen kimse 72. madde uyarınca geri almak hakkını haizdir; bu istirdat davasıdır.')

s('zor', 'vaka-yorum', '176/b', [('176/b', (2,))],
  'İcra ve İflas Kanunu’na göre bir bono ile takip edilen borçlular arasında iflasa tabi olmayan bir kişi de bulunmaktadır. Alacaklı iflasa tabi olanlar aleyhine iflas, tabi olmayanlar aleyhine haciz yoluna gitmek istemektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['İki ayrı takip talebi verir; birine senedin tasdikli sureti eklenir.'],
  ['Tek talepte hem haciz hem iflas ister.', 'Yalnızca haciz yolunu seçerek tek talep verir.', 'İki talebe de senedin aslını ekler.', 'Yalnızca iflasa tabi borçlulara karşı takip yapar.', 'İcra mahkemesinden ayrıca izin alır.'],
  'İİK m. 176/b/2 uyarınca bu hâlde alacaklı bu yollara mahsus ayrı iki takip talebinde bulunmak zorundadır; taleplerden birine kambiyo senedinin icra memuru tarafından tasdik edilmiş bir sureti eklenir.')

# ---------------- Doğrudan iflas, iflasın etkileri (m.177-195) ----------------
s('zor', 'madde', '177', [('177', (1, 2, 3))],
  K('İcra ve İflas Kanunu’na göre alacaklı, aşağıdaki hâllerden hangilerinde evvelce takibe hacet kalmaksızın iflasa tabi borçlunun iflasını isteyebilir?'),
  ['Borçlunun ödemelerini tatil etmesi', 'Borçlunun taahhütlerinden kurtulmak maksadıyla kaçması', 'Haciz yoluyla yapılan takip sırasında borçlunun mallarını saklaması'],
  ['Borçlunun ödeme emrine itiraz etmesi', 'Borçlunun taksit sözleşmesini ihlal etmesi', 'Borçlunun ihale bedelini yatırmaması', 'Borçlunun mal beyanında bulunmaması', 'Borçlunun senedi kabul etmemesi'],
  'İİK m. 177 uyarınca malum yerleşim yerinin olmaması, taahhütlerden kurtulmak için kaçma, hileli muameleler veya haciz sırasında mal saklama ile ödemelerin tatil edilmesi hâllerinde alacaklı takipsiz iflas isteyebilir.')

s('orta', 'madde', '178/1', [('178', (1,))],
  K('İcra ve İflas Kanunu’na göre iflasa tabi borçlu, kendi iflasını isterken talebine hangi belgeyi eklemek zorundadır?'),
  ['Bütün aktif ve pasifi ile alacaklıların isim ve adreslerini gösteren mal beyanını'],
  ['Konkordato ön projesini', 'Son üç yılın vergi beyannamelerini', 'Bağımsız denetim raporunu', 'Alacaklıların muvafakatnamesini', 'Ticaret sicili gazetesi örneğini'],
  'İİK m. 178/1 uyarınca borçlu, iflas talebine bütün aktif ve pasifi ile alacaklılarının isim ve adreslerini gösteren mal beyanını eklemek zorundadır; bu belge ibraz edilmedikçe iflasa karar verilemez.')

s('zor', 'vaka-yorum', '178/3', [('178', (3,))],
  'İflasa tabi bir borçlu aleyhine alacaklılardan birinin haciz yoluyla takibi sonucunda yapılan haciz borçlunun yarı mevcudunun elinden çıkmasına yol açmış, kalan mal ise bir sene içinde vadesi gelecek borçlara yetmemektedir.\n**Buna göre borçlunun durumu aşağıdakilerden hangisidir?**',
  ['Derhâl aczini bildirerek iflasını istemeye mecburdur.'],
  ['İflas talebinde bulunmak zorunda değildir.', 'Yalnızca konkordato talep edebilir.', 'Altı ay içinde iflas istemelidir.', 'İcra müdürü resen iflasını ister.', 'Alacaklılar toplantısının kararını beklemelidir.'],
  'İİK m. 178/3 uyarınca haciz borçlunun yarı mevcudunun elinden çıkmasına sebep olup kalanı muaccel ve vadesi bir sene içinde dolacak borçları ödemeye yetmiyorsa borçlu derhâl aczini bildirerek iflasını istemeye mecburdur.')

s('orta', 'madde', '179', [('179', (1,))],
  K('İcra ve İflas Kanunu’na göre aktiflerin muhtemel satış fiyatları üzerinden düzenlenen ara bilançoya göre borca batık olduğu mahkemece tespit edilen bir sermaye şirketi hakkında hangi sonuç doğar?'),
  ['Önceden takibe hacet kalmaksızın iflasına karar verilir.'],
  ['Önce haciz yoluyla takip yapılması gerekir.', 'Ödeme emri tebliği zorunludur.', 'Konkordato mühleti kendiliğinden başlar.', 'Yalnızca tasfiye memuru atanır.', 'İflas kararı yönetim kurulunun onayına bağlıdır.'],
  'İİK m. 179 uyarınca sermaye şirketleri ve kooperatiflerin, ara bilançoya göre borca batık olduğu beyan edilip mahkemece tespit edilirse önceden takibe hacet kalmaksızın iflasına karar verilir.')

s('orta', 'madde', '182', [('182', (0,))],
  K('İcra ve İflas Kanunu’na göre aşağıdakilerden hangileri mahkemenin iflasın kaldırılmasına karar vermesini sağlar?'),
  ['Bütün alacaklıların taleplerini geri aldıklarına dair beyanname', 'Bütün alacakların itfa olunduğunu gösteren vesika', 'Konkordatonun tasdik edilmesi'],
  ['Borçlunun yeni bir işletme açması', 'İflas idaresinin talebi', 'İlk alacaklılar toplantısının kararı', 'Alacaklıların çoğunluğunun muvafakati', 'Borçlunun mal varlığını yeniden kazanması'],
  'İİK m. 182/1 uyarınca borçlu bütün alacaklılarının taleplerini geri aldıklarına dair beyanname veya tekmil alacakların itfa olunduğuna dair vesika gösterirse yahut konkordato tasdik edilirse mahkeme iflasın kalkmasına karar verir.')

s('orta', 'madde', '182/2', [('182', (1,))],
  K('İcra ve İflas Kanunu’na göre iflasın kaldırılmasına ilişkin hükme karşı tebliğ tarihinden itibaren kaç hafta içinde istinaf yoluna başvurulabilir?'),
  ['İki hafta'], ['Bir hafta', 'Üç hafta', 'Dört hafta', 'Altı hafta', 'On gün'],
  'İİK m. 182/2 uyarınca iflasın kaldırılması hakkında verilen hükme karşı tebliğ tarihinden itibaren iki hafta içinde istinaf yoluna başvurulabilir.')

s('zor', 'madde', '185', [('185', (0,))],
  K('İcra ve İflas Kanunu’na göre üzerinde rehin bulunan mallar iflasta nasıl işlem görür?'),
  ['Rehin sahibinin rüçhanı saklı kalmak üzere masaya girer ve iflas idaresince paraya çevrilir.'],
  ['Masaya girmez ve rehin sahibine iade edilir.', 'İlk alacaklılar toplantısına kadar satılamaz.', 'İcra dairesince ayrıca satılır.', 'Rüçhan hakkı sona ererek masaya girer.', 'Borçluya geri verilir.'],
  'İİK m. 185/1 uyarınca üzerinde rehin bulunan mallar rehin sahibi alacaklının rüçhan hakkı mahfuz kalmak suretiyle masaya girer ve iflas idaresi tarafından en yakın ve münasip zamanda paraya çevrilir.')

s('orta', 'madde', '191', [('191', (0,))],
  K('İcra ve İflas Kanunu’na göre borçlunun iflas açıldıktan sonra masaya ait mallar üzerindeki tasarrufları alacaklılara karşı ne sonuç doğurur?'),
  ['Hükümsüzdür.'], ['Geçerlidir.', 'İflas idaresinin onayıyla geçerli olur.', 'İcra mahkemesi kararıyla geçerli olur.', 'Üçüncü kişi iyi niyetliyse her hâlde geçerlidir.', 'İlk alacaklılar toplantısında onaylanırsa geçerlidir.'],
  'İİK m. 191/1 uyarınca borçlunun iflas açıldıktan sonra masaya ait mallar üzerinde her türlü tasarrufu alacaklılara karşı hükümsüzdür.')

s('zor', 'vaka-yorum', '192', [('192', (0,))],
  'Bir kişi, iflasın ilanından önce müflise ödeme yapmıştır ve iflastan haberi yoktur.\n**Buna göre bu kişi hakkında aşağıdakilerden hangisi doğrudur?**',
  ['Borcundan kurtulur.'], ['Masaya yeniden ödeme yapmak zorundadır.', 'Ödeme yalnızca masaya giren kısım için geçerli olur.', 'Ödeme iflas idaresince iade edilir.', 'Ödeme alacaklılara karşı hükümsüzdür.', 'Borcun yarısından kurtulur.'],
  'İİK m. 192 uyarınca iflasın ilanından evvel müflise ödemede bulunan borçlu iflastan haberi yoksa borcundan kurtulur.')

s('zor', 'capraz-madde', '193', [('193', (1, 2))],
  'İcra ve İflas Kanunu’na göre iflasın açılması, borçlu aleyhinde haciz yoluyla yapılan takipleri - - - - ; iflas kararının kesinleşmesiyle bu takipler - - - - .' + SIRA,
  ['durdurur - düşer'], ['düşürür - durur', 'durdurur - kalkar', 'durdurmaz - düşer', 'durdurur - devam eder', 'kaldırır - düşer', 'durdurur - iptal edilir'],
  'İİK m. 193/1-2 uyarınca iflasın açılması haciz yoluyla yapılan takipleri durdurur, iflas kararının kesinleşmesi ile bu takipler düşer.')

s('akademik', 'vaka-yorum', '193/4', [('193', (4,))],
  'Rehnin paraya çevrilmesi yoluyla başlayan bir takip sürerken borçlunun iflasına karar verilmiştir.\n**Buna göre bu takip bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Takibe iflastan sonra da iflas masasına karşı devam edilir.'],
  ['Takip iflasla birlikte düşer.', 'Takip iflas sonuna kadar durur.', 'Takip iflas idaresine devredilip yeniden başlatılır.', 'Takip yalnızca masanın izniyle sürer.', 'Takip haciz yoluna çevrilir.'],
  'İİK m. 193/5 uyarınca rehnin paraya çevrilmesi yoluyla yapılan takiplere iflastan sonra da takip alacaklıları tarafından iflas masasına karşı devam edilir ve satış bedeli 151. maddeye göre paylaştırılır.')

# ---------------- Konkordato (m.285-299) ----------------
s('orta', 'madde', '285/3', [('285', (3,))],
  K('İcra ve İflas Kanunu’na göre iflasa tabi olmayan borçlunun konkordato talebi hangi mahkemeye yapılır?'),
  ['Borçlunun yerleşim yerindeki asliye ticaret mahkemesine'],
  ['Borçlunun muamele merkezindeki asliye ticaret mahkemesine', 'Borçlunun yerleşim yerindeki asliye hukuk mahkemesine', 'Borçlunun yerleşim yerindeki icra mahkemesine', 'Alacaklının yerleşim yerindeki asliye ticaret mahkemesine', 'Borçlunun yerleşim yerindeki sulh hukuk mahkemesine'],
  'İİK m. 285/4 uyarınca yetkili ve görevli mahkeme, iflasa tabi olmayan borçlu için yerleşim yerindeki asliye ticaret mahkemesidir; iflasa tabi borçlu için 154. maddedeki yerdeki asliye ticaret mahkemesi yetkilidir.')

s('zor', 'madde', '286', [('286', (2, 4, 5))],
  K('İcra ve İflas Kanunu’na göre borçlunun konkordato talebine eklemesi gereken belgeler aşağıdakilerden hangileridir?'),
  ['Konkordato ön projesi', 'Alacaklıları, alacak miktarlarını ve imtiyaz durumlarını gösteren liste', 'Teklife göre alacaklıların eline geçecek miktar ile iflas hâlinde geçebilecek muhtemel miktarı karşılaştıran tablo'],
  ['Alacaklıların çoğunluğunun muvafakat belgesi', 'Borçlunun mal beyanı', 'Banka teminat mektubu', 'Kefillerin yazılı taahhüdü', 'Komiser tarafından düzenlenen ara rapor'],
  'İİK m. 286 uyarınca konkordato talebine konkordato ön projesi, malvarlığını gösteren belgeler, alacaklı listesi, alacaklıların eline geçecek miktar ile iflas hâlindeki muhtemel miktarı karşılaştıran tablo ve denetim raporu eklenir.')

s('akademik', 'madde', '287/4', [('287', (4,))],
  'İcra ve İflas Kanunu’na göre geçici mühlet - - - - dır; mahkeme en fazla - - - - daha uzatabilir ve geçici mühletin toplam süresi - - - - geçemez.' + SIRA,
  ['üç ay - iki ay - beş ay'], ['iki ay - bir ay - üç ay', 'üç ay - üç ay - altı ay', 'üç ay - iki ay - dört ay', 'bir ay - iki ay - üç ay', 'altı ay - iki ay - sekiz ay', 'üç ay - bir ay - dört ay'],
  'İİK m. 287/4 uyarınca geçici mühlet üç aydır; mahkeme en fazla iki ay daha uzatabilir ve toplam süre beş ayı geçemez.')

s('orta', 'madde', '287/6', [('287', (6,))],
  K('İcra ve İflas Kanunu’na göre geçici mühlet talebinin kabulüne ilişkin karara karşı kanun yolları bakımından aşağıdakilerden hangisi doğrudur?'),
  ['Kanun yoluna başvurulamaz.'], ['İki hafta içinde istinaf yoluna başvurulabilir.', 'Yedi gün içinde istinaf yoluna başvurulabilir.', 'Temyiz yoluna başvurulabilir.', 'Aynı mahkemeye itiraz edilebilir.', 'Yalnızca komiser kanun yoluna başvurabilir.'],
  'İİK m. 287/6 uyarınca geçici mühlet talebinin kabulü, geçici komiser görevlendirilmesi, geçici mühletin uzatılması ve tedbirlere ilişkin kararlara karşı kanun yoluna başvurulamaz.')

s('zor', 'madde', '288/2', [('288', (2,))],
  K('İcra ve İflas Kanunu’na göre geçici mühlet kararının ilanında alacaklıların, konkordato mühleti verilmesini gerektiren bir hâl bulunmadığını ileri sürerek itiraz edebilecekleri süre nedir?'),
  ['İlandan itibaren yedi günlük kesin süre'], ['İlandan itibaren on beş günlük süre', 'İlandan itibaren otuz günlük süre', 'İlandan itibaren üç günlük kesin süre', 'İlandan itibaren on günlük süre', 'İlandan itibaren iki haftalık süre'],
  'İİK m. 288/2 uyarınca ilanda alacaklıların ilandan itibaren yedi günlük kesin süre içinde dilekçeyle itiraz ederek konkordato mühleti verilmesini gerektiren bir hâl bulunmadığını ileri sürebilecekleri belirtilir.')

s('orta', 'madde', '289', [('289', (3, 5))],
  'İcra ve İflas Kanunu’na göre konkordatonun başarıya ulaşmasının mümkün olduğu anlaşılırsa borçluya - - - - kesin mühlet verilir; güçlük arz eden özel durumlarda bu mühlet komiserin gerekçeli raporu ve talebi üzerine en çok - - - - uzatılabilir.' + SIRA,
  ['bir yıllık - altı ay'], ['altı aylık - üç ay', 'iki yıllık - bir yıl', 'bir yıllık - bir yıl', 'bir yıllık - üç ay', 'altı aylık - altı ay', 'üç aylık - altı ay'],
  'İİK m. 289 uyarınca kesin mühlet bir yıldır ve özel durumlarda komiserin gerekçeli raporu ve talebi üzerine mahkemece altı aya kadar uzatılabilir.')

s('zor', 'madde', '289/6', [('289', (5,))],
  K('İcra ve İflas Kanunu’na göre kesin mühletin uzatılması talebi ne zaman yapılmalıdır?'),
  ['Kesin mühletin sona ermesinden önce'], ['Kesin mühletin sona ermesinden sonraki on gün içinde', 'Kesin mühletin ilk ayında', 'Alacaklılar kurulunun toplanmasından sonra', 'Konkordatonun tasdikinden önce', 'Komiserin raporundan bir ay sonra'],
  'İİK m. 289/6 uyarınca her iki hâlde de uzatma talebi kesin mühletin sona ermesinden önce yapılır ve uzatma kararı vermeden önce varsa alacaklılar kurulunun da görüşü alınır.')

s('akademik', 'madde', '289/5', [('289', (4,))],
  K('İcra ve İflas Kanunu’na göre mahkemece oluşturulabilecek alacaklılar kurulu bakımından aşağıdakilerden hangisi doğrudur?'),
  ['Yedi alacaklıyı geçmemek, ücret takdir edilmemek ve tek sayıda olmak kaydıyla oluşturulur.'],
  ['Beş alacaklıyı geçmemek ve çift sayıda olmak kaydıyla oluşturulur.', 'On alacaklıyı geçmemek ve ücretli olmak kaydıyla oluşturulur.', 'Yedi alacaklıyı geçmemek ve çift sayıda olmak kaydıyla oluşturulur.', 'Dokuz alacaklıdan az olmamak kaydıyla oluşturulur.', 'Yalnızca rehinli alacaklılardan oluşturulur.'],
  'İİK m. 289/5 uyarınca alacaklılar kurulu yedi alacaklıyı geçmemek, herhangi bir ücret takdir edilmemek ve tek sayıda olmak kaydıyla oluşturulabilir; kurul her ay en az bir kere toplanır.')

s('orta', 'madde', '290', [('290', (3, 4, 7))],
  K('İcra ve İflas Kanunu’na göre aşağıdakilerden hangileri konkordato komiserinin görevleri arasındadır?'),
  ['Konkordato projesinin tamamlanmasına katkıda bulunmak', 'Borçlunun faaliyetlerine nezaret etmek', 'Alacaklılar kurulunu konkordatonun seyri hakkında düzenli aralıklarla bilgilendirmek'],
  ['Konkordato projesini tasdik etmek', 'Borçlunun yerine tüm işletme kararlarını almak', 'Alacakları kesin olarak tespit etmek', 'Borçlunun malvarlığını satmak', 'Konkordato talebinin reddine karar vermek'],
  'İİK m. 290/2 uyarınca komiserin görevleri arasında konkordato projesinin tamamlanmasına katkıda bulunmak, borçlunun faaliyetlerine nezaret etmek, alacaklılar kurulunu düzenli bilgilendirmek ve mahkemece verilen diğer görevleri yapmak bulunur; tasdik ve ret kararı mahkemeye aittir.')

s('zor', 'madde', '290/son', [('290', (11,))],
  K('İcra ve İflas Kanunu’na göre komiserin konkordatoya ilişkin işlemleri ile ilgili şikâyetler hangi merci tarafından nasıl karara bağlanır?'),
  ['Asliye ticaret mahkemesi tarafından kesin olarak'], ['İcra mahkemesi tarafından kesin olarak', 'Asliye ticaret mahkemesi tarafından, karar istinafa tabi olmak üzere', 'Asliye hukuk mahkemesi tarafından kesin olarak', 'Bölge adliye mahkemesi tarafından kesin olarak', 'Sulh hukuk mahkemesi tarafından kesin olarak'],
  'İİK m. 290/3 uyarınca komiserin konkordatoya ilişkin işlemleri ile ilgili şikâyetler asliye ticaret mahkemesi tarafından kesin olarak karara bağlanır.')

s('orta', 'vaka-yorum', '291', [('291', (1,))],
  'Konkordato talebi ile amaçlanan iyileşmenin kesin mühletin sona ermesinden önce gerçekleştiği komiserin yazılı raporuyla mahkemeye bildirilmiştir.\n**Buna göre mahkeme ne yapar?**',
  ['Resen kesin mühleti kaldırarak konkordato talebinin reddine karar verir.'], ['Konkordatoyu tasdik eder.', 'Borçlunun iflasına karar verir.', 'Kesin mühleti bir yıl uzatır.', 'Alacaklılar kurulunun kararını bekler.', 'Mühleti geçici mühlete çevirir.'],
  'İİK m. 291/1 uyarınca iyileşmenin kesin mühlet sona ermeden gerçekleştiğinin komiserin yazılı raporuyla bildirilmesi üzerine mahkeme resen kesin mühleti kaldırarak konkordato talebinin reddine karar verir.')

s('zor', 'madde', '292', [('292', (2, 3, 4))],
  K('İcra ve İflas Kanunu’na göre iflasa tabi borçlu bakımından kesin mühletten sonra aşağıdaki hâllerden hangilerinde mahkeme konkordato talebinin reddine ve borçlunun iflasına resen karar verir?'),
  ['Malvarlığının korunması için iflasın açılması gerekiyorsa', 'Konkordatonun başarıya ulaşamayacağı anlaşılıyorsa', 'Borçlunun alacaklıları zarara uğratma amacıyla hareket ettiği anlaşılıyorsa'],
  ['Alacaklıların çoğunluğu konkordatoya karşı çıkarsa', 'Borçlu konkordato projesinde değişiklik yaparsa', 'Komiser görevinden çekilirse', 'Alacaklılar kurulu toplanamazsa', 'Kesin mühletin ilk ayı dolarsa'],
  'İİK m. 292/1 uyarınca iflasa tabi borçlu bakımından malvarlığının korunması için iflas gerekmesi, konkordatonun başarıya ulaşamayacağının anlaşılması ve borçlunun alacaklıları zarara uğratma amacıyla hareket etmesi gibi hâllerde mahkeme komiser raporu üzerine iflasa resen karar verir.')

s('akademik', 'vaka-yorum', '292/2', [('292', (6,))],
  'İflasa tabi olmayan bir borçlunun kesin mühleti içinde konkordatonun başarıya ulaşamayacağı anlaşılmıştır.\n**Buna göre mahkeme aşağıdakilerden hangisini yapar?**',
  ['Kesin mühleti kaldırarak konkordato talebinin reddine karar verir; iflasa hükmetmez.'],
  ['Kesin mühleti kaldırır ve borçlunun iflasına karar verir.', 'Kesin mühleti altı ay uzatır.', 'Konkordatoyu kısmen tasdik eder.', 'Dosyayı icra mahkemesine gönderir.', 'Borçluya yeni bir geçici mühlet verir.'],
  'İİK m. 292/2 uyarınca iflasa tabi olmayan borçlu bakımından 292/1 (b) ve (c) hâllerinin gerçekleşmesi durumunda mahkeme kesin mühleti kaldırarak yalnızca konkordato talebinin reddine karar verir.')

s('orta', 'madde', '293/2', [('293', (2,))],
  'İcra ve İflas Kanunu’na göre hakkında iflas kararı verilmeyen borçlunun konkordato talebinin reddi kararına karşı tebliğden itibaren - - - - içinde istinaf yoluna başvurulabilir; bölge adliye mahkemesinin kararı - - - - dir.' + SIRA,
  ['iki hafta - kesin'], ['yedi gün - kesin', 'iki hafta - temyize tabi', 'on gün - kesin', 'bir ay - kesin', 'iki hafta - itiraza tabi', 'yedi gün - temyize tabi'],
  'İİK m. 293/2 uyarınca konkordato talebinin reddi kararına karşı tebliğden itibaren iki hafta içinde istinaf yoluna başvurulabilir ve bölge adliye mahkemesinin kararı kesindir.')

s('zor', 'madde', '294', [('294', (2,))],
  K('İcra ve İflas Kanunu’na göre kesin mühlet içinde borçlu aleyhine hangi alacaklar için haciz yoluyla takip yapılabilir?'),
  ['206. maddenin birinci sırasında yazılı imtiyazlı alacaklar'], ['206. maddenin ikinci sırasında yazılı imtiyazlı alacaklar', 'Bütün imtiyazlı alacaklar', 'Rehinle temin edilmemiş alacaklar', 'Kambiyo senedine dayalı alacaklar', 'İlama bağlanmış alacaklar'],
  'İİK m. 294/2 uyarınca kesin mühlet içinde hiçbir takip yapılamaz; yalnız 206. maddenin birinci sırasında yazılı imtiyazlı alacaklar için haciz yoluyla takip yapılabilir.')

s('zor', 'madde', '294/3', [('294', (3,))],
  K('İcra ve İflas Kanunu’na göre tasdik edilen konkordato projesi aksine hüküm içermedikçe kesin mühlet tarihinden itibaren rehinle temin edilmemiş alacaklara faiz bakımından aşağıdakilerden hangisi uygulanır?'),
  ['Faiz işlemesi durur.'], ['Faiz yarı oranda işler.', 'Faiz yalnızca geçici mühlet boyunca durur.', 'Faiz işlemeye devam eder.', 'Faiz yalnızca imtiyazlı alacaklara işler.', 'Faiz mühletin sonunda toptan tahakkuk eder.'],
  'İİK m. 294/3 uyarınca tasdik edilen konkordato projesi aksine hüküm içermedikçe kesin mühlet tarihinden itibaren rehinle temin edilmemiş her türlü alacağa faiz işlemesi durur.')

s('zor', 'vaka-yorum', '295', [('295', (1,))],
  'Kesin mühlet sürerken rehinli bir alacaklı, rehnin paraya çevrilmesi yoluyla takip yapmak istemektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Takip başlatılabilir veya sürdürülebilir; ancak rehinli malın satışı gerçekleştirilemez.'],
  ['Takip başlatılamaz ve devam eden takipler durur.', 'Takip sürdürülür ve rehinli mal satılabilir.', 'Yalnızca haciz yoluyla takip yapılabilir.', 'Takip yalnızca komiserin izniyle başlatılabilir.', 'Takip sürdürülür ve muhafaza tedbirleri alınabilir.'],
  'İİK m. 295/1 uyarınca mühlet sırasında rehinle temin edilmiş alacaklar nedeniyle rehnin paraya çevrilmesi yoluyla takip başlatılabilir veya devam edilebilir; ancak bu takip nedeniyle muhafaza tedbirleri alınamaz ve rehinli malın satışı gerçekleştirilemez.')

s('zor', 'vaka-yorum', '296', [('296', (1,))],
  'Borçlunun işletmesinin devamı için önem arz eden bir sözleşmede, borçlunun konkordato talebinde bulunmasının haklı fesih sebebi sayılacağı yazılıdır. Borçlu konkordato talebinde bulunmuştur.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Sözleşme, borçlunun konkordatoya başvurduğu gerekçesiyle sona erdirilemez.'],
  ['Fesih hükmü uygulanır ve sözleşme sona erer.', 'Fesih için komiserin onayı yeterlidir.', 'Fesih yalnızca alacaklılar kurulunun izniyle yapılabilir.', 'Sözleşme kendiliğinden yenilenir.', 'Fesih hükmü yalnızca kesin mühlette uygulanmaz.'],
  'İİK m. 296/1 uyarınca bu tür fesih veya muacceliyet kayıtları borçlunun konkordato yoluna başvurması durumunda uygulanmaz ve sözleşme, borçlunun konkordatoya başvurduğu gerekçesiyle sona erdirilemez.')

s('zor', 'madde', '296/2', [('296', (2,))],
  K('İcra ve İflas Kanunu’na göre borçlu, konkordatonun amacına ulaşmasını engelleyen aşırı külfetli sürekli borç ilişkilerini hangi koşullarla feshedebilir?'),
  ['Komiserin uygun görüşü ve mahkemenin izniyle'], ['Alacaklılar kurulunun oybirliğiyle', 'Yalnızca komiserin izniyle', 'Yalnızca mahkemenin resen kararıyla', 'Alacaklıların çoğunluğunun onayıyla', 'Karşı tarafın yazılı rızasıyla'],
  'İİK m. 296/2 uyarınca borçlu, bu tür sürekli borç ilişkilerini komiserin uygun görüşü ve mahkemenin izniyle herhangi bir zamanda sona erecek şekilde feshedebilir; ödenecek tazminat konkordato projesine tabi olur.')

s('orta', 'madde', '297', [('297', (2,))],
  K('İcra ve İflas Kanunu’na göre borçlu, mühlet kararından itibaren mahkemenin izni dışında aşağıdakilerden hangilerini yapamaz?'),
  ['Rehin tesis etmek', 'Kefil olmak', 'İvazsız tasarrufta bulunmak', 'İşletmenin devamı için önem arz eden taşınırını devretmek'],
  ['Komiserin raporuna itiraz etmek', 'Alacaklılar kuruluna başvurmak', 'Ticari defter tutmak', 'Komiserin çağrısı üzerine açıklama yapmak', 'Mahkemeye dilekçe vermek'],
  'İİK m. 297/2 uyarınca borçlu mahkemenin izni dışında mühlet kararından itibaren rehin tesis edemez, kefil olamaz, ivazsız tasarrufta bulunamaz; taşınmazını, işletmenin devamı için önem arz eden taşınırını ve devamlı tesisatını devredemez ve takyit edemez.')

s('orta', 'vaka-yorum', '297/2', [('297', (2,))],
  'Konkordato mühleti içinde borçlu, mahkemenin izni olmaksızın taşınmazı üzerinde rehin tesis etmiştir.\n**Buna göre bu işlem hakkında aşağıdakilerden hangisi doğrudur?**',
  ['Yapılan işlem hükümsüzdür.'], ['İşlem geçerlidir ancak komisere bildirilmelidir.', 'İşlem alacaklılar kurulunun onayıyla geçerli olur.', 'İşlem iptal davasına tabidir.', 'İşlem yalnızca iyi niyetsiz üçüncü kişilere karşı geçersizdir.', 'İşlem geçici olarak askıdadır.'],
  'İİK m. 297/2 uyarınca mahkemenin izni dışında yapılan rehin tesisi gibi işlemler hükümsüzdür.')

s('orta', 'madde', '298/3', [('298', (3,))],
  K('İcra ve İflas Kanunu’na göre rehinli malların kıymet takdirine karşı ilgililer kaç gün içinde mahkemeden yeniden kıymet takdiri isteyebilir?'),
  ['Yedi gün'], ['On beş gün', 'Üç gün', 'On gün', 'Otuz gün', 'Beş gün'],
  'İİK m. 298/3 uyarınca ilgililer yedi gün içinde ve masrafını önceden vermek kaydıyla mahkemeden rehinli malların kıymetini yeniden takdir etmesini isteyebilirler.')

s('orta', 'madde', '299', [('299', (1,))],
  K('İcra ve İflas Kanunu’na göre komiser tarafından yapılan ilânla alacaklılar, ilân tarihinden itibaren kaç gün içinde alacaklarını bildirmeye davet olunur?'),
  ['On beş gün'], ['Yedi gün', 'Otuz gün', 'On gün', 'Beş gün', 'Bir ay'],
  'İİK m. 299 uyarınca alacaklılar komiser tarafından yapılacak ilânla ilân tarihinden itibaren onbeş gün içinde alacaklarını bildirmeye davet olunur.')

s('zor', 'madde', '299', [('299', (1,))],
  K('İcra ve İflas Kanunu’na göre alacağını süresinde bildirmeyen alacaklı hakkında aşağıdakilerden hangisi doğrudur?'),
  ['Bilançoda kayıtlı olmadıkça konkordato projesinin müzakerelerine kabul edilmez.'],
  ['Alacağı kesin olarak düşer.', 'Alacağı yarı oranında konkordatoya dâhil edilir.', 'Müzakerelere her hâlde kabul edilir.', 'Alacağı Hazineye geçer.', 'Konkordato tasdikinden sonra yeniden bildirim yapabilir.'],
  'İİK m. 299 uyarınca ilânda, alacaklarını bildirmeyen alacaklıların bilançoda kayıtlı olmadıkça konkordato projesinin müzakerelerine kabul edilmeyecekleri ihtarı yazılır.')

# ---------------- Çıktı ----------------
ids = [q['id'] for q in OUT]
assert len(ids) == len(set(ids))
json.dump(OUT, open('d:/Yazılım/657astro/src/data/gys-sorular-ozgun-icra-iik-b.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(OUT))
