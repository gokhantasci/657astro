import yapi
yapi.TAG = 'b10'
from yapi import *
L = []
def Z(kod, bolum, *a, **k): L.append(Q(kod, bolum, *a, **k))
D = '3071 sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun’a göre, '
B = '4982 sayılı Bilgi Edinme Hakkı Kanunu’na göre, '
DB, BB = '3071:dilekce', '4982:bilgi-edinme'

# ---- 3071 ----
Z('3071', DB, 'kolay', 'madde', '3071 m. 4', [('3071', '4')],
  'dilekçe sahibinin adı-soyadı ve imzası ile iş veya ikametgâh adresinin bulunması gerekir',
  D + 'yetkili makamlara verilen dilekçelerde aşağıdakilerden hangisinin bulunması gerekir?',
  ['Dilekçe sahibinin adı-soyadı ve imzası ile iş veya ikametgâh adresi'],
  ['Dilekçe sahibinin yalnızca telefon numarası', 'Dilekçe sahibinin vergi kimlik numarası ile banka hesap bilgisi', 'İki tanığın imzası ve noter onayı', 'Dilekçe sahibinin ilgili makamdan alınmış izin belgesi'],
  '3071 sayılı Kanun m. 4 uyarınca dilekçelerde dilekçe sahibinin adı-soyadı ve imzası ile iş veya ikametgâh adresi bulunmalıdır.')
Z('3071', DB, 'orta', 'madde', '3071 m. 5', [('3071', '5')],
  'bu makam tarafından yetkili idari makama gönderilir ve ayrıca dilekçe sahibine de bilgi verilir',
  D + 'dilekçenin konusuyla ilgili olmayan bir idari makama verilmesi hâlinde bu makam ne yapar?',
  ['Dilekçeyi yetkili idari makama gönderir ve dilekçe sahibine de bilgi verir.'],
  ['Dilekçeyi işleme koymadan reddeder.', 'Dilekçeyi sahibine iade eder, başka işlem yapmaz.', 'Dilekçeyi Cumhuriyet Başsavcılığına gönderir.', 'Dilekçeyi otuz gün bekletip arşive kaldırır.'],
  '3071 sayılı Kanun m. 5 uyarınca konusuyla ilgili olmayan makama verilen dilekçe, bu makam tarafından yetkili idari makama gönderilir ve dilekçe sahibine de bilgi verilir.')
Z('3071', DB, 'orta', 'madde', '3071 m. 6', [('3071', '6')],
  'Belli bir konuyu ihtiva etmeyenler, b) Yargı mercilerinin görevine giren konularla ilgili olanlar',
  D + 'aşağıdaki dilekçelerden hangisi incelenemez?',
  ['Yargı mercilerinin görevine giren konularla ilgili olan dilekçe'],
  ['Kamu ile ilgili şikâyet içeren dilekçe', 'Türkiye’de ikamet eden yabancının Türkçe yazdığı dilekçe', 'Konusuyla ilgili olmayan makama verilmiş, ancak şartları taşıyan dilekçe', 'Yazı ile yapılmış dilek niteliğindeki dilekçe'],
  '3071 sayılı Kanun m. 6 uyarınca belli bir konuyu ihtiva etmeyen, yargı mercilerinin görevine giren konularla ilgili olan ve m. 4’teki şartlardan birini taşımayan dilekçeler incelenemez.')
Z('3071', DB, 'orta', 'madde', '3071 m. 7', [('3071', '7')],
  'dilekçe sahiplerine en geç otuz gün içinde gerekçeli olarak cevap verilir',
  D + 'yetkili makamlara yapılan başvuruların sonucu veya yapılmakta olan işlemin safahatı hakkında dilekçe sahiplerine en geç kaç gün içinde gerekçeli cevap verilir?',
  ['Otuz gün'], ['Yedi gün', 'On beş gün', 'Kırk beş gün', 'Altmış gün'],
  '3071 sayılı Kanun m. 7 uyarınca dilekçe sahiplerine başvurunun sonucu veya işlemin safahatı hakkında en geç otuz gün içinde gerekçeli olarak cevap verilir; safahatın duyurulması hâlinde alınan sonuç ayrıca bildirilir.')
Z('3071', DB, 'zor', 'madde', '3071 m. 8', [('3071', '8')],
  'Dilekçe Komisyonunda incelenmesi ve karara bağlanması altmış gün içinde sonuçlandırılır. İlgili kamu kurum veya kuruluşları Türkiye Büyük Millet Meclisi Dilekçe Komisyonunca gönderilen dilekçeleri otuz gün içinde cevaplandırır',
  D + 'Türkiye Büyük Millet Meclisine gönderilen dilekçelerin Dilekçe Komisyonunda incelenip karara bağlanması ile ilgili kamu kurumlarının Komisyonca gönderilen dilekçeleri cevaplandırması için öngörülen süreler sırasıyla aşağıdakilerden hangisidir?',
  ['Altmış gün; otuz gün'], ['Otuz gün; altmış gün', 'Kırk beş gün; on beş gün', 'Doksan gün; otuz gün', 'Altmış gün; yedi gün'],
  '3071 sayılı Kanun m. 8 uyarınca Dilekçe Komisyonunda inceleme ve karar altmış gün içinde sonuçlandırılır; ilgili kamu kurum ve kuruluşları Komisyonca gönderilen dilekçeleri otuz gün içinde cevaplandırır.')
Z('3071', DB, 'kolay', 'madde', '3071 m. 3', [('3071', '3')],
  'Türkiye’de ikamet eden yabancılar karşılıklılık esası gözetilmek ve dilekçelerinin Türkçe yazılması kaydıyla bu haktan yararlanabilirler',
  D + 'Türkiye’de ikamet eden yabancıların dilekçe hakkından yararlanabilmesi için aşağıdaki şartlardan hangileri aranır?',
  ['Karşılıklılık esasının gözetilmesi ve dilekçelerinin Türkçe yazılması'],
  ['Yalnızca üç yıldan fazla ikamet etmiş olmaları', 'Çalışma izni almış olmaları ve dilekçelerinin noter onaylı olması', 'Konsolosluktan alınmış belge ibraz etmeleri', 'Türk vatandaşıyla evli olmaları'],
  '3071 sayılı Kanun m. 3 uyarınca Türkiye’de ikamet eden yabancılar, karşılıklılık esası gözetilmek ve dilekçelerinin Türkçe yazılması kaydıyla dilekçe hakkından yararlanabilirler.')
Z('3071', DB, 'orta', 'madde', '3071 m. 2', [('3071', '2')],
  'Türkiye Büyük Millet Meclisi ile idarî makamlara yapılan dilek ve şikâyetler hakkındaki başvuruları kapsar',
  D + 'Kanun aşağıdaki başvuruların hangisini kapsar?',
  ['Türk vatandaşları ve Türkiye’de ikamet eden yabancılar tarafından TBMM ile idari makamlara yapılan dilek ve şikâyet başvurularını'],
  ['Yalnızca mahkemelere yapılan başvuruları', 'Yalnızca yurt dışında ikamet eden vatandaşların başvurularını', 'Yalnızca kamu görevlilerinin kendi kurumlarına yaptığı başvuruları', 'Yalnızca bilgi ve belge talebine ilişkin başvuruları'],
  '3071 sayılı Kanun m. 2 uyarınca Kanun, Türk vatandaşları ve Türkiye’de ikamet eden yabancılar tarafından Türkiye Büyük Millet Meclisi ile idari makamlara yapılan dilek ve şikâyetler hakkındaki başvuruları kapsar.')

# ---- 4982 ----
Z('4982', BB, 'kolay', 'madde', '4982 m. 4', [('4982', '4')], 'Herkes bilgi edinme hakkına sahiptir',
  B + 'aşağıdakilerden hangisi bilgi edinme hakkına sahiptir?',
  ['Herkes'], ['Yalnızca Türk vatandaşları', 'Yalnızca kamu görevlileri', 'Yalnızca tüzel kişiler', 'Yalnızca avukatlar'],
  '4982 sayılı Kanun m. 4 uyarınca herkes bilgi edinme hakkına sahiptir; yabancılar için ek şartlar aranır.')
Z('4982', BB, 'orta', 'madde', '4982 m. 4', [('4982', '4')],
  'isteyecekleri bilgi kendileriyle veya faaliyet alanlarıyla ilgili olmak kaydıyla ve karşılıklılık ilkesi çerçevesinde',
  B + 'Türkiye’de ikamet eden yabancılar ile Türkiye’de faaliyette bulunan yabancı tüzel kişilerin Kanun hükümlerinden yararlanabilmesi için aşağıdakilerden hangisi aranır?',
  ['İstenen bilginin kendileriyle veya faaliyet alanlarıyla ilgili olması ve karşılıklılık ilkesi'],
  ['Yalnızca iki yıl ikamet etmiş olmaları', 'Çalışma izni ve noter onaylı vekâletname', 'Başvurunun yalnızca konsolosluk aracılığıyla yapılması', 'Türkiye’de vergi mükellefi olmaları'],
  '4982 sayılı Kanun m. 4 uyarınca yabancılar, isteyecekleri bilgi kendileriyle veya faaliyet alanlarıyla ilgili olmak kaydıyla ve karşılıklılık ilkesi çerçevesinde Kanun hükümlerinden yararlanırlar.')
Z('4982', BB, 'orta', 'madde', '4982 m. 11', [('4982', '11')],
  'başvuru üzerine istenen bilgi veya belgeye erişimi onbeş iş günü içinde sağlarlar',
  B + 'kurum ve kuruluşlar başvuru üzerine istenen bilgi veya belgeye erişimi, ek süre gerektiren bir durum yoksa kaç iş günü içinde sağlar?',
  ['On beş iş günü'], ['Yedi iş günü', 'On iş günü', 'Otuz iş günü', 'Altmış iş günü'],
  '4982 sayılı Kanun m. 11 uyarınca kurum ve kuruluşlar istenen bilgi veya belgeye erişimi onbeş iş günü içinde sağlarlar.')
Z('4982', BB, 'orta', 'madde', '4982 m. 11', [('4982', '11')],
  'başka bir birimden sağlanması; başvuru ile ilgili olarak bir başka kurum ve kuruluşun görüşünün alınmasının gerekmesi veya başvuru içeriğinin birden fazla kurum ve kuruluşu ilgilendirmesi durumlarında bilgi veya belgeye erişim otuz iş günü içinde sağlanır',
  B + 'istenen bilginin kurum içindeki başka bir birimden sağlanması gerektiği hâlde bilgi veya belgeye erişim en çok kaç iş günü içinde sağlanır?',
  ['Otuz iş günü'], ['On iş günü', 'On beş iş günü', 'Kırk beş iş günü', 'Altmış iş günü'],
  '4982 sayılı Kanun m. 11 uyarınca istenen bilgi veya belgenin kurum içindeki başka birimden sağlanması, başka bir kurumun görüşünün alınması veya başvurunun birden fazla kurumu ilgilendirmesi hâllerinde erişim otuz iş günü içinde sağlanır.')
Z('4982', BB, 'zor', 'madde', '4982 m. 11', [('4982', '11')],
  'sürenin uzatılması ve bunun gerekçesi başvuru sahibine yazılı olarak ve onbeş iş günlük sürenin bitiminden önce bildirilir',
  B + 'otuz iş güne çıkan erişim süresinin uzatılması hâlinde bu durum başvuru sahibine nasıl ve ne zamana kadar bildirilir?',
  ['Gerekçesiyle birlikte yazılı olarak ve onbeş iş günlük sürenin bitiminden önce'],
  ['Sözlü olarak ve otuz iş günlük sürenin bitiminden sonra', 'Yazılı olarak ve başvurudan itibaren yedi gün içinde', 'Yalnızca internet sitesinde ilan edilerek', 'Gerekçe gösterilmeksizin sürenin bitiminden sonra'],
  '4982 sayılı Kanun m. 11 uyarınca sürenin uzatılması ve gerekçesi başvuru sahibine yazılı olarak ve onbeş iş günlük sürenin bitiminden önce bildirilir.')
Z('4982', BB, 'zor', 'madde', '4982 m. 11', [('4982', '11')],
  'Başvuru sahibi onbeş iş günü içinde ücreti ödemezse talebinden vazgeçmiş sayılır',
  B + 'idarenin erişim maliyet tutarını bildirmesi hâlinde başvuru sahibi bu ücreti ödemezse sonuç ne olur?',
  ['Onbeş iş günü içinde ödemezse talebinden vazgeçmiş sayılır.'],
  ['Başvuru otomatik olarak kabul edilmiş sayılır.', 'Ücret icra yoluyla tahsil edilir.', 'Başvuru sahibine idari para cezası verilir.', 'Başvuru reddedilmiş sayılır ve itiraz hakkı sona erer.'],
  '4982 sayılı Kanun m. 11 uyarınca maliyet tutarının bildirilmesiyle onbeş iş günlük süre kesilir; başvuru sahibi onbeş iş günü içinde ücreti ödemezse talebinden vazgeçmiş sayılır.')
Z('4982', BB, 'orta', 'madde', '4982 m. 13', [('4982', '13')],
  'yargı yoluna başvurmadan önce kararın tebliğinden itibaren onbeş gün içinde Kurula itiraz edebilir. Kurul, bu konudaki kararını otuz iş günü içinde verir',
  B + 'bilgi edinme istemi reddedilen başvuru sahibi yargı yoluna başvurmadan önce kararın tebliğinden itibaren en geç kaç gün içinde Kurula itiraz edebilir ve Kurul kararını kaç iş günü içinde verir?',
  ['On beş gün; otuz iş günü'], ['Yedi gün; on beş iş günü', 'Otuz gün; altmış iş günü', 'On beş gün; yedi iş günü', 'Altmış gün; otuz iş günü'],
  '4982 sayılı Kanun m. 13 uyarınca reddedilen başvuru sahibi yargı yoluna başvurmadan önce kararın tebliğinden itibaren onbeş gün içinde Kurula itiraz edebilir; Kurul kararını otuz iş günü içinde verir.')
Z('4982', BB, 'zor', 'madde', '4982 m. 13', [('4982', '13')],
  'Kurula itiraz, başvuru sahibinin idarî yargıya başvurma süresini durdurur',
  B + 'Bilgi Edinme Değerlendirme Kurulu’na yapılan itirazın başvuru sahibinin idari yargıya başvurma süresine etkisi aşağıdakilerden hangisidir?',
  ['Süreyi durdurur.'], ['Süreyi kendiliğinden yeniden başlatır.', 'Süreyi yalnızca yarıya indirir.', 'Süre üzerinde hiçbir etkisi yoktur.', 'İdari yargıya başvuru hakkını ortadan kaldırır.'],
  '4982 sayılı Kanun m. 13 uyarınca Kurula itiraz, başvuru sahibinin idari yargıya başvurma süresini durdurur.')
Z('4982', BB, 'orta', 'madde', '4982 m. 14', [('4982', '14')],
  'Kurul üyelerinin görev süreleri dört yıldır', 
  B + 'Bilgi Edinme Değerlendirme Kurulu üyelerinin görev süresi kaç yıldır?',
  ['Dört yıl'], ['İki yıl', 'Üç yıl', 'Beş yıl', 'Altı yıl'],
  '4982 sayılı Kanun m. 14 uyarınca Kurul üyelerinin görev süreleri dört yıldır.')
Z('4982', BB, 'zor', 'madde', '4982 m. 14', [('4982', '14')],
  'Kurul, en az ayda bir defa veya ihtiyaç duyulduğu her zaman Başkanın çağrısı üzerine toplanır',
  B + 'Bilgi Edinme Değerlendirme Kurulu en az hangi sıklıkla ve kimin çağrısı üzerine toplanır?',
  ['En az ayda bir defa, Başkanın çağrısı üzerine'], ['En az üç ayda bir, Adalet Bakanının çağrısı üzerine', 'Yılda iki defa, Cumhurbaşkanının çağrısı üzerine', 'En az haftada bir, en kıdemli üyenin çağrısı üzerine', 'Yılda bir defa, Yargıtay Başkanının çağrısı üzerine'],
  '4982 sayılı Kanun m. 14 uyarınca Kurul, en az ayda bir defa veya ihtiyaç duyulduğu her zaman Başkanın çağrısı üzerine toplanır.')
Z('4982', BB, 'orta', 'madde', '4982 m. 8', [('4982', '8')],
  'yayımlanmış veya yayın, broşür, ilân ve benzeri yollarla kamuya açıklanmış bilgi veya belgeler, bilgi edinme başvurularına konu olamaz. Ancak, yayımlanmış veya kamuya açıklanmış bilgi veya belgelerin ne şekilde, ne zaman ve nerede yayımlandığı veya açıklandığı başvurana bildirilir',
  B + 'kurumlarca yayımlanmış veya kamuya açıklanmış bilgi veya belgeler için yapılan bilgi edinme başvurusunda aşağıdakilerden hangisi uygulanır?',
  ['Başvuruya konu olamaz; ancak bilginin ne şekilde, ne zaman ve nerede yayımlandığı başvurana bildirilir.'],
  ['Belge onaylı suretiyle ücretsiz verilir.', 'Başvuru işleme alınmaz ve başvurana bilgi verilmez.', 'Belge yalnızca Kurul kararıyla verilebilir.', 'Başvuru sahibinden gerekçe istenir.'],
  '4982 sayılı Kanun m. 8 uyarınca yayımlanmış veya kamuya açıklanmış bilgi veya belgeler bilgi edinme başvurularına konu olamaz; ancak bunların ne şekilde, ne zaman ve nerede yayımlandığı başvurana bildirilir.')
Z('4982', BB, 'zor', 'madde', '4982 m. 9', [('4982', '9')],
  'söz konusu bilgi veya belge, gizlilik dereceli veya açıklanması yasaklanan bilgiler çıkarıldıktan sonra başvuranın bilgisine sunulur. Ayırma gerekçesi başvurana yazılı olarak bildirilir',
  B + 'istenen belgede gizlilik dereceli bilgilerle açıklanabilir nitelikteki bilgiler birlikte bulunuyor ve birbirinden ayrılabiliyorsa ne yapılır?',
  ['Gizli bilgiler çıkarıldıktan sonra belge başvurana sunulur ve ayırma gerekçesi yazılı bildirilir.'],
  ['Belgenin tamamı için başvuru reddedilir.', 'Belge, gizli bilgiler dâhil olmak üzere Kurul onayıyla verilir.', 'Yalnızca belgenin özeti sözlü olarak aktarılır.', 'Başvuru Cumhuriyet Başsavcılığına gönderilir.'],
  '4982 sayılı Kanun m. 9 uyarınca ayrılabilen bilgiler çıkarıldıktan sonra belge başvuranın bilgisine sunulur; ayırma gerekçesi başvurana yazılı olarak bildirilir.')
Z('4982', BB, 'orta', 'madde', '4982 m. 21', [('4982', '21')],
  'özel hayatın gizliliği kapsamında, açıklanması hâlinde kişinin sağlık bilgileri ile özel ve aile hayatına, şeref ve haysiyetine, meslekî ve ekonomik değerlerine haksız müdahale oluşturacak bilgi veya belgeler, bilgi edinme hakkı kapsamı dışındadır',
  B + 'aşağıdaki bilgilerden hangisi, açıklanması hâlinde haksız müdahale oluşturacağı için bilgi edinme hakkı kapsamı dışındadır?',
  ['Kişinin sağlık bilgileri ile özel ve aile hayatına ilişkin bilgi'],
  ['Kurumun yayımlanmış faaliyet raporu', 'Kurumun bütçe kalemlerine ilişkin genel bilgi', 'Kurumun teşkilat yapısı', 'Kurumun yıllık başvuru istatistikleri'],
  '4982 sayılı Kanun m. 21 uyarınca kişinin izin verdiği hâller saklı kalmak üzere, özel hayatın gizliliği kapsamında açıklanması hâlinde kişinin sağlık bilgileri ile özel ve aile hayatına haksız müdahale oluşturacak bilgi veya belgeler bilgi edinme hakkı kapsamı dışındadır.')
Z('4982', BB, 'zor', 'madde', '4982 m. 25', [('4982', '25')],
  'kamuoyunu ilgilendirmeyen ve sadece kendi personeli ile kurum içi uygulamalarına ilişkin düzenlemeler hakkındaki bilgi veya belgeler, bilgi edinme hakkının kapsamı dışındadır. Ancak, söz konusu düzenlemeden etkilenen kurum çalışanlarının bilgi edinme hakları saklıdır',
  B + 'kamuoyunu ilgilendirmeyen ve yalnızca kurum personeli ile kurum içi uygulamalara ilişkin düzenlemeler için hangisi doğrudur?',
  ['Bilgi edinme hakkı kapsamı dışındadır; düzenlemeden etkilenen çalışanların bilgi edinme hakları saklıdır.'],
  ['Herkes tarafından sınırsızca talep edilebilir.', 'Yalnızca Kurul kararıyla açıklanabilir.', 'Çalışanlar dâhil hiç kimse bilgi talep edemez.', 'Yalnızca yazılı rıza ile üçüncü kişilere verilir.'],
  '4982 sayılı Kanun m. 25 uyarınca kamuoyunu ilgilendirmeyen ve sadece kurum personeli ile kurum içi uygulamalara ilişkin düzenlemeler bilgi edinme hakkı kapsamı dışındadır; ancak düzenlemeden etkilenen kurum çalışanlarının bilgi edinme hakları saklıdır.')
Z('4982', BB, 'orta', 'madde', '4982 m. 29', [('4982', '29')],
  'Bu Kanunla erişilen bilgi ve belgeler ticarî amaçla çoğaltılamaz ve kullanılamaz',
  B + 'Kanunla erişilen bilgi ve belgeler hakkında aşağıdakilerden hangisi doğrudur?',
  ['Ticari amaçla çoğaltılamaz ve kullanılamaz.'], ['Serbestçe ticari amaçla çoğaltılabilir.', 'Yalnızca kurumun izniyle satılabilir.', 'Yalnızca yayın kuruluşları ticari amaçla kullanabilir.', 'Bir yıl sonra ticari amaçla kullanılabilir.'],
  '4982 sayılı Kanun m. 29 uyarınca Kanunla erişilen bilgi ve belgeler ticari amaçla çoğaltılamaz ve kullanılamaz.')
Z('4982', BB, 'zor', 'madde', '4982 m. 12', [('4982', '12')],
  'Başvurunun reddedilmesi hâlinde bu kararın gerekçesi ve buna karşı başvuru yolları belirtilir',
  B + 'bilgi edinme başvurusunun reddedilmesi hâlinde cevapta aşağıdakilerden hangileri belirtilir?',
  ['Kararın gerekçesi ve buna karşı başvuru yolları'], ['Yalnızca kararın dayanağı kanun maddesi', 'Yalnızca itiraz süresi', 'Başvuru sahibine verilecek idari para cezası', 'Yalnızca karara imza atan görevlinin adı'],
  '4982 sayılı Kanun m. 12 uyarınca başvurunun reddedilmesi hâlinde kararın gerekçesi ve buna karşı başvuru yolları belirtilir.')

if HATALAR:
    for h in HATALAR: print('HATA', h)
else:
    print(len(L), 'soru, toplam', kaydet(L))
