from gece_c_lib import Q, K

B = '7201:elektronik'


def uretim():
    L = []
    a = L.append

    a(Q(B, 'zor', 'madde', [('u', 15)], [
        ('u', 15, 'ç) Delil kayıtları otuz yıl.'),
        ('u', 15, 'c) Muhatabın UETS’ye erişim kayıtları on yıl.'),
        ('u', 15, '(2) İşlem ve delil kayıtlarının silinmesi en az bir defa denetimden geçmiş olması şartına bağlıdır.')],
        'Elektronik Tebligat Yönetmeliği’ne göre işlem ve delil kayıtlarının muhafazası ile ilgili;\n'
        'I. Delil kayıtları otuz yıl süreyle arşivde muhafaza edilir.\n'
        'II. Muhatabın UETS’ye erişim kayıtları on yıl süreyle muhafaza edilir.\n'
        'III. İşlem ve delil kayıtlarının silinmesi, en az bir defa denetimden geçmiş olması şartına bağlıdır.\n'
        'IV. UETS iş süreçlerinin sürekliliğini veya bilgi güvenliğini tehdit eden durumlara ait işlem kayıtları otuz yıl süreyle muhafaza edilir.\n'
        + K('numaralanmış ifadelerden hangileri doğrudur?'),
        ['I, II ve III'], ['I, II ve IV', 'I, III ve IV', 'II, III ve IV', 'I ve IV', 'II ve III'],
        'Yönetmelik m. 15 uyarınca delil kayıtları otuz yıl (I doğru), muhatabın UETS’ye erişim kayıtları on yıl (II doğru) muhafaza edilir; silme işlemi en az bir defa denetimden geçmiş olmayı gerektirir (III doğru). Sistemin sürekliliğini veya bilgi güvenliğini tehdit eden durumlara ait işlem kayıtları otuz yıl değil on yıl süreyle saklanır (IV yanlış).', 'elektronik'))

    a(Q(B, 'zor', 'capraz-madde', [('u', 18), ('u', 19)], [
        ('u', 18, 'Kullanıma kapatılan elektronik tebligat adresine tebligat yapılamaz. Ancak bu adres altı ay süreyle adres sahibinin erişimine açık tutulur.'),
        ('u', 18, 'PTT, adres kapatmaya ilişkin talepleri, yedi gün yirmi dört saat esasına göre kesintisiz olarak alır.'),
        ('u', 19, '(2) Kullanıma kapatılan elektronik tebligat adresi, farklı bir kullanıcıya tahsis edilemez.')],
        'Elektronik Tebligat Yönetmeliği’ne göre kullanıma kapatılan elektronik tebligat adresi ile ilgili ' + K('aşağıdakilerden hangisi __yanlıştır?__'),
        ['Kullanıma kapatılan elektronik tebligat adresine, adres sahibinin erişimine açık tutulduğu süre içinde tebligat yapılabilir.',
         'Kullanıma kapatılan elektronik tebligat adresi, kapatma işleminden sonra farklı bir kullanıcıya tahsis edilebilir.'],
        ['Kapatma işleminin yapıldığı an zaman damgasıyla kayıt altına alınır.',
         'Kapatılan adres, altı ay süreyle adres sahibinin erişimine açık tutulur.',
         'PTT, adres kapatmaya ilişkin talepleri yedi gün yirmi dört saat esasına göre kesintisiz olarak alır.',
         'Elektronik tebligat adresi, kapatma başvurusunun yapıldığı tarihten öncesine etkili olacak şekilde kapatılamaz.',
         'Kapatılan adrese ilişkin işlem ve delil kayıtları 15 inci maddede öngörülen süreler boyunca muhafaza edilir.'],
        'Yönetmelik m. 18’e göre kullanıma kapatılan adrese tebligat yapılamaz; adres yalnızca altı ay süreyle adres sahibinin erişimine açık tutulur. Madde 19/2 uyarınca kapatılan adres farklı bir kullanıcıya tahsis edilemez. Bu iki hükme aykırı ifadeler yanlıştır; diğer ifadeler Yönetmelikteki hükümlerdir.', 'elektronik'))

    a(Q(B, 'kolay', 'madde', [('u', 13)], [
        ('u', 13, '5 inci madde kapsamında kalan tüzel kişiler, elektronik tebligat adresiyle ilgili işlemleri yapmak üzere en az bir, en fazla on ana işlem yetkilisi belirleyerek PTT’ye bildirir.')],
        'Elektronik Tebligat Yönetmeliği’ne göre, 5 inci madde kapsamında kalan tüzel kişiler, elektronik tebligat adresiyle ilgili işlemleri yapmak üzere en az - - - - , en fazla - - - - ana işlem yetkilisi belirleyerek PTT’ye bildirir.\n'
        + K('Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?'),
        ['bir - on'], ['iki - on', 'bir - beş', 'bir - yirmi', 'üç - on', 'iki - beş'],
        'Yönetmelik m. 13/1 uyarınca 5 inci madde kapsamındaki tüzel kişiler en az bir, en fazla on ana işlem yetkilisi belirler ve PTT’ye bildirir.', 'elektronik'))

    a(Q(B, 'orta', 'madde', [('u', 13)], [
        ('u', 13, '(2) Ana işlem yetkilisinin görev ve yetkileri şunlardır:'),
        ('u', 13, 'a) Alt işlem yetkililerini belirlemek, bunları UETS’ye eklemek veya çıkarmak.'),
        ('u', 13, 'b) UETS’de alt işlem yetkililerine rol tanımlamak.'),
        ('u', 13, 'c) Gerektiğinde alt işlem yetkililerinin yapacağı tüm işlemler ile diğer teknik işlemleri yürütmek.')],
        'Elektronik Tebligat Yönetmeliği m. 13’e göre ' + K('aşağıdakilerden hangisi ana işlem yetkilisinin görev ve yetkileri arasında __yer almaz?__'),
        ['Elektronik tebligat adresine ilişkin delil kayıtlarını silmek',
         'Elektronik tebligat ücret tarifesini belirlemek',
         'Tebligat çıkarmaya yetkili makam adına elektronik tebligat mesajını imzalamak'],
        ['Alt işlem yetkililerini belirlemek',
         'Alt işlem yetkililerini UETS’ye eklemek veya çıkarmak',
         'UETS’de alt işlem yetkililerine rol tanımlamak',
         'Gerektiğinde alt işlem yetkililerinin yapacağı tüm işlemleri yürütmek',
         'Gerektiğinde diğer teknik işlemleri yürütmek'],
        'Yönetmelik m. 13/2, ana işlem yetkilisinin görevlerini sınırlı olarak sayar: alt işlem yetkililerini belirlemek ve UETS’ye eklemek veya çıkarmak, rol tanımlamak, gerektiğinde alt işlem yetkililerinin işlemleri ile diğer teknik işlemleri yürütmek. Delil kayıtlarını silmek, ücret tarifesi belirlemek ve tebligat mesajı imzalamak bu görevler arasında değildir.', 'elektronik'))

    a(Q(B, 'orta', 'madde', [('u', 20)], [
        ('u', 20, 'PTT tarafından muhatap için tanımlanan muhafaza kapasitesinin dolması halinde veriler, usulen tebliğ edilmiş sayıldığı tarihten başlamak üzere en az altı ay boyunca muhatabın erişimine açık tutulmak kaydıyla eski tarihliden başlanarak silinebilir.')],
        'PTT tarafından muhatap için tanımlanan muhafaza kapasitesinin dolması hâlinde veriler, usulen tebliğ edilmiş sayıldığı tarihten başlamak üzere en az - - - - boyunca muhatabın erişimine açık tutulmak kaydıyla eski tarihliden başlanarak silinebilir.\n'
        + K('Elektronik Tebligat Yönetmeliği’ne göre bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?'),
        ['altı ay'], ['üç ay', 'bir yıl', 'otuz gün', 'iki yıl', 'on yıl'],
        'Yönetmelik m. 20/4 uyarınca kapasite dolduğunda veriler, usulen tebliğ edilmiş sayıldığı tarihten başlamak üzere en az altı ay muhatabın erişimine açık tutulmak kaydıyla eski tarihliden başlanarak silinebilir.', 'elektronik'))

    a(Q(B, 'zor', 'madde', [('u', 20)], [
        ('u', 20, 'a) UETS’yi kurmak, işletmek, sistemin güvenliğini ve sistemde kayıtlı verilerin muhafazasını sağlayacak her türlü tedbiri almak.'),
        ('u', 20, 'f) Elektronik tebligata ilişkin ana ve yedek sistemleri, Türkiye Cumhuriyeti mülki sınırları içerisinde bulundurmak.'),
        ('u', 20, 'ğ) Delil kayıtlarının gerçek zamanlı olarak doğrulanması hizmetini sunmak.')],
        'Elektronik Tebligat Yönetmeliği m. 20’ye göre ' + K('aşağıdakilerden hangisi PTT’nin elektronik tebligat işlemlerinin yürütülmesindeki yükümlülükleri arasında __yer almaz?__'),
        ['Elektronik tebligata ilişkin ana ve yedek sistemleri yurt dışında bulundurmak',
         'Elektronik tebligat mesajını tebligat çıkarmaya yetkili makam adına hazırlamak',
         'Kullanıma kapatılan elektronik tebligat adreslerini yeni başvuru sahiplerine tahsis etmek'],
        ['UETS’yi kurmak, işletmek ve sistemin güvenliğini sağlayacak her türlü tedbiri almak',
         'Delil kayıtlarını oluşturulduğu andan itibaren derhâl ve en geç yirmi dört saat içinde tebligat çıkarmaya yetkili makam ve mercie iletmek',
         'Delil kayıtlarının gerçek zamanlı olarak doğrulanması hizmetini sunmak',
         'Elektronik tebligat ücretinin ilgili hesaba eksiksiz yatırıldığını aynı gün UETS’ye işlemek',
         'Elektronik tebligat mesajının muhatap haricindeki kişilerce görülmemesi için gerekli tedbirleri almak'],
        'Yönetmelik m. 20/1 uyarınca PTT, ana ve yedek sistemleri Türkiye Cumhuriyeti mülki sınırları içerisinde bulundurmakla yükümlüdür; sistemleri yurt dışında tutması bir yükümlülük değildir. Tebligat mesajını hazırlamak tebligat çıkarmaya yetkili makamın işidir (m. 9/1); kapatılan adres farklı bir kullanıcıya tahsis edilemez (m. 19/2).', 'elektronik'))

    a(Q(B, 'orta', 'madde', [('u', 20)], [
        ('u', 20, '(2) PTT, UETS’ye teslim edilen elektronik tebligat mesajını, muhatabın rızası olsa dahi, tebligat çıkarmaya yetkili makam ve merciin amacı dışında herhangi bir maksatla kullanamaz ve üçüncü kişilerle paylaşamaz.')],
        'Elektronik Tebligat Yönetmeliği’ne göre, PTT’nin UETS’ye teslim edilen elektronik tebligat mesajını kullanması ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Muhatabın rızası olsa dahi mesajı, tebligat çıkarmaya yetkili makam ve merciin amacı dışında herhangi bir maksatla kullanamaz ve üçüncü kişilerle paylaşamaz.'],
        ['Muhatabın yazılı rızası alınmışsa mesajı, tebligat çıkarmaya yetkili makamın amacı dışındaki işlemlerde kullanabilir.',
         'Mesajı üçüncü kişilerle paylaşabilir, ancak içeriğini kamuoyuna açıklayamaz.',
         'Mesajı yalnızca istatistik amacıyla kullanabilir ve kamu kurumlarıyla paylaşabilir.',
         'Bakanlığın talebi hâlinde mesajı amacı dışında kullanabilir.',
         'Sistem güvenliği gerekçesiyle mesajın içeriğini üçüncü kişilere iletebilir.'],
        'Yönetmelik m. 20/2’ye göre PTT, UETS’ye teslim edilen elektronik tebligat mesajını muhatabın rızası olsa dahi tebligat çıkarmaya yetkili makam ve merciin amacı dışında kullanamaz ve üçüncü kişilerle paylaşamaz.', 'elektronik'))

    a(Q(B, 'orta', 'vaka', [('u', 12)], [
        ('u', 12, 'Süresinde bildirim yapılmadığı için yeniden elektronik tebligat çıkarılması durumunda bu tebligatın masrafı PTT tarafından karşılanır.')],
        'UETS, elektronik tebligatın muhatabın adresine ulaşıp ulaşmadığına dair delil kayıtlarını, tebligat çıkarmaya yetkili bir mercie süresinde bildirmemiş; bu nedenle merci aynı tebligatı yeniden elektronik yolla çıkarmak zorunda kalmıştır.\n'
        + K('Buna göre, Elektronik Tebligat Yönetmeliği’ne göre yeniden çıkarılan bu tebligatın masrafı kim tarafından karşılanır?'),
        ['PTT tarafından'],
        ['Tebligatı çıkaran merci tarafından', 'Tebliğ isteyen taraf tarafından', 'Muhatap tarafından', 'Adalet Bakanlığı tarafından', 'Davacı taraf tarafından'],
        'Yönetmelik m. 12’ye göre UETS delil kayıtlarını derhâl ve en geç yirmi dört saat içinde tebligat çıkarmaya yetkili makam ve mercie bildirir. Süresinde bildirim yapılmadığı için yeniden elektronik tebligat çıkarılırsa bu tebligatın masrafı PTT tarafından karşılanır.', 'elektronik'))

    a(Q(B, 'orta', 'vaka', [('u', 10)], [
        ('u', 10, '(3) Bu madde kapsamındaki bilgilendirmelerin herhangi bir nedenle yapılamamış veya geç yapılmış olması, tebligatın geçerliliğini etkilemez.')],
        'Elektronik tebligat adresine bir tebligat mesajı ulaşmış, ancak muhatabın bildirdiği elektronik posta adresine gönderilecek bilgilendirme mesajı bir aksaklık nedeniyle iletilememiştir.\n'
        + K('Buna göre, Elektronik Tebligat Yönetmeliği m. 10 uyarınca aşağıdakilerden hangisi söylenebilir?'),
        ['Bilgilendirmenin yapılamamış veya geç yapılmış olması tebligatın geçerliliğini etkilemez.'],
        ['Tebligat, bilgilendirme mesajı iletilinceye kadar yapılmış sayılmaz.',
         'Tebligat geçersiz sayılır ve yeniden çıkarılması zorunludur.',
         'Bilgilendirme yapılıncaya kadar tebligata ilişkin süreler işlemeye başlamaz.',
         'Tebligat, ancak muhatabın onayı hâlinde geçerlilik kazanır.',
         'Tebligatı çıkaran merci, tebligatı ayrıca posta yoluyla yapmak zorundadır.'],
        'Yönetmelik m. 10/3 uyarınca muhatabın bilgilendirilmesine ilişkin mesajların herhangi bir nedenle yapılamamış veya geç yapılmış olması tebligatın geçerliliğini etkilemez.', 'elektronik'))

    a(Q(B, 'orta', 'madde', [('u', 11)], [
        ('u', 11, 'Muhatap, elektronik tebligat adresine; güvenli elektronik imzasını kullanarak veya e-Devlet Kapısı üzerinden kimlik doğrulaması yaparak ya da PTT tarafından verilen şifre ile birlikte tercihine göre SMS veya elektronik posta yoluyla gönderilen tek kullanımlık doğrulama kodunu kullanarak erişir.')],
        'Elektronik Tebligat Yönetmeliği m. 11’e göre, muhatabın elektronik tebligat adresine erişim yöntemleri arasında ' + K('aşağıdakilerden hangileri yer alır?'),
        ['Güvenli elektronik imzasını kullanarak erişmek',
         'e-Devlet Kapısı üzerinden kimlik doğrulaması yaparak erişmek',
         'PTT tarafından verilen şifre ile birlikte SMS veya elektronik posta yoluyla gönderilen tek kullanımlık doğrulama kodunu kullanarak erişmek'],
        ['Yalnızca T.C. kimlik numarası ve doğum tarihini beyan ederek erişmek',
         'PTT tarafından verilen şifreyi tek başına kullanarak erişmek',
         'Kayıtlı telefon numarasına gelen sesli arama ile erişmek',
         'Tebligatı çıkaran merciin verdiği geçici parola ile erişmek',
         'Yalnızca elektronik posta adresine gönderilen bağlantıya tıklayarak erişmek'],
        'Yönetmelik m. 11 (29/11/2023 tarihli değişiklikle) uyarınca muhatap; güvenli elektronik imza, e-Devlet Kapısı kimlik doğrulaması veya PTT şifresi ile SMS ya da elektronik posta yoluyla gönderilen tek kullanımlık doğrulama kodu yöntemlerinden biriyle adresine erişir.', 'elektronik'))

    a(Q(B, 'orta', 'vaka', [('u', 17)], [
        ('u', 17, '(3) Kısıtlılık, ceza infaz kurumuna girme veya askerlik hizmeti gibi hukuki ve fiili sebeplerle elektronik tebligat hizmetinden yararlanma imkânı ortadan kalkmış muhatabın elektronik tebligat adresi, ilgilisinin bildirimi üzerine PTT tarafından bildirim tarihinden itibaren bir ay içinde kullanıma kapatılır.')],
        'Elektronik tebligat adresi sahibi bir kişi ceza infaz kurumuna girmiş ve bu nedenle elektronik tebligat hizmetinden yararlanma imkânı ortadan kalkmıştır.\n'
        + K('Buna göre, bu kişinin bildirimi üzerine elektronik tebligat adresi, Elektronik Tebligat Yönetmeliği m. 17’ye göre PTT tarafından ne zaman kullanıma kapatılır?'),
        ['Bildirim tarihinden itibaren bir ay içinde'],
        ['Bildirim tarihinden itibaren yedi gün içinde', 'Bildirim tarihinden itibaren on beş gün içinde', 'Bildirim tarihinden itibaren üç ay içinde', 'Bildirim tarihinden itibaren altı ay içinde', 'Kişinin ceza infaz kurumundan çıktığı tarihte'],
        'Yönetmelik m. 17/3 uyarınca kısıtlılık, ceza infaz kurumuna girme veya askerlik hizmeti gibi sebeplerle elektronik tebligat hizmetinden yararlanma imkânı ortadan kalkan muhatabın adresi, ilgilisinin bildirimi üzerine bildirim tarihinden itibaren bir ay içinde PTT tarafından kullanıma kapatılır.', 'elektronik'))

    a(Q(B, 'zor', 'madde', [('u', 17)], [
        ('u', 17, '(1) 5 inci maddenin birinci fıkrası kapsamındakiler için tebligatın elektronik yolla yapılması zorunluluğu ortadan kalktığı takdirde, ilgili kurum, kuruluş veya birlik tarafından bir ay içinde PTT’ye gerekli bildirim yapılır.'),
        ('u', 17, '(2) 5 inci maddenin ikinci fıkrası kapsamındakiler için oluşturulan elektronik tebligat adresi, ilgilinin talebi üzerine talep tarihinden itibaren bir ay içinde PTT tarafından kullanıma kapatılır.'),
        ('u', 17, '(4) Kapatma işlemi ilgili kurum, kuruluş veya birlikler ile PTT’nin sistemi arasında sağlanacak entegrasyon çerçevesinde otomatik olarak da yapılabilir.')],
        'Elektronik Tebligat Yönetmeliği’ne göre elektronik tebligat adresinin kullanıma kapatılması ile ilgili;\n'
        'I. 5 inci maddenin birinci fıkrası kapsamındakiler için elektronik yolla tebligat zorunluluğu ortadan kalktığında ilgili kurum, kuruluş veya birlik bir ay içinde PTT’ye gerekli bildirimi yapar.\n'
        'II. 5 inci maddenin ikinci fıkrası kapsamındakiler için oluşturulan adres, ilgilinin talebi üzerine talep tarihinden itibaren bir ay içinde PTT tarafından kullanıma kapatılır.\n'
        'III. Kapatma işlemi yalnızca ilgilinin yazılı başvurusu üzerine yapılabilir, otomatik olarak yapılamaz.\n'
        + K('numaralanmış ifadeler doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?'),
        ['D D Y'], ['D Y D', 'Y D D', 'D Y Y', 'Y Y D', 'D D D'],
        'Yönetmelik m. 17/1 ve 17/2 uyarınca I ve II doğrudur. Madde 17/4’e göre kapatma işlemi kurum, kuruluş veya birliklerle PTT’nin sistemi arasında sağlanacak entegrasyon çerçevesinde otomatik olarak da yapılabilir; bu nedenle III yanlıştır.', 'elektronik'))

    a(Q(B, 'orta', 'madde', [('u', 8)], [
        ('u', 8, '(3) PTT, 5 inci maddenin ikinci fıkrası kapsamında kalanlar için oluşturduğu elektronik tebligat adresini ilgilisine teslim eder ve bu adresi tebligat çıkarmaya yetkili makam ve mercilerin kullanımına derhâl sunar.')],
        'Elektronik Tebligat Yönetmeliği m. 8’e göre, 5 inci maddenin ikinci fıkrası kapsamında kalan bir kişi için PTT tarafından oluşturulan elektronik tebligat adresi ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Adres ilgilisine teslim edilir ve tebligat çıkarmaya yetkili makam ve mercilerin kullanımına derhâl sunulur.'],
        ['Adres, adres sahibine teslim edilmek üzere ilgili kurum, kuruluş veya birliğe gönderilir; teslim bilgisi iletildikten sonra kullanıma sunulur.',
         'Adres yalnızca muhataba sunulur, tebligat çıkarmaya yetkili makam ve mercilerin kullanımına açılmaz.',
         'Adres, başvuru tarihinden itibaren üç ay içinde oluşturulur.',
         'Adres ilgilisine teslim edilir, ancak kullanıma sunulması için Bakanlığın onayı beklenir.',
         'Adres, başvuruyu izleyen yıl içinde kullanıma sunulur.'],
        'Yönetmelik m. 8/3’e göre 5 inci maddenin ikinci fıkrası kapsamındaki kişilerin adresi ilgilisine doğrudan teslim edilir ve tebligat çıkarmaya yetkili makam ve mercilerin kullanımına derhâl sunulur. Adresin kuruma gönderilmesi usulü ise 5 inci maddenin birinci fıkrası kapsamındakiler içindir (m. 8/2).', 'elektronik'))

    a(Q(B, 'kolay', 'madde', [('u', 7)], [
        ('u', 7, '(3) (Ek:RG-29/11/2023-32384) 5 inci maddenin ikinci fıkrası kapsamında kalan gerçek veya tüzel kişiler, e-Devlet Kapısı vasıtasıyla UETS üzerinden iki aşamalı kimlik doğrulama yöntemi ile elektronik tebligat adresi almak için başvuru yapabilir.')],
        'Elektronik Tebligat Yönetmeliği’ne göre, 5 inci maddenin ikinci fıkrası kapsamında kalan gerçek veya tüzel kişiler, PTT’ye başvurmanın yanı sıra ' + K('hangi yöntemle de elektronik tebligat adresi almak için başvuru yapabilir?'),
        ['e-Devlet Kapısı vasıtasıyla UETS üzerinden iki aşamalı kimlik doğrulama yöntemi ile'],
        ['Yalnızca tebligat çıkarmaya yetkili makam aracılığıyla', 'Noter onaylı dilekçe ile vergi dairesi aracılığıyla', 'Posta yoluyla gönderecekleri imzalı dilekçe ile', 'Bakanlığın çağrı merkezi üzerinden sözlü beyanla', 'Ticaret sicili müdürlüğü aracılığıyla'],
        'Yönetmelik m. 7/3 (29/11/2023 tarihli değişiklikle eklenen fıkra) uyarınca 5 inci maddenin ikinci fıkrası kapsamındaki gerçek veya tüzel kişiler, e-Devlet Kapısı vasıtasıyla UETS üzerinden iki aşamalı kimlik doğrulama yöntemi ile de başvuru yapabilir.', 'elektronik'))

    a(Q(B, 'orta', 'vaka', [('k', '7/a')], [
        ('k', '7/a', 'Birinci fıkra kapsamı dışında kalan gerçek ve tüzel kişilere, talepleri hâlinde elektronik tebligat adresi verilir. Bu durumda bu kişilere tebligatın elektronik yolla yapılması zorunludur.')],
        'Tebligat Kanunu’nun 7/a maddesinin birinci fıkrasında sayılanlar dışında kalan bir gerçek kişi, talebi üzerine kendisine elektronik tebligat adresi verilmesini sağlamıştır.\n'
        + K('Buna göre, bu kişiye yapılacak tebligatla ilgili aşağıdakilerden hangisi doğrudur?'),
        ['Adres verildikten sonra bu kişiye tebligatın elektronik yolla yapılması zorunludur.'],
        ['Elektronik tebligat bu kişi için yalnızca isteğe bağlı bir usuldür.',
         'Elektronik adres yalnızca bir yıl süreyle geçerli olur.',
         'Bu kişiye elektronik tebligat yalnızca kamu kurumlarınca yapılabilir.',
         'Elektronik tebligat, kişinin her tebligat için ayrıca onay vermesi hâlinde yapılabilir.',
         'Elektronik tebligat zorunluluğu yalnızca icra takibi bakımından doğar.'],
        'Kanun m. 7/a ikinci fıkra uyarınca birinci fıkra kapsamı dışında kalan gerçek ve tüzel kişilere talepleri hâlinde elektronik tebligat adresi verilir ve bu durumda bu kişilere tebligatın elektronik yolla yapılması zorunludur.', 'elektronik'))

    a(Q(B, 'zor', 'madde', [('k', 'Ek Madde 2')], [
        ('k', 'Ek Madde 2', 'gerekli bildirimler, ilgili kurum, kuruluş veya birlik tarafından bir ay içinde yapılır ve bildirimi takip eden bir ay içinde Posta ve Telgraf Teşkilatı Anonim Şirketi tarafından gerekli işlem yapılır.')],
        'Tebligat Kanunu’na göre, kurum, kuruluş veya birlikler ile gerçek veya tüzel kişilerin elektronik tebligat zorunluluğuna tabi olmaları veya bu zorunluluğun ortadan kalkması hâllerinde gerekli bildirimler, ilgili kurum, kuruluş veya birlik tarafından - - - - içinde yapılır ve bildirimi takip eden - - - - içinde Posta ve Telgraf Teşkilatı Anonim Şirketi tarafından gerekli işlem yapılır.\n'
        + K('Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?'),
        ['bir ay - bir ay'], ['on beş gün - bir ay', 'bir ay - on beş gün', 'üç ay - bir ay', 'bir ay - üç ay', 'yedi gün - yedi gün'],
        'Kanun Ek Madde 2/3 uyarınca elektronik tebligat zorunluluğuna tabi olma veya bu zorunluluğun ortadan kalkması hâllerinde gerekli bildirimler ilgili kurum, kuruluş veya birlik tarafından bir ay içinde yapılır; bildirimi takip eden bir ay içinde PTT gerekli işlemi yapar.', 'elektronik'))

    a(Q(B, 'kolay', 'madde', [('u', 3)], [
        ('u', 3, 'e) Elektronik tebligat mesajı: Tebligat çıkarmaya yetkili makam ve merci tarafından güvenli elektronik imza veya elektronik sertifikayla imzalanmış, tebliğ edilecek içerik, ekli dokümanlar ve tebliğ için gerekli muhatap bilgilerinden oluşan elektronik iletiyi,')],
        'Elektronik Tebligat Yönetmeliği’nde, tebligat çıkarmaya yetkili makam ve merci tarafından güvenli elektronik imza veya elektronik sertifikayla imzalanmış, tebliğ edilecek içerik, ekli dokümanlar ve tebliğ için gerekli muhatap bilgilerinden oluşan elektronik ileti ' + K('aşağıdakilerden hangisi olarak tanımlanmıştır?'),
        ['Elektronik tebligat mesajı'], ['Delil kaydı', 'İşlem kaydı', 'Elektronik tebligat adresi', 'Zaman damgası', 'Elektronik sertifika'],
        'Yönetmelik m. 3/1-(e) bendi, elektronik tebligat mesajını bu şekilde tanımlar. Delil kaydı UETS tarafından üretilen ve elektronik sertifika ile imzalanmış kayıtlardır; elektronik tebligat adresi ise PTT tarafından oluşturulan tek ve benzersiz adrestir.', 'elektronik'))

    a(Q(B, 'orta', 'madde', [('u', 3)], [
        ('u', 3, 'b) Delil kaydı: Tebligatın; tebligat çıkarmaya yetkili makam ve merciden Ulusal Elektronik Tebligat Sistemi (UETS) tarafından teslim alındığına, muhatabın elektronik tebligat adresine ulaştığına, okunduğuna ve usulen tebliğ edilmiş sayıldığına dair üretilen ve elektronik sertifika ile imzalanmış kayıtları,')],
        'Elektronik Tebligat Yönetmeliği’nde, tebligatın UETS tarafından tebligat çıkarmaya yetkili makamdan teslim alındığına, muhatabın adresine ulaştığına, okunduğuna ve usulen tebliğ edilmiş sayıldığına dair üretilen ve elektronik sertifika ile imzalanmış kayıtlar ' + K('aşağıdakilerden hangisi olarak tanımlanmıştır?'),
        ['Delil kaydı'], ['İşlem kaydı', 'Elektronik tebligat mesajı', 'Zaman damgası', 'Adres rehberi', 'Güvenli elektronik imza'],
        'Yönetmelik m. 3/1-(b) bendinde delil kaydı bu şekilde tanımlanmıştır. İşlem kaydı ise PTT tarafından hizmet verilirken oluşan ve mevzuat gereği kaydı tutulması zorunlu bilişim sistemi işlem kayıtlarıdır.', 'elektronik'))

    a(Q(B, 'orta', 'madde', [('u', 28)], [
        ('u', 28, '(1) PTT, her yıl Ocak ayının sonuna kadar bir önceki yıla ilişkin faaliyet raporunu Bakanlığa verir.')],
        'Elektronik Tebligat Yönetmeliği’ne göre PTT, her yıl - - - - ayının sonuna kadar bir önceki yıla ilişkin faaliyet raporunu - - - - verir.\n'
        + K('Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?'),
        ['Ocak - Bakanlığa'], ['Şubat - Bakanlığa', 'Ocak - İçişleri Bakanlığına', 'Mart - Bakanlığa', 'Ocak - Cumhurbaşkanlığına', 'Aralık - Bakanlığa'],
        'Yönetmelik m. 28/1 uyarınca PTT, her yıl Ocak ayının sonuna kadar bir önceki yıla ilişkin faaliyet raporunu Bakanlığa (Adalet Bakanlığına) verir. Raporda yer alması istenen diğer hususlar her yıl en geç Aralık ayı içinde Bakanlık tarafından PTT’ye yazılı olarak bildirilir.', 'elektronik'))

    a(Q(B, 'kolay', 'madde', [('u', 27)], [
        ('u', 27, '(1) Bakanlık, PTT’nin elektronik tebligat hizmetini mevzuata uygun olarak verip vermediğini resen veya şikâyet üzerine her zaman denetleyebilir.')],
        'Elektronik Tebligat Yönetmeliği’ne göre, PTT’nin elektronik tebligat hizmetini mevzuata uygun olarak verip vermediğini resen veya şikâyet üzerine her zaman ' + K('hangisi denetleyebilir?'),
        ['Adalet Bakanlığı'], ['Bilgi Teknolojileri ve İletişim Kurumu', 'Cumhurbaşkanlığı Dijital Dönüşüm Ofisi', 'İçişleri Bakanlığı', 'Ulaştırma ve Altyapı Bakanlığı', 'Türkiye Barolar Birliği'],
        'Yönetmelik m. 27 uyarınca denetim yetkisi Bakanlığa (Adalet Bakanlığına) aittir; Bakanlık PTT’nin hizmetini resen veya şikâyet üzerine her zaman denetleyebilir.', 'elektronik'))

    a(Q(B, 'orta', 'madde', [('u', 30)], [
        ('u', 30, 'Bu Yönetmelikte hüküm bulunmayan hallerde niteliğine uygun düştüğü ölçüde 25/1/2012 tarihli ve 28184 sayılı Resmî Gazete’de yayımlanan Tebligat Kanununun Uygulanmasına Dair Yönetmelik hükümleri uygulanır.')],
        'Elektronik Tebligat Yönetmeliği’nde hüküm bulunmayan hâllerde, niteliğine uygun düştüğü ölçüde ' + K('hangi düzenlemenin hükümleri uygulanır?'),
        ['Tebligat Kanununun Uygulanmasına Dair Yönetmelik'],
        ['Elektronik İmza Kanunu', 'Posta Kanunu', 'Hukuk Muhakemeleri Kanunu', 'Elektronik Haberleşme Kanunu', 'Resmî Yazışmalarda Uygulanacak Usul ve Esaslar Hakkında Yönetmelik'],
        'Yönetmelik m. 30 uyarınca Elektronik Tebligat Yönetmeliğinde hüküm bulunmayan hâllerde niteliğine uygun düştüğü ölçüde Tebligat Kanununun Uygulanmasına Dair Yönetmelik hükümleri uygulanır.', 'elektronik'))

    a(Q(B, 'orta', 'madde', [('u', 4)], [
        ('u', 4, 'a) Teslim, bilgilendirme ve belgelendirmenin sağlanması.'),
        ('u', 4, 'ç) Entegrasyon ve işbirliğinin sağlanması.'),
        ('u', 4, 'e) Ulusal ve uluslararası standartların sağlanması.')],
        'Elektronik Tebligat Yönetmeliği m. 4’e göre ' + K('aşağıdakilerden hangisi Yönetmeliğin uygulanmasında göz önüne alınan ilkeler arasında __yer almaz?__'),
        ['Tebligat giderlerinin muhataba yüklenmesi', 'Muhatabın elektronik imza sahibi olması zorunluluğu', 'Tebligat içeriğinin kamuya açık tutulması'],
        ['Teslim, bilgilendirme ve belgelendirmenin sağlanması', 'Bilgi güvenliğinin sağlanması', 'Kişisel verilerin korunması', 'Entegrasyon ve işbirliğinin sağlanması', 'Hizmet kalitesinin sağlanması', 'Ulusal ve uluslararası standartların sağlanması'],
        'Yönetmelik m. 4/1, ilkeleri sınırlı olarak sayar: teslim, bilgilendirme ve belgelendirme; bilgi güvenliği; kişisel verilerin korunması; entegrasyon ve işbirliği; hizmet kalitesi; ulusal ve uluslararası standartlar. Diğer ifadeler bu ilkeler arasında yer almaz.', 'elektronik'))

    a(Q(B, 'zor', 'vaka', [('u', 9), ('k', '7/a')], [
        ('u', 9, '(5) Elektronik yolla tebligat, idareleri, kamu iktisadi teşebbüslerini veya sermayesinin yüzde ellisinden fazlası kamuya ait diğer ortaklıkları; adli ve idari yargı mercileri, icra müdürlükleri veya hakemler nezdinde vekil sıfatıyla temsile yetkili olan kişilerin bağlı bulunduğu birime yapılır. Temsile yetkili olan kişilerin ayrı bir elektronik tebligat adresinin bulunması bu kuralın uygulanmasına engel olmaz.')],
        'Bir kamu idaresi, mahkeme nezdinde kendi hukuk biriminde görevli bir avukat tarafından temsil edilmektedir. Bu avukatın ayrı bir elektronik tebligat adresi de bulunmaktadır.\n'
        + K('Buna göre, bu dava kapsamında çıkarılan elektronik tebligat kime yapılır?'),
        ['Avukatın bağlı bulunduğu birime yapılır; avukatın ayrı adresinin bulunması bu kuralın uygulanmasına engel olmaz.'],
        ['Yalnızca avukatın kendi elektronik tebligat adresine yapılır.',
         'Önce avukatın adresine yapılır, ulaşmazsa birime yapılır.',
         'Avukatın ayrı adresi bulunduğundan birime tebligat yapılamaz.',
         'Tebligatı çıkaran merci, hangi adrese yapılacağını dilediği gibi belirler.',
         'Avukatın ve birimin adreslerine ayrı ayrı yapılması zorunludur.'],
        'Yönetmelik m. 9/5 ve Kanun m. 7/a/(11) uyarınca idareleri adli ve idari yargı mercileri, icra müdürlükleri veya hakemler nezdinde vekil sıfatıyla temsile yetkili kişilerin bağlı bulunduğu birime elektronik tebligat yapılır. Temsile yetkili kişinin ayrı bir adresinin bulunması bu kuralın uygulanmasına engel olmaz.', 'elektronik'))

    a(Q(B, 'orta', 'madde', [('u', 5)], [
        ('u', 5, 'g) Noterler.'), ('u', 5, 'ğ) Baro levhasına yazılı avukatlar.'),
        ('u', 5, 'h) Sicile kayıtlı arabulucular ve bilirkişiler.'),
        ('u', 5, '(2) Birinci fıkra kapsamı dışında kalan gerçek ve tüzel kişilere, talepleri hâlinde elektronik tebligat adresi verilir.')],
        'Elektronik Tebligat Yönetmeliği m. 5’e göre, ' + K('aşağıdakilerden hangisi tebligatın elektronik yolla yapılmasının zorunlu olduğu kişiler arasında __yer almaz?__'),
        ['Elektronik tebligat adresi talep etmemiş gerçek kişiler', 'Elektronik tebligat adresi talep etmemiş yabancı gerçek kişiler', 'Elektronik tebligat adresi talep etmemiş gerçek kişi esnaflar'],
        ['Noterler', 'Baro levhasına yazılı avukatlar', 'Sicile kayıtlı arabulucular ve bilirkişiler', 'Kanunla kurulanlar da dâhil tüm özel hukuk tüzel kişileri', 'Kamu kurumu niteliğindeki meslek kuruluşları ve üst kuruluşları', 'Sermayesinin yüzde ellisinden fazlası kamuya ait diğer ortaklıklar'],
        'Yönetmelik m. 5/1 uyarınca noterler, baro levhasına yazılı avukatlar, sicile kayıtlı arabulucular ve bilirkişiler ile tüzel kişilerin çoğu zorunlu kapsamdadır. Birinci fıkra dışındaki gerçek kişilere ancak talepleri hâlinde adres verilir (m. 5/2); talep etmeyenler zorunlu kapsamda değildir.', 'elektronik'))

    return L
