import yapi
yapi.TAG = 'b18'
from yapi import *
L = []
CY = 'Ceza Muhakemesinde Ses ve Görüntü Bilişim Sisteminin Kullanılması Hakkında Yönetmelik’e göre, '
HY = 'Hukuk Muhakemelerinde Ses ve Görüntü Nakledilmesi Yoluyla Duruşma İcrası Hakkında Yönetmelik’e göre, '
def C(seviye, m, alinti, soru, dogru, yanlis, acik):
    L.append(Q('segbis-ceza', 'segbis:ceza', seviye, 'madde', 'SEGBİS Ceza Yön. m. ' + m, [('segbis-ceza', m)], alinti, CY + soru, dogru, yanlis, 'SEGBİS Ceza Yön. m. ' + m + ' uyarınca ' + acik))
def H(seviye, m, alinti, soru, dogru, yanlis, acik):
    L.append(Q('segbis-hukuk', 'segbis:hukuk', seviye, 'madde', 'e-Duruşma Yön. m. ' + m, [('segbis-hukuk', m)], alinti, HY + soru, dogru, yanlis, 'e-Duruşma Yön. m. ' + m + ' uyarınca ' + acik))

C('kolay','3','SEGBİS: UYAP Bilişim Sisteminde ses ve görüntünün aynı anda elektronik ortamda iletildiği, kaydedildiği ve saklandığı Ses ve Görüntü Bilişim Sistemini',
  'SEGBİS nasıl tanımlanır?', ['UYAP Bilişim Sisteminde ses ve görüntünün aynı anda elektronik ortamda iletildiği, kaydedildiği ve saklandığı Ses ve Görüntü Bilişim Sistemi'],
  ['Mahkeme kararlarının elektronik ortamda arşivlendiği sistem','Duruşma salonlarındaki güvenlik kamera sistemi','Elektronik tebligat sistemi','Adli sicil kayıtlarının tutulduğu sistem'],
  'SEGBİS, UYAP Bilişim Sisteminde ses ve görüntünün aynı anda elektronik ortamda iletildiği, kaydedildiği ve saklandığı Ses ve Görüntü Bilişim Sistemidir.')
C('orta','3','Talep eden makam: SEGBİS ile dinlemeyi talep eden Cumhuriyet savcılığı, hâkim ve mahkemeyi',
  '"talep eden makam" aşağıdakilerden hangisidir?', ['SEGBİS ile dinlemeyi talep eden Cumhuriyet savcılığı, hâkim ve mahkeme'],
  ['SEGBİS ile dinlenecek kişiyi bulunduran ceza infaz kurumu','SEGBİS ile dinleme talep edilen Cumhuriyet savcılığı, hâkim ve mahkeme','Sistemi kuran ve işleten Adalet Bakanlığı','Dinleme sırasında hazır bulunan kolluk görevlisi'],
  'talep eden makam, SEGBİS ile dinlemeyi talep eden Cumhuriyet savcılığı, hâkim ve mahkemedir; dinleme talep edilen makam ise talep edilen makamdır.')
C('orta','5','Bakanlık, UYAP Bilişim Sistemi kapsamında SEGBİS’i kurar, işletir, geliştirir, bakım ve idamesini sağlar',
  'SEGBİS’i UYAP Bilişim Sistemi kapsamında kim kurar, işletir ve geliştirir?', ['Adalet Bakanlığı'],
  ['Hâkimler ve Savcılar Kurulu','Yargıtay Başkanlığı','Cumhuriyet başsavcılıkları','İçişleri Bakanlığı'],
  'Bakanlık, UYAP Bilişim Sistemi kapsamında SEGBİS’i kurar, işletir, geliştirir, bakım ve idamesini sağlar.')
C('orta','6','SEGBİS ile elde edilen kayıtlar, nitelikli elektronik imza ile imzalanarak güvenli bir şekilde talep eden makam tarafından saklanır',
  'SEGBİS ile elde edilen kayıtlar nasıl ve kim tarafından saklanır?', ['Nitelikli elektronik imza ile imzalanarak güvenli bir şekilde talep eden makam tarafından'],
  ['Adalet Bakanlığı tarafından basılı olarak','Dinlenen kişi tarafından','Kolluk birimince','Barolar tarafından'],
  'SEGBİS ile elde edilen kayıtlar nitelikli elektronik imza ile imzalanarak güvenli bir şekilde talep eden makam tarafından saklanır.')
C('zor','7','soruşturma aşamasında soruşturmayı yürüten Cumhuriyet başsavcılığı veya hâkim tarafından, kovuşturma aşamasında ise esas mahkemesince yapılır',
  'SEGBİS kayıtlarının yazılı tutanağa dönüştürülmesi kovuşturma aşamasında kim tarafından yapılır?', ['Esas mahkemesince'],
  ['Cumhuriyet başsavcılığınca','Sulh ceza hâkimliğince','Yazı işleri müdürlüğünce yalnızca kendiliğinden','Adalet komisyonu başkanlığınca'],
  'kayıtların tutanağa dönüştürülmesi soruşturma aşamasında soruşturmayı yürüten Cumhuriyet başsavcılığı veya hâkim, kovuşturma aşamasında esas mahkemesince yapılır.')
C('orta','8','Ses ve görüntü kayıtları taraflara verilmez ancak yazılı tutanağa dönüştürülen kayıtlar kanunlarda öngörülen şartlara uygun olarak verilebilir',
  'SEGBİS ses ve görüntü kayıtları taraflara verilir mi?', ['Verilmez; ancak yazılı tutanağa dönüştürülen kayıtlar kanunlardaki şartlara uygun olarak verilebilir'],
  ['Talep hâlinde her zaman verilir','Yalnızca savunma makamına verilir','Yalnızca mağdura verilir','Bir ay içinde başvuru hâlinde verilir'],
  'ses ve görüntü kayıtları taraflara verilmez; yazılı tutanağa dönüştürülen kayıtlar kanunlarda öngörülen şartlara uygun olarak verilebilir.')
C('zor','9','Mağdur çocukların',
  'tanıklığında SEGBİS ile kayıt zorunlu olan kişilerden biri aşağıdakilerden hangisidir?', ['Mağdur çocuklar'],
  ['Şüpheliler','Bilirkişiler','Müdafiler','Kolluk görevlileri'],
  'mağdur çocukların ve duruşmaya getirilmesi mümkün olmayan, tanıklığı maddi gerçeğin ortaya çıkarılması açısından zorunlu kişilerin tanıklığında SEGBİS kaydı zorunludur.')
C('orta','9','Görüntülü ve sesli iletişim tekniğinin kullanılması olanağının varlığı hâlinde, kanunlardaki usul ve esaslar dairesinde, soruşturma veya kovuşturma aşamasında yapılan her türlü işlem SEGBİS ile kayda alınır',
  'görüntülü ve sesli iletişim tekniğinin kullanılması olanağı varsa soruşturma veya kovuşturmada yapılan işlemler nasıl kaydedilir?', ['SEGBİS ile kayda alınır'],
  ['Yalnızca yazılı tutanakla kaydedilir','Yalnızca kolluk kamerasıyla kaydedilir','Yalnızca tarafların talebi hâlinde kaydedilir','Kayıt altına alınmaz'],
  'imkân varsa, kanunlardaki usul ve esaslar dairesinde yapılan her türlü işlem SEGBİS ile kayda alınır.')
C('zor','10','Kimliği saklı tutulan tanıklar SEGBİS ile uzaktan dinlenebilir. Bu dinleme sırasında kimliği saklı tutulan tanığın bulunduğu yer yetkili Cumhuriyet savcısı veya hâkimi hazır bulunur',
  'kimliği saklı tutulan tanıkların SEGBİS ile uzaktan dinlenmesinde tanığın bulunduğu yerde kim hazır bulunur?', ['Yetkili Cumhuriyet savcısı veya hâkim'],
  ['Kolluk amiri','Yazı işleri müdürü','Baro temsilcisi','Mübaşir'],
  'kimliği saklı tutulan tanıklar SEGBİS ile uzaktan dinlenebilir; dinleme sırasında tanığın bulunduğu yerde yetkili Cumhuriyet savcısı veya hâkim hazır bulunur.')
C('orta','11','Uluslararası karşılıklı adli yardımlaşma çerçevesinde SEGBİS kullanılabilir',
  'SEGBİS aşağıdaki hâllerden hangisinde kullanılabilir?', ['Uluslararası karşılıklı adli yardımlaşma çerçevesinde'],
  ['Yalnızca iç hukuktaki tebligat işlemlerinde','Yalnızca icra takiplerinde','Yalnızca disiplin soruşturmalarında','Yalnızca idari yargı yargılamalarında'],
  'uluslararası karşılıklı adli yardımlaşma çerçevesinde SEGBİS kullanılabilir.')
C('zor','11','SEGBİS ile adli yardımlaşma talepleri sesli ve görüntülü iletişim tekniğinin uygulanması talebi örneği doldurularak Bakanlık aracılığıyla gerçekleştirilir',
  'SEGBİS ile adli yardımlaşma talepleri hangi yolla gerçekleştirilir?', ['Talep örneği doldurularak Bakanlık aracılığıyla'],
  ['Doğrudan yabancı mahkemeye elden teslimle','Cumhuriyet başsavcılığı aracılığıyla yalnızca telefonla','Barolar aracılığıyla','Kolluk birimi aracılığıyla'],
  'adli yardımlaşma talepleri, sesli ve görüntülü iletişim tekniğinin uygulanması talebi örneği doldurularak Bakanlık aracılığıyla gerçekleştirilir.')
C('orta','13','Soruşturma ve kovuşturma aşamasında talep eden makam tarafından kabul edilen mazeretleri nedeniyle hazır bulunamayan kişi SEGBİS ile dinlenebileceği gibi SEGBİS üzerinden duruşmalara da katılabilir',
  'talep eden makamca kabul edilen mazereti nedeniyle hazır bulunamayan kişi hakkında hangisi uygulanabilir?', ['SEGBİS ile dinlenebilir veya SEGBİS üzerinden duruşmalara katılabilir'],
  ['Dinlenmeden karar verilir','Yalnızca yazılı beyanı alınır','Zorla getirme kararıyla getirilmesi zorunludur','Yalnızca duruşma ertelenir'],
  'mazereti kabul edilen kişi SEGBİS ile dinlenebileceği gibi SEGBİS üzerinden duruşmalara da katılabilir.')
C('orta','14','Teknik altyapının hazır olması durumunda ceza infaz kurumunda bulunan kişi SEGBİS ile dinlenebileceği gibi, SEGBİS üzerinden duruşmalara da katılabilir',
  'ceza infaz kurumunda bulunan kişinin SEGBİS ile dinlenebilmesi için hangi koşul aranır?', ['Teknik altyapının hazır olması'],
  ['Kişinin yazılı rızası','Cumhuriyet savcısının huzurda bulunması','Hükümlünün iyi hâlli olması','Barodan avukat görevlendirilmesi'],
  'teknik altyapının hazır olması durumunda ceza infaz kurumunda bulunan kişi SEGBİS ile dinlenebilir veya SEGBİS üzerinden duruşmalara katılabilir.')
C('zor','14','İlgili ceza infaz kurumu görevlisi, ikinci fıkrada belirtilen talimatlar doğrultusunda, dinlenecek kişiyi, dinleme odasında hazır eder',
  'ceza infaz kurumunda bulunan kişiyi dinleme odasında kim hazır eder?', ['İlgili ceza infaz kurumu görevlisi'],
  ['İlgili kolluk görevlisi','Talep eden makamın yazı işleri müdürü','Cumhuriyet savcısı','Dinlenecek kişinin müdafii'],
  'ceza infaz kurumunda bulunan kişiyi dinleme odasında ilgili ceza infaz kurumu görevlisi hazır eder.')
C('zor','17','En geç yirmi dört saat içinde bu işlemler yapılamıyorsa, aynı süre içinde en yakın sulh ceza hâkimi önüne çıkarılır',
  'yakalama emri üzerine yakalanan kişi için SEGBİS işlemleri en geç kaç saat içinde yapılamıyorsa en yakın sulh ceza hâkimi önüne çıkarılır?', ['Yirmi dört saat'],
  ['Kırk sekiz saat','On iki saat','Yetmiş iki saat','Altı saat'],
  'bu işlemler en geç yirmi dört saat içinde yapılamıyorsa kişi aynı süre içinde en yakın sulh ceza hâkimi önüne çıkarılır.')
C('orta','18','Dinleme sırasında dinlenecek kişinin bulunduğu yerde Cumhuriyet savcısı veya hâkimin hazır bulunması, talep eden makamın isteğine bağlıdır',
  'dinleme sırasında dinlenecek kişinin bulunduğu yerde Cumhuriyet savcısı veya hâkimin hazır bulunması neye bağlıdır?', ['Talep eden makamın isteğine'],
  ['Dinlenecek kişinin talebine','Kolluk amirinin kararına','Müdafiin isteğine','Her durumda zorunludur'],
  'dinleme sırasında dinlenecek kişinin bulunduğu yerde Cumhuriyet savcısı veya hâkimin hazır bulunması talep eden makamın isteğine bağlıdır.')
C('kolay','21','SEGBİS, Yargıtay, Bölge Adliye Mahkemeleri dâhil kanun yolu makamlarınca ve Ceza Muhakemesi Kanununun uygulandığı durumlarda da kullanılabilir',
  'SEGBİS aşağıdaki makamlardan hangisince de kullanılabilir?', ['Yargıtay ve bölge adliye mahkemeleri dâhil kanun yolu makamlarınca'],
  ['Yalnızca sulh ceza hâkimlikleri','Yalnızca Cumhuriyet başsavcılıkları','Yalnızca ağır ceza mahkemeleri','Yalnızca ceza infaz kurumları'],
  'SEGBİS, Yargıtay ve bölge adliye mahkemeleri dâhil kanun yolu makamlarınca ve Ceza Muhakemesi Kanununun uygulandığı durumlarda da kullanılabilir.')
C('orta','22','Kanun yollarına müracaat halinde ses ve görüntü kayıtları itiraz, istinaf veya temyiz merciine gönderilir',
  'kanun yollarına başvurulması hâlinde ses ve görüntü kayıtları nereye gönderilir?', ['İtiraz, istinaf veya temyiz merciine'],
  ['Adalet Bakanlığına','Hâkimler ve Savcılar Kuruluna','Cumhuriyet başsavcılığı arşivine','Ceza infaz kurumuna'],
  'kanun yollarına başvurulması hâlinde ses ve görüntü kayıtları itiraz, istinaf veya temyiz merciine gönderilir.')

H('kolay','1','Bu Yönetmeliğin amacı, hukuk yargılamalarında aynı anda ses ve görüntü nakledilmesi yoluyla bulundukları yerden, tarafın veya vekilinin duruşmaya katılmalarına ve usul işlemleri yapabilmelerine',
  'Yönetmeliğin amacı aşağıdakilerden hangisini kapsar?', ['Hukuk yargılamalarında ses ve görüntü nakledilmesi yoluyla tarafın veya vekilinin bulundukları yerden duruşmaya katılmalarını ve usul işlemleri yapabilmelerini'],
  ['Ceza yargılamalarında tutuklu sanıkların duruşmaya getirilmesini','İdari yargıda tebligat işlemlerini','Noterlerde işlem yapılmasını','İcra dairelerinde satış işlemlerini'],
  'Yönetmeliğin amacı hukuk yargılamalarında aynı anda ses ve görüntü nakledilmesi yoluyla tarafın veya vekilinin duruşmaya katılmalarına ve usul işlemleri yapabilmelerine ilişkin usul ve esasları düzenlemektir.')
H('orta','3','e-Duruşma Sistemi: Aynı anda ses ve görüntü nakledilmesi yoluyla duruşma işlemlerini yürütmek amacıyla Bakanlık tarafından Ulusal Yargı Ağı Bilişim Sistemine entegre olarak kurulan ve güvenliği sağlanan sistemi',
  'e-Duruşma Sistemini kim kurar?', ['Adalet Bakanlığı'],
  ['Hâkimler ve Savcılar Kurulu','Türkiye Barolar Birliği','Yargıtay','Cumhuriyet başsavcılığı'],
  'e-Duruşma Sistemi, Bakanlık tarafından UYAP’a entegre olarak kurulan ve güvenliği sağlanan sistemdir.')
H('orta','7','Taraflardan birinin talebi üzerine; mahkeme, talep eden tarafın veya vekilinin, bu Yönetmelikte belirlenen yerden duruşmaya e-Duruşma Sistemi yoluyla katılmalarına ve usul işlemleri yapabilmelerine karar verebilir',
  'taraf veya vekilinin e-Duruşma Sistemi yoluyla duruşmaya katılmasına kim karar verir?', ['Taraflardan birinin talebi üzerine mahkeme'],
  ['Adalet komisyonu başkanı','Yazı işleri müdürü','Baro başkanı','Adalet Bakanlığı'],
  'taraflardan birinin talebi üzerine mahkeme, talep eden tarafın veya vekilinin e-Duruşma Sistemi yoluyla duruşmaya katılmasına karar verebilir.')
H('zor','8','e-Duruşma, UYAP mobil uygulamaları, avukat veya vatandaş portalı üzerinden duruşma gününden en az iki iş günü önce mahkemesinden talep edilir',
  'e-Duruşma talebi duruşma gününden en az kaç iş günü önce yapılır?', ['İki iş günü'],
  ['Bir iş günü','Üç iş günü','Beş iş günü','On gün'],
  'e-Duruşma, UYAP mobil uygulamaları, avukat veya vatandaş portalı üzerinden duruşma gününden en az iki iş günü önce mahkemesinden talep edilir.')
H('zor','9','e-Duruşma talebi hakkında hâkim, duruşma gününden en az bir iş günü önce kabul veya ret hususunda karar verir. Bu karar kesindir',
  'e-Duruşma talebi hakkında hâkim duruşma gününden en az ne kadar önce karar verir ve bu karar nasıldır?', ['En az bir iş günü önce; karar kesindir'],
  ['En az iki iş günü önce; karara itiraz edilebilir','En az üç gün önce; karar temyiz edilebilir','Duruşma günü; karar kesindir','En az bir hafta önce; karar istinaf edilebilir'],
  'hâkim duruşma gününden en az bir iş günü önce kabul veya ret kararı verir ve bu karar kesindir.')
H('orta','9','Hastalığı, yaşlılığı veya engelliliği sebebiyle mahkemeye bizzat gelmesi durumunda zorluk yaşaması muhtemel olan taraf, tanık, bilirkişi, uzman ve diğer ilgililerin talepleri hâlinde öncelikle e-Duruşma Sistemi yoluyla dinlenilmelerine karar verilir',
  'hastalığı, yaşlılığı veya engelliliği sebebiyle mahkemeye gelmekte zorluk yaşaması muhtemel kişilerin talebi hâlinde ne yapılır?', ['Öncelikle e-Duruşma Sistemi yoluyla dinlenilmelerine karar verilir'],
  ['Duruşma ertelenir','Dinlenmeden karar verilir','Yalnızca yazılı beyanları alınır','Talep reddedilir'],
  'bu kişilerin talepleri hâlinde öncelikle e-Duruşma Sistemi yoluyla dinlenilmelerine karar verilir.')
H('orta','10','İsticvap olunacak veya yemin edecek taraf, mahkemenin bulunduğu il dışında oturuyor ve mahkemeye bizzat gelemiyor ise öncelikle e-Duruşma Sistemi yoluyla isticvap olunur veya yemin ettirilir',
  'isticvap olunacak veya yemin edecek taraf mahkemenin bulunduğu il dışında oturuyor ve bizzat gelemiyorsa ne yapılır?', ['Öncelikle e-Duruşma Sistemi yoluyla isticvap olunur veya yemin ettirilir'],
  ['Mahkeme dışında oturduğu için isticvap edilmez','İstinabe yoluyla mutlaka dinlenir','Yemin teklifi düşer','Yazılı beyanı alınır'],
  'bu hâlde taraf öncelikle e-Duruşma Sistemi yoluyla isticvap olunur veya yemin ettirilir.')
H('zor','11','e-Duruşma talep eden taraf vekili, avukatlık bürosundan, baro tarafından bu amaç için belirlenen bölümden, adliyede bu amaca tahsis edilen yerden',
  'e-Duruşma talep eden taraf vekili aşağıdaki yerlerden hangisinden duruşmaya katılabilir?', ['Avukatlık bürosundan'],
  ['Kendi evinden her koşulda','Herhangi bir kafeden','Bir noterlikten','Cumhuriyet başsavcılığından'],
  'taraf vekili avukatlık bürosundan, baro tarafından belirlenen bölümden, adliyede tahsis edilen yerden veya yönetmelikteki şartları taşıyan başka uygun bir yerden duruşmaya katılabilir.')
H('orta','12','e-Duruşmaya katılan taraf vekilinin kimlik tespiti; güvenli elektronik imza veya mobil imza ile UYAP kayıtları ve benzeri yöntemler kullanılarak mahkemece yapılır',
  'e-Duruşmaya katılan taraf vekilinin kimlik tespiti nasıl yapılır?', ['Güvenli elektronik imza veya mobil imza ile UYAP kayıtları ve benzeri yöntemler kullanılarak mahkemece'],
  ['Yalnızca fotokopi nüfus cüzdanıyla','Baro levhası kontrol edilerek mübaşirce','Telefonla doğrulama yapılarak','Kimlik tespiti yapılmaz'],
  'vekilin kimlik tespiti güvenli elektronik imza veya mobil imza ile UYAP kayıtları ve benzeri yöntemlerle mahkemece yapılır.')
H('kolay','13','e-Duruşma, mahkeme huzurunda yapılan duruşma ile aynı hukuki sonuçları doğurur',
  'e-Duruşma hangi hukuki sonuçları doğurur?', ['Mahkeme huzurunda yapılan duruşma ile aynı hukuki sonuçları'],
  ['Yalnızca delil başlangıcı niteliğinde sonuçlar','Yalnızca bilgi verici sonuçlar','Duruşma yerine geçmez','Hukuki sonuç doğurmaz'],
  'e-Duruşma, mahkeme huzurunda yapılan duruşma ile aynı hukuki sonuçları doğurur.')
H('zor','13','Birden fazla vekil ile takip edilen dosyalarda e-Duruşmaya, ancak talepte bulunan ve talebi kabul edilen vekiller katılabilir',
  'birden fazla vekille takip edilen dosyalarda e-Duruşmaya kimler katılabilir?', ['Yalnızca talepte bulunan ve talebi kabul edilen vekiller'],
  ['Dosyadaki tüm vekiller','Yalnızca en kıdemli vekil','Yalnızca asıl vekil','Hiçbir vekil katılamaz'],
  'e-Duruşmaya ancak talepte bulunan ve talebi kabul edilen vekiller katılabilir.')
H('zor','14','e-Duruşma sırasında fotoğraf çekilemez ve hiçbir şekilde ses ve görüntü kaydı yapılamaz',
  'e-Duruşma sırasında aşağıdakilerden hangisi yapılamaz?', ['Fotoğraf çekilmesi ve ses ve görüntü kaydı yapılması'],
  ['Tanığın dinlenmesi','Usul işlemlerinin yapılması','Duruşma tutanağının yazdırılması','Bilgi, belge ve delillerin UYAP üzerinden iletilmesi'],
  'e-Duruşma sırasında fotoğraf çekilemez ve hiçbir şekilde ses ve görüntü kaydı yapılamaz; yargılamanın zorunlu kıldığı hâllerde mahkemece kayıt yapılabilir.')
H('zor','15','Merkezi Kayıt Sisteminde iki hafta süre ile muhafaza edilir. Süre sonunda Merkezi Kayıt Sistemindeki bu veriler geri döndürülemeyecek şekilde silinir',
  'e-Duruşma kayıtları Merkezi Kayıt Sisteminde ne kadar süre muhafaza edilir?', ['İki hafta'],
  ['Bir ay','Üç ay','Bir yıl','Dava sonuçlanıncaya kadar'],
  'e-Duruşma kayıtları Merkezi Kayıt Sisteminde iki hafta süre ile muhafaza edilir ve süre sonunda geri döndürülemeyecek şekilde silinir.')
H('orta','15','Mahkeme, yargılamanın zorunlu kıldığı hâllerde, gerekçesini belirterek e-Duruşmanın kayıt altına alınmasına karar verebilir',
  'e-Duruşmanın kayıt altına alınmasına hangi hâlde karar verilebilir?', ['Yargılamanın zorunlu kıldığı hâllerde, gerekçesi belirtilerek mahkemece'],
  ['Her duruşmada kendiliğinden','Yalnızca tarafların ortak talebinde','Yalnızca vekilin talebinde','Hiçbir hâlde'],
  'mahkeme, yargılamanın zorunlu kıldığı hâllerde gerekçesini belirterek e-Duruşmanın kayıt altına alınmasına karar verebilir.')
H('orta','17','Mahkemece belirlenen gün ve saatte, e-Duruşmaya katılacağı yer ve e-Duruşma Sisteminde hazır bulunmak',
  'e-Duruşmaya katılanın yükümlülüklerinden biri aşağıdakilerden hangisidir?', ['Mahkemece belirlenen gün ve saatte, e-Duruşmaya katılacağı yer ve e-Duruşma Sisteminde hazır bulunmak'],
  ['Duruşmanın ses kaydını tutmak','Sistemin bakımını yapmak','Teknik kriterleri belirlemek','Duruşma tutanağını imzalamak zorunda olmamak'],
  'katılan Bakanlıkça belirlenen teknik kriterleri sağlamak, bulunduğu yerin uygun ve güvenli olmasını sağlamak ve belirlenen gün ve saatte hazır bulunmakla yükümlüdür.')

if HATALAR:
    for h in HATALAR: print('HATA', h)
else:
    print(len(L), 'soru, toplam', kaydet(L))
