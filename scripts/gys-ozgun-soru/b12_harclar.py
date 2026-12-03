import yapi
yapi.TAG = 'b12'
from yapi import *
L = []
def Z(kod, bolum, *a, **k): L.append(Q(kod, bolum, *a, **k))
H = '492 sayılı Harçlar Kanunu’na göre, '
B = '492:harclar'

Z('492', B, 'orta', 'madde', 'Harçlar K. m. 3', [('492', '3')],
  'Hakem kararlarının infazı lazım geldiğine dair mahkeme başkanı veya hakim tarafından verilen şerhlerden, hakem kararının mahiyetine göre, karar ve ilam harcı alınır',
  H + 'hakem kararlarının infazı gerektiğine dair mahkeme başkanı veya hâkim tarafından verilen şerhlerden hangi harç alınır?',
  ['Hakem kararının mahiyetine göre karar ve ilam harcı'],
  ['Yalnızca başvurma harcı', 'Yalnızca vekâlet harcı', 'Harç alınmaz', 'Yalnızca celse harcı'],
  'Harçlar Kanunu m. 3 uyarınca hakem kararlarının infazına dair şerhlerden hakem kararının mahiyetine göre karar ve ilam harcı alınır.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 5', [('492', '5')],
  'vergi, resim, harç ve benzeri mali yükümler ile bunlara bağlı zam ve cezalarla ilgili olup Bölge İdare Mahkemeleri ve Danıştay\'ın görevi içinde bulunan işlemler (3) sayılı tarifeye göre harca tabidir',
  H + 'Bölge İdare Mahkemeleri ve Danıştay’ın görevi içindeki vergi, resim, harç ve benzeri mali yükümlere ilişkin işlemler hangi tarifeye göre harca tabidir?',
  ['(3) sayılı tarifeye'], ['(1) sayılı tarifeye', '(2) sayılı tarifeye', '(4) sayılı tarifeye', 'Harca tabi değildir'],
  'Harçlar Kanunu m. 5 uyarınca Bölge İdare Mahkemeleri ve Danıştay’da açılacak davalardan (1) sayılı tarife gereğince harç alınır; ancak vergi, resim, harç ve benzeri mali yükümler ile bunlara bağlı zam ve cezalarla ilgili işlemler (3) sayılı tarifeye göre harca tabidir.')
Z('492', B, 'orta', 'madde', 'Harçlar K. m. 6', [('492', '6')],
  'Karşılık davalar, müstakil davalar gibi harca tabidir',
  H + 'karşılık davalar harç bakımından nasıl işlem görür?',
  ['Müstakil davalar gibi harca tabidir.'], ['Harçtan müstesnadır.', 'Asıl dava harcının yarısına tabidir.', 'Yalnızca başvurma harcına tabidir.', 'Asıl davanın harcı içinde sayılır, ayrıca harç alınmaz.'],
  'Harçlar Kanunu m. 6 uyarınca karşılık davalar, müstakil davalar gibi harca tabidir.')
Z('492', B, 'orta', 'madde', 'Harçlar K. m. 6', [('492', '6')],
  'Davaya müdahale eden kimse, kanun yollarına müracaat ederse iltihak ettiği taraftan alınan harca eşit harcı ödemek mecburiyetindedir',
  H + 'davaya müdahale eden kimse kanun yollarına başvurursa hangi harcı ödemek zorundadır?',
  ['Katıldığı taraftan alınan harca eşit harcı'], ['Yalnızca başvurma harcını', 'Katıldığı tarafın harcının yarısını', 'Karşı taraftan alınan harcın iki katını', 'Hiçbir harç ödemez'],
  'Harçlar Kanunu m. 6 uyarınca davaya müdahale eden kimse kanun yollarına başvurursa iltihak ettiği taraftan alınan harca eşit harcı ödemek zorundadır.')
Z('492', B, 'orta', 'madde', 'Harçlar K. m. 7', [('492', '7')],
  'Muameleden kaldırılan dosya, Hukuk Usulü Muhakemeleri Kanununda belirtilen süre içinde yenilenmediği takdirde, davanın görülebilmesi yeniden harç verilmesine bağlıdır',
  H + 'muameleden kaldırılan dosya HMK’da belirtilen süre içinde yenilenmezse davanın görülebilmesi için ne gerekir?',
  ['Yeniden harç verilmesi'], ['Karşı tarafın muvafakati', 'Cumhuriyet savcısının izni', 'Yeniden harç aranmaz', 'Yalnızca teminat yatırılması'],
  'Harçlar Kanunu m. 7 uyarınca muameleden kaldırılan dosya HMK’da belirtilen süre içinde yenilenmezse davanın görülebilmesi yeniden harç verilmesine bağlıdır.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 8', [('492', '8')],
  'Bir hükmün bozulmasını mütaakıp verilecek hükümlerden yeni bir hüküm gibi karar ve ilam harcı alınır ve bozulan hükümden evvelce alınmış olan karar ve ilam harcı, mütaakıp hükme ait harçdan mahsup olunur',
  H + 'bir hükmün bozulmasının ardından verilecek hükümde karar ve ilam harcı bakımından aşağıdakilerden hangisi uygulanır?',
  ['Yeni bir hüküm gibi harç alınır; bozulan hükümden önce alınan harç sonraki hükme ait harçtan mahsup olunur.'],
  ['Hiç harç alınmaz.', 'Önceki harç tamamen iade edilir, yeni harç alınmaz.', 'Yeni harç iki katı olarak alınır.', 'Yalnızca başvurma harcı yeniden alınır.'],
  'Harçlar Kanunu m. 8 uyarınca bozmadan sonra verilecek hükümden yeni bir hüküm gibi karar ve ilam harcı alınır; bozulan hükümden önce alınmış harç, sonraki hükme ait harçtan mahsup olunur.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 10', [('492', '10')],
  'İadei muhakemenin kabulü üzerine cereyan edecek davalar, yeni davalar gibi harca tabidir. İadei muhakeme talebinde bulunan neticede haklı çıkarsa evvelce alınan harç mahsup edilir',
  H + 'yargılamanın yenilenmesinin kabulü üzerine görülecek davalar harç bakımından nasıl işlem görür?',
  ['Yeni davalar gibi harca tabidir; talep eden haklı çıkarsa önceden alınan harç mahsup edilir.'],
  ['Harçtan müstesnadır.', 'Yalnızca celse harcına tabidir.', 'Önceki harç hiçbir şekilde mahsup edilmez.', 'Yalnızca başvurma harcının yarısına tabidir.'],
  'Harçlar Kanunu m. 10 uyarınca yargılamanın yenilenmesinin kabulü üzerine görülecek davalar yeni davalar gibi harca tabidir; talepte bulunan sonuçta haklı çıkarsa evvelce alınan harç mahsup edilir.')
Z('492', B, 'kolay', 'madde', 'Harçlar K. m. 11', [('492', '11')],
  'Genel olarak yargı harçlarını davayı açan veya harca mevzu olan işlemin yapılmasını istiyen kişiler ödemekle mükelleftir',
  H + 'yargı harçlarını genel olarak kimler ödemekle mükelleftir?',
  ['Davayı açan veya harca konu işlemin yapılmasını isteyen kişiler'],
  ['Yalnızca davalı taraf', 'Yalnızca hâkim ve mahkeme kalemi', 'Yalnızca vekil olarak görev yapan avukatlar', 'Yalnızca Hazine'],
  'Harçlar Kanunu m. 11 uyarınca yargı harçlarını genel olarak davayı açan veya harca konu işlemin yapılmasını isteyen kişiler öder.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 11', [('492', '11')],
  'Herhangi bir istek olmaksızın resen yapılacak işlemlere ait harçlar, aksine hüküm yoksa, lehine işlem yapılan kişilerden alınır',
  H + 'herhangi bir istek olmaksızın resen yapılacak işlemlere ait harçlar, aksine hüküm yoksa kimden alınır?',
  ['Lehine işlem yapılan kişilerden'], ['Mahkeme hâkiminden', 'Genel bütçeden karşılanır', 'Aleyhine işlem yapılan kişilerden', 'Cumhuriyet savcısından'],
  'Harçlar Kanunu m. 11 uyarınca resen yapılacak işlemlere ait harçlar, aksine hüküm yoksa lehine işlem yapılan kişilerden alınır.')
Z('492', B, 'orta', 'madde', 'Harçlar K. m. 14', [('492', '14')],
  'Erler ve ihtiyaçları Devlet tarafından deruhde ve temin olunan onbaşı ve çavuşlar adliye işlemlerinden ötürü harçtan muaftırlar',
  H + 'aşağıdakilerden hangisi adliye işlemlerinden ötürü harçtan muaftır?',
  ['İhtiyaçları Devlet tarafından karşılanan erler, onbaşılar ve çavuşlar'],
  ['Tüm kamu görevlileri', 'Yalnızca avukatlar', 'Tüm sözleşmeli personel', 'Yalnızca emekliler'],
  'Harçlar Kanunu m. 14 uyarınca erler ve ihtiyaçları Devlet tarafından karşılanan onbaşı ve çavuşlar adliye işlemlerinden ötürü harçtan muaftır.')
Z('492', B, 'orta', 'madde', 'Harçlar K. m. 15', [('492', '15')],
  'Yargı harçları (1) sayılı tarifede yazılı işlemlerden değer ölçüsüne göre nispi esas üzerinden, işlemin nev\'i ve mahiyetine göre maktü esas üzerinden alınır',
  H + 'yargı harçları (1) sayılı tarifede yazılı işlemlerden hangi esaslara göre alınır?',
  ['Değer ölçüsüne göre nispi, işlemin nevi ve mahiyetine göre maktu esas üzerinden'],
  ['Yalnızca nispi esas üzerinden', 'Yalnızca maktu esas üzerinden', 'Mahkemenin takdirine göre serbestçe', 'Dava süresine göre günlük esas üzerinden'],
  'Harçlar Kanunu m. 15 uyarınca yargı harçları değer ölçüsüne göre nispi esas, işlemin nevi ve mahiyetine göre maktu esas üzerinden alınır.')
Z('492', B, 'orta', 'madde', 'Harçlar K. m. 17', [('492', '17')],
  'Gayrimenkulün tahliyesi davalarında, yazılı mukavele olsun veya olmasın bir yıllık kira bedeli üzerinden karar ve ilam harcı alınır',
  H + 'gayrimenkulün tahliyesi davalarında karar ve ilam harcı neye göre alınır?',
  ['Yazılı sözleşme olsun veya olmasın bir yıllık kira bedeli üzerinden'],
  ['Aylık kira bedeli üzerinden', 'Gayrimenkulün rayiç değeri üzerinden', 'Beş yıllık kira bedeli üzerinden', 'Maktu olarak, kira bedeline bakılmaksızın'],
  'Harçlar Kanunu m. 17 uyarınca gayrimenkulün tahliyesi davalarında yazılı sözleşme olsun veya olmasın bir yıllık kira bedeli üzerinden karar ve ilam harcı alınır.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 20', [('492', '20')],
  'İcra takiplerinde takipten sonra işliyecek olan faizler, harcın hesabında nazara alınmaz',
  H + 'icra takiplerinde takipten sonra işleyecek faizler harcın hesabında nasıl değerlendirilir?',
  ['Harcın hesabında dikkate alınmaz.'], ['Harca eklenerek hesaplanır.', 'Yalnızca yasal faiz hesaba katılır.', 'Yarısı hesaba katılır.', 'Borçlunun talebi hâlinde hesaba katılır.'],
  'Harçlar Kanunu m. 20 uyarınca icra takiplerinde takipten sonra işleyecek faizler harcın hesabında dikkate alınmaz.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 22', [('492', '22')],
  'Davadan feragat veya davayı kabul veya sulh, muhakemenin ilk celsesinde vuku bulursa, karar ve ilam harcının üçte biri, daha sonra olursa üçte ikisi alınır',
  H + 'davadan feragat, davayı kabul veya sulh muhakemenin ilk celsesinde gerçekleşirse karar ve ilam harcının ne kadarı alınır?',
  ['Üçte biri'], ['Yarısı', 'Üçte ikisi', 'Dörtte biri', 'Tamamı'],
  'Harçlar Kanunu m. 22 uyarınca davadan feragat, davayı kabul veya sulh muhakemenin ilk celsesinde olursa karar ve ilam harcının üçte biri, daha sonra olursa üçte ikisi alınır.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 23', [('492', '23')],
  'Her ne sebep ve suretle olursa olsun, icra takibinden vazgeçildiğinin zabıtnameye yazılması için vazgeçilen miktara ait tahsil harcının yarısı alınır. Ancak haczedilen mal satılıp paraya çevrildikten sonra vazgeçilirse tahsil harcı tam olarak alınır',
  H + 'icra takibinden vazgeçildiği hâlde vazgeçilen miktara ait tahsil harcı hakkında aşağıdakilerden hangisi doğrudur?',
  ['Yarısı alınır; ancak haczedilen mal satılıp paraya çevrildikten sonra vazgeçilirse tamamı alınır.'],
  ['Hiç alınmaz.', 'Her durumda tamamı alınır.', 'Her durumda üçte biri alınır.', 'Yalnızca alacaklıdan alınır, borçludan alınmaz.'],
  'Harçlar Kanunu m. 23 uyarınca icra takibinden vazgeçilmesi hâlinde vazgeçilen miktara ait tahsil harcının yarısı alınır; ancak haczedilen mal satılıp paraya çevrildikten sonra vazgeçilirse tahsil harcı tam olarak alınır.')
Z('492', B, 'kolay', 'madde', 'Harçlar K. m. 25', [('492', '25')],
  'Yargı harçları makbuz karşılığında ödenir',
  H + 'yargı harçları nasıl ödenir?', ['Makbuz karşılığında'],
  ['Yalnızca hâkimin elden teslimiyle', 'Yalnızca noter aracılığıyla', 'Yalnızca damga pulu yapıştırılarak', 'Yalnızca mahkeme dışında vergi dairesine'],
  'Harçlar Kanunu m. 25 uyarınca yargı harçları makbuz karşılığında ödenir.')
Z('492', B, 'orta', 'madde', 'Harçlar K. m. 27', [('492', '27')],
  'maktu harçlar ilgili bulunduğu işlemin yapılmasından önce peşin olarak ödenir',
  H + '(1) sayılı tarifede yazılı maktu harçlar ne zaman ödenir?',
  ['İlgili işlemin yapılmasından önce peşin olarak'], ['İşlemin yapılmasından sonra otuz gün içinde', 'Karar kesinleştiğinde', 'İşlemin yapılmasından sonra bir yıl içinde', 'İcra aşamasında'],
  'Harçlar Kanunu m. 27 uyarınca (1) sayılı tarifede yazılı maktu harçlar ilgili olduğu işlemin yapılmasından önce peşin olarak ödenir.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 27', [('492', '27')],
  'Mahiyetleri icabı işin sonunda hesap edilip alınması gerekenler, harç alacağının doğması tarihinden itibaren 15 gün içinde ödenir',
  H + 'mahiyeti gereği işin sonunda hesap edilip alınması gereken maktu harçlar, harç alacağının doğduğu tarihten itibaren kaç gün içinde ödenir?',
  ['On beş gün'], ['Yedi gün', 'Otuz gün', 'Kırk beş gün', 'Altmış gün'],
  'Harçlar Kanunu m. 27 uyarınca mahiyeti icabı işin sonunda hesap edilip alınması gerekenler, harç alacağının doğması tarihinden itibaren 15 gün içinde ödenir.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 28', [('492', '28')],
  'Karar ve ilam harçlarının dörtte biri peşin, geri kalanı kararın tebliğinden itibaren bir ay içinde ödenir',
  H + 'karar ve ilam harcı hangi zamanlarda ve hangi oranlarda ödenir?',
  ['Dörtte biri peşin, geri kalanı kararın tebliğinden itibaren bir ay içinde'],
  ['Yarısı peşin, geri kalanı karar kesinleştiğinde', 'Tamamı peşin', 'Üçte biri peşin, geri kalanı üç ay içinde', 'Tamamı kararın kesinleşmesinden sonra'],
  'Harçlar Kanunu m. 28 uyarınca karar ve ilam harçlarının dörtte biri peşin, geri kalanı kararın tebliğinden itibaren bir ay içinde ödenir.')
Z('492', B, 'dip', 'madde', 'Harçlar K. m. 28', [('492', '28')],
  'ölüm ve cismani zarar sebebiyle açılan maddi ve manevi tazminat davalarında peşin alınan harcın oranı yirmide bir olarak uygulanır',
  H + 'ölüm ve cismani zarar sebebiyle açılan maddi ve manevi tazminat davalarında peşin alınan karar ve ilam harcı oranı nedir?',
  ['Yirmide bir'], ['Dörtte bir', 'Onda bir', 'Yarısı', 'Üçte bir'],
  'Harçlar Kanunu m. 28 uyarınca ölüm ve cismani zarar sebebiyle açılan maddi ve manevi tazminat davalarında peşin alınan harcın oranı yirmide bir olarak uygulanır.')
Z('492', B, 'orta', 'madde', 'Harçlar K. m. 28', [('492', '28')],
  'Bakiye karar ve ilam harcının ödenmemiş olması, hükmün tebliğe çıkarılmasına, takibe konulmasına ve kanun yollarına başvurulmasına engel teşkil etmez',
  H + 'bakiye karar ve ilam harcının ödenmemiş olması aşağıdakilerden hangisine engel teşkil eder?',
  ['Hiçbirine; hükmün tebliğine, takibe konulmasına ve kanun yollarına başvurulmasına engel olmaz.'],
  ['Hükmün tebliğe çıkarılmasına', 'Hükmün takibe konulmasına', 'Kanun yollarına başvurulmasına', 'Hükmün infazına'],
  'Harçlar Kanunu m. 28 uyarınca bakiye karar ve ilam harcının ödenmemiş olması, hükmün tebliğe çıkarılmasına, takibe konulmasına ve kanun yollarına başvurulmasına engel teşkil etmez.')
Z('492', B, 'orta', 'madde', 'Harçlar K. m. 29', [('492', '29')],
  'İlama dayanmıyan takip isteklerinden alacak miktarının binde beşi peşin alınır',
  H + 'ilama dayanmayan takip isteklerinden alacak miktarının ne kadarı peşin alınır?',
  ['Binde beşi'], ['Yüzde biri', 'Yüzde beşi', 'Binde biri', 'Binde onu'],
  'Harçlar Kanunu m. 29 uyarınca ilama dayanmayan takip isteklerinden alacak miktarının binde beşi peşin alınır; peşin harçlar takip sonunda alınacak asıl harca mahsup olunur.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 31', [('492', '31')],
  'Peşin alınan Karar ve İlam Harcı işin hitamında ödenmesi gerekenden fazla olduğu anlaşılırsa fazlalık istek üzerine geri verilir',
  H + 'peşin alınan karar ve ilam harcı işin sonunda ödenmesi gerekenden fazla çıkarsa fazlalık nasıl işlem görür?',
  ['İstek üzerine geri verilir.'], ['Resen ve kendiliğinden geri verilir.', 'Hazineye irat kaydedilir.', 'Başka bir dosyadan alınacak harca mahsup edilir.', 'Geri verilmez.'],
  'Harçlar Kanunu m. 31 uyarınca peşin alınan karar ve ilam harcı fazla ise fazlalık istek üzerine geri verilir.')
Z('492', B, 'orta', 'madde', 'Harçlar K. m. 32', [('492', '32')],
  'Yargı işlemlerinden alınacak harclar ödenmedikçe mütaakıp işlemler yapılmaz',
  H + 'yargı işlemlerinden alınacak harçlar ödenmezse ne olur?',
  ['Sonraki işlemler yapılmaz.'], ['İşlemlere devam edilir, harç kamu alacağı sayılmaz.', 'Dava otomatik reddedilir.', 'Harç hâkimin maaşından kesilir.', 'Davacı hakkında idari para cezası verilir.'],
  'Harçlar Kanunu m. 32 uyarınca yargı işlemlerinden alınacak harçlar ödenmedikçe sonraki işlemler yapılmaz.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 33', [('492', '33')],
  'iş mahkemeleri tarafından işçiler lehine hükme bağlanmış olan hak ve alacakların takibinde işçilerden hiç bir harç alınmadan gerekli işlem yapılır'.replace('iş','İş',1),
  H + 'iş mahkemeleri tarafından işçiler lehine hükme bağlanmış hak ve alacakların takibinde işçilerden harç bakımından ne yapılır?',
  ['Harç alınmadan gerekli işlem yapılır; harçlar işçi haklı çıkarsa borçludan tahsil olunur.'],
  ['Peşin harç alınır, sonra iade edilir.', 'Harcın yarısı işçiden alınır.', 'Takip harca tabi tutulmaz, hiçbir harç tahsil edilmez.', 'Harcı işveren avukatı öder.'],
  'Harçlar Kanunu m. 33 uyarınca iş mahkemelerince işçiler lehine hükme bağlanan hak ve alacakların takibinde işçilerden harç alınmadan işlem yapılır; harçlar işçi haklı çıktığı takdirde takip sonunda borçludan tahsil olunur.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 36', [('492', '36')],
  'İlgilinin hak ettiği parayı, hak etme tarihinden itibaren on yıl içinde almak için müracaat etmemesi halinde, bu paralar Hazineye gelir kaydolunur',
  H + 'ilgilinin hak ettiği parayı hak etme tarihinden itibaren kaç yıl içinde almak için başvurmazsa bu paralar Hazineye gelir kaydedilir?',
  ['On yıl'], ['Bir yıl', 'Beş yıl', 'Yirmi yıl', 'Otuz yıl'],
  'Harçlar Kanunu m. 36 uyarınca ilgilinin hak ettiği parayı hak etme tarihinden itibaren on yıl içinde almak için başvurmaması hâlinde bu paralar Hazineye gelir kaydolunur.')
Z('492', B, 'zor', 'madde', 'Harçlar K. m. 37', [('492', '37')],
  'süresinde ödenmiyenleri, ilgili mahkeme ve daireler tarafından sürenin sonundan itibaren onbeş gün içinde bir yazı ile o yerin vergi dairesine bildirilir ve harclar vergi dairesince tahsil olunur',
  H + 'ödeme zamanı gösterilen harçlardan süresinde ödenmeyenler ilgili mahkeme ve daireler tarafından kaç gün içinde hangi makama bildirilir?',
  ['Sürenin sonundan itibaren on beş gün içinde o yerin vergi dairesine'],
  ['Sürenin sonundan itibaren otuz gün içinde Cumhuriyet Başsavcılığına', 'Aynı gün içinde icra dairesine', 'Sürenin sonundan itibaren yedi gün içinde valiliğe', 'Bir yıl içinde Adalet Bakanlığına'],
  'Harçlar Kanunu m. 37 uyarınca süresinde ödenmeyen harçlar ilgili mahkeme ve daireler tarafından sürenin sonundan itibaren onbeş gün içinde yazıyla o yerin vergi dairesine bildirilir ve vergi dairesince tahsil olunur.')
Z('492', B, 'orta', 'madde', 'Harçlar K. m. 55', [('492', '55')],
  'Başvurma harcı” dava dilekçesi verilmesi sırasında makbuz karşılığında ödenir. Nispi ve maktu harçlar, ihbarname esasına göre, ihbarnamenin tebliği tarihinden itibaren 1 ay içinde ilgili vergi dairesine ödenir',
  H + 'vergi yargısı harçlarından başvurma harcı ve nispi ile maktu harçlar ne zaman ödenir?',
  ['Başvurma harcı dava dilekçesi verilirken; nispi ve maktu harçlar ihbarnamenin tebliğinden itibaren 1 ay içinde vergi dairesine'],
  ['Hepsi dava dilekçesi verilirken mahkemeye', 'Başvurma harcı karar tebliğinden sonra; nispi harçlar peşin', 'Hepsi kararın kesinleşmesinden itibaren 1 yıl içinde', 'Başvurma harcı ihbarnameyle; nispi harçlar duruşmada'],
  'Harçlar Kanunu m. 55 uyarınca başvurma harcı dava dilekçesi verilirken makbuz karşılığında, nispi ve maktu harçlar ise ihbarnamenin tebliğinden itibaren 1 ay içinde ilgili vergi dairesine ödenir.')
Z('492', B, 'dip', 'madde', 'Harçlar K. m. 56', [('492', '56')],
  'mükellef lehine karar verilmesi halinde mükellefçe kazanılan miktar üzerinden, kesin kararın tebliği tarihinden itibaren bir yıl içinde geri verilir veya istek üzerine vergi borcuna mahsup edilir',
  H + 'Vergi Mahkemelerince verilen nihai kararlar üzerinden alınan nispi ve maktu harçlar (başvurma harcı hariç), mükellef lehine karar verilirse hangi süre içinde geri verilir?',
  ['Kesin kararın tebliği tarihinden itibaren bir yıl içinde'],
  ['Kararın verildiği tarihten itibaren otuz gün içinde', 'Kesin kararın tebliğinden itibaren altı ay içinde', 'Kesin kararın tebliğinden itibaren beş yıl içinde', 'Süre sınırı olmaksızın her zaman'],
  'Harçlar Kanunu m. 56 uyarınca mükellef lehine karar verilmesi hâlinde bu harçlar, mükellefçe kazanılan miktar üzerinden kesin kararın tebliği tarihinden itibaren bir yıl içinde geri verilir veya istek üzerine vergi borcuna mahsup edilir.')

if HATALAR:
    for h in HATALAR: print('HATA', h)
else:
    print(len(L), 'soru, toplam', kaydet(L))
