import yapi
yapi.TAG='b01'
from yapi import *
L = []
K = '7201'
TK = '7201 sayılı Tebligat Kanunu’na göre, '

# ---------- 7201:genel ----------
b = '7201:genel'
L.append(Q(K, b, 'kolay', 'madde', '7201 s.K. m. 1', [('7201', '1')],
 'tüm tebligat, bu Kanun hükümlerine göre Posta ve Telgraf Teşkilatı Genel Müdürlüğü veya memur vasıtasıyla yapılır.',
 TK + 'kazaî merciler, genel bütçe kapsamındaki kamu idareleri, il özel idareleri, belediyeler, barolar ve noterler tarafından yapılacak elektronik ortam da dâhil tüm tebligat hangi vasıtayla yapılır?\n**Bu tebligatın hangi vasıtayla yapılacağı aşağıdakilerden hangisidir?**',
 ['Posta ve Telgraf Teşkilatı Genel Müdürlüğü veya memur vasıtasıyla'],
 ['Yalnızca mahkeme mübaşiri vasıtasıyla', 'Yalnızca muhtarlık vasıtasıyla', 'Yalnızca noterlik vasıtasıyla', 'Yalnızca ilgili kurumun bilgi işlem birimi vasıtasıyla'],
 '7201 sayılı Kanun m. 1 uyarınca sayılan merci ve kuruluşlar tarafından yapılacak elektronik ortam da dâhil tüm tebligat, Kanun hükümlerine göre Posta ve Telgraf Teşkilatı Genel Müdürlüğü veya memur vasıtasıyla yapılır.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 2', [('7201', '2')],
 'Diğer kanunlarda özel hüküm bulunması halinde veya tehirinde zarar umulan işlerde veya aynı yerde bulunan 1 inci maddede yazılı daire ve müesseseler arasında veya bu daire ve müesseselerde bulunan şahıslara yapılacak tebligat, kendi memurları veya mahalli mülkiye amirinin emriyle zabıta vasıtasıyla yaptırılır.',
 TK + 'tehirinde zarar umulan işlerde tebligat, kendi memurları veya mahallî mülkiye amirinin emriyle - - - - vasıtasıyla yaptırılır.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
 ['zabıta'],
 ['mübaşir', 'muhtar', 'bilirkişi', 'noter'],
 '7201 sayılı Kanun m. 2 uyarınca, tehirinde zarar umulan işlerde tebligat, kendi memurları veya mahallî mülkiye amirinin emriyle zabıta vasıtasıyla yaptırılır.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 3', [('7201', '3')],
 'Posta ve Telgraf Teşkilatı Genel Müdürlüğünin bu Kanuna göre yapacağı işlerden dolayı alacağı ücretler, bu işletme tarafından ayrı bir tarife ile tespit ve tayin edilir.',
 TK + 'Posta ve Telgraf Teşkilatı Genel Müdürlüğünün tebligat işlerinden dolayı alacağı ücretlerin belirlenmesine ilişkin aşağıdaki ifadelerden hangisi doğrudur?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['Ücretler, bu işletme tarafından ayrı bir tarife ile tespit ve tayin edilir.'],
 ['Ücretler, her yıl Adalet Bakanlığınca tek tip olarak belirlenir.', 'Ücretler, tebligatı çıkaran merci tarafından olay bazında belirlenir.', 'Ücretler, il idare heyetleri tarafından her mali yılbaşında tespit olunur.', 'Ücretler, Hâkimler ve Savcılar Kurulu kararıyla belirlenir.'],
 '7201 sayılı Kanun m. 3 uyarınca Posta ve Telgraf Teşkilatı Genel Müdürlüğünün bu Kanuna göre yapacağı işlerden alacağı ücretler, bu işletme tarafından ayrı bir tarife ile belirlenir. İl idare heyetlerinin her mali yılbaşında zaruri masrafları belirlemesi ise m. 4’teki memur vasıtasıyla tebligata ilişkin ayrı bir düzenlemedir.'))

L.append(Q(K, b, 'zor', 'madde', '7201 s.K. m. 4', [('7201', '4')],
 'tebligat yapana verilecek zaruri masrafların miktarı kendisine tebliğ yapılacak şahsın bulunduğu yerin mesafesine nazaran her mali yılbaşında il idare heyetleri tarafından o ilin gerek merkez, gerekse bağlı ilçeleri için ayrı ayrı tesbit olunur.',
 TK + 'memurlar vasıtasıyla yaptırılacak tebligatlar için tebligat yapana verilecek zaruri masrafların miktarı ile ilgili;\nI. Miktar, tebliğ yapılacak şahsın bulunduğu yerin mesafesine göre belirlenir.\nII. Miktar, her mali yılbaşında il idare heyetleri tarafından belirlenir.\nIII. Miktar, ilin merkezi ve bağlı ilçeleri için ayrı ayrı belirlenir.\nIV. Masraf verilen memura ayrıca harcırah da verilir.\n**yukarıdaki ifadelerden hangileri doğrudur?**',
 ['I, II ve III'],
 ['I ve II', 'II ve IV', 'I, III ve IV', 'I, II, III ve IV'],
 '7201 sayılı Kanun m. 4 uyarınca zaruri masraf miktarı mesafeye göre, her mali yılbaşında il idare heyetlerince, merkez ve bağlı ilçeler için ayrı ayrı belirlenir (I, II ve III doğru). Zaruri masraf verilen memurlara bu tebliğ nedeniyle 6245 sayılı Kanun uyarınca ayrıca harcırah verilmez (IV yanlış).',
 ))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 5', [('7201', '5')],
 'Tebliği çıkaracak merci tarafından tayin olunan mehil içinde gerekli masrafı vermiyen, talebinden sarfınazar etmiş addolunur.',
 TK + 'tebliği çıkaracak merci tarafından belirlenen süre içinde gerekli masrafı vermeyen kişi hakkında hangi sonuç doğar?\n**Bu kişi hakkında doğan sonuç aşağıdakilerden hangisidir?**',
 ['Talebinden vazgeçmiş sayılır.'],
 ['Tebligat masrafı kendisinden cebren tahsil edilerek tebligat yapılır.', 'Tebligat masrafı Hazine tarafından karşılanır.', 'Tebligat ilanen yapılır.', 'Dosya hakkında yargılamanın durması kararı verilir.'],
 '7201 sayılı Kanun m. 5 uyarınca ücret ve masraf, tebliğin yapılmasını isteyen tarafından peşin ödenir; merci tarafından belirlenen süre içinde gerekli masrafı vermeyen kişi talebinden vazgeçmiş sayılır. Zaruri sebeplerle bu sürenin kaçırılması hâlinde yeni bir süre verilir.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 7', [('7201', '7')],
 'Tebliğin bu vasıtalardan hangisiyle yapılacağı alakalının talebi üzerine veya re\'sen mahkeme reisi, hakim veya tebliği yaptıracak diğer merciler tarafından tensip edilir. Bu takdirde bunlara ait ücretler, PTT ücretleri tarifesine göre bu vasıtalarla tebliği istiyenden tebliğ ücretinden ayrı olarak alınır.',
 TK + 'tebligatın uçakla veya postada kullanılan diğer seri ya da özel vasıtalarla yaptırılması hâlinde, bu vasıtalara ait ücretler kimden ve nasıl alınır?\n**Bu ücretlerin alınma biçimi aşağıdakilerden hangisidir?**',
 ['Bu vasıtalarla tebliği isteyenden, tebliğ ücretinden ayrı olarak alınır.'],
 ['Tebliğ yapılacak muhataptan, tebliğ ücretine dâhil olarak alınır.', 'Karşı taraftan, dava sonunda yargılama gideri olarak alınır.', 'Hazine tarafından karşılanır ve hiç kimseden alınmaz.', 'Tebliği çıkaran merciin bağlı olduğu bakanlığın bütçesinden ödenir.'],
 '7201 sayılı Kanun m. 7 uyarınca tebliğin hangi vasıtayla yapılacağı ilgilinin talebi üzerine veya resen hâkim ya da tebliği yaptıracak merci tarafından belirlenir; bu vasıtalara ait ücretler, tebliği isteyenden tebliğ ücretinden ayrı olarak alınır.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 7/a', [('7201', '7/a')],
 'Elektronik yolla tebligat, muhatabın elektronik adresine ulaştığı tarihi izleyen beşinci günün sonunda yapılmış sayılır. Bu Kanun uyarınca yapılan elektronik tebligat işlemleri, Posta ve Telgraf Teşkilatı Anonim Şirketi tarafından kurulan ve işletilen Ulusal Elektronik Tebligat Sistemi üzerinden yürütülür.',
 TK + 'elektronik tebligat işlemlerinin hangi sistem üzerinden ve kim tarafından kurulan sistemle yürütüldüğü ile ilgili;\n**aşağıdakilerden hangisi doğrudur?**',
 ['İşlemler, Posta ve Telgraf Teşkilatı Anonim Şirketi tarafından kurulan ve işletilen Ulusal Elektronik Tebligat Sistemi üzerinden yürütülür.'],
 ['İşlemler, Adalet Bakanlığı Bilgi İşlem Genel Müdürlüğünce işletilen UYAP üzerinden yürütülür.', 'İşlemler, Hâkimler ve Savcılar Kurulunca kurulan sistem üzerinden yürütülür.', 'İşlemler, Türkiye Barolar Birliği tarafından işletilen sistem üzerinden yürütülür.', 'İşlemler, Maliye Bakanlığınca işletilen e-Devlet altyapısı üzerinden yürütülür.'],
 '7201 sayılı Kanun m. 7/a uyarınca elektronik tebligat işlemleri, Posta ve Telgraf Teşkilatı Anonim Şirketi tarafından kurulan ve işletilen Ulusal Elektronik Tebligat Sistemi (UETS) üzerinden yürütülür.'))

L.append(Q(K, b, 'zor', 'madde', '7201 s.K. m. 7/a', [('7201', '7/a')],
 'Noterler / Baro levhasına yazılı avukatlar / Sicile kayıtlı arabulucular ve bilirkişiler / Kanunla kurulanlar da dahil olmak üzere tüm özel hukuk tüzel kişileri / Kamu kurumu niteliğindeki meslek kuruluşları ve üst kuruluşları / Birinci fıkra kapsamı dışında kalan gerçek ve tüzel kişilere, talepleri hâlinde elektronik tebligat adresi verilir.',
 TK + 'tebligatın elektronik yolla yapılmasının zorunlu olduğu gerçek ve tüzel kişiler arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Elektronik tebligat adresi talep etmemiş olan gerçek kişiler', 'Elektronik tebligat adresi talep etmemiş ve herhangi bir sicile kayıtlı olmayan gerçek kişi tanıklar'],
 ['Noterler', 'Baro levhasına yazılı avukatlar', 'Sicile kayıtlı arabulucular ve bilirkişiler', 'Kanunla kurulanlar da dâhil tüm özel hukuk tüzel kişileri', 'Kamu kurumu niteliğindeki meslek kuruluşları ve üst kuruluşları'],
 '7201 sayılı Kanun m. 7/a uyarınca noterler, baro levhasına yazılı avukatlar, sicile kayıtlı arabulucular ve bilirkişiler, tüm özel hukuk tüzel kişileri ve kamu kurumu niteliğindeki meslek kuruluşları için elektronik tebligat zorunludur. Bu kapsamın dışındaki gerçek kişiler ise ancak talepleri hâlinde elektronik tebligat adresi alır ve yalnızca bu durumda elektronik tebligata tabi olurlar.'))

# ---------- 7201:usul ----------
b = '7201:usul'
L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 10', [('7201', '10')],
 'Tebligat, tebliğ yapılacak şahsa bilinen en son adresinde yapılır. Bilinen en son adresin tebligata elverişli olmadığının anlaşılması veya tebligat yapılamaması hâlinde, muhatabın adres kayıt sisteminde bulunan yerleşim yeri adresi, bilinen en son adresi olarak kabul edilir ve tebligat buraya yapılır.',
 TK + 'bilinen en son adresin tebligata elverişli olmadığının anlaşılması veya tebligat yapılamaması hâlinde, muhatabın bilinen en son adresi olarak hangi adres kabul edilir?\n**Bu adres aşağıdakilerden hangisidir?**',
 ['Adres kayıt sisteminde bulunan yerleşim yeri adresi'],
 ['Muhatabın en son iş yeri adresi', 'Muhatabın vekilinin büro adresi', 'Tebligatı çıkaran merciin bulunduğu yerdeki muhtarlık adresi', 'Muhatabın nüfus cüzdanında yazılı doğum yeri adresi'],
 '7201 sayılı Kanun m. 10 uyarınca bilinen en son adres tebligata elverişli değilse veya tebligat yapılamamışsa muhatabın adres kayıt sistemindeki yerleşim yeri adresi bilinen en son adres kabul edilir ve tebligat buraya yapılır.'))

L.append(Q(K, b, 'zor', 'madde', '7201 s.K. m. 11', [('7201', '11')],
 'Vekil vasıtasıyla takip edilen işlerde tebligat vekile yapılır. Vekil birden çok ise bunlardan birine tebligat yapılması yeterlidir. Eğer tebligat birden fazla vekile yapılmış ise, bunlardan ilkine yapılan tebliğ tarihi asıl tebliğ tarihi sayılır.',
 TK + 'vekil vasıtasıyla takip edilen bir işte, tebligatın birden fazla vekile yapılmış olması hâlinde asıl tebliğ tarihi hangi tarih sayılır?\n**Asıl tebliğ tarihi aşağıdakilerden hangisidir?**',
 ['Vekillerden ilkine yapılan tebliğin tarihi'],
 ['Vekillerden sonuncusuna yapılan tebliğin tarihi', 'Vekillerin tamamına yapılan tebliğlerin en geç tarihi', 'Asıl kendisine yapılan tebliğin tarihi', 'Tebliğ mazbatasının merciye iade edildiği tarih'],
 '7201 sayılı Kanun m. 11 uyarınca vekil birden çok ise bunlardan birine tebligat yapılması yeterlidir; tebligat birden fazla vekile yapılmışsa ilkine yapılan tebliğ tarihi asıl tebliğ tarihi sayılır.'))

L.append(Q(K, b, 'zor', 'vaka-yorum', '7201 s.K. m. 11', [('7201', '11')],
 'Avukat tarafından takip edilen işlerde, avukatın bürosunda yapılacak tebligatlar, resmî çalışma gün ve saatleri içinde yapılır.',
 TK + 'avukat tarafından takip edilen bir işte tebligat avukatın bürosunda yapılacaktır.\n**Bu tebligatın yapılabileceği zaman aşağıdakilerden hangisidir?**',
 ['Yalnızca resmî çalışma gün ve saatleri içinde'],
 ['Her gün ve saat', 'Yalnızca hafta içi günlerde 08.00-24.00 saatleri arasında', 'Yalnızca avukatın kendi belirlediği saatlerde', 'Yalnızca adli tatil dışındaki günlerde ve 17.00’den sonra'],
 '7201 sayılı Kanun m. 11 uyarınca avukat tarafından takip edilen işlerde, avukatın bürosunda yapılacak tebligatlar resmî çalışma gün ve saatleri içinde yapılır.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 12', [('7201', '12')],
 'Hükmi şahıslara tebliğ, salahiyetli mümessillerine, bunlar birden ziyade ise, yalnız birine yapılır.',
 TK + 'tüzel kişilere tebliğ kime yapılır ve yetkili temsilcileri birden fazla ise ne yapılır?\n**Bu konuda aşağıdakilerden hangisi doğrudur?**',
 ['Yetkili temsilcilerine yapılır; temsilciler birden fazla ise yalnız birine yapılması yeterlidir.'],
 ['Yetkili temsilcilerinin tamamına ayrı ayrı yapılması zorunludur.', 'Yalnızca tüzel kişiliğin ortaklarına yapılır.', 'Yalnızca tüzel kişiliğin en yüksek sicil numaralı çalışanına yapılır.', 'Temsilci sayısından bağımsız olarak daima yöneticiye yapılır.'],
 '7201 sayılı Kanun m. 12 uyarınca tüzel kişilere tebliğ yetkili temsilcilerine, temsilciler birden fazla ise yalnız birine yapılır. Bir ticarethanenin işlemlerinden doğan uyuşmazlıklarda ticari mümessiline yapılan tebliğ de geçerlidir.'))

L.append(Q(K, b, 'zor', 'madde', '7201 s.K. m. 21', [('7201', '21')],
 'tebliğ memuru tebliğ olunacak evrakı, o yerin muhtar veya ihtiyar heyeti azasından birine veyahut zabıta amir veya memurlarına imza mukabilinde teslim eder ve tesellüm edenin adresini ihtiva eden ihbarnameyi gösterilen adresteki binanın kapısına yapıştırmakla beraber, adreste bulunmama halinde tebliğ olunacak şahsa keyfiyetin haber verilmesini de mümkün oldukça en yakın komşularından birine, varsa yönetici veya kapıcıya da bildirilir. İhbarnamenin kapıya yapıştırıldığı tarih, tebliğ tarihi sayılır.',
 TK + 'muhatap ve ona tebligat yapılabilecek kimselerden hiçbirinin gösterilen adreste bulunmaması ya da tebellüğden imtina etmesi hâlinde tebliğ memuru evrakı muhtar veya ihtiyar heyeti azasından birine ya da zabıta amir veya memuruna teslim eder ve ihbarnameyi adresteki binanın kapısına yapıştırır.\n**Bu durumda tebliğ tarihi aşağıdakilerden hangisidir?**',
 ['İhbarnamenin kapıya yapıştırıldığı tarih'],
 ['Evrakın muhtara teslim edildiği tarihten itibaren yedi gün sonrası', 'Evrakın muhataba fiilen ulaştığı tarih', 'İhbarnamenin yapıştırılmasından itibaren on beşinci gün', 'Tebliğ mazbatasının merciye iade edildiği tarih'],
 '7201 sayılı Kanun m. 21 uyarınca ihbarnamenin kapıya yapıştırıldığı tarih tebliğ tarihi sayılır. Evrakın muhtar veya zabıta tarafından kabulü zorunludur. On beş günlük süre ise m. 20’de, muhatabın geçici olarak başka yere gittiğinin beyan edildiği durumlara ilişkindir.'))

L.append(Q(K, b, 'dip', 'capraz-madde', '7201 s.K. m. 20 ve m. 21', [('7201', '20'), ('7201', '21')],
 'Bu maddeye göre yapılacak tebligatlarda tebliğ, tebliğ evrakının 13, 14, 16, 17 ve 18 inci maddelerde yazılı kişilere verildiği tarihte veya ihbarname kapıya yapıştırılmışsa bu tarihten itibaren onbeş gün sonra yapılmış sayılır.',
 TK + 'muhatabın geçici olarak başka bir yere gittiğini belirten ve tebliğ evrakını kabul etmek zorunda olan kişiye tebliğ evrakı verilmiş, kişinin evrakı kabulden çekinmesi hâlinde ihbarname kapıya yapıştırılmıştır.\n**Bu durumda tebliğ, ihbarnamenin kapıya yapıştırıldığı tarihten itibaren kaç gün sonra yapılmış sayılır?**',
 ['On beş gün'],
 ['Yedi gün', 'Otuz gün', 'Üç gün', 'Hiç gün beklenmeden aynı gün'],
 '7201 sayılı Kanun m. 20 uyarınca muhatabın geçici olarak başka yere gittiğini beyan eden kişiye evrak verilmişse veya ihbarname kapıya yapıştırılmışsa tebliğ, bu tarihten itibaren on beş gün sonra yapılmış sayılır. Doğrudan m. 21 kapsamında kapıya yapıştırılan ihbarnamede ise yapıştırma tarihi tebliğ tarihidir.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 22', [('7201', '22')],
 'Muhatap yerine kendisine tebliğ yapılacak kimsenin görünüşüne nazaran onsekiz yaşından aşağı olmaması ve bariz bir surette ehliyetsiz bulunmaması lazımdır.',
 TK + 'muhatap yerine tebligat yapılacak kimsenin hangi nitelikleri taşıması aranır?\n**Aşağıdakilerden hangisi bu niteliklerden biridir?**',
 ['Görünüşüne göre on sekiz yaşından küçük olmaması'],
 ['Muhatapla aynı soyadını taşıması', 'Muhatapla akraba olması', 'Tebligat adresinde en az bir yıldır oturuyor olması', 'Okur yazar olması ve sabıka kaydının bulunmaması'],
 '7201 sayılı Kanun m. 22 uyarınca muhatap yerine tebligat yapılacak kimsenin görünüşüne göre on sekiz yaşından küçük olmaması ve belirgin biçimde ehliyetsiz bulunmaması gerekir.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 24', [('7201', '24')],
 'Kendisine tebliğ yapılacak kimse imza edecek kadar yazı bilmez veya imza edemiyecek durumda bulunursa, komşularından bir kişi huzurunda sol elinin baş parmağı bastırılmak suretiyle tebliğ yapılır.',
 TK + 'tebliğ yapılacak kimse imza edecek kadar yazı bilmiyorsa veya imza edemeyecek durumdaysa tebliğ nasıl yapılır?\n**Bu durumda uygulanacak usul aşağıdakilerden hangisidir?**',
 ['Komşularından bir kişi huzurunda sol elinin baş parmağı bastırılarak tebliğ yapılır.'],
 ['Tebliğ yapılamaz ve ilanen tebligata başvurulur.', 'Tebliğ evrakı yalnızca muhtara bırakılır.', 'İki tanık huzurunda sağ elinin baş parmağı bastırılır.', 'Tebliğ memuru kendi imzasıyla tebliği tamamlar.'],
 '7201 sayılı Kanun m. 24 uyarınca muhatap imza edemiyorsa komşularından bir kişi huzurunda sol elinin baş parmağı bastırılarak tebliğ yapılır; sol el baş parmağı yoksa aynı elin diğer bir parmağı, sol el de yoksa sağ elin baş parmağı bastırılır.'))

# ---------- 7201:ozel ----------
b = '7201:ozel'
L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 25/a', [('7201', '25/a')],
 'Yabancı ülkede kendisine tebliğ yapılacak kimse Türk vatandaşı olduğu takdirde tebliğ o yerdeki Türkiye Büyükelçiliği veya Konsolosluğu aracılığıyla da yapılabilir.',
 TK + 'yabancı ülkede bulunan ve kendisine tebliğ yapılacak kimse Türk vatandaşıysa tebliğ ek olarak hangi yolla yapılabilir?\n**Bu yol aşağıdakilerden hangisidir?**',
 ['O yerdeki Türkiye Büyükelçiliği veya Konsolosluğu aracılığıyla'],
 ['Yabancı ülkenin mahallî belediyesi aracılığıyla', 'Yalnızca Türkiye’deki yakınlarına tebliğ yapılarak', 'Yalnızca ilan yoluyla', 'Yabancı ülkedeki Türk dernekleri aracılığıyla'],
 '7201 sayılı Kanun m. 25/a uyarınca yabancı ülkede bulunan Türk vatandaşına tebliğ, o yerdeki Türkiye Büyükelçiliği veya Konsolosluğu aracılığıyla da yapılabilir.'))

L.append(Q(K, b, 'zor', 'madde', '7201 s.K. m. 25/a', [('7201', '25/a')],
 'Bildirimin o ülkenin mevzuatına göre muhataba tebliğ edildiği belgelendirildiğinde, tebliğ tarihinden itibaren otuz gün içinde Türkiye Büyükelçiliği veya Konsolosluğuna başvurulmadığı takdirde tebligat otuzuncu günün bitiminde yapılmış sayılır.',
 TK + 'yabancı ülkedeki Türk vatandaşına büyükelçilik veya konsolosluk aracılığıyla gönderilen bildirimin o ülke mevzuatına göre muhataba tebliğ edildiği belgelenmiş; muhatap tebliğ tarihinden itibaren otuz gün içinde Türkiye Büyükelçiliği veya Konsolosluğuna başvurmamıştır.\n**Bu durumda tebligat ne zaman yapılmış sayılır?**',
 ['Otuzuncu günün bitiminde'],
 ['Bildirimin gönderildiği tarihte', 'Bildirimin belgelendiği tarihi izleyen yedinci günün sonunda', 'Otuz birinci gün sabahı', 'Tebligatı çıkaran merciin tutanak düzenlediği tarihte'],
 '7201 sayılı Kanun m. 25/a uyarınca bildirimin muhataba tebliğ edildiği belgelendikten sonra tebliğ tarihinden itibaren otuz gün içinde başvurulmazsa tebligat otuzuncu günün bitiminde yapılmış sayılır.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 28', [('7201', '28')],
 'Adresi meçhul olanlara tebligat ilanen yapılır. Yukarıki maddeler mucibince tebligat yapılamıyan ve ikametgahı, meskeni veya iş yeri de bulunamıyan kimsenin adresi meçhul sayılır.',
 TK + 'tebligat, adresi meçhul olanlara hangi yolla yapılır?\n**Bu yol aşağıdakilerden hangisidir?**',
 ['İlanen'],
 ['Elektronik posta yoluyla', 'Muhtara bırakılarak', 'Telefonla bildirim yaparak', 'Tebliğ memurunun beyanıyla doğrudan'],
 '7201 sayılı Kanun m. 28 uyarınca adresi meçhul olanlara tebligat ilanen yapılır. Tebligat yapılamayan ve ikametgâhı, meskeni veya iş yeri de bulunamayan kimsenin adresi meçhul sayılır.'))

L.append(Q(K, b, 'zor', 'madde', '7201 s.K. m. 31', [('7201', '31')],
 'İlanen tebliğ, son ilan tarihinden itibaren yedi gün sonra yapılmış sayılır. İlanen tebliğe karar veren merci, icabına göre daha uzun bir müddet tayin edebilir. Ancak, bu süre 15 günü geçemez.',
 TK + 'ilanen tebliğin yapılmış sayılacağı tarih ve bu sürenin uzatılmasına ilişkin sınır ile ilgili;\n**ilanen tebliğ, son ilan tarihinden itibaren - - - - gün sonra yapılmış sayılır; ilanen tebliğe karar veren merci daha uzun bir süre tayin edebilir ancak bu süre en fazla - - - - günü geçemez. Boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
 ['yedi - on beş'],
 ['on beş - otuz', 'yedi - otuz', 'üç - on beş', 'on - yirmi bir'],
 '7201 sayılı Kanun m. 31 uyarınca ilanen tebliğ, son ilan tarihinden itibaren yedi gün sonra yapılmış sayılır; ilanen tebliğe karar veren merci daha uzun bir süre belirleyebilir ancak bu süre on beş günü geçemez.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 32', [('7201', '32')],
 'Tebliğ usulüne aykırı yapılmış olsa bile, muhatabı tebliğe muttali olmuş ise muteber sayılır. Muhatabın beyan ettiği tarih, tebliğ tarihi addolunur.',
 TK + 'usulüne aykırı yapılmış olan bir tebliğin muhatap tarafından öğrenilmiş olması hâlinde hangi sonuç doğar?\n**Bu sonuç aşağıdakilerden hangisidir?**',
 ['Tebliğ geçerli sayılır ve muhatabın beyan ettiği tarih tebliğ tarihi olur.'],
 ['Tebliğ yine geçersizdir ve yeniden yapılması zorunludur.', 'Tebliğ, muhatabın öğrendiği tarihi izleyen on beşinci gün geçerli olur.', 'Tebliğ yalnızca tebliğ memuru hakkında disiplin soruşturması açılması şartıyla geçerli olur.', 'Tebliğ, ilanen yapılmış sayılır.'],
 '7201 sayılı Kanun m. 32 uyarınca usulüne aykırı yapılmış tebliğ, muhatabın tebliğden haberdar olması hâlinde geçerli sayılır ve muhatabın beyan ettiği tarih tebliğ tarihi kabul edilir.'))

L.append(Q(K, b, 'kolay', 'madde', '7201 s.K. m. 33', [('7201', '33')],
 'Resmi ve adli tatil günlerinde de tebligat caizdir.',
 TK + 'resmî ve adlî tatil günlerinde tebligat yapılması ile ilgili;\n**aşağıdakilerden hangisi doğrudur?**',
 ['Resmî ve adlî tatil günlerinde de tebligat yapılabilir.'],
 ['Resmî tatil günlerinde tebligat yapılamaz, adlî tatil günlerinde yapılabilir.', 'Adlî tatil günlerinde tebligat yapılamaz, resmî tatil günlerinde yapılabilir.', 'Tatil günlerinde tebligat yalnızca zabıta vasıtasıyla yapılabilir.', 'Tatil günlerinde yapılan tebligat, tatilin bitimini izleyen ilk iş günü yapılmış sayılır.'],
 '7201 sayılı Kanun m. 33 uyarınca resmî ve adlî tatil günlerinde de tebligat yapılabilir.'))

# ---------- 7201:kaza-idari-mali ----------
b = '7201:kaza-idari-mali'
L.append(Q(K, b, 'zor', 'madde', '7201 s.K. m. 35', [('7201', '35')],
 'Kendisine veya adresine kanunun gösterdiği usullere göre tebliğ yapılmış olan kimse, adresini değiştirirse, yenisini hemen tebliği yaptırmış olan kaza merciine bildirmeye mecburdur.',
 TK + 'kendisine veya adresine kanunun gösterdiği usullere göre tebliğ yapılmış olan kimse adresini değiştirirse hangi yükümlülük altındadır?\n**Bu yükümlülük aşağıdakilerden hangisidir?**',
 ['Yeni adresini hemen tebliği yaptırmış olan kazaî merciye bildirmek'],
 ['Yeni adresini bir ay içinde muhtarlığa bildirmek', 'Yeni adresini yalnızca karşı tarafın vekiline bildirmek', 'Yeni adresini yalnızca nüfus müdürlüğüne bildirmek', 'Yeni adresini onbeş gün içinde Posta ve Telgraf Teşkilatına bildirmek'],
 '7201 sayılı Kanun m. 35 uyarınca adresini değiştiren kimse, yeni adresini hemen tebliği yaptırmış olan kazaî merciye bildirmek zorundadır; bundan sonraki tebliğler bildirilen yeni adrese yapılır.'))

L.append(Q(K, b, 'dip', 'madde', '7201 s.K. m. 35', [('7201', '35')],
 'Adresini değiştiren kimse yenisini bildirmediği ve adres kayıt sisteminde yerleşim yeri adresi de tespit edilemediği takdirde, tebliğ olunacak evrakın bir nüshası eski adrese ait binanın kapısına asılır ve asılma tarihi tebliğ tarihi sayılır.',
 TK + 'adresini değiştirdiği hâlde yeni adresini bildirmeyen ve adres kayıt sisteminde de yerleşim yeri adresi tespit edilemeyen kimse hakkında tebligat nasıl yapılır?\n**Bu durumda tebliğ tarihi aşağıdakilerden hangisidir?**',
 ['Tebliğ evrakının bir nüshasının eski adrese ait binanın kapısına asıldığı tarih'],
 ['Tebliğ evrakının merciin ilan panosuna asıldığı tarihi izleyen yedinci gün', 'Eski adresteki komşuya haber verildiği tarihten sonraki otuzuncu gün', 'Evrakın PTT’ye teslim edildiği tarih', 'Tebliğin ilk kez denendiği tarihten itibaren kırk beşinci gün'],
 '7201 sayılı Kanun m. 35 uyarınca yeni adresini bildirmeyen ve adres kayıt sisteminden de yerleşim yeri adresi tespit edilemeyen kimse için tebliğ evrakının bir nüshası eski adrese ait binanın kapısına asılır; asılma tarihi tebliğ tarihi sayılır ve bundan sonra eski adrese çıkarılan tebliğler muhataba yapılmış sayılır.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 36', [('7201', '36')],
 'Celse esnasında veya kalemde, soruşturmaya, davaya ya da takibe ait evrakın, taraflara, ilgili üçüncü kişilere, katılana veya vekillerine tutanağa geçirilmek suretiyle veya imza karşılığında, tebliğ konusu belirtilerek tevdii, tebliğ hükmündedir. Bu durumda ayrıca tebliğ mazbatası düzenlenmesi gerekmez ve masraf da alınmaz.',
 TK + 'celse esnasında veya kalemde, davaya ait evrakın tutanağa geçirilmek suretiyle veya imza karşılığında tebliğ konusu belirtilerek taraflara verilmesi hâlinde;\n**aşağıdakilerden hangisi doğrudur?**',
 ['Bu işlem tebliğ hükmündedir; ayrıca tebliğ mazbatası düzenlenmesi gerekmez ve masraf alınmaz.'],
 ['Bu işlem tebliğ hükmünde değildir; ayrıca PTT yoluyla tebligat yapılması zorunludur.', 'Bu işlem tebliğ hükmündedir; ancak ayrıca tebliğ mazbatası düzenlenmesi zorunludur.', 'Bu işlem tebliğ hükmündedir; ancak PTT ücret tarifesine göre masraf alınır.', 'Bu işlem yalnızca vekile yapılmışsa tebliğ hükmündedir.'],
 '7201 sayılı Kanun m. 36 uyarınca celse esnasında veya kalemde, ilgililere tutanağa geçirilmek suretiyle veya imza karşılığında, tebliğ konusu belirtilerek evrakın verilmesi tebliğ hükmündedir; ayrıca tebliğ mazbatası düzenlenmez ve masraf alınmaz.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 37', [('7201', '37')],
 'Celse esnasında kazai merci tarafından sıfatları tesbit edilen avukat katiplerine ve stajyerlerine mütaakip celse gün ve saatinin bildirilmesi avukata tebliğ hükmündedir.',
 TK + 'celse sırasında kazaî merci tarafından sıfatları tespit edilen avukat katiplerine ve stajyerlerine sonraki celse gün ve saatinin bildirilmesi hâlinde;\n**bu bildirimin hukuki sonucu aşağıdakilerden hangisidir?**',
 ['Avukata tebliğ hükmündedir.'],
 ['Hiçbir hukuki sonuç doğurmaz.', 'Yalnızca avukat katibine tebliğ hükmündedir.', 'Vekâlet verene tebliğ hükmündedir.', 'Karşı tarafa tebliğ hükmündedir.'],
 '7201 sayılı Kanun m. 37 uyarınca celse sırasında kazaî merciin sıfatlarını tespit ettiği avukat katiplerine ve stajyerlerine sonraki celse gün ve saatinin bildirilmesi avukata tebliğ hükmündedir.'))

L.append(Q(K, b, 'zor', 'madde', '7201 s.K. m. 43', [('7201', '43')],
 'Cumhuriyet Başsavcılığına yapılacak tebligat, tebliğ olunacak varaka aslının kendisine gösterilmesiyle olur. Bu tebliğ bir mehile başlangıç olacaksa, Cumhuriyet Müddeiumumisi gösterildiği günü varakanın aslına işaret ve imza eder.',
 TK + 'Cumhuriyet Başsavcılığına yapılacak tebligat nasıl yapılır?\n**Bu tebligatın yapılma şekli aşağıdakilerden hangisidir?**',
 ['Tebliğ olunacak varakanın aslının kendisine gösterilmesiyle'],
 ['Varakanın örneğinin muhtara bırakılmasıyla', 'Varakanın ilanen yayımlanmasıyla', 'Varakanın başsavcılık kaleminin kapısına asılmasıyla', 'Varakanın bir örneğinin posta yoluyla gönderilmesiyle'],
 '7201 sayılı Kanun m. 43 uyarınca Cumhuriyet Başsavcılığına tebligat, tebliğ olunacak varaka aslının kendisine gösterilmesiyle yapılır; tebliğ bir süreye başlangıç olacaksa Cumhuriyet savcısı gösterildiği günü varaka aslına işaret ve imza eder.'))

L.append(Q(K, b, 'kolay', 'madde', '7201 s.K. m. 45', [('7201', '45')],
 'Kazai ve mali tebligatın dışında kalan tebligat, idari tebligattır.',
 TK + 'kazaî ve malî tebligatın dışında kalan tebligat hangi tebligat türüdür?\n**Bu tebligat türü aşağıdakilerden hangisidir?**',
 ['İdarî tebligat'],
 ['Kazaî tebligat', 'Cezaî tebligat', 'Askerî tebligat', 'Mülkî tebligat'],
 '7201 sayılı Kanun m. 45 uyarınca kazaî ve malî tebligatın dışında kalan tebligat idarî tebligattır.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 49', [('7201', '49')],
 'Tapuda kayıtlı taşınmazların veya miras, istimlak, cebri icra veya mahkeme ilamı ile iktisapta bulunan hak sahipleri, adreslerini ve değiştirdikleri takdirde yenisini, bulundukları yerin tapu idaresine bildirmeye mecburdur.',
 TK + 'tapuda kayıtlı taşınmazların hak sahipleri adreslerini değiştirdikleri takdirde yeni adreslerini hangi idareye bildirmek zorundadır?\n**Bu idare aşağıdakilerden hangisidir?**',
 ['Bulundukları yerin tapu idaresi'],
 ['Bulundukları yerin vergi dairesi', 'Bulundukları yerin nüfus müdürlüğü', 'Bulundukları yerin belediyesi', 'Bulundukları yerin icra müdürlüğü'],
 '7201 sayılı Kanun m. 49 uyarınca tapuda kayıtlı taşınmazların hak sahipleri, adreslerini ve değiştirdikleri takdirde yenisini bulundukları yerin tapu idaresine bildirmek zorundadır; adres bildirmeyen hak sahiplerinin adres kayıt sistemindeki adresleri tebligat adresi kabul edilir.'))

# ---------- 7201:cezai ----------
b = '7201:cezai'
L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 53', [('7201', '53')],
 'Bu Kanun mucibince tebligat yapılması gereken hallerde bir kimse kendisine veya başkasına ait isim veya adresi yanlış olarak bildirir ise fail hakkında altı aydan iki yıla kadar hapis cezasına hükmolunur.',
 TK + 'tebligat yapılması gereken hâllerde kendisine veya başkasına ait isim veya adresi yanlış olarak bildiren kimse hakkında hangi ceza öngörülmüştür?\n**Bu cezanın alt ve üst sınırı aşağıdakilerden hangisidir?**',
 ['Altı aydan iki yıla kadar hapis'],
 ['Üç aydan bir yıla kadar hapis', 'Bir yıldan beş yıla kadar hapis', 'İki aydan altı aya kadar hapis', 'Bir yıla kadar hapis'],
 '7201 sayılı Kanun m. 53 uyarınca tebligat yapılması gereken hâllerde kendisine veya başkasına ait isim veya adresi yanlış bildiren kişi hakkında altı aydan iki yıla kadar hapis cezasına hükmolunur.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 54', [('7201', '54')],
 'Muhatap namına kendilerine tebligat yapılan kimseler tebliğ evrakını muhataplarına en kısa zamanda vermedikleri ve bundan gecikme veya zarar vukua geldiği takdirde bir yıla kadar hapis cezasıyla cezalandırılır.',
 TK + 'muhatap namına kendilerine tebligat yapılan kimselerin tebliğ evrakını muhataplarına en kısa zamanda vermemeleri ve bundan gecikme veya zarar doğması hâlinde verilecek ceza aşağıdakilerden hangisidir?\n**Bu ceza aşağıdakilerden hangisidir?**',
 ['Bir yıla kadar hapis'],
 ['Altı aydan iki yıla kadar hapis', 'Üç aydan bir yıla kadar hapis ve adlî para cezası', 'Bir yıldan beş yıla kadar hapis', 'Yalnızca adlî para cezası'],
 '7201 sayılı Kanun m. 54 uyarınca muhatap namına tebligat yapılan kimseler evrakı muhataba en kısa zamanda vermez ve gecikme veya zarar doğarsa bir yıla kadar hapis cezasıyla cezalandırılır. Kendisine yapılması gereken tebligatı almayan muhatap ile tebligatı kabule mecbur olup kabul etmeyenler hakkında da aynı cezalar uygulanır.'))

L.append(Q(K, b, 'zor', 'madde', '7201 s.K. m. 55', [('7201', '55')],
 'Muhatap olmadığı veya muhatap namına tebellüğ etmeye yetkisi bulunmadığı halde tebliğ memuruna hüviyet ve sıfatı hakkında yalan beyanda bulunarak tebliğ evrakını alan kimse / her bir bentte tanımlanan fiil dolayısıyla bir yıla kadar hapis cezasıyla cezalandırılır. / (c) bendindeki fiil için bir yıldan beş yıla kadar hapis cezası hükmolunur.',
 TK + 'muhatap olmadığı veya muhatap adına tebellüğ yetkisi bulunmadığı hâlde tebliğ memuruna kimliği ve sıfatı hakkında yalan beyanda bulunarak tebliğ evrakını alan kimse hakkında, bir gecikme veya zarar meydana gelmesi hâlinde verilecek ceza aşağıdakilerden hangisidir?\n**Bu ceza aşağıdakilerden hangisidir?**',
 ['Bir yıldan beş yıla kadar hapis'],
 ['Üç aydan bir yıla kadar hapis', 'Altı aydan iki yıla kadar hapis', 'Bir yıla kadar hapis', 'İki yıldan on yıla kadar hapis'],
 '7201 sayılı Kanun m. 55 uyarınca (c) bendindeki fiilin (muhatap olmadığı hâlde yalan beyanla tebliğ evrakını alma) cezası bir yıla kadar hapistir; gecikme veya zarar doğarsa ceza bir yıldan beş yıla kadar hapistir. (a) ve (b) bentlerindeki fiillerde ise zarar hâlinde üç aydan bir yıla kadar hapis uygulanır.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 56', [('7201', '56')],
 'Bu Kanun hükümlerine göre tebliğ evrakının veya ihbarnamenin talikine karşı koyanlar ile talik edilen bu kabil evrakı bulunduğu yerden koparan, imha eden veya okunamaz hale getirenler hakkında, üç aydan bir yıla kadar hapis ve yirmibeş günden yüzelli güne kadar adli para cezasına hükmolunur.',
 TK + 'tebliğ evrakının veya ihbarnamenin talikine karşı koyan ya da talik edilen evrakı koparan, imha eden veya okunamaz hâle getiren kimse hakkında verilecek ceza aşağıdakilerden hangisidir?\n**Bu ceza aşağıdakilerden hangisidir?**',
 ['Üç aydan bir yıla kadar hapis ve yirmi beş günden yüz elli güne kadar adlî para cezası'],
 ['Altı aydan iki yıla kadar hapis', 'Bir yıla kadar hapis', 'Bir yıldan beş yıla kadar hapis ve yüz günden üç yüz güne kadar adlî para cezası', 'Yalnızca yirmi beş günden yüz elli güne kadar adlî para cezası'],
 '7201 sayılı Kanun m. 56 uyarınca tebliğ evrakının veya ihbarnamenin talikine karşı koyanlar ile talik edilen evrakı bulunduğu yerden koparan, imha eden veya okunamaz hâle getirenler hakkında üç aydan bir yıla kadar hapis ve yirmi beş günden yüz elli güne kadar adlî para cezasına hükmolunur.'))

L.append(Q(K, b, 'orta', 'madde', '7201 s.K. m. 52', [('7201', '52')],
 'Bu Kanunun tatbikinde vazifeli bulunan memur ve hizmetliler ile mahalle, köy muhtar ve ihtiyar heyeti ve meclisi azaları işledikleri suçlar ile kendilerine karşı işlenen suçlardan dolayı, Türk Ceza Kanununun kamu görevlisine ilişkin hükümlerine göre cezalandırılır.',
 TK + 'Kanunun uygulanmasında görevli memur ve hizmetliler ile mahalle ve köy muhtarları ve ihtiyar heyeti ve meclisi üyelerinin işledikleri suçlar ile kendilerine karşı işlenen suçlar hangi hükümlere göre cezalandırılır?\n**Bu hükümler aşağıdakilerden hangisidir?**',
 ['Türk Ceza Kanununun kamu görevlisine ilişkin hükümleri'],
 ['657 sayılı Devlet Memurları Kanununun disiplin hükümleri', 'Yalnızca Tebligat Kanununun kendi cezai hükümleri', 'Kabahatler Kanununun idari yaptırım hükümleri', 'Memurlar ve Diğer Kamu Görevlilerinin Yargılanması Hakkında Kanunun hükümleri'],
 '7201 sayılı Kanun m. 52 uyarınca Kanunun uygulanmasında görevli memur ve hizmetliler ile muhtar ve ihtiyar heyeti üyeleri, işledikleri suçlar ve kendilerine karşı işlenen suçlar bakımından Türk Ceza Kanununun kamu görevlisine ilişkin hükümlerine göre cezalandırılır.'))

if __name__ == '__main__':
    print(len(L), 'soru');
    for h in HATALAR: print('HATA', h)
    print('toplam', kaydet(L))
