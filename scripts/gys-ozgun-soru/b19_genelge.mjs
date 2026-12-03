// BİGM Genelgeleri (123, 124/1, 125, 145, 150) soruları. Kaynak: src/content/belgeler/genelge/*.md
// Çalıştırma: node scripts/gys-ozgun-soru/b19_genelge.mjs  (src/data/gys-sorular-genelge-bigm.json dosyasını yeniden yazar)
import fs from 'node:fs';
const OUT = new URL('../../src/data/gys-sorular-genelge-bigm.json', import.meta.url);
const URL_ = 'https://657.com.tr/adalet-bakanligi-genelgeleri/';
const G = { 123: "Adalet Bakanlığı 123 No'lu Bilgisayar ve Yan Donanımları Kullanma Talimatı Genelgesi’ne göre, ",
  '124/1': "Adalet Bakanlığı 124/1 No'lu UYAP Uygulamaları Genelgesi’ne göre, ",
  125: "Adalet Bakanlığı 125 No'lu Teknik Birimlerin Görev, Yetki ve Sorumlulukları Genelgesi’ne göre, ",
  145: "Adalet Bakanlığı 145 No'lu İnternet Sitelerinin Oluşturulması Genelgesi’ne göre, ",
  150: "Adalet Bakanlığı 150 No'lu SEGBİS Genelgesi’ne göre, " };
const L = [];
const sayac = {};
const S = (no, seviye, soru, dogru, yanlis, acik) => {
  const k = String(no).replace('/', '-'); sayac[k] = (sayac[k] || 0) + 1;
  L.push({ id: `gen-bigm-${k}-${String(sayac[k]).padStart(3, '0')}`, kanun: 'genelge', bolum: 'bigm:genelgeler', seviye, tur: 'genelge',
    soru: G[no] + soru, dogru: [dogru], yanlis, kaynak: `Adalet Bakanlığı ${no} No'lu Genelge`, mevzuatUrl: URL_,
    aciklama: `${no} No'lu Genelge uyarınca ${acik}`, surum: '2025-08-20', maddeler: [{ kanun: 'genelge', madde: String(no) }] });
};

// 123
S(123,'orta','hâkim ve Cumhuriyet savcılarına şahsi demirbaş olarak verilen dizüstü bilgisayarlar için batarya ömrünün korunması amacıyla ne yapılmalıdır?',
  'Haftada en az bir defa tam olarak şarj edilmeli ve batarya tam boşalıncaya kadar bataryadan çalışılmalıdır',
  ['Her gün sürekli şarja takılı bırakılmalıdır','Ayda bir defa şarj edilmelidir','Adaptör fişi kullanılmadığı durumlarda şebeke elektriğine bağlı bırakılmalıdır','Yalnızca duruşma günlerinde şarj edilmelidir'],
  'dizüstü bilgisayarlar haftada en az bir defa tam olarak şarj edilir, batarya tam boşalıncaya kadar bataryadan çalışılır ve şarj bittikten sonra adaptör şebeke prizinden çekilir.');
S(123,'orta','hâkim ve Cumhuriyet savcılarının makam odalarına ve duruşma salonlarındaki heyet kürsülerine hangi bilgisayar türü konulur?',
  'Masaüstü bilgisayar veya monitör konulmaz; dizüstü bilgisayarlar kullanılır',
  ['Masaüstü bilgisayar ve ayrı monitör konulur','Yalnızca tablet bilgisayar konulur','Bilgisayar konulmaz, yalnızca yazıcı konulur','Hem masaüstü hem dizüstü bilgisayar zorunlu olarak konulur'],
  'hâkim ve Cumhuriyet savcısı makam odalarına ve duruşma salonlarındaki heyet kürsülerine masaüstü bilgisayar veya monitör konulmaz; dizüstü bilgisayarlar kullanılır.');
S(123,'orta','Adalet etki alanına (domain) ve UYAP portalına giriş şifresi konusunda aşağıdakilerden hangisi doğrudur?',
  'Şifre hiçbir şekilde başkalarına verilmez ve paylaşılmaz; kötü niyetli üçüncü kişilerin eline geçmesinden doğan hukuki ve cezai sorumluluk kullanıcıya aittir',
  ['Şifre yazı işleri müdürüyle paylaşılabilir','Şifre amir istediğinde herkesle paylaşılabilir','Şifrenin üçüncü kişilerin eline geçmesinden Bakanlık sorumludur','Şifre yalnızca teknik personelle paylaşılabilir'],
  'şifre hiçbir şekilde başkalarına verilmez, paylaşılmaz; üçüncü kişilerin eline geçmesi durumunda ortaya çıkacak her türlü hukuki ve cezai sorumluluk kullanıcıya aittir.');
S(123,'zor','açık olan bilgisayar belli bir süre kullanılmazsa örnek olarak hangi süreler sonunda ekran koruyucu ve monitörün kapanma özellikleri devreye girmelidir?',
  'Ekran koruyucu 10 dakika, monitörün kapanması 20 dakika sonra',
  ['Ekran koruyucu 5 dakika, monitörün kapanması 10 dakika sonra','Ekran koruyucu 20 dakika, monitörün kapanması 30 dakika sonra','Ekran koruyucu 15 dakika, monitörün kapanması 45 dakika sonra','Ekran koruyucu 30 dakika, monitörün kapanması 60 dakika sonra'],
  'açık olan bilgisayarın belli bir süre (örneğin 10 dakika) kullanılmaması halinde ekran koruyucu, daha uzun süre (örneğin 20 dakika) kullanılmaması halinde monitörün kapanması özelliği devreye girer.');
S(123,'orta','masaüstü bilgisayar ve monitörlerin temizliği kim tarafından ne sıklıkta yapılır?',
  'Kullanan personel tarafından en az haftada bir defa, iz bırakmayacak nemli bezle ve elektrik fişi prizden çekilerek',
  ['Teknik personel tarafından ayda bir defa','Kullanan personel tarafından yılda iki defa','Temizlik görevlisi tarafından her gün','Yüklenici firma tarafından üç ayda bir'],
  'masaüstü bilgisayar ve monitörler kullanan personel tarafından en az haftada bir defa iz bırakmayacak nemli bezle temizlenir; temizlik öncesinde elektrik fişi prizden çekilir.');
S(123,'orta','demirbaş olarak teslim edilen dizüstü bilgisayarlar emeklilik, istifa ve kurum değiştirme hâllerinde nasıl iade edilir?',
  'İdari ve Mali İşler Dairesi Başkanlığına teslim edilmek üzere tutanakla Cumhuriyet başsavcılığı veya bölge idare mahkemesi başkanlıklarına eksiksiz ve çalışır durumda iade edilir',
  ['Doğrudan bir sonraki kullanıcıya devredilir','Kullanıcının kendisinde kalır','Yalnızca teknik personele sözlü bildirimle iade edilir','Bilgi İşlem Dairesi Başkanlığına posta ile gönderilir'],
  'dizüstü bilgisayarlar emeklilik, istifa, kurum değiştirme gibi durumlarda İdari ve Mali İşler Dairesi Başkanlığına teslim edilmek üzere tutanakla Cumhuriyet başsavcılığı veya bölge idare mahkemesi başkanlıklarına eksiksiz ve çalışır durumda iade edilir.');
S(123,'kolay','bilgisayarlarda bilgisayar oyunları gibi hizmetle ilgisi olmayan programlar bakımından ne yapılır?',
  'Kurulması veya kopyalanması engellenir, yüklenmiş olanlar silinir',
  ['Mesai dışında kullanılmasına izin verilir','Yalnızca öğle arasında kullanılabilir','Teknik personelin onayıyla kurulabilir','Lisanslı olmak şartıyla serbestçe kurulabilir'],
  'sistem performansını düşüren ve hizmetle ilgisi olmayan program veya dosyaların bilgisayarlara kurulması veya kopyalanması engellenir, yüklenmiş olanlar silinir.');

// 124/1
S('124/1','orta','UYAP kapsamındaki bilgiler ile fiziki ortamdaki bilgiler arasında çelişki olması hâlinde hangi kayıtlara itibar edilir?',
  'UYAP kayıtlarına', ['Fiziki ortamdaki kayıtlara','Daha eski tarihli kayıtlara','Mahkeme başkanının belirlediği kayda','Teknik personelin tuttuğu kayda'],
  'UYAP kapsamındaki bilgiler ile fiziki ortamdaki bilgiler arasında çelişki olması hâlinde UYAP kayıtlarına itibar edilir.');
S('124/1','orta','elektronik ortamdan fiziki örnek çıkartılması gereken hâllerde belgenin çıktısı üzerine hangi kaşe vurulur?',
  '"Elektronik imzalı aslı ile aynıdır" kaşesi', ['"Aslı gibidir" kaşesi','"Gereği yapılmıştır" kaşesi','"Fotokopisi aynıdır" kaşesi','"Onaylıdır" kaşesi'],
  'belgenin çıktısı üzerine "Elektronik imzalı aslı ile aynıdır" kaşesi vurulduktan sonra ilgisine göre hâkim, savcı veya görevlendirdiği yazı işleri müdürü tarafından imzalanarak mühürlenir.');
S('124/1','orta','UYAP üzerinden sağlanan nüfus, adres, tapu, sabıka kaydı ve yurt dışı adres bilgisi gibi bilgi ve belgelerin temini için ne yapılır?',
  'Ayrıca fiziki yazışma yapılmaz', ['Mutlaka ayrıca fiziki yazışma yapılır','Noter onaylı örneği istenir','Yalnızca posta yoluyla istenir','Cumhuriyet başsavcılığından izin alınır'],
  'UYAP üzerinden sağlanan nüfus, adres, tapu, sabıka kaydı, yurt dışı adres bilgisi gibi bilgi ve belgelerin temini için ayrıca fiziki yazışma yapılmaz.');
S('124/1','kolay','UYAP ortamında düzenlenen her türlü belge ve karar nasıl imzalanır?',
  'Güvenli elektronik imza kullanılarak', ['Yalnızca elle atılan imzayla','Mobil imza veya parola ile','Paraf ile','Mühür basılarak'],
  'UYAP ortamında düzenlenen her türlü belge ve karar güvenli elektronik imza kullanılmak suretiyle imzalanır.');
S('124/1','zor','görevi veya görev yeri değişen, emekli olan veya mesleği ile ilişiği kesilen kullanıcılar bakımından hangi yükümlülük vardır?',
  'Biriminden ayrılmadan önce iş listelerindeki işlerini bitirmeleri', ['İş listelerindeki işleri yeni göreve başladıktan sonra tamamlamaları','İş listelerini yazı işleri müdürüne devretmeleri','İş listelerindeki işleri silmeleri','Yalnızca şifrelerini teslim etmeleri'],
  'görevi veya görev yeri değişen, emekli olan veya diğer sebeplerle meslekle ilişiği kesilen kullanıcılar biriminden ayrılmadan önce iş listelerindeki işlerini bitirmelidir.');
S('124/1','orta','her türlü bilirkişilik işlemleri hangi sistem üzerinden yapılır?',
  'UYAP Bilirkişi Bilgi Sistemi', ['Elektronik tebligat sistemi','Merkezi Kayıt Sistemi','e-Devlet Kapısı','SEGBİS'],
  'her türlü bilirkişilik işlemleri UYAP Bilirkişi Bilgi Sistemi üzerinden yapılır.');
S('124/1','orta','UYAP uygulamalarının etkin kullanımını sağlamak üzere görevlendirilen kişilere ne ad verilir?',
  'UYAP Birim Sorumlusu', ['UYAP Denetmeni','Bilgi İşlem Müdürü','UYAP Başkanı','Sistem Yöneticisi'],
  'UYAP uygulamalarının etkin ve verimli kullanımını sağlamak, teknik işlemleri takip etmek ve işbirliği ile koordinasyonu sağlamak üzere "UYAP Birim Sorumlusu" görevlendirilir.');
S('124/1','zor','UYAP’ın geliştirilmesi için öneri ve değişiklik talepleri hangi yolla nereye bildirilir?',
  'UYAP birim sorumluları vasıtasıyla Adalet Bakanlığı Bilgi İşlem Dairesi Başkanlığına', ['Doğrudan Hâkimler ve Savcılar Kuruluna','Baro başkanlıkları aracılığıyla Bakanlık Müsteşarlığına','Yazı işleri müdürlükleri aracılığıyla Yargıtaya','Cumhuriyet başsavcılıkları aracılığıyla İçişleri Bakanlığına'],
  'öneri ve değişiklik talepleri UYAP birim sorumluları vasıtasıyla Adalet Bakanlığı Bilgi İşlem Dairesi Başkanlığına bildirilir.');

// 125
S(125,'orta','teknik birimler kullanıcılara yönelik hangi hizmeti verir?',
  'Görev alanındaki tüm kullanıcılara teknik destek ve eğitim verir', ['Yalnızca hâkim ve savcılara destek verir','Yalnızca bilgisayar satın alır','Yalnızca arşiv hizmeti yürütür','Yalnızca ihale işlemlerini yürütür'],
  'teknik birimler görev alanında bulunan tüm kullanıcılara teknik destek ve eğitim verir ve teknik birimine her an ulaşılabilmesi için gerekli tedbirleri alır.');
S(125,'zor','teknik birimlerin faaliyet raporunu hazırlama sıklığı ve sunacağı makamlar aşağıdakilerden hangisidir?',
  'Ayda bir defa; UYAP birim sorumlularına veya birim amirlerine sunulur, bir örneği elektronik ortamda Bilgi İşlem Dairesi Başkanlığına gönderilir',
  ['Üç ayda bir; yalnızca Müsteşarlığa sunulur','Yılda bir; yalnızca baroya sunulur','Haftada bir; yalnızca Cumhuriyet başsavcısına sunulur','Altı ayda bir; Hâkimler ve Savcılar Kuruluna sunulur'],
  'teknik birimler ayda bir defa faaliyet raporu hazırlar, UYAP birim sorumlularına veya birim amirlerine sunar ve bir örneğini elektronik ortamda Bilgi İşlem Dairesi Başkanlığına gönderir.');
S(125,'zor','teknik birimlerin envanter kayıtlarını Bilgi İşlem Dairesi Başkanlığına ne zaman göndermesi gerekir?',
  'Temmuz ve Aralık aylarında veya değişiklik olduğunda', ['Her ayın ilk iş günü','Yalnızca Ocak ayında','Her hafta','Yalnızca yıl sonunda'],
  'envanter kayıtları elektronik ortamda Temmuz ve Aralık aylarında veya değişiklik olduğunda Bilgi İşlem Dairesi Başkanlığına kurumsal mail adresinden gönderilir.');
S(125,'orta','yüklenici firmalarca yapılması gereken periyodik bakımlar bakımından aşağıdakilerden hangisi doğrudur?',
  'Yılda en az bir defa yaptırılır', ['Her ay yaptırılır','Üç yılda bir yaptırılır','Yalnızca arıza olunca yaptırılır','Haftada bir yaptırılır'],
  'teknik birimler yüklenici firmalarca yılda en az bir defa yapılması gereken periyodik bakımları yaptırır.');
S(125,'zor','kabinet fanlarının çalışması için gerekli kontrol ve temizlik hangi sıklıkta yapılır?',
  'Haftada bir defa', ['Her gün','Ayda bir defa','Üç ayda bir defa','Yılda bir defa'],
  'kabinet fanlarının istenilen şekilde çalışması için gerekli kontroller ve temizlik haftada bir defa yapılır.');
S(125,'orta','bilgisayar yerel yönetici (administrator) şifreleri konusunda teknik birimlerin yükümlülüğü nedir?',
  'Yetkisiz kişilere vermemek ve bu hususta gereken dikkat ve özeni göstermek', ['Şifreleri tüm kullanıcılarla paylaşmak','Şifreleri kullanıcılar adına belirlemek','Şifreleri yılda bir değiştirmemek','Şifreleri iş listesine eklemek'],
  'teknik birimler bilgisayar yerel yönetici (administrator) şifrelerini yetkisiz kişilere vermez ve bu hususta gereken dikkat ve özeni gösterir.');

// 145
S(145,'orta','internet sitesi hazırlanırken alan adı ve internet alanı tahsisi için nereye müracaat edilir?',
  'Bilgi İşlem Dairesi Başkanlığına', ['Cumhuriyet başsavcılığına','Hâkimler ve Savcılar Kuruluna','Bilgi Teknolojileri ve İletişim Kurumuna','Özel alan adı sağlayıcı kuruluşlara'],
  'alan tahsisi işlemleri için mutlaka Bilgi İşlem Dairesi Başkanlığına müracaat edilir; özel kuruluşlardan alınan adresler kapattırılır.');
S(145,'zor','alan tahsisi yapılarak Adalet Bakanlığı internet sitesi bünyesinde yer alan birimler hangi site adını kullanır?',
  'www.<birimadı>.adalet.gov.tr', ['www.<birimadı>.gov.tr','www.adalet.<birimadı>.com','www.<birimadı>.uyap.gov.tr','www.<birimadı>.org.tr'],
  'alan tahsisi yapılarak Adalet Bakanlığı internet sitesi bünyesinde yer alan birimler site adı olarak "www.<birimadı>.adalet.gov.tr" adını kullanır.');
S(145,'orta','internet sitelerinde reklam ve reklam içerikli bağlantılar bakımından aşağıdakilerden hangisi doğrudur?',
  'Amaç bilgiye kolay ve hızlı erişim olduğundan reklam alınmaz ve reklam içerikli bağlantılar kullanılmaz', ['Gelir getirmek için reklam alınabilir','Yalnızca kamu kurumlarının reklamı alınabilir','Reklam yalnızca ana sayfada yer alabilir','Reklam alınabilir ancak ücretsiz olmalıdır'],
  'internet sitelerinde amaç bilgiye kolay ve hızlı erişim olduğundan reklam alınmaz ve reklam içerikli bağlantılar kullanılmaz.');
S(145,'zor','internet sayfalarında yayımlanan resimler ve sayfa yüklenme süresi için genelgedeki sınırlar aşağıdakilerden hangisidir?',
  '100 KB’ı geçen resimler parçalanarak yayımlanır; sayfanın yüklenme süresi yirmi saniyeyi aşmamalıdır', ['50 KB’ı geçen resimler yayımlanmaz; yüklenme süresi on saniyeyi aşmamalıdır','500 KB’a kadar resim sınırsız yayımlanır; yüklenme süresi bir dakikaya kadar olabilir','1 MB’ı geçen resimler yayımlanmaz; yüklenme süresi beş saniyeyi aşmamalıdır','Resim boyutu için sınır yoktur; yüklenme süresi otuz saniyeyi aşmamalıdır'],
  '100 KB’ı geçen resimler parçalanarak yayımlanır ve hazırlanan sayfanın yüklenme süresinin yirmi saniyeyi aşmaması sağlanır.');
S(145,'zor','internet sorumlusu olarak belirlenen birim kullanıcılarının herhangi bir nedenle değişmesi hâlinde ne yapılır?',
  'Birim amiri tarafından aynı gün içinde Bilgi İşlem Dairesi Başkanlığına e-posta ve UYAP sistemi ile bildirilir', ['Bir hafta içinde yazılı olarak bildirilir','Ay sonunda toplu olarak bildirilir','Bildirim yapılmaz','Üç gün içinde yalnızca telefonla bildirilir'],
  'internet sorumlusu kullanıcıların değişmesi hâlinde bu değişiklik birim amiri tarafından aynı gün içinde Bilgi İşlem Dairesi Başkanlığına e-posta ve UYAP sistemi ile bildirilir.');
S(145,'orta','internet sitelerinde sohbet odaları ve forumlar konusunda aşağıdakilerden hangisi doğrudur?',
  'Sohbet odalarına, forumlara ve hazır scriptlere yer verilmez', ['Moderatör bulunmak şartıyla yer verilebilir','Yalnızca personel için açılabilir','Yalnızca duyuru bölümünde yer alabilir','Bilgi İşlem Dairesi onayı olmadan yer verilebilir'],
  'internet sitelerinde sohbet odalarına, forumlara ve hazır scriptlere yer verilmez.');
S(145,'orta','bağlı birimlerin (mülhakat adliyeler gibi) internet alanı tahsisi için nasıl hareket edilir?',
  'Bağımsız başvurmaz; bağlı oldukları ağır ceza merkezi, bölge idare mahkemesi veya grup başkanlığı adına hazırlanan sayfada alt birim olarak yer alır', ['Her biri bağımsız olarak başvurur','Yalnızca baro aracılığıyla başvurur','Özel kuruluşlardan alan adı alır','Hiçbir internet sayfasında yer almaz'],
  'mülhakat adliyeleri ve bağlı birimler bağımsız başvurmaz; bağlı oldukları ağır ceza merkezleri, bölge idare mahkemeleri veya grup başkanlıkları adına hazırlanan internet sayfasında alt birim olarak yer alır.');

// 150
S(150,'kolay','SEGBİS kullanımı Ceza Muhakemesi Kanunu’nun 52/3 (ilk cümle) ve 219/1 maddelerinde nasıl düzenlenmiştir?',
  'İhtiyaridir', ['Zorunludur','Yasaktır','Yalnızca ağır ceza mahkemelerinde zorunludur','Yalnızca sanık talep ederse yapılır'],
  'SEGBİS kullanımı CMK 52/3 (ilk cümle) ve 219/1 maddelerinde ihtiyaridir; 52/3 (a) ve (b) bentleri, 58/3, 147/1 (h), 180/5 ve 196/4 maddelerinde ise zorunludur.');
S(150,'orta','SEGBİS kullanılarak ifade alınması istinabe olarak değerlendirilir mi?',
  'İstinabe sayılmaz; bu nedenle CMK 196/2’deki istinabe yasağı getirilen hâllerde de SEGBİS ile ifade alınabilir', ['İstinabe sayılır; bu nedenle yasak hâllerde ifade alınamaz','Yalnızca tanıklar bakımından istinabe sayılır','Yalnızca bilirkişiler bakımından istinabe sayılır','İstinabe sayılır ve ayrıca mahkeme kararı gerekir'],
  'SEGBİS kullanılarak ifade alınması istinabe sayılamayacağından CMK 196/2’deki istinabe yasağı getirilen hâllerde de SEGBİS ile ifade alınabilir.');
S(150,'zor','dinleme sırasında ceza infaz kurumunda bulunan kişilerin dinlenilmesinde kimin hazır bulunması gerekir?',
  'Ceza infaz kurumu görevlisinin', ['Kolluk görevlisinin','Yazı işleri müdürünün','Baro temsilcisinin','Cumhuriyet başsavcısının'],
  'ceza infaz kurumunda bulunan kişilerin dinlenilmesinde ceza infaz kurumu görevlisi hazır bulunur; mazeretli ve tedavi kurumundaki kişilerde kolluk görevlisi, yargı çevresi dışındakilerde görevlendirilecek personel hazır bulunur.');
S(150,'zor','dinleme sırasında yargı çevresi dışında bulunan kişilerin dinlenilmesinde kimin hazır bulunması gerekir?',
  'Yazı işleri müdürü veya hâkim ve Cumhuriyet savcısı tarafından görevlendirilecek personelin', ['Kolluk görevlisinin','Ceza infaz kurumu görevlisinin','Baro avukatının','Mübaşirin yalnızca'],
  'yargı çevresi dışında bulunan kişilerin dinlenilmesinde yazı işleri müdürü veya hâkim ve Cumhuriyet savcısı tarafından görevlendirilecek personel hazır bulunur.');
S(150,'orta','fiziki olarak düzenlenen dinleme tutanağı nasıl gönderilir?',
  'Taranıp elektronik imza ile imzalanarak UYAP’a katılır, elektronik imzalı üst yazıya eklenir ve "ekteki tutanak aslı ile aynıdır" ibaresiyle UYAP üzerinden gönderilir; asıllar mahallinde saklanır', ['Yalnızca posta ile asıl gönderilir','Yalnızca faksla gönderilir','Tutanak göndermeden sözlü bildirim yapılır','Aslı Bakanlığa gönderilir'],
  'fiziki tutanak taranıp elektronik imza ile imzalanarak UYAP’a katılır, elektronik imzalı üst yazıya eklenir ve üst yazıda "ekteki tutanak aslı ile aynıdır" ibaresi yer alır; asıllar mahallinde saklanır.');
S(150,'orta','hakkında yakalama kararı bulunan şüpheli farklı bir yargı çevresinde yakalanırsa ifadesi nasıl alınır?',
  'Soruşturmayı yürüten Cumhuriyet başsavcılığınca SEGBİS vasıtasıyla alınır', ['Yakalandığı yerde asliye ceza mahkemesince alınır','Yalnızca yol tutuklamasıyla getirilerek alınır','İfade alınmaz','Barodan avukat görevlendirilerek posta ile alınır'],
  'hakkında yakalama kararı bulunan şüpheli farklı bir yargı çevresinde yakalanırsa soruşturmayı yürüten Cumhuriyet başsavcılığınca ifadesi SEGBİS vasıtasıyla alınır.');
S(150,'zor','SEGBİS kullanımıyla hangi uygulamanın sebep olacağı mağduriyetlerin önüne geçilmesi amaçlanmıştır?',
  'Yol tutuklaması', ['Adli kontrol','Gıyabi tutuklama','Zorla getirme','Tutuklamanın kaldırılması'],
  'yirmi dört saat içinde yetkili hâkim veya mahkeme önüne çıkarılamayan kişiler hakkında verilen "yol tutuklaması" kararlarının sebep olacağı mağduriyetlerin önüne geçilmesi amaçlanmıştır.');

for (const s of L) {
  const hepsi = [...s.dogru, ...s.yanlis];
  if (s.yanlis.length < 4 || new Set(hepsi).size !== hepsi.length) throw new Error('şık hatası ' + s.id);
}
fs.writeFileSync(OUT, JSON.stringify(L, null, 2) + '\n');
console.log(L.length, 'genelge sorusu yazıldı');
