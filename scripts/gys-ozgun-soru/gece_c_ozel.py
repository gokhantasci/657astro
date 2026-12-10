from gece_c_lib import Q, K

O = '7201:ozel'
Kz = '7201:kaza-idari-mali'


def ozel():
    L = []
    a = L.append

    a(Q(O, 'kolay', 'madde', [('t', 33)], [
        ('t', 33, '(2) 29 ve 31 inci maddeler gereğince yapılan tebligatlarda kapıya yapıştırılan ihbarname on gün süreyle kapıda kalır.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, tebliğ evrakının muhtar veya ihtiyar heyeti üyesine ya da kolluk amir veya memuruna teslim edilmesi hâlinde gösterilen adresin kapısına yapıştırılan ihbarname ' + K('kaç gün süreyle kapıda kalır?'),
        ['On gün'], ['Yedi gün', 'On beş gün', 'Otuz gün', 'Bir ay', 'Üç ay'],
        'Yönetmelik m. 33/2 uyarınca 29 ve 31 inci maddeler gereğince yapılan tebligatlarda kapıya yapıştırılan ihbarname on gün süreyle kapıda kalır.', 'ozel'))

    a(Q(O, 'zor', 'vaka', [('t', 33)], [
        ('t', 33, 'Tebliğ evrakının belirli süre içermesi durumunda, bu evrak içerdiği sürenin bitiminden itibaren üç ay daha saklanır.')],
        'Muhtara teslim edilen bir tebliğ evrakı belirli bir süre içermektedir.\n'
        + K('Buna göre, Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 33’e göre bu evrak, kendisine teslim edilen kişi tarafından ne kadar saklanır?'),
        ['İçerdiği sürenin bitiminden itibaren üç ay daha'],
        ['İçerdiği sürenin bitiminden itibaren bir ay daha', 'Teslim tarihinden itibaren on gün', 'İçerdiği sürenin bitiminden itibaren altı ay daha', 'İçerdiği süre bitince derhâl tebligatı çıkaran mercie iade edilir', 'Teslim tarihinden itibaren bir yıl'],
        'Yönetmelik m. 33/1 uyarınca tebliğ evrakı teslim edilen kişiler evrakı üç ay saklamakla yükümlüdür; evrak belirli süre içeriyorsa içerdiği sürenin bitiminden itibaren üç ay daha saklanır.', 'ozel'))

    a(Q(O, 'orta', 'madde', [('t', 41)], [
        ('t', 41, 'Yabancı ülkelere gönderilecek olan ve belirli bir günü içeren tebliğ evrakının, tebliği çıkaran merci tarafından, belirlenen günden en az üç ay önce ilgili bakanlığa gönderilmesi gerekir.')],
        'Yabancı ülkelere gönderilecek ve belirli bir günü içeren tebliğ evrakının, tebliği çıkaran merci tarafından, belirlenen günden en az - - - - önce ilgili bakanlığa gönderilmesi gerekir.\n'
        + K('Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?'),
        ['üç ay'], ['bir ay', 'iki ay', 'altı ay', 'on beş gün', 'bir yıl'],
        'Yönetmelik m. 41 uyarınca yabancı ülkelere gönderilecek ve belirli bir günü içeren tebliğ evrakı, belirlenen günden en az üç ay önce ilgili bakanlığa gönderilmelidir.', 'ozel'))

    a(Q(O, 'orta', 'madde', [('t', 39)], [
        ('t', 39, '(3) Her takvim yılı başında, tebligat işleriyle ilgili anlaşmalar hükümleri, mütekabiliyet esasları ve hangi ülkeler için avans olarak ne kadar tebligat masrafı yatırılması gerektiği Adalet Bakanlığınca Dışişleri Bakanlığından görüş alınarak Resmî Gazete’de yayımlanır.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, her takvim yılı başında tebligat işleriyle ilgili anlaşma hükümlerinin, mütekabiliyet esaslarının ve hangi ülkeler için avans olarak ne kadar tebligat masrafı yatırılması gerektiğinin yayımlanması ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Adalet Bakanlığınca, Dışişleri Bakanlığından görüş alınarak Resmî Gazete’de yayımlanır.'],
        ['Dışişleri Bakanlığınca, Adalet Bakanlığından görüş alınarak Resmî Gazete’de yayımlanır.',
         'Adalet Bakanlığınca yalnızca kendi internet sitesinde duyurulur.',
         'Posta ve Telgraf Teşkilatı Genel Müdürlüğünce Resmî Gazete’de yayımlanır.',
         'İçişleri Bakanlığınca valilikler aracılığıyla duyurulur.',
         'Hazine ve Maliye Bakanlığınca her yıl Ocak ayında ilan edilir.'],
        'Yönetmelik m. 39/3 uyarınca bu bilgiler her takvim yılı başında Adalet Bakanlığınca Dışişleri Bakanlığından görüş alınarak Resmî Gazete’de yayımlanır; yıl içindeki değişiklikler de aynı usulle ilan edilir.', 'ozel'))

    a(Q(O, 'zor', 'vaka', [('t', 40)], [
        ('t', 40, '(4) Şu kadar ki ilgili merci, adli mercilerden ibaret ise, tercüme, mütercim bulunabilecek yerdeki yetkili merciin istinabesi suretiyle yaptırılır.')],
        'Yabancı ülkede bulunan bir muhataba gönderilecek tebliğ evrakı resen tanzim edilmiştir ve ilgili merci adli mercilerden ibarettir.\n'
        + K('Buna göre, Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 40’a göre bu evrakın tercümesi nasıl yaptırılır?'),
        ['Mütercim bulunabilecek yerdeki yetkili merciin istinabesi suretiyle yaptırılır.'],
        ['Tebliğ isteyen taraftan talep edilerek noterlikte yaptırılır.', 'Yalnızca muhatabın bulunduğu ülkedeki Türkiye Büyükelçiliği tarafından yaptırılır.', 'Posta ve Telgraf Teşkilatı Genel Müdürlüğü aracılığıyla yaptırılır.', 'Tercüme yaptırılmaz, evrak Türkçe olarak gönderilir.', 'Dışişleri Bakanlığının mütercimi tarafından yapılır ve tebliğ isteyen tarafça onaylanır.'],
        'Yönetmelik m. 40/4 uyarınca ilgili merci adli mercilerden ibaretse tercüme, mütercim bulunabilecek yerdeki yetkili merciin istinabesi suretiyle yaptırılır. Tercümenin ilgili tarafça noterlikte yaptırılması ise evrakın ilgili tarafından tebligatı çıkaracak mercie verilmesi hâline ilişkindir (m. 40/2).', 'ozel'))

    a(Q(O, 'orta', 'vaka', [('t', 43), ('k', '25/a')], [
        ('t', 43, '(7) Bu maddeye göre kazaî merciler tarafından çıkarılacak tebligatta, tebliğ evrakı doğrudan o yerdeki Türkiye Büyükelçiliği veya Konsolosluğuna gönderilebilir.')],
        'Yabancı ülkede bulunan bir Türk vatandaşına, bir kazaî merci tarafından tebligat çıkarılacaktır.\n'
        + K('Buna göre, Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 43’e göre bu merci tebliğ evrakını nasıl gönderebilir?'),
        ['Doğrudan o yerdeki Türkiye Büyükelçiliği veya Konsolosluğuna gönderebilir.'],
        ['Yalnızca Dışişleri Bakanlığı aracılığıyla gönderebilir.', 'Yalnızca bağlı olduğu bakanlık kanalıyla gönderebilir.', 'Muhatabın bulunduğu ülkenin adalet bakanlığına gönderebilir.', 'Posta ve Telgraf Teşkilatı Genel Müdürlüğü aracılığıyla yabancı ülkenin posta idaresine gönderebilir.', 'Yalnızca ilanen tebligat yoluna başvurabilir.'],
        'Yönetmelik m. 43/7 ile Kanun m. 25/a son fıkra uyarınca kazaî merciler tarafından çıkarılacak tebligatta tebliğ evrakı doğrudan o yerdeki Türkiye Büyükelçiliği veya Konsolosluğuna gönderilebilir.', 'ozel'))

    a(Q(O, 'orta', 'madde', [('k', '26/A')], [
        ('k', '26/A', 'Kuzey Kıbrıs Türk Cumhuriyeti’nde konuşlu askeri birlik, karargâh ve kurumlardan Türkiye Cumhuriyeti’nde bulunan kişi veya kurumlara yapılacak tebligatlar, bu Kanun hükümlerine göre Posta ve Telgraf Teşkilatı Anonim Şirketinin istihdam ettiği ya da hizmet alımı suretiyle çalıştırdığı personel veya memur vasıtasıyla yapılır.')],
        'Tebligat Kanunu’na göre, Kuzey Kıbrıs Türk Cumhuriyeti’nde konuşlu askeri birlik, karargâh ve kurumlardan Türkiye Cumhuriyeti’nde bulunan kişi veya kurumlara yapılacak tebligatlar ' + K('hangi yolla yapılır?'),
        ['Posta ve Telgraf Teşkilatı Anonim Şirketinin istihdam ettiği ya da hizmet alımı suretiyle çalıştırdığı personel veya memur vasıtasıyla'],
        ['Yalnızca Dışişleri Bakanlığı aracılığıyla', 'Türkiye Büyükelçiliği veya Konsolosluğu aracılığıyla', 'Millî Savunma Bakanlığı aracılığıyla', 'Yalnızca kolluk görevlileri vasıtasıyla', 'Yalnızca ilanen tebligat yoluyla'],
        'Kanun m. 26/A (7517 sayılı Kanunla eklenmiştir) uyarınca KKTC’de konuşlu askeri birlik, karargâh ve kurumlardan Türkiye’deki kişi veya kurumlara yapılacak tebligatlar PTT Anonim Şirketinin istihdam ettiği ya da hizmet alımı suretiyle çalıştırdığı personel veya memur vasıtasıyla yapılır.', 'ozel'))

    a(Q(O, 'zor', 'capraz-madde', [('t', 47), ('k', 27)], [
        ('t', 47, '(1) Yabancı ülkede bulunan Türk askerî şahıslarına yapılacak tebligat bağlı bulundukları Kara, Deniz, Hava Kuvvetleri Komutanlığı, Jandarma Genel Komutanlığı ve Sahil Güvenlik Komutanlığı vasıtasıyla yapılır.')],
        'Yabancı ülkede bulunan Türk askerî şahıslarına yapılacak tebligat, Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 47’ye göre bağlı bulundukları Kara, Deniz, Hava Kuvvetleri Komutanlığı ve Jandarma Genel Komutanlığının yanı sıra ' + K('hangi komutanlık vasıtasıyla da yapılır?'),
        ['Sahil Güvenlik Komutanlığı'], ['Özel Kuvvetler Komutanlığı', 'Millî İstihbarat Teşkilatı Başkanlığı', 'Kıyı Emniyeti Genel Müdürlüğü', 'Emniyet Genel Müdürlüğü', 'Millî Savunma Üniversitesi Komutanlığı'],
        'Yönetmelik m. 47/1 uyarınca yabancı ülkedeki Türk askerî şahıslarına tebligat Kara, Deniz, Hava Kuvvetleri Komutanlığı, Jandarma Genel Komutanlığı ve Sahil Güvenlik Komutanlığı vasıtasıyla yapılır. Kanun m. 27/2’de ise Sahil Güvenlik Komutanlığı ayrıca sayılmamıştır.', 'ozel'))

    a(Q(O, 'orta', 'madde', [('k', 28)], [
        ('k', 28, 'Adresin meçhul olması halinde keyfiyet tebliğ memuru tarafından mahalle veya köy muhtarına şerh verdirilmek suretiyle tesbit edilir.')],
        'Tebligat Kanunu’na göre, adresin meçhul olması hâlinde bu durum ' + K('nasıl tespit edilir?'),
        ['Tebliğ memuru tarafından mahalle veya köy muhtarına şerh verdirilmek suretiyle'],
        ['Tebliğ memuru tarafından kolluk amirine şerh verdirilmek suretiyle', 'Tebliği çıkaran merci tarafından Cumhuriyet savcısına şerh verdirilmek suretiyle', 'Posta ve Telgraf Teşkilatı Genel Müdürlüğü müdürünce düzenlenecek tutanakla', 'Tebliğ isteyen tarafın yazılı beyanıyla', 'En yakın komşunun imzalı beyanıyla'],
        'Kanun m. 28/3 uyarınca adresin meçhul olması hâlinde keyfiyet tebliğ memuru tarafından mahalle veya köy muhtarına şerh verdirilmek suretiyle tespit edilir. Bununla beraber tebliği çıkaran merci, muhatabın adresini resmî veya hususi müessese ve dairelerden sorar ve zabıta vasıtasıyla tahkik ve tespit ettirir.', 'ozel'))

    a(Q(O, 'zor', 'madde', [('k', 28)], [
        ('k', 28, 'Yabancı memleketlerde oturanlara ilanen tebligat yapılmasını icabettiren ahvalde tebliği çıkaran merci, tebliğ olunacak evrak ile ilan suretlerini yabancı memlekette bulunan kimsenin malüm adresine ayrıca iadeli taahhütlü mektupla gönderir ve posta makbuzunu dosyasına koyar.')],
        'Tebligat Kanunu’na göre, yabancı memleketlerde oturanlara ilanen tebligat yapılmasını gerektiren hâllerde tebliği çıkaran merci, tebliğ olunacak evrak ile ilan suretlerini yabancı memlekette bulunan kimsenin bilinen adresine ' + K('ayrıca nasıl gönderir?'),
        ['İadeli taahhütlü mektupla gönderir ve posta makbuzunu dosyasına koyar.'],
        ['Adi posta ile gönderir ve gönderi tarihini dosyaya şerh eder.', 'Yalnızca elektronik posta ile gönderir.', 'Dışişleri Bakanlığı aracılığıyla gönderir ve makbuzu bakanlıktan ister.', 'Yalnızca telgrafla gönderir.', 'Muhatabın yurt içindeki yakınlarına teslim eder.'],
        'Kanun m. 28/4 uyarınca yabancı memlekette oturanlara ilanen tebligat gerektiğinde merci, tebliğ evrakı ile ilan suretlerini kimsenin bilinen adresine ayrıca iadeli taahhütlü mektupla gönderir ve posta makbuzunu dosyasına koyar.', 'ozel'))

    a(Q(O, 'orta', 'madde', [('t', 49)], [
        ('t', 49, 'b) Tebliğ olunacak evrak ve ilan sureti bir ay süreyle tebliği çıkaran mercide herkesin kolayca görebileceği bir yere asılır.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, ilanen tebligatta tebliğ olunacak evrak ve ilan sureti, tebliği çıkaran mercide herkesin kolayca görebileceği bir yere ' + K('ne kadar süreyle asılır?'),
        ['Bir ay süreyle'], ['Yedi gün süreyle', 'On beş gün süreyle', 'On gün süreyle', 'Üç ay süreyle', 'Kırk beş gün süreyle'],
        'Yönetmelik m. 49/1-(b) uyarınca tebliğ olunacak evrak ve ilan sureti bir ay süreyle tebliği çıkaran mercide herkesin kolayca görebileceği bir yere asılır.', 'ozel'))

    a(Q(O, 'zor', 'vaka', [('t', 49)], [
        ('t', 49, 'Muhatabın en güvenilir bir şekilde öğrenmesini sağlayabileceği umulan gazete, tebliği çıkaran merciin bulunduğu yerde yayımlanan bir gazete ise, ayrıca bir diğer gazete ile ilan yapılmaz.')],
        'İlanen tebligata karar veren bir merci, muhatabın tebligatı en güvenilir şekilde öğrenmesini sağlayabileceği umulan gazetenin kendi bulunduğu yerde yayımlanan bir gazete olduğunu tespit etmiştir.\n'
        + K('Buna göre, Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 49’a göre aşağıdakilerden hangisi doğrudur?'),
        ['Ayrıca bir diğer gazete ile ilan yapılmaz.'],
        ['Ülke genelinde yayımlanan ikinci bir gazetede de ilan yapılması zorunludur.', 'İlan yalnızca Basın İlan Kurumu aracılığıyla elektronik ortamda yapılır.', 'Gazete ilanı yerine yalnızca mercide asılarak ilan yapılır.', 'İlan, mutlaka yabancı ülke gazetesiyle de yaptırılır.', 'Gazetede yapılan ilanın yanı sıra tebliğ evrakı muhtara da teslim edilir.'],
        'Yönetmelik m. 49/1-(a) uyarınca muhatabın en güvenilir şekilde öğrenmesini sağlayabileceği umulan gazete, tebliği çıkaran merciin bulunduğu yerde yayımlanan bir gazete ise ayrıca bir diğer gazete ile ilan yapılmaz. İlan ayrıca elektronik ortamda Basın İlan Kurumu vasıtasıyla yapılır.', 'ozel'))

    a(Q(O, 'orta', 'madde', [('t', 51), ('k', 30)], [
        ('t', 51, 'İlanda; ilgililerin ad ve soyadları, işleri, yerleşim yeri veya mesken ya da işyeri adresleri, tebliğ olunacak evrakın içeriğinin özeti, tebliğin anlaşılabilecek şekilde konusu, sebebi, ilanın hangi merciden verildiği, ilan daveti gerektiriyorsa nerede ve ne için, hangi gün ve saatte hazır bulunacağı hususlarına yer verilir.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 51’e göre ' + K('aşağıdakilerden hangisi ilanda yer verilmesi gereken hususlar arasında __sayılmamıştır?__'),
        ['İlgililerin anne ve baba adları', 'Tebliğ masrafının miktarı', 'Tebliği isteyen tarafın vekilinin baro sicil numarası'],
        ['İlgililerin ad ve soyadları', 'İlgililerin işleri', 'İlgililerin yerleşim yeri veya mesken ya da işyeri adresleri', 'Tebliğ olunacak evrakın içeriğinin özeti', 'İlanın hangi merciden verildiği', 'İlan daveti gerektiriyorsa nerede ve ne için, hangi gün ve saatte hazır bulunulacağı'],
        'Yönetmelik m. 51 ve Kanun m. 30 uyarınca ilanda ad ve soyadlar, işler, adresler, evrak içeriğinin özeti, tebliğin konusu ve sebebi, ilanın hangi merciden verildiği ve davet varsa yer, gün ve saat yazılır. Anne ve baba adı, masraf miktarı ve baro sicil numarası bu hususlar arasında sayılmamıştır.', 'ozel'))

    a(Q(O, 'zor', 'madde', [('t', 48)], [
        ('t', 48, '(2) Tebligatı çıkaran merci, muhatabın adresini öncelikle resmî veya özel kurum ve dairelerden, bunlardan sonuç alınamadığı takdirde kolluk vasıtasıyla araştırabilir ve tespit ettirebilir.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, kendisine tebligat yapılamayan ve adresi tebliğ memuru tarafından tespit edilemeyen kişinin adresinin araştırılmasında tebligatı çıkaran merci ' + K('hangi sırayı izler?'),
        ['Adresi öncelikle resmî veya özel kurum ve dairelerden araştırır; bunlardan sonuç alınamazsa kolluk vasıtasıyla araştırabilir ve tespit ettirebilir.'],
        ['Adresi öncelikle kolluk vasıtasıyla araştırır; sonuç alınamazsa resmî veya özel kurum ve dairelerden sorar.', 'Adresi yalnızca komşuların beyanına dayanarak belirler.', 'Adres araştırması yapmaksızın doğrudan ilanen tebligata gider.', 'Adresi yalnızca muhtardan sorarak tespit eder.', 'Adresi tebliğ isteyen tarafa araştırtır.'],
        'Yönetmelik m. 48/2 uyarınca merci muhatabın adresini öncelikle resmî veya özel kurum ve dairelerden, bunlardan sonuç alınamazsa kolluk vasıtasıyla araştırabilir ve tespit ettirebilir. Araştırmaya rağmen tespit edilememesi hâlinde adres meçhul sayılır; ilanen tebligat ise son çaredir (m. 48/4).', 'ozel'))

    a(Q(O, 'orta', 'vaka', [('k', 31), ('t', 52)], [
        ('t', 52, 'İlan yoluyla tebliğ, son ilan tarihinden itibaren yedi gün sonra yapılmış sayılır.')],
        'Bir merci, adresi meçhul muhataba ilanen tebligat yapmış, son ilanı 5 Mayıs 2026 tarihinde yayımlatmıştır. Merci, işin gereğine göre daha uzun bir süre tayin etmemiştir.\n'
        + K('Buna göre, bu tebliğ hangi tarihte yapılmış sayılır?'),
        ['12 Mayıs 2026'], ['5 Mayıs 2026', '6 Mayıs 2026', '19 Mayıs 2026', '20 Mayıs 2026', '4 Haziran 2026'],
        'Kanun m. 31 ve Yönetmelik m. 52 uyarınca ilanen tebliğ, son ilan tarihinden itibaren yedi gün sonra yapılmış sayılır. Merci daha uzun süre tayin etmediğinden 5 Mayıs 2026 tarihine yedi gün eklenerek 12 Mayıs 2026 bulunur. Merciin tayin edeceği daha uzun süre onbeş günü geçemez.', 'ozel'))

    a(Q(O, 'orta', 'vaka', [('k', 32), ('t', 53)], [
        ('t', 53, '(2) Muhatabın tebliği öğrendiğini beyan ettiği tarih, tebliğ tarihi olarak kabul edilir.')],
        'Usulüne aykırı yapılmış bir tebligatın muhatabı, tebliği öğrendiğini 14 Nisan 2026 tarihli beyanıyla bildirmiştir.\n'
        + K('Buna göre, Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 53 uyarınca tebliğ tarihi hangisidir?'),
        ['Muhatabın tebliği öğrendiğini beyan ettiği tarih'],
        ['Usulsüz tebligatın evrakının düzenlendiği tarih', 'Tebligatı çıkaran merciin karar tarihi', 'Tebliğ mazbatasının düzenlendiği tarih', 'Tebligat evrakının posta idaresine teslim edildiği tarih', 'Muhatabın ilk işlem yaptığı tarih'],
        'Kanun m. 32 ve Yönetmelik m. 53 uyarınca tebliğ usulüne aykırı yapılmış olsa bile muhatabı tebliği öğrenmişse geçerlidir; muhatabın tebliği öğrendiğini beyan ettiği tarih tebliğ tarihi kabul edilir. Muhatap evrakı alırsa ya da içeriğini öğrenirse tebliği öğrenmiş sayılır.', 'ozel'))

    a(Q(O, 'zor', 'vaka', [('k', 24), ('t', 37)], [
        ('t', 37, 'a) Kendisine tebliğ yapılan kişinin sol elinin başparmağı, sol elinin baş parmağı yoksa aynı elinin diğer bir parmağı, sol eli yoksa sağ elinin baş parmağı, bu da yoksa diğer parmaklarından biri bastırılır.')],
        'İmza edecek kadar yazı bilmeyen bir muhatap için komşusunun huzurunda tebligat yapılacaktır. Muhatabın sol eli bulunmamakta, sağ elinin ise tüm parmakları mevcuttur.\n'
        + K('Buna göre, tebligat mazbatasına hangi parmağı bastırılır?'),
        ['Sağ elinin başparmağı'],
        ['Sağ elinin işaret parmağı', 'Sağ elinin serçe parmağı', 'Parmak bastırılmaz, tebliğ evrakı muhataba verilir', 'Sol ayağının başparmağı', 'Sağ elinin diğer parmaklarından biri'],
        'Yönetmelik m. 37/1-(a) ve Kanun m. 24 uyarınca önce sol elin başparmağı, yoksa aynı elin diğer bir parmağı, sol el yoksa sağ elin başparmağı, o da yoksa diğer parmaklardan biri bastırılır. Evrakın muhataba verilmesi ancak iki elin de bulunmaması hâlinde söz konusudur.', 'ozel'))

    a(Q(O, 'orta', 'madde', [('t', 45)], [
        ('t', 45, '(5) Türkiye’de kendilerine tebligat yapılamayacak olan elçi, elçilik katibi gibi kişiler Dışişleri Bakanlığı tarafından belirlenir.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, Türkiye’de kendilerine tebligat yapılamayacak olan elçi, elçilik katibi gibi kişileri ' + K('hangi makam belirler?'),
        ['Dışişleri Bakanlığı'], ['Adalet Bakanlığı', 'İçişleri Bakanlığı', 'Cumhurbaşkanlığı', 'Posta ve Telgraf Teşkilatı Genel Müdürlüğü', 'Tebligatı çıkaran merci'],
        'Yönetmelik m. 45/5 uyarınca Türkiye’de kendilerine tebligat yapılamayacak elçi, elçilik katibi gibi kişiler Dışişleri Bakanlığı tarafından belirlenir. Bu hâllerde tebellüğden kaçınma gibi diğer işlemler yapılmaz, evrak iade edilir.', 'ozel'))

    a(Q(O, 'zor', 'capraz-madde', [('t', 42), ('t', 43), ('t', 46)], [
        ('t', 42, 'Yabancı ülkede kendisine tebligat yapılacak kişi Türk vatandaşı olmadığı takdirde, tebligat o ülkenin yetkili makamı vasıtasıyla yapılır.'),
        ('t', 43, '(1) Yabancı ülkede kendisine tebligat yapılacak kişi, Türk vatandaşı olduğu takdirde tebligat, o yerdeki Türkiye siyasi memuru veya konsolosu vasıtasıyla da yapılabilir.'),
        ('t', 46, '(1) Resmî görevle yabancı ülkede bulunan Türk memurlarına 38 inci maddenin birinci fıkrası veya 43 üncü madde hükümlerine göre tebliğ yapılır.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre yabancı ülkelerde yapılacak tebligatla ilgili;\n'
        'I. Kendisine tebligat yapılacak kişi Türk vatandaşı değilse tebligat o ülkenin yetkili makamı vasıtasıyla yapılır.\n'
        'II. Kendisine tebligat yapılacak kişi Türk vatandaşı ise tebligat yalnızca Türkiye siyasi memuru veya konsolosu vasıtasıyla yapılabilir.\n'
        'III. Resmî görevle yabancı ülkede bulunan Türk memurlarına 38 inci maddenin birinci fıkrası veya 43 üncü madde hükümlerine göre tebliğ yapılır.\n'
        + K('numaralanmış ifadeler doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?'),
        ['D Y D'], ['D D D', 'Y D D', 'D D Y', 'Y Y D', 'D Y Y'],
        'Yönetmelik m. 42 uyarınca Türk vatandaşı olmayan kişiye tebligat o ülkenin yetkili makamı vasıtasıyla yapılır (I doğru). Madde 43/1 uyarınca Türk vatandaşına tebligat Türkiye siyasi memuru veya konsolosu vasıtasıyla da yapılabilir; yani bu yol tek yol değildir (II yanlış). Madde 46 uyarınca resmî görevle yurt dışında bulunan Türk memurlarına 38/1 veya 43 hükümlerine göre tebliğ yapılır (III doğru).', 'ozel'))

    a(Q(O, 'orta', 'madde', [('t', 38)], [
        ('t', 38, '(3) Dışişleri Bakanlığı ve tebliği çıkaran merciin bağlı olduğu bakanlık tebliğ evrakını, 39, 40, 41, 43 ve 47 nci madde hükümlerine göre düzenlenip düzenlenmediği yönünden inceler, varsa yanlışlık ve eksiklikleri düzelttirir veya tamamlattırır.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, yabancı ülkelerde bulunanlara tebliğ olunacak evrakın ilgili maddelere göre düzenlenip düzenlenmediğini ' + K('hangi makamlar inceler?'),
        ['Dışişleri Bakanlığı ve tebliği çıkaran merciin bağlı olduğu bakanlık'],
        ['Yalnızca Dışişleri Bakanlığı', 'Yalnızca tebliği çıkaran merciin bağlı olduğu bakanlık', 'Adalet Bakanlığı ve İçişleri Bakanlığı', 'Posta ve Telgraf Teşkilatı Genel Müdürlüğü', 'Türkiye Büyükelçiliği veya Konsolosluğu'],
        'Yönetmelik m. 38/3 uyarınca Dışişleri Bakanlığı ve tebliği çıkaran merciin bağlı olduğu bakanlık, tebliğ evrakının 39, 40, 41, 43 ve 47 nci maddelere göre düzenlenip düzenlenmediğini inceler; yanlışlık ve eksikliklerin düzelttirilmesini veya tamamlattırılmasını sağlar.', 'ozel'))

    a(Q(O, 'orta', 'madde', [('t', 39)], [
        ('t', 39, '(2) Yabancı ülkelere gönderilecek tebliğ evrakında; muhatabın adı ve soyadı, tam adresi ve uyruğu gösterilir.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, yabancı ülkelere gönderilecek tebliğ evrakında muhatabın adı ve soyadı ile tam adresinin yanı sıra ' + K('aşağıdakilerden hangisi gösterilir?'),
        ['Uyruğu'], ['Doğum yeri', 'T.C. kimlik numarası', 'Anne ve baba adı', 'Medeni hâli', 'Mesleği'],
        'Yönetmelik m. 39/2 uyarınca yabancı ülkelere gönderilecek tebliğ evrakında muhatabın adı ve soyadı, tam adresi ve uyruğu gösterilir.', 'ozel'))

    return L


def kaza():
    L = []
    a = L.append

    a(Q(Kz, 'zor', 'capraz-madde', [('t', 58), ('k', 36)], [
        ('k', 36, 'Celse esnasında veya kalemde, soruşturmaya, davaya ya da takibe ait evrakın, taraflara, ilgili üçüncü kişilere, katılana veya vekillerine tutanağa geçirilmek suretiyle veya imza karşılığında, tebliğ konusu belirtilerek tevdii, tebliğ hükmündedir.'),
        ('t', 58, 'Celse esnasında veya kalemde soruşturmaya, davaya ya da takibe ait evrakın; taraflara, ilgili üçüncü kişilere, katılana, vekillere veya kanuni temsilcilere tutanağa geçirilmek suretiyle veya imza karşılığında, tebliğ konusu belirtilerek tevdii, tebliğ hükmündedir.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 58’e göre, celse esnasında veya kalemde tutanağa geçirilmek suretiyle ya da imza karşılığında evrakın tevdii tebliğ hükmündedir. Taraflar, ilgili üçüncü kişiler, katılan ve vekillerin yanı sıra Yönetmelikte ' + K('hangi kişiler de sayılmıştır?'),
        ['Kanuni temsilciler'], ['Bilirkişiler', 'Tanıklar', 'Mahkeme kâtipleri', 'Avukat büro personeli', 'Muhtarlar'],
        'Kanun m. 36’da taraflar, ilgili üçüncü kişiler, katılan ve vekilleri sayılmıştır. Yönetmelik m. 58 ise bunlara kanuni temsilcileri de ekler. Bu durumda ayrıca tebliğ mazbatası düzenlenmesi gerekmez ve masraf alınmaz.', 'kaza'))

    a(Q(Kz, 'zor', 'capraz-madde', [('t', 59), ('t', 60), ('t', 61)], [
        ('t', 59, 'Celse esnasında kazaî merci tarafından, sıfatları usulen tespit edilen avukat kâtiplerine ve stajyerlerine bir sonraki celse gün ve saatinin bildirilmesi, avukata tebliğ hükmündedir.'),
        ('t', 60, 'Vekil vasıtasıyla takip edilen davalarda, vekil, makbuz karşılığında diğer vekile tebligat yapabilir.'),
        ('t', 61, '59 uncu ve 60 ıncı maddeler gereğince yapılan tebligatta, ayrıca tebliğ mazbatası tanzim edilmez.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre kazaî tebligatla ilgili;\n'
        'I. Celse esnasında kazaî merci tarafından sıfatları usulen tespit edilen avukat kâtiplerine bir sonraki celse gün ve saatinin bildirilmesi avukata tebliğ hükmündedir.\n'
        'II. Vekil vasıtasıyla takip edilen davalarda vekil, makbuz karşılığında diğer vekile tebligat yapabilir.\n'
        'III. Vekillerin birbirlerine yaptığı tebligat için ayrıca tebliğ mazbatası düzenlenmesi zorunludur.\n'
        + K('numaralanmış ifadeler doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?'),
        ['D D Y'], ['D D D', 'D Y D', 'Y D D', 'Y Y D', 'D Y Y'],
        'Yönetmelik m. 59 ve 60 uyarınca I ve II doğrudur. Madde 61’e göre 59 ve 60 ıncı maddeler gereğince yapılan tebligatta ayrıca tebliğ mazbatası tanzim edilmez; bu nedenle III yanlıştır.', 'kaza'))

    a(Q(Kz, 'orta', 'madde', [('t', 64), ('k', 41)], [
        ('t', 64, 'Adli, idari ve askerî yargı yerleriyle diğer adalet daireleri, resen veya talep halinde, işin mahiyetine göre, memurları vasıtasıyla tebligat yapılmasına karar verebilirler.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 64’e göre, resen veya talep hâlinde işin mahiyetine göre memurları vasıtasıyla tebligat yapılmasına karar verebilecek mercilerin arasında ' + K('aşağıdakilerden hangileri yer alır?'),
        ['Adli yargı yerleri', 'İdari yargı yerleri', 'Askerî yargı yerleri'],
        ['Belediyeler', 'Barolar', 'Muhtarlıklar', 'Vergi daireleri', 'İl özel idareleri'],
        'Yönetmelik m. 64 uyarınca adli, idari ve askerî yargı yerleriyle diğer adalet daireleri resen veya talep halinde işin mahiyetine göre memurları vasıtasıyla tebligat yapılmasına karar verebilir.', 'kaza'))

    a(Q(Kz, 'orta', 'vaka', [('t', 65), ('k', 43)], [
        ('t', 65, 'Tebligatın belgelendirilmesi için, elektronik ortamda güvenli elektronik imzalı olarak gönderilen evrak hariç olmak üzere Cumhuriyet savcısı tarafından evrak aslına “Görüldü” ibaresi yazılarak imzalanır.')],
        'Bir Cumhuriyet başsavcılığına yapılacak tebligat, tebliğ olunacak evrak elektronik ortamda güvenli elektronik imzalı olarak gönderilmek suretiyle yapılmıştır.\n'
        + K('Buna göre, Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 65 uyarınca bu tebligatın belgelendirilmesi bakımından aşağıdakilerden hangisi doğrudur?'),
        ['Evrak aslına Cumhuriyet savcısı tarafından “Görüldü” ibaresinin yazılarak imzalanması aranmaz.'],
        ['Evrak aslına Cumhuriyet savcısı tarafından “Görüldü” ibaresi yazılarak imzalanması zorunludur.', 'Tebligat ayrıca PTT aracılığıyla ikinci kez yapılmak zorundadır.', 'Tebliğ mazbatası düzenlenerek tebliğ memurunca imzalanması zorunludur.', 'Tebligat, evrak aslının başsavcılıkta elden gösterilmesiyle ayrıca tekrarlanmalıdır.', 'Tebligat geçerli sayılmaz.'],
        'Yönetmelik m. 65/1 uyarınca Cumhuriyet başsavcılığına tebligat, evrak aslının gösterilmesi ya da elektronik ortamda gönderilmesi suretiyle yapılır. Elektronik ortamda güvenli elektronik imzalı olarak gönderilen evrak hariç olmak üzere evrak aslına “Görüldü” ibaresi yazılarak imzalanır. Tebliğ bir sürenin başlangıcına esas olacaksa evrakın gösterildiği gün de yazılır.', 'kaza'))

    a(Q(Kz, 'orta', 'madde', [('t', 66)], [
        ('t', 66, 'a) Tebliği çıkaran merciin adını,'),
        ('t', 66, 'b) Tebliği talep veya emreden makam veya merciin adını,'),
        ('t', 66, 'c) Tebliğ olunan şahsın, adını, soyadını ve künyesini,'),
        ('t', 66, 'e) Tebliğ ve tebellüğ eden şahısların imzalarını,')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 66’ya göre askerî kaza makam ve mercilerince askerî şahıslara yapılacak tebligatta düzenlenen tebellüğ ilmühaberinde ' + K('aşağıdakilerden hangisinin bulunması __gerekmez?__'),
        ['Tebliğ masrafının miktarı', 'Tebliğ memurunun sicil numarası', 'Tebliğ olunan şahsın savunması'],
        ['Tebliği çıkaran merciin adı', 'Tebliği talep veya emreden makam veya merciin adı', 'Tebliğ olunan şahsın adı, soyadı ve künyesi', 'Tebliğin konusu', 'Tebliğin nerede yapıldığı, tarihi ve saati', 'Tebliğ ve tebellüğ eden şahısların imzaları'],
        'Yönetmelik m. 66/2 uyarınca tebellüğ ilmühaberi; tebliği çıkaran merciin adını, talep veya emreden makam ya da merciin adını, tebliğ olunan şahsın adı, soyadı ve künyesini, tebliğin konusunu, nerede yapıldığını, tarihi ve saatini ile tebliğ ve tebellüğ eden şahısların imzalarını içermelidir.', 'kaza'))

    a(Q(Kz, 'orta', 'vaka', [('t', 68), ('k', 47)], [
        ('t', 68, '(2) Şu kadar ki, yalnız evrakı tebellüğ için vekalet verilen kişiye temsil ettiği kişilerin sayısı kadar nüsha verilir.')],
        'Yalnız evrakı tebellüğ için vekâlet verilen bir kişi, dört kişiyi temsil etmektedir.\n'
        + K('Buna göre, Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 68’e göre bu kişiye tebliğ olunacak evrakın kaç nüshası verilir?'),
        ['Dört nüsha'], ['Bir nüsha', 'İki nüsha', 'Üç nüsha', 'Beş nüsha', 'Sekiz nüsha'],
        'Yönetmelik m. 68/1 uyarınca birden fazla kişinin temsilcisine tebliğ olunacak evrakın ancak bir nüshası verilir. Şu kadar ki, yalnız evrakı tebellüğ için vekâlet verilen kişiye temsil ettiği kişilerin sayısı kadar nüsha verilir; dört kişi temsil edildiğinden dört nüsha verilir.', 'kaza'))

    a(Q(Kz, 'orta', 'madde', [('t', 68)], [
        ('t', 68, '(3) Evrakı tebellüğ için temsilci tayin ederek merciine bildirmiş olan kişiye tebligat yapılmaz.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, evrakı tebellüğ için temsilci tayin ederek bunu tebligatı çıkaran mercie bildirmiş olan kişiye ' + K('ilişkin aşağıdakilerden hangisi doğrudur?'),
        ['Kendisine tebligat yapılmaz.'],
        ['Kendisine ayrıca tebligat yapılması zorunludur.', 'Kendisine yalnızca ilanen tebligat yapılabilir.', 'Kendisine yalnızca temsilcisiyle birlikte tebligat yapılabilir.', 'Kendisine yalnızca elektronik yolla tebligat yapılır.', 'Temsilci tayini tebligat bakımından sonuç doğurmaz.'],
        'Yönetmelik m. 68/3 uyarınca evrakı tebellüğ için temsilci tayin ederek merciine bildirmiş olan kişiye tebligat yapılmaz.', 'kaza'))

    a(Q(Kz, 'kolay', 'madde', [('t', 69), ('k', 48)], [
        ('t', 69, 'Gümrük ve tekel işlerinde, kendi kanunlarının imkân verdiği hallerde, işlemin yapıldığı yerde hazır bulunan ilgiliye tebligat, bu işle görevli memurlar vasıtasıyla yapılır.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, gümrük ve tekel işlerinde kendi kanunlarının imkân verdiği hâllerde, işlemin yapıldığı yerde hazır bulunan ilgiliye tebligat ' + K('kimler vasıtasıyla yapılır?'),
        ['Bu işle görevli memurlar'], ['Posta ve Telgraf Teşkilatı Genel Müdürlüğü', 'Mahalli mülki idare amiri', 'Muhtar veya ihtiyar heyeti üyeleri', 'Cumhuriyet başsavcılığı', 'Noterler'],
        'Yönetmelik m. 69 ve Kanun m. 48 uyarınca gümrük ve tekel işlerinde kendi kanunlarının imkân verdiği hâllerde işlemin yapıldığı yerde hazır bulunan ilgiliye tebligat bu işle görevli memurlar vasıtasıyla yapılır.', 'kaza'))

    a(Q(Kz, 'orta', 'madde', [('t', 70), ('k', 49)], [
        ('t', 70, 'Kendilerine bu durumu belgeleyen bir makbuz verilir.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 70’e göre, tapuda kayıtlı taşınmaz hak sahiplerinin adreslerini tapu idaresine bildirmeleri hâlinde kendilerine ' + K('aşağıdakilerden hangisi verilir?'),
        ['Bu durumu belgeleyen bir makbuz'], ['Adres tescil belgesi', 'Noter onaylı adres beyanı', 'Tebligat kimlik kartı', 'Adres bildirim sertifikası', 'Mahalle muhtarlığından alınmış ilmühaber'],
        'Yönetmelik m. 70 uyarınca tapuda kayıtlı taşınmazların veya miras, istimlak, cebrî icra ya da mahkeme ilâmıyla iktisapta bulunan hak sahipleri adreslerini tapu idaresine bildirmeye mecburdur ve kendilerine bu durumu belgeleyen bir makbuz verilir.', 'kaza'))

    a(Q(Kz, 'orta', 'madde', [('k', 49)], [
        ('k', 49, 'Tapuda kayıtlı taşınmazların veya miras, istimlak, cebrî icra veya mahkeme ilâmı ile iktisapta bulunan hak sahipleri, adreslerini ve değiştirdikleri takdirde yenisini, bulundukları yerin tapu idaresine bildirmeye mecburdur.')],
        'Tebligat Kanunu m. 49’a göre ' + K('aşağıdakilerden hangisi adresini bulundukları yerin tapu idaresine bildirmeye mecbur olan hak sahipleri arasında __sayılmamıştır?__'),
        ['Taşınmazı yalnızca kiralamış olan kişiler', 'Tapuda kayıtlı olmayıp taşınmazı yalnızca kullanan kişiler', 'Tapu kayıtlarını yalnızca inceleyen üçüncü kişiler'],
        ['Tapuda kayıtlı taşınmazların hak sahipleri', 'Miras yoluyla iktisapta bulunan hak sahipleri', 'İstimlak yoluyla iktisapta bulunan hak sahipleri', 'Cebrî icra yoluyla iktisapta bulunan hak sahipleri', 'Mahkeme ilâmı ile iktisapta bulunan hak sahipleri'],
        'Kanun m. 49 uyarınca tapuda kayıtlı taşınmazların veya miras, istimlak, cebrî icra ya da mahkeme ilâmı ile iktisapta bulunan hak sahipleri adreslerini tapu idaresine bildirmeye mecburdur. Hak sahiplerinin adres bildirmemeleri hâlinde adres kayıt sistemindeki adresleri tebligat adresi kabul edilir.', 'kaza'))

    a(Q(Kz, 'orta', 'madde', [('t', 71), ('k', 50)], [
        ('t', 71, '(1) Sayıştay tarafından yapılacak tebligat, tebliğ yapılacak kişilerden merkez teşkilatlarında görevli bulunanlara bağlı oldukları daireler, bunların haricinde kalanlara mahalli mülki amiri vasıtasıyla ve memur marifetiyle yaptırılır.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, Sayıştay tarafından yapılacak tebligatın merkez teşkilatında görevli bulunanlara ' + K('hangi yolla yaptırılır?'),
        ['Bağlı oldukları daireler vasıtasıyla'], ['Mahalli mülki amir vasıtasıyla', 'Posta ve Telgraf Teşkilatı Genel Müdürlüğü vasıtasıyla', 'Cumhuriyet başsavcılığı vasıtasıyla', 'Noterler vasıtasıyla', 'İlanen'],
        'Yönetmelik m. 71/1 uyarınca Sayıştay tarafından yapılacak tebligat, merkez teşkilatında görevli kişilere bağlı oldukları daireler, bunların dışında kalanlara ise mahalli mülki amiri vasıtasıyla ve memur marifetiyle yaptırılır.', 'kaza'))

    a(Q(Kz, 'orta', 'madde', [('t', 72), ('k', 51)], [
        ('t', 72, 'Özel kanunlarda tebligata ilişkin bir hüküm bulunmaması halinde mali tebliğler, Tebligat Kanunu ve bu Yönetmelik hükümlerine göre yapılır.')],
        'Özel kanunlarda tebligata ilişkin bir hüküm bulunmaması hâlinde malî tebliğlerin hangi hükümlere göre yapılacağı hususunda ' + K('Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre aşağıdakilerden hangisi doğrudur?'),
        ['Tebligat Kanunu ve bu Yönetmelik hükümlerine göre yapılır.'],
        ['Yalnızca Hukuk Muhakemeleri Kanunu hükümlerine göre yapılır.', 'Yalnızca ilgili idarenin iç düzenlemelerine göre yapılır.', 'Yalnızca Posta Kanunu hükümlerine göre yapılır.', 'Malî tebligat yapılamaz.', 'Yalnızca Sayıştay mevzuatına göre yapılır.'],
        'Yönetmelik m. 72 ve Kanun m. 51 uyarınca özel kanunlarda tebligata ilişkin bir hüküm bulunmayan hâllerde malî tebliğler Tebligat Kanunu ve Yönetmelik hükümlerine göre yapılır.', 'kaza'))

    a(Q(Kz, 'zor', 'madde', [('t', 76)], [
        ('t', 76, 'Usulüne uygun olmayan evrak, sebebi tevdi listesinde yazılarak iade edilir.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, PTT İşletmesine tevdi edilen tebliğ evrakının tebliğ mazbatası dışında kalan kısımlarının tamamen doldurulup doldurulmadığı ve posta pullarının tarifeye göre yapıştırılıp yapıştırılmadığı ' + K('nasıl denetlenir ve usulüne uygun olmayan evrak ne yapılır?'),
        ['Evrakı tevdi edenin huzurunda tetkik edilir; usulüne uygun olmayan evrak, sebebi tevdi listesinde yazılarak iade edilir.'],
        ['Evrak tevdi edenin yokluğunda tetkik edilir; usulüne uygun olmayan evrak dosyada muhafaza edilir.', 'Evrak tetkik edilmeksizin kabul edilir; eksiklikler tebliğ memurunca giderilir.', 'Evrak yalnızca Adalet Bakanlığınca tetkik edilir.', 'Usulüne uygun olmayan evrak tebliğ edilir, eksiklik sonradan tamamlanır.', 'Usulüne uygun olmayan evrak sebebi yazılmaksızın iade edilir.'],
        'Yönetmelik m. 76 uyarınca PTT İşletmesi, tebliğ mazbatası haricindeki kısımların doldurulup doldurulmadığını ve posta pullarının tarifeye göre yapıştırılıp yapıştırılmadığını evrakı tevdi edenin huzurunda tetkik eder. Usulüne uygun olmayan evrak, sebebi tevdi listesinde yazılarak iade edilir.', 'kaza'))

    a(Q(Kz, 'orta', 'madde', [('t', 79)], [
        ('t', 79, 'Ancak, 16 ncı maddenin ikinci fıkrası uyarınca adres kayıt sistemine göre düzenlenecek tebliğ zarfı açık mavi renkte bastırılır.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, muhatabın adres kayıt sistemindeki yerleşim yeri adresine yapılacak tebligat için düzenlenecek tebliğ zarfı ' + K('hangi renkte bastırılır?'),
        ['Açık mavi'], ['Kırmızı', 'Sarı', 'Yeşil', 'Gri', 'Pembe'],
        'Yönetmelik m. 79/2 uyarınca ekli örneklere göre bastırılacak evrakın beyaz renkte olması gerekir; ancak 16 ncı maddenin ikinci fıkrası uyarınca adres kayıt sistemine göre düzenlenecek tebliğ zarfı açık mavi renkte bastırılır.', 'kaza'))

    a(Q(Kz, 'orta', 'madde', [('t', 78), ('k', 58)], [
        ('t', 78, '(1) Tebliğ vaktinde yapılmaz veya tebliğ mazbatası belirlenen zamanda gelmezse tebligatı çıkaran merci durumu mahalli PTT merkezine bildirir.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmeliğe göre, tebliğ vaktinde yapılmaz veya tebliğ mazbatası belirlenen zamanda gelmezse tebligatı çıkaran merci durumu ' + K('kime bildirir?'),
        ['Mahalli PTT merkezine'], ['Adalet Bakanlığına', 'Mahalli mülki idare amirine', 'Cumhuriyet başsavcılığına', 'Posta ve Telgraf Teşkilatı Genel Müdürlüğüne doğrudan', 'Tebliğ isteyen tarafa'],
        'Yönetmelik m. 78/1 uyarınca tebliğ vaktinde yapılmaz veya mazbata belirlenen zamanda gelmezse merci durumu mahalli PTT merkezine bildirir. Merkez şikâyet konusu evrakın ne işlem gördüğünü inceler ve sonucu mümkün olduğu kadar kısa sürede mercie bildirir.', 'kaza'))

    a(Q(Kz, 'zor', 'madde', [('t', 57), ('k', 35)], [
        ('t', 57, '(4) Daha önce tebligat yapılmamış olsa bile, tüzel kişiler bakımından ana statü, sicil, tüzük ve kuruluş senedi gibi resmî kayıtlardaki adresleri esas alınır ve bu madde hükümleri uygulanır.')],
        'Tebligat Kanununun Uygulanmasına Dair Yönetmelik m. 57’ye göre, daha önce tebligat yapılmamış olsa bile tüzel kişiler bakımından adres değiştirme hükümlerinin uygulanmasında ' + K('hangi adres esas alınır?'),
        ['Ana statü, sicil, tüzük ve kuruluş senedi gibi resmî kayıtlardaki adresleri'],
        ['Tüzel kişinin adres kayıt sistemindeki yerleşim yeri adresi', 'Yönetim kurulu başkanının konut adresi', 'Tebliğ isteyen tarafın beyan ettiği adres', 'Tüzel kişinin internet sitesinde yer alan adresi', 'Tüzel kişinin bilinen ilk tebligat adresi'],
        'Yönetmelik m. 57/4 ve Kanun m. 35 uyarınca daha önce tebligat yapılmamış olsa bile tüzel kişiler bakımından ana statü, sicil, tüzük ve kuruluş senedi gibi resmî kayıtlardaki adresleri esas alınır. Adres kayıt sistemindeki yerleşim yeri adresi ise gerçek kişilere ilişkindir.', 'kaza'))

    a(Q(Kz, 'orta', 'vaka', [('k', 34)], [
        ('k', 34, 'Verilen süreye rağmen ödenmeyen tebligat gideri dava dilekçesinin tebliğine ilişkin ise Hukuk Usulü Muhakemeleri Kanununun 409 uncu maddesi uyarınca işlem yapılır. Diğer hallerde tebligat konusu talepten vazgeçilmiş sayılır.')],
        'Bir davada, dava dilekçesinin tebliği dışındaki bir evrakın tebliği için istenen tebligat gideri, mahkemece verilen süreye rağmen yatırılmamıştır.\n'
        + K('Buna göre, Tebligat Kanunu m. 34 uyarınca bu durumda aşağıdakilerden hangisi uygulanır?'),
        ['Tebligat konusu talepten vazgeçilmiş sayılır.'],
        ['Dava dilekçesi tebliğ edilmemiş gibi davanın işlemden kaldırılmasına karar verilir.', 'Tebligat gideri muhatabdan tahsil edilir.', 'Tebligat masrafı Hazine tarafından karşılanarak tebligat yapılır.', 'Dava reddedilir.', 'Tebligat, gider yatırılmasa da ilanen yapılır.'],
        'Kanun m. 34/2 uyarınca verilen süreye rağmen ödenmeyen tebligat gideri dava dilekçesinin tebliğine ilişkinse Hukuk Usulü Muhakemeleri Kanununun 409 uncu maddesi uyarınca işlem yapılır; diğer hâllerde tebligat konusu talepten vazgeçilmiş sayılır.', 'kaza'))

    return L
