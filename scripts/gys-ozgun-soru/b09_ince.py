import yapi
yapi.TAG = 'b09'
from yapi import *
L = []
def Z(kod, bolum, *a, **k): L.append(Q(kod, bolum, *a, **k))
K5 = '5275 sayılı Ceza ve Güvenlik Tedbirlerinin İnfazı Hakkında Kanun’a göre, '
H = '492 sayılı Harçlar Kanunu’na göre, '

Z('5275', '5275:infaz', 'kolay', 'madde', 'CGTİK m. 4', [('5275', '4')], 'Mahkûmiyet hükümleri kesinleşmedikçe infaz olunamaz.',
  K5 + 'mahkûmiyet hükümlerinin infazı için aşağıdakilerden hangisi gereklidir?',
  ['Hükmün kesinleşmesi'], ['Hükmün açıklanması', 'Hükmün temyiz edilmesi', 'Hükmün Bakanlığa bildirilmesi', 'Hükümlünün kurumda bulunması'],
  'CGTİK m. 4 uyarınca mahkûmiyet hükümleri kesinleşmedikçe infaz olunamaz.')
Z('5275', '5275:infaz', 'orta', 'madde', 'CGTİK m. 5', [('5275', '5')], 'Bu hükme göre cezanın infazı Cumhuriyet savcısı tarafından izlenir ve denetlenir.',
  K5 + 'kesinleşen cezanın infazını izleyen ve denetleyen makam aşağıdakilerden hangisidir?',
  ['Cumhuriyet savcısı'], ['Kurum müdürü', 'İnfaz hâkimi', 'Valilik', 'Kolluk amiri'],
  'CGTİK m. 5 uyarınca mahkeme kesinleşen hükmü Cumhuriyet Başsavcılığına gönderir; cezanın infazı Cumhuriyet savcısı tarafından izlenir ve denetlenir.')
Z('5275', '5275:infaz', 'orta', 'madde', 'CGTİK m. 14', [('5275', '14')],
  'Açık ceza infaz kurumları, hükümlülerin iyileştirilmelerinde, çalıştırılmaları ve meslek edindirilmelerine öncelik verilen, firara karşı engelleri ve dış güvenlik görevlisi bulunmayan',
  K5 + 'firara karşı engelleri ve dış güvenlik görevlisi bulunmayan, çalıştırma ve meslek edindirmeye öncelik verilen kurum aşağıdakilerden hangisidir?',
  ['Açık ceza infaz kurumu'], ['Kapalı ceza infaz kurumu', 'Yüksek güvenlikli ceza infaz kurumu', 'Çocuk eğitimevi', 'Tutukevi'],
  'CGTİK m. 14 uyarınca açık ceza infaz kurumları, çalıştırma ve meslek edindirmeye öncelik verilen, firara karşı engelleri ve dış güvenlik görevlisi bulunmayan kurumlardır.')
Z('5275', '5275:infaz', 'zor', 'madde', 'CGTİK m. 17', [('5275', '17')],
  'Erteleme, her defasında bir yılı geçmemek üzere en fazla iki kez uygulanabilir.',
  K5 + 'çağrı üzerine gelen hükümlünün istemiyle verilen infaz erteleme kararı kaç defa uygulanabilir?',
  ['Her defasında bir yılı geçmemek üzere en fazla iki kez'], ['Her defasında üç ay olmak üzere en fazla beş kez', 'Her defasında altı ay olmak üzere en fazla bir kez', 'Her defasında iki yılı geçmemek üzere en fazla üç kez', 'Süresiz olarak sınırsız sayıda'],
  'CGTİK m. 17 uyarınca erteleme her defasında bir yılı geçmemek üzere en fazla iki kez uygulanabilir.')
Z('5275', '5275:infaz', 'orta', 'madde', 'CGTİK m. 93', [('5275', '93')], 'İzinde geçen süreler hükümlülükte geçmiş sayılır.',
  K5 + 'hükümlülere verilen mazeret izni, özel izin veya iş arama izninde geçen süreler hakkında aşağıdakilerden hangisi doğrudur?',
  ['Hükümlülükte geçmiş sayılır.'], ['Hükümlülükten sayılmaz.', 'Yarısı hükümlülükte sayılır.', 'Cezaya eklenerek yeniden uygulanır.', 'İdari yaptırım olarak değerlendirilir.'],
  'CGTİK m. 93 uyarınca izinde geçen süreler hükümlülükte geçmiş sayılır.')
Z('5275', '5275:infaz', 'zor', 'madde', 'CGTİK m. 95', [('5275', '95')], 'üç ayda bir, yol hariç yedi güne kadar izin verilebilir.',
  K5 + 'açık ceza infaz kurumlarında bulunan hükümlülere aileleriyle bağlarını sürdürmeleri amacıyla en çok hangi sıklıkta ve sürede izin verilebilir?',
  ['Üç ayda bir, yol hariç yedi güne kadar'], ['Ayda bir, yol hariç üç güne kadar', 'Altı ayda bir, yol hariç on güne kadar', 'Yılda bir, yol hariç onbeş güne kadar', 'İki ayda bir, yol dâhil beş güne kadar'],
  'CGTİK m. 95 uyarınca açık ceza infaz kurumlarındaki hükümlülere kurum en üst amirinin önerisi ve Cumhuriyet Başsavcılığının onayıyla üç ayda bir, yol hariç yedi güne kadar izin verilebilir.')

Z('492', '492:harclar', 'orta', 'madde', 'Harçlar K. m. 2', [('492', '2')],
  'Ceza mahkemelerinde şahsi hukuka ait hakların hüküm altına alınması halinde de, celse harçları hariç olmak üzere (1) sayılı tarifeye göre harç alınır.',
  H + 'ceza mahkemelerinde şahsi hukuka ait hakların hüküm altına alınması hâlinde hangi harçlar hariç olmak üzere (1) sayılı tarifeye göre harç alınır?',
  ['Celse harçları'], ['Karar ve ilam harçları', 'Başvurma harçları', 'Vekâlet harçları', 'Noter harçları'],
  'Harçlar Kanunu m. 2 uyarınca ceza mahkemelerinde şahsi hukuka ait hakların hüküm altına alınması hâlinde celse harçları hariç olmak üzere (1) sayılı tarifeye göre harç alınır.')
Z('492', '492:harclar', 'orta', 'madde', 'Harçlar K. m. 4', [('492', '4')],
  'Yabancı bir mahkeme tarafından verilen ilamların tenfizi için açılacak davalardan / (1) sayılı tarife gereğince harç alınır.',
  H + 'yabancı bir mahkeme tarafından verilen ilamların tenfizi için açılacak davalarda hangi tarife gereğince harç alınır?',
  ['(1) sayılı tarife'], ['(2) sayılı tarife', '(3) sayılı tarife', '(4) sayılı tarife', '(5) sayılı tarife'],
  'Harçlar Kanunu m. 4 uyarınca yabancı mahkeme ilamlarının tenfizi için açılacak davalardan (1) sayılı tarife gereğince harç alınır.')
Z('492', '492:harclar', 'zor', 'madde', 'Harçlar K. m. 5', [('492', '5')],
  'Bölge İdare Mahkemeleri ile Danıştay\'da açılacak davalardan (1) sayılı tarife gereğince harç alınır.',
  H + 'bölge idare mahkemeleri ile Danıştay’da açılacak davalardan hangi tarife gereğince harç alınır?',
  ['(1) sayılı tarife'], ['(2) sayılı tarife', '(4) sayılı tarife', '(5) sayılı tarife', '(6) sayılı tarife'],
  'Harçlar Kanunu m. 5 uyarınca bölge idare mahkemeleri ile Danıştay’da açılacak davalardan (1) sayılı tarife gereğince harç alınır; vergi, resim, harç ve benzeri mali yükümlerle ilgili işlemler (3) sayılı tarifeye tabidir.')

Z('5271', 'uyap:ortak', 'kolay', 'madde', 'CMK m. 38/A', [('5271', '38/A')],
  'Her türlü ceza muhakemesi işlemlerinde Ulusal Yargı Ağı Bilişim Sistemi (UYAP) kullanılır.',
  '5271 sayılı Ceza Muhakemesi Kanunu’na göre, her türlü ceza muhakemesi işleminde hangi bilişim sistemi kullanılır?',
  ['Ulusal Yargı Ağı Bilişim Sistemi (UYAP)'], ['Merkezî Nüfus İdaresi Sistemi (MERNİS)', 'Mernis Adres Kayıt Sistemi', 'Kolluk Bilgi Sistemi', 'Ceza İnfaz Kurumları Veri Tabanı'],
  'CMK m. 38/A uyarınca her türlü ceza muhakemesi işleminde UYAP kullanılır; ilgili veri, bilgi, belge ve kararlar UYAP vasıtasıyla işlenir, kaydedilir ve saklanır.')
Z('6100', 'uyap:ortak', 'kolay', 'madde', 'HMK m. 445', [('6100', '445')],
  'Elektronik ortamda, güvenli elektronik imza kullanılarak dava açılabilir, harç ve avans ödenebilir, dava dosyaları incelenebilir.',
  '6100 sayılı Hukuk Muhakemeleri Kanunu’na göre, elektronik ortamda güvenli elektronik imza kullanılarak aşağıdaki işlemlerden hangisi yapılabilir?',
  ['Dava açılabilir, harç ve avans ödenebilir, dava dosyaları incelenebilir.'], ['Yalnızca tebligat yapılabilir.', 'Yalnızca vekâletname verilebilir.', 'Yalnızca bilirkişi raporu hazırlanabilir.', 'Hiçbir yargılama işlemi yapılamaz.'],
  'HMK m. 445 uyarınca elektronik ortamda güvenli elektronik imza kullanılarak dava açılabilir, harç ve avans ödenebilir, dava dosyaları incelenebilir.')
Z('adli-yazi', 'uyap:ortak', 'orta', 'madde', 'Adli yazı işleri yön. m. 5', [('adli-yazi', '5')],
  'İş süreçlerindeki her türlü veri, bilgi ve belge akışı ile dokümantasyon işlemleri, bu işlemlere ilişkin her türlü kayıt, dosyalama, saklama ve arşivleme işlemleri ile uyum ve işbirliği sağlanmış dış birimlerle yapılacak her türlü işlemler UYAP ortamında gerçekleştirilir.',
  'Adli Yargı Adalet Komisyonları Yazı İşleri Yönetmeliği’ne göre, iş süreçlerindeki veri, bilgi ve belge akışı ile kayıt, dosyalama ve arşivleme işlemleri hangi ortamda gerçekleştirilir?',
  ['UYAP ortamında'], ['Yalnızca fiziki dosya ortamında', 'Bakanlık posta sisteminde', 'Kolluk bilgi sisteminde', 'Elektronik tebligat sisteminde'],
  'Yönetmeliğin 5. maddesi uyarınca iş süreçlerindeki her türlü veri, bilgi ve belge akışı ile kayıt, dosyalama, saklama ve arşivleme işlemleri UYAP ortamında gerçekleştirilir.')
Z('idari-yazi', 'uyap:ortak', 'orta', 'madde', 'İdari yazı işleri yön. m. 5', [('idari-yazi', '5')],
  'Bölge idare mahkemelerinin tüm birimleri ile idare mahkemeleri ve vergi mahkemelerinin iş süreçlerindeki her türlü veri, bilgi ve belge akışı ile dokümantasyon işlemleri',
  'İdari Yargı Adalet Komisyonları Yazı İşleri Yönetmeliği’ne göre, bölge idare mahkemeleri ile idare ve vergi mahkemelerinin iş süreçlerindeki veri, bilgi ve belge akışı hangi ortamda gerçekleştirilir?',
  ['UYAP ortamında'], ['Yalnızca fiziki dosya ortamında', 'Bakanlık posta sisteminde', 'Kolluk bilgi sisteminde', 'Elektronik tebligat sisteminde'],
  'İdari yargı yönetmeliğinin 5. maddesi uyarınca bu mahkemelerin iş süreçlerindeki her türlü veri, bilgi ve belge akışı ile dokümantasyon işlemleri UYAP ortamında gerçekleştirilir.')

if HATALAR:
    for h in HATALAR: print('HATA', h)
else:
    print(len(L), 'soru, toplam', kaydet(L))
