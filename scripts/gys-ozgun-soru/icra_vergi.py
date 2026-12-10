# 488 Damga Vergisi Kanunu ve 3065 KDV Kanunu soruları (icra:vergi-harc)
import json
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
exec(compile(open(D + 'gece-a-02-lib.py', encoding='utf-8').read(), 'lib', 'exec'))

_alinti0 = alinti
def alinti(kod, no, idxs=(0,)):
    # kaynak metindeki olası orta çizgi (–) alıntıda kısa tireye çevrilir (uzun tire yasağı)
    import re as _re
    d = mev(kod)
    m = next(x for x in d['maddeler'] if x['no'] == no)
    parts = []
    for i in idxs:
        f = m['fikralar'][i]
        f = re.sub(r'^Madde\s+.*?\s[\u2014\u2013-]\s+', '', f, count=1)
        f = re.sub(r'^\((?:De[gğ]i[sş]ik|Ek|Mülga)[^)]*\)\s*', '', f)
        parts.append(f.strip().replace('\u2013', '-').replace('\u2014', '-'))
    return ' '.join(parts)

_n = [0]
def S(kod, sev, tur, mno, nos, soru, dogru, yanlis, acik):
    _n[0] += 1
    ad = 'Damga Vergisi Kanunu' if kod == '488' else 'Katma Değer Vergisi Kanunu'
    lbl = f'{kod} s. {ad} m. {mno}'
    ms = []
    for n, _ in nos:
        if n not in ms:
            ms.append(n)
    Q('icra-vergi-%03d' % (_n[0] + 100), kod, 'icra:vergi-harc', 'icra', sev, tur, lbl,
      [(kod, n) for n in ms], nos, soru, dogru, yanlis, acik)

# parti 90 civarına indirilir: elenen sıra numaraları (dosyadaki yazım sırası)
_ATLA = {52, 53, 58, 60, 61, 62, 70, 71, 72, 75, 76, 79, 81, 84, 85, 87, 91, 92, 95, 98, 101, 102, 105, 108, 109, 111, 113, 117, 121, 123, 127, 128, 129}
_c = [0]
def d(*a):
    _c[0] += 1
    if _c[0] not in _ATLA: S('488', *a)
def k(*a):
    _c[0] += 1
    if _c[0] not in _ATLA: S('3065', *a)

# ---------------- 488 DAMGA VERGİSİ KANUNU ----------------
d('kolay', 'madde', '9', [('9', (0,))],
  '**488 sayılı Damga Vergisi Kanunu m. 9 uyarınca hangi tabloda yazılı kağıtlar Damga Vergisinden müstesnadır?**',
  ['(2) sayılı tabloda yazılı kağıtlar'],
  ['(1) sayılı tabloda yazılı kağıtlar', '(3) sayılı tabloda yazılı kağıtlar', '(4) sayılı tabloda yazılı kağıtlar', 'Ek (1) sayılı tabloda yazılı kağıtlar', '(5) sayılı tabloda yazılı kağıtlar'],
  '488 sayılı Kanun m. 1 uyarınca (1) sayılı tabloda yazılı kağıtlar Damga Vergisine tabidir; m. 9 uyarınca (2) sayılı tabloda yazılı kağıtlar ise Damga Vergisinden müstesnadır.')

d('orta', 'madde', '1/2', [('1', (1,))],
  '**488 sayılı Damga Vergisi Kanunu’nda geçen “kağıtlar” terimi kapsamına aşağıdakilerden hangileri girer?**',
  ['Yazılıp imzalanmak suretiyle düzenlenen ve bir hususu ispat veya belli etmek için ibraz edilebilecek belgeler',
   'İmza yerine geçen bir işaret konmak suretiyle düzenlenen belgeler',
   'Elektronik imza kullanılarak manyetik ortamda elektronik veri şeklinde oluşturulan belgeler'],
  ['İmzasız ve işaretsiz olarak basılmış tanıtım broşürleri', 'Yalnızca noter huzurunda düzenlenen belgeler', 'Sözlü anlaşmaların tutanağa geçirilmemiş hâlleri', 'Yalnızca resmi dairelerce düzenlenen belgeler', 'Üzerinde hiçbir hüküm bulunmayan boş formlar'],
  '488 sayılı Kanun m. 1/2 kağıt kavramını, yazılıp imzalanarak veya imza yerine geçen bir işaret konarak düzenlenen ve ispat ya da belli etmek için ibraz edilebilecek belgeler ile elektronik imzayla manyetik ortamda oluşturulan belgeler olarak tanımlar. Noter veya resmi daire şartı aranmaz.')

d('zor', 'madde', '1/3', [('1', (2,))],
  '488 sayılı Damga Vergisi Kanunu’na göre yabancı memleketlerde düzenlenen kağıtlar hangi hâllerde Türkiye’de vergiye tabi tutulur?',
  ['Türkiye’de resmi dairelere ibraz edildiği takdirde', 'Üzerine devir veya ciro işlemleri yürütüldüğü takdirde', 'Herhangi bir suretle hükümlerinden faydalanıldığı takdirde'],
  ['Yurt dışında düzenlendiği anda', 'Yurda sokulduğu anda gümrükte', 'Türkçeye tercüme ettirildiği takdirde', 'Türkiye’de bir bankada saklandığı takdirde', 'Düzenleyen kişi Türkiye’ye geldiği takdirde'],
  '488 sayılı Kanun m. 1/3 uyarınca yabancı memleketlerle Türkiye’deki yabancı elçilik ve konsolosluklarda düzenlenen kağıtlar, resmi dairelere ibraz edildiği, üzerine devir veya ciro işlemleri yürütüldüğü veya herhangi bir suretle hükümlerinden faydalanıldığı takdirde vergiye tabi tutulur.')

d('orta', 'madde', '2', [('2', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre vergiye tabi kağıtların hükümlerinin yenilenmesine, uzatılmasına, değiştirilmesine, devrine veya bozulmasına ilişkin mektup ve şerhler bakımından aşağıdakilerden hangisi doğrudur?',
  ['Damga Vergisine tabidir.'],
  ['Damga Vergisinden müstesnadır.', 'Yalnızca bozulmaya ilişkin olanlar vergiye tabidir.', 'Yalnızca noterce onaylananlar vergiye tabidir.', 'Asıl kağıttan vergi alınmışsa ayrıca vergi alınmaz.', 'Yalnızca resmi dairelere ibraz edilenler vergiye tabidir.'],
  '488 sayılı Kanun m. 2 uyarınca vergiye tabi kağıtlar mahiyetinde bulunan veya onların yerini alan mektup ve şerhlerle, bu kağıtların hükümlerinin yenilenmesine, uzatılmasına, değiştirilmesine, devrine veya bozulmasına ilişkin mektup ve şerhler de Damga Vergisine tabidir.')

d('kolay', 'madde', '3/1', [('3', (0,))],
  '**488 sayılı Damga Vergisi Kanunu’na göre Damga Vergisinin mükellefi kimdir?**',
  ['Kağıtları imza edenler'],
  ['Kağıtları düzenleyen noterler', 'Kağıtları ilk ibraz eden kişiler', 'Kağıtları saklayan resmi daireler', 'Kağıtları yazan kişiler', 'Kağıdın son hamili'],
  '488 sayılı Kanun m. 3/1 uyarınca Damga Vergisinin mükellefi kağıtları imza edenlerdir.')

d('orta', 'madde', '3/2', [('3', (1,))],
  '488 sayılı Damga Vergisi Kanunu’na göre resmi dairelerle kişiler arasındaki işlemlere ait kağıtların Damga Vergisini kim öder?',
  ['Kişiler'],
  ['Resmi daireler', 'Resmi daire ile kişiler yarı yarıya', 'Kağıdı düzenleyen memur', 'Maliye Bakanlığı', 'Kağıdı tasdik eden noter'],
  '488 sayılı Kanun m. 3/2 uyarınca resmi dairelerle kişiler arasındaki işlemlere ait kağıtların Damga Vergisini kişiler öder.')

d('zor', 'madde', '3/3', [('3', (2,))],
  '488 sayılı Damga Vergisi Kanunu’na göre yabancı memleketlerde düzenlenen kağıtların vergisini Türkiye’de aşağıdakilerden hangileri öder?',
  ['Kağıtları resmi dairelere ibraz edenler', 'Kağıtlar üzerinde devir veya ciro işlemi yapanlar', 'Kağıtların hükümlerinden herhangi bir suretle faydalananlar'],
  ['Kağıtları tercüme eden yeminli tercümanlar', 'Kağıtlara şahitlik eden kişiler', 'Kağıtları posta ile taşıyan görevliler', 'Kağıtları gümrükte inceleyen memurlar', 'Kağıtları tasdik eden konsolosluk personeli'],
  '488 sayılı Kanun m. 3/3 uyarınca bu kağıtların vergisini, Türkiye’de bunları resmi dairelere ibraz eden, üzerlerinde devir veya ciro işlemleri yapan veya herhangi bir suretle hükümlerinden faydalananlar öder.')

d('dip', 'madde', '3/3', [('3', (2,))],
  '488 sayılı Damga Vergisi Kanunu’na göre yabancı memleketlerde düzenlenen kağıtlardan ticari veya mütedavil kağıt mahiyetinde bulunanların vergisini kimler öder?',
  ['Bunları en evvel satan veya kabul ya da başka suretle kullanan kişiler'],
  ['Bunları resmi dairelere ibraz eden kişiler', 'Bunlar üzerinde ciro işlemi yapan sonraki hamiller', 'Bunları yurt dışında düzenleyen kişiler', 'Bunları son devralan kişiler', 'Bunları gümrükte beyan eden kişiler'],
  '488 sayılı Kanun m. 3/3 uyarınca yabancı memleketlerde düzenlenen kağıtlardan ticari veya mütedavil kağıt mahiyetinde bulunanların vergisini, bunları en evvel satan veya kabul veya başka suretle kullanan kişiler öder.')

d('kolay', 'madde', '4/1', [('4', (0,))],
  '**488 sayılı Damga Vergisi Kanunu’na göre bir kağıdın tabi olacağı verginin tayini için aşağıdakilerden hangisine bakılır?**',
  ['Kağıdın mahiyetine'],
  ['Kağıdın düzenlendiği yere', 'Kağıdın nüsha sayısına', 'Kağıdı düzenleyenin unvanına', 'Kağıdın üzerindeki imza sayısına', 'Kağıdın ibraz edildiği daireye'],
  '488 sayılı Kanun m. 4/1 uyarınca bir kağıdın tabi olacağı verginin tayini için o kağıdın mahiyetine bakılır ve buna göre tabloda yazılı vergisi bulunur.')

d('orta', 'madde', '4/2', [('4', (1,))],
  '488 sayılı Damga Vergisi Kanunu’na göre kağıtların mahiyetlerinin tayininde, şekli kanunlarda belirtilmiş olanlarda - - - - , belirtilmemiş olanlarda ise - - - - bakılır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['kanunlardaki adlarına - üzerlerindeki yazının tazammun ettiği hüküm ve manaya'],
  ['üzerlerindeki başlığa - kanunlardaki adlarına', 'tarafların beyanına - üzerlerindeki başlığa', 'kanunlardaki adlarına - tarafların beyanına', 'üzerlerindeki başlığa - ticari teamüle', 'tarafların niyetine - kanunlardaki adlarına'],
  '488 sayılı Kanun m. 4/2 uyarınca şekli kanunlarda belirtilmiş olanlarda kanunlardaki adlarına, belirtilmemiş olanlarda üzerlerindeki yazının tazammun ettiği hüküm ve manaya bakılır.')

d('zor', 'madde', '4/3', [('4', (2,))],
  '488 sayılı Damga Vergisi Kanunu’na göre mahiyeti tayin edilmek istenen kağıt üzerinde başka bir kağıda atıf yapılmışsa vergi nasıl alınır?',
  ['Atıf yapılan kağıdın hükümlerine göre kazandığı mahiyete göre vergi alınır.'],
  ['Atıf yapan kağıdın başlığına göre vergi alınır.', 'Atıf yapılan kağıttan ayrıca vergi alınır, atıf yapandan alınmaz.', 'Atıf yapılması vergilendirmede dikkate alınmaz.', 'En düşük vergiye tabi kağıdın mahiyeti esas alınır.', 'Tarafların seçeceği kağıdın mahiyeti esas alınır.'],
  '488 sayılı Kanun m. 4/3 uyarınca atıf yapılmışsa, atıf yapılan kağıdın hükümlerine nazaran iktisap ettiği mahiyete göre vergi alınır.')

d('orta', 'madde', '5', [('5', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre bir nüshadan fazla düzenlenen kağıtlardan __nispi__ vergiye tabi olanlar bakımından aşağıdakilerden hangisi doğrudur?',
  ['Yalnızca bir nüshası damga vergisine tabidir.'],
  ['Her nüshası ayrı ayrı aynı miktarda vergiye tabidir.', 'Asıl nüsha tam, diğer nüshalar yarım vergiye tabidir.', 'Yalnızca ilk iki nüsha vergiye tabidir.', 'Yalnızca ibraz edilen nüsha vergiye tabidir.', 'Hiçbir nüsha vergiye tabi değildir.'],
  '488 sayılı Kanun m. 5 uyarınca bir nüshadan fazla düzenlenen kağıtlardan maktu vergiye tabi olanların her bir nüshası ayrı ayrı aynı miktarda, nispi vergiye tabi olanların ise sadece bir nüshası damga vergisine tabidir.')

d('zor', 'madde', '5', [('5', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre poliçe ve emre yazılı ticari senetlerin hangi nüshaları vergiye tabi tutulur?',
  ['Yalnızca tedavüle çıkarılan nüshaları'],
  ['Yalnızca asıl nüshaları', 'Düzenlenen tüm nüshaları', 'Yalnızca ilk düzenlenen nüshası', 'Yalnızca ibraz edilen nüshaları', 'Yalnızca tahsil edilen nüshaları'],
  '488 sayılı Kanun m. 5 son cümlesi uyarınca poliçe ve emre yazılı ticari senetlerin yalnız tedavüle çıkarılan nüshaları vergiye tabi tutulur.')

d('kolay', 'madde', '6/1', [('6', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre bir kağıtta birbirinden tamamen ayrı birden fazla akit ve işlem bulunduğu takdirde vergi nasıl alınır?',
  ['Bunların her biri için ayrı ayrı vergi alınır.'],
  ['En yüksek vergi alınmasını gerektiren işlemden tek vergi alınır.', 'İlk akitten vergi alınır, diğerlerinden alınmaz.', 'Akitlerin vergilerinin ortalaması alınır.', 'En düşük vergiye tabi işlemden vergi alınır.', 'Hiçbir akitten vergi alınmaz, yalnızca kağıttan alınır.'],
  '488 sayılı Kanun m. 6/1 uyarınca bir kağıtta birbirinden tamamen ayrı birden fazla akit ve işlem bulunduğu takdirde bunların her birinden ayrı ayrı vergi alınır.')

d('orta', 'madde', '6/2', [('6', (1,))],
  '488 sayılı Damga Vergisi Kanunu’na göre bir kağıtta toplanan akit ve işlemlerin birbirine bağlı ve bir asıldan doğma olması hâlinde Damga Vergisi hangi işlem üzerinden alınır?',
  ['En yüksek vergi alınmasını gerektiren akit veya işlem üzerinden'],
  ['En düşük vergi alınmasını gerektiren akit veya işlem üzerinden', 'Her bir akit veya işlem üzerinden ayrı ayrı', 'İlk düzenlenen akit veya işlem üzerinden', 'Son düzenlenen akit veya işlem üzerinden', 'Akit ve işlemlerin ortalaması üzerinden'],
  '488 sayılı Kanun m. 6/2 uyarınca birbirine bağlı ve bir asıldan doğma akit ve işlemlerde Damga Vergisi, en yüksek vergi alınmasını gerektiren akit veya işlem üzerinden alınır.')

d('zor', 'capraz-madde', '6/3-6/4', [('6', (2, 3))],
  '488 sayılı Damga Vergisi Kanunu m. 6 hükümlerine göre aşağıdakilerden hangisi __yanlıştır__?',
  ['Bir kağıt üzerinde birden fazla adi kefalet ve garanti taahhüdü bulunması hâlinde bunların tamamından ayrı ayrı vergi alınır.',
   'Cezai şart gibi sözleşme müeyyidesi taahhütlerinden, başlı başına sözleşmeye konu olsalar bile vergi alınmaz.'],
  ['Asıl işlemin akitlerinden başka bir şahsın eklenen akit ve işlemi de ayrıca vergiye tabidir.', 'Pey akçesi başlı başına bir sözleşmeye konu olmadıkça damga vergisine tabi değildir.', 'Cayma tazminatı başlı başına bir sözleşmeye konu olmadıkça damga vergisine tabi değildir.', 'Ücret tevkifi taahhüdü başlı başına bir sözleşmeye konu olmadıkça damga vergisine tabi değildir.', 'Adi kefalet ve garanti taahhütlerinde ayrı ayrı olmak üzere yalnızca birinden vergi alınır.'],
  '488 sayılı Kanun m. 6/3 uyarınca asıl işlemin akitlerinden başka bir şahsın eklenen akit ve işlemi ayrıca vergiye tabidir; ancak bir kağıtta birden fazla adi kefalet ve garanti taahhüdü bulunursa ayrı ayrı olmak üzere yalnızca birinden vergi alınır. Pey akçesi, cayma tazminatı, ücret tevkifi, cezai şart gibi müeyyide taahhütlerinden, başlı başına bir sözleşmeye konu olmadıkça vergi alınmaz.')

d('orta', 'madde', '6/4', [('6', (3,))],
  '488 sayılı Damga Vergisi Kanunu’na göre bir sözleşmenin müeyyidesi mahiyetindeki aşağıdaki taahhütlerden hangileri başlı başına bir sözleşmeye konu olmadıkça damga vergisine tabi değildir?',
  ['Pey akçesi', 'Cayma tazminatı', 'Ücret tevkifi', 'Cezai şart'],
  ['Adi kefalet', 'Garanti taahhüdü', 'Kira sözleşmesi', 'Borç senedi', 'Taahhütname'],
  '488 sayılı Kanun m. 6/4 uyarınca pey akçesi, cayma tazminatı, ücret tevkifi, cezai şart gibi sözleşmenin müeyyidesi mahiyetindeki taahhütlerden, başlı başına bir sözleşmeye konu olmadıkça damga vergisi alınmaz.')

d('orta', 'madde', '7/1-7/2', [('7', (0, 1))],
  '488 sayılı Damga Vergisi Kanunu’na göre kağıtlara konulan imzanın birden fazla olması vergiyi tekrarlatmaz; ancak hangi kağıtlarda Damga Vergisi imza adedine göre alınır?',
  ['Maktu vergiye tabi olup çok kişinin imzasını taşıyan makbuz ve ibra senetlerinde'],
  ['Nispi vergiye tabi bütün kağıtlarda', 'Yalnızca sözleşmelerde', 'Çok imzalı bütün kağıtlarda', 'Yalnızca ticari senetlerde', 'Yalnızca resmi dairelerce düzenlenen makbuzlarda'],
  '488 sayılı Kanun m. 7 uyarınca imzanın birden fazla olması verginin tekerrürünü gerektirmez; ancak maktu vergiye tabi olup müteaddit kişilerin imzasını taşıyan makbuz ve ibra senetlerinin Damga Vergisi imza adedine göre alınır.')

d('zor', 'madde', '7/3-7/4', [('7', (2, 3))],
  '488 sayılı Damga Vergisi Kanunu’na göre nispi vergiye tabi ve birden fazla kişinin imzasını taşıyan makbuz ve ibra senetlerinde her imza sahibine ait hisse ayrıca belli edilmişse vergi nasıl ödenir?',
  ['Hisselere göre ayrı ayrı ödenir.'],
  ['Hisselerin toplamı üzerinden tek vergi ödenir.', 'Yalnızca en yüksek hisse üzerinden ödenir.', 'İmza adedi kadar maktu vergi ödenir.', 'Yalnızca ilk imza sahibi tarafından ödenir.', 'Hisse belli edilse bile vergi tekrarlanmaz.'],
  '488 sayılı Kanun m. 7/3 uyarınca nispi vergiye tabi ve birden fazla kişinin imzasını taşıyan makbuz ve ibra senetlerinde her imza sahibine ait hisse ayrıca belli edilmişse vergi, hisselere göre ayrı ayrı ödenir. Aynı maddenin son fıkrasına göre bir resmi daire veya bir gerçek ya da tüzel kişi adına konulan birden fazla imza bir imza hükmündedir.')

d('orta', 'madde', '8', [('8', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre “resmi daire” kapsamında aşağıdakilerden hangileri yer alır?',
  ['Genel ve özel bütçeli idareler', 'İl özel idareleri', 'Belediyeler ve köyler', 'Yatırım izleme ve koordinasyon başkanlıkları'],
  ['Ayrı tüzel kişiliği bulunan iktisadi işletmeler', 'Kamu iktisadi teşebbüsleri', 'Kamu bankaları', 'Meslek odaları ve borsalar', 'Siyasi partiler'],
  '488 sayılı Kanun m. 8/1 uyarınca resmi daire, genel ve özel bütçeli idareler, il özel idareleri, yatırım izleme ve koordinasyon başkanlıkları, belediyeler ve köyleri ifade eder.')

d('zor', 'madde', '8/2', [('8', (1,))],
  '488 sayılı Damga Vergisi Kanunu’na göre resmi dairelere bağlı olup ayrı tüzel kişiliği bulunan iktisadi işletmeler bakımından aşağıdakilerden hangisi doğrudur?',
  ['Resmi daire sayılmazlar.'],
  ['Resmi daire sayılırlar.', 'Yalnızca belediyelere bağlı olanlar resmi daire sayılır.', 'Yalnızca genel bütçeli idarelere bağlı olanlar resmi daire sayılır.', 'Damga Vergisinden tamamen muaftırlar.', 'Resmi daire sayılması Maliye Bakanlığının iznine bağlıdır.'],
  '488 sayılı Kanun m. 8/2 uyarınca resmi dairelere bağlı olup ayrı tüzel kişiliği bulunan iktisadi işletmeler resmi daire sayılmaz.')

d('orta', 'madde', '10', [('10', (0, 1))],
  '488 sayılı Damga Vergisi Kanunu’na göre vergi nispi veya maktu olarak alınır. Bu vergi türlerinden __maktu__ vergide esas alınan ölçüt aşağıdakilerden hangisidir?',
  ['Kağıtların mahiyetleri'],
  ['Kağıtlarda yazılı belli para', 'Kağıtların nüsha sayısı', 'Kağıtların düzenlendiği tarih', 'Kağıtların ibraz yeri', 'Kağıtları imzalayanların sayısı'],
  '488 sayılı Kanun m. 10/2 uyarınca nispi vergide kağıtların nevi ve mahiyetlerine göre bu kağıtlarda yazılı belli para, maktu vergide ise kağıtların mahiyetleri esastır.')

d('zor', 'madde', '10/3', [('10', (2,))],
  '488 sayılı Damga Vergisi Kanunu’na göre “belli para” terimi aşağıdakilerden hangisini ifade eder?',
  ['Kağıtların ihtiva ettiği veya bunlarda yazılı rakamların hasıl edeceği parayı'],
  ['Yalnızca kağıtta harfle yazılan tutarı', 'Kağıdın düzenlendiği tarihteki piyasa değerini', 'Tarafların fiilen ödediği tutarı', 'Kağıdın teminat değerini', 'Kağıttaki en yüksek tutarı'],
  '488 sayılı Kanun m. 10/3 uyarınca belli para terimi, kağıtların ihtiva ettiği veya bunlarda yazılı rakamların hasıl edeceği parayı ifade eder.')

d('zor', 'madde', '11', [('11', (1, 2))],
  '488 sayılı Damga Vergisi Kanunu’na göre cari hesap şeklinde açılan kredilere ve ikrazata ait kağıtlarda vergi ve cezanın ödenmesinden kimler müteselsilen sorumludur?',
  ['Mukriz ve müstakrizlerle temlik eden ve adına temlik yapılan şahıslar ve müesseseler'],
  ['Yalnızca müstakrizler', 'Yalnızca mukrizler', 'Kağıdı tasdik eden noterler', 'Kağıdı düzenleyen memurlar', 'Yalnızca temlik edenler'],
  '488 sayılı Kanun m. 11 uyarınca bu vergi ve cezanın ödenmesinde mukriz ve müstakrizlerle temlik eden ve adına temlik yapılan şahıslar ve müesseseler müteselsilen sorumludur.')

d('orta', 'madde', '12', [('12', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre vergiye tabi kağıtlarda yazılı yabancı paralar hangi fiyat üzerinden Türk parasına çevrilir?',
  ['Maliye Bakanlığınca tayin ve ilan edilecek fiyat üzerinden'],
  ['Kağıdın düzenlendiği günkü serbest piyasa fiyatı üzerinden', 'Tarafların kararlaştırdığı fiyat üzerinden', 'Vergi dairesince her işlem için ayrıca belirlenen fiyat üzerinden', 'Kağıdın ibraz edildiği günkü banka fiyatı üzerinden', 'Gümrük idaresince belirlenen fiyat üzerinden'],
  '488 sayılı Kanun m. 12 uyarınca yabancı paralar Maliye Bakanlığınca tayin ve ilan edilecek fiyat üzerinden Türk parasına çevrilerek ona göre Damga Vergisi alınır.')

d('zor', 'madde', '14/3', [('14', (2,))],
  '488 sayılı Damga Vergisi Kanunu’na göre mukavelenamelerin müddetinin uzatılması hâlinde vergi nasıl alınır?',
  ['Aynı miktar veya nispette vergi alınır.'],
  ['Verginin yarısı alınır.', 'Verginin dörtte biri alınır.', 'Vergi alınmaz.', 'Yalnızca süre uzayan kısım için maktu vergi alınır.', 'Verginin iki katı alınır.'],
  '488 sayılı Kanun m. 14/3 uyarınca mukavelenamelerin müddetinin uzatılması hâlinde aynı miktar veya nispette vergi alınır. Akreditif mektup ve telgraflarında süre uzatılırsa ise m. 14/4 uyarınca verginin dörtte biri alınır.')

d('dip', 'madde', '14/5', [('14', (4,))],
  '488 sayılı Damga Vergisi Kanunu’na göre yabancı memleketlerden Türkiye üzerine düzenlenen kağıtlar aynı miktarda vergiye tabidir. Yabancı memleketlerin birinden diğeri üzerine düzenlenip Türkiye’de tedavüle çıkarılan kağıtlar ise nasıl vergilendirilir?',
  ['Yarı nispette vergiye tabidir.'],
  ['Aynı miktarda vergiye tabidir.', 'Vergiden müstesnadır.', 'Verginin iki katı alınır.', 'Verginin dörtte biri alınır.', 'Yalnızca maktu vergiye tabidir.'],
  '488 sayılı Kanun m. 14/5 uyarınca yabancı memleketlerden Türkiye üzerine düzenlenen kağıtlar aynı miktarda, yabancı memleketlerin birinden diğeri üzerine düzenlenip Türkiye’de tedavüle çıkarılanlar ise yarı nispette vergiye tabidir.')

d('orta', 'madde', '15/1', [('15', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre Damga Vergisi aşağıdaki şekillerden hangileriyle ödenir?',
  ['Makbuz karşılığı', 'İstihkaktan kesinti yapılması', 'Basılı damga konulması'],
  ['Pul yapıştırılması', 'Çekle tahsil edilmesi', 'Senet düzenlenmesi', 'Mahkeme veznesine depo edilmesi', 'Noter aracılığıyla peşin tahsil'],
  '488 sayılı Kanun m. 15/1 uyarınca Damga Vergisi makbuz karşılığı, istihkaktan kesinti yapılması veya basılı damga konulması şekillerinden biriyle ödenir.')

d('kolay', 'madde', '15/2', [('15', (1,))],
  '**488 sayılı Damga Vergisi Kanunu’na göre ödeme şekillerinin hangi işlemler için ne suretle uygulanacağını tespite hangi makam yetkilidir?**',
  ['Maliye Bakanlığı'],
  ['Adalet Bakanlığı', 'Gümrük Müsteşarlığı', 'Sayıştay', 'Danıştay', 'İller Bankası'],
  '488 sayılı Kanun m. 15/2 uyarınca bu ödeme şekillerinin hangi işlemler için ne suretle uygulanacağını tespite Maliye Bakanlığı yetkilidir.')

d('orta', 'madde', '17', [('17', (0, 1, 2, 3, 4))],
  '488 sayılı Damga Vergisi Kanunu’na göre Maliye Bakanlığının ayrıca müsaadesi aranmaksızın Damga Vergisi pul yerine basılı damga konulması şekliyle de ödenebilen kağıtlar aşağıdakilerden hangileridir?',
  ['Makbuz ve ibra senetleri', 'Faturalar', 'Ulaştırma ile ilgili kağıtlar', 'Elektrik, havagazı, telefon ve su abonman mukavelenameleri'],
  ['Kira sözleşmeleri', 'Taşınmaz satış vaadi sözleşmeleri', 'Vekâletnameler', 'Kefalet senetleri', 'Bilirkişi raporları'],
  '488 sayılı Kanun m. 17 uyarınca makbuz ve ibra senetleri, faturalar, ulaştırma ile ilgili kağıtlar ile elektrik, havagazı, telefon ve su abonman mukavelenamelerinin vergisi basılı damga konulması şekliyle de ödenebilir. Diğer kağıtlar için Maliye Bakanlığının müsaadesi alınması şarttır.')

d('orta', 'madde', '18', [('18', (1, 2))],
  '488 sayılı Damga Vergisi Kanunu’na göre bu Kanunda gösterilen hâller dışında Damga Vergisi nasıl ödenir ve makbuz karşılığı ödemeye ilişkin usul ve esasları belirlemeye kim yetkilidir?',
  ['Makbuz karşılığında ödenir; usul ve esasları Maliye Bakanlığı belirler.'],
  ['Basılı damga ile ödenir; usul ve esasları Maliye Bakanlığı belirler.', 'Makbuz karşılığında ödenir; usul ve esasları Gümrük Müsteşarlığı belirler.', 'İstihkaktan kesintiyle ödenir; usul ve esasları Maliye Bakanlığı belirler.', 'Makbuz karşılığında ödenir; usul ve esasları vergi daireleri belirler.', 'Pulla ödenir; usul ve esasları Sayıştay belirler.'],
  '488 sayılı Kanun m. 18 uyarınca Kanunda gösterilen hâller dışında Damga Vergisi makbuz karşılığında ödenir ve makbuz karşılığı ödemeye ilişkin usul ve esasları belirlemeye Maliye Bakanlığı yetkilidir.')

d('zor', 'madde', '19', [('19', (0, 1, 2, 3))],
  '488 sayılı Damga Vergisi Kanunu’na göre nispi vergiye tabi makbuzların vergisinin istihkaklardan kesinti yapılması şeklinde ödenmesine Maliye Bakanlığınca izin verildiği hâllerde kesinti ne zaman yapılır?',
  ['Ödemelerin yapılması sırasında', 'Avans suretiyle ödemelerde avansın itası sırasında'],
  ['Kağıdın düzenlenmesinden bir ay sonra', 'Kağıdın vergi dairesine ibrazı sırasında', 'Yıl sonu kesin hesap çıkarılırken', 'Kağıdın arşive kaldırılması sırasında', 'Ödemenin tahakkuk ettirildiği ayın sonunda'],
  '488 sayılı Kanun m. 19 uyarınca ödemelerin yapılması ve avansla ödemelerde avansın itası sırasında ilgili daire ve müesseseler tarafından istihkaklardan kesinti yapılması şekliyle ödenmesine Maliye Bakanlığınca izin verilebilir.')

d('orta', 'madde', '21', [('21', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre basılı damga konulacak kağıtların vergisi nasıl ödenir?',
  ['Yüzde beş noksanı ile peşin olarak ödenir.'],
  ['Yüzde beş fazlası ile peşin olarak ödenir.', 'Yüzde on noksanı ile peşin olarak ödenir.', 'Yüzde beş noksanı ile taksitle ödenir.', 'Tam tutarıyla ertesi ayın yirminci gününe kadar ödenir.', 'Yüzde yirmi noksanı ile ertesi ay ödenir.'],
  '488 sayılı Kanun m. 21 uyarınca basılı damga konulacak kağıtların vergisi, yüzde beş noksanı ile peşin olarak ödenir.')

d('zor', 'madde', '22/2', [('22', (2,))],
  '488 sayılı Damga Vergisi Kanunu m. 22 uyarınca makbuz karşılığı ödemelerde, Maliye Bakanlığınca belirlenen mükellefler ve kuruluşlarca bir ay içinde düzenlenen kağıtların vergisi ertesi ayın - - - - günü akşamına kadar vergi dairesine bir beyanname ile bildirilir ve - - - - günü akşamına kadar ödenir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['yirminci - yirmialtıncı'],
  ['yirmidördüncü - yirmialtıncı', 'yirminci - yirmiüçüncü', 'yirmibirinci - yirmialtıncı', 'onbeşinci - yirminci', 'yirmialtıncı - yirminci'],
  '488 sayılı Kanun m. 22/2 (a) bendi uyarınca bir ay içinde düzenlenen kağıtların vergisi ertesi ayın yirminci günü akşamına kadar beyanname ile bildirilir ve yirmialtıncı günü akşamına kadar ödenir.')

d('zor', 'madde', '22/3', [('22', (3,))],
  '488 sayılı Damga Vergisi Kanunu m. 22 uyarınca makbuz karşılığı ödemelerde (a) bendi dışındaki hâllerde Damga Vergisi, kağıdın düzenlendiği tarihi izleyen hangi süre içinde beyan edilir ve ödenir?',
  ['Onbeş gün içinde'],
  ['Yedi gün içinde', 'Otuz gün içinde', 'Bir ay içinde', 'Ertesi ayın yirminci gününe kadar', 'Kırkbeş gün içinde'],
  '488 sayılı Kanun m. 22/3 (b) bendi uyarınca (a) bendi dışındaki hâllerde kağıdın düzenlendiği tarihi izleyen onbeş gün içinde vergi dairesine bir beyanname ile bildirilir ve aynı süre içinde ödenir.')

d('dip', 'madde', '22/4', [('22', (4,))],
  '488 sayılı Damga Vergisi Kanunu m. 22 uyarınca vergiyi kağıdın düzenlenmesinden önce veya noterlerce işleme tabi tutulması sırasında, beyanname aranmaksızın ödenmesi zorunluluğunu getirmeye hangi makam yetkilidir?',
  ['Maliye Bakanlığı'],
  ['Türkiye Noterler Birliği', 'Adalet Bakanlığı', 'Gelir İdaresi vergi daireleri', 'Cumhurbaşkanlığı Kararnamesi ile belediyeler', 'Hazine Müsteşarlığı'],
  '488 sayılı Kanun m. 22/5 uyarınca Maliye Bakanlığı, bu maddenin uygulanmasına ilişkin usul ve esasları belirlemeye, kağıdın düzenlenmesinden önce veya noterlerce işleme tabi tutulması sırasında verginin ödenmesi zorunluluğunu getirmeye ve vergiyi işlem anında ilgili kamu kurum veya kuruluşuna makbuz karşılığı ödettirmeye yetkilidir.')

d('zor', 'capraz-madde', '22 ve 23', [('22', (2,)), ('23', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre genel bütçeli daireler dışında kalan ve istihkaktan kesinti yapmak durumunda bulunan daire ve müesseselerce bir ay içinde kesilen Damga Vergisi hangi vergi dairesine beyan edilir?',
  ['Ödemenin yapıldığı yer vergi dairesine'],
  ['Kesintiyi yapanın ikametgâhının bulunduğu yer vergi dairesine', 'Kağıdın noterde onaylandığı yer vergi dairesine', 'Maliye Bakanlığı merkez teşkilatına', 'En yakın gümrük idaresine', 'Kağıdı düzenleyenin bağlı olduğu vergi dairesine'],
  '488 sayılı Kanun m. 23 uyarınca bu vergi, ertesi ayın 20 nci günü akşamına kadar ödemenin yapıldığı yer vergi dairesine bir beyanname ile bildirilir ve 26 ncı günü akşamına kadar yatırılır.')

d('orta', 'madde', '24/1', [('24', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre vergiye tabi kağıtların Damga Vergisinin ödenmemesinden veya noksan ödenmesinden dolayı alınması gereken vergi ve cezadan, mükelleflere rücu hakkı saklı olmak üzere kimler sorumludur?',
  ['Kağıtları ibraz edenler'],
  ['Kağıtları düzenleyen noterler', 'Kağıtları arşivleyen daireler', 'Kağıtları imzalamayan tarafların vekilleri', 'Kağıtları tercüme edenler', 'Kağıtları basan matbaalar'],
  '488 sayılı Kanun m. 24/1 uyarınca Damga Vergisinin ödenmemesinden veya noksan ödenmesinden dolayı alınması lazım gelen vergi ve cezadan, mükelleflere rücu hakkı olmak üzere kağıtları ibraz edenler sorumludur.')

d('orta', 'madde', '24/2', [('24', (1,))],
  '488 sayılı Damga Vergisi Kanunu’na göre birden fazla kişi tarafından imza edilen kağıtlara ait vergi ve cezanın tamamından imza edenlerin sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Müteselsilen sorumludurlar ve aralarında vergiden müstesna olanların bulunması vergiyi noksan ödemeyi gerektirmez.'],
  ['Yalnızca kendi hisselerinden sorumludurlar.', 'Yalnızca ilk imza edenler sorumludur.', 'Müstesna olanların bulunması hâlinde vergi yarı oranında alınır.', 'Yalnızca kağıdı ibraz eden sorumludur.', 'Sorumluluk imza sırasına göre dağıtılır.'],
  '488 sayılı Kanun m. 24/2 uyarınca birden fazla kişi tarafından imza edilen kağıtlara ait vergi ve cezanın tamamından imza edenler müteselsilen sorumludurlar. Bunlar arasında vergiden müstesna olanların bulunması Damga Vergisinin noksan ödenmesini gerektirmez.')

d('dip', 'madde', '24/3', [('24', (2,))],
  '488 sayılı Damga Vergisi Kanunu m. 22/1 (a) bendi kapsamında bulunanlar, taraf oldukları işlemlere ilişkin kağıtlara ait verginin ödenmemesi veya noksan ödenmesi durumunda vergi, ceza ve fer’ileri bakımından nasıl sorumlu tutulur?',
  ['Vergi, ceza ve fer’ileri bu kişilerden alınır; diğer işlem taraflarına rücu hakları saklıdır.'],
  ['Vergi diğer işlem taraflarından alınır; bu kişilere rücu edilir.', 'Yalnızca ceza bu kişilerden alınır.', 'Vergi ve ceza yalnızca kağıdı ibraz edenden alınır.', 'Sorumluluk yalnızca noterlere aittir.', 'Bu kişiler yalnızca vergi aslından sorumludur.'],
  '488 sayılı Kanun m. 24/3 uyarınca m. 22/1 (a) bendi kapsamındakiler, taraf oldukları işlemlere ilişkin kağıtlara ait verginin beyan ve ödenmesinden sorumludurlar; verginin ödenmemesi veya noksan ödenmesi durumunda vergi, ceza ve fer’ileri, vergi için diğer işlem taraflarına rücu hakkı olmak üzere bu kişilerden alınır.')

d('zor', 'madde', '24/4', [('24', (3,))],
  '488 sayılı Damga Vergisi Kanunu’na göre resmi daireler veya noterlerce düzenlenerek kişilere verilen veya dairede bırakılan ve Damga Vergisi hiç alınmayan veya noksan alınan kağıtların cezası kime aittir?',
  ['Kağıtları düzenleyenlere'],
  ['Mükelleflere', 'Kağıtları ibraz edenlere', 'Kağıtları imza edenlerin tümüne', 'Vergi dairesi müdürüne', 'Kağıtları hamil olarak elinde bulunduranlara'],
  '488 sayılı Kanun m. 24/4 uyarınca bu kağıtların vergisi mükelleflere, cezası düzenleyenlere aittir.')

d('zor', 'madde', '25', [('25', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre yabancı memleketlerde ve Türkiye’deki yabancı elçilik ve konsolosluklarda düzenlenen ticari ve mütedavil kağıtların Damga Vergisi ve cezası, mükelleflerine rücu hakkı saklı kalmak üzere kimlerden alınır?',
  ['Hamillerinden'],
  ['Düzenleyenlerinden', 'İbraz edenlerinden', 'Ciro edenlerinden', 'Tercümanlarından', 'Yabancı elçiliklerden'],
  '488 sayılı Kanun m. 25 uyarınca bu kağıtların Damga Vergisi ve cezası, mükelleflerine rücu hakkı saklı bulunmak üzere hamillerinden alınır.')

d('orta', 'madde', '26', [('26', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre resmi dairelerin ilgili memurları kendilerine ibraz edilen kağıtlar bakımından aşağıdakilerden hangilerini yapmaya mecburdur?',
  ['Kağıtların Damga Vergisini aramak', 'Vergisi hiç ödenmemiş veya noksan ödenmiş olanları bir tutanakla tespit etmek', 'Bu kağıtları tutanağı düzenlemek üzere vergi dairesine göndermek'],
  ['Eksik vergiyi kendileri tahsil edip makbuz kesmek', 'Kağıtları imha etmek', 'Kağıtların işlemini süresiz durdurmak', 'Kağıdı ibraz edene doğrudan ceza kesmek', 'Kağıtları Cumhuriyet Başsavcılığına devretmek'],
  '488 sayılı Kanun m. 26 uyarınca resmi dairelerin ilgili memurları kendilerine ibraz edilen kağıtların Damga Vergisini aramaya ve vergisi hiç ödenmemiş veya noksan ödenmiş olanları bir tutanakla tespit etmeye veya bunları tutanağı düzenlemek üzere vergi dairesine göndermeye mecburdurlar.')

d('orta', 'madde', '27/1', [('27', (1,))],
  '488 sayılı Damga Vergisi Kanunu’na göre noterler, damga vergisi ödenmemiş veya noksan ödenmiş kağıtlar bakımından vergi ve cezası ödenmedikçe ne yapamaz?',
  ['Bu kağıtları tasdik edemez veya suretlerini çıkarıp veremez.'],
  ['Bu kağıtları kabul edemez ve işleme koyamaz.', 'Bu kağıtları yalnızca saklayabilir.', 'Bu kağıtlara şerh düşemez.', 'Bu kağıtların asıllarını iade edemez.', 'Bu kağıtlar için tutanak düzenleyemez.'],
  '488 sayılı Kanun m. 27/2 uyarınca noterler, damga vergisi ödenmemiş veya noksan ödenmiş kâğıtları vergi ve cezası ödenmedikçe tasdik edemezler veya bunların suretlerini çıkarıp veremezler.')

d('dip', 'madde', '27/2', [('27', (2,))],
  '488 sayılı Damga Vergisi Kanunu’na göre noterlerin birinci fıkraya aykırı işlem yapması hâlinde mükellef hakkında Vergi Usul Kanunu hükümleri uygulanmakla birlikte noterlerden ayrıca ne alınır?',
  ['Tasdik ettikleri veya üzerinde işlem yaptıkları her kâğıt için kanunen alınması gereken ceza'],
  ['Kağıdın vergisinin iki katı', 'Yalnızca kağıdın vergisi', 'Her işlem için maktu usulsüzlük cezası', 'Meslekten çıkarma cezası', 'Kağıdın vergisinin yarısı kadar ceza'],
  '488 sayılı Kanun m. 27/3 uyarınca birinci fıkra hükmüne aykırı işlem yapılması hâlinde mükellef hakkında Vergi Usul Kanunu hükümleri uygulanmakla birlikte, noterlerden de tasdik ettikleri veya üzerinde işlem yaptıkları her kâğıt için kanunen alınması gereken cezası ayrıca alınır.')

d('zor', 'madde', '27/3', [('27', (3,))],
  '488 sayılı Damga Vergisi Kanunu’na göre vergisi ödenmemiş veya noksan ödenmiş kağıtları usulüne uygun olarak vergi ve cezası ödenmedikçe işleme koyamayacak olanlar aşağıdakilerden hangileridir?',
  ['Bankalar', 'Kamu iktisadi teşebbüsleri ve iştirakleri', '22 nci maddenin birinci fıkrasının (a) bendi kapsamında bulunanlar'],
  ['Vergi daireleri', 'Ticaret odaları', 'Tapu müdürlükleri', 'Sendikalar', 'Gerçek kişi tacirler'],
  '488 sayılı Kanun m. 27/4 uyarınca bankalar, kamu iktisadi teşebbüsleri ve iştirakleri ile m. 22/1 (a) bendi kapsamında bulunanlar, vergisi ödenmemiş veya noksan ödenmiş kağıtları vergi ve cezası ödenmedikçe işleme koyamazlar.')

d('orta', 'madde', '28', [('28', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre vergi cezası alınması gereken kağıtların hamilleri tarafından terk edilmesi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Bu cezanın alınmasına mani değildir.'],
  ['Cezanın alınmasını ortadan kaldırır.', 'Cezanın yarısının alınmasını gerektirir.', 'Vergi aslının silinmesi sonucunu doğurur.', 'Cezanın yalnızca hamilden alınmasını engeller.', 'Yeniden vergi tarhını gerektirir.'],
  '488 sayılı Kanun m. 28 uyarınca vergi cezası alınması gereken kağıtların hamilleri tarafından terk edilmesi bu cezanın alınmasına mani değildir.')

d('kolay', 'madde', '30', [('30', (0,))],
  '488 sayılı Damga Vergisi Kanunu’na göre Damga Vergisi hakkında hangi kanunun Damga Resmine ilişkin hükümleri de uygulanır?',
  ['Vergi Usul Kanunu'],
  ['Gelir Vergisi Kanunu', 'Harçlar Kanunu', 'Kurumlar Vergisi Kanunu', 'Gider Vergileri Kanunu', 'Amme Alacaklarının Tahsil Usulü Hakkında Kanun'],
  '488 sayılı Kanun m. 30 uyarınca Vergi Usul Kanununun Damga Resmine ilişkin hükümleri Damga Vergisi hakkında da uygulanır.')

# ---------------- 3065 KATMA DEĞER VERGİSİ KANUNU ----------------
k('orta', 'madde', '1/1-3', [('1', (0, 1, 2, 3))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 1 uyarınca Türkiye’de yapılan aşağıdaki işlemlerden hangileri katma değer vergisine tabidir?',
  ['Ticari, sınai, zirai faaliyet ve serbest meslek faaliyeti çerçevesinde yapılan teslim ve hizmetler', 'Her türlü mal ve hizmet ithalatı', 'Diğer faaliyetlerden doğan teslim ve hizmetler'],
  ['Hizmet akdine dayalı ücret karşılığı çalışma', 'Veraset yoluyla mal edinilmesi', 'Miras payının mirasçılar arasında paylaşılması', 'Gelir Vergisi Kanunu kapsamındaki ücret ödemeleri', 'Şahsi kullanım için mal edinilmesi'],
  '3065 sayılı Kanun m. 1 uyarınca ticari, sınai, zirai faaliyet ve serbest meslek faaliyeti çerçevesinde yapılan teslim ve hizmetler, her türlü mal ve hizmet ithalatı ve diğer faaliyetlerden doğan teslim ve hizmetler KDV’ye tabidir.')

k('zor', 'madde', '1/3', [('1', (3, 4, 5, 6, 7, 8, 9, 10, 11))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 1/3 kapsamındaki “diğer faaliyetlerden doğan teslim ve hizmetler” arasında aşağıdakilerden hangileri __sayılmamıştır__?',
  ['Her türlü mal ve hizmet ithalatı', 'Serbest meslek faaliyeti çerçevesinde yapılan hizmetler', 'Ticari faaliyet çerçevesinde yapılan teslimler'],
  ['Posta, telefon ve telgraf hizmetleri', 'Radyo ve televizyon hizmetleri', 'Her türlü şans ve talih oyunlarının tertiplenmesi', 'Müzayede mahallerinde yapılan satışlar', 'Boru hattı ile hampetrol taşınması', 'Gelir Vergisi Kanunu m. 70’te belirtilen mal ve hakların kiralanması'],
  '3065 sayılı Kanun m. 1/3 diğer faaliyetleri (a) ile (h) bentleri arasında sayar: posta, telefon, radyo ve televizyon hizmetleri, şans oyunları, profesyonel gösteriler, müzayede ve gümrük deposu satışları, boru hattı taşımacılığı, GVK m. 70 kiralamaları vb. İthalat ile ticari ve serbest meslek faaliyetleri 1/1 ve 1/2 numaralı bentlerde ayrıca düzenlenmiştir.')

k('orta', 'madde', '1/son', [('1', (12,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre ticari, sınai, zirai faaliyet ile serbest meslek faaliyetinin devamlılığı, kapsamı ve niteliği önce hangi kanun hükümlerine göre, açıklık bulunmayan hâllerde hangi kanun hükümlerine göre tayin ve tespit edilir?\n**Bu hükümde yer alan kanunlar aşağıdakilerden hangisinde __sırasıyla__ verilmiştir?**',
  ['Gelir Vergisi Kanunu - Türk Ticaret Kanunu'],
  ['Vergi Usul Kanunu - Gelir Vergisi Kanunu', 'Türk Ticaret Kanunu - Gelir Vergisi Kanunu', 'Kurumlar Vergisi Kanunu - Vergi Usul Kanunu', 'Borçlar Kanunu - Türk Ticaret Kanunu', 'Gelir Vergisi Kanunu - Vergi Usul Kanunu'],
  '3065 sayılı Kanun m. 1 uyarınca bu faaliyetlerin devamlılığı, kapsamı ve niteliği Gelir Vergisi Kanunu hükümlerine göre; Gelir Vergisi Kanununda açıklık bulunmayan hâllerde Türk Ticaret Kanunu ve diğer ilgili mevzuat hükümlerine göre tayin ve tespit edilir.')

k('orta', 'madde', '1/son', [('1', (14,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre ithalatın kamu sektörü, özel sektör veya herhangi bir gerçek veya tüzelkişi tarafından yapılması vergilendirmeye ne şekilde etki eder?',
  ['Vergilendirmeye etki etmez.'],
  ['Kamu sektörü ithalatı vergiden müstesnadır.', 'Yalnızca özel sektör ithalatı vergiye tabidir.', 'Tüzelkişi ithalatında vergi ertelenir.', 'Gerçek kişi ithalatında oran yarıya iner.', 'Kamu sektörü ithalatında vergi iade edilir.'],
  '3065 sayılı Kanun m. 1 son fıkrası uyarınca ithalatın kamu sektörü, özel sektör veya herhangi bir gerçek veya tüzelkişi tarafından yapılması veya herhangi bir şekil ve surette gerçekleştirilmesi, özellik taşıması vergilendirmeye tesir etmez.')

k('kolay', 'madde', '2/1', [('2', (0,))],
  '**3065 sayılı Katma Değer Vergisi Kanunu’na göre “teslim” aşağıdakilerden hangisidir?**',
  ['Bir mal üzerindeki tasarruf hakkının malik veya onun adına hareket edenlerce alıcıya veya adına hareket edenlere devredilmesi'],
  ['Malın mülkiyetinin tapuda tescil edilmesi', 'Malın bedelinin tamamen tahsil edilmesi', 'Malın faturalandırılması', 'Malın depolanması amacıyla başkasına bırakılması', 'Malın alıcı tarafından sigortalanması'],
  '3065 sayılı Kanun m. 2/1 uyarınca teslim, bir mal üzerindeki tasarruf hakkının malik veya onun adına hareket edenlerce, alıcıya veya adına hareket edenlere devredilmesidir.')

k('orta', 'madde', '2/1', [('2', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre malın alıcıya veya onun adına hareket edenlere gönderilmesi hâlinde aşağıdakilerden hangileri de mal teslimidir?',
  ['Malın nakliyesinin başlatılması', 'Malın nakliyeci veya sürücüye tevdi edilmesi', 'Malın alıcının gösterdiği yere veya kişilere tevdii'],
  ['Malın alıcının deposuna girmesi', 'Malın alıcı tarafından muayene edilmesi', 'Malın bedelinin ödenmesi', 'Malın gümrük deposuna konulması', 'Malın alıcı tarafından sigortalanması'],
  '3065 sayılı Kanun m. 2/1 uyarınca bir malın alıcı veya onun adına hareket edenlerin gösterdiği yere veya kişilere tevdii teslim hükmündedir; malın gönderilmesi hâlinde nakliyenin başlatılması veya nakliyeci ya da sürücüye tevdi edilmesi de mal teslimidir.')

k('orta', 'madde', '2/2', [('2', (1,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre bir mal üzerindeki tasarruf hakkının iki veya daha fazla kimse tarafından zincirleme akit yapılmak suretiyle malın el değiştirmeden doğrudan sonuncu kişiye devredilmesi hâlinde aradaki safhalar nasıl değerlendirilir?',
  ['Aradaki safhaların her biri ayrı bir teslimdir.'],
  ['Yalnızca ilk ve son safha teslim sayılır.', 'Tüm safhalar tek teslim sayılır.', 'Aradaki safhalar teslim sayılmaz.', 'Yalnızca son safha teslim sayılır.', 'Aradaki safhalar hizmet sayılır.'],
  '3065 sayılı Kanun m. 2/2 uyarınca zincirleme akitle malın el değiştirmeden doğrudan sonuncu kişiye devredilmesi hâlinde aradaki safhaların her biri ayrı bir teslimdir.')

k('zor', 'madde', '2/5', [('2', (4,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’nun uygulanmasında arsa karşılığı inşaat işlerinde aşağıdakilerden hangileri yapılmış sayılır?',
  ['Arsa sahibi tarafından konut veya işyerine karşılık müteahhide arsa payı teslimi', 'Müteahhit tarafından arsa payına karşılık arsa sahibine konut veya işyeri teslimi'],
  ['Müteahhit tarafından arsa sahibine hizmet ifası', 'Arsa sahibinden müteahhide yalnızca kiralama', 'İnşaatın başlatılması nedeniyle ruhsat teslimi', 'Arsa payının tapuda tescilinin ertelenmesi', 'Arsa sahibi tarafından müteahhide finansman hizmeti'],
  '3065 sayılı Kanun m. 2/5 uyarınca arsa karşılığı inşaat işlerinde arsa sahibi tarafından müteahhide arsa payı teslimi ve müteahhit tarafından arsa sahibine konut veya işyeri teslimi yapılmış sayılır. Trampa da iki ayrı teslim hükmündedir.')

k('zor', 'madde', '3', [('3', (0, 1, 2, 3))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 3 uyarınca aşağıdakilerden hangileri teslim sayılan hâller arasında __yer almaz__?',
  ['Vergiye tabi hizmetten işletme personelinin karşılıksız yararlandırılması', 'Bir hizmetin karşılığının başka bir hizmet olması', 'Malın zincirleme akitle doğrudan sonuncu kişiye devredilmesi'],
  ['Vergiye tabi malların işletmeden vergiye tabi işlemler dışındaki amaçlarla çekilmesi', 'Vergiye tabi malların personele ücret veya ikramiye olarak verilmesi', 'Mülkiyeti muhafaza kaydıyla yapılan satışlarda zilyedliğin devri', 'Teslimi vergiden istisna edilmiş mallar için vergiye tabi malların kullanılması', 'Vergiye tabi malların hediye olarak verilmesi'],
  '3065 sayılı Kanun m. 3 uyarınca işletmeden çekilme, personele ücret, prim, ikramiye, hediye gibi namlarla verme, istisna edilmiş mallar için kullanılma ve mülkiyeti muhafaza kaydıyla satışta zilyedliğin devri teslim sayılır. Karşılıksız yararlandırma m. 5 uyarınca hizmet sayılır; zincirleme akit ve karşılıklı hizmet ise m. 2 ve m. 4’te ayrıca düzenlenmiştir.')

k('orta', 'madde', '4/1', [('4', (0,))],
  '**3065 sayılı Katma Değer Vergisi Kanunu’na göre hizmet aşağıdakilerden hangisidir?**',
  ['Teslim ve teslim sayılan haller ile mal ithalatı dışında kalan işlemler'],
  ['Yalnızca bir şeyin imal edilmesi', 'Yalnızca kiralama işlemleri', 'Yalnızca bedeli para olan işlemler', 'Yalnızca serbest meslek faaliyetleri', 'Mal ithalatı dahil bütün işlemler'],
  '3065 sayılı Kanun m. 4/1 uyarınca hizmet, teslim ve teslim sayılan haller ile mal ithalatı dışında kalan işlemlerdir.')

k('zor', 'madde', '4/2', [('4', (2,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre bir hizmetin karşılığının bir mal teslimi veya diğer bir hizmet olması hâlinde bu işlemler nasıl vergilendirilir?',
  ['Her biri ayrı işlem olup teslim veya hizmet hükümlerine göre ayrı ayrı vergilendirilir.'],
  ['Tek işlem sayılıp yalnızca bedeli yüksek olan vergilendirilir.', 'Vergilendirilmez.', 'Yalnızca hizmet vergilendirilir.', 'Yalnızca mal teslimi vergilendirilir.', 'İki işlem birleştirilip tek vergi hesaplanır.'],
  '3065 sayılı Kanun m. 4/2 uyarınca bir hizmetin karşılığının bir mal teslimi veya diğer bir hizmet olması hâlinde bunların her biri ayrı işlem olup teslim veya hizmet hükümlerine göre ayrı ayrı vergilendirilirler.')

k('orta', 'madde', '5', [('5', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre vergiye tabi bir hizmetten işletme sahibinin, işletme personelinin veya diğer şahısların karşılıksız yararlandırılması nasıl nitelenir?',
  ['Hizmet sayılır.'],
  ['Teslim sayılır.', 'Vergiden istisna edilmiştir.', 'İhracat sayılır.', 'Vergiye tabi değildir.', 'Ancak işletme sahibi için hizmet sayılır.'],
  '3065 sayılı Kanun m. 5 uyarınca vergiye tabi bir hizmetten işletme sahibinin, işletme personelinin veya diğer şahısların karşılıksız yararlandırılması hizmet sayılır.')

k('orta', 'madde', '6', [('6', (0, 1))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 6 uyarınca malların teslimi bakımından işlemin Türkiye’de yapılmış sayılması için aşağıdakilerden hangisi aranır?',
  ['Malların teslim anında Türkiye’de bulunması'],
  ['Malın Türkiye’de üretilmiş olması', 'Malın Türkiye’de depolanmış olması', 'Malın bedelinin Türkiye’de ödenmesi', 'Alıcının Türk vatandaşı olması', 'Faturanın Türkiye’de düzenlenmesi'],
  '3065 sayılı Kanun m. 6 uyarınca işlemlerin Türkiye’de yapılması, malların teslim anında Türkiye’de bulunmasını, hizmetin Türkiye’de yapılmasını veya hizmetten Türkiye’de faydalanılmasını ifade eder.')

k('zor', 'madde', '7', [('7', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre Türkiye ile yabancı ülkeler arasında yapılan taşımacılık ile transit taşıma işlerinde hizmetin hangi kısmı Türkiye’de yapılmış sayılır?',
  ['İç parkura isabet eden kısmı'],
  ['Tamamı', 'Yurt dışı parkura isabet eden kısmı', 'Yalnızca yükleme kısmı', 'Yalnızca boşaltma kısmı', 'Yarısı'],
  '3065 sayılı Kanun m. 7 uyarınca bu işlerde hizmetin iç parkura isabet eden kısmı Türkiye’de yapılmış sayılır.')

k('zor', 'madde', '8/1', [('8', (0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 8/1 uyarınca aşağıdakilerden hangileri katma değer vergisinin mükellefidir?',
  ['İthalatta mal ve hizmet ithal edenler', 'Transit taşımalarda gümrük veya geçiş işlemine muhatap olanlar', 'Müzayede mahallerinde yapılan satışlarda bu satışları yapanlar', 'Her türlü şans ve talih oyunlarını tertip edenler'],
  ['Malı satın alan nihai tüketiciler', 'Malın nakliyesini yapan sürücüler', 'Fatura düzenleyen muhasebeciler', 'Gümrük müşavirleri', 'Mal depolayan antrepo işleticileri'],
  '3065 sayılı Kanun m. 8/1 uyarınca ithalatta mal ve hizmet ithal edenler, transit taşımalarda gümrük veya geçiş işlemine muhatap olanlar, müzayede mahallerinde satış yapanlar ve şans oyunlarını tertip edenler mükelleftir.')

k('dip', 'madde', '8/2', [('8', (11,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre vergiye tabi bir işlem söz konusu olmadığı hâlde düzenledikleri fatura veya benzeri vesikalarda katma değer vergisi gösterenler bakımından aşağıdakilerden hangisi doğrudur?',
  ['Bu vergiyi ödemekle mükelleftirler.'],
  ['Vergi ödemekle yükümlü değildirler.', 'Yalnızca alıcı bu vergiyi öder.', 'Gösterilen vergi Hazineye gelir kaydedilmez.', 'Vergi yalnızca ceza olarak tahsil edilir.', 'Gösterilen vergi yalnızca indirim konusu yapılır.'],
  '3065 sayılı Kanun m. 8/2 uyarınca vergiye tabi bir işlem söz konusu olmadığı veya KDV’yi fatura veya benzeri vesikalarda göstermeye hakkı bulunmadığı hâlde düzenlediği bu tür vesikalarda KDV gösterenler bu vergiyi ödemekle mükelleftirler.')

k('zor', 'madde', '9/1', [('9', (1,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre mükellefin Türkiye içinde ikametgâhı, işyeri, kanuni merkezi ve iş merkezinin bulunmaması hâllerinde vergi alacağının emniyet altına alınması amacıyla kimlerin verginin ödenmesinden sorumlu tutulabileceğini hangi makam belirler?',
  ['Vergiye tabi işlemlere taraf olanlar; Maliye Bakanlığı'],
  ['Vergiye tabi işlemlere taraf olanlar; Gümrük idaresi', 'İşlemi yapan mükellefin ortakları; Maliye Bakanlığı', 'Yalnızca alıcılar; Gelir İdaresi', 'Yalnızca satıcılar; vergi daireleri', 'İşlemin tarafı olmayanlar; Maliye Bakanlığı'],
  '3065 sayılı Kanun m. 9/1 uyarınca bu hâllerde ve gerekli görülen diğer hâllerde Maliye Bakanlığı, vergi alacağının emniyet altına alınması amacıyla vergiye tabi işlemlere taraf olanları verginin ödenmesinden sorumlu tutabilir.')

k('zor', 'madde', '9/2', [('9', (3,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre belgesiz mal bulundurdukları veya belgesiz hizmet satın aldıkları tespit edilen mükelleflere alış belgelerinin ibrazı için tespit tarihinden itibaren ne kadar süre verilir?',
  ['10 günlük süre'],
  ['5 günlük süre', '7 günlük süre', '15 günlük süre', '30 günlük süre', 'Bir aylık süre'],
  '3065 sayılı Kanun m. 9/2 uyarınca belgesiz mal bulunduran veya belgesiz hizmet satın alan mükelleflere, alış belgelerinin ibrazı için tespit tarihinden itibaren 10 günlük süre verilir.')

k('orta', 'madde', '9/2', [('9', (3,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre verilen sürede alış belgeleri ibraz edilemeyen mal ve hizmetler için katma değer vergisi hangi bedel üzerinden hesaplanarak re’sen tarh edilir?',
  ['Tespit tarihindeki emsal bedeli'],
  ['Mükellefin beyan ettiği bedel', 'Malın defter değeri', 'Malın maliyet bedeli', 'Bir önceki yılın ortalama satış bedeli', 'Malın sigorta bedeli'],
  '3065 sayılı Kanun m. 9/2 uyarınca belgesi ibraz edilemeyen mal ve hizmetlerin tespit tarihindeki emsal bedeli üzerinden hesaplanan KDV, alışlarını belgeleyemeyen mükellef adına re’sen tarh edilir ve bu tarhiyata vergi ziyaı cezası uygulanır.')

k('dip', 'madde', '9/3', [('9', (5,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre Tarım Ürünleri Lisanslı Depoculuk Kanununa göre düzenlenen ürün senetlerinin, ürünü depodan çekecek olanlara teslimine ait katma değer vergisinin ödenmesinden kim sorumludur?',
  ['Lisanslı depo işleticileri'],
  ['Ürün senedi sahipleri', 'Ürün ihtisas borsaları', 'Ürünü depodan çekenler', 'Ticaret borsaları', 'Gümrük idareleri'],
  '3065 sayılı Kanun m. 9/3 uyarınca bu teslimlere ait KDV’nin ödenmesinden lisanslı depo işleticileri sorumludur.')

k('orta', 'madde', '10/b', [('10', (0, 2))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre malın tesliminden veya hizmetin yapılmasından önce fatura veya benzeri belgeler verilmesi hâllerinde vergiyi doğuran olay ne zaman meydana gelir?',
  ['Belgelerin düzenlenmesiyle, belgelerde gösterilen miktarla sınırlı olarak'],
  ['Malın teslimiyle', 'Bedelin tahsil edilmesiyle', 'Yıl sonunda', 'Beyanname verilmesiyle', 'Belgelerin vergi dairesine ibraz edilmesiyle'],
  '3065 sayılı Kanun m. 10 (b) bendi uyarınca malın tesliminden veya hizmetin yapılmasından önce fatura veya benzeri belgeler verilmesi hâllerinde, bu belgelerde gösterilen miktarla sınırlı olmak üzere fatura veya benzeri belgelerin düzenlenmesiyle vergiyi doğuran olay meydana gelir.')

k('orta', 'madde', '10/c', [('10', (0, 3))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre kısım kısım mal teslimi veya hizmet yapılması mutat olan hâllerde vergiyi doğuran olay ne zaman meydana gelir?',
  ['Her bir kısmın teslimi veya bir kısım hizmetin yapılmasıyla'],
  ['Son kısmın teslimiyle', 'İlk kısmın teslimiyle', 'Bedelin tamamen ödenmesiyle', 'Sözleşmenin imzalanmasıyla', 'Yıllık beyanname verilmesiyle'],
  '3065 sayılı Kanun m. 10 (c) bendi uyarınca kısım kısım mal teslimi veya hizmet yapılması mutat olan veya bu hususlarda mutabık kalınan hâllerde her bir kısmın teslimi veya bir kısım hizmetin yapılmasıyla vergiyi doğuran olay meydana gelir.')

k('orta', 'madde', '10/d', [('10', (0, 4))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre komisyoncular vasıtasıyla veya konsinyasyon suretiyle yapılan satışlarda vergiyi doğuran olay ne zaman meydana gelir?',
  ['Malların alıcıya teslimiyle'],
  ['Malların komisyoncuya teslimiyle', 'Komisyon sözleşmesinin yapılmasıyla', 'Komisyon bedelinin ödenmesiyle', 'Malların depoya girişiyle', 'Komisyoncunun hesap vermesiyle'],
  '3065 sayılı Kanun m. 10 (d) bendi uyarınca komisyoncular vasıtasıyla veya konsinyasyon suretiyle yapılan satışlarda malların alıcıya teslimiyle vergiyi doğuran olay meydana gelir.')

k('orta', 'madde', '10/e', [('10', (0, 5))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre malın alıcıya veya onun adına hareket edenlere gönderilmesi hâlinde vergiyi doğuran olay ne zaman meydana gelir?',
  ['Malın nakliyesine başlanması veya nakliyeci veya sürücüye tevdiiyle'],
  ['Malın alıcıya ulaşmasıyla', 'Malın bedelinin tahsil edilmesiyle', 'Malın muayene edilmesiyle', 'Malın depoya girişiyle', 'Malın faturalandırılması anıyla'],
  '3065 sayılı Kanun m. 10 (e) bendi uyarınca malın alıcıya veya onun adına hareket edenlere gönderilmesi hâlinde, malın nakliyesine başlanması veya nakliyeci veya sürücüye tevdiiyle vergiyi doğuran olay meydana gelir.')

k('zor', 'madde', '10/g', [('10', (0, 7))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre su, elektrik, gaz, ısıtma, soğutma ve benzeri enerji dağıtım veya kullanımlarında vergiyi doğuran olay ne zaman meydana gelir?',
  ['Bedellerinin tahakkuk ettirilmesiyle'],
  ['Bedellerinin tahsil edilmesiyle', 'Sayaç okunmasıyla', 'Abonelik sözleşmesinin yapılmasıyla', 'Yıl sonunda', 'Faturanın ödenmesiyle'],
  '3065 sayılı Kanun m. 10 (g) bendi uyarınca su, elektrik, gaz, ısıtma, soğutma ve benzeri enerji dağıtım veya kullanımlarında bunların bedellerinin tahakkuk ettirilmesiyle vergiyi doğuran olay meydana gelir.')

k('zor', 'madde', '10/ı', [('10', (0, 9))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre ithalatta vergiyi doğuran olay, gümrük vergisine tabi olmayan işlemlerde ne zaman meydana gelir?',
  ['Gümrük beyannamesinin tescili ile'],
  ['Malın gümrük bölgesine girmesiyle', 'Malın depoya konulmasıyla', 'Bedelin yurt dışına ödenmesiyle', 'Malın alıcıya teslimiyle', 'Gümrük vergisi borcunun doğmasıyla'],
  '3065 sayılı Kanun m. 10 (ı) bendi uyarınca ithalatta vergiyi doğuran olay, gümrük vergisi ödeme mükellefiyetinin başlaması, gümrük vergisine tabi olmayan işlemlerde ise gümrük beyannamesinin tescilidir.')

k('zor', 'madde', '10/j', [('10', (0, 10))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre ikametgâhı, işyeri, kanuni merkezi ve iş merkezi Türkiye’de bulunmayanlar tarafından yapılan Türkiye ile yabancı ülkeler arasındaki taşımacılık ile transit taşımacılıkta vergiyi doğuran olay ne zaman meydana gelir?',
  ['Gümrük bölgesine girilmesi veya gümrük bölgesinden çıkılmasıyla'],
  ['Taşıma sözleşmesinin yapılmasıyla', 'Taşıma bedelinin tahsil edilmesiyle', 'Malın alıcıya teslimiyle', 'Taşıma faturasının düzenlenmesiyle', 'Aracın ilk yükleme yapmasıyla'],
  '3065 sayılı Kanun m. 10 (j) bendi uyarınca bu taşımalarda gümrük bölgesine girilmesi veya gümrük bölgesinden çıkılmasıyla vergiyi doğuran olay meydana gelir.')

k('dip', 'madde', '10/k', [('10', (0, 11))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre Tarım Ürünleri Lisanslı Depoculuk Kanununa göre düzenlenen ürün senetlerinin temsil ettiği ürünler bakımından vergiyi doğuran olay ne zaman meydana gelir?',
  ['Ürünlerin depodan çekilmesiyle'],
  ['Ürün senedinin düzenlenmesiyle', 'Ürün senedinin borsada satılmasıyla', 'Ürünün depoya kabul edilmesiyle', 'Ürün bedelinin ödenmesiyle', 'Ürün senedinin ciro edilmesiyle'],
  '3065 sayılı Kanun m. 10 (k) bendi uyarınca ürün senetlerinin temsil ettiği ürünlerin depodan çekilmesiyle vergiyi doğuran olay meydana gelir.')

k('orta', 'madde', '11/1-a', [('11', (1,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 11/1 (a) bendi uyarınca aşağıdakilerden hangileri vergiden müstesnadır?',
  ['İhracat teslimleri ve bu teslimlere ilişkin hizmetler', 'Yurt dışındaki müşteriler için yapılan hizmetler', 'Serbest bölgelerdeki müşteriler için yapılan fason hizmetler'],
  ['Serbest bölge dışındaki müşteriler için yapılan fason hizmetler', 'Türkiye’de ikamet edenlere yapılan perakende satışlar', 'Yurt içinde yapılan her türlü ihracat amaçlı satışlar', 'Yurt dışından alınan her türlü hizmet', 'İhracatçıya yapılan her türlü hizmet'],
  '3065 sayılı Kanun m. 11/1 (a) bendi uyarınca ihracat teslimleri ve bunlara ilişkin hizmetler, yurt dışındaki müşteriler için yapılan hizmetler, serbest bölgelerdeki müşteriler için yapılan fason hizmetler ve karşılıklı roaming hizmetleri vergiden müstesnadır.')

k('zor', 'madde', '11/1-c', [('11', (6, 7))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 11/1 (c) bendine göre ihraç edilmek şartıyla imalatçılar tarafından ihracatçılara teslim edilen malların ihracatçıya teslim tarihini takip eden ay başından itibaren - - - - içinde ihraç edilmesi hâlinde tecil edilen vergi - - - - .\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['3 ay - terkin olunur'],
  ['6 ay - terkin olunur', '3 ay - iade olunur', '1 yıl - terkin olunur', '3 ay - tahsil olunur', '6 ay - iade olunur'],
  '3065 sayılı Kanun m. 11/1 (c) bendi uyarınca malların ihracatçıya teslim tarihini takip eden ay başından itibaren 3 ay içinde ihraç edilmesi hâlinde tecil edilen vergi terkin olunur.')

k('dip', 'madde', '11/1-c', [('11', (12,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre ihracatın mücbir sebepler veya beklenmedik durumlar nedeniyle üç ay içinde gerçekleştirilememesi hâlinde, en geç üç aylık sürenin dolduğu tarihten itibaren - - - - içinde başvuran ihracatçılara - - - - ek süre verilebilir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['onbeş gün - üç aya kadar'],
  ['otuz gün - üç aya kadar', 'onbeş gün - altı aya kadar', 'yedi gün - bir aya kadar', 'otuz gün - altı aya kadar', 'on gün - iki aya kadar'],
  '3065 sayılı Kanun m. 11/1 (c) bendi uyarınca ihracat üç ay içinde gerçekleştirilemezse, en geç üç aylık sürenin dolduğu tarihten itibaren onbeş gün içinde başvuran ihracatçılara Maliye Bakanlığınca veya vergi dairelerince üç aya kadar ek süre verilebilir.')

k('zor', 'madde', '11/1-b', [('11', (2,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre Türkiye’de ikamet etmeyen yolcuların satın alarak Türkiye dışına götürdükleri mallar bakımından aşağıdakilerden hangisi doğrudur?',
  ['Teslim anında KDV tahsil edilir; gümrükten çıkış anında fatura veya belge ibrazında tahsil edilen KDV iade olunur.'],
  ['Teslim anında KDV tahsil edilmez.', 'KDV hiçbir şekilde iade edilmez.', 'KDV yalnızca yolcunun ülkesine iade edilir.', 'KDV yalnızca bir yıl sonra iade edilir.', 'KDV iadesi beyanname verilerek yapılır.'],
  '3065 sayılı Kanun m. 11/1 (b) bendi uyarınca Türkiye’de ikamet etmeyen yolcuların satın alarak Türkiye dışına götürdükleri malların teslimi anında KDV tahsil edilir; gümrükten malın çıkışı anında fatura veya belgenin ibrazında tahsil edilen KDV iade olunur.')

k('orta', 'madde', '12/2', [('12', (5,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 12 uyarınca “yurt dışındaki müşteri” tabiri aşağıdakilerden hangilerini ifade eder?',
  ['İkametgâhı, işyeri, kanuni ve iş merkezi yurt dışında olan alıcılar', 'Yurt içinde bulunan bir firmanın yurt dışında kendi adına müstakilen faaliyet gösteren şubeleri'],
  ['Yalnızca yabancı uyruklu gerçek kişiler', 'Yalnızca yurt dışında yerleşik tüzelkişiler', 'Yurt içindeki firmanın yurt dışındaki bağımsız olmayan temsilcileri', 'Türk vatandaşı olup yurt dışında çalışanlar', 'Yurt dışında bulunan tüm yolcular'],
  '3065 sayılı Kanun m. 12/2 uyarınca yurt dışındaki müşteri tabiri, ikametgâhı, işyeri, kanuni ve iş merkezi yurt dışında olan alıcılar ile yurt içinde bulunan bir firmanın yurt dışında kendi adına müstakilen faaliyet gösteren şubelerini ifade eder.')

k('zor', 'madde', '12/2', [('12', (5, 6, 7))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre bir hizmetin yurt dışındaki müşteriler için yapılan hizmet sayılabilmesi için aşağıdaki şartlardan hangileri yerine getirilmiş olmalıdır?',
  ['Hizmetin yurt dışındaki bir müşteri için yapılmış olması', 'Hizmetten yurt dışında faydalanılması'],
  ['Hizmet bedelinin döviz olarak tahsil edilmesi', 'Hizmetin Türkiye’de yapılması', 'Müşterinin Türk vatandaşı olması', 'Hizmetin gümrük bölgesinde verilmesi', 'Hizmet bedelinin banka aracılığıyla tahsili'],
  '3065 sayılı Kanun m. 12/2 uyarınca bir hizmetin yurt dışındaki müşteriler için yapılan hizmet sayılabilmesi için hizmetin yurt dışındaki bir müşteri için yapılmış olması ve hizmetten yurt dışında faydalanılması şarttır.')

k('zor', 'madde', '13/g', [('13', (8,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 13 uyarınca Özel Tüketim Vergisi Kanununa ekli (II) sayılı listede yer alan malların hangi kuruma teslimi vergiden müstesnadır?',
  ['Cumhurbaşkanlığı merkez teşkilatına'],
  ['Türkiye Büyük Millet Meclisi Başkanlığına', 'Genel Kurmay Başkanlığına', 'Hazine ve Maliye Bakanlığına', 'Danıştay Başkanlığına', 'Anayasa Mahkemesi Başkanlığına'],
  '3065 sayılı Kanun m. 13 (g) bendi uyarınca 4760 sayılı Özel Tüketim Vergisi Kanununa ekli (II) sayılı listede yer alan malların Cumhurbaşkanlığı merkez teşkilatına teslimi vergiden müstesnadır.')

k('dip', 'madde', '13/b', [('13', (3,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 13 (b) bendinin uygulanmasında aşağıdakilerden hangileri deniz taşıma aracı olarak kabul __edilmez__?',
  ['Gezi, eğlence, spor ve amatör balıkçılık gibi faaliyetlerde kullanılan araçlar', 'Özel tekneler', 'Yatlar'],
  ['Yük gemileri', 'Yolcu feribotları', 'Tanker gemileri', 'Konteyner gemileri', 'Römorkörler'],
  '3065 sayılı Kanun m. 13 (b) bendi uyarınca bu bendin uygulanmasında gezi, eğlence, spor ve amatör balıkçılık gibi faaliyetlerde kullanılan araçlar, özel tekne ve yatlar deniz taşıma aracı olarak kabul edilmez.')

k('orta', 'madde', '14', [('14', (0, 1))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 14 uyarınca transit ve Türkiye ile yabancı ülkeler arasında yapılan taşımacılık işlerindeki istisna, ikametgâhı, kanuni merkezi ve iş merkezi Türkiye’de bulunmayan mükelleflere hangi şartla tanınır?',
  ['İlgili ülkeler itibarıyla karşılıklı olmak şartıyla'],
  ['Taşıma bedelinin döviz olarak alınması şartıyla', 'Yazılı sözleşme yapılması şartıyla', 'Mükellefin Türkiye’de temsilci atamış olması şartıyla', 'Taşımanın en az üç ülkeyi kapsaması şartıyla', 'Yalnızca kara taşımacılığı olması şartıyla'],
  '3065 sayılı Kanun m. 14 uyarınca Cumhurbaşkanı tarafından belirlenecek taşıma işleri vergiden müstesnadır ve bu istisna, ikametgâhı, kanuni merkezi ve iş merkezi Türkiye’de bulunmayan mükelleflere ilgili ülkeler itibarıyla karşılıklı olmak şartıyla tanınır.')

k('zor', 'madde', '15/1', [('15', (0, 1, 2))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 15 uyarınca __karşılıklı olmak kaydıyla__ vergiden müstesna tutulan teslim ve hizmetler aşağıdakilerden hangisidir?',
  ['Yabancı devletlerin Türkiye’deki diplomatik temsilciliklerine, konsolosluklarına ve diplomatik haklara sahip mensuplarına yapılan teslim ve hizmetler'],
  ['Uluslararası anlaşmalarla vergi muafiyeti tanınan uluslararası kuruluşlara yapılan teslim ve hizmetler', 'Yurt dışındaki müşteriler için yapılan hizmetler', 'Serbest bölgelerdeki müşteriler için yapılan fason hizmetler', 'İhracat teslimleri', 'İhracatçıya mal teslim eden imalatçıların teslimleri'],
  '3065 sayılı Kanun m. 15/1 (a) bendi karşılıklı olmak kaydıyla yabancı devletlerin diplomatik temsilcilik, konsolosluk ve diplomatik haklara sahip mensuplarına yapılan teslim ve hizmetleri istisna eder. (b) bendindeki uluslararası kuruluşlar için karşılıklılık şartı aranmaz, muafiyet uluslararası anlaşmalara dayanır.')

k('orta', 'madde', '16', [('16', (0, 1, 3))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 16 uyarınca ithalde vergiden müstesna olanlar aşağıdakilerden hangileridir?',
  ['Bu Kanuna göre teslimleri vergiden istisna edilen mal ve hizmetlerin ithali', 'Gümrük Kanunundaki transit rejimi hükümlerinin uygulandığı mallar', 'Gümrük Kanunundaki antrepo rejimi hükümlerinin uygulandığı mallar'],
  ['Her türlü ticari mal ithalatı', 'Yalnızca kamu kurumlarınca yapılan ithalat', 'Yalnızca yatırım malı ithalatı', 'Tüketim amaçlı kesin ithalat', 'Gümrük vergisi ödenerek serbest dolaşıma girenler'],
  '3065 sayılı Kanun m. 16/1 uyarınca bu Kanuna göre teslimleri vergiden istisna edilen mal ve hizmetlerin ithali ile Gümrük Kanunundaki transit ve gümrük antrepo rejimleri, geçici depolama ve serbest bölge hükümlerinin uygulandığı mallar vergiden müstesnadır.')

k('zor', 'madde', '17/1', [('17', (1,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 17/1 uyarınca kültür ve eğitim amacı taşıyan istisnalardan yararlanabilen kurum ve kuruluşlar aşağıdakilerden hangileridir?',
  ['Siyasi partiler ve sendikalar', 'Kamu menfaatine yararlı dernekler', 'Tarımsal amaçlı kooperatifler', 'Üniversiteler'],
  ['Anonim şirketler', 'Limited şirketler', 'Kolektif şirketler', 'Komandit şirketler', 'Serbest meslek erbabı'],
  '3065 sayılı Kanun m. 17/1 uyarınca genel ve katma bütçeli daireler, il özel idareleri, belediyeler, köyler, üniversiteler, siyasi partiler ve sendikalar, kamu menfaatine yararlı dernekler, tarımsal amaçlı kooperatifler gibi sayılan kurum ve kuruluşlar istisnadan yararlanır; ticari şirketler bu sayımda yer almaz.')

k('zor', 'madde', '17/3', [('17', (12, 13))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 17/3 (a) bendi uyarınca askeri amaç taşıyan istisna kapsamında aşağıdakilerden hangileri yer alır?',
  ['Askerî fabrika, tersane ve atölyeler', 'Orduevi ve bağlı şubeleri', 'Askerî kantinler', 'Askerî müzeler'],
  ['Emniyet kantinleri', 'Belediye gazinoları', 'Kamu hastaneleri', 'Üniversite kafeteryaları', 'Polis okulları'],
  '3065 sayılı Kanun m. 17/3 (a) bendi askerî fabrika, tersane ve atölyeler, orduevi ve bağlı şubeleri, askerî gazinolar, kışla gazinoları, vardiya yatakhaneleri, özel, yerel ve kış eğitim merkezleri, askerî kantinler ve askerî müzelerin kuruluş amaçlarına uygun teslim ve hizmetlerini istisna eder.')

k('zor', 'madde', '17/4-a', [('17', (16, 17, 18))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 17/4 (a) ve (b) bentleri uyarınca vergiden müstesna olan teslim ve hizmetleri yapanlar aşağıdakilerden hangileridir?',
  ['Gelir Vergisi Kanununa göre vergiden muaf esnaf', 'Kazançları basit usulde tespit edilen mükellefler', 'Gelir Vergisi Kanununa göre gerçek usulde vergiye tabi olmayan çiftçiler'],
  ['Kazancı gerçek usulde tespit edilen esnaf', 'Bilanço esasına göre defter tutan çiftçiler', 'Serbest meslek kazanç defteri tutan avukatlar', 'Kurumlar vergisi mükellefi şirketler', 'Ticari kazancı işletme hesabına göre tespit edilenler'],
  '3065 sayılı Kanun m. 17/4 (a) bendi vergiden muaf esnaf ile basit usulde vergilendirilen mükellefler, (b) bendi ise gerçek usulde vergiye tabi olmayan çiftçiler ile GVK m. 66’ya göre vergiden muaf serbest meslek erbabı tarafından yapılan teslim ve hizmetleri istisna eder.')

k('orta', 'madde', '17/4-d', [('17', (21,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 17/4 (d) bendi uyarınca vergiden müstesna olan gayrimenkul kiralamaları aşağıdakilerden hangileridir?',
  ['İktisadi işletmelere dahil olmayan gayrimenkullerin kiralanması', 'Milli Eğitim Bakanlığına bağlı okullarda kantin olarak belirlenen alanların okul aile birlikleri tarafından kiraya verilmesi'],
  ['İktisadi işletmelere dahil gayrimenkullerin kiralanması', 'Ticari binaların kiralanması', 'Her türlü taşınmazın kiralanması', 'Özel okullarda kantin kiralanması', 'Otel ve pansiyon işletmeciliği'],
  '3065 sayılı Kanun m. 17/4 (d) bendi iktisadi işletmelere dahil olmayan gayrimenkullerin kiralanması işlemlerini ve MEB’e bağlı okullarda kantin olarak belirlenen alanların okul aile birlikleri tarafından kiraya verilmesini istisna eder.')

k('orta', 'madde', '17/4-n', [('17', (35,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 17/4 (n) bendi uyarınca hangi kuruma verilen haber hizmetleri vergiden müstesnadır?',
  ['Basın, Yayın ve Enformasyon Genel Müdürlüğüne'],
  ['Anadolu Ajansına', 'Radyo ve Televizyon Üst Kuruluna', 'Türkiye Radyo ve Televizyon Kurumuna', 'Basın İlan Kurumuna', 'Rekabet Kurumuna'],
  '3065 sayılı Kanun m. 17/4 (n) bendi uyarınca Basın, Yayın ve Enformasyon Genel Müdürlüğüne verilen haber hizmetleri vergiden müstesnadır.')

k('dip', 'madde', '17/4-j', [('17', (30,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 17/4 (j) bendi uyarınca boru hattı ile yapılan hangi taşıma hizmetleri vergiden müstesnadır?',
  ['Yabancı ham petrol, gaz ve bunların ürünlerinin taşınması'],
  ['Yerli ham petrolün taşınması', 'Yerli doğalgazın taşınması', 'Su ve elektrik dağıtımı', 'Rafine ürünlerin kara yoluyla taşınması', 'Bütün akaryakıt taşımaları'],
  '3065 sayılı Kanun m. 17/4 (j) bendi boru hattı ile yapılan yabancı ham petrol, gaz ve bunların ürünlerinin taşınması hizmetlerini vergiden müstesna tutar.')

k('orta', 'madde', '18/1', [('18', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre vergiden istisna edilmiş işlemleri yapanlar vergiye tâbi tutulmalarını nasıl talep edebilirler?',
  ['İlgili vergi dairesine yazılı başvuruda bulunarak'],
  ['Gelir İdaresi Başkanlığına elektronik beyanla', 'Gümrük idaresine dilekçe vererek', 'Ticaret odasına bildirimde bulunarak', 'Defterdarlığa sözlü başvuruyla', 'Noter aracılığıyla ihtarname çekerek'],
  '3065 sayılı Kanun m. 18/1 uyarınca vergiden istisna edilmiş işlemleri yapanlar, ilgili vergi dairesine yazılı başvuruda bulunarak belirtecekleri işlem türleri için vergiye tâbi tutulmalarını talep edebilirler.')

k('zor', 'madde', '18/1', [('18', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre istisnadan vazgeçme talebinin kapsamı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Dilekçede belirtilen ve dilekçe tarihinden sonra ifa edilen işlemlerin tamamını kapsaması şarttır.'],
  ['Dilekçe tarihinden önce ifa edilen işlemleri de kapsar.', 'Yalnızca bir işlemi kapsayabilir.', 'İşlemlerin en az yarısını kapsaması yeterlidir.', 'Devam etmekte olan işlemleri de kapsar.', 'Yalnızca ihracat işlemlerini kapsayabilir.'],
  '3065 sayılı Kanun m. 18/1 uyarınca talebin dilekçede belirtilen ve dilekçe tarihinden sonra ifa edilen işlemlerin tamamını kapsaması şarttır; mükellefiyetin devam etmekte olan işlemlere şümulü yoktur.')

k('zor', 'madde', '18/3', [('18', (2,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre istisnadan vazgeçerek mükellef olanlar mükellefiyetten ne zaman çıkabilirler ve süre bitiminden önce çıkma talebinde bulunmazlarsa ne olur?',
  ['Üç yıl geçmedikçe çıkamazlar; talepte bulunmazlarsa mükellefiyet yeniden üç yıl uzatılmış sayılır.'],
  ['Bir yıl geçmedikçe çıkamazlar; mükellefiyet yeniden bir yıl uzatılır.', 'Dilediklerinde çıkabilirler; mükellefiyet kendiliğinden sona erer.', 'İki yıl geçmedikçe çıkamazlar; mükellefiyet iki yıl uzatılır.', 'Beş yıl geçmedikçe çıkamazlar; mükellefiyet sona erer.', 'Üç yıl geçmedikçe çıkamazlar; mükellefiyet kendiliğinden sona erer.'],
  '3065 sayılı Kanun m. 18/3 uyarınca bu şekilde mükellef olanlar üç yıl geçmedikçe mükellefiyetten çıkamazlar; üç yıllık sürenin bitiminden önce çıkma talebinde bulunmadıkları takdirde mükellefiyet yeniden üç yıl süre ile uzatılmış sayılır.')

k('orta', 'madde', '19', [('19', (0, 1))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre katma değer vergisine ilişkin istisna ve muafiyetler nasıl düzenlenir?',
  ['Ancak bu Kanuna hüküm eklenmek veya bu Kanunda değişiklik yapılmak suretiyle düzenlenir.'],
  ['Diğer kanunlara hüküm eklenerek düzenlenebilir.', 'Yönetmelikle düzenlenebilir.', 'Maliye Bakanlığı genel tebliğiyle düzenlenebilir.', 'Belediye meclisi kararıyla düzenlenebilir.', 'Vergi dairesi müdürlüğünün kararıyla düzenlenebilir.'],
  '3065 sayılı Kanun m. 19 uyarınca diğer kanunlardaki vergi muaflık ve istisna hükümleri bu vergi bakımından geçersizdir; KDV’ye ilişkin istisna ve muafiyetler ancak bu Kanuna hüküm eklenmek veya bu Kanunda değişiklik yapılmak suretiyle düzenlenir. Uluslararası anlaşma hükümleri saklıdır.')

k('orta', 'madde', '20/1', [('20', (0, 1))],
  '**3065 sayılı Katma Değer Vergisi Kanunu’na göre teslim ve hizmet işlemlerinde matrah nedir?**',
  ['Bu işlemlerin karşılığını teşkil eden bedel'],
  ['İşlemin yapıldığı yerdeki rayiç değer', 'İşlemin maliyet bedeli', 'Alıcının beyan ettiği değer', 'Malın defter değeri', 'İşlemin vergi dahil toplam tutarı'],
  '3065 sayılı Kanun m. 20/1 uyarınca teslim ve hizmet işlemlerinde matrah, bu işlemlerin karşılığını teşkil eden bedeldir.')

k('zor', 'madde', '21', [('21', (0, 1, 2, 3))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 21 uyarınca ithalatta verginin matrahını oluşturan unsurlar aşağıdakilerden hangileridir?',
  ['İthal edilen malın gümrük vergisi tarhına esas olan kıymeti', 'İthalat sırasında ödenen her türlü vergi, resim, harç ve paylar', 'Mal bedeli üzerinden hesaplanan fiyat farkı, kur farkı gibi ödemeler'],
  ['Malın ihraç edildiği ülkedeki perakende satış fiyatı', 'Gümrük beyannamesinin tesciline kadar yapılan, vergilendirilmiş giderler hariç ithalatçının kâr marjı', 'Gümrük beyannamesinin tesciliden sonra doğan depolama giderleri', 'Yurt içi satış sırasında doğacak nakliye giderleri', 'Hesaplanan katma değer vergisi'],
  '3065 sayılı Kanun m. 21 uyarınca ithalatta matrah, malın gümrük vergisi tarhına esas olan kıymeti, ithalat sırasında ödenen vergi, resim, harç ve paylar ile gümrük beyannamesinin tescil tarihine kadar yapılan diğer giderler ve fiyat farkı, kur farkı gibi ödemelerin toplamıdır.')

k('zor', 'madde', '23/f', [('23', (6,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 23 (f) bendi uyarınca ikinci el motorlu kara taşıtı veya taşınmaz ticaretiyle uğraşan mükelleflerin, KDV mükellefi olmayanlardan alıp vasfında esaslı değişiklik yapmadan sattıkları bu varlıkların tesliminde matrah nedir?',
  ['Alış bedeli düşüldükten sonra kalan tutar'],
  ['Satış bedelinin tamamı', 'Alış bedelinin tamamı', 'Satış bedelinin yarısı', 'Amortisman düşüldükten sonra kalan tutar', 'Vergi değeri'],
  '3065 sayılı Kanun m. 23 (f) bendi uyarınca ikinci el motorlu kara taşıtı veya taşınmaz ticaretiyle iştigal eden mükelleflerce KDV mükellefi olmayanlardan alınarak vasfında esaslı değişiklik yapılmaksızın satılanların tesliminde matrah alış bedeli düşüldükten sonra kalan tutardır.')

k('orta', 'madde', '25', [('25', (0, 1, 2))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 25 uyarınca aşağıdakilerden hangileri matraha dahil __değildir__?',
  ['Fatura ve benzeri vesikalarda gösterilen ticari teamüllere uygun miktardaki iskontolar', 'Hesaplanan katma değer vergisi'],
  ['Teslim alanın gösterdiği yere kadar satıcı tarafından yapılan taşıma giderleri', 'Ambalaj giderleri', 'Vade farkı', 'Kur farkı', 'Servis adı altında sağlanan menfaatler'],
  '3065 sayılı Kanun m. 25 uyarınca ticari teamüllere uygun iskontolar ile hesaplanan KDV matraha dahil değildir. Taşıma, ambalaj, vade farkı, kur farkı ve servis gibi unsurlar m. 24 uyarınca matraha dahildir.')

k('orta', 'madde', '26', [('26', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre bedelin döviz ile hesaplanması hâlinde döviz hangi andaki cari kur üzerinden Türk parasına çevrilir?',
  ['Vergiyi doğuran olayın meydana geldiği andaki'],
  ['Faturanın düzenlendiği günkü', 'Beyanname verme tarihindeki', 'Ödeme tarihindeki', 'Dönem sonundaki', 'Sözleşme tarihindeki'],
  '3065 sayılı Kanun m. 26 uyarınca bedelin döviz ile hesaplanması hâlinde döviz, vergiyi doğuran olayın meydana geldiği andaki cari kur üzerinden Türk parasına çevrilir.')

k('zor', 'madde', '27', [('27', (0, 1))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 27 uyarınca matrah olarak emsal bedeli veya emsal ücreti hangi hâllerde esas alınır?',
  ['Bedeli bulunmayan işlemlerde', 'Bedeli bilinmeyen işlemlerde', 'Bedelin paradan başka değerler olması hâlinde', 'Bedelin emsal bedeline göre açık biçimde düşük olup haklı sebeple açıklanamaması hâlinde'],
  ['Bedelin alıcı tarafından geç ödenmesi hâlinde', 'Bedelin döviz cinsinden belirlenmesi hâlinde', 'İşlemin kısım kısım yapılması hâlinde', 'Faturanın geç düzenlenmesi hâlinde', 'Bedelin peşin ödenmesi hâlinde'],
  '3065 sayılı Kanun m. 27 uyarınca bedeli bulunmayan veya bilinmeyen işlemler ile bedelin paradan başka değerler olması hâlinde, ayrıca bedelin emsal bedeline göre açık bir şekilde düşük olup mükellefçe haklı bir sebeple açıklanamaması hâlinde matrah emsal bedeli veya emsal ücretidir.')

k('orta', 'madde', '29/1', [('29', (0, 1, 2, 3, 4))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 29/1 uyarınca mükelleflerin hesaplanan KDV’den indirebilecekleri vergiler aşağıdakilerden hangileridir?',
  ['Kendilerine yapılan teslim ve hizmetler dolayısıyla fatura ve benzeri vesikalarda gösterilen KDV', 'İthal olunan mal ve hizmetler dolayısıyla ödenen KDV', 'Vergi kesintisi yapmakla sorumlu tutulanlarca sorumlu sıfatıyla beyan edilerek ödenen KDV'],
  ['Ödenen damga vergisi', 'Gelir vergisi stopajı', 'Özel tüketim vergisi', 'Ödenen kurumlar vergisi', 'Ödenen emlak vergisi'],
  '3065 sayılı Kanun m. 29/1 uyarınca mükellefler, kendilerine yapılan teslim ve hizmetler dolayısıyla fatura ve benzeri vesikalarda gösterilen KDV’yi, ithalde ödenen KDV’yi, envantere göre hesap dönemi başındaki mallara ait KDV’yi ve sorumlu sıfatıyla beyan edilerek ödenen KDV’yi indirebilirler.')

k('zor', 'madde', '29/2', [('29', (5,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre bir vergilendirme döneminde indirilecek KDV toplamının hesaplanan KDV toplamından fazla olması hâlinde aradaki fark ne olur?',
  ['Sonraki dönemlere devrolunur ve iade edilmez.'],
  ['Derhâl nakden iade edilir.', 'Hazineye irat kaydedilir.', 'Gider olarak yazılır ve devredilmez.', 'Yalnızca bir sonraki yıla devredilir.', 'Mükellefin talebiyle mahsup edilir.'],
  '3065 sayılı Kanun m. 29/2 uyarınca indirilecek KDV toplamı hesaplanan KDV toplamından fazla olduğu takdirde aradaki fark sonraki dönemlere devrolunur ve iade edilmez (kanunda öngörülen istisnai iade hâlleri saklıdır).')

k('dip', 'madde', '29/4', [('29', (7,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 29/4 uyarınca Vergi Usul Kanununun 322 nci maddesine göre değersiz hâle gelen alacaklara ilişkin hesaplanan ve beyan edilen KDV hangi dönemde indirim konusu yapılabilir?',
  ['Alacağın zarar yazıldığı vergilendirme döneminde'],
  ['Alacağın doğduğu dönemde', 'Alacağın tahsil edildiği dönemde', 'Alacağın vadesinin geldiği dönemde', 'Alacak hakkında dava açıldığı dönemde', 'Taksitlerin sona erdiği dönemde'],
  '3065 sayılı Kanun m. 29/4 uyarınca VUK m. 322’ye göre değersiz hâle gelen alacaklara ilişkin hesaplanan ve beyan edilen KDV, alacağın zarar yazıldığı vergilendirme döneminde indirim konusu yapılabilir.')

k('zor', 'madde', '30', [('30', (0, 1, 2, 3, 4))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 30 uyarınca aşağıdakilerden hangileri hesaplanan KDV’den indirilemez?',
  ['Vergiye tabi olmayan malların teslimi ve hizmet ifası ile ilgili alış vesikalarında gösterilen KDV', 'Faaliyeti binek otomobil kiralama olanlar dışındaki işletmelere ait binek otomobillerin alış vesikalarında gösterilen KDV', 'Kazancın tespitinde indirimi kabul edilmeyen giderler dolayısıyla ödenen KDV'],
  ['Faaliyeti binek otomobil kiralama olanların bu amaçla kullandıkları otomobillere ait KDV', 'Deprem sonucu zayi olan mallara ait KDV', 'Sel felaketi sonucu zayi olan mallara ait KDV', 'İthal olunan mallar dolayısıyla ödenen KDV', 'Ticari mal alışlarında gösterilen KDV'],
  '3065 sayılı Kanun m. 30 uyarınca vergiye tabi olmayan veya istisna edilmiş mallarla ilgili KDV, işletmelere ait binek otomobillerinin KDV’si (kiralama veya işletme amaçlı kullananlar hariç), deprem, sel ve Maliye Bakanlığınca ilan edilen yangın hâlleri dışında zayi olan mallara ait KDV ve kazancın tespitinde indirimi kabul edilmeyen giderlere ait KDV indirilemez.')

k('orta', 'madde', '33', [('33', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre indirim hakkı tanınan işlemlerle indirim hakkı tanınmayan işlemlerin birlikte yapılması hâlinde fatura ve benzeri vesikalarda gösterilen KDV bakımından hangisi doğrudur?',
  ['Ancak indirim hakkı tanınan işlemlere isabet eden kısmı indirim konusu yapılır.'],
  ['Verginin tamamı indirim konusu yapılır.', 'Verginin yarısı indirim konusu yapılır.', 'Hiçbir kısmı indirim konusu yapılamaz.', 'İndirim hakkı tanınmayan işlemlere isabet eden kısmı indirilir.', 'Yalnızca ithalde ödenen kısmı indirilir.'],
  '3065 sayılı Kanun m. 33/1 uyarınca indirim hakkı tanınan ve tanınmayan işlemlerin birlikte yapılması hâlinde fatura ve benzeri vesikalarda gösterilen KDV’nin ancak indirim hakkı tanınan işlemlere isabet eden kısmı indirim konusu yapılır.')

k('orta', 'madde', '34', [('34', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 34 uyarınca yurt içinden sağlanan veya ithal olunan mal ve hizmetlere ait KDV’nin indirilebilmesi için aşağıdaki şartlardan hangileri aranır?',
  ['Verginin alış faturası veya benzeri vesikalar ve gümrük makbuzu üzerinde ayrıca gösterilmesi', 'Bu vesikaların kanuni defterlere kaydedilmesi'],
  ['Vesikaların noter onaylı olması', 'Vesikaların vergi dairesine ayrıca bildirilmesi', 'Ödemenin banka yoluyla yapılması', 'Vesikaların elektronik ortamda saklanması', 'Vergi levhasının bulundurulması'],
  '3065 sayılı Kanun m. 34/1 uyarınca yurt içinden sağlanan veya ithal olunan mal ve hizmetlere ait KDV, alış faturası veya benzeri vesikalar ve gümrük makbuzu üzerinde ayrıca gösterilmek ve bu vesikalar kanuni defterlere kaydedilmek şartıyla indirilebilir.')

k('zor', 'madde', '35', [('35', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre malların iade edilmesi, işlemin gerçekleşmemesi veya işlemden vazgeçilmesi gibi sebeplerle matrahta değişiklik olduğunda vergi hangi dönemde düzeltilir?',
  ['Değişikliğin vuku bulduğu dönem içinde'],
  ['Vergiyi doğuran olayın meydana geldiği dönemde', 'Takip eden takvim yılında', 'Mükellefiyetin sona erdiği dönemde', 'İşlemin yapıldığı hesap döneminde', 'Yıllık beyannamenin verildiği dönemde'],
  '3065 sayılı Kanun m. 35 uyarınca matrahta değişiklik vukubulduğu hâllerde mükellefler vergiyi, değişikliğin mahiyetine uygun şekilde ve değişikliğin vukubulduğu dönem içinde düzeltirler. İade olunan malların fiilen işletmeye girmiş olması ve girişin defter kayıtları ile beyannamede gösterilmesi şarttır.')

k('kolay', 'madde', '37', [('37', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre aksine hüküm bulunmadıkça mükellefler hangi usulde vergilendirilir?',
  ['Gerçek usulde'],
  ['Götürü usulde', 'Basit usulde', 'Telafi edici usulde', 'Beyana dayalı götürü usulde', 'Hasılat esaslı usulde'],
  '3065 sayılı Kanun m. 37 uyarınca aksine hüküm bulunmadıkça mükellefler gerçek usulde vergilendirilirler.')

k('zor', 'capraz-madde', '39', [('39', (0, 1, 2, 3, 4))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre vergilendirme dönemi, götürü usulde vergilendirilen mükellefler için - - - - , vergi kesintisi yapmakla sorumlu tutulanlar için - - - - dır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['bir takvim yılı - bir ay'],
  ['bir ay - bir takvim yılı', 'üç ay - bir ay', 'bir takvim yılı - üç ay', 'altı ay - bir ay', 'üç ay - bir takvim yılı'],
  '3065 sayılı Kanun m. 39/2 uyarınca götürü usulde vergilendirilen mükellefler için vergilendirme dönemi bir takvim yılı, vergi kesintisi yapmakla sorumlu tutulanlar için bir aydır.')

k('orta', 'madde', '40/3', [('40', (2,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre herhangi bir vergilendirme döneminde vergiye tabi işlemleri bulunmayan mükellefler bakımından aşağıdakilerden hangisi doğrudur?',
  ['Beyanname vermek mecburiyetindedirler.'],
  ['Beyanname vermek zorunda değildirler.', 'Yalnızca yıl sonunda beyanname verirler.', 'Yalnızca dönem sonunda bildirim yaparlar.', 'Mükellefiyetleri kendiliğinden sona erer.', 'Beyannameyi yalnızca talepleri hâlinde verirler.'],
  '3065 sayılı Kanun m. 40/3 uyarınca herhangi bir vergilendirme döneminde vergiye tabi işlemleri bulunmayan mükellefler de beyanname vermek mecburiyetindedirler.')

k('zor', 'madde', '40/4', [('40', (3,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre ithalatta alınan KDV hangi beyana dayanılarak tarh olunur?',
  ['Gümrük giriş beyannamesindeki beyana göre'],
  ['Aylık KDV beyannamesine göre', 'Yıllık gelir beyannamesine göre', 'Muhtasar beyannameye göre', 'Ba-bs bildirimine göre', 'Vergi levhası bilgisine göre'],
  '3065 sayılı Kanun m. 40/4 uyarınca ithalatta alınan KDV gümrük giriş beyannamesindeki beyan üzerine tarh olunur; gümrük giriş beyannamesi verilmeyen hâller, motorlu kara taşıtları ile yük ve yolcu taşımaları ve transit taşımalara ait KDV ise mükelleflerin yapacakları özel beyan üzerine tarh olunur.')

k('zor', 'capraz-madde', '41 ve 46', [('41', (0,)), ('46', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre beyanname vermek mecburiyetinde olan mükellefler vergilendirme dönemini takip eden ayın - - - - günü akşamına kadar beyanname verir ve beyanname verecekleri ayın - - - - günü akşamına kadar vergiyi öder.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['yirmidördüncü - yirmialtıncı'],
  ['yirmibirinci - yirmiüçüncü', 'yirminci - yirmialtıncı', 'yirmidördüncü - yirmiüçüncü', 'yirmibirinci - yirmialtıncı', 'yirmialtıncı - yirmidördüncü'],
  '3065 sayılı Kanun m. 41/1 uyarınca mükellefler beyannamelerini vergilendirme dönemini takip eden ayın yirmidördüncü günü akşamına kadar verir; m. 46/1 uyarınca beyanname verecekleri ayın yirmialtıncı günü akşamına kadar ödemek zorundadırlar.')

k('zor', 'capraz-madde', '41 ve 46', [('41', (0,)), ('46', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre vergi kesintisi yapmakla sorumlu tutulanlar katma değer vergisi beyannamelerini vergilendirme dönemini takip eden ayın - - - - günü akşamına kadar verir ve vergiyi beyanname verecekleri ayın - - - - günü akşamına kadar öder.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['yirmibirinci - yirmiüçüncü'],
  ['yirmidördüncü - yirmialtıncı', 'yirminci - yirmialtıncı', 'yirmidördüncü - yirmiüçüncü', 'yirmibirinci - yirmialtıncı', 'yirmiüçüncü - yirmibirinci'],
  '3065 sayılı Kanun m. 41/1 uyarınca vergi kesintisi yapmakla sorumlu tutulanlar beyannamelerini dönemi takip eden ayın yirmibirinci günü akşamına kadar verir; m. 46/1 uyarınca vergiyi beyanname verecekleri ayın yirmiüçüncü günü akşamına kadar öderler.')

k('zor', 'madde', '41/4', [('41', (3,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre işi bırakan mükelleflerin katma değer vergisi beyannamesi ne zamana kadar verilir?',
  ['İşin bırakıldığı tarihi izleyen ayın yirmidördüncü günü akşamına kadar'],
  ['İşin bırakıldığı tarihten itibaren onbeş gün içinde', 'İşin bırakıldığı ayın sonuna kadar', 'İşin bırakıldığı tarihi izleyen ayın yirmibirinci günü akşamına kadar', 'İşin bırakıldığı tarihi izleyen yılın başına kadar', 'İşin bırakıldığı tarihten itibaren otuz gün içinde'],
  '3065 sayılı Kanun m. 41/4 uyarınca işi bırakan mükelleflerin katma değer vergisi beyannamesi, işin bırakıldığı tarihi izleyen ayın yirmidördüncü günü akşamına kadar verilir.')

k('zor', 'madde', '43', [('43', (0, 1, 2, 3))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre gayrimenkul teslimlerinde mükellefin istemi hâlinde katma değer vergisi hangi vergi dairesince tarh olunur?',
  ['Gayrimenkulün bulunduğu yer vergi dairesince'],
  ['Mükellefin ikametgâhının bulunduğu yer vergi dairesince', 'Alıcının bağlı olduğu vergi dairesince', 'En yakın gümrük idaresince', 'Defterdarlık merkez vergi dairesince', 'Tapu müdürlüğünün bağlı olduğu vergi dairesince'],
  '3065 sayılı Kanun m. 43/3 uyarınca gayrimenkul teslimlerinde mükellefin istemi hâlinde KDV, beyan üzerine gayrimenkulün bulunduğu yer vergi dairesince tarh olunur. Genel kural m. 43/1 uyarınca mükellefin iş yerinin bulunduğu yer vergi dairesidir.')

k('zor', 'madde', '44', [('44', (0, 1, 2))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre adi ortaklıklarda katma değer vergisi kimin adına tarh olunur?',
  ['Verginin ödenmesinden müteselsilen sorumlu olmak üzere ortaklardan herhangi biri adına'],
  ['Yalnızca ortaklığın tüm ortakları adına ayrı ayrı', 'Yalnızca en büyük paya sahip ortak adına', 'Yalnızca ortaklığı temsil eden vekil adına', 'Ortaklığın muhasebecisi adına', 'Yalnızca ilk kurucu ortak adına'],
  '3065 sayılı Kanun m. 44 uyarınca KDV, mükellef gerçek veya tüzelkişiler adına tarh olunur; adi ortaklıklarda verginin ödenmesinden müteselsilen sorumlu olmak üzere ortaklardan herhangi biri adına tarh olunur.')

k('zor', 'madde', '45', [('45', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre beyanname posta ile gönderilmişse vergi, beyannamenin vergiyi tarh edecek daireye geldiği tarihi takip eden hangi süre içinde tarh edilir?',
  ['Yedi gün içinde'],
  ['Üç gün içinde', 'Onbeş gün içinde', 'Otuz gün içinde', 'Bir ay içinde', 'Yirmi gün içinde'],
  '3065 sayılı Kanun m. 45 uyarınca KDV beyannamenin verildiği günde, beyanname posta ile gönderilmişse vergiyi tarh edecek daireye geldiği tarihi takip eden yedi gün içinde tarh edilir.')

k('orta', 'madde', '46/2', [('46', (1,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre ithalde alınan katma değer vergisi ne zaman ödenir?',
  ['Gümrük vergisi ile birlikte ve aynı zamanda'],
  ['Gümrük vergisinden önce', 'Gümrük vergisinden sonra, ertesi ayın yirmialtıncı gününe kadar', 'Beyannamenin tescilinden itibaren otuz gün içinde', 'Malın depodan çıkışında', 'Yıl sonunda toplu olarak'],
  '3065 sayılı Kanun m. 46/2 uyarınca ithalde alınan KDV, gümrük vergisi ile birlikte ve aynı zamanda ödenir.')

k('dip', 'madde', '46/5', [('46', (5,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre Maliye Bakanlığı, Vergi Usul Kanunu uyarınca işletme hesabı esasına göre defter tutan mükelleflerin ödeme zamanını en fazla hangi tarihe kadar uzatmaya yetkilidir?',
  ['Beyannamenin verildiği ayı takip eden ikinci ayın sonuna kadar'],
  ['Beyannamenin verildiği ayın sonuna kadar', 'Beyannamenin verildiği ayı takip eden ayın sonuna kadar', 'Beyannamenin verildiği ayı takip eden üçüncü ayın sonuna kadar', 'Takvim yılının sonuna kadar', 'Beyannamenin verildiği ayı takip eden ikinci ayın yirmibeşine kadar'],
  '3065 sayılı Kanun m. 46/5 uyarınca Maliye Bakanlığı, Vergi Usul Kanunu uyarınca işletme hesabı esasına göre defter tutan mükelleflerin ödeme zamanını beyannamenin verildiği ayı takip eden ikinci ayın sonuna kadar uzatmaya yetkilidir.')

k('orta', 'madde', '47', [('47', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre ithal sırasında alınan KDV nerede ayrıca gösterilir?',
  ['Gümrük makbuzunda'],
  ['Gümrük beyannamesi ekinde', 'İthalatçının faturasında', 'Vergi levhasında', 'Taşıma senedinde', 'Sigorta poliçesinde'],
  '3065 sayılı Kanun m. 47 uyarınca ithal sırasında alınan KDV gümrük makbuzunda ayrıca gösterilir.')

k('zor', 'madde', '50', [('50', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 50 uyarınca gümrükte tarh edilen katma değer vergisi aşağıdakilerden hangilerine tebliğ edilir?',
  ['Tarh sırasında hazır bulunan mükellefe', 'Mükellefin kanuni temsilcisine', 'Adına hareket eden komisyoncusuna', 'Gümrük veya geçiş işlemine muhatap olanlara'],
  ['Mükellefin muhasebecisine', 'Yalnızca vergi dairesi müdürüne', 'Taşıyıcı firma sürücüsüne', 'Mükellefin ortaklarının tümüne', 'Mükellefin ticaret odasına'],
  '3065 sayılı Kanun m. 50/1 uyarınca gümrükte tarh edilen KDV, tarh sırasında hazır bulunan mükellefe, kanuni temsilcisine, adına hareket eden komisyoncusuna ve gümrük veya geçiş işlemine muhatap olanlara tebliğ edilir.')

k('zor', 'madde', '54', [('54', (0, 1, 2, 3, 4, 5))],
  '3065 sayılı Katma Değer Vergisi Kanunu m. 54 uyarınca mükelleflerin defter kayıtlarında en az aşağıdaki hususlardan hangilerinin açıkça gösterilmesi şarttır?',
  ['Vergi konusu işlemlerin mahiyeti, vergisiz tutarları, hesaplanan vergi ve indirilebilir vergi miktarları', 'Vergiden istisna edilen işlemlerin indirim hakkı tanınan ve tanınmayanlara göre mahiyeti ve ayırımı', 'İndirim konusu yapılamayacak işlemlerin niteliği ve bu işlemlerle ilgili vergi miktarları', 'Matrah ve indirim miktarlarındaki değişmelerle ödenen, terkin edilen ve iade olunan vergiler'],
  ['Mükellefin ortaklarının kişisel borçları', 'Yıllık kâr dağıtım tutarları', 'İşyeri kira sözleşmelerinin süreleri', 'Personelin ücret bordroları', 'Mükellef işletmenin pazarlama bütçesi'],
  '3065 sayılı Kanun m. 54/1 uyarınca KDV mükellefleri defter kayıtlarında en az vergi konusu işlemlerin mahiyeti, vergisiz tutarları, hesaplanan ve indirilebilir vergi miktarları; istisna edilen işlemlerin ayırımı; indirim konusu yapılamayacak işlemler ve matrah ile indirimlerdeki değişmeleri açıkça gösterirler.')

k('zor', 'madde', '55', [('55', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre mükelleflerin fabrika, imalathane, ticarethane, şube, satış mağazası ve depolarında mevcut ilk madde, yarı mamul ve mamul madde stokları, üçüncü şahıslara satılmış veya rehnedilmiş olsa dahi nasıl nitelenir?',
  ['Katma Değer Vergisi ile zam ve cezalarının teminatı hükmündedir.'],
  ['Yalnızca vergi aslının teminatı hükmündedir.', 'Üçüncü kişilerin hakları saklı olmak üzere teminat sayılır.', 'Teminat hükmünde sayılmaz.', 'Yalnızca cezaların teminatı hükmündedir.', 'Rehin hakkı sahibine öncelik tanınır.'],
  '3065 sayılı Kanun m. 55 uyarınca bu stoklar, üçüncü şahıslara satılmış veya rehnedilmiş olsa dahi KDV ile zam ve cezalarının teminatı hükmündedir ve bedellerinden ilk önce sözü edilen Hazine alacağı tahsil olunur.')

k('zor', 'madde', '56', [('56', (0, 1))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre belirlenen asgari randıman oranları ve asgari birim satış bedelleri bakımından mükelleflerin KDV’si için aşağıdakilerden hangisi doğrudur?',
  ['Bu oranlara ve bedellere göre hesaplanacak KDV’den aşağı olamaz.'],
  ['Bu oranlara göre hesaplanan KDV’nin yarısından aşağı olamaz.', 'Bu oranlara göre hesaplanan KDV’yi aşamaz.', 'Bu oranlar yalnızca bilgi amaçlıdır, bağlayıcı değildir.', 'Bu oranlara bağlı kalmaksızın beyan esastır.', 'Bu oranlar yalnızca götürü usuldeki mükelleflere uygulanır.'],
  '3065 sayılı Kanun m. 56 uyarınca Maliye Bakanlığı belli iş ve sanat kolları için asgari randıman oranları ile asgari birim satış bedellerini belirlemeye yetkilidir; mükelleflerin KDV’si bu oranlara ve birim satış bedellerine göre hesaplanacak KDV’den aşağı olamaz.')

k('orta', 'madde', '57', [('57', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre perakende satışı yapılan mallara ait etiketlerde hangi hususun açıkça belirtilmesi gerekir?',
  ['Katma Değer Vergisinin satış fiyatına dahil olup olmadığının'],
  ['Malın üretim tarihinin', 'Malın maliyet bedelinin', 'Malın ithal edilip edilmediğinin', 'İndirilecek verginin tutarının', 'Malın vergi dairesine bildirildiğinin'],
  '3065 sayılı Kanun m. 57/1 uyarınca perakende satışı yapılan mallara ait etiketlerde KDV’nin satış fiyatına dahil olup olmadığı açıkça belirtilir; vergi satış fiyatından hariç ise bunun miktarı ayrıca gösterilir.')

k('zor', 'madde', '58', [('58', (0,))],
  '3065 sayılı Katma Değer Vergisi Kanunu’na göre mükellefin vergiye tabi işlemleri üzerinden hesaplanan KDV ile mükellefçe indirilebilecek KDV, gelir ve kurumlar vergisi matrahlarının tespitinde nasıl değerlendirilir?',
  ['Gider olarak kabul edilmez.'],
  ['Gider olarak kabul edilir.', 'Yalnızca hesaplanan KDV gider yazılır.', 'Yalnızca indirilebilecek KDV gider yazılır.', 'Matrahın yarısı oranında gider yazılır.', 'Yalnızca kurumlar vergisi matrahında gider yazılır.'],
  '3065 sayılı Kanun m. 58 uyarınca hesaplanan KDV ile mükellefçe indirilebilecek KDV, gelir ve kurumlar vergisi matrahlarının tespitinde gider olarak kabul edilmez.')

# ---------------- ÇIKTI ----------------
ids = [q['id'] for q in OUT]
assert len(ids) == len(set(ids))
json.dump(OUT, open('d:/Yazılım/657astro/src/data/gys-sorular-ozgun-icra-vergi.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(OUT))
