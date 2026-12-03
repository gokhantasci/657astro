import yapi
yapi.TAG = 'b13'
from yapi import *
L = []
def Z(kod, bolum, *a, **k): L.append(Q(kod, bolum, *a, **k))
K = '5275 sayılı Ceza ve Güvenlik Tedbirlerinin İnfazı Hakkında Kanun’a göre, '
B = '5275:infaz'
def S(seviye, madde, n, alinti, soru, dogru, yanlis, acik):
    Z('5275', B, seviye, 'madde', 'CGTİK m. ' + madde, [('5275', n)], alinti, K + soru, dogru, yanlis, 'CGTİK m. ' + madde + ' uyarınca ' + acik)

S('kolay','1','1','Bu Kanunun amacı, ceza ve güvenlik tedbirlerinin infazına ilişkin usûl ve esasları düzenlemektir',
  'Kanunun amacı aşağıdakilerden hangisidir?', ['Ceza ve güvenlik tedbirlerinin infazına ilişkin usul ve esasları düzenlemek'],
  ['Suçların soruşturulmasına ilişkin usul ve esasları düzenlemek','Mahkemelerin kuruluş ve görevlerini düzenlemek','Adli sicil kayıtlarının tutulmasını düzenlemek','Kamu davasının açılmasına ilişkin esasları belirlemek'],
  'Kanunun amacı, ceza ve güvenlik tedbirlerinin infazına ilişkin usul ve esasları düzenlemektir.')
S('orta','2','2','Ceza ve güvenlik tedbirlerinin infazında zalimane, insanlık dışı, aşağılayıcı ve onur kırıcı davranışlarda bulunulamaz',
  'ceza ve güvenlik tedbirlerinin infazında aşağıdakilerden hangisi yasaktır?', ['Zalimane, insanlık dışı, aşağılayıcı ve onur kırıcı davranışlarda bulunulması'],
  ['Hükümlülerin düzenli yaşam sürmesinin sağlanması','Hükümlülerin iyileştirme programlarına teşvik edilmesi','Hükümlülere hak ve sorumluluklarının bildirilmesi','Hükümlülerin güvenli biçimde tutulması'],
  'ceza ve güvenlik tedbirlerinin infazında zalimane, insanlık dışı, aşağılayıcı ve onur kırıcı davranışlarda bulunulamaz.')
S('orta','2','2','hükümlülerin ırk, dil, din, mezhep, milliyet, renk, cinsiyet, doğum, felsefî inanç, millî veya sosyal köken ve siyasî veya diğer fikir yahut düşünceleri ile ekonomik güçleri ve diğer toplumsal konumları yönünden ayırım yapılmaksızın ve hiçbir kimseye ayrıcalık tanınmaksızın uygulanır',
  'infaza ilişkin kuralların uygulanmasında hükümlüler bakımından aşağıdakilerden hangisi geçerlidir?', ['Irk, din, cinsiyet, ekonomik güç gibi nedenlerle ayrım yapılmaz ve hiçbir kimseye ayrıcalık tanınmaz.'],
  ['Ekonomik gücü yüksek hükümlülere ayrı bölüm tahsis edilir.','Yüksek öğrenimli hükümlülere öncelik tanınır.','Kamu görevlisi hükümlülere ayrıcalık tanınabilir.','Siyasi görüşü benzer hükümlüler aynı bölümde barındırılır.'],
  'infaza ilişkin kurallar ırk, dil, din, cinsiyet, ekonomik güç ve diğer toplumsal konum yönünden ayrım yapılmaksızın ve hiçbir kimseye ayrıcalık tanınmaksızın uygulanır.')
S('orta','3','3','yeniden sosyalleşmesini teşvik etmek, üretken ve kanunlara, nizamlara ve toplumsal kurallara saygılı, sorumluluk taşıyan bir yaşam biçimine uyumunu kolaylaştırmaktır',
  'ceza ve güvenlik tedbirlerinin infazı ile ulaşılmak istenen temel amaç öncelikle aşağıdakilerden hangisidir?', ['Genel ve özel önlemeyi sağlamak'],
  ['Hükümlüye ek yaptırım uygulamak','Hükümlünün toplumdan izole edilmesini sürekli kılmak','Kurum giderlerini hükümlüye ödetmek','Cezayı en uzun süre uygulamak'],
  'infazla ulaşılmak istenen temel amaç öncelikle genel ve özel önlemeyi sağlamak, hükümlünün yeniden suç işlemesini engelleyici etkenleri güçlendirmek ve yeniden sosyalleşmesini teşvik etmektir.')
S('orta','8','8','Kapalı ceza infaz kurumları, iç ve dış güvenlik görevlileri bulunan, firara karşı teknik, mekanik, elektronik veya fizikî engellerle donatılmış, oda ve koridor kapıları kapalı tutulan',
  'iç ve dış güvenlik görevlileri bulunan, firara karşı teknik, mekanik, elektronik veya fiziki engellerle donatılmış, oda ve koridor kapıları kapalı tutulan kurum aşağıdakilerden hangisidir?', ['Kapalı ceza infaz kurumu'],
  ['Açık ceza infaz kurumu','Çocuk eğitimevi','Gözlem ve sınıflandırma merkezi','Tutukevi'],
  'iç ve dış güvenlik görevlileri bulunan, firara karşı engellerle donatılmış, oda ve koridor kapıları kapalı tutulan kurumlar kapalı ceza infaz kurumlarıdır.')
S('zor','9','9','hükümlülerin bir veya üç kişilik odalarda barındırıldıkları tesislerdir',
  'yüksek güvenlikli kapalı ceza infaz kurumlarında hükümlüler kaç kişilik odalarda barındırılır?', ['Bir veya üç kişilik odalarda'],
  ['Yalnızca tek kişilik odalarda','İki veya dört kişilik odalarda','Beş kişilik odalarda','Koğuş düzeninde'],
  'yüksek güvenlikli kapalı ceza infaz kurumlarında sıkı güvenlik rejimine tabi hükümlüler bir veya üç kişilik odalarda barındırılır.')
S('orta','10','10','Kadın kapalı ceza infaz kurumları, kadın hükümlülerin hapis cezalarının infaz edildiği Kanunun 8 ve 9 uncu maddelerine göre kurulmuş kurumlardır. Bu kurumlarda iç güvenlik görevlileri kadınlardan oluşturulur',
  'kadın kapalı ceza infaz kurumlarında iç güvenlik görevlileri kimlerden oluşturulur?', ['Kadınlardan'],
  ['Erkeklerden','Kadın ve erkeklerden eşit sayıda','Askerlerden','Yalnızca infaz koruma başmemurlarından'],
  'kadın kapalı ceza infaz kurumlarında iç güvenlik görevlileri kadınlardan oluşturulur.')
S('zor','11','11','Oniki-onsekiz yaş grubu çocuklar, suç türleri, cinsiyetleri ve fizikî gelişim durumları göz önüne alınarak bu kurumların ayrı ayrı bölümlerinde barındırılırlar',
  'çocuk kapalı ceza infaz kurumlarında on iki-on sekiz yaş grubu çocuklar nasıl barındırılır?', ['Suç türleri, cinsiyetleri ve fiziki gelişim durumları göz önüne alınarak ayrı ayrı bölümlerde'],
  ['Yetişkinlerle aynı bölümlerde','Yalnızca yaşlarına göre koğuşlarda','Yalnızca suç ağırlığına göre tek kişilik odalarda','Cinsiyet ayrımı gözetilmeksizin aynı bölümde'],
  'çocuklar, suç türleri, cinsiyetleri ve fiziki gelişim durumları göz önüne alınarak kurumların ayrı ayrı bölümlerinde barındırılır.')
S('zor','12','12','cezanın infazına başlandığı tarihte onsekiz yaşını bitirmiş olup da yirmibir yaşını doldurmamış genç hükümlülerin cezalarını çektikleri',
  'gençlik kapalı ceza infaz kurumlarında cezalarını çekenler hangi yaş grubundaki hükümlülerdir?', ['İnfaza başlandığı tarihte on sekiz yaşını bitirmiş olup yirmi bir yaşını doldurmamış olanlar'],
  ['İnfaza başlandığı tarihte on beş yaşını bitirmiş olup on sekiz yaşını doldurmamış olanlar','On sekiz ile yirmi beş yaş arasındaki tüm hükümlüler','Yirmi bir yaşını bitirmiş olup otuz yaşını doldurmamış olanlar','Yalnızca yirmi yaşındaki hükümlüler'],
  'gençlik kapalı ceza infaz kurumları, infazına başlandığı tarihte on sekiz yaşını bitirmiş olup yirmi bir yaşını doldurmamış genç hükümlülerin cezalarını çektikleri kurumlardır.')
S('orta','13','13','Hükümlülerin durumlarına uygun kurumlara ayrımı, 23 üncü maddede belirtilen gözlem ve sınıflandırma merkezlerince yapılır',
  'hükümlülerin durumlarına uygun kurumlara ayrımı hangi birim tarafından yapılır?', ['Gözlem ve sınıflandırma merkezleri'],
  ['İnfaz hâkimliği','Cumhuriyet Başsavcılığı','Kurum disiplin kurulu','İdare ve gözlem kurulu'],
  'hükümlülerin durumlarına uygun kurumlara ayrımı gözlem ve sınıflandırma merkezlerince yapılır.')
S('orta','15','15','Kurum içinde veya dışında herhangi bir eğitim ve öğretim programına devam eden ve onsekiz yaşını dolduran çocukların, eğitim ve öğretimlerini tamamlayabilmeleri bakımından yirmibir yaşını bitirinceye kadar bu tesislerde kalmalarına izin verilebilir',
  'eğitim ve öğretim programına devam eden ve on sekiz yaşını dolduran çocukların çocuk eğitimevlerinde kalmasına en çok hangi yaşa kadar izin verilebilir?', ['Yirmi bir yaşını bitirinceye kadar'],
  ['On dokuz yaşını bitirinceye kadar','Yirmi yaşını bitirinceye kadar','Yirmi beş yaşını bitirinceye kadar','Programı bitirinceye kadar, yaş sınırı olmaksızın'],
  'eğitim ve öğretim programına devam eden ve on sekiz yaşını dolduran çocukların kalmasına yirmi bir yaşını bitirinceye kadar izin verilebilir.')
S('orta','15','15','Bu kurumlarda firara karşı engel bulundurulmaz; kurum güvenliği iç güvenlik görevlilerinin gözetim ve sorumluluğunda sağlanır',
  'çocuk eğitimevlerinin güvenliği bakımından aşağıdakilerden hangisi doğrudur?', ['Firara karşı engel bulundurulmaz; güvenlik iç güvenlik görevlilerinin gözetim ve sorumluluğunda sağlanır.'],
  ['Firara karşı fiziki engeller zorunludur.','Dış güvenlik görevlileri kurumun güvenliğinden sorumludur.','Kurum güvenliği kolluk kuvvetlerince sağlanır.','Odalar sürekli kilitli tutulur.'],
  'çocuk eğitimevlerinde firara karşı engel bulundurulmaz; kurum güvenliği iç güvenlik görevlilerinin gözetim ve sorumluluğunda sağlanır.')
S('zor','16','16','Akıl hastalığına tutulan hükümlünün cezasının infazı geriye bırakılır ve hükümlü, iyileşinceye kadar Türk Ceza Kanununun 57 nci maddesinde belirtilen sağlık kurumunda koruma ve tedavi altına alınır. Sağlık kurumunda geçen süreler cezaevinde geçmiş sayılır',
  'akıl hastalığına tutulan hükümlünün cezasının infazı hakkında aşağıdakilerden hangisi doğrudur?', ['İnfaz geriye bırakılır; sağlık kurumunda geçen süreler cezaevinde geçmiş sayılır.'],
  ['İnfaz devam eder; sağlık kurumunda geçen süreler hükümlülükten sayılmaz.','Ceza tamamen ortadan kalkar.','Hükümlü serbest bırakılır, tedavi masrafı kendisine ait olur.','İnfaz yalnızca bir yıl ertelenebilir.'],
  'akıl hastalığına tutulan hükümlünün cezasının infazı geriye bırakılır, hükümlü iyileşinceye kadar sağlık kurumunda koruma ve tedavi altına alınır ve orada geçen süreler cezaevinde geçmiş sayılır.')
S('zor','17','17','Kasten işlenen suçlarda üç yıl, taksirle işlenen suçlarda ise beş yıl veya daha az süreli hapis cezalarının infazı, çağrı üzerine gelen hükümlünün istemi üzerine, Cumhuriyet Başsavcılığınca ertelenebilir',
  'infazın hükümlünün istemi üzerine ertelenebilmesi için kasten işlenen suçlarda ve taksirle işlenen suçlarda hapis cezası en çok kaç yıl olmalıdır?', ['Kasten işlenen suçlarda üç yıl, taksirle işlenen suçlarda beş yıl'],
  ['Kasten işlenen suçlarda beş yıl, taksirle işlenen suçlarda üç yıl','Her ikisinde de iki yıl','Kasten işlenen suçlarda bir yıl, taksirle işlenen suçlarda üç yıl','Her ikisinde de on yıl'],
  'kasten işlenen suçlarda üç yıl, taksirle işlenen suçlarda beş yıl veya daha az süreli hapis cezalarının infazı, çağrı üzerine gelen hükümlünün istemiyle Cumhuriyet Başsavcılığınca ertelenebilir.')
S('zor','17','17','Erteleme süresi içinde, hükümlü hakkında kasten işlenen bir suçtan dolayı kamu davası açılması hâlinde, erteleme kararı kaldırılarak ceza derhal infaz olunur',
  'erteleme süresi içinde hükümlü hakkında kasten işlenen bir suçtan kamu davası açılırsa ne olur?', ['Erteleme kararı kaldırılarak ceza derhal infaz olunur.'],
  ['Erteleme süresi iki katına çıkar.','Hükümlüye yeni bir erteleme hakkı tanınır.','Ceza adli para cezasına çevrilir.','Dava sonuçlanana kadar erteleme sürer.'],
  'erteleme süresi içinde hükümlü hakkında kasten işlenen bir suçtan kamu davası açılırsa erteleme kararı kaldırılarak ceza derhal infaz olunur.')
S('zor','19','19','Hükümlü, hapis cezası veya güvenlik tedbirinin infazı için gönderilen çağrı kâğıdının tebliği üzerine on gün içinde gelmez, kaçar ya da kaçacağına dair şüphe uyandırırsa, Cumhuriyet savcısı yakalama emri çıkarır',
  'hükümlü, çağrı kâğıdının tebliği üzerine kaç gün içinde gelmezse Cumhuriyet savcısı yakalama emri çıkarır?', ['On gün'],
  ['Üç gün','Yedi gün','On beş gün','Otuz gün'],
  'hükümlü çağrı kâğıdının tebliği üzerine on gün içinde gelmez, kaçar ya da kaçacağına dair şüphe uyandırırsa Cumhuriyet savcısı yakalama emri çıkarır.')
S('zor','19','19','Kasten işlenen suçlarda üç yıl, taksirle işlenen suçlarda ise beş yıldan fazla hapis cezasının infazı için doğrudan yakalama emri çıkarılır',
  'hangi hâllerde hükümlü hakkında çağrı kâğıdı gönderilmeden doğrudan yakalama emri çıkarılır?', ['Kasten işlenen suçlarda üç yıldan, taksirle işlenen suçlarda beş yıldan fazla hapis cezasının infazında'],
  ['Kasten işlenen suçlarda bir yıldan fazla hapis cezasının infazında','Taksirle işlenen suçlarda iki yıldan fazla hapis cezasının infazında','Adli para cezasından çevrilen hapislerde','Yalnızca ağırlaştırılmış müebbet hapis cezalarında'],
  'kasten işlenen suçlarda üç yıldan, taksirle işlenen suçlarda beş yıldan fazla hapis cezasının infazı için doğrudan yakalama emri çıkarılır.')
S('orta','19','19','Adlî para cezasından çevrilen hapsin infazında hükümlüye öncelikle çağrı kâğıdı gönderilir',
  'adli para cezasından çevrilen hapsin infazında hükümlüye öncelikle ne yapılır?', ['Çağrı kâğıdı gönderilir.'],
  ['Doğrudan yakalama emri çıkarılır.','Mal varlığına el konulur.','Kurum müdürüne bildirim yapılır.','İnfaz hâkimliğinden karar istenir.'],
  'adli para cezasından çevrilen hapsin infazında hükümlüye öncelikle çağrı kâğıdı gönderilir.')
S('orta','20','20','Hükümlü, adres değişikliklerini mahkemeye veya Cumhuriyet Başsavcılığına bildirmekle yükümlüdür. Aksi hâlde hükümde gösterilen adreste yapılan tebligat geçerlidir',
  'hükümlü adres değişikliğini mahkemeye veya Cumhuriyet Başsavcılığına bildirmezse ne olur?', ['Hükümde gösterilen adreste yapılan tebligat geçerlidir.'],
  ['Tebligat geçersiz sayılır.','Hükümlü hakkında idari para cezası uygulanır.','İnfaz ertelenir.','Tebligat ilanen yapılır.'],
  'hükümlü adres değişikliklerini bildirmekle yükümlüdür; bildirmezse hükümde gösterilen adreste yapılan tebligat geçerlidir.')
S('zor','21','21','Haklarında kesinleşmiş hapis cezasını içeren mahkûmiyet ve ödenmeyen adlî para cezalarının hapse çevrilmesine ilişkin karar bulunanlar, Cumhuriyet Başsavcılığının yazılı emriyle ceza infaz kurumuna gönderilirler',
  'kesinleşmiş hapis cezası bulunanlar ceza infaz kurumuna hangi belgeyle gönderilir?', ['Cumhuriyet Başsavcılığının yazılı emriyle'],
  ['İnfaz hâkimliğinin sözlü talimatıyla','Kolluk amirinin yazılı emriyle','Kurum müdürünün çağrısıyla','Valiliğin onayıyla'],
  'kesinleşmiş hapis cezası bulunanlar Cumhuriyet Başsavcılığının yazılı emriyle ceza infaz kurumuna gönderilir.')
S('orta','21','21','Bu defterdeki sıra numarası, hükümlünün numarasını oluşturur',
  'ceza infaz kurumuna alınan hükümlünün numarası nasıl oluşur?', ['"Hükümlü defteri"ndeki sıra numarası hükümlünün numarasını oluşturur.'],
  ['Mahkûmiyet ilamının numarası hükümlünün numarasıdır.','Hükümlünün T.C. kimlik numarası hükümlü numarasıdır.','Kurum müdürü tarafından keyfî olarak verilir.','Hükümlünün kuruma geliş tarihi numara olur.'],
  'hükümlü defterindeki sıra numarası hükümlünün numarasını oluşturur.')
S('zor','22','22','Türkçe bilmeyen yabancı uyruklu hükümlülere kendi dilinde, mümkün olmadığında İngilizce, Fransızca veya Almanca olarak bildirilir',
  'kuruma alınan Türkçe bilmeyen yabancı uyruklu hükümlülere hak ve sorumlulukları hangi dilde bildirilir?', ['Kendi dilinde; mümkün olmadığında İngilizce, Fransızca veya Almanca olarak'],
  ['Yalnızca Türkçe olarak','Yalnızca İngilizce olarak','Kendi dilinde, mümkün olmazsa bildirim yapılmaz','Yalnızca Arapça veya Rusça olarak'],
  'Türkçe bilmeyen yabancı uyruklu hükümlülere bilgiler kendi dilinde, mümkün olmadığında İngilizce, Fransızca veya Almanca olarak bildirilir.')
S('orta','92','92','Terör ve örgüt faaliyeti çerçevesinde işlenen suçlarla ilgili olarak alınan bilgilerin doğruluğunun araştırılması bakımından zorunlu görülen hâllerde, hükümlü veya tutuklular, rızaları alınmak koşuluyla, ilgili makamın ve Cumhuriyet Başsavcılığının talebi üzerine sulh ceza hâkimi kararı ile geçici sürelerle ceza infaz kurumundan alınabilirler',
  'terör ve örgüt suçlarıyla ilgili bilgilerin doğruluğunun araştırılması için hükümlü veya tutukluların geçici olarak kurumdan alınabilmesi hangi şartlara bağlıdır?', ['Rızalarının alınması ve sulh ceza hâkimi kararı'],
  ['Kurum müdürünün izni yeterlidir','Adalet Bakanının emri','Rıza aranmaksızın Cumhuriyet savcısının emri','İnfaz hâkimliğinin sözlü bildirimi'],
  'bu hâllerde hükümlü veya tutuklular, rızaları alınmak koşuluyla, ilgili makamın ve Cumhuriyet Başsavcılığının talebi üzerine sulh ceza hâkimi kararıyla geçici sürelerle kurumdan alınabilir.')
S('orta','93','93','Yüksek güvenlikli ceza infaz kurumlarında bulunanlar dışındaki hükümlülere mazeret izni, özel izin veya iş arama izni verilebilir',
  'aşağıdaki izinlerden hangileri yüksek güvenlikli ceza infaz kurumlarında bulunanlar dışındaki hükümlülere verilebilir?', ['Mazeret izni, özel izin ve iş arama izni'],
  ['Yalnızca mazeret izni','Yalnızca özel izin','Yalnızca iş arama izni','Hiçbir izin verilemez'],
  'yüksek güvenlikli ceza infaz kurumlarında bulunanlar dışındaki hükümlülere mazeret izni, özel izin veya iş arama izni verilebilir.')
S('dip','94','94','Hükümlülük süresinin onda birini iyi hâlle geçirmiş olanlara hükümlünün isteği ile',
  'mazeret izni verilebilmesi için hükümlülük süresinin ne kadarını iyi hâlle geçirmiş olmak gerekir?', ['Onda birini'],
  ['Yarısını','Üçte birini','Dörtte birini','Yirmide birini'],
  'mazeret izni, hükümlülük süresinin onda birini iyi hâlle geçirmiş olanlara hükümlünün isteğiyle verilebilir.')
S('zor','94','94','Yol dışında on güne kadar mazeret izni verilebilir',
  'ana, baba, eş, kardeş veya çocuğun ölümü nedeniyle verilebilecek mazeret izni yol hariç en çok kaç güne kadar verilebilir?', ['On güne kadar'],
  ['Üç güne kadar','Yedi güne kadar','On beş güne kadar','Otuz güne kadar'],
  'mazeret izni yol dışında on güne kadar verilebilir.')
S('zor','96','96','koşullu salıverilmelerine bir ay kalmış hükümlülere olağan yaşantılarına döndüklerinde uyum sorunu ile karşılaşmamaları ve iş bulma olanakları sağlanmak üzere kurum en üst amirinin önerisi ve Cumhuriyet Başsavcılığının onayı ile çalışma günleri içinde sekiz saate kadar izin verilebilir',
  'iş arama izni, koşullu salıverilmesine ne kadar süre kalmış hükümlülere ve günde en çok kaç saate kadar verilebilir?', ['Bir ay kalmış hükümlülere, çalışma günleri içinde sekiz saate kadar'],
  ['Üç ay kalmış hükümlülere, hafta sonları yirmi dört saate kadar','Bir yıl kalmış hükümlülere, günde dört saate kadar','Altı ay kalmış hükümlülere, günde on iki saate kadar','Bir hafta kalmış hükümlülere, günde iki saate kadar'],
  'iş arama izni, hükümlülük sürelerinin en az altı ayını kesintisiz geçirmiş ve koşullu salıverilmelerine bir ay kalmış hükümlülere çalışma günleri içinde sekiz saate kadar verilebilir.')
S('zor','97','97','İzinden dönmeyen veya iki günden fazla bir süre geçtikten sonra dönen hükümlüler hakkında Türk Ceza Kanununun 292 nci ve izleyen maddelerinde yazılı hükümler uygulanır',
  'izinden iki günden fazla bir süre geçtikten sonra dönen hükümlüler hakkında ne uygulanır?', ['Türk Ceza Kanunu’nun 292. ve izleyen maddelerinde yazılı hükümler'],
  ['Yalnızca disiplin işlemi','Hiçbir yaptırım uygulanmaz','Adli para cezası','İzin hakkı sonsuza kadar kaldırılır, başka yaptırım yoktur'],
  'izinden dönmeyen veya iki günden fazla bir süre geçtikten sonra dönen hükümlüler hakkında TCK 292 ve izleyen maddelerinde yazılı hükümler uygulanır.')
S('orta','97','97','İzin süresini iki gün veya daha az bir süre geçiren hükümlüler hakkında disiplin işlemi yapılır',
  'izin süresini iki gün veya daha az bir süre geçiren hükümlüler hakkında ne yapılır?', ['Disiplin işlemi yapılır.'],
  ['TCK 292 hükümleri uygulanır.','Hiçbir işlem yapılmaz.','Ceza süresi iki katına çıkarılır.','Yakalama emri çıkarılır.'],
  'izin süresini iki gün veya daha az bir süre geçiren hükümlüler hakkında disiplin işlemi yapılır.')
S('zor','98','98','çektirilecek cezanın hesabında duraksama olursa ya da cezanın kısmen veya tamamen yerine getirilip getirilemeyeceği ileri sürülürse, infaz hâkimliğinden',
  'çektirilecek cezanın hesabında duraksama olursa karar hangi merciden istenir?', ['İnfaz hâkimliğinden'],
  ['Hükmü veren mahkemeden','Cumhuriyet Başsavcılığından','Adalet Bakanlığından','Yargıtaydan'],
  'çektirilecek cezanın hesabında duraksama olursa veya cezanın yerine getirilip getirilemeyeceği ileri sürülürse infaz hâkimliğinden karar istenir.')
S('zor','98','98','Birinci fıkra uyarınca yapılan başvurular cezanın infazını ertelemez',
  'duraksamanın giderilmesi için yapılan başvuruların cezanın infazına etkisi nedir?', ['İnfazı ertelemez; ancak mahkeme veya infaz hâkimliği olayın özelliğine göre ertelemeye veya durdurmaya karar verebilir.'],
  ['İnfazı kendiliğinden durdurur.','İnfazı otuz gün erteler.','İnfazı yalnızca Bakan kararıyla durdurur.','İnfazı süresiz erteler.'],
  'bu başvurular cezanın infazını ertelemez; ancak mahkeme veya infaz hâkimliği olayın özelliğine göre infazın ertelenmesine veya durdurulmasına karar verebilir.')
S('zor','99','99','Bir kişi hakkında hükmolunan herbir ceza diğerinden bağımsızdır, varlıklarını ayrı ayrı korurlar',
  'bir kişi hakkında hükmolunan cezaların birbirine göre durumu hakkında aşağıdakilerden hangisi doğrudur?', ['Her ceza diğerinden bağımsızdır ve varlığını ayrı ayrı korur.'],
  ['Cezalar kendiliğinden birleşir.','En ağır ceza diğerlerini ortadan kaldırır.','Cezalar her zaman toplanarak tek ceza sayılır.','Daha önceki ceza sonrakini kapsar.'],
  'bir kişi hakkında hükmolunan her ceza diğerinden bağımsızdır; ancak başka başka kesinleşmiş hükümler bulunursa toplama kararı için infaz hâkimliğine başvurulur.')
S('orta','100','100','Cezanın infazına başlandıktan sonra hastalık nedeniyle hükümlünün ceza infaz kurumundan hastaneye kaldırılması hâlinde burada geçirdiği süre, cezadan indirilir',
  'infaza başlandıktan sonra hastalık nedeniyle hastaneye kaldırılan hükümlünün orada geçirdiği süre hakkında ne uygulanır?', ['Cezadan indirilir.'],
  ['Cezaya eklenir.','Hükümlülükte sayılmaz.','Yarısı cezadan indirilir.','İnfaz hâkimliğinin takdirine bırakılır.'],
  'infazdan sonra hastalık nedeniyle hastaneye kaldırılan hükümlünün orada geçirdiği süre cezadan indirilir.')
S('zor','101','101','Cezanın infazı sırasında, 98 ilâ 100 üncü maddeler gereğince mahkemeden veya infaz hâkimliğinden alınması gereken kararlar duruşma yapılmaksızın verilir',
  '98 ila 100. maddeler gereğince mahkemeden veya infaz hâkimliğinden alınması gereken kararlar nasıl verilir?', ['Duruşma yapılmaksızın'],
  ['Mutlaka duruşma açılarak','Yalnızca Cumhuriyet savcısının huzurunda','Hükümlünün zorunlu duruşmaya çağrılmasıyla','Yargıtay incelemesinden sonra'],
  'bu maddeler gereğince alınması gereken kararlar duruşma yapılmaksızın verilir; karar öncesi Cumhuriyet savcısı ve hükümlünün yazılı görüşleri istenebilir.')

if HATALAR:
    for h in HATALAR: print('HATA', h)
else:
    print(len(L), 'soru, toplam', kaydet(L))
