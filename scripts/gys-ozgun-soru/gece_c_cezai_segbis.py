from gece_c_lib import Q, K

C = '7201:cezai'
SC = 'segbis:ceza'
SH = 'segbis:hukuk'


def cezai():
    L = []
    a = L.append

    a(Q(C, 'orta', 'vaka', [('k', 54)], [
        ('k', 54, 'Muhatap namına kendilerine tebligat yapılan kimseler tebliğ evrakını muhataplarına en kısa zamanda vermedikleri ve bundan gecikme veya zarar vukua geldiği takdirde bir yıla kadar hapis cezasıyla cezalandırılır.')],
        'Muhatap adına kendisine tebligat yapılan bir kişi, tebliğ evrakını muhataba en kısa zamanda vermemiş ve bu yüzden muhatap zarar görmüştür.\n'
        + K('Buna göre, Tebligat Kanunu m. 54 uyarınca bu kişi hakkında hangi yaptırım uygulanır?'),
        ['Bir yıla kadar hapis cezası'],
        ['Altı aydan iki yıla kadar hapis cezası', 'Üç aydan bir yıla kadar hapis cezası', 'Bir yıldan beş yıla kadar hapis cezası', 'Yalnızca adlî para cezası', 'Yirmibeş günden yüzelli güne kadar adlî para cezası'],
        'Kanun m. 54/1 uyarınca muhatap namına kendilerine tebligat yapılan kimseler tebliğ evrakını muhataplarına en kısa zamanda vermedikleri ve bundan gecikme veya zarar meydana geldiği takdirde bir yıla kadar hapis cezasıyla cezalandırılır.', 'cezai'))

    a(Q(C, 'orta', 'vaka', [('k', 55)], [
        ('k', 55, 'c) Muhatap olmadığı veya muhatap namına tebellüğ etmeye yetkisi bulunmadığı halde tebliğ memuruna hüviyet ve sıfatı hakkında yalan beyanda bulunarak tebliğ evrakını alan kimse,'),
        ('k', 55, 'bir yıldan beş yıla kadar hapis cezası hükmolunur.')],
        'Muhatap olmayan ve muhatap adına tebellüğe yetkisi de bulunmayan bir kişi, tebliğ memuruna hüviyeti ve sıfatı hakkında yalan beyanda bulunarak tebliğ evrakını almış, bu nedenle genel veya özel bir zarar meydana gelmiştir.\n'
        + K('Buna göre, Tebligat Kanunu m. 55 uyarınca bu fiil için ayrıca hangi ceza hükmolunur?'),
        ['Bir yıldan beş yıla kadar hapis cezası'],
        ['Üç aydan bir yıla kadar hapis cezası', 'Bir yıla kadar hapis cezası', 'Altı aydan iki yıla kadar hapis cezası', 'Yalnızca adlî para cezası', 'Beş yıldan on yıla kadar hapis cezası'],
        'Kanun m. 55’te (c) bendindeki fiil bir yıla kadar hapis cezası ile cezalandırılır. Fiil dolayısıyla gecikme veya genel ya da özel bir zarar meydana gelirse fail hakkında ayrıca (c) bendindeki fiil için bir yıldan beş yıla kadar hapis cezası hükmolunur.', 'cezai'))

    a(Q(C, 'zor', 'vaka', [('k', 55)], [
        ('k', 55, 'b) Muhatap namına kendisine tebligat yapılabilecek olup da, bu Kanunun tatbiki dolayısıyla tebliğ memuruna muhatap hakkında yalan beyanda bulunan kişe,')] if False else [
        ('k', 55, 'Yukarıki bentlerde yazılı hallerde bir gecikme veya umumi veyahut hususi bir zarar husule gelirse fail hakkında ayrıca (a) ve (b) bentlerindeki fiiller için üç aydan bir yıla')],
        'Muhatap adına kendisine tebligat yapılabilecek bir kişi, tebliğ memuruna muhatap hakkında yalan beyanda bulunmuş ve bu beyan nedeniyle gecikme meydana gelmiştir.\n'
        + K('Buna göre, Tebligat Kanunu m. 55 uyarınca bu fiil için bir yıla kadar hapis cezasının yanında ayrıca hangi ceza hükmolunur?'),
        ['Üç aydan bir yıla kadar hapis cezası'],
        ['Bir yıldan beş yıla kadar hapis cezası', 'Altı aydan iki yıla kadar hapis cezası', 'Bir yıla kadar hapis cezası', 'İki yıldan beş yıla kadar hapis cezası', 'Yalnızca adlî para cezası'],
        'Kanun m. 55’te (b) bendindeki fiil bir yıla kadar hapis cezasıyla cezalandırılır. Gecikme veya genel ya da özel zarar doğarsa (a) ve (b) bentlerindeki fiiller için ayrıca üç aydan bir yıla kadar hapis cezası hükmolunur; (c) bendi için bu ceza bir yıldan beş yıla kadardır.', 'cezai'))

    a(Q(C, 'zor', 'madde', [('k', 55)], [
        ('k', 55, 'fail hakkında ayrıca (a) ve (b) bentlerindeki fiiller için üç aydan bir yıla ve (c) bendindeki fiil için bir yıldan beş yıla kadar hapis cezası hükmolunur.')],
        'Tebligat Kanunu m. 55’te yazılı yalan beyan fiillerinde bir gecikme veya genel ya da özel bir zarar meydana gelirse, fail hakkında ayrıca (a) ve (b) bentlerindeki fiiller için - - - - , (c) bendindeki fiil için ise - - - - hapis cezası hükmolunur.\n'
        + K('Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?'),
        ['üç aydan bir yıla kadar - bir yıldan beş yıla kadar'],
        ['bir yıla kadar - üç yıla kadar', 'altı aydan iki yıla kadar - bir yıldan beş yıla kadar', 'bir yıldan beş yıla kadar - üç aydan bir yıla kadar', 'üç aydan bir yıla kadar - iki yıldan beş yıla kadar', 'altı aydan iki yıla kadar - üç yıldan beş yıla kadar'],
        'Kanun m. 55/2 uyarınca gecikme veya genel ya da özel zarar meydana gelirse fail hakkında ayrıca (a) ve (b) bentlerindeki fiiller için üç aydan bir yıla, (c) bendindeki fiil için bir yıldan beş yıla kadar hapis cezası hükmolunur.', 'cezai'))

    a(Q(C, 'orta', 'vaka', [('k', 56)], [
        ('k', 56, 'Bu Kanun hükümlerine göre tebliğ evrakının veya ihbarnamenin talikine karşı koyanlar ile talik edilen bu kabil evrakı bulunduğu yerden koparan, imha eden veya okunamaz hale getirenler hakkında, üç aydan bir yıla kadar hapis ve yirmibeş günden yüzelli güne kadar adlî para cezasına hükmolunur.')],
        'Bir kişi, kapıya yapıştırılan ihbarnameyi bulunduğu yerden koparıp imha etmiştir.\n'
        + K('Buna göre, Tebligat Kanunu m. 56 uyarınca bu kişi hakkında hangi ceza hükmolunur?'),
        ['Üç aydan bir yıla kadar hapis ve yirmibeş günden yüzelli güne kadar adlî para cezası'],
        ['Yalnızca üç aydan bir yıla kadar hapis cezası', 'Altı aydan iki yıla kadar hapis cezası', 'Bir yıla kadar hapis cezası', 'Yalnızca yirmibeş günden yüzelli güne kadar adlî para cezası', 'Bir yıldan beş yıla kadar hapis ve adlî para cezası'],
        'Kanun m. 56 uyarınca tebliğ evrakının veya ihbarnamenin talikine karşı koyanlar ile talik edilen evrakı bulunduğu yerden koparan, imha eden veya okunamaz hâle getirenler hakkında üç aydan bir yıla kadar hapis ve yirmibeş günden yüzelli güne kadar adlî para cezasına hükmolunur.', 'cezai'))

    a(Q(C, 'orta', 'vaka', [('k', 53)], [
        ('k', 53, 'Bu Kanun mucibince tebligat yapılması gereken hallerde bir kimse kendisine veya başkasına ait isim veya adresi yanlış olarak bildirir ise fail hakkında altı aydan iki yıla kadar hapis cezasına hükmolunur.')],
        'Tebligat yapılması gereken bir işte, tebliğ isteyen taraf başkasına ait adresi, muhatabın adresi olarak yanlış bildirmiştir.\n'
        + K('Buna göre, Tebligat Kanunu m. 53 uyarınca fail hakkında hangi ceza hükmolunur?'),
        ['Altı aydan iki yıla kadar hapis cezası'],
        ['Bir yıla kadar hapis cezası', 'Üç aydan bir yıla kadar hapis cezası', 'Bir yıldan beş yıla kadar hapis cezası', 'Yirmibeş günden yüzelli güne kadar adlî para cezası', 'İki yıldan beş yıla kadar hapis cezası'],
        'Kanun m. 53 uyarınca tebligat yapılması gereken hâllerde bir kimse kendisine veya başkasına ait isim veya adresi yanlış olarak bildirirse fail hakkında altı aydan iki yıla kadar hapis cezasına hükmolunur.', 'cezai'))

    a(Q(C, 'orta', 'madde', [('k', 52)], [
        ('k', 52, 'Yukardaki fıkra hükmüne göre yapılacak takibat inzıbati ceza tatbikına mani değildir.')],
        'Tebligat Kanunu’nun uygulanmasında görevli memur ve hizmetliler ile muhtar ve ihtiyar heyeti azaları hakkında işledikleri veya kendilerine karşı işlenen suçlar nedeniyle Türk Ceza Kanununun kamu görevlisine ilişkin hükümlerine göre yapılacak takibat ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Bu takibat, inzıbati ceza uygulanmasına engel değildir.'],
        ['Bu takibat yapıldığında inzıbati ceza uygulanamaz.', 'Bu takibat, ancak inzıbati ceza uygulandıktan sonra başlatılabilir.', 'Bu takibat yalnızca kendilerine karşı işlenen suçlar bakımından yapılabilir.', 'Bu takibat yalnızca muhtar ve ihtiyar heyeti azaları hakkında yapılabilir.', 'Bu takibat yapılabilmesi için tebligatı çıkaran mercie başvurulması zorunludur.'],
        'Kanun m. 52/2 uyarınca birinci fıkra hükmüne göre yapılacak takibat inzıbati ceza uygulanmasına engel değildir. Birinci fıkra uyarınca Kanunun uygulanmasında görevli memur ve hizmetliler ile muhtar ve ihtiyar heyeti ve meclisi azaları işledikleri suçlar ile kendilerine karşı işlenen suçlardan dolayı TCK’nın kamu görevlisine ilişkin hükümlerine göre cezalandırılır.', 'cezai'))

    a(Q(C, 'orta', 'vaka', [('k', 54)], [
        ('k', 54, 'Kendisine yapılması gereken tebligatı almayan muhatap ile muhatap adına tebligatı kabule mecbur olup da tebligatı kabul etmeyenler hakkında da yukarıda belirtilen cezalar uygulanır.')],
        'Kendisine yapılması gereken tebligatı almayan bir muhatap hakkında, Tebligat Kanunu m. 54/2 uyarınca ' + K('aşağıdakilerden hangisi uygulanır?'),
        ['Aynı maddenin birinci fıkrasında belirtilen bir yıla kadar hapis cezası'],
        ['Altı aydan iki yıla kadar hapis cezası', 'Yirmibeş günden yüzelli güne kadar adlî para cezası', 'Bir yıldan beş yıla kadar hapis cezası', 'Hiçbir ceza uygulanmaz, tebligat ilanen yapılır', 'Yalnızca inzıbati ceza uygulanır'],
        'Kanun m. 54/2 uyarınca kendisine yapılması gereken tebligatı almayan muhatap ile muhatap adına tebligatı kabule mecbur olup da kabul etmeyenler hakkında da birinci fıkrada belirtilen cezalar, yani bir yıla kadar hapis cezası uygulanır.', 'cezai'))

    a(Q(C, 'zor', 'capraz-madde', [('k', 53), ('k', 54), ('k', 56)], [
        ('k', 53, 'fail hakkında altı aydan iki yıla kadar hapis cezasına hükmolunur.'),
        ('k', 54, 'bir yıla kadar hapis cezasıyla cezalandırılır.'),
        ('k', 56, 'üç aydan bir yıla kadar hapis ve yirmibeş günden yüzelli güne kadar adlî para cezasına hükmolunur.')],
        'Tebligat Kanunu’na göre;\n'
        'I. Tebligat yapılması gereken hâllerde kendisine veya başkasına ait isim ya da adresi yanlış bildiren kimse hakkında altı aydan iki yıla kadar hapis cezasına hükmolunur.\n'
        'II. Tebliğ evrakını muhataba en kısa zamanda vermeyen ve bundan gecikme veya zarar doğan kişi bir yıldan beş yıla kadar hapis cezasıyla cezalandırılır.\n'
        'III. Talik edilen tebliğ evrakını okunamaz hâle getiren kimse hakkında üç aydan bir yıla kadar hapis ve yirmibeş günden yüzelli güne kadar adlî para cezasına hükmolunur.\n'
        + K('numaralanmış ifadeler doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?'),
        ['D Y D'], ['D D D', 'Y D D', 'D D Y', 'Y Y D', 'D Y Y'],
        'Kanun m. 53 (I doğru), m. 56 (III doğru) ifadeleri hükümle uyumludur. Madde 54/1 uyarınca tebliğ evrakını muhataba vermeyen ve gecikme veya zarar doğuran kişi bir yıla kadar hapis cezasıyla cezalandırılır; bir yıldan beş yıla kadar ceza 55. maddedeki (c) bendi için zarar hâlinde söz konusudur (II yanlış).', 'cezai'))

    a(Q(C, 'zor', 'madde', [('k', 54)], [
        ('k', 54, 've bundan gecikme veya zarar vukua geldiği takdirde bir yıla kadar hapis cezasıyla cezalandırılır.')],
        'Muhatap namına kendilerine tebligat yapılan kişilerin, tebliğ evrakını muhataplarına en kısa zamanda vermemeleri nedeniyle Tebligat Kanunu m. 54/1’deki ceza ile cezalandırılabilmeleri için ' + K('aşağıdakilerden hangisinin gerçekleşmesi gerekir?'),
        ['Bu nedenle gecikme veya zarar meydana gelmesi'],
        ['Muhatabın suç duyurusunda bulunması', 'Tebligatı çıkaran merciin yazılı talebi', 'Evrakın tamamen imha edilmesi', 'Muhatap hakkında dava açılmış olması', 'Evrakın üçüncü kişilere verilmesi'],
        'Kanun m. 54/1 uyarınca bir yıla kadar hapis cezası, tebliğ evrakının muhataplarına en kısa zamanda verilmemesi ve bundan gecikme veya zarar meydana gelmesi hâlinde uygulanır.', 'cezai'))

    a(Q(C, 'orta', 'madde', [('k', 55)], [
        ('k', 55, 'Daha ağır bir cezayı gerektirmediği takdirde;')],
        'Tebligat Kanunu m. 55’te düzenlenen yalan beyan suçlarına ilişkin cezalar, ' + K('hangi şartla uygulanır?'),
        ['Fiil, daha ağır bir cezayı gerektirmediği takdirde'],
        ['Fiil, muhatabın şikâyeti üzerine', 'Fiil, tebligatı çıkaran merciin talebi üzerine', 'Fiil, zarara yol açtığı takdirde', 'Fiil, tebliğ memuru huzurunda tutanağa geçirildiği takdirde', 'Fiil, adlî para cezasıyla birlikte uygulandığı takdirde'],
        'Kanun m. 55/1 “Daha ağır bir cezayı gerektirmediği takdirde” ifadesiyle başlar; bu nedenle yalan beyan fiilleri için öngörülen cezalar, fiil daha ağır bir cezayı gerektirmiyorsa uygulanır.', 'cezai'))

    a(Q(C, 'zor', 'madde', [('k', 56)], [
        ('k', 56, 'talik edilen bu kabil evrakı bulunduğu yerden koparan, imha eden veya okunamaz hale getirenler')],
        'Tebligat Kanunu m. 56’ya göre ' + K('aşağıdakilerden hangisi tebliğ evrakının veya ihbarnamenin talikine ilişkin olarak cezalandırılan fiiller arasında sayılmıştır?'),
        ['Talik edilen tebliğ evrakını bulunduğu yerden koparmak', 'Talik edilen tebliğ evrakını imha etmek', 'Talik edilen tebliğ evrakını okunamaz hâle getirmek'],
        ['Talik edilen ihbarnamenin fotoğrafını çekmek', 'Talik edilen ihbarnameyi okuyarak muhataba haber vermek', 'Tebliğ evrakını tebliğ memurundan imza karşılığında teslim almak', 'Tebliğ memurundan adres bilgisi hakkında bilgi istemek', 'Kapıdaki ihbarnameyi komşuya göstermek'],
        'Kanun m. 56 uyarınca tebliğ evrakının veya ihbarnamenin talikine karşı koyanlar ile talik edilen evrakı bulunduğu yerden koparan, imha eden veya okunamaz hâle getirenler cezalandırılır. Diğer davranışlar bu madde kapsamında sayılmamıştır.', 'cezai'))

    return L


def segbis_ceza():
    L = []
    a = L.append

    a(Q(SC, 'orta', 'madde', [('sc', 9)], [
        ('sc', 9, '(2) Ancak; a) Mağdur çocukların, b) Duruşmaya getirilmesi mümkün olmayan ve tanıklığı maddi gerçeğin ortaya çıkarılması açısından zorunlu olan kişilerin, tanıklığında bu kayıt zorunludur.')] if False else [
        ('sc', 9, 'a) Mağdur çocukların, b) Duruşmaya getirilmesi mümkün olmayan ve tanıklığı maddi gerçeğin ortaya çıkarılması açısından zorunlu olan kişilerin, tanıklığında bu kayıt zorunludur.')],
        'Ceza Muhakemesinde SEGBİS Yönetmeliği m. 9’a göre, ' + K('aşağıdakilerden hangilerinin tanıklığında SEGBİS ile kayda alma zorunludur?'),
        ['Mağdur çocukların', 'Duruşmaya getirilmesi mümkün olmayan ve tanıklığı maddi gerçeğin ortaya çıkarılması açısından zorunlu olan kişilerin'],
        ['Yetişkin mağdurların', 'Sanıkların', 'Bilirkişilerin', 'Müştekinin vekilinin', 'Yurt dışında bulunan tüm tanıkların'],
        'Yönetmelik m. 9/2 uyarınca SEGBİS ile kayda alma, mağdur çocukların ve duruşmaya getirilmesi mümkün olmayan ve tanıklığı maddi gerçeğin ortaya çıkarılması açısından zorunlu olan kişilerin tanıklığında zorunludur.', 'segc'))

    a(Q(SC, 'orta', 'vaka', [('sc', 15)], [
        ('sc', 15, '(4) Talep eden makam ayrıca belirtmediği sürece, dinlenecek kişinin dinleme talebinde belirtilen kişi olduğuna dair bir tutanak, kolluk görevlisince düzenlenir ve imzalanır.')],
        'Bir mahkeme, tedavi kurumunda bulunan bir kişiyi SEGBİS ile dinleyecek ve talebinde kimlik tutanağına ilişkin ayrıca bir belirleme yapmamıştır.\n'
        + K('Buna göre, Ceza Muhakemesinde SEGBİS Yönetmeliği m. 15’e göre dinlenecek kişinin talep edilen kişi olduğuna dair tutanağı kim düzenler ve imzalar?'),
        ['Kolluk görevlisi'], ['Tedavi kurumu başhekimi', 'Tedavi kurumunun yazı işleri müdürü', 'Cumhuriyet başsavcılığı zabıt kâtibi', 'Dinlenecek kişinin vekili', 'Bakanlık teknik personeli'],
        'Yönetmelik m. 15/4 uyarınca talep eden makam ayrıca belirtmediği sürece, tedavi kurumunda bulunan kişinin talep edilen kişi olduğuna dair tutanak kolluk görevlisince düzenlenir ve imzalanır.', 'segc'))

    a(Q(SC, 'orta', 'vaka', [('sc', 14)], [
        ('sc', 14, '(4) Talep eden makam ayrıca belirtmediği sürece, dinlenecek kişinin dinleme talebinde belirtilen kişi olduğuna dair bir tutanak, ceza infaz kurumu görevlisince düzenlenir ve imzalanır.')],
        'Bir mahkeme, ceza infaz kurumunda bulunan bir kişiyi SEGBİS ile dinleyecek ve kimlik tutanağına ilişkin ayrıca bir belirleme yapmamıştır.\n'
        + K('Buna göre, Ceza Muhakemesinde SEGBİS Yönetmeliği m. 14’e göre dinlenecek kişinin talep edilen kişi olduğuna dair tutanağı kim düzenler ve imzalar?'),
        ['Ceza infaz kurumu görevlisi'], ['Kolluk görevlisi', 'Ceza infaz kurumu müdürü yardımcısı olan hâkim', 'Cumhuriyet savcısı', 'Mahkeme başkanı', 'Dinlenecek kişinin müdafii'],
        'Yönetmelik m. 14/4 uyarınca talep eden makam ayrıca belirtmediği sürece, ceza infaz kurumunda bulunan kişinin talep edilen kişi olduğuna dair tutanak ceza infaz kurumu görevlisince düzenlenir ve imzalanır.', 'segc'))

    a(Q(SC, 'orta', 'vaka', [('sc', 16)], [
        ('sc', 16, '(3) Talep eden makam ayrıca belirtmediği sürece, dinlemeden önce dinlenecek kişinin kimliği, adliyelerde yazı işleri müdürü veya hâkim tarafından görevlendirilecek personel marifetiyle tespit edilir.')],
        'Bir Cumhuriyet başsavcılığı, yargı çevresi dışında bulunan bir kişiyi SEGBİS ile dinletmek istemiş; talep edilen makam, dinlenecek kişinin kimliğinin tespitine ilişkin talep eden makamın ayrı bir belirlemesi bulunmadığını görmüştür.\n'
        + K('Buna göre, Ceza Muhakemesinde SEGBİS Yönetmeliği m. 16’ya göre adliyelerde dinlemeden önce dinlenecek kişinin kimliği, kimler tarafından görevlendirilecek personel marifetiyle tespit edilir?'),
        ['Yazı işleri müdürü veya hâkim'], ['Yalnızca mahkeme başkanı', 'Yalnızca Cumhuriyet başsavcısı', 'Adliye hâkimler kurulu başkanı', 'Bakanlık teknik personeli', 'İcra müdürü'],
        'Yönetmelik m. 16/3 uyarınca talep eden makam ayrıca belirtmediği sürece, dinlemeden önce dinlenecek kişinin kimliği adliyelerde yazı işleri müdürü veya hâkim tarafından görevlendirilecek personel marifetiyle tespit edilir.', 'segc'))

    a(Q(SC, 'zor', 'madde', [('sc', 17)], [
        ('sc', 17, 'b) İrtibata geçilen makamın uygun görmesi halinde yakalanan şahıs, SEGBİS ile dinlenilmesi için hazır edilir. Yakalamanın yapıldığı yerde SEGBİS yoksa bu sistemin bulunduğu ve kullanıma hazır olduğu en yakın yer Cumhuriyet başsavcılığı veya mahkemesine götürülür.'),
        ('sc', 17, 'c) En geç yirmi dört saat içinde bu işlemler yapılamıyorsa, aynı süre içinde en yakın sulh ceza hâkimi önüne çıkarılır;'),
        ('sc', 17, '(2) Birinci fıkraya göre tutuklanan kişi, işin niteliğine göre yetkili Cumhuriyet savcısı, hâkim veya mahkemece uygun görülmesi halinde SEGBİS’in kullanılması suretiyle de dinlenebilir.')],
        'Ceza Muhakemesinde SEGBİS Yönetmeliği’ne göre hâkim veya mahkeme tarafından verilen yakalama emri üzerine yakalanan ve derhâl yetkili hâkim veya mahkeme önüne çıkarılamayan kişiye ilişkin;\n'
        'I. Yakalamanın yapıldığı yerde SEGBİS yoksa, bu sistemin bulunduğu ve kullanıma hazır olduğu en yakın yer Cumhuriyet başsavcılığı veya mahkemesine götürülür.\n'
        'II. En geç yirmi dört saat içinde işlemler yapılamıyorsa aynı süre içinde en yakın sulh ceza hâkimi önüne çıkarılır.\n'
        'III. Tutuklanan kişinin SEGBİS ile dinlenmesi hiçbir hâlde mümkün değildir.\n'
        + K('numaralanmış ifadeler doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?'),
        ['D D Y'], ['D D D', 'D Y D', 'Y D D', 'Y Y D', 'D Y Y'],
        'Yönetmelik m. 17/1-(b) ve (c) uyarınca I ve II doğrudur. Madde 17/2’ye göre tutuklanan kişi, işin niteliğine göre yetkili Cumhuriyet savcısı, hâkim veya mahkemece uygun görülmesi hâlinde SEGBİS ile de dinlenebilir; III yanlıştır.', 'segc'))

    a(Q(SC, 'zor', 'capraz-madde', [('sc', 10), ('sc', 18)], [
        ('sc', 10, '(2) Kimliği saklı tutulan tanıklar SEGBİS ile uzaktan dinlenebilir. Bu dinleme sırasında kimliği saklı tutulan tanığın bulunduğu yer yetkili Cumhuriyet savcısı veya hâkimi hazır bulunur.'),
        ('sc', 18, 'Dinleme sırasında dinlenecek kişinin bulunduğu yerde Cumhuriyet savcısı veya hâkimin hazır bulunması, talep eden makamın isteğine bağlıdır.')],
        'Ceza Muhakemesinde SEGBİS Yönetmeliği’ne göre dinleme sırasında dinlenecek kişinin bulunduğu yerde Cumhuriyet savcısı veya hâkimin hazır bulunması ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Genel olarak talep eden makamın isteğine bağlıdır; ancak kimliği saklı tutulan tanığın SEGBİS ile uzaktan dinlenmesinde tanığın bulunduğu yerde yetkili Cumhuriyet savcısı veya hâkim hazır bulunur.'],
        ['Her dinlemede dinlenecek kişinin bulunduğu yerde Cumhuriyet savcısı veya hâkimin hazır bulunması zorunludur.',
         'Hiçbir dinlemede dinlenecek kişinin bulunduğu yerde Cumhuriyet savcısı veya hâkim hazır bulunamaz.',
         'Yalnızca mağdur çocukların dinlenmesinde Cumhuriyet savcısı veya hâkimin hazır bulunması zorunludur.',
         'Kimliği saklı tutulan tanığın dinlenmesinde de talep eden makamın isteği aranır, hazır bulunma zorunlu değildir.',
         'Hazır bulunma, yalnızca dinlenecek kişinin talebi hâlinde mümkündür.'],
        'Yönetmelik m. 18 uyarınca dinleme sırasında dinlenecek kişinin bulunduğu yerde Cumhuriyet savcısı veya hâkimin hazır bulunması talep eden makamın isteğine bağlıdır. Madde 10/2 uyarınca kimliği saklı tutulan tanıklar SEGBİS ile uzaktan dinlenirken tanığın bulunduğu yerde yetkili Cumhuriyet savcısı veya hâkim hazır bulunur.', 'segc'))

    a(Q(SC, 'orta', 'vaka', [('sc', 7)], [
        ('sc', 7, '(2) Bu kayıtların tutanağa dönüştürülmesi işlemi; soruşturma aşamasında soruşturmayı yürüten Cumhuriyet başsavcılığı veya hâkim tarafından, kovuşturma aşamasında ise esas mahkemesince yapılır.')],
        'Kovuşturma aşamasında SEGBİS ile elde edilen ses ve görüntü kayıtlarının yazılı tutanağa dönüştürülmesi gerekmektedir.\n'
        + K('Buna göre, Ceza Muhakemesinde SEGBİS Yönetmeliği m. 7’ye göre bu dönüştürme işlemi kim tarafından yapılır?'),
        ['Esas mahkemesi'], ['Soruşturmayı yürüten Cumhuriyet başsavcılığı', 'Sulh ceza hâkimi', 'Kayıtları alan kolluk birimi', 'Bakanlık', 'Yazı işleri müdürlüğü teknik personeli'],
        'Yönetmelik m. 7/2 uyarınca kayıtların tutanağa dönüştürülmesi, soruşturma aşamasında soruşturmayı yürüten Cumhuriyet başsavcılığı veya hâkim, kovuşturma aşamasında ise esas mahkemesince yapılır.', 'segc'))

    a(Q(SC, 'orta', 'vaka', [('sc', 8)], [
        ('sc', 8, '(1) Ses ve görüntü kayıtları taraflara verilmez ancak yazılı tutanağa dönüştürülen kayıtlar kanunlarda öngörülen şartlara uygun olarak verilebilir.'),
        ('sc', 8, '(2) Talep veya itiraz halinde ses ve görüntü kayıtları, kanunlarda öngörülen şartlara uygun olarak soruşturma ve kovuşturma makamı gözetiminde ilgilisine izletilebilir.')],
        'Bir kovuşturma dosyasında taraflardan biri, SEGBİS ile elde edilen ses ve görüntü kayıtlarının kendisine verilmesini talep etmiştir.\n'
        + K('Buna göre, Ceza Muhakemesinde SEGBİS Yönetmeliği m. 8 uyarınca aşağıdakilerden hangisi doğrudur?'),
        ['Ses ve görüntü kayıtları taraflara verilmez; yazılı tutanağa dönüştürülen kayıtlar kanunlarda öngörülen şartlara uygun olarak verilebilir.'],
        ['Ses ve görüntü kayıtları talep hâlinde her zaman taraflara verilir.', 'Yazılı tutanağa dönüştürülen kayıtlar da hiçbir şekilde taraflara verilemez.', 'Kayıtlar yalnızca tarafların vekillerine verilebilir.', 'Kayıtlar, ancak talep eden makamın bulunduğu yerin Cumhuriyet başsavcısının izniyle verilebilir.', 'Kayıtlar, kanun yolu incelemesi dışında hiçbir hâlde izletilemez.'],
        'Yönetmelik m. 8/1 uyarınca ses ve görüntü kayıtları taraflara verilmez; yazılı tutanağa dönüştürülen kayıtlar kanunlarda öngörülen şartlara uygun olarak verilebilir. Talep veya itiraz hâlinde ses ve görüntü kayıtları, soruşturma ve kovuşturma makamı gözetiminde ilgilisine izletilebilir.', 'segc'))

    a(Q(SC, 'orta', 'madde', [('sc', 11)], [
        ('sc', 11, '(2) Dinlemenin ne şekilde tertip edileceği ve ücret konusu taraflar arasındaki mutabakatla sağlanır.'),
        ('sc', 11, '(3) SEGBİS ile adli yardımlaşma talepleri sesli ve görüntülü iletişim tekniğinin uygulanması talebi örneği doldurularak Bakanlık aracılığıyla gerçekleştirilir.')],
        'Ceza Muhakemesinde SEGBİS Yönetmeliği m. 11’e göre, uluslararası karşılıklı adli yardımlaşma çerçevesinde SEGBİS kullanılması ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Dinlemenin ne şekilde tertip edileceği ve ücret konusu taraflar arasındaki mutabakatla sağlanır.'],
        ['Dinlemenin şekli ve ücreti Bakanlıkça tek taraflı olarak belirlenir.', 'Ücret, her hâlde talep eden devletin ödemesi gereken sabit bir tarifeye göre alınır.', 'SEGBİS ile adli yardımlaşma talepleri doğrudan yabancı devletin mahkemesine iletilir.', 'Uluslararası karşılıklı adli yardımlaşma çerçevesinde SEGBİS kullanılamaz.', 'Adli yardımlaşma talepleri yalnızca Dışişleri Bakanlığı aracılığıyla gerçekleştirilir.'],
        'Yönetmelik m. 11 uyarınca uluslararası karşılıklı adli yardımlaşma çerçevesinde SEGBİS kullanılabilir; dinlemenin şekli ve ücret konusu taraflar arasındaki mutabakatla sağlanır. SEGBİS ile adli yardımlaşma talepleri, talep örneği doldurularak Bakanlık aracılığıyla gerçekleştirilir.', 'segc'))

    a(Q(SC, 'zor', 'madde', [('sc', 20)], [
        ('sc', 20, '(1) Kimlik tespitine ilişkin tutanak zorunluluk nedeniyle haricen tutulmuş ise taranıp, aslı ile aynı olduğuna dair ibare eklenerek, yine elektronik imza ile imzalanmak suretiyle dinleme talep eden makama, UYAP Bilişim Sistemi üzerinden gönderilir.'),
        ('sc', 20, '(2) Belge asılları mahallinde saklanır.')],
        'Ceza Muhakemesinde SEGBİS Yönetmeliği m. 20’ye göre, kimlik tespitine ilişkin tutanağın zorunluluk nedeniyle UYAP dışında tutulması hâlinde ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Tutanak taranıp aslı ile aynı olduğuna dair ibare eklenerek elektronik imza ile imzalanır ve UYAP üzerinden dinleme talep eden makama gönderilir; belge asılları mahallinde saklanır.'],
        ['Tutanağın aslı posta yoluyla dinleme talep eden makama gönderilir ve mahallinde nüsha saklanmaz.', 'Tutanak yalnızca Bakanlığa gönderilir.', 'Tutanak taranır, ancak elektronik imza ile imzalanması gerekmez.', 'Belge asılları dinleme talep eden makama teslim edilir.', 'Tutanak, kolluk birimince yalnızca fotoğrafı çekilerek elektronik posta ile iletilir.'],
        'Yönetmelik m. 20 uyarınca kimlik tespitine ilişkin tutanak zorunluluk nedeniyle haricen tutulmuşsa taranıp aslı ile aynı olduğuna dair ibare eklenerek elektronik imza ile imzalanır ve UYAP Bilişim Sistemi üzerinden dinleme talep eden makama gönderilir; belge asılları mahallinde saklanır.', 'segc'))

    a(Q(SC, 'orta', 'madde', [('sc', 21), ('sc', 22)], [
        ('sc', 21, 'SEGBİS, Yargıtay, Bölge Adliye Mahkemeleri dâhil kanun yolu makamlarınca ve Ceza Muhakemesi Kanununun uygulandığı durumlarda da kullanılabilir.'),
        ('sc', 22, 'Kanun yollarına müracaat halinde ses ve görüntü kayıtları itiraz, istinaf veya temyiz merciine gönderilir.')],
        'Ceza Muhakemesinde SEGBİS Yönetmeliği’ne göre kanun yollarına başvurulması hâlinde ses ve görüntü kayıtları ' + K('nereye gönderilir?'),
        ['İtiraz, istinaf veya temyiz merciine'], ['Yalnızca Adalet Bakanlığına', 'Yalnızca Cumhuriyet başsavcılığına', 'Posta ve Telgraf Teşkilatı Anonim Şirketine', 'Ses ve görüntü kaydını alan kolluk birimine', 'Talep edilen makama'],
        'Yönetmelik m. 22 uyarınca kanun yollarına müracaat halinde ses ve görüntü kayıtları itiraz, istinaf veya temyiz merciine gönderilir. Madde 21’e göre SEGBİS Yargıtay ve Bölge Adliye Mahkemeleri dâhil kanun yolu makamlarınca da kullanılabilir.', 'segc'))

    a(Q(SC, 'kolay', 'madde', [('sc', 3)], [
        ('sc', 3, 'd) Talep edilen makam: SEGBİS ile dinleme talep edilen Cumhuriyet savcılığı, hâkim ve mahkemeyi,')],
        'Ceza Muhakemesinde SEGBİS Yönetmeliği’nde SEGBİS ile dinleme talep edilen Cumhuriyet savcılığı, hâkim ve mahkeme ' + K('aşağıdakilerden hangisi olarak tanımlanmıştır?'),
        ['Talep edilen makam'], ['Talep eden makam', 'Bakanlık', 'SEGBİS yazılımı', 'Bilişim sistemi', 'UYAP Bilişim Sistemi'],
        'Yönetmelik m. 3 uyarınca “talep eden makam” SEGBİS ile dinlemeyi talep eden Cumhuriyet savcılığı, hâkim ve mahkemeyi; “talep edilen makam” ise SEGBİS ile dinleme talep edilen Cumhuriyet savcılığı, hâkim ve mahkemeyi ifade eder.', 'segc'))

    a(Q(SC, 'orta', 'madde', [('sc', 2)], [
        ('sc', 2, 'Bu Yönetmelik, 4/12/2004 tarihli ve 5271 sayılı Ceza Muhakemesi Kanunu, 3/7/2005 tarihli ve 5395 sayılı Çocuk Koruma Kanunu ve 27/12/2007 tarihli ve 5726 sayılı Tanık Koruma Kanununa dayanılarak hazırlanmıştır.')],
        'Ceza Muhakemesinde SEGBİS Yönetmeliği’nin dayandığı kanunlar arasında ' + K('aşağıdakilerden hangileri yer alır?'),
        ['5271 sayılı Ceza Muhakemesi Kanunu', '5395 sayılı Çocuk Koruma Kanunu', '5726 sayılı Tanık Koruma Kanunu'],
        ['5237 sayılı Türk Ceza Kanunu', '6100 sayılı Hukuk Muhakemeleri Kanunu', '2577 sayılı İdari Yargılama Usulü Kanunu', '5275 sayılı Ceza ve Güvenlik Tedbirlerinin İnfazı Hakkında Kanun', '7201 sayılı Tebligat Kanunu'],
        'Yönetmelik m. 2 uyarınca Yönetmelik 5271 sayılı CMK, 5395 sayılı Çocuk Koruma Kanunu ve 5726 sayılı Tanık Koruma Kanununa dayanılarak hazırlanmıştır.', 'segc'))

    a(Q(SC, 'orta', 'madde', [('sc', 6)], [
        ('sc', 6, 'SEGBİS ile elde edilen kayıtlar, nitelikli elektronik imza ile imzalanarak güvenli bir şekilde talep eden makam tarafından saklanır.')],
        'Ceza Muhakemesinde SEGBİS Yönetmeliği m. 6’ya göre SEGBİS ile elde edilen kayıtlar nitelikli elektronik imza ile imzalanarak güvenli bir şekilde ' + K('hangi makam tarafından saklanır?'),
        ['Talep eden makam'], ['Talep edilen makam', 'Bakanlık', 'Kayıtları alan kolluk birimi', 'Posta ve Telgraf Teşkilatı Anonim Şirketi', 'Dinlenen kişinin bağlı olduğu ceza infaz kurumu'],
        'Yönetmelik m. 6 uyarınca SEGBİS ile elde edilen kayıtlar, nitelikli elektronik imza ile imzalanarak güvenli bir şekilde talep eden makam tarafından saklanır.', 'segc'))

    a(Q(SC, 'orta', 'vaka', [('sc', 13)], [
        ('sc', 13, '(2) Talep eden makam, dinleme yapacağı kişinin kimlik bilgilerini, dinleme zamanını ve dinleme için yapılması gereken hazırlıkları ilgili kolluk birimine bildirir.')],
        'Bir mahkeme, kabul ettiği mazereti nedeniyle hazır bulunamayan bir kişiyi SEGBİS ile dinlemek istemektedir.\n'
        + K('Buna göre, Ceza Muhakemesinde SEGBİS Yönetmeliği m. 13’e göre talep eden makam ilgili kolluk birimine hangi bilgileri bildirir?'),
        ['Dinleme yapacağı kişinin kimlik bilgilerini, dinleme zamanını ve dinleme için yapılması gereken hazırlıkları'],
        ['Yalnızca dinleme zamanını', 'Dinlenecek kişinin sabıka kaydını ve dinleme zamanını', 'Yalnızca dinlenecek kişinin kimlik bilgilerini', 'Dinlenecek kişinin banka hesap bilgilerini ve adresini', 'Dinleme tutanağının içeriğini'],
        'Yönetmelik m. 13/2 uyarınca talep eden makam, dinleme yapacağı kişinin kimlik bilgilerini, dinleme zamanını ve dinleme için yapılması gereken hazırlıkları ilgili kolluk birimine bildirir; kolluk birimi yeterli sayıda kolluk görevlisinin dinleme sırasında hazır bulunmasını sağlar.', 'segc'))

    return L


def segbis_hukuk():
    L = []
    a = L.append

    a(Q(SH, 'zor', 'vaka', [('sh', 13)], [
        ('sh', 13, '(4) e-Duruşma Sistemi yoluyla duruşmaya katılan taraf veya vekilince davaya son veren feragat, kabul ve sulhe ilişkin beyanda bulunulması hâlinde, mahkemece yeni bir duruşma günü tayin edilir ve tayin edilen günde feragat, kabul ve sulhe ilişkin bu işlem mahkeme huzurunda yenilenerek, duruşma tutanağı beyanda bulunan tarafından imza edilirse geçerli hâle gelir.')],
        'e-Duruşma Sistemi yoluyla duruşmaya katılan bir taraf vekili, davaya son veren bir feragat beyanında bulunmuştur.\n'
        + K('Buna göre, Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 13’e göre bu feragat beyanı hangi koşulda geçerli hâle gelir?'),
        ['Mahkemece tayin edilen yeni duruşma gününde işlem mahkeme huzurunda yenilenir ve duruşma tutanağı beyanda bulunan tarafından imza edilirse'],
        ['Beyan e-Duruşma sırasında yapıldığı anda kendiliğinden geçerli olur', 'Beyan, vekil tarafından güvenli elektronik imza ile UYAP’a yüklenirse', 'Karşı taraf e-Duruşmada beyanı kabul ederse', 'Beyan tutanağa geçirildikten sonra yazı işleri müdürü tarafından onaylanırsa', 'Beyan, ancak karşı tarafın vekilinin imzasıyla'],
        'Yönetmelik m. 13/4 uyarınca e-Duruşma yoluyla yapılan feragat, kabul ve sulh beyanlarında mahkemece yeni bir duruşma günü tayin edilir; tayin edilen günde işlem mahkeme huzurunda yenilenir ve duruşma tutanağı beyanda bulunan tarafından imza edilirse geçerli hâle gelir.', 'seghuk'))

    a(Q(SH, 'orta', 'madde', [('sh', 13)], [
        ('sh', 13, '(9) Taraf veya vekilin kusuru olmaksızın teknik sebeplerden dolayı e-Duruşmanın yapılamaması hâlinde, ilgili taraf veya vekil yönünden Kanunun 150 nci maddesinin birinci fıkrası uygulanmaz.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği’ne göre, taraf veya vekilin kusuru olmaksızın teknik sebeplerden dolayı e-Duruşmanın yapılamaması hâlinde ilgili taraf veya vekil yönünden Kanunun ' + K('kaçıncı maddesinin birinci fıkrası uygulanmaz?'),
        ['150 nci maddesinin'], ['149 uncu maddesinin', '154 üncü maddesinin', '147 nci maddesinin', '128 inci maddesinin', '445 inci maddesinin'],
        'Yönetmelik m. 13/9 uyarınca taraf veya vekilin kusuru olmaksızın teknik sebeplerle e-Duruşmanın yapılamaması hâlinde ilgili taraf veya vekil yönünden Kanunun (6100 sayılı HMK) 150 nci maddesinin birinci fıkrası uygulanmaz.', 'seghuk'))

    a(Q(SH, 'orta', 'vaka', [('sh', 13)], [
        ('sh', 13, '(8) e-Duruşma esnasında ses ve görüntü naklinin aynı anda sağlanamaması veya yaşanan kesintinin beyanların anlaşılmasını güçleştirmesi durumunda e-Duruşma yeniden açılır. Söz konusu aksaklığın devam etmesi hâlinde gerekçesi belirtilerek e-Duruşma sonlandırılır ve bu husus tutanağa geçirilir.')],
        'Bir e-Duruşma sırasında ses ve görüntü naklinin aynı anda sağlanamaması nedeniyle beyanların anlaşılması güçleşmiştir.\n'
        + K('Buna göre, Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 13’e göre öncelikle ne yapılır ve aksaklık devam ederse hangi işlem uygulanır?'),
        ['e-Duruşma yeniden açılır; aksaklığın devam etmesi hâlinde gerekçesi belirtilerek e-Duruşma sonlandırılır ve bu husus tutanağa geçirilir.'],
        ['Duruşma derhâl sonlandırılır ve davanın reddine karar verilir.', 'Duruşma, aksaklık giderilinceye kadar ara vermeksizin sürdürülür.', 'e-Duruşma yeniden açılır; aksaklık devam ederse taraflara tebligat çıkarılmaksızın dosya işlemden kaldırılır.', 'Taraflar mahkemeye gelmek zorunda olduklarına dair uyarılır ve tutanak tutulmaz.', 'Duruşma, yazılı beyanlar alınarak aynı gün karara bağlanır.'],
        'Yönetmelik m. 13/8 uyarınca ses ve görüntü naklinin aynı anda sağlanamaması veya kesintinin beyanların anlaşılmasını güçleştirmesi hâlinde e-Duruşma yeniden açılır. Aksaklığın devamı hâlinde gerekçesi belirtilerek e-Duruşma sonlandırılır ve bu husus tutanağa geçirilir.', 'seghuk'))

    a(Q(SH, 'orta', 'madde', [('sh', 13)], [
        ('sh', 13, '(2) Birden fazla vekil ile takip edilen dosyalarda e-Duruşmaya, ancak talepte bulunan ve talebi kabul edilen vekiller katılabilir.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği’ne göre, birden fazla vekil ile takip edilen dosyalarda e-Duruşmaya ' + K('hangi vekiller katılabilir?'),
        ['Yalnızca talepte bulunan ve talebi kabul edilen vekiller'],
        ['Dosyadaki tüm vekiller', 'Yalnızca dosyaya ilk vekâletname sunan vekil', 'Yalnızca baro tarafından görevlendirilen vekiller', 'Karşı tarafça kabul edilen vekiller', 'Yalnızca mahkemenin bulunduğu ilde büro sahibi olan vekiller'],
        'Yönetmelik m. 13/2 uyarınca birden fazla vekil ile takip edilen dosyalarda e-Duruşmaya ancak talepte bulunan ve talebi kabul edilen vekiller katılabilir.', 'seghuk'))

    a(Q(SH, 'zor', 'madde', [('sh', 13)], [
        ('sh', 13, 'Ayrıca el yazısıyla imzalanmış tutanak aslı da dosyasına, masrafı talep edenin yatırmış olduğu avanstan karşılanarak posta yoluyla gönderilir.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 13’e göre, e-Duruşma Sistemi yoluyla beyanda bulunan tarafın imzasının alınması gereken diğer durumlarda el yazısıyla imzalanmış tutanak aslının dosyasına posta yoluyla gönderilmesinin masrafı ' + K('nasıl karşılanır?'),
        ['Talep edenin yatırmış olduğu avanstan karşılanır'],
        ['Hazine tarafından karşılanır', 'Karşı taraftan tahsil edilir', 'Bakanlık bütçesinden karşılanır', 'Dava sonunda haksız çıkan taraftan alınmak üzere mahkeme bütçesinden ödenir', 'e-Duruşmanın yapıldığı adliyenin döner sermayesinden karşılanır'],
        'Yönetmelik m. 13/5 uyarınca el yazısıyla imzalanmış tutanak aslı da dosyasına, masrafı talep edenin yatırmış olduğu avanstan karşılanarak posta yoluyla gönderilir.', 'seghuk'))

    a(Q(SH, 'orta', 'madde', [('sh', 13)], [
        ('sh', 13, '(10) e-Duruşma öncesinde veya e-Duruşma sırasında ortaya çıkan teknik sorunlar ve bu sorunların kaynağı, istem hâlinde Bakanlık tarafından mahkemeye bildirilir.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği’ne göre, e-Duruşma öncesinde veya sırasında ortaya çıkan teknik sorunlar ve bu sorunların kaynağı, istem hâlinde ' + K('kim tarafından mahkemeye bildirilir?'),
        ['Bakanlık'], ['Barolar Birliği', 'Posta ve Telgraf Teşkilatı Anonim Şirketi', 'e-Duruşmaya katılan taraf', 'Yazı işleri müdürü', 'Cumhuriyet başsavcılığı'],
        'Yönetmelik m. 13/10 uyarınca e-Duruşma öncesinde veya sırasında ortaya çıkan teknik sorunlar ve bu sorunların kaynağı, istem hâlinde Bakanlık tarafından mahkemeye bildirilir.', 'seghuk'))

    a(Q(SH, 'orta', 'madde', [('sh', 14)], [
        ('sh', 14, '(2) e-Duruşma sırasında fotoğraf çekilemez ve hiçbir şekilde ses ve görüntü kaydı yapılamaz. Ancak, yargılamanın zorunlu kıldığı hâllerde, mahkemece kayıt yapılabilir. Kayıt ve yayın yasağına aykırı davranan kişi hakkında 26/9/2004 tarihli ve 5237 sayılı Türk Ceza Kanununun 286 ncı maddesi hükümleri uygulanır.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 14’e göre, e-Duruşma sırasında kayıt ve yayın yasağına aykırı davranan kişi hakkında ' + K('hangi hükümler uygulanır?'),
        ['5237 sayılı Türk Ceza Kanununun 286 ncı maddesi hükümleri'],
        ['5237 sayılı Türk Ceza Kanununun 285 inci maddesi hükümleri', '6100 sayılı Hukuk Muhakemeleri Kanununun 154 üncü maddesi hükümleri', '5271 sayılı Ceza Muhakemesi Kanununun 182 nci maddesi hükümleri', '5237 sayılı Türk Ceza Kanununun 288 inci maddesi hükümleri', '2577 sayılı İdari Yargılama Usulü Kanununun 20 nci maddesi hükümleri'],
        'Yönetmelik m. 14/2 uyarınca e-Duruşma sırasında fotoğraf çekilemez ve ses ve görüntü kaydı yapılamaz; yargılamanın zorunlu kıldığı hâllerde mahkemece kayıt yapılabilir. Kayıt ve yayın yasağına aykırı davranan kişi hakkında 5237 sayılı TCK m. 286 hükümleri uygulanır.', 'seghuk'))

    a(Q(SH, 'orta', 'madde', [('sh', 15)], [
        ('sh', 15, '(3) Bu şekilde alınan kayıtlar mahkemenin ve ilgili kişilerin açık izni olmadıkça hiçbir yerde yayımlanamaz.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 15’e göre mahkemece alınan e-Duruşma kayıtlarının yayımlanması ile ilgili ' + K('aşağıdakilerden hangisi doğrudur?'),
        ['Kayıtlar, mahkemenin ve ilgili kişilerin açık izni olmadıkça hiçbir yerde yayımlanamaz.'],
        ['Kayıtlar, taraflardan birinin talebi hâlinde yayımlanabilir.', 'Kayıtlar, yalnızca mahkemenin izniyle yayımlanabilir.', 'Kayıtlar, duruşma sonunda herkes tarafından yayımlanabilir.', 'Kayıtlar, Bakanlığın internet sayfasında kendiliğinden yayımlanır.', 'Kayıtlar, yalnızca basın kuruluşları tarafından yayımlanabilir.'],
        'Yönetmelik m. 15/3 uyarınca yargılamanın zorunlu kıldığı hâllerde alınan kayıtlar mahkemenin ve ilgili kişilerin açık izni olmadıkça hiçbir yerde yayımlanamaz.', 'seghuk'))

    a(Q(SH, 'orta', 'madde', [('sh', 16)], [
        ('sh', 16, '(3) Bakanlık, önceden bildirim yapmak koşuluyla, e-Duruşma Sisteminin idamesi, güncellenmesi ve bakımına ilişkin işlemleri yerine getirmek için süreli veya süresiz kesinti yapabilir.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 16’ya göre Bakanlık, e-Duruşma Sisteminin idamesi, güncellenmesi ve bakımına ilişkin işlemleri yerine getirmek için süreli veya süresiz kesinti yapabilir. Bu yetkinin kullanılmasının koşulu ' + K('aşağıdakilerden hangisidir?'),
        ['Önceden bildirim yapılması'],
        ['Mahkemelerin onayının alınması', 'Baroların görüşünün alınması', 'Resmî Gazete’de yayımlanması', 'Tarafların yazılı muvafakati', 'Cumhurbaşkanlığının izni'],
        'Yönetmelik m. 16/3 uyarınca Bakanlık, önceden bildirim yapmak koşuluyla e-Duruşma Sisteminin idamesi, güncellenmesi ve bakımına ilişkin işlemleri yerine getirmek için süreli veya süresiz kesinti yapabilir.', 'seghuk'))

    a(Q(SH, 'orta', 'madde', [('sh', 17)], [
        ('sh', 17, 'a) Bakanlık tarafından belirlenen teknik kriterleri sağlamak.'),
        ('sh', 17, 'b) Bulunduğu yerin e-Duruşma Sistemi ile dinlenilmeye elverişli ve güvenli olmasını sağlamak.'),
        ('sh', 17, 'c) Mahkemece belirlenen gün ve saatte, e-Duruşmaya katılacağı yer ve e-Duruşma Sisteminde hazır bulunmak.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 17’ye göre, e-Duruşmaya katılanın yükümlülükleri arasında ' + K('aşağıdakilerden hangileri yer alır?'),
        ['Bakanlık tarafından belirlenen teknik kriterleri sağlamak', 'Bulunduğu yerin e-Duruşma Sistemi ile dinlenilmeye elverişli ve güvenli olmasını sağlamak', 'Mahkemece belirlenen gün ve saatte e-Duruşmaya katılacağı yer ve e-Duruşma Sisteminde hazır bulunmak'],
        ['e-Duruşmayı kendi imkânlarıyla kayda almak', 'Duruşma masraflarının tamamını peşin karşılamak', 'Duruşmadan önce karşı tarafın onayını almak', 'Duruşma sırasında sonuç tutanağını kendisi düzenlemek', 'e-Duruşma Sistemini kendi imkânlarıyla kurmak'],
        'Yönetmelik m. 17 uyarınca e-Duruşmaya katılanın yükümlülükleri; Bakanlıkça belirlenen teknik kriterleri sağlamak, bulunduğu yerin dinlenilmeye elverişli ve güvenli olmasını sağlamak ve mahkemece belirlenen gün ve saatte katılacağı yer ve sistemde hazır bulunmaktır.', 'seghuk'))

    a(Q(SH, 'orta', 'vaka', [('sh', 11)], [
        ('sh', 11, '(4) Hastalığı, yaşlılığı veya engelliliği sebebiyle; e-Duruşma Sistemi yoluyla duruşmaya katılmasına ve usul işlemleri yapabilmesine karar verilen taraf ile e-Duruşma Sistemi yoluyla dinlenilmesine karar verilen tanık, bilirkişi, uzman veya diğer ilgililer bulundukları mesken ya da kurumdan duruşmaya katılabilir.')],
        'Hastalığı nedeniyle mahkemeye bizzat gelmesi zor olan bir tanığın e-Duruşma Sistemi yoluyla dinlenilmesine karar verilmiştir.\n'
        + K('Buna göre, Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 11’e göre bu tanık duruşmaya nereden katılabilir?'),
        ['Bulunduğu mesken veya kurumdan'],
        ['Yalnızca bulunduğu yerdeki adliyede bu amaca tahsis edilen yerden', 'Yalnızca baro tarafından belirlenen bölümden', 'Yalnızca avukatlık bürosundan', 'Yalnızca mahkemenin bulunduğu adliye binasından', 'Yalnızca bulunduğu yerdeki karakoldan'],
        'Yönetmelik m. 11/4 uyarınca hastalığı, yaşlılığı veya engelliliği sebebiyle e-Duruşma Sistemi yoluyla dinlenilmesine karar verilen tanık, bilirkişi, uzman veya diğer ilgililer bulundukları mesken ya da kurumdan duruşmaya katılabilir.', 'seghuk'))

    a(Q(SH, 'orta', 'vaka', [('sh', 12)], [
        ('sh', 12, '(2) Mahkemece e-Duruşmaya katılmasına karar verilen taraf, tanık, bilirkişi, uzman ve diğer ilgililerin kimlik tespiti; bulundukları yerdeki adliye veya ceza infaz kurumunda e-Duruşma için tahsis edilen yerde görevlendirilecek yazı işleri müdürü, zabıt kâtibi veya ceza infaz kurumu görevlisi tarafından yapılır ve bu hususta bir tutanak düzenlenir.')],
        'Bir hukuk davasında tanık, bulunduğu yerdeki adliyede e-Duruşma için tahsis edilen yerden e-Duruşma Sistemi yoluyla dinlenecektir.\n'
        + K('Buna göre, Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 12’ye göre bu tanığın kimlik tespiti kimler tarafından yapılır?'),
        ['Tahsis edilen yerde görevlendirilecek yazı işleri müdürü, zabıt kâtibi veya ceza infaz kurumu görevlisi tarafından'],
        ['Yalnızca davaya bakan hâkim tarafından', 'Yalnızca tarafların vekilleri tarafından', 'Yalnızca kolluk görevlisi tarafından', 'Bakanlık teknik personeli tarafından', 'Yalnızca baro temsilcisi tarafından'],
        'Yönetmelik m. 12/2 uyarınca mahkemece e-Duruşmaya katılmasına karar verilen taraf, tanık, bilirkişi, uzman ve diğer ilgililerin kimlik tespiti, bulundukları yerdeki adliye veya ceza infaz kurumunda tahsis edilen yerde görevlendirilecek yazı işleri müdürü, zabıt kâtibi veya ceza infaz kurumu görevlisi tarafından yapılır ve bu hususta tutanak düzenlenir.', 'seghuk'))

    a(Q(SH, 'orta', 'madde', [('sh', 10)], [
        ('sh', 10, '(4) Mahkemece, e-Duruşma Sistemi yoluyla dinlenilmesine karar verilen kişiye gönderilecek meşruhatlı davetiyeye ayrıca e-Duruşmaya ne şekilde katılacağı da yazılır.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 10’a göre, mahkemece e-Duruşma Sistemi yoluyla dinlenilmesine karar verilen kişiye gönderilecek meşruhatlı davetiyeye, ' + K('ayrıca aşağıdakilerden hangisi yazılır?'),
        ['e-Duruşmaya ne şekilde katılacağı'], ['e-Duruşma ücretinin miktarı', 'Kişinin e-Duruşmaya katılmama hakkı bulunduğu', 'e-Duruşmanın kayda alınıp alınmayacağına ilişkin karşı tarafın görüşü', 'Davanın tahmini sonuçlanma tarihi', 'Karşı tarafın vekilinin e-Duruşma talebinin gerekçesi'],
        'Yönetmelik m. 10/4 uyarınca mahkemece e-Duruşma Sistemi yoluyla dinlenilmesine karar verilen kişiye gönderilecek meşruhatlı davetiyeye ayrıca e-Duruşmaya ne şekilde katılacağı da yazılır.', 'seghuk'))

    a(Q(SH, 'zor', 'madde', [('sh', 9)], [
        ('sh', 9, 'a) Talebin süresinde yapılmaması.'),
        ('sh', 9, 'b) Talebin hakkın kötüye kullanılması veya yargılamayı sürüncemede bırakma amacı taşıması.'),
        ('sh', 9, 'c) e-Duruşma yapılmasını zorlaştıran hukuki, fiilî veya teknik engellerin bulunması.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 9’a göre, e-Duruşma talebinin gerekçesi gösterilmek suretiyle reddedilebileceği sebepler arasında ' + K('aşağıdakilerden hangileri yer alır?'),
        ['Talebin süresinde yapılmaması', 'Talebin hakkın kötüye kullanılması veya yargılamayı sürüncemede bırakma amacı taşıması', 'e-Duruşma yapılmasını zorlaştıran hukuki, fiilî veya teknik engellerin bulunması'],
        ['Talebin vekil tarafından yapılmış olması', 'Talep eden tarafın daha önce e-Duruşmaya katılmış olması', 'Karşı tarafın e-Duruşmaya itiraz etmiş olması', 'Talebin gerekçesiz olarak yapılmış olması', 'Dosyanın birden fazla vekille takip edilmesi'],
        'Yönetmelik m. 9/2 uyarınca e-Duruşma talebi; talebin süresinde yapılmaması, hakkın kötüye kullanılması veya yargılamayı sürüncemede bırakma amacı taşıması ya da e-Duruşma yapılmasını zorlaştıran hukuki, fiilî veya teknik engellerin bulunması sebeplerinden biriyle gerekçesi gösterilerek reddedilebilir.', 'seghuk'))

    a(Q(SH, 'zor', 'capraz-madde', [('sh', 4), ('sh', 5)], [
        ('sh', 4, 'a) Bilgi güvenliğinin sağlanması.'),
        ('sh', 4, 'b) Kişisel verilerin korunması.'),
        ('sh', 4, 'c) Hizmet kalitesinin sağlanması.'),
        ('sh', 4, 'ç) Ulusal ve uluslararası standartların sağlanması.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği m. 4’e göre Yönetmeliğin uygulanmasında göz önüne alınan ilkeler arasında ' + K('aşağıdakilerden hangisi __yer almaz?__'),
        ['Entegrasyon ve işbirliğinin sağlanması', 'Teslim, bilgilendirme ve belgelendirmenin sağlanması'],
        ['Bilgi güvenliğinin sağlanması', 'Kişisel verilerin korunması', 'Hizmet kalitesinin sağlanması', 'Ulusal ve uluslararası standartların sağlanması', 'Hukuki dinlenilme hakkı'],
        'Yönetmelik m. 4’te bilgi güvenliği, kişisel verilerin korunması, hizmet kalitesi ile ulusal ve uluslararası standartların sağlanması ilkeleri sayılmış; ayrıca hukuki dinlenilme hakkı gibi hukuk yargılamasına hâkim ilkeler de göz önüne alınır. Entegrasyon ve işbirliği ile teslim, bilgilendirme ve belgelendirme ilkeleri Elektronik Tebligat Yönetmeliğinde yer alan ilkelerdir.', 'seghuk'))

    a(Q(SH, 'kolay', 'madde', [('sh', 2)], [
        ('sh', 2, 'Bu Yönetmelik, 12/1/2011 tarihli ve 6100 sayılı Hukuk Muhakemeleri Kanununun 149 uncu maddesinin beşinci fıkrasına dayanılarak hazırlanmıştır.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği, 6100 sayılı Hukuk Muhakemeleri Kanununun ' + K('hangi maddesinin hangi fıkrasına dayanılarak hazırlanmıştır?'),
        ['149 uncu maddesinin beşinci fıkrası'], ['150 nci maddesinin birinci fıkrası', '149 uncu maddesinin birinci fıkrası', '154 üncü maddesinin ikinci fıkrası', '445 inci maddesinin ikinci fıkrası', '147 nci maddesinin üçüncü fıkrası'],
        'Yönetmelik m. 2 uyarınca Yönetmelik 6100 sayılı HMK m. 149/5’e dayanılarak hazırlanmıştır.', 'seghuk'))

    a(Q(SH, 'orta', 'madde', [('sh', 10)], [
        ('sh', 10, '(3) İsticvap olunacak veya yemin edecek taraf, mahkemenin bulunduğu il dışında oturuyor ve mahkemeye bizzat gelemiyor ise öncelikle e-Duruşma Sistemi yoluyla isticvap olunur veya yemin ettirilir.')],
        'Hukuk Muhakemelerinde SEGBİS (e-Duruşma) Yönetmeliği’ne göre, isticvap olunacak veya yemin edecek taraf, mahkemenin bulunduğu il dışında oturuyor ve mahkemeye bizzat gelemiyorsa ' + K('ne yapılır?'),
        ['Öncelikle e-Duruşma Sistemi yoluyla isticvap olunur veya yemin ettirilir.'],
        ['Yalnızca istinabe yoluyla isticvap olunur veya yemin ettirilir.', 'İsticvap veya yemin işleminden vazgeçilir.', 'Taraf, mahkemeye gelmeye zorlanır.', 'Yalnızca yazılı beyanı alınır.', 'Yalnızca vekilinin beyanı ile yetinilir.'],
        'Yönetmelik m. 10/3 uyarınca isticvap olunacak veya yemin edecek taraf, mahkemenin bulunduğu il dışında oturuyor ve mahkemeye bizzat gelemiyorsa öncelikle e-Duruşma Sistemi yoluyla isticvap olunur veya yemin ettirilir.', 'seghuk'))

    return L
