# -*- coding: utf-8 -*-
from gece_g_lib import Q, K

BU = '7201:elektronik'


def uets():
    L = []
    a = L.append
    E = 'Elektronik Tebligat Yönetmeliği’ne göre, '

    a(Q(BU, '7201', 'kolay', 'madde', [('u', 2)], [
        ('u', 2, 'Bu Yönetmelik, Tebligat Kanununun 7/a maddesine dayanılarak hazırlanmıştır.')],
        'Elektronik Tebligat Yönetmeliği, 7201 sayılı Tebligat Kanunu’nun hangi maddesine dayanılarak hazırlanmıştır? '.replace('? ', '?') and
        K('Elektronik Tebligat Yönetmeliği, 7201 sayılı Tebligat Kanunu’nun aşağıdaki maddelerinden hangisine dayanılarak hazırlanmıştır?'),
        ['7/a maddesine'],
        ['5 inci maddesine', '10 uncu maddesine', '21 inci maddesine', '35 inci maddesine', '60 ıncı maddesine', '62 nci maddesine'],
        'Yönetmelik m. 2/1’e göre Elektronik Tebligat Yönetmeliği, Tebligat Kanunu’nun 7/a maddesine dayanılarak hazırlanmıştır.', 'u-dayanak'))

    a(Q(BU, '7201', 'zor', 'madde', [('u', 6, '2')], [
        ('u', 6, 'a) Kamu kurum ve kuruşları ile birlikler için Devlet Teşkilatı Merkezi Kayıt Sisteminde (DETSİS) yer alan benzersiz numara ve sistem bilgileri')],
        E + 'elektronik tebligat adresi alma zorunluluğuna tabi olanların başvurusuna kamu kurum ve kuruluşları ile birlikler için hangi sistemdeki benzersiz numara ve sistem bilgileri eklenir?',
        ['Devlet Teşkilatı Merkezi Kayıt Sisteminde (DETSİS) yer alan benzersiz numara ve sistem bilgileri'],
        ['Merkezi Sicil Kayıt Sistemindeki (MERSİS) numara ve sistem bilgileri', 'Merkezi Nüfus İdaresi Sistemindeki (MERNİS) adres bilgileri', 'Ulusal Yargı Ağı Bilişim Sistemindeki (UYAP) kurum kodu', 'Vergi Dairesi Otomasyon Sistemindeki vergi kimlik numarası', 'Kamu İhale Kurumu Elektronik Kamu Alımları Platformundaki kayıt numarası'],
        'Yönetmelik m. 6/2-a’ya göre kamu kurum ve kuruluşları ile birlikler için DETSİS’te yer alan benzersiz numara ve sistem bilgileri başvuruya eklenir; DETSİS’e kayıtlı olmayanlar için tabi oldukları sistem bilgileri verilir. MERSİS numarası ise MERSİS’e kayıtlı tüzel kişiler için istenir.', 'u-detsis'))

    a(Q(BU, '7201', 'zor', 'madde', [('u', 6, '2')], [
        ('u', 6, 'b) Merkezi Sicil Kayıt Sistemine (MERSİS) kayıtlı tüzel kişiler için MERSİS numarası ve sistem bilgileri, MERSİS’e kayıtlı olmayan tüzel kişiler için tabi oldukları sistem bilgileri.'),
        ('u', 6, 'c) Türk vatandaşı gerçek kişiler için Türkiye Cumhuriyeti kimlik numarası da dâhil olmak üzere kimlik bilgileri; yabancı gerçek kişiler için yabancı kimlik numarası da dâhil olmak üzere kimlik bilgileri.')],
        E + 'elektronik tebligat adresi alma zorunluluğuna tabi olanların başvurusuna eklenecek bilgi ve belgelerle ilgili aşağıdakilerden hangisi ' + '**__yanlıştır?__**',
        ['MERSİS’e kayıtlı tüzel kişiler için yalnızca vergi kimlik numarası verilir; sistem bilgileri istenmez.',
         'Kamu kurum ve kuruluşları ile birlikler için başvuruya MERSİS numarası eklenir.',
         'Yabancı gerçek kişiler için yalnızca pasaport örneğinin noter onaylı tercümesi yeterlidir.'],
        ['MERSİS’e kayıtlı olmayan tüzel kişiler için tabi oldukları sistem bilgileri verilir.',
         'MERSİS’e kayıtlı tüzel kişiler için MERSİS numarası ve sistem bilgileri verilir.',
         'Türk vatandaşı gerçek kişiler için Türkiye Cumhuriyeti kimlik numarası da dâhil olmak üzere kimlik bilgileri verilir.',
         'Yabancı gerçek kişiler için yabancı kimlik numarası da dâhil olmak üzere kimlik bilgileri verilir.',
         'DETSİS’e kayıtlı olmayan kamu kurum ve kuruluşları için tabi oldukları sistem bilgileri verilir.'],
        'Yönetmelik m. 6/2’ye göre MERSİS’e kayıtlı tüzel kişiler için MERSİS numarası ve sistem bilgileri, gerçek kişiler için ise kimlik numarası dâhil kimlik bilgileri istenir. Kamu kurum ve kuruluşları için DETSİS esas alınır.', 'u-mersis'))

    a(Q(BU, '7201', 'orta', 'madde', [('u', 6, '3')], [
        ('u', 6, 'PTT, ikinci fıkrada belirtilenler dışında da bilgi ve belge talep edebilir. Buna ilişkin usul ve esaslar Bakanlığın uygun görüşü alınmak suretiyle PTT tarafından belirlenir.')],
        E + 'elektronik tebligat adresi alma başvurusuna eklenmesi öngörülen bilgi ve belgeler dışında PTT’nin bilgi ve belge talep etmesine ilişkin usul ve esaslar ' + K('kim tarafından belirlenir?'),
        ['Bakanlığın uygun görüşü alınmak suretiyle PTT tarafından belirlenir.'],
        ['PTT’nin görüşü alınmak suretiyle Bakanlık tarafından belirlenir.', 'Cumhurbaşkanlığı genelgesiyle belirlenir.', 'Başvuru sahibinin bağlı olduğu kurum tarafından belirlenir.', 'Tebligat çıkarmaya yetkili makam ve merciler tarafından belirlenir.', 'Bakanlığın görüşü alınmaksızın PTT’nin yönetim kurulunca belirlenir.'],
        'Yönetmelik m. 6/3 uyarınca PTT, ikinci fıkrada belirtilenler dışında da bilgi ve belge talep edebilir; bu usul ve esaslar Bakanlığın uygun görüşü alınmak suretiyle PTT tarafından belirlenir.', 'u-ek-bilgi'))

    a(Q(BU, '7201', 'kolay', 'madde', [('u', 14)], [
        ('u', 14, 'Delil kayıtları, aksi ispat edilmedikçe kesin delil sayılır.')],
        E + 'delil kayıtlarının ispat gücü ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Delil kayıtları, aksi ispat edilmedikçe kesin delil sayılır.'],
        ['Delil kayıtları, her koşulda kesin delil sayılır ve aksi ispat edilemez.', 'Delil kayıtları yalnızca takdiri delil niteliğindedir.', 'Delil kayıtları, ancak muhatabın kabulü hâlinde delil olarak değerlendirilir.', 'Delil kayıtları, mahkemece onaylanmadıkça delil değeri taşımaz.', 'Delil kayıtları yalnızca emare niteliğindedir ve tek başına delil sayılmaz.'],
        'Yönetmelik m. 14/1’e göre delil kayıtları, aksi ispat edilmedikçe kesin delil sayılır. Yani kayıtların aksi ispat edilebilir; ancak bu yapılmadıkça kayıtlar kesin delil değeri taşır.', 'u-ispat'))

    a(Q(BU, '7201', 'orta', 'vaka-yorum', [('u', 16)], [
        ('u', 16, 'Elektronik yolla tebligatın, zorunlu bir sebeple yapılamaması hâlinde Tebligat Kanununda belirtilen diğer usullerle tebligat yapılır.')],
        'Bir tebligat çıkarmaya yetkili merci, tebligatı elektronik yolla göndermiştir; ancak zorunlu bir sebeple elektronik yolla tebligat yapılamamıştır.\nBuna göre, ' + E.lower().replace('elektronik tebligat yönetmeliği’ne göre, ', '') +
        K('bu tebligat bakımından aşağıdakilerden hangisi uygulanır?'),
        ['Tebligat Kanununda belirtilen diğer usullerle tebligat yapılır.'],
        ['Tebligat işlemi iptal edilir ve yeniden elektronik tebligat çıkarılamaz.', 'Tebligat, muhatabın e-Devlet Kapısı hesabına bildirim düşülmesiyle yapılmış sayılır.', 'Tebligat, yalnızca ilanen tebliğ yoluyla yapılır.', 'Tebligat, bir ay sonra kendiliğinden yapılmış sayılır.', 'Tebligat yapılamaması nedeniyle sürecin tamamı PTT tarafından muhatap adına yürütülür.'],
        'Yönetmelik m. 16/1’e göre elektronik yolla tebligatın zorunlu bir sebeple yapılamaması hâlinde Tebligat Kanununda belirtilen diğer usullerle tebligat yapılır.', 'u-yapilamama'))

    a(Q(BU, '7201', 'orta', 'madde', [('u', 18, '1')], [
        ('u', 18, 'Kullanıma kapatılan elektronik tebligat adresine tebligat yapılamaz. Ancak bu adres altı ay süreyle adres sahibinin erişimine açık tutulur.')],
        E + 'kullanıma kapatılan elektronik tebligat adresi ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Adrese tebligat yapılamaz; ancak adres altı ay süreyle adres sahibinin erişimine açık tutulur.'],
        ['Adrese tebligat yapılamaz ve adres, kapatıldığı anda adres sahibinin erişimine kapatılır.', 'Adrese tebligat yapılabilir ve adres bir yıl süreyle adres sahibinin erişimine açık tutulur.', 'Adrese tebligat yapılamaz; adres üç ay süreyle adres sahibinin erişimine açık tutulur.', 'Adrese yalnızca kamu kurumlarınca tebligat yapılabilir ve adres süresiz olarak erişime açık kalır.', 'Adrese tebligat yapılamaz; adres otuz gün süreyle yalnızca PTT’nin erişimine açık tutulur.'],
        'Yönetmelik m. 18/1’e göre kullanıma kapatılan elektronik tebligat adresine tebligat yapılamaz, ancak adres altı ay süreyle adres sahibinin erişimine açık tutulur.', 'u-kapatma'))

    a(Q(BU, '7201', 'zor', 'madde', [('u', 18, '1'), ('u', 18, '2')], [
        ('u', 18, 'Elektronik tebligat adresinin kullanıma kapatıldığı an zaman damgasıyla kayıt altına alınır.'),
        ('u', 18, 'PTT, adres kapatmaya ilişkin talepleri, yedi gün yirmi dört saat esasına göre kesintisiz olarak alır.')],
        E + 'elektronik tebligat adresinin kullanıma kapatıldığı an - - - - kayıt altına alınır; PTT, adres kapatmaya ilişkin talepleri - - - - alır.\n'
        + K('Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?'),
        ['zaman damgasıyla - yedi gün yirmi dört saat esasına göre kesintisiz olarak'],
        ['noter tutanağıyla - yedi gün yirmi dört saat esasına göre kesintisiz olarak', 'zaman damgasıyla - yalnızca resmî çalışma gün ve saatleri içinde', 'zaman damgasıyla - yalnızca iş günlerinde 08.00 ile 17.00 saatleri arasında', 'adres sahibinin imzalı beyanıyla - yalnızca resmî çalışma gün ve saatleri içinde', 'kapatma talebinin tarihi esas alınarak - haftada beş gün'],
        'Yönetmelik m. 18/1 uyarınca kapatıldığı an zaman damgasıyla kayıt altına alınır; m. 18/2 uyarınca PTT, adres kapatmaya ilişkin talepleri yedi gün yirmi dört saat esasına göre kesintisiz olarak alır.', 'u-kapatma-zaman'))

    a(Q(BU, '7201', 'zor', 'capraz-madde', [('u', 18, '1'), ('u', 19, '1'), ('u', 19, '2')], [
        ('u', 18, 'Kullanıma kapatılan elektronik tebligat adresine tebligat yapılamaz.'),
        ('u', 19, '(1) Elektronik tebligat adresi, kapatmaya ilişkin başvurunun yapıldığı tarihten öncesine etkili olacak şekilde kullanıma kapatılamaz.'),
        ('u', 19, '(2) Kullanıma kapatılan elektronik tebligat adresi, farklı bir kullanıcıya tahsis edilemez.')],
        E + 'elektronik tebligat adresinin kapatılması ile ilgili;\n'
        'I. Adres, kapatmaya ilişkin başvurunun yapıldığı tarihten öncesine etkili olacak şekilde kullanıma kapatılabilir.\n'
        'II. Kullanıma kapatılan adres, farklı bir kullanıcıya tahsis edilemez.\n'
        'III. Kullanıma kapatılan adrese tebligat yapılamaz.\n'
        + K('numaralanmış yargılar doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?'),
        ['Y D D'], ['D Y D', 'D D Y', 'Y Y D', 'Y D Y', 'D D D'],
        'Yönetmelik m. 19/1 uyarınca adres, kapatma başvurusunun yapıldığı tarihten öncesine etkili olacak şekilde kapatılamaz (I yanlış). m. 19/2 uyarınca kapatılan adres farklı bir kullanıcıya tahsis edilemez (II doğru); m. 18/1 uyarınca kapatılan adrese tebligat yapılamaz (III doğru).', 'u-kapatma-dy'))

    a(Q(BU, '7201', 'orta', 'madde', [('u', 20, '5')], [
        ('u', 20, '(5) PTT, engelli kişilerin elektronik tebligat işlemlerinden yararlanabilmeleri için mümkün olan çalışmaları yapar.')],
        E + 'engelli kişilerin elektronik tebligat işlemlerinden yararlanabilmeleri bakımından PTT’nin yükümlülüğü ' + K('aşağıdakilerden hangisidir?'),
        ['Yararlanabilmeleri için mümkün olan çalışmaları yapmak'],
        ['Her engelli kişi için ayrı bir elektronik tebligat adresi ücretsiz olarak tahsis etmek', 'Engelli kişilere tebligatı yalnızca PTT şubelerinde teslim etmek', 'Engelli kişileri elektronik tebligat adresi alma zorunluluğundan muaf tutmak', 'Engelli kişilere her tebligat için ayrıca bir PTT personeli görevlendirmek', 'Engelli kişilerden elektronik tebligat ücreti almamak'],
        'Yönetmelik m. 20/5’e göre PTT, engelli kişilerin elektronik tebligat işlemlerinden yararlanabilmeleri için mümkün olan çalışmaları yapar. Metinde ayrı adres tahsisi, muafiyet veya ücret bağışıklığı öngörülmemiştir.', 'u-engelli'))

    a(Q(BU, '7201', 'orta', 'madde', [('u', 23, '2')], [
        ('u', 23, 'Bu personel, konusunda yeterli meslekî deneyime sahip ya da ilgili alanlarda eğitim almış olmak zorundadır.')],
        E + 'PTT’nin bilgi güvenliği, veri tabanı yönetimi, bilgisayar ağları ve veri koruması gibi teknik alanlarda istihdam ettiği veya ettirdiği uzman personelin ' + K('taşıması gereken nitelik aşağıdakilerden hangisidir?'),
        ['Konusunda yeterli meslekî deneyime sahip ya da ilgili alanlarda eğitim almış olmak'],
        ['Hukuk fakültesi mezunu olmak', 'Adalet Bakanlığı personeli olmak', 'En az on yıl PTT bünyesinde görev yapmış olmak', 'Bakanlıkça verilen özel bir sertifikaya sahip olmak', 'Kamu görevlisi statüsünde bulunmak'],
        'Yönetmelik m. 23/2’ye göre PTT, bilgi güvenliği, veri tabanı yönetimi, bilgisayar ağları ve veri koruması gibi teknik alanlarda yeteri kadar uzman personel istihdam eder veya ettirir. Bu personel konusunda yeterli meslekî deneyime sahip ya da ilgili alanlarda eğitim almış olmak zorundadır.', 'u-uzman'))

    a(Q(BU, '7201', 'zor', 'capraz-madde', [('u', 23, '1'), ('u', 23, '2'), ('u', 23, '3')], [
        ('u', 23, 'PTT, UETS’nin güvenliğini ve bu sistemde kayıtlı verilerin muhafazasını sağlayacak her türlü tedbiri alır.'),
        ('u', 23, 'PTT, bilgi güvenliği, veri tabanı yönetimi, bilgisayar ağları ve veri koruması gibi teknik alanlarda yeteri kadar uzman personel istihdam eder veya ettirir.'),
        ('u', 23, '(3) PTT, UETS organizasyon şemasında, istihdam ettiği veya ettirdiği tüm personelin görev tanımını ve dağılımını gösterir.')],
        E + 'UETS’nin güvenliği ile ilgili PTT’nin yükümlülüklerine ilişkin;\n'
        'I. Güvenli sistem ve cihazlar kullanır; bu sistem ve cihazlar ile bunların bulunduğu bina veya alanın korunmasını sağlar.\n'
        'II. Bilgi güvenliği, veri tabanı yönetimi, bilgisayar ağları ve veri koruması gibi teknik alanlarda yeteri kadar uzman personel istihdam eder veya ettirir.\n'
        'III. UETS organizasyon şemasında, yalnızca yönetici konumundaki personelin görev tanımını gösterir.\n'
        + K('numaralanmış ifadelerden hangileri doğrudur?'),
        ['I ve II'], ['Yalnız I', 'Yalnız II', 'Yalnız III', 'I ve III', 'II ve III', 'I, II ve III'],
        'Yönetmelik m. 23/1 uyarınca PTT güvenli sistem ve cihaz kullanır ve bunların bulunduğu bina veya alanın korunmasını sağlar (I doğru); m. 23/2 uyarınca uzman personel istihdam eder veya ettirir (II doğru). m. 23/3 uyarınca organizasyon şemasında istihdam ettiği veya ettirdiği tüm personelin görev tanımını ve dağılımını gösterir; yalnızca yöneticileri değil (III yanlış).', 'u-guvenlik'))

    a(Q(BU, '7201', 'orta', 'capraz-madde', [('u', 24, '2'), ('u', 25, '1')], [
        ('u', 24, '(2) Elektronik tebligat adres rehberine ilişkin usul ve esaslar, Bakanlığın uygun görüşü alınmak suretiyle PTT tarafından belirlenir.'),
        ('u', 25, 'teknik kriterlere ilişkin usul ve esaslar Bakanlık tarafından belirlenir.')],
        E + 'elektronik tebligat adres rehberine ilişkin usul ve esaslar - - - - belirlenir; PTT’nin kullanacağı sistemler ve cihazlar hakkındaki teknik kriterlere ilişkin usul ve esaslar ise - - - - belirlenir.\n'
        + K('Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?'),
        ['Bakanlığın uygun görüşü alınmak suretiyle PTT tarafından - Bakanlık tarafından'],
        ['Bakanlık tarafından - Bakanlığın uygun görüşü alınmak suretiyle PTT tarafından', 'PTT tarafından Bakanlığın görüşü alınmaksızın - Bakanlık tarafından', 'Bakanlık tarafından - PTT tarafından', 'Bakanlığın uygun görüşü alınmak suretiyle PTT tarafından - PTT tarafından', 'Cumhurbaşkanlığı tarafından - Bakanlık tarafından'],
        'Yönetmelik m. 24/2 uyarınca adres rehberine ilişkin usul ve esaslar Bakanlığın uygun görüşü alınmak suretiyle PTT tarafından; m. 25/1 uyarınca PTT’nin kullanacağı sistemler ve cihazlar hakkındaki teknik kriterlere ilişkin usul ve esaslar ise Bakanlık tarafından belirlenir.', 'u-rehber-teknik'))

    a(Q(BU, '7201', 'orta', 'madde', [('u', 24, '1')], [
        ('u', 24, '(1) PTT, elektronik tebligat adreslerine ilişkin bilgileri içerir güncel bir adres rehberi oluşturur ve bu rehberi tebligat çıkarmaya yetkili makam ve mercilerin kullanımına sunar.')],
        E + 'elektronik tebligat adres rehberi ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Güncel adres rehberini PTT oluşturur ve tebligat çıkarmaya yetkili makam ve mercilerin kullanımına sunar.'],
        ['Güncel adres rehberini Bakanlık oluşturur ve PTT’nin kullanımına sunar.', 'Güncel adres rehberini PTT oluşturur ve bu rehber yalnızca Bakanlığın kullanımına sunulur.', 'Adres rehberini her tebligat çıkarmaya yetkili merci kendi sistemi için ayrı ayrı oluşturur.', 'Adres rehberi, adres sahiplerinin rızası aranmaksızın üçüncü kişilerin kullanımına açık tutulur.', 'Adres rehberini muhataplar kendi adreslerini bildirerek oluşturur ve PTT yalnızca saklar.'],
        'Yönetmelik m. 24/1’e göre PTT, elektronik tebligat adreslerine ilişkin bilgileri içerir güncel bir adres rehberi oluşturur ve bu rehberi tebligat çıkarmaya yetkili makam ve mercilerin kullanımına sunar.', 'u-rehber'))

    a(Q(BU, '7201', 'orta', 'madde', [('u', 26, '1')], [
        ('u', 26, 'PTT, UETS’nin yürütülmesi için zorunlu olan hizmetler yanında bu alanla ilgili güvenilir taraf hizmetleri de sunabilir.')],
        E + 'PTT, UETS’nin yürütülmesi için zorunlu olan hizmetler yanında ' + K('aşağıdaki hizmetlerden hangisini de sunabilir?'),
        ['Bu alanla ilgili güvenilir taraf hizmetlerini'],
        ['Mahkemeler adına dava dosyalarının saklanması hizmetlerini', 'Muhatap adına cevap dilekçesi hazırlanması hizmetlerini', 'Tebligat içeriğinin hukuka uygunluğunun denetlenmesi hizmetlerini', 'Kolluk vasıtasıyla tebligat yapılması hizmetlerini', 'Noter onayı niteliğinde belge düzenlenmesi hizmetlerini'],
        'Yönetmelik m. 26/1’e göre PTT, UETS’nin yürütülmesi için zorunlu olan hizmetler yanında bu alanla ilgili güvenilir taraf hizmetleri de sunabilir.', 'u-guvenilir-taraf'))

    a(Q(BU, '7201', 'orta', 'madde', [('u', 29, '1')], [
        ('u', 29, 'PTT, elektronik tebligat hizmeti karşılığında alacağı bedele ilişkin ücret tarifesini Tebligat Kanunu hükümleri çerçevesinde belirleyerek resmî internet sayfasında yayımlar.')],
        E + 'PTT’nin elektronik tebligat hizmeti karşılığında alacağı bedele ilişkin ücret tarifesi ' + K('aşağıdakilerden hangisi şeklinde belirlenir ve yayımlanır?'),
        ['Tebligat Kanunu hükümleri çerçevesinde PTT tarafından belirlenir ve resmî internet sayfasında yayımlanır.'],
        ['Bakanlık tarafından belirlenir ve Resmî Gazete’de yayımlanır.', 'Tebligat Kanunu hükümleri çerçevesinde Bakanlık tarafından belirlenir ve resmî internet sayfasında yayımlanır.', 'Harçlar Kanunu hükümleri çerçevesinde PTT tarafından belirlenir ve Resmî Gazete’de yayımlanır.', 'Hazine ve Maliye Bakanlığı tarafından belirlenir ve Bakanlığın internet sayfasında yayımlanır.', 'Tebligat çıkarmaya yetkili merciler tarafından belirlenir ve ilanen duyurulur.'],
        'Yönetmelik m. 29/1’e göre PTT, ücret tarifesini Tebligat Kanunu hükümleri çerçevesinde belirleyerek resmî internet sayfasında yayımlar.', 'u-ucret'))

    a(Q(BU, '7201', 'orta', 'madde', [('u', 'gecici-1')], [
        ('u', 'm1_2', '19/1/2013 tarihli ve 28533 sayılı Resmî Gazete’de yayımlanan Elektronik Tebligat Yönetmeliğinin 9 ve 14 üncü maddelerinde düzenlenen saklama yükümlülüğü, bu maddelerde belirtilen süreler doluncaya kadar devam eder.')],
        E + '19/1/2013 tarihli ve 28533 sayılı Resmî Gazete’de yayımlanan eski Elektronik Tebligat Yönetmeliğinin 9 ve 14 üncü maddelerinde düzenlenen saklama yükümlülüğü ' + K('ne zamana kadar devam eder?'),
        ['Bu maddelerde belirtilen süreler doluncaya kadar'],
        ['Yeni Yönetmeliğin yürürlüğe girdiği tarihte sona erer', 'Yeni Yönetmeliğin yürürlüğe girdiği tarihten itibaren bir yıl boyunca', 'Kayıtların Bakanlığa devredildiği tarihe kadar', 'Süresiz olarak', 'Yeni Yönetmeliğin yürürlüğe girdiği tarihten itibaren altı ay boyunca'],
        'Yönetmeliğin geçiş hükmüne göre eski Elektronik Tebligat Yönetmeliğinin 9 ve 14 üncü maddelerinde düzenlenen saklama yükümlülüğü, bu maddelerde belirtilen süreler doluncaya kadar devam eder.', 'u-gecis'))

    a(Q(BU, '7201', 'kolay', 'madde', [('u', 32), ('u', 33)], [
        ('u', 32, 'Bu Yönetmelik 1/1/2019 tarihinde yürürlüğe girer.'),
        ('u', 33, 'Bu Yönetmelik hükümlerini Adalet Bakanı yürütür.')],
        E + 'Yönetmelik 1/1/2019 tarihinde yürürlüğe girmiş olup hükümlerini - - - - yürütür.\n' + K('Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?'),
        ['Adalet Bakanı'],
        ['Cumhurbaşkanı', 'Hazine ve Maliye Bakanı', 'İçişleri Bakanı', 'Ulaştırma ve Altyapı Bakanı', 'PTT Genel Müdürü'],
        'Yönetmelik m. 33’e göre Yönetmelik hükümlerini Adalet Bakanı yürütür; m. 32’ye göre Yönetmelik 1/1/2019 tarihinde yürürlüğe girer.', 'u-yurutme'))

    return L


BT_GENEL = '7201:genel'
BT_OZEL = '7201:ozel'
BT_KAZA = '7201:kaza-idari-mali'
BT_USUL = '7201:usul'
T = 'Tebligat Kanununun Uygulanmasına Dair Yönetmelik’e göre, '


def tebyon():
    L = []
    a = L.append

    a(Q(BT_GENEL, '7201', 'orta', 'madde', [('t', 2)], [
        ('t', 2, 'barolar ve noterler tarafından yapılacak tüm tebligat işlemlerine ilişkin usul ve esasları kapsar.')],
        T + K('aşağıdakilerden hangisi tarafından yapılacak tebligat işlemleri bu Yönetmeliğin kapsamına girer?'),
        ['Barolar', 'Noterler', 'Belediyeler'],
        ['Siyasi partiler', 'Sendikalar', 'Dernekler', 'Vakıflar', 'Ticaret şirketleri'],
        'Tebligat Yönetmeliği m. 2’ye göre Yönetmelik; yargı mercileri, 5018 sayılı Kanuna ekli (I), (II), (III) ve (IV) sayılı cetvellerdeki idareler ile il özel idareleri, belediyeler, köy hükmî şahsiyetleri, barolar ve noterler tarafından yapılacak tüm tebligat işlemlerine ilişkin usul ve esasları kapsar.', 't-kapsam'))

    a(Q(BT_GENEL, '7201', 'kolay', 'madde', [('t', 3)], [
        ('t', 3, 'Bu Yönetmelik, Tebligat Kanununun 60 ıncı maddesine dayanılarak hazırlanmıştır.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmelik, 7201 sayılı Tebligat Kanunu’nun hangi maddesine dayanılarak hazırlanmıştır?'.replace('hangi maddesine dayanılarak hazırlanmıştır?', 'aşağıdaki maddelerinden hangisine dayanılarak hazırlanmıştır?') and
        K('Tebligat Kanununun Uygulanmasına Dair Yönetmelik, 7201 sayılı Tebligat Kanunu’nun aşağıdaki maddelerinden hangisine dayanılarak hazırlanmıştır?'),
        ['60 ıncı maddesine'],
        ['7/a maddesine', '5 inci maddesine', '21 inci maddesine', '35 inci maddesine', '62 nci maddesine'],
        'Tebligat Yönetmeliği m. 3’e göre Yönetmelik, Tebligat Kanunu’nun 60 ıncı maddesine dayanılarak hazırlanmıştır. 7/a maddesi ise Elektronik Tebligat Yönetmeliğinin dayanağıdır.', 't-dayanak'))

    a(Q(BT_GENEL, '7201', 'orta', 'madde', [('t', 5, '1')], [
        ('t', 5, 'a) Kanunlarda özel hüküm bulunan hallerde,'),
        ('t', 5, 'b) Gecikmesi halinde zarar doğabilecek işlerde,'),
        ('t', 5, 'c) 2 nci maddede belirtilen ve aynı yerde bulunan merciler arasında ya da bu mercilerde bulunan kişilere,'),
        ('t', 5, 'yapılması durumunda, tebliğler kendi memurları veya mahalli mülki idare amirinin emriyle kolluk vasıtasıyla yaptırılır.')],
        T + K('aşağıdakilerden hangisinde tebliğler kendi memurları veya mahalli mülki idare amirinin emriyle kolluk vasıtasıyla yaptırılır?'),
        ['Gecikmesi hâlinde zarar doğabilecek işlerde', 'Kanunlarda özel hüküm bulunan hâllerde', 'Yönetmelik kapsamındaki ve aynı yerde bulunan merciler arasında yapılacak tebligatta'],
        ['Muhatabın adresinin bilinmediği hâllerde', 'Muhatabın yabancı ülkede bulunduğu hâllerde', 'Tebliğ evrakının sayfa sayısının yüzü aştığı hâllerde', 'Muhatabın tebligatı kabul etmeyeceğini önceden bildirdiği hâllerde', 'Muhatabın tüzel kişi olduğu her hâlde'],
        'Tebligat Yönetmeliği m. 5/1’e göre kanunlarda özel hüküm bulunan hâllerde, gecikmesi hâlinde zarar doğabilecek işlerde ve Yönetmelik kapsamındaki, aynı yerde bulunan merciler arasında ya da bu mercilerde bulunan kişilere yapılacak tebligatta tebliğler kendi memurları veya mahalli mülki idare amirinin emriyle kolluk vasıtasıyla yaptırılır.', 't-memur'))

    a(Q(BT_GENEL, '7201', 'orta', 'vaka-yorum', [('t', 5, '3')], [
        ('t', 5, '(3) Kolluk vasıtasıyla tebligat yaptırılabilmesi için, tebliği çıkaran merciin, sebebini de belirtmek suretiyle mahalli mülki idare amirine müracaat etmesi gerekir. Mahalli mülki idare amirinin emri olmadan kolluğa gönderilen tebliğ evrakı gönderen mercie iade edilir.')],
        'Bir merci, tebliğ evrakını mahalli mülki idare amirine müracaat etmeksizin ve amirin emri olmaksızın doğrudan kolluğa göndermiştir.\nBuna göre, ' + T.lower().replace('tebligat kanununun uygulanmasına dair yönetmelik’e göre, ', '') + K('bu tebliğ evrakı bakımından aşağıdakilerden hangisi uygulanır?'),
        ['Gönderen mercie iade edilir.'],
        ['Kolluk tarafından resen tebliğ edilir.', 'PTT’ye devredilerek tebliğ ettirilir.', 'Mahalli mülki idare amirince sonradan onaylanarak tebliğ edilir.', 'İlanen tebliğ yoluna dönüştürülür.', 'Kolluk tarafından muhatabın muhtarına teslim edilerek tebliğ yapılmış sayılır.'],
        'Tebligat Yönetmeliği m. 5/3’e göre kolluk vasıtasıyla tebligat için tebliği çıkaran merci, sebebini belirterek mahalli mülki idare amirine müracaat etmelidir. Mahalli mülki idare amirinin emri olmadan kolluğa gönderilen tebliğ evrakı gönderen mercie iade edilir.', 't-kolluk'))

    a(Q(BT_GENEL, '7201', 'orta', 'madde', [('t', 7, '1')], [
        ('t', 7, 'tebliğ yapana verilecek zorunlu masrafların miktarı, tebliğ yapılacak şahsın bulunduğu yerin uzaklığına göre, her mali yılbaşında, il idare kurullarınca, merkez ilçe ve bağlı ilçeler için ayrı ayrı tespit olunur.')],
        T + 'memur vasıtasıyla yaptırılacak tebliğlerde tebliğ yapana verilecek zorunlu masrafların miktarı ' + K('nasıl tespit olunur?'),
        ['Tebliğ yapılacak şahsın bulunduğu yerin uzaklığına göre, her malî yılbaşında il idare kurullarınca, merkez ilçe ve bağlı ilçeler için ayrı ayrı'],
        ['Tebliğ yapılacak evrakın ağırlığına göre, her takvim yılı sonunda Bakanlıkça tüm yurt için tek bir tutar olarak', 'Tebliğ yapılacak şahsın bulunduğu yerin uzaklığına göre, her ay mahalli mülki idare amirince', 'Tebliğ yapılacak şahsın bulunduğu yerin uzaklığına göre, her malî yılbaşında Hazine ve Maliye Bakanlığınca tek bir tutar olarak', 'Tebliğ yapılacak evrakın niteliğine göre, iki yılda bir il özel idarelerince', 'Tebliğ yapılacak şahsın bulunduğu yerin uzaklığına göre, her malî yılbaşında valilikçe bütün ilçeler için tek bir tutar olarak'],
        'Tebligat Yönetmeliği m. 7/1’e göre memur vasıtasıyla yaptırılacak tebliğlerde zorunlu masrafların miktarı, tebliğ yapılacak şahsın bulunduğu yerin uzaklığına göre, her malî yılbaşında il idare kurullarınca, merkez ilçe ve bağlı ilçeler için ayrı ayrı tespit olunur.', 't-masraf'))

    a(Q(BT_GENEL, '7201', 'orta', 'madde', [('t', 7, '2')], [
        ('t', 7, '(2) 10/2/1954 tarihli ve 6245 sayılı Harcırah Kanununun 49 uncu maddesine göre tazminat alan memurlara, yaptıkları tebliğler için ödeme yapılmaz.')],
        T + '6245 sayılı Harcırah Kanunu’nun 49 uncu maddesine göre tazminat alan memurlara, yaptıkları tebliğler için ' + K('aşağıdakilerden hangisi uygulanır?'),
        ['Ödeme yapılmaz.'],
        ['Zorunlu masraf tutarının yarısı ödenir.', 'Yalnızca yol masrafı ödenir.', 'Tebliğ başına yevmiye verilir.', 'Zorunlu masraf tutarının iki katı ödenir.', 'Tebliğ yapılan her kişi için ayrıca ödeme yapılır.'],
        'Tebligat Yönetmeliği m. 7/2’ye göre 6245 sayılı Harcırah Kanunu’nun 49 uncu maddesine göre tazminat alan memurlara, yaptıkları tebliğler için ödeme yapılmaz.', 't-tazminat'))

    a(Q(BT_GENEL, '7201', 'orta', 'vaka-yorum', [('t', 8, '2')], [
        ('t', 8, '(2) Tebliği çıkaracak merci tarafından belirlenen süre içinde gerekli masrafın verilmemesi halinde talepten vazgeçilmiş sayılır. Haklı sebeplerden dolayı bu süreye uyulmaması halinde yeni bir süre verilir.')],
        'Bir kişi, tebligatın yapılmasını istemiş; ancak tebliği çıkaracak merci tarafından belirlenen süre içinde gerekli masrafı vermemiştir.\nBuna göre, ' + T.lower().replace('tebligat kanununun uygulanmasına dair yönetmelik’e göre, ', '') + K('aşağıdakilerden hangisi uygulanır?'),
        ['Talepten vazgeçilmiş sayılır.'],
        ['Tebligat yapılır ve masraf sonradan icra yoluyla tahsil edilir.', 'Tebligat ilanen yapılır.', 'Talep reddedilir ve kişi aynı konuda bir daha tebligat isteyemez.', 'Masraf Hazineden karşılanarak tebligat yapılır.', 'Tebligat yapılmış sayılır ve masraf borcu doğar.'],
        'Tebligat Yönetmeliği m. 8/2’ye göre tebliği çıkaracak merci tarafından belirlenen süre içinde gerekli masrafın verilmemesi hâlinde talepten vazgeçilmiş sayılır. Haklı sebeplerden dolayı bu süreye uyulmaması hâlinde yeni bir süre verilir.', 't-masraf-sure'))

    a(Q(BT_GENEL, '7201', 'orta', 'madde', [('t', 8, '3')], [
        ('t', 8, '(3) Adli yardımdan faydalananların, birinci fıkra gereğince vermeleri gereken ücret veya masraflar, ileride haksız çıkacak taraftan alınmak üzere ilgili mercilerce ödenir.')],
        T + 'adli yardımdan faydalananların vermeleri gereken tebligat ücreti veya masrafları ' + K('aşağıdakilerden hangisi şeklinde karşılanır?'),
        ['İleride haksız çıkacak taraftan alınmak üzere ilgili mercilerce ödenir.'],
        ['Peşin olarak bizzat faydalanan kişi tarafından ödenir.', 'İleride dava sonucuna bakılmaksızın Hazineden karşılanır ve geri alınmaz.', 'Tebligatı yapan PTT tarafından karşılanır.', 'Karşı taraftan peşin olarak talep edilir.', 'Mahalli mülki idare amirinin bütçesinden karşılanır ve haksız çıkandan alınmaz.'],
        'Tebligat Yönetmeliği m. 8/3’e göre adli yardımdan faydalananların vermeleri gereken ücret veya masraflar, ileride haksız çıkacak taraftan alınmak üzere ilgili mercilerce ödenir.', 't-adli-yardim'))

    a(Q(BT_GENEL, '7201', 'zor', 'madde', [('t', 9, '2')], [
        ('t', 9, '(2) Tebliğ evrakı, postaya değerli olarak verilirse, kaybı halinde tazminat, Posta Kanununun değerli maddeler hakkındaki hükümleri gereğince ödenir.')],
        T + 'tebliğ evrakı postaya değerli olarak verilmişse ve evrak kaybolmuşsa ' + K('tazminat aşağıdakilerden hangisi gereğince ödenir?'),
        ['Posta Kanununun değerli maddeler hakkındaki hükümleri'],
        ['Posta Kanununun taahhütlü maddeler hakkındaki hükümleri', 'Harcırah Kanununun tazminat hükümleri', 'Tebligat Kanununun cezai hükümleri', 'Devlet Memurları Kanununun tazminat hükümleri', 'Hazine ve Maliye Bakanlığınca belirlenecek sabit tarife'],
        'Tebligat Yönetmeliği m. 9/2’ye göre tebliğ evrakı postaya değerli olarak verilirse, kaybı hâlinde tazminat Posta Kanunu’nun değerli maddeler hakkındaki hükümleri gereğince ödenir. Değerli olarak verilmemiş evrakta ise m. 9/1 uyarınca taahhütlü maddeler hükümleri esas alınır.', 't-kayip'))

    a(Q(BT_GENEL, '7201', 'orta', 'madde', [('t', 11, '1')], [
        ('t', 11, 'bunlara ait ücretler, 6 ncı madde gereğince hazırlanan ücret tarifesine göre tebliği isteyenden, tebliğ ücretine ilaveten alınır.')],
        T + 'tebligatın resen veya talep üzerine uçak, telgraf ve diğer seri veya özel vasıtalarla yapılması hâlinde bunlara ait ücretler ' + K('aşağıdakilerden hangisi şeklinde alınır?'),
        ['Ücret tarifesine göre tebliği isteyenden, tebliğ ücretine ilaveten alınır.'],
        ['Tebliğ ücretinin yerine geçecek şekilde tebliği isteyenden alınır.', 'Hiçbir ücret alınmaz.', 'Ücret tarifesine göre muhataptan alınır.', 'Ücret tarifesine göre tebliği çıkaran mercie ait bütçeden karşılanır.', 'Ücret tarifesine bakılmaksızın PTT’nin belirlediği sabit tutar alınır.'],
        'Tebligat Yönetmeliği m. 11/1’e göre tebligatın uçak, telgraf ve diğer seri veya özel vasıtalarla yapılması hâlinde bunlara ait ücretler, ücret tarifesine göre tebliği isteyenden, tebliğ ücretine ilaveten alınır.', 't-ozel-ucret'))

    a(Q(BT_GENEL, '7201', 'orta', 'madde', [('t', 13, '1')], [
        ('t', 13, 'Resen yapılan tebligata ait evrak, tebliği çıkaran merciin yetkili memuru tarafından imzalanır.')],
        T + 'resen yapılan tebligata ait evrak ' + K('kim tarafından imzalanır?'),
        ['Tebliği çıkaran merciin yetkili memuru'],
        ['Tebliğ memuru', 'İş sahibinin vekili', 'PTT şube müdürü', 'Mahalli mülki idare amiri', 'Tebligat yapılacak kişi'],
        'Tebligat Yönetmeliği m. 13/1’e göre iş sahibi veya vekilinin yaptırdığı tebligatta nüshalarda iş sahibi veya vekilinin imzası bulunur; resen yapılan tebligata ait evrak ise tebliği çıkaran merciin yetkili memuru tarafından imzalanır.', 't-resen-imza'))

    a(Q(BT_GENEL, '7201', 'orta', 'madde', [('t', 15, '1')], [
        ('t', 15, 'evrakın gönderileceği mahallin yakınlık veya uzaklığı, mevsim koşulları, ulaşım araçlarının durumu gibi hususlar dikkate alınır.')],
        T + 'ilgililere ulaşması için tebliğ evrakını çıkaran merci tarafından tayin edilecek müddetin hesabında ' + K('aşağıdakilerden hangileri dikkate alınır?'),
        ['Evrakın gönderileceği mahallin yakınlık veya uzaklığı', 'Mevsim koşulları', 'Ulaşım araçlarının durumu'],
        ['Muhatabın mesleği', 'Tebliğ evrakının sayfa sayısı', 'Tebligatı çıkaran merciin iş yükü', 'Muhatabın medeni hâli', 'Dava konusunun değeri'],
        'Tebligat Yönetmeliği m. 15/1’e göre tayin edilecek müddetin hesabında evrakın gönderileceği mahallin yakınlık veya uzaklığı, mevsim koşulları, ulaşım araçlarının durumu gibi hususlar dikkate alınır.', 't-muddet'))

    a(Q(BT_GENEL, '7201', 'zor', 'vaka-yorum', [('t', 16, '2')], [
        ('t', 16, '(2) Bilinen en son adresin tebligata elverişli olmadığının anlaşılması veya tebligat yapılamaması hâlinde, muhatabın adres kayıt sisteminde bulunan yerleşim yeri adresi bilinen en son adresi olarak kabul edilir ve tebligat buraya yapılır. Ayrıca başkaca adres araştırması yapılmaz.')],
        'Muhatabın bilinen en son adresinin tebligata elverişli olmadığı anlaşılmıştır.\nBuna göre, ' + T.lower().replace('tebligat kanununun uygulanmasına dair yönetmelik’e göre, ', '') + K('tebligat bakımından aşağıdakilerden hangisi uygulanır?'),
        ['Muhatabın adres kayıt sisteminde bulunan yerleşim yeri adresi bilinen en son adresi olarak kabul edilir ve tebligat buraya yapılır; ayrıca başkaca adres araştırması yapılmaz.'],
        ['Tebligat doğrudan ilanen yapılır.', 'Mahalli mülki idare amirinden adres araştırması yapılması istenir ve sonuç beklenir.', 'Muhatabın nüfus kayıt örneğindeki aile bireylerinin adresi esas alınır.', 'Tebliğ evrakı çıkaran mercie iade edilir ve işlemden kaldırılır.', 'Muhatabın bütün olası adreslerinde araştırma yapılması zorunludur.'],
        'Tebligat Yönetmeliği m. 16/2’ye göre bilinen en son adresin tebligata elverişli olmadığının anlaşılması veya tebligat yapılamaması hâlinde muhatabın adres kayıt sistemindeki yerleşim yeri adresi bilinen en son adres kabul edilir ve tebligat buraya yapılır; ayrıca başkaca adres araştırması yapılmaz.', 't-adres-kayit'))

    a(Q(BT_GENEL, '7201', 'orta', 'madde', [('t', 17, '1')], [
        ('t', 17, '(1) Bir şahsa, adresinden başka bir yerde tebligat yapılabilmesi, o şahsın kabulü halinde mümkündür.')],
        T + 'bir şahsa adresinden başka bir yerde tebligat yapılabilmesi ' + K('hangi hâlde mümkündür?'),
        ['O şahsın kabulü hâlinde'],
        ['Mahalli mülki idare amirinin izni hâlinde', 'Tebliğ memurunun takdiri hâlinde', 'Her hâlde', 'Yalnızca şahsın vekilinin kabulü hâlinde', 'Hiçbir hâlde'],
        'Tebligat Yönetmeliği m. 17/1’e göre bir şahsa, adresinden başka bir yerde tebligat yapılabilmesi o şahsın kabulü hâlinde mümkündür. Şahıs tebliği çıkaran mercie, PTT merkezine veya tebliğ memuruna müracaat ederse de tebliğ yapılır.', 't-adres-disi'))

    a(Q(BT_GENEL, '7201', 'orta', 'vaka-yorum', [('t', 18, '2')], [
        ('t', 18, '(2) Vekil birden çok ise bunlardan birine tebligat yapılması yeterlidir. Eğer tebligat birden fazla vekile yapılmış ise bunlardan ilkine yapılan tebliğ tarihi asıl tebliğ tarihi sayılır.')],
        'Aynı iş için birden fazla vekili bulunan bir muhatap adına tebligat, vekillerin birkaçına ayrı ayrı yapılmıştır.\nBuna göre, ' + T.lower().replace('tebligat kanununun uygulanmasına dair yönetmelik’e göre, ', '') + K('asıl tebliğ tarihi aşağıdakilerden hangisidir?'),
        ['Vekillerden ilkine yapılan tebliğ tarihi'],
        ['Vekillerden sonuncusuna yapılan tebliğ tarihi', 'Asıl olan müvekkile yapılan tebliğ tarihi', 'Tebliğ mazbatasının tebliği çıkaran mercie iade edildiği tarih', 'Vekillerin tamamına tebliğin ulaştığı en geç tarih', 'Vekillerden en kıdemlisine yapılan tebliğ tarihi'],
        'Tebligat Yönetmeliği m. 18/2’ye göre vekil birden çok ise bunlardan birine tebligat yapılması yeterlidir; tebligat birden fazla vekile yapılmışsa bunlardan ilkine yapılan tebliğ tarihi asıl tebliğ tarihi sayılır.', 't-vekil'))

    a(Q(BT_GENEL, '7201', 'orta', 'capraz-madde', [('t', 19)], [
        ('t', 19, '(1) Kanuni temsilcisi bulunanlara yapılacak tebligat temsilciye yapılır.'),
        ('t', 19, '(2) Kanuni temsilcisi bulunanlara kanun hükümleri gereğince bizzat kendilerine tebligat yapılması icap ederse temsilciye tebligat yapılmaz.'),
        ('t', 19, '(3) Kanuni temsilcisi olmayıp da bulunması gerekenlere usulüne göre kanuni temsilci tayini yoluna gidilir.')],
        T + 'kanuni temsilciye tebligat ile ilgili;\n'
        'I. Kanuni temsilcisi bulunanlara yapılacak tebligat temsilciye yapılır.\n'
        'II. Kanun hükümleri gereğince bizzat kendilerine tebligat yapılması gerekse bile kanuni temsilcisi bulunanlara tebligat temsilciye yapılır.\n'
        'III. Kanuni temsilcisi olmayıp da bulunması gerekenlere usulüne göre kanuni temsilci tayini yoluna gidilir.\n'
        + K('numaralanmış yargılar doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?'),
        ['D Y D'], ['D D D', 'Y Y D', 'Y D Y', 'D D Y', 'Y Y Y'],
        'Tebligat Yönetmeliği m. 19/1 uyarınca kanuni temsilcisi bulunanlara tebligat temsilciye yapılır (I doğru). m. 19/2 uyarınca kanun hükümleri gereğince bizzat kendilerine tebligat yapılması icap ederse temsilciye tebligat yapılmaz (II yanlış). m. 19/3 uyarınca kanuni temsilcisi olmayıp da bulunması gerekenlere kanuni temsilci tayini yoluna gidilir (III doğru).', 't-kanuni-temsilci'))

    a(Q(BT_GENEL, '7201', 'zor', 'madde', [('t', 20, '3')], [
        ('t', 20, '(3) Gerçek ve tüzel kişilere ait ticari işletmelerin işlemlerinden kaynaklanan uyuşmazlıklarda, ticari işletmenin o işlemde yetkili ticari temsilcisine yapılan tebliğ geçerlidir.')],
        T + 'gerçek ve tüzel kişilere ait ticari işletmelerin işlemlerinden kaynaklanan uyuşmazlıklarda ' + K('aşağıdakilerden hangisine yapılan tebliğ geçerlidir?'),
        ['Ticari işletmenin o işlemde yetkili ticari temsilcisine'],
        ['Ticari işletmenin ortaklarının tamamına', 'Ticari işletmenin en yüksek ücretli çalışanına', 'Yalnızca ticari işletmenin hukuk müşavirine', 'Ticari işletmenin adresinde bulunan herhangi bir kişiye', 'Yalnızca ticaret siciline kayıtlı yönetim kurulu başkanına'],
        'Tebligat Yönetmeliği m. 20/3’e göre gerçek ve tüzel kişilere ait ticari işletmelerin işlemlerinden kaynaklanan uyuşmazlıklarda, ticari işletmenin o işlemde yetkili ticari temsilcisine yapılan tebliğ geçerlidir.', 't-ticari'))

    a(Q(BT_GENEL, '7201', 'zor', 'vaka-yorum', [('t', 21, '3')], [
        ('t', 21, '(3) Bu kişilerin de bulunmaması halinde, bu husus tebliğ mazbatasında belirtilir ve tebliğ, o yerdeki diğer bir memur veya müstahdeme yapılır.')],
        'Bir tüzel kişiye tebligat yapılırken yetkili temsilci ile tüzel kişinin o yerdeki teşkilatı veya personeli içinde görev itibarıyla temsilciden sonra gelen kişi ve evrak müdürü gibi bu tür işlerle görevlendirilmiş kişiler iş yerinde bulunamamıştır.\nBuna göre, ' + T.lower().replace('tebligat kanununun uygulanmasına dair yönetmelik’e göre, ', '') + K('tebliğ aşağıdakilerden hangisi şeklinde yapılır?'),
        ['Bu husus tebliğ mazbatasında belirtilir ve tebliğ o yerdeki diğer bir memur veya müstahdeme yapılır.'],
        ['Tebliğ ilanen yapılır.', 'Tebliğ evrakı çıkaran mercie iade edilir.', 'Tebliğ evrakı bina yöneticisine bırakılır.', 'Tebliğ evrakı kapıya yapıştırılır ve tebliğ yapılmış sayılır.', 'Tebliğ, tüzel kişinin ortaklarından birinin konutuna yapılır.'],
        'Tebligat Yönetmeliği m. 21/3’e göre tüzel kişi adına tebligatı almaya yetkili kişiler ile bunlardan sonra gelen veya evrak müdürü gibi bu tür işlerle görevlendirilmiş kişiler de bulunmazsa bu husus tebliğ mazbatasında belirtilir ve tebliğ o yerdeki diğer bir memur veya müstahdeme yapılır.', 't-tuzel-memur'))

    a(Q(BT_GENEL, '7201', 'orta', 'vaka-yorum', [('t', 26, '3')], [
        ('t', 26, '(3) Muhatap, meslek veya sanatını konutunda icra ediyorsa, kendisi bulunmadığı takdirde memur veya müstahdemlerinden birine yapılır. Bunlardan hiç birinin bulunmaması durumunda tebliğ, aynı konutta sürekli olarak oturan kişilere veya hizmetçilerinden birine yapılır.')],
        'Mesleğini konutunda icra eden bir muhatap, tebligat sırasında konutta bulunmamaktadır; memur veya müstahdemlerinden de hiçbiri yoktur.\nBuna göre, ' + T.lower().replace('tebligat kanununun uygulanmasına dair yönetmelik’e göre, ', '') + K('tebliğ aşağıdakilerden hangisine yapılır?'),
        ['Aynı konutta sürekli olarak oturan kişilere veya hizmetçilerinden birine'],
        ['Mahalli mülki idare amirine', 'Mesleki kuruluşun bölge temsilcisine', 'Konutun bulunduğu mahallenin muhtarına', 'Muhatabın en yakın komşusuna', 'Hiçbir kişiye yapılamaz; tebliğ ilanen yapılır'],
        'Tebligat Yönetmeliği m. 26/3’e göre muhatap mesleğini konutunda icra ediyorsa tebliğ, kendisi bulunmadığı takdirde memur veya müstahdemlerinden birine yapılır. Bunlardan hiçbiri bulunmazsa tebliğ aynı konutta sürekli olarak oturan kişilere veya hizmetçilerinden birine yapılır.', 't-meslek-konut'))

    a(Q(BT_GENEL, '7201', 'orta', 'vaka-yorum', [('t', 27, '1'), ('t', 27, '2')], [
        ('t', 27, 'tebliğin yapılmasını, o yeri idare eden veya muhatabın bulunduğu kısmın amiri temin eder.'),
        ('t', 27, '(2) Muhatap bu kişiler tarafından derhal bulundurulamaz veya tebellüğden kaçınırsa yahut diğer bir sebeple tebliğin temini mümkün olmazsa tebliğ o yeri idare eden veya muhatabın bulunduğu kısmın amirine yapılır.')],
        'Tebliğ yapılacak kişi bir öğrenci yurdunda bulunmaktadır ve yurda serbestçe girilememektedir. Yurt idaresi muhatabı derhâl bulunduramamıştır.\nBuna göre, ' + T.lower().replace('tebligat kanununun uygulanmasına dair yönetmelik’e göre, ', '') + K('tebliğ aşağıdakilerden hangisi şeklinde yapılır?'),
        ['O yeri idare eden veya muhatabın bulunduğu kısmın amirine yapılır.'],
        ['Tebliğ evrakı çıkaran mercie iade edilir.', 'Tebliğ evrakı yurdun kapısına yapıştırılır ve tebliğ yapılmış sayılır.', 'Yurdun giriş kapısındaki güvenlik görevlisine yapılır.', 'Mahalli mülki idare amirine yapılır.', 'Muhatabın aile bireylerine yapılır.'],
        'Tebligat Yönetmeliği m. 27’ye göre muhatap öğrenci yurdu gibi içine serbestçe girilemeyen bir yerdeyse tebliğin yapılmasını o yeri idare eden veya muhatabın bulunduğu kısmın amiri temin eder; muhatap bu kişilerce derhâl bulundurulamazsa tebliğ o yeri idare eden veya muhatabın bulunduğu kısmın amirine yapılır.', 't-yurt'))

    a(Q(BT_GENEL, '7201', 'zor', 'madde', [('t', 28)], [
        ('t', 28, '(2) Bir yıl veya daha fazla hürriyeti bağlayıcı ceza ile mahkûm olup kendilerine kanuni temsilci atanmış olanlara ait tebligat, 19 uncu maddeye göre yapılır.'),
        ('t', 28, '(3) Tutuklu ve hükümlüye tebligat yapılamazsa tebliğ mazbatasına müdür veya memur tarafından belirtilen sebep şerh verilir.'),
        ('t', 28, '(4) Tutuklu veya hükümlünün hastanede bulunması halinde dahi tebligat, yukarıdaki fıkralar hükümlerine göre yapılır.')],
        T + 'tutuklu ve hükümlülere tebligat ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Bir yıl veya daha fazla hürriyeti bağlayıcı ceza ile mahkûm olup kendilerine kanuni temsilci atanmış olanlara ait tebligat, kanuni temsilciye tebligata ilişkin hükme göre yapılır.',
         'Tutuklu veya hükümlünün hastanede bulunması hâlinde dahi tebligat, tutuklu ve hükümlülere ilişkin hükümlere göre yapılır.'],
        ['Tutuklu veya hükümlünün hastanede bulunması hâlinde tebligat yalnızca hastane yöneticisine yapılır.', 'Tutuklu ve hükümlüye tebligat yapılamazsa sebep şerh verilmeksizin evrak ilanen tebliğ edilir.', 'Tutuklu ve hükümlülere tebligat yapılmasını bulundukları kurumun nöbetçi subayı temin eder.', 'Kendilerine kanuni temsilci atanmış hükümlülere ait tebligat, bizzat kendilerine yapılır.', 'Tutuklu ve hükümlülere tebligat yalnızca kolluk vasıtasıyla yapılır.'],
        'Tebligat Yönetmeliği m. 28’e göre kanuni temsilci atanmış hükümlülere tebligat 19 uncu maddeye göre yapılır (fıkra 2); tebligat yapılamazsa müdür veya memur tarafından sebep tebliğ mazbatasına şerh verilir (fıkra 3); hastanede bulunmaları hâlinde dahi tebligat aynı hükümlere göre yapılır (fıkra 4).', 't-tutuklu'))

    a(Q(BT_GENEL, '7201', 'zor', 'madde', [('t', 29, '3')], [
        ('t', 29, '(3) Bu maddeye göre yapılacak tebligatlarda tebliğ, tebliğ evrakının 21, 22, 23, 25, 26 ve 27 nci maddelerde yazılı kişilere verildiği tarihte veya ihbarname kapıya yapıştırılmışsa bu tarihten itibaren onbeş gün sonra yapılmış sayılır.')],
        T + 'muhatabın geçici olarak başka yere gittiğinin belirtilmesi üzerine yapılan tebligatta, tebliğ evrakı muhtar, ihtiyar heyeti üyesi veya kolluk amir veya memuruna teslim edilmiş ve ihbarname adresin kapısına yapıştırılmışsa tebliğ, ihbarnamenin kapıya yapıştırıldığı tarihten itibaren - - - - sonra yapılmış sayılır.\n' + K('Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?'),
        ['onbeş gün'],
        ['üç gün', 'yedi gün', 'on gün', 'otuz gün', 'kırk beş gün'],
        'Tebligat Yönetmeliği m. 29/3’e göre bu maddeye göre yapılacak tebligatlarda tebliğ, ihbarname kapıya yapıştırılmışsa bu tarihten itibaren onbeş gün sonra yapılmış sayılır.', 't-gecici-gitme'))

    a(Q(BT_GENEL, '7201', 'zor', 'madde', [('t', 33)], [
        ('t', 33, '(1) 29 uncu maddenin ikinci fıkrası ve 31 inci madde gereğince kendisine tebliğ evrakı teslim edilen kişiler, tebliğ evrakını üç ay saklamakla yükümlüdürler.'),
        ('t', 33, '(2) 29 ve 31 inci maddeler gereğince yapılan tebligatlarda kapıya yapıştırılan ihbarname on gün süreyle kapıda kalır.')],
        T + 'muhtar, ihtiyar heyeti veya meclisi üyesi ya da kolluk amir veya memuruna teslim edilen tebliğ evrakını bu kişiler - - - - saklamakla yükümlüdür; kapıya yapıştırılan ihbarname ise - - - - süreyle kapıda kalır.\n' + K('Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?'),
        ['üç ay - on gün'],
        ['üç ay - onbeş gün', 'altı ay - on gün', 'bir ay - yedi gün', 'on beş gün - on gün', 'üç ay - üç gün'],
        'Tebligat Yönetmeliği m. 33’e göre kendisine tebliğ evrakı teslim edilen kişiler evrakı üç ay saklamakla yükümlüdür; kapıya yapıştırılan ihbarname on gün süreyle kapıda kalır.', 't-saklama'))

    a(Q(BT_GENEL, '7201', 'orta', 'madde', [('t', 34, '1')], [
        ('t', 34, '(1) Muhatap yerine kendisine tebliğ yapılacak kişinin görünüşüne nazaran onsekiz yaşından aşağı olmaması ve açıkça anlaşılır bir şekilde ehliyetsiz bulunmaması gerekir.')],
        T + 'muhatap yerine kendisine tebliğ yapılacak kişinin ' + K('aranan yaş ve ehliyet şartı aşağıdakilerden hangisidir?'),
        ['Görünüşüne nazaran onsekiz yaşından aşağı olmaması ve açıkça anlaşılır bir şekilde ehliyetsiz bulunmaması'],
        ['Görünüşüne nazaran on beş yaşını doldurmuş olması', 'Görünüşüne nazaran yirmi bir yaşını doldurmuş olması', 'Muhatapla aynı soyadını taşıması', 'Okuryazar olduğunu belgelemesi', 'Muhatabın birinci derece yakını olması'],
        'Tebligat Yönetmeliği m. 34/1’e göre muhatap yerine kendisine tebliğ yapılacak kişinin görünüşüne nazaran onsekiz yaşından aşağı olmaması ve açıkça anlaşılır bir şekilde ehliyetsiz bulunmaması gerekir.', 't-yas-ehliyet'))

    a(Q(BT_OZEL, '7201', 'orta', 'madde', [('t', 41, '1')], [
        ('t', 41, 'Yabancı ülkelere gönderilecek olan ve belirli bir günü içeren tebliğ evrakının, tebliği çıkaran merci tarafından, belirlenen günden en az üç ay önce ilgili bakanlığa gönderilmesi gerekir.')],
        T + 'yabancı ülkelere gönderilecek olan ve belirli bir günü içeren tebliğ evrakının, tebliği çıkaran merci tarafından belirlenen günden en az - - - - önce ilgili bakanlığa gönderilmesi gerekir.\n' + K('Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?'),
        ['üç ay'],
        ['yedi gün', 'on beş gün', 'bir ay', 'altı ay', 'bir yıl'],
        'Tebligat Yönetmeliği m. 41/1’e göre yabancı ülkelere gönderilecek ve belirli bir günü içeren tebliğ evrakı, belirlenen günden en az üç ay önce ilgili bakanlığa gönderilmelidir.', 't-yabanci-sure'))

    a(Q(BT_OZEL, '7201', 'orta', 'madde', [('t', 44, '2')], [
        ('t', 44, '(2) Tebliğ işlemi yerine getirildikten sonra tebliğ mazbatası aynı yollardan iade edilir.')],
        T + 'yerleşim yeri Türkiye’de bulunan şahıslara tebliğ edilmek üzere yabancı bir ülkenin elçiliğinden Dışişleri Bakanlığına tevdi olunan evrakın tebliğ işlemi yerine getirildikten sonra tebliğ mazbatası ' + K('nasıl iade edilir?'),
        ['Aynı yollardan iade edilir.'],
        ['Muhatap tarafından doğrudan elçiliğe iletilir.', 'Yalnızca elektronik ortamda iade edilir.', 'PTT aracılığıyla doğrudan yabancı ülkenin mahkemesine gönderilir.', 'Tebliği yapan memur tarafından elçiliğe elden teslim edilir.', 'İade edilmez; mazbata ilgili bakanlıkta saklanır.'],
        'Tebligat Yönetmeliği m. 44/2’ye göre tebliğ işlemi yerine getirildikten sonra tebliğ mazbatası aynı yollardan iade edilir.', 't-yabanci-iade'))

    a(Q(BT_OZEL, '7201', 'orta', 'madde', [('t', 50, '1')], [
        ('t', 50, '(1) İlan, tebliği çıkaran merci tarafından masrafı 8 inci maddeye göre ilgilisinden alınarak 49 uncu madde gereğince yayımlattırılır.')],
        T + 'ilanen tebligatta ilan, tebliği çıkaran merci tarafından ' + K('aşağıdakilerden hangisi şeklinde yayımlattırılır?'),
        ['Masrafı 8 inci maddeye göre ilgilisinden alınarak'],
        ['Masrafı Hazineden karşılanarak', 'Masrafı tebliği çıkaran merciin bütçesinden ödenerek', 'Masrafı muhataptan alınarak', 'Masrafı gazete idaresinden alınarak', 'Masrafı mahalli mülki idare amirince karşılanarak'],
        'Tebligat Yönetmeliği m. 50/1’e göre ilan, tebliği çıkaran merci tarafından masrafı 8 inci maddeye göre ilgilisinden alınarak 49 uncu madde gereğince yayımlattırılır.', 't-ilan-masraf'))

    a(Q(BT_USUL, '7201', 'kolay', 'madde', [('t', 54), ('t', 55)], [
        ('t', 54, '(1) Gece vakti tebligat yapılabilir.'),
        ('t', 55, '(1) Resmî ve adli tatil günlerinde de tebligat yapılabilir.')],
        T + 'gece vakti ve tatil günlerinde tebligat ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Gece vakti tebligat yapılabilir.', 'Resmî ve adli tatil günlerinde de tebligat yapılabilir.'],
        ['Gece vakti tebligat yapılamaz.', 'Adli tatil günlerinde tebligat yapılamaz.', 'Gece vakti tebligat yalnızca mahkeme kararıyla yapılabilir.', 'Resmî tatil günlerinde tebligat yalnızca kolluk vasıtasıyla yapılabilir.', 'Tatil günlerinde tebligat ancak muhatabın yazılı kabulü hâlinde yapılabilir.'],
        'Tebligat Yönetmeliği m. 54/1’e göre gece vakti tebligat yapılabilir; m. 55/1’e göre resmî ve adli tatil günlerinde de tebligat yapılabilir.', 't-gece-tatil'))

    a(Q(BT_KAZA, '7201', 'orta', 'vaka-yorum', [('t', 58, '1')], [
        ('t', 58, 'tebliğ konusu belirtilerek tevdii, tebliğ hükmündedir. Bu durumda ayrıca tebliğ mazbatası düzenlenmesi gerekmez ve masraf da alınmaz.')],
        'Bir davanın celsesi esnasında davaya ait evrak, tebliğ konusu belirtilerek ve imza karşılığında taraflardan birine verilmiştir.\nBuna göre, ' + T.lower().replace('tebligat kanununun uygulanmasına dair yönetmelik’e göre, ', '') + K('bu işlem bakımından aşağıdakilerden hangisi uygulanır?'),
        ['Evrakın tevdii tebliğ hükmündedir; ayrıca tebliğ mazbatası düzenlenmesi gerekmez ve masraf alınmaz.'],
        ['Evrakın tevdii tebliğ sayılmaz; ayrıca PTT aracılığıyla tebligat yapılması zorunludur.', 'Evrakın tevdii tebliğ hükmündedir; ancak ayrıca tebliğ mazbatası düzenlenir ve masraf alınır.', 'Evrakın tevdii yalnızca vekillere yapıldığında tebliğ hükmündedir.', 'Evrakın tevdii tebliğ hükmündedir; ancak masraf alınır.', 'Evrakın tevdii, ilanen tebliğ yapılana kadar geçici tebliğ sayılır.'],
        'Tebligat Yönetmeliği m. 58/1’e göre celse esnasında veya kalemde soruşturmaya, davaya ya da takibe ait evrakın tutanağa geçirilmek suretiyle veya imza karşılığında, tebliğ konusu belirtilerek tevdii tebliğ hükmündedir. Bu durumda ayrıca tebliğ mazbatası düzenlenmesi gerekmez ve masraf da alınmaz.', 't-celse-tevdi'))

    a(Q(BT_KAZA, '7201', 'orta', 'madde', [('t', 63, '1')], [
        ('t', 63, 'Tebliğe dair kararlar, daha önce belirlenmiş celse günü beklenmeden verilir.')],
        T + 'tebliğe dair kararların verilmesi ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Daha önce belirlenmiş celse günü beklenmeden verilir.'],
        ['Daha önce belirlenmiş celse gününde verilir.', 'Tebliğ tarihinden itibaren yedi gün geçmeden verilemez.', 'Yalnızca taraflar duruşmada hazır bulunduğunda verilir.', 'Mahkeme tatile girene kadar bekletilir.', 'Ancak karşı tarafın görüşü alındıktan sonra verilir.'],
        'Tebligat Yönetmeliği m. 63/1’e göre tebliğe dair kararlar, daha önce belirlenmiş celse günü beklenmeden verilir.', 't-celse-karar'))

    a(Q(BT_KAZA, '7201', 'zor', 'madde', [('t', 66, '2')], [
        ('t', 66, 'a) Tebliği çıkaran merciin adını,'),
        ('t', 66, 'ç) Tebliğin konusunu,'),
        ('t', 66, 'e) Tebliğ ve tebellüğ eden şahısların imzalarını,')],
        T + 'askerî kaza makam ve mercilerince askerî şahıslara yapılacak tebligatta tebellüğ ilmühaberinin içermesi gereken hususlar arasında ' + K('aşağıdakilerden hangisi yer alır?'),
        ['Tebliği çıkaran merciin adı', 'Tebliğin konusu', 'Tebliğ ve tebellüğ eden şahısların imzaları'],
        ['Tebliğ olunan şahsın medeni hâli', 'Tebliği yapan memurun maaş derecesi', 'Tebliğe tanıklık eden iki kişinin imzaları', 'Tebliğ olunan şahsın vekilinin adresi', 'Tebliğin yapıldığı yerin nüfus sayısı'],
        'Tebligat Yönetmeliği m. 66/2’ye göre tebellüğ ilmühaberi; tebliği çıkaran merciin adını, tebliği talep veya emreden makam veya merciin adını, tebliğ olunan şahsın adını, soyadını ve künyesini, tebliğin konusunu, tebliğin nerede yapıldığını, tarihi ve saatini ile tebliğ ve tebellüğ eden şahısların imzalarını içermelidir.', 't-tebellug'))

    a(Q(BT_KAZA, '7201', 'orta', 'madde', [('t', 71, '1')], [
        ('t', 71, '(1) Sayıştay tarafından yapılacak tebligat, tebliğ yapılacak kişilerden merkez teşkilatlarında görevli bulunanlara bağlı oldukları daireler, bunların haricinde kalanlara mahalli mülki amiri vasıtasıyla ve memur marifetiyle yaptırılır.')],
        T + 'Sayıştay tarafından yapılacak tebligat, tebliğ yapılacak kişilerden merkez teşkilatlarında görevli bulunanlara ' + K('hangi yolla yaptırılır?'),
        ['Bağlı oldukları daireler vasıtasıyla'],
        ['Mahalli mülki amiri vasıtasıyla ve memur marifetiyle', 'Doğrudan PTT aracılığıyla', 'Kolluk vasıtasıyla', 'İlanen', 'Yalnızca elektronik yolla'],
        'Tebligat Yönetmeliği m. 71/1’e göre Sayıştay tarafından yapılacak tebligat, merkez teşkilatlarında görevli bulunanlara bağlı oldukları daireler, bunların haricinde kalanlara ise mahalli mülki amiri vasıtasıyla ve memur marifetiyle yaptırılır.', 't-sayistay'))

    a(Q(BT_KAZA, '7201', 'zor', 'capraz-madde', [('t', 75, '1'), ('t', 76, '1')], [
        ('t', 75, 'tevdi listesi ile birlikte PTT işyerlerine tevdi edilir.'),
        ('t', 76, 'Usulüne uygun olmayan evrak, sebebi tevdi listesinde yazılarak iade edilir.')],
        T + 'tebliğ evrakı ile ilgili;\n'
        'I. Tebligat çıkarmaya yetkili mercilerce usulüne uygun olarak düzenlenen tebliğ evrakı, tevdi listesi ile birlikte PTT işyerlerine tevdi edilir.\n'
        'II. PTT İşletmesi, tebliğ evrakını tevdi edenin huzurunda tetkik eder.\n'
        'III. Usulüne uygun olmayan evrak, sebebi gösterilmeksizin tevdi edene iade edilir.\n'
        + K('numaralanmış yargılar doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?'),
        ['D D Y'], ['D D D', 'D Y D', 'Y D D', 'Y Y D', 'Y D Y'],
        'Tebligat Yönetmeliği m. 75/1 uyarınca tebliğ evrakı tevdi listesi ile birlikte PTT işyerlerine tevdi edilir (I doğru). m. 76/1 uyarınca PTT İşletmesi evrakı tevdi edenin huzurunda tetkik eder (II doğru); usulüne uygun olmayan evrak ise sebebi tevdi listesinde yazılarak iade edilir, sebep gösterilmeksizin iade edilmez (III yanlış).', 't-tevdi'))

    a(Q(BT_KAZA, '7201', 'orta', 'madde', [('t', 79, '2')], [
        ('t', 79, '16 ncı maddenin ikinci fıkrası uyarınca adres kayıt sistemine göre düzenlenecek tebliğ zarfı açık mavi renkte bastırılır.')],
        T + 'ekli örneklere göre bastırılacak evrakın beyaz renkte olması gerekmekle birlikte muhatabın adres kayıt sistemindeki yerleşim yeri adresine meşruhat verilerek düzenlenecek tebliğ zarfı ' + K('hangi renkte bastırılır?'),
        ['Açık mavi'],
        ['Beyaz', 'Açık yeşil', 'Sarı', 'Kırmızı', 'Gri'],
        'Tebligat Yönetmeliği m. 79/2’ye göre ekli örneklere göre bastırılacak evrakın beyaz renkte olması gerekir; ancak 16 ncı maddenin ikinci fıkrası uyarınca adres kayıt sistemine göre düzenlenecek tebliğ zarfı açık mavi renkte bastırılır.', 't-zarf-renk'))

    return L
