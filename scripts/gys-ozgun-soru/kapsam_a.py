# 657 sayılı DMK: sınav kapsamında olup aktif sorusu bulunmayan maddeler (kapsam-girdi-a.json)
import json
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
exec(compile(open(D + 'gece-a-02-lib.py', encoding='utf-8').read(), 'lib', 'exec'))
_n = [0]
def _kod(no):
    if no.startswith('Ek Madde '): return 'ek-' + no[9:]
    if no.startswith('Geçici Madde '): return 'gecici-' + no[13:]
    return no
def _lbl(no):
    if no[0].isdigit(): return '657 s. Devlet Memurları Kanunu m. ' + no
    return '657 s. Devlet Memurları Kanunu ' + no
def t(sev, tur, no, idx, soru, dogru, yanlis, acik, bolum='657:temel'):
    _n[0] += 1
    Q('kapsam-a-%03d' % _n[0], '657', bolum, '657', sev, tur, _lbl(no), [('657', _kod(no))], [(no, tuple(idx))], soru, dogru, yanlis, acik)
K = '657 sayılı Devlet Memurları Kanunu’na göre'

# ---- 61 istisnai memurluklar
t('orta', 'madde', '61', [1],
  f'{K}, istisnai memurluğa atananlar hakkında atanma, sınavlar, kademe ilerlemesi ve derece yükselmesi dışında kalan hükümlerin uygulanması bakımından aşağıdakilerden hangisi doğrudur?',
  ['Bu konular dışındaki bütün hükümler uygulanır.'],
  ['Kanunun hiçbir hükmü uygulanmaz.', 'Yalnızca disiplin hükümleri uygulanır.', 'Yalnızca izin hükümleri uygulanır.', 'Hükümler ancak Cumhurbaşkanı kararıyla uygulanır.', 'Yalnızca mali haklara ilişkin hükümler uygulanır.'],
  'Madde 61/1 uyarınca istisnai memurluklara atananlara atanma, sınavlar, kademe ilerlemesi ve derece yükselmesi dışında kalan bütün hükümler uygulanır. Kademe ve derece hükümleri ise ayrı bir başlangıç koşuluna bağlıdır (ikinci fıkra).')

t('zor', 'vaka-yorum', '61', [2],
  'İstisnai bir memuriyet kadrosuna atanan bir memur için kademe ilerlemesi ve derece yükselmesine ilişkin hükümlerin uygulanmaya başlama anı tartışılmaktadır.\n**Buna göre bu hükümler, aşağıdaki tarihlerden hangisinden itibaren uygulanır?**',
  ['Atandığı kadronun derece aylığının ilk kademesini kazanılmış hak olarak elde ettiği tarihten'],
  ['Göreve başladığı tarihten itibaren', 'Atama kararının yayımlandığı tarihten itibaren', 'Adaylık süresinin tamamlandığı tarihten', 'Atandığı kadronun derecesine ulaştığı tarihten', 'Atandığı yılı izleyen yılın başından itibaren'],
  'Madde 61/2 uyarınca istisnai memuriyet kadrosuna atananlar için kademe ilerlemesi ve derece yükselmesi hükümleri, atandıkları kadronun derece aylığının ilk kademesini kazanılmış hak olarak elde ettikleri tarihten itibaren uygulanır.')

# ---- 155 aylık tutarı
t('kolay', 'madde', '155', [1],
  f'{K}, memurların derece ve kademelerine göre aylık tutarı nasıl belirlenir?',
  ['Gösterge rakamlarının, o yıl genel bütçe kanununda belirlenen katsayıyla çarpılmasıyla'],
  ['Gösterge rakamlarının, Cumhurbaşkanınca her ay belirlenen katsayıyla çarpılmasıyla', 'Gösterge rakamlarının, kurum bütçesinde yazılı katsayıyla çarpılmasıyla', 'Kadro derecesinin, hizmet yılına bölünmesiyle', 'Gösterge rakamlarının, enflasyon oranıyla toplanmasıyla', 'Ek gösterge rakamının, kademe sayısıyla çarpılmasıyla'],
  'Madde 155 uyarınca 36. maddedeki sınıflara ait gösterge tablosundaki rakamların, genel bütçe kanununda o yıl için tespit edilen katsayı ile çarpılması sonucu bulunan miktar, derece ve kademelerdeki memurların aylık tutarlarını gösterir.')

# ---- 159 adaylık süreleri
t('orta', 'vaka-yorum', '159', [1],
  'Adaylık süresini tamamlayarak asıl memurluğa atanan bir memur, adaylıkta geçirdiği sürenin ilerideki derece ve kademe ilerlemelerinde dikkate alınıp alınmayacağını sormaktadır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Süreler hem kademe ilerlemesinde hem derece yükselmesinde değerlendirilir.'],
  ['Süreler hiçbir hâlde değerlendirilmez.', 'Sürelerin yalnızca yarısı değerlendirilir.', 'Süreler yalnızca derece yükselmesinde değerlendirilir.', 'Süreler yalnızca kademe ilerlemesinde değerlendirilir.', 'Süreler ancak kurum amirinin onayıyla değerlendirilir.'],
  'Madde 159 uyarınca adaylık süresi sonunda asıl memurluğa atananların adaylıkta geçirdikleri süreler hem kademe ilerlemelerinde hem de derece yükselmelerinde değerlendirilir.')

# ---- 163 istisnai memuriyetlerden ayrılanlar
t('zor', 'vaka-yorum', '163', [2, 3],
  'Bu Kanuna tabi bir kurumdan istisnai bir memuriyete atanmış olan memur, daha sonra eski sınıfına dönmek istemiştir.\n**Buna göre istisnai memuriyette geçirdiği süre nasıl değerlendirilir?**',
  ['Normal derece terfii sürelerine karşılık sayılır; artan kısım kademe terfiinde dikkate alınır.'],
  ['Hiçbir süre dikkate alınmaz; başlangıç derecesine atanır.', 'Yalnızca kademe terfiinde, derece tayininde değil, dikkate alınır.', 'Sürenin yarısı derece terfiine sayılır, kalanı silinir.', 'Süre, ancak yeniden adaylık geçirilirse değerlendirilir.', 'Süre, yalnızca emeklilik hesabında dikkate alınır.'],
  'Madde 163 (a) bendi uyarınca bu Kanuna tabi kurumlardan istisnai memuriyete atananların istisnai memuriyette geçirdikleri süre, ayrıldıkları sınıfa dönmek istemeleri hâlinde yeni derecenin tayininde normal derece terfii sürelerine karşılık sayılır. Derece terfii süresine karşılık sayılan süreden geri kalan kısım kademe terfiinde dikkate alınır.')

t('orta', 'madde', '163', [5],
  f'{K}, bu Kanuna tabi olmayan kurumlardan istisnai memuriyete atananların, bu Kanuna tabi kurumlarda bir göreve atanmayı istemeleri hâlinde aşağıdakilerden hangisi uygulanmaz?',
  ['Adaylık hükümleri'],
  ['Girilecek derecenin sınav veya seçmesinde başarılı olma şartı', 'İstisnai memuriyette geçen sürenin derece ilerlemesine sayılması', 'İstisnai memuriyette geçen sürenin kademe ilerlemesine sayılması', 'Girilecek derecenin sınav veya seçmesine katılma şartı', 'Derece ve kademe ilerlemesine ilişkin sürelerin hesabı'],
  'Madde 163 (b) bendi uyarınca Kanuna tabi olmayan kurumlardan atananların istisnai memuriyette geçirdikleri süre, girilecek derecenin sınav veya seçmesini başarmak kaydıyla derece ve kademe ilerlemesine sayılır; bunlar için adaylık hükümleri uygulanmaz.')

t('akademik', 'capraz-madde', '163', [4],
  f'{K}, bu Kanuna tabi kurumlardan istisnai memuriyete atanıp ayrılanların başka bir sınıfa girmek istemeleri hâlinde aşağıdakilerden hangisi geçerlidir?',
  ['Sınıf değiştirme hükümlerine uyulmak kaydıyla, aynı şartlardan yararlanarak başka sınıfa girebilirler.'],
  ['Başka bir sınıfa girmeleri tümüyle yasaktır.', 'Yalnızca eski sınıflarına dönebilirler, başka sınıfa giremezler.', 'Sınıf değiştirme hükümlerinden bağımsız olarak istedikleri sınıfa girerler.', 'Başka sınıfa girebilmeleri için yeniden adaylık geçirmeleri şarttır.', 'Başka sınıfa girebilmeleri Cumhurbaşkanı onayına bağlıdır.'],
  'Madde 163 (a) bendinin son cümlesi uyarınca bu gibiler, aynı şartlardan faydalanarak ve sınıf değiştirmeye ilişkin 71. madde hükümlerine uyulmak kaydıyla başka bir sınıfa da girebilirler.')

# ---- 186 silah altına alınanlar
t('orta', 'vaka-yorum', '186', [2],
  'Hazarda eğitim ve manevra için silah altına alınan bir memurun, silah altına alınmazdan önce kadrosu kaldırılmış ve kendisi açıkta kalmıştır. Memur yedek subay, yedek askeri memur veya yedek astsubay değil, rütbesizdir.\n**Buna göre silah altında bulunduğu sürece kendisine hangi aylık verilir?**',
  ['Kanuni hakkı olan açık aylığının verilmesine devam olunur.'],
  ['Hiçbir aylık verilmez.', 'Açık aylığının yarısı verilir.', 'Rütbe aylığı esas alınarak ödeme yapılır.', 'En düşük derece aylığı verilir.', 'Açık aylığı, silah altından ayrıldığı tarihte toptan ödenir.'],
  'Madde 186 (B) bendi uyarınca yedek subay, yedek askeri memur veya yedek astsubay olmayan ve rütbesiz memurlara kanuni hakları olan açık aylığının verilmesine devam olunur.')

t('akademik', 'madde', '186', [1],
  f'{K}, hazarda eğitim ve manevra için silah altına alınan ve alınmazdan önce kadrosu kaldırılmış olan yedek subay memurların aylıkları bakımından aşağıdakilerden hangisi uygulanır?',
  ['Rütbe aylıklarının açık aylıklarından fazla veya eksik olmasına göre 183 ve 184. madde hükümleri uygulanır.'],
  ['Her durumda yalnızca rütbe aylıkları ödenir.', 'Her durumda yalnızca açık aylıkları ödenir.', 'Aylıkları silah altında bulundukları sürece kesilir.', 'Rütbe ve açık aylıkları birlikte ödenir.', 'Aylık yerine yalnızca harcırah ödenir.'],
  'Madde 186 (A) bendi uyarınca yedek subay, yedek askeri memur veya yedek astsubay olanlara, rütbe aylıklarının açık aylıklarından fazla veya eksik olmasına göre 183 ve 184. madde hükümleri uygulanır.')

# ---- 189 yeniden işe alıştırma
t('orta', 'madde', '189', [1],
  f'{K}, malûllük aylığı bağlanan memurlardan çalışma gücünün artırılabileceği umulanların işe alıştırılmasının usul ve esasları nerede gösterilir?',
  ['Özel kanununda'],
  ['Cumhurbaşkanlığı kararnamesinde', 'Kurumun iç yönergesinde', 'Bakanlar Kurulu kararında', 'Sicil yönetmeliğinde', 'Sağlık kurulu raporunda'],
  'Madde 189/2 uyarınca işe alıştırmanın ne suretle ve hangi esaslara göre yapılacağı özel kanununda gösterilir.')

t('orta', 'vaka-yorum', '189', [1],
  'Malûllük aylığı bağlanan bir devlet memurunun çalışma gücünün artırılabileceği umulmaktadır.\n**Buna göre bu memur için aşağıdakilerden hangisi yapılabilir?**',
  ['Eski sınıfında veya yeni sınıf ya da meslekte çalışabilmesi için işe alıştırılabilir.'],
  ['Kendiliğinden eski kadrosuna iade edilir.', 'Disiplin kuruluna sevk edilir.', 'Aylıksız izne ayrılması zorunludur.', 'Yeniden adaylık geçirmeden yeni kadroya atanır.', 'Malûllük aylığı kesilerek ücretli çalıştırılır.'],
  'Madde 189/1 uyarınca malûllük aylığı bağlananlardan çalışma gücünün artırılabileceği umulanlar, eski sınıflarında veya yeni sınıf yahut meslekte çalışabilmelerini sağlamak üzere işe alıştırılmaya tabi tutulabilirler.')

# ---- 200 pansiyon ücret indirimi
t('kolay', 'vaka-yorum', '200', [0],
  'Pansiyonda ücret indiriminden yararlanan bir memurun çocuğu sınıfta kalmıştır.\n**Buna göre bu çocuk, aynı sınıf için ikinci sene ücret indirimi bakımından nasıl işlem görür?**',
  ['Ücret indiriminden yararlanamaz.'],
  ['Ücret indiriminden aynen yararlanır.', 'Ücret indiriminden yarı oranda yararlanır.', 'Ücret indiriminden yalnızca bir yıl daha yararlanır.', 'Pansiyondan ücretsiz yararlanır.', 'Ücret indirimi kurum amirinin takdirine kalır.'],
  'Madde 200 uyarınca pansiyonlarda ücret indiriminden yararlanan memurların çocukları sınıfta kalırlarsa aynı sınıf için ikinci sene bu haktan yararlanamazlar.')

# ---- Ek 8 geçici süreli görevlendirme
t('orta', 'madde', 'Ek Madde 8', [2],
  f'{K}, memurların diğer kamu kurumlarında geçici süreli görevlendirilebilmesi için, yurtdışında görevlendirilen güvenlik görevlileri hariç olmak üzere görevlendirileceği kurumda aranan şart aşağıdakilerden hangisidir?',
  ['Dördüncü ve daha yukarı bir dereceden boş kadro bulunması'],
  ['Birinci derecede boş kadro bulunması', 'Altıncı ve daha aşağı dereceden boş kadro bulunması', 'Aynı sınıfta yeni kadro ihdas edilmesi', 'Kadronun atamaya açık olması', 'Kurumda en az beş yıllık hizmet bulunması'],
  'Ek Madde 8/1 (a) bendi uyarınca memurun görevlendirileceği kurumda 4. ve daha yukarı bir dereceden boş bir kadro bulunması şarttır; yurtdışında görevlendirilen güvenlik görevlileri bu şartın dışındadır.')

t('orta', 'madde', 'Ek Madde 8', [4],
  f'{K}, geçici süreli olarak başka bir kamu kurumunda görevlendirilen memurun aylığı ile diğer malî ve sosyal hakları kim tarafından karşılanır?',
  ['Kendi kurumları tarafından'],
  ['Görevlendirildiği kurum tarafından', 'Aylık kendi kurumunca, sosyal haklar görevlendirildiği kurumca', 'İki kurum tarafından yarı yarıya', 'Kamu personel otoritesi tarafından', 'Kadrosuz kaldığı için hiçbir kurum tarafından'],
  'Ek Madde 8/1 (c) bendi uyarınca geçici süreli görevlendirilen memurlar, aylıklarını ve diğer malî ve sosyal haklarını kurumlarından alır; kadroları ile ilişkileri ile terfi ve emeklilik hakları devam eder.')

t('zor', 'madde', 'Ek Madde 8', [5],
  f'{K}, memurların bir yılda geçici süreli görevlendirilebilecekleri azami süre (yurtdışında görevlendirilen güvenlik görevlileri hariç) aşağıdakilerden hangisidir?',
  ['Altı ay'],
  ['Üç ay', 'Dokuz ay', 'Bir yıl', 'Bir ay', 'İki yıl'],
  'Ek Madde 8/1 (d) bendi uyarınca geçici süreli görevlendirme süresi bir yılda altı ayı geçemez. Yurtdışında görevlendirilen güvenlik görevlileri için süre en çok iki yıldır; gerekli görülürse bir katına kadar uzatılabilir.')

t('akademik', 'madde', 'Ek Madde 8', [3, 6, 7],
  f'{K}, memurların geçici süreli görevlendirilmesine ilişkin aşağıdaki şartlardan hangileri doğrudur?',
  ['Görevlendirmenin memurun göreviyle ilgili olması şarttır.', 'Görevlendirmede memurun muvafakati aranır.', 'Memur, görevlendirildiği kurumun mevzuatına uymakla yükümlüdür.'],
  ['Görevlendirme için memurun muvafakati aranmaz.', 'Görevlendirme memurun göreviyle ilgili olmak zorunda değildir.', 'Memur kendi kurumunun mevzuatına uymakla yükümlü kalmaz.', 'Görevlendirme yalnızca disiplin cezası almamış memurlara yapılır.', 'Görevlendirme için çalıştığı kurumun izni aranmaz.', 'Görevlendirme ancak en az on yıl hizmeti bulunanlara yapılır.'],
  'Ek Madde 8/1 (b), (e) ve (f) bentleri uyarınca geçici süreli görevlendirilen memur, görevlendirildiği kurumun mevzuatına uymakla yükümlüdür; görevlendirme memurun göreviyle ilgili olmalı ve memurun muvafakati aranmalıdır.')

t('zor', 'madde', 'Ek Madde 8', [8],
  f'{K}, birinci fıkradaki şartlar dışında kamu yararı ve hizmet gerekleri sebebiyle memurların diğer kurumlarda geçici süreli görevlendirilmesi en fazla ne kadar süreyle mümkündür?',
  ['Altı aya kadar'],
  ['Üç aya kadar', 'Bir yıla kadar', 'On iki aya kadar', 'Otuz güne kadar', 'İki yıla kadar'],
  'Ek Madde 8 son fıkra uyarınca memurlar, kamu yararı ve hizmet gerekleri sebebiyle ihtiyaç duyulması hâlinde altı aya kadar geçici süreli olarak görevlendirilebilir.')

# ---- Ek 15, 19, 24
t('kolay', 'madde', 'Ek Madde 15', [0],
  f'{K}, Kanunda geçen “Devlet Memuru” deyimi aşağıdakilerden hangilerinin memurlarını da kapsar?',
  ['Belediyeler ile il özel idarelerinin ve bunların kurdukları birliklerin memurlarını'],
  ['Kamu iktisadi teşebbüslerinin işçilerini', 'Yalnızca merkezî yönetimin memurlarını', 'Kamu bankalarının sözleşmeli personelini', 'Üniversite öğretim üyelerini', 'Özel hukuk tüzel kişilerinin çalışanlarını'],
  'Ek Madde 15 uyarınca Kanunda geçen “Devlet Memuru” deyimi, belediyeler ve il özel idareleri ile bunların kurdukları birlikler memurlarını da kapsar.')

t('kolay', 'madde', 'Ek Madde 19', [0],
  f'{K}, devlet memurlarının uymak zorunda olduğu kılık ve kıyafet kuralları hangi düzenlemelerde öngörülür?',
  ['Kanun, Cumhurbaşkanlığı kararnamesi ve yönetmeliklerde'],
  ['Yalnızca kurum amirinin sözlü talimatlarında', 'Yalnızca genelgelerde', 'Yalnızca Kanunda', 'Yalnızca yönetmeliklerde', 'Yalnızca Yüksek Kurul kararlarında'],
  'Ek Madde 19 uyarınca devlet memurları, kanun, Cumhurbaşkanlığı kararnamesi ve yönetmeliklerin öngördüğü kılık ve kıyafet kurallarına uymak mecburiyetindedirler.')

t('orta', 'madde', 'Ek Madde 24', [1],
  f'{K}, aylıklarını personel kanunlarına göre almakta olanlara ödenebilen avans ödemeleriyle ilgili aşağıdakilerden hangisi doğrudur?',
  ['Aylıkla birlikte kanuni kesintilere tabi tutulur ve ilgilinin ölümü hâlinde geri alınmaz.'],
  ['Avans ödemeleri kanuni kesintilere tabi tutulmaz.', 'Avans ilgilinin ölümü hâlinde mirasçılarından geri alınır.', 'Avans, cari ayın aylığına mahsuben yapılır.', 'Avans yalnızca disiplin cezası almamış memurlara ödenir.', 'Avans yılda bir defaya mahsustur.'],
  'Ek Madde 24 uyarınca personel kanunlarına göre aylık alanlara müteakip ayın aylığına mahsuben avans ödenebilir; bu avanslar ait olduğu aylıkla birlikte kanuni kesintilere tabi tutulur ve ilgililerin ölümü hâlinde geri alınmaz.')

# ---- Ek 31 beraat
t('orta', 'vaka-yorum', 'Ek Madde 31', [1, 2, 3, 4],
  'Görevi sebebiyle hakkında kamu davası açılan bir memur beraat etmiştir. Memur, vekâlet verdiği avukata ücret ödemiş ve dava ile ilgili belgelendirilmiş masraflar yapmıştır.\n**Buna göre bu giderler nasıl karşılanır?**',
  ['Kurumların bütçesine konulacak ödenekten karşılanır.'],
  ['Memur tarafından karşılanır, kurum ödemez.', 'Yargılama giderleri ile birlikte Hazineye yüklenir.', 'Sigorta kuruluşlarınca karşılanır.', 'Ancak kurum amirinin kişisel kararıyla ödenir.', 'Disiplin kurulunca belirlenen oranda ödenir.'],
  'Ek Madde 31 uyarınca görevleri sebebiyle kamu davası açılıp beraat edenlerin vekâlet verdikleri avukata ödedikleri ücret ile belgelendirilmiş dava masrafları kurumların bütçesine konulacak ödenekten karşılanır.')

t('orta', 'madde', 'Ek Madde 31', [2],
  f'{K}, görevleri sebebiyle kamu davası açılıp beraat eden memurlar için avukata ödenen ücretin karşılanmasında hangi tarife esas alınır?',
  ['Avukatlık Asgari Ücret Tarifesi'],
  ['Baroların belirlediği azami tarife', 'Yargılama gideri tarifesi', 'Harçlar tarifesi', 'Baro serbest tarifesi', 'Vekâlet sözleşmesindeki bedel'],
  'Ek Madde 31 (a) bendi uyarınca vekâlet verilen avukata, Avukatlık Asgari Ücret Tarifesine göre ödenen ücret kurumların bütçesine konulacak ödenekten karşılanır.')

# ---- Ek 32 hazırlık ödeneği
t('orta', 'madde', 'Ek Madde 32', [1],
  f'{K}, öğretmenlere ödenen öğretim yılına hazırlık ödeneği ne zaman ve kaç defa ödenir?',
  ['Her öğretim yılında bir defa, öğretim yılının başladığı ay içinde'],
  ['Her ay, öğretim yılı boyunca', 'Her öğretim yılında iki defa, dönem başlarında', 'Her öğretim yılının sonunda bir defa', 'Üç ayda bir, her dönemin ilk ayında', 'Yılda bir defa, takvim yılı başında'],
  'Ek Madde 32 uyarınca hazırlık ödeneği her öğretim yılında bir defaya mahsus olmak üzere ve öğretim yılının başladığı ay içinde Milli Eğitim Bakanı tarafından belirlenecek tarihte ödenir.')

t('zor', 'madde', 'Ek Madde 32', [2],
  f'{K}, öğretim yılına hazırlık ödeneğinin vergi ve kesintiler bakımından durumu aşağıdakilerden hangisidir?',
  ['Damga vergisi hariç diğer vergi ve kesintilere tabi tutulmaz.'],
  ['Her türlü vergi ve kesintiye tabi tutulur.', 'Hiçbir vergi ve kesintiye tabi tutulmaz.', 'Yalnızca gelir vergisine tabi tutulur.', 'Yalnızca sosyal güvenlik kesintisine tabi tutulur.', 'Damga vergisi dışında yalnızca icra kesintisi yapılır.'],
  'Ek Madde 32/2 uyarınca bu ödenek damga vergisi hariç diğer vergi ve kesintilere tabi tutulmaz.')

# ---- Ek 33 nöbet ücreti
t('orta', 'madde', 'Ek Madde 33', [1],
  f'{K}, nöbet ücretinin ödenmesinde hangi nöbet saatleri esas alınır?',
  ['İzin kullandırılamayan ve izinle karşılanamayan nöbet saatleri'],
  ['Haftalık çalışma süresi içinde tutulan bütün nöbet saatleri', 'Yalnızca gece saatlerinde tutulan nöbetler', 'Yalnızca hafta sonu tutulan nöbetler', 'Nöbet tutulan günün toplam çalışma saati', 'Yalnızca bayram günlerindeki nöbet saatleri'],
  'Ek Madde 33/1 uyarınca haftalık çalışma süresi dışında nöbet tutan ve karşılığında izin kullanmasına müsaade edilmeyen memurlara, izin suretiyle karşılanamayan her nöbet saati için nöbet ücreti ödenir.')

t('zor', 'madde', 'Ek Madde 33', [1],
  f'{K}, yoğun bakım, acil servis ve 112 acil sağlık hizmetlerinde tutulan nöbetler için nöbet ücreti hangi oranda artırımlı ödenir?',
  ['Yüzde elli'],
  ['Yüzde yirmi beş', 'Yüzde yüz', 'Yüzde otuz', 'Yüzde on', 'Yüzde yetmiş beş'],
  'Ek Madde 33/1 uyarınca bu ücret yoğun bakım, acil servis ve 112 acil sağlık hizmetlerinde tutulan nöbetler için yüzde elli oranında artırımlı ödenir.')

t('orta', 'madde', 'Ek Madde 33', [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
  f'{K}, nöbet ücreti hesabında esas alınan gösterge rakamlarına göre aşağıdakilerden hangisi doğrudur?',
  ['Diş tabibi ve eczacılar için gösterge rakamı 120’dir.'],
  ['Diş tabibi ve eczacılar için gösterge rakamı 135’tir.', 'Lise dengi mesleki öğrenim görmüş sağlık personeli için 90’dır.', 'Mesleki yükseköğrenim görmüş sağlık personeli için 120’dir.', 'Diğer personel için gösterge rakamı 75’tir.', 'Eğitim görevlisi, başasistan ve uzman tabip için 135’tir.'],
  'Ek Madde 33 gösterge cetveline göre eğitim görevlisi, başasistan, uzman tabip 150; tabip ve ilgili uzmanlık belgeliler 135; diş tabibi ve eczacılar 120; mesleki yükseköğrenim görmüş sağlık personeli 90; lise dengi 75; diğer personel 55 gösterge rakamıyla hesaplanır.')

t('orta', 'madde', 'Ek Madde 33', [17],
  f'{K}, nöbet ücreti ödemeleri döner sermayesi bulunan kurumlarda hangi bütçeden karşılanır?',
  ['Döner sermaye bütçesinden'],
  ['Genel bütçeden', 'Bağlı olunan bakanlığın merkez bütçesinden', 'Kurumun özel gelirlerinden', 'Sosyal güvenlik kurumu bütçesinden', 'İl özel idaresi bütçesinden'],
  'Ek Madde 33 son fıkra uyarınca bu madde uyarınca yapılacak ödemeler, döner sermayesi bulunan kurumlarda döner sermaye bütçesinden karşılanır.')

# ---- Ek 34 yurtdışı eğitim masrafları
t('orta', 'madde', 'Ek Madde 34', [1],
  f'{K}, öğrenim, yetiştirilme veya staj gibi nedenlerle üç ay veya daha fazla süreyle yurtdışına gönderilen kamu personelinin mecburi hizmet yükümlülüğü ne kadardır?',
  ['Yurtdışında bulundukları sürenin iki katı'],
  ['Yurtdışında bulundukları süre kadar', 'Yurtdışında bulundukları sürenin yarısı', 'Yurtdışında bulundukları sürenin üç katı', 'Her hâlde iki yıl', 'Her hâlde beş yıl'],
  'Ek Madde 34/1 uyarınca üç ay veya daha fazla süreyle yurtdışına gönderilen kamu personeli, yurtdışında bulundukları sürenin iki katı kadar mecburi hizmetle yükümlüdür.')

t('orta', 'madde', 'Ek Madde 34', [1],
  f'{K}, yurtdışına gönderilecek personelden mecburi hizmet yükümlülüğü karşılığında hangi belge alınır?',
  ['Yüklenme Senedi ile Muteber İmzalı Müteselsil Kefalet Senedi'],
  ['Yalnızca noter onaylı taahhütname', 'Banka teminat mektubu', 'İpotek senedi', 'Yalnızca yüklenme senedi', 'Bono ile adi kefalet'],
  'Ek Madde 34/1 uyarınca yurtdışına gönderilecek personelden örneği hazırlanmış Yüklenme Senedi ile Muteber İmzalı Müteselsil Kefalet Senedi alınır.')

t('zor', 'vaka-yorum', 'Ek Madde 34', [2],
  'Yurtdışına eğitim amacıyla gönderilen bir memur, mecburi hizmetini tamamlamadan istifa etmiştir. Kurumu onun için döviz olarak masraf yapmıştır.\n**Buna göre bu masraflar nasıl borçlandırılır?**',
  ['Aynı döviz cins ve miktarı üzerinden; tamamlanan hizmet kısmı için hesaplanan miktar düşülerek'],
  ['Türk Lirası karşılığı üzerinden, tamamlanan hizmet dikkate alınmadan', 'Borçlandırılmaz, yalnızca disiplin cezası verilir', 'Masrafların yarısı borçlandırılır', 'Yalnızca öğrenim giderleri borçlandırılır, yaşam giderleri hariç', 'Faiz uygulanarak yalnızca Türk Lirası borç çıkarılır'],
  'Ek Madde 34/2 uyarınca görevden ayrılma, müstafi sayılma veya ceza ile görevine son verilme hâllerinde fiilen döviz olarak yapılmış masraflar aynı döviz cins ve miktarı üzerinden borçlandırılır ve toplamdan mecburi hizmetin tamamlanan kısmı için hesaplanan miktar indirilir.')

t('zor', 'madde', 'Ek Madde 34', [2],
  f'{K}, yurtdışı eğitim masraflarından doğan borç en çok kaç yıla kadar taksitlendirilebilir?',
  ['Beş yıla kadar'],
  ['İki yıla kadar', 'Üç yıla kadar', 'On yıla kadar', 'Bir yıla kadar', 'Yedi yıla kadar'],
  'Ek Madde 34/2 uyarınca hesaplanan borç miktarı, ilgilinin durumu ve ödettirilecek meblağ dikkate alınarak azami beş yıla kadar taksitlendirilebilir.')

t('akademik', 'madde', 'Ek Madde 34', [2],
  f'{K}, yurtdışı eğitim borcunun ödenmesinde yapılan Türk Lirası ödemesi hangi kurla dövize çevrilerek döviz borcundan mahsup edilir?',
  ['Tahsil tarihindeki Merkez Bankası efektif satış kuruyla'],
  ['Masrafın yapıldığı tarihteki efektif alış kuruyla', 'Borcun doğduğu tarihteki serbest piyasa kuruyla', 'Taksit sözleşmesinin yapıldığı tarihteki kurla', 'Yıl sonu Hazine kuruyla', 'Görevden ayrıldığı tarihteki döviz alış kuruyla'],
  'Ek Madde 34/2 uyarınca borç Türk Lirası ile ödenir ve ödenen miktar, tahsil tarihindeki Merkez Bankasınca tespit ve ilan edilen efektif satış kuru üzerinden dövize çevrilerek döviz borcundan mahsup edilir.')

t('orta', 'madde', 'Ek Madde 34', [5],
  f'{K}, yurtdışı eğitimle ilgili mecburi hizmet hükümleri bakımından aşağıdaki kişilerden hangisi madde kapsamının dışındadır?',
  ['Kendi imkânlarıyla yurtdışında öğrenim gören öğrenciler'],
  ['Kamu kurumlarınca staj için yurtdışına gönderilen personel', 'Bilgilerini artırmak için yurtdışına gönderilen personel', 'Kanunları gereğince yurtdışına gönderilen öğrenciler', 'Üç ay süreyle yurtdışına gönderilen personel', 'Yurtdışına geçici görevlendirilen personel'],
  'Ek Madde 34 son fıkra uyarınca kendi imkânları ile yurtdışında öğrenim gören öğrenciler bu madde hükmünün dışındadır.')

# ---- Ek 35
t('orta', 'madde', 'Ek Madde 35', [1],
  f'{K}, kamu kurumları tarafından maddenin yürürlüğe girdiği tarihten sonra okutulacak yeni öğrencilere ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Mecburi hizmet yükümlülüğü getirilemez.'],
  ['İki katı süreyle mecburi hizmet getirilebilir.', 'Yalnızca sözleşmeli personel için mecburi hizmet getirilebilir.', 'Mecburi hizmet yükümlülüğü kurum amirince belirlenir.', 'Kefalet şartıyla mecburi hizmet getirilebilir.', 'Mecburi hizmet yalnızca yurtdışında okutulanlara getirilebilir.'],
  'Ek Madde 35/1 uyarınca kamu kurum ve kuruluşları tarafından personel kanunları ve diğer özel kanunlardaki hükümlere göre yürürlük tarihinden sonra okutulacak yeni öğrencilere mecburi hizmet yükümlülüğü getirilemez.')

t('zor', 'madde', 'Ek Madde 35', [3],
  f'{K}, yurt içinde okutulan öğrencilere mecburi hizmet getirilemeyeceğine ilişkin hüküm aşağıdakilerden hangisi tarafından okutulanlara uygulanmaz?',
  ['Emniyet Genel Müdürlüğü'],
  ['Millî Eğitim Bakanlığı', 'Sağlık Bakanlığı', 'Adalet Bakanlığı', 'Belediyeler', 'Üniversiteler'],
  'Ek Madde 35/3 uyarınca yurtdışında okutulanlar ile Türk Silahlı Kuvvetleri, Jandarma Genel Komutanlığı, Sahil Güvenlik Komutanlığı ve Emniyet Genel Müdürlüğü tarafından okutulanlar hakkında bu madde hükmü uygulanmaz.')

t('akademik', 'vaka-yorum', 'Ek Madde 35', [2],
  'Maddenin yürürlüğe girdiği tarihte mecburi hizmet karşılığı okutulmakta olan bir öğrenci, mezuniyetinden sonra mecburi hizmet yükümlülüğünün kaldırılmasını talep etmektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Başka işleme gerek kalmaksızın yükümlülük ve tazminat borçları ortadan kalkar.'],
  ['Talep reddedilir, çünkü mecburi hizmet kaldırılamaz.', 'Yalnızca tazminat borçları ortadan kalkar.', 'Yalnızca yükümlülüğün yarısı kalkar.', 'Talep, ancak Cumhurbaşkanı kararıyla karşılanır.', 'Yükümlülük kalkar ancak tazminat borçları devam eder.'],
  'Ek Madde 35/2 uyarınca bu öğrenciler talep ettikleri takdirde başka bir işleme gerek kalmaksızın mecburi hizmet yükümlülüğü ve tazminat borçları ortadan kalkar.')

# ---- Ek 36
t('zor', 'madde', 'Ek Madde 36', [1],
  f'{K}, Bakanlıklararası Ortak Kültür Komisyonunca yurt dışında görevlendirilenlere yapılan ödeme, 9. derecenin 1. kademesinden aylık alan bekâr meslek memuruna ödenen yurt dışı aylığının hangi oranını geçemez?',
  ['Yüzde altmışını'],
  ['Yüzde kırkını', 'Yüzde ellisini', 'Yüzde yetmiş beşini', 'Yüzde yüzünü', 'Yüzde otuzunu'],
  'Ek Madde 36/1 uyarınca bu ödeme, görevlendirildikleri ülkede sürekli görevli ve 9. derecenin 1. kademesinden aylık alan bekâr meslek memuruna ödenen yurt dışı aylığının yüzde altmışını geçmemek üzere ve hiçbir vergiye tabi tutulmaksızın ödenir.')

t('orta', 'madde', 'Ek Madde 36', [1],
  f'{K}, Bakanlıklararası Ortak Kültür Komisyonunca yurt dışında görevlendirilen personel, görevleri süresince hangi durumda sayılır?',
  ['Aylıklı izinli'],
  ['Aylıksız izinli', 'Kadrosu iptal edilmiş', 'Sözleşmeli', 'Geçici görevli ve izinsiz', 'Naklen atanmış'],
  'Ek Madde 36/1 uyarınca Türk kültürünün yurt dışında tanıtılması amacıyla Komisyonca görevlendirilen personel, görevleri süresince aylıklı izinli sayılırlar.')

t('orta', 'madde', 'Ek Madde 36', [3],
  f'{K}, Bakanlıklararası Ortak Kültür Komisyonunca yurt dışında görevlendirilecek personelin unvanı, sayısı, nitelikleri ve seçim usullerini hangi makam belirler?',
  ['Cumhurbaşkanı'],
  ['Kültür ve Turizm Bakanı', 'Milli Eğitim Bakanı', 'Dışişleri Bakanı', 'Yükseköğretim Kurulu', 'Bakanlıklararası Ortak Kültür Komisyonu'],
  'Ek Madde 36/3 uyarınca yurt dışında görevlendirilecek personelin unvanı, sayısı, nitelikleri, seçim esas ve usulleri, görev yerleri ve süreleri, izinleri ve diğer esas ve usuller Cumhurbaşkanınca belirlenir.')

# ---- Ek 38
t('orta', 'madde', 'Ek Madde 38', [1],
  f'{K}, kamu kurumlarınca yetiştirilmek amacıyla lisansüstü eğitim için yurt dışına gönderilecek kamu görevlileri hangi kurumlarda eğitim görebilirler?',
  ['Yükseköğretim Kurulunca tespit edilen yabancı yükseköğretim kurumlarında'],
  ['Gönderen kurumun seçtiği her yabancı yükseköğretim kurumunda', 'Yalnızca Avrupa ülkelerindeki üniversitelerde', 'Millî Eğitim Bakanlığınca belirlenen kurumlarda', 'Bakanlıklararası Kurulca onaylanan kurumlarda', 'Yalnızca devlet üniversitelerinde'],
  'Ek Madde 38/1 uyarınca bu kişiler, Yükseköğretim Kurulu tarafından tespit edilen yabancı yükseköğretim kurumlarında eğitim görebilirler.')

t('zor', 'madde', 'Ek Madde 38', [1],
  f'{K}, yurt dışına lisansüstü eğitim için gönderilen kamu görevlilerinin eğitim giderlerinin ödenebilmesi için gider belgesi kim tarafından düzenlenmiş olmalıdır?',
  ['Bizzat öğrenim görülen yükseköğretim kurumu tarafından'],
  ['Eğitim danışmanlık firması tarafından', 'Görevlinin kurumu tarafından', 'Büyükelçilik eğitim ataşeliği tarafından', 'Görevlinin kendisi tarafından', 'Yükseköğretim Kurulu tarafından'],
  'Ek Madde 38/1 uyarınca lisansüstü eğitime ilişkin giderler, fatura veya benzeri gider belgesinin bizzat öğrenim görülen yükseköğretim kurumu tarafından düzenlenmesi koşuluyla ödenir.')

t('orta', 'madde', 'Ek Madde 38', [1, 2],
  f'{K}, yurt dışına lisansüstü eğitim için gönderilecek kamu görevlileri bakımından aşağıdakilerden hangileri doğrudur?',
  ['Öğrenim konuları, çalıştıkları birimlerin görev alanlarıyla doğrudan ilgili olmak zorundadır.', 'Gönderilecek kişi sayısı, bütçelerine konulan ödenek tutarını aşmayacak şekilde tespit edilir.'],
  ['Öğrenim konusu görev alanından bağımsız seçilebilir.', 'Gönderilecek kişi sayısında bütçe ödeneği dikkate alınmaz.', 'Yalnızca doktora eğitimi için gönderme yapılabilir.', 'Yalnızca yüksek lisans eğitimi için gönderme yapılabilir.', 'Eğitim giderleri her hâlde kişinin kendisince karşılanır.', 'Gönderilme için en az on yıl hizmet şartı vardır.'],
  'Ek Madde 38/1 ve 2 uyarınca öğrenim konuları çalışılan birimin görev alanıyla doğrudan ilgili olmalı ve gönderilecek sayı, bütçelere bu amaçla konulan ödenek tutarını aşmayacak şekilde tespit edilmelidir.')

# ---- Ek 39
t('orta', 'vaka-yorum', 'Ek Madde 39', [1],
  'Bir devlet memurunun, başkasının yardım veya bakımı olmadan hayatını devam ettiremeyecek derecede engelli olduğu sağlık kurulu raporuyla tespit edilen çocuğu, memuriyet mahalli dışında bir eğitim kuruluşunda öğrenim görecektir ve bu durum özel eğitim değerlendirme kurulunca belgelenmiştir.\n**Buna göre memur, talep ederse kendisi için ne yapılır?**',
  ['Eğitim kuruluşunun bulunduğu il veya ilçede kurumunda durumuna uygun boş kadroya ataması yapılır.'],
  ['Atama yapılmaz, yalnızca izin verilir.', 'Kurumunun merkezinde sürekli görevlendirilir.', 'Aylıksız izne ayrılması zorunludur.', 'Memuriyet mahalli aynı kalır, çocuk için yardım ödenir.', 'Atama yalnızca kurum amirinin takdirine bağlıdır.'],
  'Ek Madde 39 uyarınca engelli eş, çocuk veya kardeşin memuriyet mahalli dışında eğitim yapacağının belgelenmesi hâlinde, ilgilinin talebi üzerine eğitim kuruluşunun bulunduğu il veya ilçe sınırları içinde kurumunda durumuna uygun boş bir kadroya ataması yapılır.')

t('orta', 'madde', 'Ek Madde 39', [1],
  f'{K}, engelli yakınının eğitimi nedeniyle atama hakkından yararlanabilmek için engelli olma durumu hangi belgeyle tespit edilmiş olmalıdır?',
  ['Sağlık kurulu raporu'],
  ['Tek hekim raporu', 'Belediye başkanlığı belgesi', 'Muhtarlık ilmühaberi', 'Kurum amirinin yazısı', 'Aile hekimi yazısı'],
  'Ek Madde 39 uyarınca hayatını başkasının yardım veya bakımı olmadan devam ettiremeyecek derecede engelli olma durumu sağlık kurulu raporu ile tespit edilir; eğitim yapacağı ise özel eğitim değerlendirme kurulunca belgelenir.')

# ---- Ek 40
t('orta', 'madde', 'Ek Madde 40', [1],
  f'{K}, mesleğe özel yarışma sınavına başvurularda üst yaş sınırı, giriş sınavının yapıldığı yılın ocak ayının birinci günü itibarıyla kaç yaşını doldurmamış olmak şeklinde uygulanır?',
  ['Otuz beş'],
  ['Otuz', 'Kırk', 'Yirmi beş', 'Kırk beş', 'Otuz sekiz'],
  'Ek Madde 40/1 uyarınca mesleğe özel yarışma sınavlarına başvurularda üst yaş sınırı, özel mevzuattaki yaş şartına bağlı kalınmaksızın, giriş sınavının yapıldığı yılın ocak ayının birinci günü itibarıyla otuz beş yaşını doldurmamış olmak şeklinde uygulanır.')

t('akademik', 'capraz-madde', 'Ek Madde 40', [2],
  f'{K}, mesleğe özel yarışma sınavına ilişkin üst yaş sınırı hükmünün kapsamı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Kanun veya Cumhurbaşkanlığı kararnamesiyle kurulmuş diğer kamu kurum ve kuruluşlarının benzer alımlarında da uygulanır.'],
  ['Yalnızca bakanlıkların merkez teşkilatı için uygulanır.', 'Yalnızca bu Kanuna tabi kurumların alımlarında uygulanır.', 'Diğer kamu kurumları bakımından hiçbir hâlde uygulanmaz.', 'Yalnızca özel kanunla kurulmuş üniversiteler için uygulanır.', 'Yalnızca sözleşmeli personel alımlarında uygulanır.'],
  'Ek Madde 40/2 uyarınca kanunlarla veya Cumhurbaşkanlığı kararnameleriyle kurulmuş diğer kamu kurum, kurul, üst kurul ve kuruluşları tarafından mesleğe özel yarışma sınavına tabi tutulmak suretiyle yapılacak alımlarda da birinci fıkra hükmü uygulanır.')

t('orta', 'vaka-yorum', 'Ek Madde 40', [1],
  'Bir kurumun özel mevzuatında mesleğe özel yarışma sınavı için başvuru yaş sınırı otuz olarak belirlenmiştir. Sınav 2026 yılında yapılacaktır.\n**Buna göre bu sınava başvuruda üst yaş sınırı bakımından Ek Madde 40 hükmü nasıl uygulanır?**',
  ['Özel mevzuattaki yaş şartına bağlı kalınmaz; 1 Ocak 2026 itibarıyla otuz beş yaşını doldurmamış olmak aranır.'],
  ['Özel mevzuattaki otuz yaş şartı aynen geçerlidir.', 'Yaş sınırı kırk olarak uygulanır.', 'Yaş sınırı sınav tarihi itibarıyla aranır.', 'Hiçbir yaş sınırı aranmaz.', 'Yaş sınırı atama tarihi itibarıyla otuz beş olarak aranır.'],
  'Ek Madde 40/1 uyarınca üst yaş sınırı, özel mevzuatındaki yaş şartına ilişkin hükümlere bağlı kalınmaksızın, giriş sınavının yapıldığı yılın ocak ayının birinci günü itibarıyla otuz beş yaşını doldurmamış olmak şeklinde uygulanır.')

# ---- Ek 41 uzman istihdamı
t('orta', 'madde', 'Ek Madde 41', [3],
  f'{K}, uzman yardımcılığı giriş sınavına çağrılacak aday sayısı, atama yapılacak kadro sayısının en fazla kaç katı olabilir?',
  ['Yirmi katı'],
  ['Beş katı', 'On katı', 'Otuz katı', 'Dört katı', 'Elli katı'],
  'Ek Madde 41/4 uyarınca giriş sınavına çağrılacak aday sayısı, atama yapılacak kadro sayısının yirmi katından fazla olamaz. Yalnızca sözlü sınav yapılması hâlinde sözlüye çağrılacak aday sayısı kadronun dört katını aşamaz.')

t('zor', 'madde', 'Ek Madde 41', [3],
  f'{K}, uzman yardımcılığı giriş sınavında yazılı sınav sonucunda sözlü sınava çağrılabilmek için en az kaç puan alınması gerekir?',
  ['Yetmiş'],
  ['Elli', 'Altmış', 'Seksen', 'Altmış beş', 'Yetmiş beş'],
  'Ek Madde 41/4 uyarınca yazılı sınav sonucunda yetmiş puandan az olmamak üzere, en yüksek puandan başlanarak giriş sınavı duyurusunda belirtilen kadronun dört katına kadar aday sözlü sınava çağrılır.')

t('zor', 'madde', 'Ek Madde 41', [11],
  f'{K}, uzman yardımcılığı sözlü sınavında adaylar, sınav konularına ilişkin bilgi düzeyi bakımından kaç puan üzerinden değerlendirilir?',
  ['Elli'],
  ['Yirmi', 'On', 'Yirmi beş', 'Yüz', 'Otuz'],
  'Ek Madde 41/12 uyarınca adaylar, sınav konularına ilişkin bilgi düzeyi için elli puan, diğer (b) ila (f) bentlerindeki özelliklerin her biri için onar puan üzerinden değerlendirilir.')

t('zor', 'madde', 'Ek Madde 41', [11],
  f'{K}, uzman yardımcılığı sözlü sınavında başarılı sayılmak için komisyon başkan ve üyelerinin yüz tam puan üzerinden verdikleri puanların aritmetik ortalaması en az kaç olmalıdır?',
  ['Yetmiş'],
  ['Elli', 'Altmış', 'Yetmiş beş', 'Seksen', 'Altmış beş'],
  'Ek Madde 41/12 uyarınca sözlü sınavda başarılı sayılmak için puanların aritmetik ortalamasının en az yetmiş olması şarttır.')

t('akademik', 'madde', 'Ek Madde 41', [11],
  f'{K}, uzman yardımcılığı sınavında yedek aday listesi için aşağıdakilerden hangisi doğrudur?',
  ['Yedek aday sayısı, duyurudaki kadro sayısının yarısını geçemez.'],
  ['Yedek aday sayısı kadro sayısına eşit olabilir.', 'Yedek aday sayısı kadro sayısının iki katıdır.', 'Yedek aday listesi belirlenmez.', 'Yedek aday sayısı kadro sayısının dörtte biriyle sınırlıdır.', 'Yedek adaylar yalnızca yazılı sınav sonucuna göre belirlenir.'],
  'Ek Madde 41/12 uyarınca başarılı olmak şartıyla, giriş sınavı duyurusunda belirtilen uzman yardımcısı kadro sayısının yarısını geçmemek üzere komisyon tarafından belirlenen sayıda yedek aday listesi ilan edilir.')

t('orta', 'madde', 'Ek Madde 41', [12],
  f'{K}, uzman yardımcılarının yeterlik sınavına girmeye hak kazanabilmeleri için en az ne kadar süre çalışmaları ve hangi şartı yerine getirmeleri gerekir?',
  ['En az üç yıl çalışmak ve jüri tarafından kabul edilen uzmanlık tezi hazırlamak'],
  ['En az bir yıl çalışmak ve yazılı bir rapor sunmak', 'En az iki yıl çalışmak ve tez hazırlamak', 'En az beş yıl çalışmak ve sözlü sınavda başarılı olmak', 'En az altı ay çalışmak ve staj raporu vermek', 'En az dört yıl çalışmak ve yabancı dil belgesi almak'],
  'Ek Madde 41/13 uyarınca uzman yardımcılığına atananlar, en az üç yıl çalışmak ve hazırlayacakları uzmanlık tezi tez jürisi tarafından kabul edilmek kaydıyla yeterlik sınavına girmeye hak kazanırlar.')

t('zor', 'madde', 'Ek Madde 41', [12],
  f'{K}, süresi içinde uzmanlık tezini sunmayan veya tezi kabul edilmeyen uzman yardımcısına, tezini sunması veya yeni tez hazırlaması için en fazla ne kadar ilave süre verilir?',
  ['Altı ayı aşmamak üzere'],
  ['Üç ayı aşmamak üzere', 'Bir yılı aşmamak üzere', 'On beş günü aşmamak üzere', 'İki yılı aşmamak üzere', 'Kırk beş günü aşmamak üzere'],
  'Ek Madde 41/13 uyarınca süresi içinde tezini sunmayan veya tezi kabul edilmeyenlere, tezlerini sunmaları veya yeni bir tez hazırlamaları için altı ayı aşmamak üzere ilave süre verilir.')

t('akademik', 'vaka-yorum', 'Ek Madde 41', [12],
  'Yeterlik sınavında başarılı olamayan bir uzman yardımcısı, kendisine tanınan ikinci sınavda da başarı gösterememiştir.\n**Buna göre bu kişinin durumu aşağıdakilerden hangisidir?**',
  ['Unvanını kaybeder ve kurumunda durumuna uygun memur unvanlı kadroya atanır.'],
  ['Memuriyetle ilişiği kesilir.', 'Üçüncü kez sınav hakkı verilir.', 'Uzman yardımcısı olarak süresiz çalışmaya devam eder.', 'Aylıksız izne ayrılır.', 'Bir derece aşağıdaki uzman yardımcılığına atanır.'],
  'Ek Madde 41/13 uyarınca ikinci sınavda da başarı gösteremeyenler uzman yardımcısı unvanını kaybederler ve kurumlarında durumlarına uygun memur unvanlı kadrolara atanırlar. İlk sınavda başarısız olanlara bir yıl içinde ikinci kez sınav hakkı verilir.')

t('zor', 'madde', 'Ek Madde 41', [12],
  f'{K}, yeterlik sınavına girmeye hak kazananların sınavı en geç ne kadar süre içinde yapılır?',
  ['Altı ay içinde'],
  ['Üç ay içinde', 'Bir yıl içinde', 'Otuz gün içinde', 'On iki ay içinde', 'İki yıl içinde'],
  'Ek Madde 41/13 uyarınca yeterlik sınavına girmeye hak kazananların sınavı en geç altı ay içinde yapılır.')

t('orta', 'madde', 'Ek Madde 41', [12],
  f'{K}, yeterlik sınavında başarılı olamayan veya geçerli mazereti olmaksızın sınav hakkını kullanmayan uzman yardımcılarına ikinci kez sınav hakkı ne zaman verilir?',
  ['Bir yıl içinde'],
  ['Altı ay içinde', 'İki yıl içinde', 'Otuz gün içinde', 'Aynı yıl içinde hemen', 'Üç yıl içinde'],
  'Ek Madde 41/13 uyarınca sınavda başarılı olamayanlara veya geçerli mazereti olmaksızın sınav hakkını kullanmayanlara bir yıl içinde ikinci kez sınav hakkı verilir.')

t('akademik', 'capraz-madde', 'Ek Madde 41', [14],
  f'{K}, uzman ve uzman yardımcılarına ilişkin ek 41. madde hükümlerinin kapsamı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Hükümler, TBMM Başkanlığı İdari Teşkilatı yasama uzman ve uzman yardımcıları hakkında da uygulanır.'],
  ['Hükümler yalnızca bakanlıkların taşra teşkilatı için uygulanır.', 'Hükümler yalnızca merkez teşkilatı uzmanları için uygulanır, başka kurumda uygulanmaz.', 'Hükümler yasama uzmanları hakkında hiçbir hâlde uygulanmaz.', 'Hükümler yalnızca düzenleyici kurumların kurul üyeleri için uygulanır.', 'Hükümler yalnızca sözleşmeli personele uygulanır.'],
  'Ek Madde 41/15 uyarınca ikinci ila altıncı fıkra hükümleri, merkez teşkilatına ait kadrolardaki uzman ve uzman yardımcıları, TBMM Başkanlığı İdari Teşkilatı yasama uzman ve uzman yardımcıları ile 5018 sayılı Kanunun ekli (III) sayılı Cetvelindeki düzenleyici ve denetleyici kurumlar ile Tasarruf Mevduatı Sigorta Fonunun uzman ve uzman yardımcıları hakkında da uygulanır.')

# ---- Ek 42
t('orta', 'madde', 'Ek Madde 42', [1],
  f'{K}, yarışma ve yeterlik sınavıyla atanılan kadrolara yapılacak sınavlara, kanunlarında belirtilen fakülte ve bölümlerin yanı sıra kimler de başvurabilir?',
  ['Kurumsal hizmet gerekleri çerçevesinde dört yıllık lisans veren ve yönetmeliklerinde belirlenen okullardan mezun olanlar'],
  ['Yalnızca iki yıllık ön lisans programlarından mezun olanlar', 'Kurum amirince uygun görülen her mezun', 'Yalnızca yurt dışı üniversitelerden mezun olanlar', 'Herhangi bir lise mezunu', 'Yalnızca kurum personeli olanlar'],
  'Ek Madde 42 uyarınca bu sınavlara, kanunlarında belirtilen fakülte ve/veya bölümlerin yanı sıra kurumsal hizmet gerekleri çerçevesinde en az dört yıllık lisans eğitimi veren ve yönetmeliklerinde belirlenen yükseköğretim kurumlarından ya da denkliği YÖK tarafından kabul edilen yurt içi veya yurt dışı öğretim kurumlarından mezun olanlar da başvurabilir.')

# ---- Ek 43 yarım zamanlı çalışma
t('orta', 'madde', 'Ek Madde 43', [1],
  f'{K}, doğum yapan memurun doğum sonrası yarım zamanlı çalışma talebinde bulunabileceği dönem hangi tarihe kadar sürer?',
  ['Çocuğun mecburi ilköğretim çağının başladığı tarihi takip eden ay başına kadar'],
  ['Çocuğun bir yaşını doldurduğu tarihe kadar', 'Çocuğun üç yaşını doldurduğu tarihe kadar', 'Çocuğun lise çağına geldiği tarihe kadar', 'Çocuğun on sekiz yaşını doldurduğu tarihe kadar', 'Çocuğun anaokuluna başladığı tarihe kadar'],
  'Ek Madde 43/1 uyarınca doğum yapan memurlar, analık izni veya ilgili iznin bitiminden, çocuğun mecburi ilköğretim çağının başladığı tarihi takip eden ay başına kadar olan dönemde yarım zamanlı çalışmayı talep edebilirler.')

t('orta', 'vaka-yorum', 'Ek Madde 43', [1],
  'Doğum sonrası analık izni biten bir memur, haftalık çalışma saatlerini normal çalışma süresinin yarısı olarak düzenlemeyi talep etmiştir.\n**Buna göre bu memura ayrıca aşağıdakilerden hangisi verilir?**',
  ['Ayrıca süt izni verilmez.'],
  ['Ayrıca günde bir buçuk saat süt izni verilir.', 'Ayrıca yarım gün yıllık izin verilir.', 'Ayrıca aylıksız izin verilir.', 'Ayrıca ücretli mazeret izni verilir.', 'Ayrıca babalık izni verilir.'],
  'Ek Madde 43/1 uyarınca yarım zamanlı çalışma talep edilen dönemde ayrıca süt izni verilmez.')

t('zor', 'madde', 'Ek Madde 43', [1],
  f'{K}, yarım zamanlı çalışan memurun mali hakları ve sosyal yardımlarına ilişkin her bir ödeme unsurunun hangi kısmı esas alınarak ödeme yapılır?',
  ['Yarısı'],
  ['Tamamı', 'Üçte biri', 'Üçte ikisi', 'Dörtte biri', 'Dörtte üçü'],
  'Ek Madde 43/1 uyarınca yarım zamanlı çalışmaya başladığı tarihi izleyen ay başından itibaren memura, mali haklar ile sosyal yardımlarına ilişkin her bir ödeme unsurunun yarısı esas alınarak ödeme yapılır.')

t('zor', 'madde', 'Ek Madde 43', [1],
  f'{K}, yarım zamanlı çalışılan dönemdeki hizmet süreleri derece yükselmesi ile kademe ilerlemesi için aranan sürelerde nasıl dikkate alınır?',
  ['Yarım olarak'],
  ['Tam olarak', 'Hiç dikkate alınmaz', 'Dörtte bir olarak', 'Üçte iki olarak', 'İki katı olarak'],
  'Ek Madde 43/1 uyarınca derece yükselmesi ile kademe ilerlemesi için aranan süreler açısından bu şekilde çalışılan dönemdeki hizmet süreleri yarım olarak dikkate alınır.')

t('akademik', 'vaka-yorum', 'Ek Madde 43', [1],
  'Yarım zamanlı çalışmaya başlayan bir memur, aynı çocuk için daha sonra normal zamanlı çalışmaya dönmek istemektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Aynı çocuk için bir daha yararlanmamak kaydıyla, başvuruyu izleyen ay başından itibaren dönebilir.'],
  ['Normal zamanlı çalışmaya dönemez.', 'Aynı çocuk için yarım zamanlı hakkı yeniden sınırsız kullanabilir.', 'Başvuru tarihinde hemen aynı gün döner.', 'Yalnızca yıl sonunda dönebilir.', 'Dönebilmesi için kurum amirinin onayı şarttır.'],
  'Ek Madde 43/1 uyarınca yarım zamanlı çalışmaya başlayan memur, aynı çocuk için bir daha bu haktan yararlanmamak kaydıyla başvuru tarihini izleyen ay başından geçerli olmak üzere normal zamanlı çalışmaya dönebilir.')

t('orta', 'madde', 'Ek Madde 43', [2],
  f'{K}, yarım zamanlı çalışma hakkının kullanımına ilişkin usul ve esaslar ile bu haktan yararlanamayacak memurları belirlemeye hangi makam yetkilidir?',
  ['Cumhurbaşkanı'],
  ['Kurum amiri', 'Sağlık Bakanı', 'Yüksek Disiplin Kurulu', 'İlgili kurumun personel birimi', 'Sayıştay Başkanı'],
  'Ek Madde 43/2 uyarınca yarım zamanlı çalışma hakkının kullanımına ilişkin usul ve esaslar ile bu haktan yararlanamayacak memurları belirlemeye Cumhurbaşkanı yetkilidir.')

# ---- Ek 44
t('orta', 'madde', 'Ek Madde 44', [1],
  f'{K}, taşra teşkilatlarında uzman ve uzman yardımcısı istihdam edilebilmesi hangi şarta bağlıdır?',
  ['Teşkilatlanmaya ilişkin Cumhurbaşkanlığı kararnamelerinde öngörülmesi'],
  ['Kurum amirinin yazılı talebi', 'Kanunla ayrıca kadro ihdas edilmesi', 'Genelge ile belirlenmesi', 'Bakanlar Kurulu kararı alınması', 'Yönetmelikte yer alması'],
  'Ek Madde 44/1 uyarınca bakanlıklar ile diğer kamu kurum ve kuruluşlarının teşkilatlanmasına ilişkin Cumhurbaşkanlığı kararnamelerinde öngörülmesi kaydıyla taşra teşkilatlarında uzman ve uzman yardımcısı istihdam edilebilir.')

t('akademik', 'capraz-madde', 'Ek Madde 44', [2],
  f'{K}, taşra teşkilatlarındaki uzman ve uzman yardımcısı istihdamında ek 41. maddenin hangi hükümleri kıyasen uygulanmaz?',
  ['Yabancı dil ve tez hazırlama şartları'],
  ['Mesleğe özel yarışma sınavı hükümleri', 'Sözlü sınav puanlama hükümleri', 'Yedek aday listesi hükümleri', 'Giriş sınavına çağrılacak aday sayısı hükümleri', 'Öğrenim şartlarına ilişkin hükümler'],
  'Ek Madde 44/2 uyarınca ek 41. maddenin ikinci, üçüncü ve dördüncü fıkraları ile yabancı dil ve tez hazırlama şartı hariç olmak üzere beşinci fıkrasındaki hükümler kıyasen uygulanır.')

t('zor', 'madde', 'Ek Madde 44', [4],
  f'{K}, taşra teşkilatlarında teftiş, denetim, inceleme ve soruşturma yapmakla görevlendirilen uzman ve uzman yardımcıları bakımından aşağıdakilerden hangisi doğrudur?',
  ['Yer değiştirme suretiyle atamaya tabi tutulurlar.'],
  ['Yer değiştirmeye tabi tutulmazlar.', 'Yalnızca merkez teşkilatına atanabilirler.', 'Görevden alınarak memur kadrosuna atanırlar.', 'Yalnızca kendi istekleriyle yer değiştirebilirler.', 'Sözleşmeli personele dönüştürülürler.'],
  'Ek Madde 44/5 uyarınca teftiş, denetim, inceleme ve soruşturma yapmakla görevlendirilenler yer değiştirme suretiyle atamaya tabi tutulurlar.')

# ---- Geçici maddeler
t('orta', 'vaka-yorum', 'Geçici Madde 40', [0],
  'Sağlık Hizmetleri sınıfında bir personel, geçici maddenin yürürlüğe girdiği tarihten önce 68. maddenin (B) bendi uyarınca 1, 2, 3 veya 4. dereceli bir kadroya atanmıştır.\n**Buna göre bu personel hangi hâlde söz konusu dereceler için öngörülen haklardan yararlanmaya devam eder?**',
  ['Aynı kurumun aynı unvanlı kadrolarında bulundukları sürece ve kazanılmış hak aylık dereceleri kadro derecelerine yükselinceye kadar'],
  ['Atandığı tarihten itibaren yalnızca bir yıl boyunca', 'Başka kuruma geçmeleri hâlinde de süresiz olarak', 'Yalnızca emekliye ayrılıncaya kadar tüm kurumlarda', 'Kazanılmış hak aylık dereceleri ne olursa olsun süresiz olarak', 'Yalnızca adaylık süresi boyunca'],
  'Geçici Madde 40 uyarınca bu personel, aynı kurumun aynı unvanlı kadrolarında bulundukları sürece ve kazanılmış hak aylık dereceleri atanmış oldukları kadro derecelerine yükselinceye kadar söz konusu dereceler için öngörülen haklardan yararlanmaya devam eder.')

t('orta', 'madde', 'Geçici Madde 49', [0],
  f'{K}, 4. maddenin (B) fıkrasında yapılan değişikliklere uyum sağlamak amacıyla yapılması gereken düzenlemeler değişikliğin yürürlüğe girdiği tarihten itibaren kaç ay içinde yürürlüğe konulur?',
  ['Altı ay'],
  ['Üç ay', 'Dokuz ay', 'On iki ay', 'Bir ay', 'On sekiz ay'],
  'Geçici Madde 49 uyarınca 4. maddenin (B) fıkrasında yapılan değişikliklere uyum için gereken düzenlemeler altı ay içinde yürürlüğe konulur; bu süre içinde mevcut mevzuatın (B) fıkrasına aykırı olmayan hükümlerinin uygulanmasına devam edilir.')

t('zor', 'vaka-yorum', 'Geçici Madde 51', [0],
  'Ek 41. maddenin beşinci fıkrasındaki yeterlik sınavına girmeye hak kazanmış, ancak 25 Aralık 2024 tarihli değişikliğin yürürlüğe girdiği tarih itibarıyla kurumlarınca ilk yeterlik sınavı yapılmamış uzman yardımcıları bulunmaktadır.\n**Buna göre bu kişiler bakımından sınavın yapılması için öngörülen altı aylık süre ne zaman başlar?**',
  ['Geçici maddeyi ihdas eden Kanunun yürürlüğe girdiği tarihten itibaren'],
  ['Kişilerin göreve başladığı tarihten itibaren', 'Yeterlik sınavına hak kazanıldığı tarihten itibaren', 'Kurumun yeterlik sınavı duyurusu yaptığı tarihten itibaren', 'Tez jürisinin kurulduğu tarihten itibaren', 'Bir sonraki takvim yılının başından itibaren'],
  'Geçici Madde 51 uyarınca, değişiklikten önceki hükümler kapsamında yeterlik sınavına girmeye hak kazanıp ilk yeterlik sınavı yapılmamış olanlar bakımından sınavın yapılması için öngörülen altı aylık süre, bu maddenin yürürlüğe girdiği tarihten itibaren başlar.')

t('orta', 'vaka-yorum', 'Geçici Madde 45', [0],
  'Taşra teşkilatında uzman yardımcısı olarak istihdam edilen bir personelin uzmanlık kadrosuna atanma işlemi, geçici maddenin yürürlüğe girdiği tarihte devam etmektedir.\n**Buna göre atama işlemi hangi mevzuata göre sonuçlandırılır?**',
  ['Maddenin yürürlüğe girdiği tarihten önce tabi oldukları mevzuat hükümlerine göre'],
  ['Maddenin yürürlüğe girdiği tarihten sonraki yeni mevzuata göre', 'Kurum amirinin belirleyeceği mevzuata göre', 'Atama işlemi iptal edilerek yeniden başlatılır', 'Yalnızca Cumhurbaşkanı kararına göre', 'Yeni yarışma sınavı yapılarak'],
  'Geçici Madde 45 uyarınca taşra teşkilatlarında uzman yardımcısı olarak istihdam olunanların uzmanlık kadrolarına atanmaları, maddenin yürürlüğe girdiği tarihten önce tabi oldukları mevzuat hükümlerine göre sonuçlandırılır.')

# güven 90 altı veya uyarı alan kayıtlar çıkarıldı
_DROP = {'%03d' % i for i in (1,4,5,6,9,18,19,24,30,31,47,48,59,60,65,67,70,71,72,73)}
OUT[:] = [q for q in OUT if q['id'][-3:] not in _DROP]
ids = [q['id'] for q in OUT]
assert len(ids) == len(set(ids))
json.dump(OUT, open('d:/Yazılım/657astro/src/data/gys-sorular-ozgun-kapsam-a.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(OUT), len({q['maddeler'][0]['madde'] for q in OUT}))
