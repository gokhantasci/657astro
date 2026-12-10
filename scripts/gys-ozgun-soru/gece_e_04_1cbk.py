# -*- coding: utf-8 -*-
from gece_e_00_core import Q
B = 'c1'
CBK = '1 sayılı Cumhurbaşkanlığı Teşkilatı Hakkında Cumhurbaşkanlığı Kararnamesi'
BIRIMLER = ['Ceza İşleri Genel Müdürlüğü', 'Hukuk İşleri Genel Müdürlüğü', 'Mevzuat Genel Müdürlüğü', 'Ceza ve Tevkifevleri Genel Müdürlüğü',
            'Adli Sicil ve İstatistik Genel Müdürlüğü', 'Dış İlişkiler ve Avrupa Birliği Genel Müdürlüğü', 'Personel Genel Müdürlüğü',
            'Hukuk Hizmetleri Genel Müdürlüğü', 'Bilgi İşlem Genel Müdürlüğü', 'Teftiş Kurulu Başkanlığı', 'Strateji Geliştirme Başkanlığı',
            'İnsan Hakları Dairesi Başkanlığı', 'Eğitim Dairesi Başkanlığı', 'İcra İşleri Dairesi Başkanlığı', 'Destek Hizmetleri Dairesi Başkanlığı',
            'Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığı', 'Acil Durumlar ve Savunma Planlaması Dairesi Başkanlığı', 'Özel Kalem Müdürlüğü']

def yan(dogru, n=6, hariç=()):
    ad = [b for b in BIRIMLER if b != dogru and b not in hariç]
    # sirali ama tekrarsiz secim: dogru birime komsu olmayanlardan dagit
    adim = max(1, len(ad) // n)
    return [ad[i * adim] for i in range(n)]

def birim(sev, tur, mid, alinti, soru, dogru, acik, ek=None, hariç=(), n=6):
    Q(B, sev, tur, mid, alinti, soru, [dogru], yan(dogru, n, hariç), acik, ek)

Q(B, 'orta', 'madde', 'm38',
  'Bir mahkemenin kaldırılması veya yargı çevresinin değiştirilmesi konularında Hakimler ve Savcılar Kuruluna teklifte bulunmak',
  CBK + '’ne göre, aşağıdakilerden hangisi Adalet Bakanlığının görev ve yetkileri arasında __sayılmamıştır__?',
  ['Bir mahkemenin kaldırılmasına veya yargı çevresinin değiştirilmesine karar vermek', 'Hâkim ve savcıların meslekten çıkarılmasına karar vermek', 'Anayasa Mahkemesine iptal davası açmak'],
  ['Kanunlarda kurulması öngörülen mahkemeleri açmak ve teşkilatlandırmak', 'Adli sicilin tutulması ile ilgili hizmetleri yürütmek', 'Adalet hizmetlerine ilişkin konularda yabancı ülkelerle ilgili işlemleri yerine getirmek', 'İcra ve iflas daireleri vasıtasıyla icra ve iflas iş ve işlemlerini yürütmek', 'Bakanlıklarca gönderilen mevzuat taslaklarının Türk hukuk sistemine ve mevzuat tekniğine uygunluğunu incelemek'],
  CBK + ' m. 38/1 uyarınca Bakanlık, bir mahkemenin kaldırılması veya yargı çevresinin değiştirilmesi konularında Hâkimler ve Savcılar Kuruluna teklifte bulunur; karar vermek Bakanlığın görevi olarak sayılmamıştır.')

Q(B, 'kolay', 'madde', 'm39',
  'Adalet Bakanlığı; merkez, taşra ve yurtdışı teşkilatından oluşur.',
  CBK + '’ne göre, Adalet Bakanlığı hangi teşkilatlardan oluşur?',
  ['Merkez, taşra ve yurtdışı teşkilatından'],
  ['Yalnızca merkez ve taşra teşkilatından', 'Merkez, bölge ve yurtdışı teşkilatından', 'Merkez, taşra ve bağlı kuruluşlar teşkilatından', 'Merkez, il ve ilçe teşkilatından', 'Yalnızca merkez teşkilatından', 'Merkez, taşra ve denetim teşkilatından'],
  CBK + ' m. 39/1 uyarınca Adalet Bakanlığı merkez, taşra ve yurtdışı teşkilatından oluşur.')

Q(B, 'orta', 'madde', 'm40',
  'Bakanlığın hizmet birimleri şunlardır: a) Ceza İşleri Genel Müdürlüğü, b) Hukuk İşleri Genel Müdürlüğü, c) Mevzuat Genel Müdürlüğü, ç) Ceza ve Tevkifevleri Genel Müdürlüğü, d) Adli Sicil ve İstatistik Genel Müdürlüğü',
  CBK + '’ne göre, aşağıdakilerden hangisi Adalet Bakanlığının hizmet birimleri arasında __yer almaz__?',
  ['Denetimli Serbestlik Genel Müdürlüğü', 'Kanunlar ve Kararlar Genel Müdürlüğü', 'Adli Tıp Genel Müdürlüğü'],
  ['Ceza İşleri Genel Müdürlüğü', 'Mevzuat Genel Müdürlüğü', 'Ceza ve Tevkifevleri Genel Müdürlüğü', 'Adli Sicil ve İstatistik Genel Müdürlüğü', 'Dış İlişkiler ve Avrupa Birliği Genel Müdürlüğü', 'Hukuk Hizmetleri Genel Müdürlüğü'],
  CBK + ' m. 40/1 Bakanlığın hizmet birimlerini sayar; Denetimli Serbestlik, Kanunlar ve Kararlar ile Adli Tıp genel müdürlükleri bu sayımda yer almaz.')

birim('orta', 'madde', 'm41',
  'Ceza Muhakemesi Kanunu uyarınca uzlaştırmacıların eğitimi, sınavı, sicile kaydı, çalışma usul ve esasları, denetim ve performansları ile uzlaştırma kurumuna ilişkin gerekli diğer iş ve işlemleri yürütmek, Uzlaştırmacı Asgari Ücret Tarifesini hazırlamak',
  'Uzlaştırmacı Asgari Ücret Tarifesini hazırlamak, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Ceza İşleri Genel Müdürlüğü',
  CBK + ' m. 41/1-ğ uyarınca Ceza Muhakemesi Kanunu uyarınca uzlaştırmacılara ilişkin iş ve işlemleri yürütmek ve Uzlaştırmacı Asgari Ücret Tarifesini hazırlamak Ceza İşleri Genel Müdürlüğünün görevidir.')

birim('orta', 'madde', 'm41',
  'Ceza Muhakemesi Kanunu uyarınca Bakanlığa verilen kanun yararına bozmaya ilişkin işlemleri yürütmek',
  '5271 sayılı Ceza Muhakemesi Kanunu uyarınca Bakanlığa verilen kanun yararına bozmaya ilişkin işlemleri yürütmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Ceza İşleri Genel Müdürlüğü',
  CBK + ' m. 41/1-c uyarınca Ceza Muhakemesi Kanunu uyarınca Bakanlığa verilen kanun yararına bozmaya ilişkin işlemleri yürütmek Ceza İşleri Genel Müdürlüğünün görevidir.',
  hariç=('Hukuk İşleri Genel Müdürlüğü',))

birim('zor', 'madde', 'm41a',
  'Kanun yararına temyiz yoluna başvurulması işlemlerini yürütmek',
  'Kanun yararına temyiz yoluna başvurulması işlemlerini yürütmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Hukuk İşleri Genel Müdürlüğü',
  CBK + ' m. 41/A-1-c uyarınca kanun yararına temyiz yoluna başvurulması işlemlerini yürütmek Hukuk İşleri Genel Müdürlüğünün görevidir. Kanun yararına bozma ise Ceza İşleri Genel Müdürlüğünün görevleri arasındadır (m. 41/1-c).',
  ek=[(B, 'm41')], hariç=('Ceza İşleri Genel Müdürlüğü',))

birim('zor', 'madde', 'm41a',
  '3/11/2016 tarihli ve 6754 sayılı Bilirkişilik Kanununda verilen görevleri yapmak',
  '6754 sayılı Bilirkişilik Kanununda verilen görevleri yapmak, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Hukuk İşleri Genel Müdürlüğü',
  CBK + ' m. 41/A-1-d uyarınca 6754 sayılı Bilirkişilik Kanununda verilen görevleri yapmak Hukuk İşleri Genel Müdürlüğünün görevleridir.')

birim('orta', 'madde', 'm41a',
  '7/6/2012 tarihli ve 6325 sayılı Hukuk Uyuşmazlıklarında Arabuluculuk Kanununda verilen görevleri yapmak',
  '6325 sayılı Hukuk Uyuşmazlıklarında Arabuluculuk Kanununda verilen görevleri yapmak, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Hukuk İşleri Genel Müdürlüğü',
  CBK + ' m. 41/A-1-ç uyarınca 6325 sayılı Kanunda verilen görevleri yapmak Hukuk İşleri Genel Müdürlüğünün görevidir.')

birim('orta', 'madde', 'm42',
  'Bakanlığa gönderilen kanun teklifleri hakkında görüş bildirmek',
  'Bakanlığa gönderilen kanun teklifleri hakkında görüş bildirmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Mevzuat Genel Müdürlüğü',
  CBK + ' m. 42/1-b uyarınca Bakanlığa gönderilen kanun teklifleri hakkında görüş bildirmek Mevzuat Genel Müdürlüğünün görevidir.')

birim('orta', 'madde', 'm43',
  '3/7/2005 tarihli ve 5402 sayılı Denetimli Serbestlik Hizmetleri Kanunu ile verilen görevleri yapmak',
  '5402 sayılı Denetimli Serbestlik Hizmetleri Kanunu ile verilen görevleri yapmak, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Ceza ve Tevkifevleri Genel Müdürlüğü',
  CBK + ' m. 43/1-ı uyarınca 5402 sayılı Kanun ile verilen görevleri yapmak Ceza ve Tevkifevleri Genel Müdürlüğünün görevleri arasındadır.')

birim('orta', 'madde', 'm43',
  'Hükümlü ve tutukluların sevk ve nakil işlerini yürütmek',
  'Hükümlü ve tutukluların sevk ve nakil işlerini yürütmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Ceza ve Tevkifevleri Genel Müdürlüğü',
  CBK + ' m. 43/1-h uyarınca hükümlü ve tutukluların sevk ve nakil işlerini yürütmek Ceza ve Tevkifevleri Genel Müdürlüğünün görevidir.')

birim('kolay', 'madde', 'm44',
  'Adli Sicil ve İstatistik Genel Müdürlüğünün görev ve yetkileri şunlardır: a) Adli sicili tutmak',
  'Adli sicili tutmak, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Adli Sicil ve İstatistik Genel Müdürlüğü',
  CBK + ' m. 44/1-a uyarınca adli sicili tutmak Adli Sicil ve İstatistik Genel Müdürlüğünün görevidir.')

birim('orta', 'madde', 'm45',
  'Nafakalara dair uluslararası antlaşmalarla ilgili iş ve işlemleri yürütmek',
  'Nafakalara dair uluslararası antlaşmalarla ilgili iş ve işlemleri yürütmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Dış İlişkiler ve Avrupa Birliği Genel Müdürlüğü',
  CBK + ' m. 45/1-ç uyarınca nafakalara dair uluslararası antlaşmalarla ilgili iş ve işlemleri yürütmek Dış İlişkiler ve Avrupa Birliği Genel Müdürlüğünün görevidir.')

birim('zor', 'madde', 'm45',
  'Hukuki ve cezai konularda uluslararası adli yardımlaşma; tebligat, istinabe, suçluların iadesi, hükümlülerin transferi, kovuşturmaların aktarılması işlemlerini yapmak',
  'Hukuki ve cezai konularda uluslararası adli yardımlaşma, suçluların iadesi, hükümlülerin transferi ve kovuşturmaların aktarılması işlemlerini yapmak, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Dış İlişkiler ve Avrupa Birliği Genel Müdürlüğü',
  CBK + ' m. 45/1-c uyarınca uluslararası adli yardımlaşma, tebligat, istinabe, suçluların iadesi, hükümlülerin transferi ve kovuşturmaların aktarılması işlemleri Dış İlişkiler ve Avrupa Birliği Genel Müdürlüğünce yapılır.',
  hariç=('Ceza İşleri Genel Müdürlüğü',))

birim('orta', 'madde', 'm46',
  'Mahkemelerin kurulmasına, kaldırılmasına ve yargı alanlarının değiştirilmesine ilişkin işlemleri yürütmek.',
  'Mahkemelerin kurulmasına, kaldırılmasına ve yargı alanlarının değiştirilmesine ilişkin işlemleri yürütmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Personel Genel Müdürlüğü',
  CBK + ' m. 46/1-e uyarınca mahkemelerin kurulmasına, kaldırılmasına ve yargı alanlarının değiştirilmesine ilişkin işlemleri yürütmek Personel Genel Müdürlüğünün görevidir.')

birim('dip', 'capraz-madde', 'm44',
  'Adli sicil ve adli istatistik hizmetlerinin yerine getirilmesi için bilgi işlem sistemini kurmak ve geliştirmek ... 44 üncü maddenin birinci fıkrasının (c) bendinde belirtilen konular hariç olmak üzere, Bakanlık merkez ve taşra teşkilatı ile bağlı kuruluşların ilgili birimleriyle işbirliği yaparak bilgi işlem sistemini kurmak',
  'Adli sicil ve adli istatistik hizmetlerinin yerine getirilmesi için bilgi işlem sistemini kurmak ve geliştirmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Adli Sicil ve İstatistik Genel Müdürlüğü',
  CBK + ' m. 44/1-c uyarınca adli sicil ve adli istatistik hizmetleri için bilgi işlem sistemini kurmak ve geliştirmek Adli Sicil ve İstatistik Genel Müdürlüğünün görevidir. Bilgi İşlem Genel Müdürlüğünün genel bilgi işlem sistemi görevi bu konular hariç tutulmuştur (m. 46/B-1-a).',
  ek=[(B, 'm46b')], hariç=('Bilgi İşlem Genel Müdürlüğü',))

Q(B, 'orta', 'madde', 'm47',
  'Teftiş Kurulu Başkanlığı, Bakanın emri veya onayı üzerine aşağıdaki görevleri yapar.',
  CBK + '’ne göre, Teftiş Kurulu Başkanlığı sayılan görevlerini kimin emri veya onayı üzerine yapar?',
  ['Bakanın'],
  ['Cumhurbaşkanının', 'Bakan Yardımcısının', 'Personel Genel Müdürünün', 'Hâkimler ve Savcılar Kurulunun', 'Yargıtay Cumhuriyet Başsavcısının', 'Strateji Geliştirme Başkanının'],
  CBK + ' m. 47/1 uyarınca Teftiş Kurulu Başkanlığı, Bakanın emri veya onayı üzerine mevzuatta adalet müfettişlerince denetimi öngörülen yerleri denetler, araştırma, inceleme ve soruşturma yapar.')

birim('zor', 'madde', 'm48',
  'Komisyon tarafından karar verilen tazminatların ödemesine ilişkin iş ve işlemleri yürütmek',
  '6384 sayılı Tazminat Komisyonunun Görevleri ile Çalışma Usul ve Esasları Hakkında Kanun uyarınca kurulan Komisyon tarafından karar verilen tazminatların ödemesine ilişkin iş ve işlemleri yürütmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Strateji Geliştirme Başkanlığı',
  CBK + ' m. 48/1-b uyarınca 6384 sayılı Kanun uyarınca kurulan Komisyon tarafından karar verilen tazminatların ödemesine ilişkin iş ve işlemleri yürütmek Strateji Geliştirme Başkanlığının görevidir.',
  hariç=('İnsan Hakları Dairesi Başkanlığı',))

birim('zor', 'madde', 'm49',
  'Avrupa İnsan Hakları Mahkemesinin Türkiye Cumhuriyeti aleyhine hükmettiği tazminatlar ile dostane çözüm ve tek taraflı deklarasyon sonucu ödenmesine karar verilen ya da Avrupa İnsan Hakları Sözleşmesinin 41 inci maddesi uyarınca taraflarca uzlaşılan tazminat ve masrafların ödemesini yapmak',
  'Avrupa İnsan Hakları Mahkemesinin Türkiye Cumhuriyeti aleyhine hükmettiği tazminatların ödemesini yapmak, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'İnsan Hakları Dairesi Başkanlığı',
  CBK + ' m. 49/1-ç uyarınca Avrupa İnsan Hakları Mahkemesinin Türkiye Cumhuriyeti aleyhine hükmettiği tazminatların ödemesini yapmak İnsan Hakları Dairesi Başkanlığının görevidir.',
  hariç=('Strateji Geliştirme Başkanlığı',))

birim('orta', 'madde', 'm49',
  'Anayasa Mahkemesi tarafından Bakanlığa gönderilen bireysel başvurular hakkında gerekli görülen hallerde Bakanlık görüşünü bildirmek',
  'Anayasa Mahkemesi tarafından Bakanlığa gönderilen bireysel başvurular hakkında gerekli görülen hâllerde Bakanlık görüşünü bildirmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'İnsan Hakları Dairesi Başkanlığı',
  CBK + ' m. 49/1-f uyarınca Anayasa Mahkemesi tarafından gönderilen bireysel başvurular hakkında gerekli görülen hâllerde Bakanlık görüşünü bildirmek İnsan Hakları Dairesi Başkanlığının görevidir.')

Q(B, 'zor', 'madde', 'm50',
  'Ceza infaz kurumları ve tutukevleri personeli eğitim merkezlerinde eğitim gören personel hariç olmak üzere, Bakanlık merkez ve taşra teşkilatı personelinin eğitim planını hazırlamak, yayınlamak ve uygulanmasını takip etmek',
  CBK + '’ne göre, Eğitim Dairesi Başkanlığının eğitim planını hazırlama, yayınlama ve uygulanmasını takip etme görevi kapsamı dışında bırakılan personel aşağıdakilerden hangisidir?',
  ['Ceza infaz kurumları ve tutukevleri personeli eğitim merkezlerinde eğitim gören personel'],
  ['Bakanlık merkez teşkilatı personeli', 'Bakanlık taşra teşkilatı personeli', 'Adalet komisyonlarınca atanan yazı işleri müdürleri', 'Hâkim ve savcı adayları', 'İcra ve iflas dairesi personeli', 'Sözleşmeli bilişim personeli'],
  CBK + ' m. 50/1-a uyarınca Eğitim Dairesi Başkanlığı, ceza infaz kurumları ve tutukevleri personeli eğitim merkezlerinde eğitim gören personel hariç olmak üzere Bakanlık merkez ve taşra teşkilatı personelinin eğitim planını hazırlar, yayınlar ve uygulanmasını takip eder.')

birim('orta', 'madde', 'm51',
  'İcra ve iflas dairelerinin kurulması, kaldırılması ve aynı veya farklı yerlerdeki dairelerin birleştirilmesi ile yetki alanının belirlenmesi işlemlerini yürütmek',
  'İcra ve iflas dairelerinin kurulması, kaldırılması ve aynı veya farklı yerlerdeki dairelerin birleştirilmesi ile yetki alanının belirlenmesi işlemlerini yürütmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'İcra İşleri Dairesi Başkanlığı',
  CBK + ' m. 51/1-b uyarınca icra ve iflas dairelerinin kurulması, kaldırılması, birleştirilmesi ve yetki alanının belirlenmesi işlemlerini yürütmek İcra İşleri Dairesi Başkanlığının görevidir.',
  hariç=('Personel Genel Müdürlüğü',))

birim('orta', 'madde', 'm52',
  'Genel evrak ve arşiv faaliyetlerini düzenlemek ve yürütmek',
  'Genel evrak ve arşiv faaliyetlerini düzenlemek ve yürütmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Destek Hizmetleri Dairesi Başkanlığı',
  CBK + ' m. 52/1-f uyarınca genel evrak ve arşiv faaliyetlerini düzenlemek ve yürütmek Destek Hizmetleri Dairesi Başkanlığının görevidir.')

birim('dip', 'madde', 'm54',
  'Afet ve acil durumlara ilişkin olarak Bakanlığı Afet ve Acil Durum Yönetimi Başkanlığı Afet ve Acil Durum Yönetim Merkezinde temsil etmek',
  'Afet ve acil durumlara ilişkin olarak Bakanlığı Afet ve Acil Durum Yönetimi Başkanlığı Afet ve Acil Durum Yönetim Merkezinde temsil etmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Acil Durumlar ve Savunma Planlaması Dairesi Başkanlığı',
  CBK + ' m. 54/1-c uyarınca Bakanlığı Afet ve Acil Durum Yönetim Merkezinde temsil etmek Acil Durumlar ve Savunma Planlaması Dairesi Başkanlığının görevidir.',
  hariç=('Destek Hizmetleri Dairesi Başkanlığı',))

birim('orta', 'madde', 'm53',
  'Adliyelerde görev alan pedagog, psikolog ve sosyal çalışmacı gibi uzmanların çalışma usul ve esaslarını belirlemek',
  'Adliyelerde görev alan pedagog, psikolog ve sosyal çalışmacı gibi uzmanların çalışma usul ve esaslarını belirlemek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığı',
  CBK + ' m. 53/1-e uyarınca adliyelerde görev alan pedagog, psikolog ve sosyal çalışmacı gibi uzmanların çalışma usul ve esaslarını belirlemek Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığının görevidir.',
  hariç=('Eğitim Dairesi Başkanlığı',))

birim('kolay', 'madde', 'm56',
  'Bakanın her türlü protokol ve tören işlerini düzenlemek ve yürütmek',
  'Bakanın her türlü protokol ve tören işlerini düzenlemek ve yürütmek, ' + CBK + '’ne göre aşağıdaki hizmet birimlerinden hangisinin görev ve yetkileri arasındadır?',
  'Özel Kalem Müdürlüğü',
  CBK + ' m. 56/1-b uyarınca Bakanın her türlü protokol ve tören işlerini düzenlemek ve yürütmek Özel Kalem Müdürlüğünün görevidir.')

Q(B, 'zor', 'madde', 'm55',
  'Bakanlıkta; Basın ve halkla ilgili faaliyetleri planlamak ve bu faaliyetlerin Bakanlıkça belirlenecek usul ve esaslara göre yürütülmesini sağlamak üzere Basın ve Halkla İlişkiler Müşavirliği teşkil edilebilir.',
  CBK + '’ne göre, Bakanlıkta basın ve halkla ilgili faaliyetleri planlamak ve bu faaliyetlerin yürütülmesini sağlamak üzere aşağıdakilerden hangisi teşkil edilebilir?',
  ['Basın ve Halkla İlişkiler Müşavirliği'],
  ['Basın ve Halkla İlişkiler Genel Müdürlüğü', 'Basın ve Halkla İlişkiler Dairesi Başkanlığı', 'Basın Danışma Kurulu Başkanlığı', 'Halkla İlişkiler ve İletişim Başkanlığı', 'Kurumsal İletişim Şube Müdürlüğü', 'Basın ve Yayın Teftiş Kurulu'],
  CBK + ' m. 55/1 uyarınca Bakanlıkta basın ve halkla ilgili faaliyetleri planlamak ve yürütülmesini sağlamak üzere Basın ve Halkla İlişkiler Müşavirliği teşkil edilebilir.')

Q(B, 'zor', 'madde', 'm46',
  'Hâkim ve savcıların, Bakanlık merkez, taşra ve yurtdışı teşkilatı ile bağlı ve ilgili kuruluşlarına, diğer kamu kurum ve kuruluşları ile uluslararası kuruluş ve mahkemelere atanma veya görevlendirilme işlemlerini yapmak.',
  CBK + ' m. 46’ya göre, aşağıdakilerden hangisi Personel Genel Müdürlüğünün görev ve yetkileri arasında __yer almaz__?',
  ['Ceza infaz kurumlarında tutuklu ve hükümlülerin sevk ve nakil işlerini yürütmek', 'Adli sicilin tutulmasına ilişkin işlemleri yürütmek', 'Mevzuat taslaklarının mevzuat tekniğine uygunluğunu incelemek'],
  ['Hâkim ve savcıların Bakanlık merkez, taşra ve yurtdışı teşkilatına atanma veya görevlendirilme işlemlerini yapmak', 'Adlî ve idarî yargı hâkim ve savcı adaylığına ilişkin sınav, mülâkat ve adaylığa atama işlemlerini yapmak', 'Mahkemelerin kurulmasına, kaldırılmasına ve yargı alanlarının değiştirilmesine ilişkin işlemleri yürütmek', 'Bakanlığın personel politikası ve planlaması ile personel sisteminin geliştirilmesi konusunda çalışmalar yapmak', 'Bakanlık personelinin atama, nakil, terfi, emeklilik ve benzeri özlük işlemlerini yürütmek'],
  CBK + ' m. 46/1 Personel Genel Müdürlüğünün görevlerini sayar. Hükümlü ve tutukluların sevk ve nakil işleri Ceza ve Tevkifevleri Genel Müdürlüğünün (m. 43), adli sicilin tutulması Adli Sicil ve İstatistik Genel Müdürlüğünün (m. 44), mevzuat taslaklarının incelenmesi Mevzuat Genel Müdürlüğünün (m. 42) görevidir.',
  ek=[(B, 'm43'), (B, 'm44'), (B, 'm42')])
