import json
OUT = 'D:/657astro/src/data/gys-sorular-uds-konu.json'
URL = 'https://pgm.adalet.gov.tr/Home/SayfaDetay/2025-yili-unvan-degisikligi-yazili-sinav-ilani20082025013447'
L = []
def Q(bolum, madde, seviye, soru, dogru, yanlis, aciklama):
    n = sum(1 for q in L if q['bolum'] == bolum) + 1
    L.append({'id': 'uds-konu-%s-%03d' % (bolum.split(':')[1], len(L) + 1), 'kanun': 'uds', 'bolum': bolum, 'seviye': seviye,
              'tur': 'kavram', 'madde': madde, 'surum': '2025-08-20', 'kaynak': madde + ' (' + URL + ')', 'mevzuatUrl': URL,
              'soru': soru, 'dogru': [dogru], 'yanlis': yanlis, 'aciklama': aciklama, 'guven': 90})

EE = 'uds:muh-ee'
Q(EE, 'Yüksek gerilim · korona olayı', 'orta', 'Yüksek gerilim iletim hatlarında görülen korona olayı aşağıdakilerden hangisidir?',
  'İletken yüzeyindeki elektrik alan şiddetinin havanın dielektrik dayanımını aşması sonucu iletken çevresinde havanın kısmen iyonlaşması',
  ['İletkenin aşırı akım nedeniyle ısınarak erimesi', 'Faz iletkeninin doğrudan toprakla teması sonucu oluşan kısa devre', 'İki faz iletkeninin rüzgârla birbirine çarpması', 'Transformatör nüvesinde oluşan histerezis kaybı'],
  'Korona, iletken yüzeyinde elektrik alan şiddeti havanın dielektrik dayanımını aştığında iletken çevresinde havanın kısmi iyonlaşmasıdır; güç kaybına, radyo parazitine ve işitilebilir gürültüye yol açar.')
Q(EE, 'Yüksek gerilim · parafudr', 'kolay', 'Yüksek gerilim tesislerinde parafudrun (ani aşırı gerilim koruma elemanı) temel görevi aşağıdakilerden hangisidir?',
  'Yıldırım ve anahtarlama kaynaklı geçici aşırı gerilimleri toprağa ileterek teçhizatı korumak',
  ['Hattaki gerilimi sürekli olarak yükseltmek', 'Güç faktörünü düzeltmek', 'Hat akımını sabit tutmak', 'Frekansı kararlı hâle getirmek'],
  'Parafudr, normal işletme geriliminde yüksek empedanslı kalır; geçici aşırı gerilimlerde iletime geçerek akımı toprağa aktarır ve yalıtımı korur.')
Q(EE, 'Yüksek gerilim · izolatör zinciri', 'zor', 'Yüksek gerilim hatlarında askı izolatör zincirinde gerilim dağılımı için aşağıdakilerden hangisi doğrudur?',
  'Gerilim zincir boyunca eşit dağılmaz; iletkene en yakın izolatör elemanı en yüksek gerilimi taşır',
  ['Gerilim tüm elemanlara tam eşit dağılır', 'En yüksek gerilimi travers tarafındaki eleman taşır', 'Gerilim yalnızca ortadaki elemanda toplanır', 'Zincirdeki eleman sayısı gerilim dağılımını hiç etkilemez'],
  'İzolatör elemanlarının toprağa ve iletkene karşı kaçak kapasiteleri nedeniyle gerilim eşit dağılmaz; iletkene en yakın eleman en çok zorlanır, bu nedenle gerilim dağılımını düzeltmek için halka ve koruma boynuzu kullanılır.')
Q(EE, 'Elektrik makineleri · asenkron motor kayması', 'orta', 'Senkron hızı 1500 dev/dk olan bir asenkron motorun rotoru 1440 dev/dk ile dönmektedir. Bu motorun kayması yüzde kaçtır?',
  '%4', ['%2', '%3', '%6', '%40'],
  'Kayma s = (ns − n) / ns = (1500 − 1440) / 1500 = 0,04 yani %4 olur.')
Q(EE, 'Elektrik makineleri · transformatör', 'kolay', 'Primer sarım sayısı 1000, sekonder sarım sayısı 100 olan ideal bir transformatörün primerine 220 V uygulanırsa sekonder gerilimi kaç volt olur?',
  '22 V', ['2,2 V', '220 V', '2200 V', '110 V'],
  'İdeal transformatörde U1/U2 = N1/N2 olduğundan U2 = 220 × 100 / 1000 = 22 V olur.')
Q(EE, 'Elektrik makineleri · seri uyarmalı DA motoru', 'orta', 'Seri uyarmalı bir doğru akım motoru yüksüz çalıştırılırsa aşağıdakilerden hangisi gerçekleşir?',
  'Hız tehlikeli ölçüde artar ve motor kaçabilir',
  ['Motor durur', 'Hız sabit kalır', 'Akım sonsuza çıkar ve motor sıfır hızda döner', 'Sargılar yalıtkan hâle gelir'],
  'Yüksüz çalışmada armatür akımı ve dolayısıyla uyarma akısı çok azalır; hız ters orantılı olarak çok yükselir. Bu nedenle seri motorlar yüksüz bırakılmaz.')
Q(EE, 'Güç elektroniği · köprü doğrultucu', 'kolay', 'Tek fazlı tam dalga kontrolsüz köprü doğrultucuda kaç adet diyot kullanılır?',
  '4', ['1', '2', '3', '6'],
  'Tek fazlı tam dalga köprü doğrultucuda dört diyot, her yarım periyotta ikişer diyot iletimde olacak biçimde köprü şeklinde bağlanır.')
Q(EE, 'Güç elektroniği · tristör', 'orta', 'Bir tristörün iletime geçmesi için aşağıdaki koşullardan hangisi gerekir?',
  'Anot katoda göre pozitif iken gate ucuna uygun bir tetikleme darbesi uygulanması',
  ['Anot katoda göre negatif iken gate ucuna sürekli gerilim verilmesi', 'Yalnızca katot ucuna gerilim uygulanması', 'Gate ucunun toprağa bağlanması', 'Anot ile katodun kısa devre edilmesi'],
  'Tristör ileri yönde kutuplanmışken (anot pozitif) gate darbesiyle iletime geçer; iletime geçtikten sonra tutma akımının altına düşmedikçe gate sinyali olmasa da iletimde kalır.')
Q(EE, 'Güç elektroniği · konvertör türleri', 'orta', 'Bir doğru gerilimi farklı değerde bir doğru gerilime dönüştüren güç elektroniği devresi aşağıdakilerden hangisidir?',
  'DA-DA konvertör (kıyıcı)', ['Doğrultucu', 'Evirici (inverter)', 'AA-AA gerilim ayarlayıcı', 'Frekans çevirici (cycloconverter)'],
  'Doğrultucu AA’yı DA’ya, evirici DA’yı AA’ya dönüştürür; DA gerilimin seviyesini değiştiren devre DA-DA konvertör (kıyıcı) olarak adlandırılır.')

MI = 'uds:muh-insaat'
Q(MI, 'Yapı teknolojileri · paspayı', 'orta', 'Betonarme elemanlarda paspayı (beton örtü tabakası) bırakılmasının temel amacı aşağıdakilerden hangisidir?',
  'Donatıyı korozyondan ve yangın etkisinden korumak ve donatı ile beton arasındaki aderansı sağlamak',
  ['Betonun priz süresini kısaltmak', 'Eleman ağırlığını artırmak', 'Donatı çapını küçültmek', 'Betonun rengini koruma altına almak'],
  'Paspayı, donatının dış etkilerden (nem, korozyon, yangın) korunmasını ve betonla birlikte çalışmasını sağlayan örtü tabakasıdır.')
Q(MI, 'Yapı teknolojileri · beton kürü', 'kolay', 'Taze beton döküldükten sonra yapılan kür işleminin amacı aşağıdakilerden hangisidir?',
  'Betonun hidratasyonunun sürmesi için yeterli nem ve sıcaklıkta tutulması ve erken dönemde su kaybının önlenmesi',
  ['Betonun hemen kurutularak sertleştirilmesi', 'Betona ek çimento eklenmesi', 'Kalıpların aynı gün sökülmesi', 'Betonun donatıdan ayrılması'],
  'Kür, çimentonun hidratasyonunun tamamlanabilmesi için betonun nemli ve uygun sıcaklıkta tutulmasıdır; yetersiz kür çatlak ve dayanım kaybına yol açar.')
Q(MI, 'Yapı teknolojileri · dıştan ısı yalıtımı', 'orta', 'Yapılarda ısı yalıtımının dış yüzeyde (dıştan yalıtım) uygulanmasının üstün yanı aşağıdakilerden hangisidir?',
  'Isı köprülerini azaltması ve taşıyıcı kütlenin ısıl depolama özelliğinden yararlanılmasını sağlaması',
  ['Taşıyıcı sistemin dayanımını artırması', 'Betonarme donatısına gerek bırakmaması', 'Zemin oturmasını önlemesi', 'Yapının ağırlığını artırması'],
  'Dıştan yalıtımda ısı köprüleri azalır, yapı kütlesi yalıtımın içinde kaldığı için ısıl atalet avantajı sağlanır ve yoğuşma riski düşer.')
Q(MI, 'Şantiye · hakediş', 'kolay', 'İnşaat işlerinde hakediş aşağıdakilerden hangisini ifade eder?',
  'Yüklenicinin belirli bir dönemde gerçekleştirdiği iş miktarına göre ödenecek bedelin hesaplanarak belgelenmesi',
  ['Yapı ruhsatının alınması', 'Zemin etüdünün hazırlanması', 'Şantiyenin kapatılması', 'Proje çiziminin onaylanması'],
  'Hakediş, yüklenicinin yaptığı işlerin yer aldığı iş ilerleme dönemine göre ödenecek bedelin hesaplandığı ödeme belgesidir.')
Q(MI, 'Şantiye · beton vibratörü', 'orta', 'Betonarme döküm sırasında beton vibratörü kullanılmasının amacı aşağıdakilerden hangisidir?',
  'Betonun sıkışmasını sağlayarak içindeki hava boşluklarını gidermek ve donatı çevresini iyi sarmasını sağlamak',
  ['Betonun priz süresini uzatmak', 'Betona su eklemek', 'Betonun renk dağılımını değiştirmek', 'Donatıyı yerinden oynatmak'],
  'Vibratör, taze betonu sıkıştırarak hava boşluklarını giderir; böylece beton daha yoğun ve dayanımlı olur, donatıyı tam sarar.')
Q(MI, 'Şantiye · yüksekte çalışma', 'orta', 'Şantiyede yüksekte çalışmada düşme riskine karşı koruma tedbirleri sıralamasında aşağıdakilerden hangisi önceliklidir?',
  'Korkuluk ve ağ gibi kolektif koruma önlemleri', ['Yalnızca kişisel koruyucu donanım', 'Uyarı levhası asmak', 'Çalışma saatini kısaltmak', 'İşçiyi eğitimsiz çalıştırmak'],
  'İş sağlığı ve güvenliğinde kolektif koruma önlemleri kişisel korunmaya göre önceliklidir; kişisel donanım, kolektif önlemlerin yeterli olmadığı durumlarda tamamlayıcıdır.')
Q(MI, 'Yapı yönetimi · metraj', 'kolay', 'İnşaat işlerinde metraj çalışmasının amacı aşağıdakilerden hangisidir?',
  'İş kalemlerinin miktarlarını (m², m³, kg gibi) hesaplamak',
  ['Zemin taşıma gücünü bulmak', 'İşçi maaşlarını belirlemek', 'İmar planını değiştirmek', 'Binanın deprem bölgesini belirlemek'],
  'Metraj, projeden hareketle yapılacak iş kalemlerinin miktarlarının hesaplanmasıdır; maliyet ve keşif çalışmasının temelini oluşturur.')
Q(MI, 'Yapı yönetimi · birim fiyat', 'orta', 'Birim fiyat aşağıdakilerden hangisini ifade eder?',
  'Bir iş kaleminin birim miktarının malzeme, işçilik, makine, genel gider ve kâr dâhil bedeli',
  ['İşçi ücretleri ile sigorta primleri toplamı', 'Projenin tamamının toplam yüklenici bedeli', 'Arsa ve kamulaştırma bedeli', 'Malzeme nakliye ve depolama gideri'],
  'Birim fiyat, iş kaleminin ölçü birimi başına maliyetini (malzeme, işçilik, makine, genel gider ve kâr) verir; keşif bedeli miktar ile birim fiyatın çarpımından bulunur.')
Q(MI, 'Yapı yönetimi · kritik yol yöntemi', 'zor', 'Kritik yol yöntemine (CPM) göre kritik faaliyetler için aşağıdakilerden hangisi doğrudur?',
  'Bolluk (float) süreleri sıfırdır ve gecikmeleri proje süresini doğrudan uzatır',
  ['Bolluk süreleri en büyüktür', 'Gecikseler de proje süresi değişmez', 'Yalnızca en kısa süren faaliyetlerdir', 'Proje ağında yer almazlar'],
  'Kritik yol, proje süresini belirleyen en uzun faaliyet dizisidir; üzerindeki faaliyetlerin bolluğu sıfırdır, herhangi birindeki gecikme proje bitişini aynı oranda öteler.')

MM = 'uds:mimar'
Q(MM, 'Mimarlık tarihi · Mimar Sinan', 'kolay', 'Mimar Sinan’ın “ustalık eseri” olarak kabul edilen yapı aşağıdakilerden hangisidir?',
  'Edirne Selimiye Camii', ['Şehzade Camii', 'Süleymaniye Camii', 'Sultanahmet Camii', 'Yeşil Cami'],
  'Sinan kendi ifadesiyle Şehzade Camii’ni çıraklık, Süleymaniye’yi kalfalık, Edirne Selimiye’yi ustalık eseri olarak nitelemiştir.')
Q(MM, 'Mimarlık tarihi · Ayasofya', 'orta', 'Bizans döneminde inşa edilen Ayasofya’nın mimarları aşağıdakilerden hangileridir?',
  'Anthemios ve Isidoros', ['Sinan ve Davut Ağa', 'Vitruvius ve Palladio', 'Brunelleschi ve Alberti', 'Mehmet Ağa ve Kasım Ağa'],
  'Ayasofya, İmparator Iustinianos döneminde (532-537) Trallesli Anthemios ve Miletoslu Isidoros tarafından inşa edilmiştir.')
Q(MM, 'Mimarlık tarihi · Gotik mimari', 'orta', 'Aşağıdakilerden hangisi Gotik mimarlığın temel yapısal özelliklerinden biridir?',
  'Sivri kemer, nervürlü tonoz ve uçan payanda', ['Yarım daire kemer ve kalın duvar', 'Kubbeli merkezî plan ve pandantif', 'Düz lentolu kolon sıraları', 'Sadece ahşap taşıyıcı sistem'],
  'Gotik mimaride sivri kemer, nervürlü tonoz ve uçan payanda kullanılarak yapı yükü ince taşıyıcılara aktarılır ve geniş pencere açıklıkları elde edilir.')

SC = 'uds:sosyal-calismaci'
Q(SC, 'Adli sosyal hizmet · sosyal inceleme raporu', 'orta', 'Suça sürüklenen çocuk hakkında yargılama sürecinde hâkime sunulan, çocuğun aile ve çevre koşullarını değerlendiren rapor aşağıdakilerden hangisidir?',
  'Sosyal inceleme raporu', ['Bilirkişi adli tıp raporu', 'Denetim planı raporu', 'Hakediş raporu', 'Sağlık kurulu raporu'],
  '5395 sayılı Kanun uyarınca çocuğun kişisel ve çevresel durumunu değerlendiren sosyal inceleme raporu, adli sosyal hizmetin temel çıktılarından biridir.')
Q(SC, 'Adli sosyal hizmet · savunuculuk rolü', 'orta', 'Sosyal çalışmacının adli süreçte savunuculuk rolü aşağıdakilerden hangisini ifade eder?',
  'Bireyin hak ve çıkarlarını gözetip kurumlar nezdinde temsil edilmesini ve haklarına erişmesini sağlamak',
  ['Bireyin yerine karar vermek', 'Yargılama sonucunu belirlemek', 'Bireyin bilgilerini üçüncü kişilerle paylaşmak', 'Sadece rapor yazmak'],
  'Savunuculuk, danışanın hakları ve kaynaklara erişimi için kurum ve karar vericiler nezdinde çaba göstermek anlamına gelir.')
Q(SC, 'Adli sosyal hizmet · mağdur ile çalışma', 'orta', 'Suç mağduru ile çalışan sosyal çalışmacı için aşağıdaki yaklaşımlardan hangisi doğrudur?',
  'Mağdurun güvenliğini ve gizliliğini gözeterek ikincil mağduriyeti önleyecek biçimde destek sağlamak',
  ['Olay ayrıntılarını tekrar tekrar sorgulamak', 'Mağdurun bilgisini haber verme amacıyla basınla paylaşmak', 'Mağduru süreçten dışlamak', 'Failin tarafında yer almak'],
  'Mağdurla çalışmada güvenlik, gizlilik ve ikincil mağduriyetin önlenmesi esastır; destek hizmeti mağdurun ihtiyaçlarına göre planlanır.')

PS = 'uds:psikolog'
Q(PS, 'Kişilik kuramları · Freud', 'kolay', 'Freud’un yapısal kişilik kuramında haz ilkesine göre çalışan yapı aşağıdakilerden hangisidir?',
  'İd', ['Ego', 'Süperego', 'Persona', 'Kolektif bilinçdışı'],
  'İd, doğuştan gelen dürtülerin kaynağıdır ve haz ilkesine göre çalışır; ego gerçeklik ilkesine, süperego ahlak ilkesine göre işler.')
Q(PS, 'Kişilik kuramları · Maslow', 'kolay', 'Maslow’un ihtiyaçlar hiyerarşisinde en üst basamakta yer alan ihtiyaç aşağıdakilerden hangisidir?',
  'Kendini gerçekleştirme', ['Fizyolojik ihtiyaçlar', 'Güvenlik ihtiyacı', 'Ait olma ve sevgi', 'Saygınlık'],
  'Maslow’un piramidinde alttan üste sırasıyla fizyolojik, güvenlik, ait olma, saygınlık ve kendini gerçekleştirme ihtiyaçları yer alır.')
Q(PS, 'Kişilik kuramları · Eysenck', 'orta', 'Eysenck’in kişilik kuramında yer alan temel boyutlar aşağıdakilerden hangisinde doğru verilmiştir?',
  'Dışa dönüklük, nörotisizm ve psikotisizm', ['İd, ego ve süperego', 'Açıklık, sorumluluk ve uyumluluk yalnızca', 'Fizyolojik, güvenlik ve ait olma', 'Sezgi, duyum ve düşünme'],
  'Eysenck kişiliği dışa dönüklük-içe dönüklük, nörotisizm ve psikotisizm boyutlarıyla tanımlar.')

PE = 'uds:pedagog'
Q(PE, 'Meslek etiği · gizlilik', 'kolay', 'Psikolojik danışma ve rehberlik mesleğinde gizlilik ilkesi ile ilgili aşağıdakilerden hangisi doğrudur?',
  'Danışan bilgileri izinsiz paylaşılmaz; zarar riski gibi sınırlı istisnalar vardır',
  ['Danışan bilgileri kurumda herkesle paylaşılabilir', 'Gizlilik ilkesi tüm koşullarda sınırsız uygulanır', 'Gizlilik ilkesi çocuk danışanlar için geçerli değildir', 'Danışan bilgileri görüşme sonrası kamuya açılır'],
  'Gizlilik temel etik ilkedir; ancak kişinin kendisine veya başkalarına yönelik ciddi zarar riski ile yasal zorunluluklar gibi sınırlı istisnalar vardır.')
Q(PE, 'Meslek etiği · aydınlatılmış onam', 'orta', 'Psikolojik danışmada aydınlatılmış onam aşağıdakilerden hangisini ifade eder?',
  'Danışanın süreç hakkında bilgilendirilip gönüllü olarak katılmayı kabul etmesi',
  ['Danışanın bilgilendirilmeden sürece alınması', 'Danışmanın danışan adına karar vermesi', 'Aile bireylerinin danışan adına karar vermesi', 'Görüşme kayıtlarının üçüncü kişilerle paylaşılması'],
  'Aydınlatılmış onam, danışanın süreç hakkında yeterli bilgiyi aldıktan sonra özgür iradesiyle katılmayı kabul etmesidir.')
Q(PE, 'Meslek etiği · çifte ilişki', 'orta', 'Psikolojik danışmada çifte ilişki (dual relationship) aşağıdakilerden hangisidir?',
  'Danışmanın danışanla danışma ilişkisi dışında ikinci bir (ticari, kişisel vb.) ilişki kurması ve etik açıdan kaçınılması gereken bir durumdur',
  ['Danışmanın iki danışanla aynı anda görüşmesi', 'Danışanın iki farklı danışmana gitmesi', 'Grup danışmasının iki oturum sürmesi', 'Danışmanın danışana teşekkür etmesi'],
  'Çifte ilişki, tarafsızlığı ve danışanın yararını zedeleyebileceği için etik ilkeler tarafından kaçınılması gereken bir durumdur.')

TI = 'uds:insaat-ortak'
Q(TI, 'Şantiye · aks ve kot', 'kolay', 'İnşaat projelerinde aks çizgilerinin temel işlevi aşağıdakilerden hangisidir?',
  'Kolon ve duvar gibi taşıyıcı elemanların plandaki konumlarını belirleyen referans çizgileri olmak',
  ['Beton sınıfını belirlemek', 'Yapının rengini tanımlamak', 'Zemin tipini sınıflandırmak', 'İşçilik süresini hesaplamak'],
  'Aks çizgileri, taşıyıcı elemanların yerleşimini gösterir; şantiyede aplikasyon ve yerleşimin kontrolü için temel referanstır.')
Q(TI, 'Şantiye · nivelman', 'orta', 'Şantiyede iki nokta arasındaki yükseklik farkını belirlemek için kullanılan alet aşağıdakilerden hangisidir?',
  'Nivo (nivelman aleti)', ['Kumpas', 'Çekiç', 'Mikser', 'Vibratör'],
  'Nivelman aleti ile mira okuması üzerinden noktalar arası kot farkı belirlenir.')
Q(TI, 'Şantiye · kazı güvenliği', 'orta', 'Derin kazılarda göçük riskine karşı alınması gereken temel önlem aşağıdakilerden hangisidir?',
  'Şev açısını zemine uygun seçmek veya iksa (tahkimat) uygulamak', ['Kazıyı hızlandırmak', 'Kazı kenarına ağır malzeme yığmak', 'Kazı çevresini açık bırakmak', 'Kazıyı geceleri yapmak'],
  'Kazı kenarının stabilitesi için uygun şev verilir ya da iksa yapılır; kazı kenarına yük bindirilmez ve çevre güvenlik altına alınır.')

TM = 'uds:makine-ortak'
Q(TM, 'Makine meslek resmi · tolerans sembolleri', 'orta', 'ISO tolerans sisteminde H7/g6 yazımında büyük harf (H) ne ifade eder?',
  'Deliğin tolerans alanını', ['Milin tolerans alanını', 'Yüzey pürüzlülüğünü', 'Malzeme sertliğini', 'Vida adımını'],
  'ISO tolerans sisteminde delik toleransı büyük harf (H), mil toleransı küçük harf (g) ile gösterilir; rakam tolerans derecesini belirtir.')
Q(TM, 'Makine meslek resmi · montaj resmi', 'kolay', 'Makine meslek resminde montaj resminin temel özelliği aşağıdakilerden hangisidir?',
  'Parçaların konumunu gösterir ve parça listesiyle numaralarla eşleştirilir',
  ['Tek bir parçanın imalat ölçülerini verir', 'Parçaların renklendirilmiş sunumunu verir', 'Malzemenin kimyasal bileşimini verir', 'Parçaların yüzey işleme tablosunu verir'],
  'Montaj resmi, tüm parçaların birleşik konumunu gösterir; parçalar numaralandırılır ve parça listesi ile eşleştirilir.')
Q(TM, 'Makine meslek resmi · yüzey pürüzlülüğü', 'orta', 'Teknik resimde yüzey pürüzlülüğü için en yaygın kullanılan ortalama parametre sembolü aşağıdakilerden hangisidir?',
  'Ra', ['Rm', 'Re', 'Rp', 'Rt yalnızca'],
  'Ra, yüzey profilinin ortalama sapmasıdır ve yüzey pürüzlülüğü için en yaygın parametredir.')
Q(TM, 'Bilgisayar destekli tasarım · extrude', 'kolay', 'Üç boyutlu CAD yazılımlarında Extrude (çıkıntı/uzatma) komutu ne yapar?',
  'İki boyutlu bir eskiz profilini belirli bir mesafe boyunca uzatarak üç boyutlu katı model oluşturur',
  ['Modeli siler', 'Modelin rengini değiştirir', 'Çizimi yazdırır', 'Dosyayı sıkıştırır'],
  'Extrude, kapalı bir 2B profili seçilen yönde belirli mesafe uzatarak 3B katı model oluşturur.')
Q(TM, 'Bilgisayar destekli tasarım · offset', 'kolay', 'Bilgisayar destekli çizim yazılımlarında “offset” komutunun işlevi aşağıdakilerden hangisidir?',
  'Nesnenin paralel kopyasını belirli mesafede oluşturmak', ['Nesneyi silmek', 'Nesneyi doksan derece döndürmek', 'Nesnenin ölçeğini değiştirmek', 'Çizimi dosyaya kaydetmek'],
  'OFFSET komutu, seçilen çizgi, yay veya çokgenin belirtilen mesafede paralel bir kopyasını üretir.')
Q(TM, 'Bilgisayar destekli tasarım · katman', 'kolay', 'CAD çizimlerinde katman (layer) kullanmanın temel yararı aşağıdakilerden hangisidir?',
  'Çizim nesnelerini renk, çizgi tipi ve görünürlük bakımından gruplandırarak yönetmek', ['Dosya boyutunu sıfırlamak', 'Çizimi otomatik silmek', 'Ölçüleri yok saymak', 'Çiziciyi kapatmak'],
  'Katmanlar nesneleri gruplayıp renk, çizgi tipi ve görünürlük gibi özellikleri topluca yönetmeyi sağlar.')
Q(TM, 'Bilgisayar destekli üretim · G kodu', 'orta', 'CNC programlamada G00 kodu aşağıdakilerden hangisini ifade eder?',
  'Hızlı konumlandırma (kesme yapmadan hızlı hareket)', ['Doğrusal kesme ilerlemesi', 'Saat yönünde dairesel enterpolasyon', 'Program sonu', 'Soğutma sıvısını açma'],
  'G00 hızlı konumlandırmadır; G01 doğrusal kesme ilerlemesi, G02 saat yönünde dairesel enterpolasyondur.')
Q(TM, 'Bilgisayar destekli üretim · M03', 'orta', 'CNC programlamada M03 kodu aşağıdakilerden hangisini ifade eder?',
  'Milin saat yönünde dönmeye başlaması', ['Milin saat yönünün tersine dönmesi', 'Programın sonlanması', 'Soğutma sıvısının kapanması', 'Takım değiştirme'],
  'M03 mili saat yönünde döndürür; M04 saat yönünün tersine döndürür, M05 mili durdurur.')
Q(TM, 'Bilgisayar destekli üretim · CAM', 'orta', 'CAM yazılımının temel işlevi aşağıdakilerden hangisidir?',
  'Tasarım modelinden takım yolu üreterek CNC tezgâhının çalıştıracağı programı hazırlamak', ['Sadece sunum hazırlamak', 'Elektrik şebekesini yönetmek', 'Muhasebe kaydı tutmak', 'Fotoğraf düzenlemek'],
  'CAM, CAD modelinden takım yolları ve G kodu üreterek CNC üretimini hazırlar.')

json.dump(L, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(len(L), 'soru yazıldı')
