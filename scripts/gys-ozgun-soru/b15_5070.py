import yapi
yapi.TAG = 'b15'
from yapi import *
L = []
def Z(kod, bolum, *a, **k): L.append(Q(kod, bolum, *a, **k))
K = '5070 sayılı Elektronik İmza Kanunu’na göre, '
B = '5070:e-imza'
def S(seviye, madde, n, alinti, soru, dogru, yanlis, acik):
    Z('5070', B, seviye, 'madde', '5070 s.K. m.' + madde, [('5070', n)], alinti, K + soru, dogru, yanlis, '5070 s.K. m.' + madde + ' uyarınca ' + acik)

S('kolay','1','1','Bu Kanunun amacı, elektronik imzanın hukukî ve teknik yönleri ile kullanımına ilişkin esasları düzenlemektir',
  'Kanunun amacı aşağıdakilerden hangisidir?', ['Elektronik imzanın hukuki ve teknik yönleri ile kullanımına ilişkin esasları düzenlemek'],
  ['Kişisel verilerin korunmasına ilişkin esasları düzenlemek','Elektronik ticaretin vergilendirilmesini düzenlemek','Bilgi edinme hakkının kullanımını düzenlemek','Elektronik haberleşme şebekelerinin kurulmasını düzenlemek'],
  'Kanunun amacı elektronik imzanın hukuki ve teknik yönleri ile kullanımına ilişkin esasları düzenlemektir.')
S('kolay','2','2','Bu Kanun, elektronik imzanın hukukî yapısını, elektronik sertifika hizmet sağlayıcılarının faaliyetlerini ve her alanda elektronik imzanın kullanımına ilişkin işlemleri kapsar',
  'Kanun aşağıdakilerden hangisini kapsar?', ['Elektronik sertifika hizmet sağlayıcılarının faaliyetlerini'],
  ['Elektronik postaların saklanma sürelerini','Kişisel verilerin yurt dışına aktarılmasını','Bilişim suçlarının soruşturulmasını','Elektronik ticaret sitelerinin vergilendirilmesini'],
  'Kanun, elektronik imzanın hukuki yapısını, elektronik sertifika hizmet sağlayıcılarının faaliyetlerini ve her alanda elektronik imzanın kullanımına ilişkin işlemleri kapsar.')
S('orta','3','3','Elektronik imza: Başka bir elektronik veriye eklenen veya elektronik veriyle mantıksal bağlantısı bulunan ve kimlik doğrulama amacıyla kullanılan elektronik veriyi',
  'elektronik imza nasıl tanımlanır?', ['Başka bir elektronik veriye eklenen veya onunla mantıksal bağlantısı bulunan ve kimlik doğrulama amacıyla kullanılan elektronik veri'],
  ['Kâğıt belgenin tarayıcıyla dijital ortama aktarılmış görüntüsü','Elektronik postanın gönderildiği tarihi gösteren kayıt','İmza sahibinin parmak izinin elektronik ortamda saklanması','Bir internet sitesine girişte kullanılan kullanıcı adı'],
  'elektronik imza, başka bir elektronik veriye eklenen veya onunla mantıksal bağlantısı bulunan ve kimlik doğrulama amacıyla kullanılan elektronik veridir.')
S('orta','3','3','İmza sahibi: Elektronik imza oluşturmak amacıyla bir imza oluşturma aracını kullanan gerçek kişiyi',
  'imza sahibi kimdir?', ['Elektronik imza oluşturmak amacıyla bir imza oluşturma aracını kullanan gerçek kişi'],
  ['Elektronik sertifikayı düzenleyen sertifika hizmet sağlayıcısı','Elektronik imzayı doğrulayan kamu kurumu','İmza oluşturma aracını üreten tüzel kişi','Elektronik sertifikaları denetleyen Kurum'],
  'imza sahibi, elektronik imza oluşturmak amacıyla bir imza oluşturma aracını kullanan gerçek kişidir.')
S('orta','4','4','Münhasıran imza sahibine bağlı olan',
  'aşağıdakilerden hangisi güvenli elektronik imzanın özelliklerinden biri değildir?', ['Yalnızca kamu kurumlarınca oluşturulabilmesi'],
  ['Münhasıran imza sahibine bağlı olması','Sadece imza sahibinin tasarrufunda bulunan güvenli elektronik imza oluşturma aracı ile oluşturulması','Nitelikli elektronik sertifikaya dayanarak imza sahibinin kimliğinin tespitini sağlaması','İmzalanmış elektronik veride sonradan değişiklik yapılıp yapılmadığının tespitini sağlaması'],
  'güvenli elektronik imza münhasıran imza sahibine bağlıdır, onun tasarrufundaki güvenli araçla oluşturulur, nitelikli sertifikayla kimliği tespit eder ve verideki değişikliğin tespitini sağlar; yalnızca kamu kurumlarınca oluşturulması şartı yoktur.')
S('kolay','5','5','Güvenli elektronik imza, elle atılan imza ile aynı hukukî sonucu doğurur',
  'güvenli elektronik imzanın hukuki sonucu aşağıdakilerden hangisidir?', ['Elle atılan imza ile aynı hukuki sonucu doğurur'],
  ['Yalnızca delil başlangıcı sayılır','Yalnızca ticari işlemlerde geçerlidir','Noter onayı olmadıkça geçerli olmaz','Elle atılan imzadan daha düşük delil değeri taşır'],
  'güvenli elektronik imza elle atılan imza ile aynı hukuki sonucu doğurur.')
S('zor','5','5','Kanunların resmî şekle veya özel bir merasime tabi tuttuğu hukukî işlemler ile banka teminat mektupları ve Türkiye’de yerleşik sigorta şirketleri tarafından düzenlenen kefalet senetleri dışındaki teminat sözleşmeleri, güvenli elektronik imza ile gerçekleştirilemez',
  'aşağıdakilerden hangisi güvenli elektronik imza ile gerçekleştirilebilir?', ['Banka teminat mektubu'],
  ['Kanunun resmî şekle tabi tuttuğu bir hukuki işlem','Kanunun özel bir merasime tabi tuttuğu hukuki işlem','Banka teminat mektupları ve sigorta şirketi kefalet senetleri dışındaki teminat sözleşmeleri','Resmî şekle tabi taşınmaz satış vaadi sözleşmesi'],
  'resmî şekle veya özel merasime tabi işlemler ile banka teminat mektupları ve sigorta şirketi kefalet senetleri dışındaki teminat sözleşmeleri güvenli elektronik imza ile yapılamaz; banka teminat mektubu bu yasağın dışındadır.')
S('orta','6','6','İmzalanacak verinin imza sahibi dışında değiştirilememesini ve bu verinin imza sahibi tarafından imzanın oluşturulmasından önce görülebilmesini',
  'güvenli elektronik imza oluşturma araçlarının sağlaması gereken hususlardan biri aşağıdakilerden hangisidir?', ['İmzalanacak verinin imza sahibi dışında değiştirilememesi ve imzadan önce imza sahibi tarafından görülebilmesi'],
  ['İmzalanan verinin Kuruma otomatik olarak gönderilmesi','İmza oluşturma verilerinin sertifika hizmet sağlayıcısında yedeklenmesi','İmzalanan verinin üçüncü kişilerce görülebilmesi','İmza oluşturma verilerinin araç dışına çıkarılabilmesi'],
  'güvenli imza oluşturma araçları, imzalanacak verinin imza sahibi dışında değiştirilememesini ve imzadan önce imza sahibince görülebilmesini sağlar.')
S('orta','6','6','Üzerinde kayıtlı olan elektronik imza oluşturma verilerinin araç dışına hiçbir biçimde çıkarılamamasını ve gizliliğini',
  'güvenli elektronik imza oluşturma araçlarında imza oluşturma verileri bakımından aşağıdakilerden hangisi aranır?', ['Araç dışına hiçbir biçimde çıkarılamaması ve gizliliğinin sağlanması'],
  ['Sertifika hizmet sağlayıcısına kopyasının verilmesi','Gerektiğinde üçüncü kişilerce kullanılabilmesi','Yılda bir yenilenmesi','Kurumun veri tabanında saklanması'],
  'güvenli imza oluşturma araçlarında imza oluşturma verilerinin araç dışına hiçbir biçimde çıkarılamaması ve gizliliği aranır.')
S('orta','8','8','Elektronik sertifika hizmet sağlayıcısı, Kuruma yapacağı bildirimden iki ay sonra faaliyete geçer',
  'elektronik sertifika hizmet sağlayıcısı, Kuruma yapacağı bildirimden ne kadar sonra faaliyete geçer?', ['İki ay'],
  ['Bir ay','Üç ay','Altı ay','On beş gün'],
  'elektronik sertifika hizmet sağlayıcısı Kuruma yapacağı bildirimden iki ay sonra faaliyete geçer.')
S('kolay','8','8','Elektronik sertifika hizmet sağlayıcısı, elektronik sertifika, zaman damgası ve elektronik imzalarla ilgili hizmetleri sağlayan kamu kurum ve kuruluşları ile gerçek veya özel hukuk tüzel kişilerdir',
  'elektronik sertifika hizmet sağlayıcısı aşağıdakilerden hangisidir?', ['Elektronik sertifika, zaman damgası ve elektronik imzalarla ilgili hizmetleri sağlayan kamu kurum ve kuruluşları ile gerçek veya özel hukuk tüzel kişileri'],
  ['Yalnızca Bilgi Teknolojileri ve İletişim Kurumu','Yalnızca bankalar','Yalnızca noterlikler','Yalnızca Adalet Bakanlığı'],
  'elektronik sertifika hizmet sağlayıcısı; elektronik sertifika, zaman damgası ve elektronik imzalarla ilgili hizmetleri sağlayan kamu kurum ve kuruluşları ile gerçek veya özel hukuk tüzel kişileridir.')
S('orta','9','9','Sertifikanın "nitelikli elektronik sertifika" olduğuna dair bir ibarenin',
  'nitelikli elektronik sertifikada aşağıdakilerden hangisi bulunmak zorundadır?', ['Sertifikanın "nitelikli elektronik sertifika" olduğuna dair bir ibare'],
  ['İmza sahibinin banka hesap numarası','İmza sahibinin medeni hâli','İmza sahibinin vergi dairesi','İmza sahibinin mesleki unvanının zorunlu olarak yazılması'],
  'nitelikli elektronik sertifikada sertifikanın nitelikli elektronik sertifika olduğuna dair bir ibare bulunur; meslekî bilgiler ise ancak sertifika sahibi talep ederse yer alır.')
S('zor','9','9','Sertifika sahibi talep ederse meslekî veya diğer kişisel bilgilerinin',
  'nitelikli elektronik sertifikaya, sertifika sahibinin talep etmesi hâlinde yazılan bilgi aşağıdakilerden hangisidir?', ['Meslekî veya diğer kişisel bilgileri'],
  ['Sertifikanın seri numarası','Sertifika hizmet sağlayıcısının kimlik bilgileri','Sertifikanın geçerlilik süresinin başlangıç ve bitiş tarihleri','İmza doğrulama verisi'],
  'seri numarası, hizmet sağlayıcının kimliği, geçerlilik süresi ve imza doğrulama verisi zorunlu içeriktir; meslekî veya diğer kişisel bilgiler yalnızca sertifika sahibi talep ederse yazılır.')
S('orta','10','10','Nitelikli sertifika verdiği kişilerin kimliğini resmî belgelere göre veya Türkiye Cumhuriyeti kimlik kartı vasıtasıyla uzaktan güvenilir bir biçimde tespit etmekle',
  'elektronik sertifika hizmet sağlayıcısı, nitelikli sertifika verdiği kişilerin kimliğini nasıl tespit eder?', ['Resmî belgelere göre veya Türkiye Cumhuriyeti kimlik kartı vasıtasıyla uzaktan güvenilir bir biçimde'],
  ['Yalnızca kişinin beyanına göre','Yalnızca iki tanığın bildirimine göre','Yalnızca noter onaylı vekâletnameye göre','Yalnızca ödeme belgesine göre'],
  'sertifika hizmet sağlayıcısı kimliği resmî belgelere göre veya Türkiye Cumhuriyeti kimlik kartı vasıtasıyla uzaktan güvenilir biçimde tespit etmekle yükümlüdür.')
S('orta','11','11','Nitelikli elektronik sertifika sahibinin fiil ehliyetinin sınırlandığının, iflâsının veya gaipliğinin ya da ölümünün öğrenilmesi',
  'sertifika hizmet sağlayıcısı aşağıdaki hâllerden hangisinde nitelikli elektronik sertifikayı derhâl iptal eder?', ['Sertifika sahibinin fiil ehliyetinin sınırlandığının öğrenilmesi'],
  ['Sertifika sahibinin adres değiştirmesi','Sertifika sahibinin başka bir şehre taşınması','Sertifika sahibinin mesleğini değiştirmesi','Sertifika sahibinin yeni bir sertifika talep etmesi'],
  'sertifika sahibinin talebi, veri tabanındaki bilgilerin sahte ya da yanlış çıkması veya değişmesi, fiil ehliyetinin sınırlandığı, iflası, gaipliği ya da ölümünün öğrenilmesi hâllerinde sertifika derhâl iptal edilir.')
S('kolay','11','11','Nitelikli elektronik sertifika sahibinin talebi',
  'aşağıdakilerden hangisi nitelikli elektronik sertifikanın iptal nedenlerinden biridir?', ['Nitelikli elektronik sertifika sahibinin talebi'],
  ['Sertifika sahibinin yurt dışına çıkması','Sertifika sahibinin başka bir kuruma geçmesi','Sertifika sahibinin telefon numarasını değiştirmesi','Sertifikanın hiç kullanılmamış olması'],
  'sertifika sahibinin talebi iptal nedenidir; yurt dışına çıkma, kurum değiştirme ya da kullanılmama iptal nedeni değildir.')
S('orta','12','12','Elektronik sertifika talep eden kişiden, elektronik sertifika vermek için gerekli bilgiler hariç bilgi talep edemez ve bu bilgileri kişinin rızası dışında elde edemez',
  'elektronik sertifika hizmet sağlayıcısı sertifika talep eden kişiden hangi bilgileri isteyebilir?', ['Yalnızca elektronik sertifika vermek için gerekli bilgileri'],
  ['Kişinin tüm mal varlığı bilgilerini','Kişinin sağlık bilgilerini','Kişinin aile bireylerinin bilgilerini','Hizmet sağlayıcının gerekli gördüğü her bilgiyi'],
  'hizmet sağlayıcı, sertifika vermek için gerekli bilgiler hariç bilgi talep edemez ve bunları kişinin rızası dışında elde edemez.')
S('orta','13','13','Elektronik sertifika hizmet sağlayıcısı kusursuzluğunu ispat ettiği takdirde tazminat ödeme yükümlülüğü doğmaz',
  'elektronik sertifika hizmet sağlayıcısının tazminat yükümlülüğü hangi durumda doğmaz?', ['Kusursuzluğunu ispat ettiği takdirde'],
  ['Zarar gören üçüncü kişi olduğu takdirde','Zarar bir çalışanının davranışından kaynaklandığı takdirde','Zarar yabancı sertifikadan doğduğu takdirde','Kuruma bildirimde bulunduğu takdirde'],
  'hizmet sağlayıcı kusursuzluğunu ispat ederse tazminat ödeme yükümlülüğü doğmaz.')
S('orta','14','14','Yabancı bir ülkede kurulu bir elektronik sertifika hizmet sağlayıcısı tarafından verilen elektronik sertifikaların hukukî sonuçları milletlerarası anlaşmalarla belirlenir',
  'yabancı bir ülkede kurulu hizmet sağlayıcısının verdiği elektronik sertifikaların hukuki sonuçları nasıl belirlenir?', ['Milletlerarası anlaşmalarla'],
  ['Kurum kararıyla','Bakanlar Kurulu kararıyla','Mahkeme kararıyla','Yönetmelikle'],
  'yabancı sertifikaların hukuki sonuçları milletlerarası anlaşmalarla belirlenir.')
S('orta','15','15','Elektronik sertifika hizmet sağlayıcılarının bu Kanunun uygulanmasına ilişkin faaliyet ve işlemlerinin denetimi Kurumca yerine getirilir',
  'elektronik sertifika hizmet sağlayıcılarının denetimini kim yerine getirir?', ['Kurum'],
  ['Adalet Bakanlığı','Cumhuriyet Başsavcılığı','Sayıştay','Hâkimler ve Savcılar Kurulu'],
  'sertifika hizmet sağlayıcılarının denetimi Kurumca yerine getirilir.')
S('zor','16','16','bir yıldan üç yıla kadar hapis ve elli günden az olmamak üzere adlî para cezasıyla cezalandırılırlar',
  'ilgili kişinin rızası dışında imza oluşturma verisi veya imza oluşturma aracını elde eden, veren, kopyalayan kişilerin cezası aşağıdakilerden hangisidir?', ['Bir yıldan üç yıla kadar hapis ve elli günden az olmamak üzere adli para cezası'],
  ['Altı aydan bir yıla kadar hapis','İki yıldan beş yıla kadar hapis ve yüz günden az olmamak üzere adli para cezası','Üç yıldan beş yıla kadar hapis','Yalnızca idari para cezası'],
  'imza oluşturma verisi veya aracını rıza dışında elde eden, veren, kopyalayan ya da yeniden oluşturanlar bir yıldan üç yıla kadar hapis ve elli günden az olmamak üzere adli para cezasıyla cezalandırılır.')
S('zor','17','17','iki yıldan beş yıla kadar hapis ve yüz günden az olmamak üzere adlî para cezasıyla cezalandırılır',
  'tamamen veya kısmen sahte elektronik sertifika oluşturanların cezası aşağıdakilerden hangisidir?', ['İki yıldan beş yıla kadar hapis ve yüz günden az olmamak üzere adli para cezası'],
  ['Bir yıldan üç yıla kadar hapis ve elli günden az olmamak üzere adli para cezası','Altı aydan iki yıla kadar hapis','Üç yıldan sekiz yıla kadar hapis','Yalnızca adli para cezası'],
  'sahte elektronik sertifika oluşturanlar, sertifikayı taklit veya tahrif edenler ve bilerek kullananlar iki yıldan beş yıla kadar hapis ve yüz günden az olmamak üzere adli para cezasıyla cezalandırılır.')
S('orta','16','16','Yukarıdaki fıkrada belirtilen suçlar elektronik sertifika hizmet sağlayıcısı çalışanları tarafından işlenirse bu cezalar yarısına kadar artırılır',
  'imza oluşturma verilerinin izinsiz kullanımı suçu sertifika hizmet sağlayıcısı çalışanlarınca işlenirse ceza nasıl değişir?', ['Yarısına kadar artırılır'],
  ['Üçte biri oranında artırılır','İki katına çıkarılır','Üçte biri oranında indirilir','Değişmez'],
  'suç sertifika hizmet sağlayıcısı çalışanlarınca işlenirse ceza yarısına kadar artırılır.')
S('zor','18','18','10 uncu maddesindeki yükümlülüklerinden herhangi birini yerine getirmeyen elektronik sertifika hizmet sağlayıcısına onbeşbin Türk Lirasından otuzbin Türk Lirasına kadar',
  '10. maddedeki yükümlülüklerinden birini yerine getirmeyen elektronik sertifika hizmet sağlayıcısına verilecek idari para cezası kaç Türk Lirasıdır?', ['On beş bin liradan otuz bin liraya kadar'],
  ['On iki bin liradan yirmi bin liraya kadar','Beş bin liradan on bin liraya kadar','Otuz bin liradan elli bin liraya kadar','Yirmi bin liradan kırk bin liraya kadar'],
  '10. maddedeki yükümlülüklerden birini yerine getirmeyen hizmet sağlayıcıya on beş bin liradan otuz bin liraya kadar idari para cezası verilir.')
S('zor','18','18','11 inci maddesindeki yükümlülüklerden herhangi birini yerine getirmeyen elektronik sertifika hizmet sağlayıcısına onikibin Türk Lirasından yirmibin Türk Lirasına kadar',
  '11. maddedeki yükümlülüklerden birini yerine getirmeyen elektronik sertifika hizmet sağlayıcısına verilecek idari para cezası kaç Türk Lirasıdır?', ['On iki bin liradan yirmi bin liraya kadar'],
  ['On beş bin liradan otuz bin liraya kadar','Beş bin liradan on bin liraya kadar','Otuz bin liradan elli bin liraya kadar','Yirmi bin liradan kırk bin liraya kadar'],
  '11. maddedeki yükümlülüklerden birini yerine getirmeyen hizmet sağlayıcıya on iki bin liradan yirmi bin liraya kadar idari para cezası verilir.')
S('zor','19','19','İdarî para cezasını gerektiren eylemlerin işlendikleri tarihten itibaren geriye doğru üç yıl içinde üçüncü kez işlenmesi hâlinde Kurum tarafından elektronik sertifika hizmet sağlayıcısı tüzel kişinin faaliyet izninin iptaline karar verilir',
  'idari para cezasını gerektiren eylemlerin geriye doğru kaç yıl içinde üçüncü kez işlenmesi hâlinde hizmet sağlayıcı tüzel kişinin faaliyet izni iptal edilir?', ['Üç yıl'],
  ['İki yıl','Beş yıl','Bir yıl','On yıl'],
  'eylemlerin işlendikleri tarihten geriye doğru üç yıl içinde üçüncü kez işlenmesi hâlinde Kurum faaliyet izninin iptaline karar verir.')
S('orta','Ek 1','ek-1','Elektronik mühür, başka bir elektronik veriye eklenen veya elektronik veriyle mantıksal bağlantısı bulunan ve mühür sahibinin bilgilerini doğrulama amacıyla kullanılan elektronik veridir',
  'elektronik mühür aşağıdakilerden hangisidir?', ['Mühür sahibinin bilgilerini doğrulama amacıyla kullanılan ve başka bir elektronik veriyle mantıksal bağlantısı bulunan elektronik veri'],
  ['Gerçek kişinin kimliğini doğrulayan elektronik imza türü','Yalnızca noterlerin kullandığı fiziki mühür','Elektronik sertifikaların iptal kaydı','Elektronik verinin zaman damgası'],
  'elektronik mühür, başka bir elektronik veriye eklenen veya onunla mantıksal bağlantısı bulunan ve mühür sahibinin bilgilerini doğrulama amacıyla kullanılan elektronik veridir.')
S('orta','25','25','Bu Kanun yayımı tarihinden altı ay sonra yürürlüğe girer',
  'Kanun yayımı tarihinden ne kadar sonra yürürlüğe girer?', ['Altı ay'],
  ['Yayımı tarihinde','Üç ay','Bir yıl','Otuz gün'],
  'Kanun yayımı tarihinden altı ay sonra yürürlüğe girer.')

if HATALAR:
    for h in HATALAR: print('HATA', h)
else:
    print(len(L), 'soru, toplam', kaydet(L))
