# -*- coding: utf-8 -*-
from gece_g_lib import Q, K

B1 = '2577:birinci-bolum'
B2 = '2577:ikinci-ucuncu-bolum'
BM = '5018:mali'
BH = '4734:kamu-ihale'
IY = '2577 sayılı İdari Yargılama Usulü Kanunu’na göre, '
MY = '5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanunu’na göre, '
KI = '4734 sayılı Kamu İhale Kanunu’na göre, '


def iyuk():
    L = []
    a = L.append

    a(Q(B1, '2577', 'orta', 'madde', [('i', 23)], [
        ('i', 23, 'Her dava dosyası için görüşmelere katılan başkan ve üyelerin, Danıştayda düşünce veren savcının, tetkik hakiminin ve tarafların ad ve soyadlarını, incelenen dosya numarasını, kısaca dava konusunu ve verilen kararın neticesini, çoğunlukta ve azınlıkta bulunanları gösteren bir tutanak düzenlenir.')],
        IY + 'her dava dosyası için görüşmelere katılanlarca düzenlenen tutanakta gösterilecek hususlar arasında ' + K('aşağıdakilerden hangisi __sayılmamıştır?__'),
        ['Kararın gerekçesinin ayrıntılı metni', 'Tarafların vekillerine ödenecek ücretin tutarı', 'Yargılama giderlerinin ayrıntılı hesabı'],
        ['Danıştayda düşünce veren savcının ad ve soyadı', 'Tetkik hakiminin ad ve soyadı', 'İncelenen dosya numarası', 'Verilen kararın neticesi', 'Çoğunlukta ve azınlıkta bulunanlar', 'Tarafların ad ve soyadları'],
        '2577 sayılı Kanun m. 23’e göre tutanakta görüşmelere katılanların, Danıştayda düşünce veren savcının, tetkik hakiminin ve tarafların ad ve soyadları, incelenen dosya numarası, kısaca dava konusu ve verilen kararın neticesi ile çoğunlukta ve azınlıkta bulunanlar gösterilir. Gerekçe metni, vekâlet ücreti ve yargılama gideri hesabı bu sayımda yoktur.', 'iyuk-tutanak'))

    a(Q(B1, '2577', 'orta', 'madde', [('i', 25)], [
        ('i', 25, 'mahkeme mührü ve başkan yahut hakim, Danıştayda daire veya kurul başkanı veya görevlendireceği bir üye imzasıyla tasdikli birer örneği de taraflara tebliğ edilir.')],
        IY + 'mahkeme kararlarının imzalı asıllarından biri karar dosyasına, diğeri dava dosyasına konulduktan sonra taraflara ' + K('hangi nitelikte örnek tebliğ edilir?'),
        ['Mahkeme mührü ve başkan yahut hâkim, Danıştayda daire veya kurul başkanı veya görevlendireceği bir üye imzasıyla tasdikli birer örnek'],
        ['Karar dosyasındaki imzalı asıl nüshanın kendisi', 'Yalnızca yazı işleri müdürü imzasıyla tasdikli örnek', 'Noter tarafından onaylanmış örnek', 'Yalnızca mahkeme mührünü taşıyan, imzasız örnek', 'Yalnızca davalı idarenin üst yöneticisince onaylanmış örnek'],
        '2577 sayılı Kanun m. 25’e göre kararın imzalı asıllarından biri karar dosyasına, diğeri dava dosyasına konur; mahkeme mührü ve başkan yahut hâkim, Danıştayda daire veya kurul başkanı veya görevlendireceği bir üye imzasıyla tasdikli birer örneği de taraflara tebliğ edilir.', 'iyuk-karar-saklama'))

    a(Q(B1, '2577', 'zor', 'capraz-madde', [('i', 26)], [
        ('i', 26, '2 Yalnız öleni ilgilendiren davalara ait dilekçeler iptal edilir.'),
        ('i', 26, 'Dosyaların işlemden kaldırılmasına ve davanın açılmamış sayılmasına dair kararlar diğer tarafa tebliğ edilir.'),
        ('i', 26, 'Dosyanın işlemden kaldırıldığı tarihten başlayarak bir yıl içinde yeni adres bildirilmek suretiyle yeniden işleme konulması istenmediği takdirde, davanın açılmamış sayılmasına karar verilir.')],
        IY + 'tarafların kişilik veya niteliğinde değişiklik ve dosyaların işlemden kaldırılması ile ilgili;\n'
        'I. Yalnız öleni ilgilendiren davalara ait dilekçeler iptal edilir.\n'
        'II. Dosyaların işlemden kaldırılmasına ve davanın açılmamış sayılmasına dair kararlar diğer tarafa tebliğ edilir.\n'
        'III. Davacının gösterdiği adrese tebligat yapılamaması nedeniyle işlemden kaldırılan dosyanın yeniden işleme konulması, dosyanın işlemden kaldırıldığı tarihten başlayarak iki yıl içinde istenmezse davanın açılmamış sayılmasına karar verilir.\n'
        + K('numaralanmış yargılar doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?'),
        ['D D Y'], ['D D D', 'D Y D', 'Y D D', 'Y Y D', 'Y D Y'],
        '2577 sayılı Kanun m. 26’ya göre yalnız öleni ilgilendiren davalara ait dilekçeler iptal edilir (I doğru); dosyaların işlemden kaldırılmasına ve davanın açılmamış sayılmasına dair kararlar diğer tarafa tebliğ edilir (II doğru). Yeniden işleme konulması isteminin süresi iki yıl değil, dosyanın işlemden kaldırıldığı tarihten başlayarak bir yıldır (III yanlış).', 'iyuk-kisilik'))

    a(Q(B1, '2577', 'orta', 'madde', [('i', 30)], [
        ('i', 30, '3. Yanlışlıkların düzeltilmesine karar verilirse, düzeltme ilamın altına yazılır.')],
        IY + 'hüküm fıkrasındaki hesap yanlışlıklarının düzeltilmesine karar verilirse ' + K('düzeltme nereye yazılır?'),
        ['İlamın altına'],
        ['İlamın başına', 'İlamın yeniden yazılmasıyla eski ilamın yerine', 'Karar dosyasının kapağına şerh olarak', 'Ayrı bir ek karar olarak ve taraflara tebliğ edilmeksizin', 'Dava dosyasındaki tutanağa'],
        '2577 sayılı Kanun m. 30’a göre yanlışlıkların düzeltilmesine karar verilirse düzeltme ilamın altına yazılır.', 'iyuk-yanlislik'))

    a(Q(B2, '2577', 'orta', 'madde', [('i', 32)], [
        ('i', 32, '2. Bu Kanunun uygulanmasında yetki kamu düzenindendir.')],
        IY + K('bu Kanunun uygulanmasında yetki ile ilgili aşağıdakilerden hangisi doğrudur?'),
        ['Yetki kamu düzenindendir.'],
        ['Yetki, taraf iradesine bağlıdır.', 'Yetki, yalnızca davalı idarenin itirazı hâlinde dikkate alınır.', 'Yetki, taraflarca yapılacak sözleşmeyle değiştirilebilir.', 'Yetki, yalnızca vergi uyuşmazlıklarında kamu düzenindendir.', 'Yetki, davacının dilekçesinde belirtmesi hâlinde taraflarca kaldırılabilir.'],
        '2577 sayılı Kanun m. 32/2’ye göre bu Kanunun uygulanmasında yetki kamu düzenindendir.', 'iyuk-yetki-kamu-duzeni'))

    a(Q(B2, '2577', 'zor', 'vaka-yorum', [('i', 37)], [
        ('i', 37, 'c) Amme Alacaklarının Tahsil Usulu Kanunun uygulanmasında, ödeme emrini düzenleyen,'),
        ('i', 37, 'Dairenin bulunduğu yerdeki vergi mahkemesidir.')],
        'Bir mükellef, Amme Alacaklarının Tahsil Usulü Hakkında Kanun’un uygulanması sırasında kendisine tebliğ edilen ödeme emrine karşı dava açacaktır.\nBuna göre, ' + IY.lower().replace('2577 sayılı i̇dari yargılama usulü kanunu’na göre, ', '') + K('yetkili mahkeme aşağıdakilerden hangisidir?'),
        ['Ödeme emrini düzenleyen dairenin bulunduğu yerdeki vergi mahkemesi'],
        ['Vergiyi tarh ve tahakkuk ettiren dairenin bulunduğu yerdeki vergi mahkemesi', 'Mükellefin ikametgâhının bulunduğu yerdeki vergi mahkemesi', 'Ödeme emrinin tebliğ edildiği yerdeki idare mahkemesi', 'Bölge idare mahkemesinin bulunduğu yerdeki vergi mahkemesi', 'Danıştayın ilgili dava dairesi'],
        '2577 sayılı Kanun m. 37/c’ye göre Amme Alacaklarının Tahsil Usulü Kanunu’nun uygulanmasında ödeme emrini düzenleyen dairenin bulunduğu yerdeki vergi mahkemesi yetkilidir.', 'iyuk-vergi-yetki'))

    a(Q(B2, '2577', 'orta', 'madde', [('i', 39)], [
        ('i', 39, 'c) (Değişik: 10/6/1994-4001/19 md.) Danıştayca verilen karar bağlantı bulunmadığı yolunda ise, dosyalar İlgili mahkemelere geri gönderilir.')],
        IY + 'Danıştayca bağlantılı dava dosyaları incelenmiş ve verilen karar bağlantı bulunmadığı yolunda ise ' + K('aşağıdakilerden hangisi uygulanır?'),
        ['Dosyalar ilgili mahkemelere geri gönderilir.'],
        ['Davaların tümü Danıştayda görülür.', 'Dosyalar bölge idare mahkemesine gönderilir.', 'Davalar bağlantısızlık nedeniyle reddedilir.', 'Dosyalar ilk dava açılan mahkemede birleştirilir.', 'Davacılara yeni dava açmaları için süre verilir.'],
        '2577 sayılı Kanun m. 39/2-c’ye göre Danıştayca verilen karar bağlantı bulunmadığı yolunda ise dosyalar ilgili mahkemelere geri gönderilir.', 'iyuk-baglanti-yok'))

    a(Q(B2, '2577', 'zor', 'vaka-yorum', [('i', 39)], [
        ('i', 39, 'a) (Değişik: 5/4/1990-3622/14 md.) Davalardan biri Danıştayda açılmış ve çözümlenmesi Danıştayın görevine dahil bir uyuşmazlıkla ilgili ise, davaların tümü Danıştayda görülür ve durum ilgili mahkemelere ve taraflara bildirilir.')],
        'Danıştay, bağlantılı davalar bakımından bağlantının bulunduğuna karar vermiştir. Davalardan biri Danıştayda açılmış olup çözümlenmesi Danıştayın görevine dâhil bir uyuşmazlıkla ilgilidir.\nBuna göre, ' + K('aşağıdakilerden hangisi uygulanır?'),
        ['Davaların tümü Danıştayda görülür ve durum ilgili mahkemelere ve taraflara bildirilir.'],
        ['Davalar kendi mahkemelerinde ayrı ayrı görülmeye devam eder.', 'Davaların tümü bölge idare mahkemesinde görülür.', 'Davaların tümü ilk dava açılan idare mahkemesinde görülür.', 'Dosyalar ilgili mahkemelere geri gönderilir.', 'Danıştay, yetkili mahkemeyi kararında belirterek dosyaları o mahkemeye gönderir.'],
        '2577 sayılı Kanun m. 39/2-a’ya göre davalardan biri Danıştayda açılmış ve çözümlenmesi Danıştayın görevine dâhil bir uyuşmazlıkla ilgili ise davaların tümü Danıştayda görülür ve durum ilgili mahkemelere ve taraflara bildirilir.', 'iyuk-baglanti-danistay'))

    a(Q(B2, '2577', 'orta', 'madde', [('i', 40)], [
        ('i', 40, 'Bölge idare mahkemesince verilen karar, bağlantının bulunduğu yolunda ise, yetkili mahkeme kararda belirtilmek suretiyle dosyalar yetkili mahkemeye gönderilir. Durum ayrıca diğer mahkemeye de duyurulur.')],
        IY + 'bağlantılı dava dosyalarını inceleyen bölge idare mahkemesince verilen karar bağlantının bulunduğu yolunda ise ' + K('aşağıdakilerden hangisi uygulanır?'),
        ['Yetkili mahkeme kararda belirtilmek suretiyle dosyalar yetkili mahkemeye gönderilir ve durum ayrıca diğer mahkemeye de duyurulur.'],
        ['Dosyalar ilgili mahkemelere geri gönderilir.', 'Dosyalar Danıştaya gönderilir.', 'Davalar bölge idare mahkemesinde birleştirilerek orada görülür.', 'Yetkili mahkemeyi taraflar seçer.', 'Dosyalar ilk dava açılan mahkemeye gönderilir ve durum diğer mahkemeye duyurulmaz.'],
        '2577 sayılı Kanun m. 40/1’e göre bölge idare mahkemesince verilen karar bağlantının bulunduğu yolunda ise yetkili mahkeme kararda belirtilmek suretiyle dosyalar yetkili mahkemeye gönderilir; durum ayrıca diğer mahkemeye de duyurulur. Bağlantı olmadığı yolunda ise dosyalar ilgili mahkemelere geri gönderilir.', 'iyuk-baglanti-bim'))

    a(Q(B2, '2577', 'orta', 'vaka-yorum', [('i', 41)], [
        ('i', 41, 'Taraflar, tebliğ tarihini izleyen onbeş gün içerisinde, aynı yargı çevresindeki mahkemeler için o yer bölge idare mahkemesine, 38 nci maddenin 2 ve 3 ncü fıkrasındaki durumlarla ilgili davalar için Danıştaya başvuruda bulunabilirler.')],
        'Aynı bölge idare mahkemesinin yargı çevresindeki mahkemelerde bulunan davalar bakımından ileri sürülen bağlantı iddiası mahkemece kabul edilmemiş ve bu hususta verilen ara karar taraflara tebliğ edilmiştir.\nBuna göre, ' + K('taraflar hangi süre içinde hangi mercie başvuruda bulunabilir?'),
        ['Tebliğ tarihini izleyen onbeş gün içinde o yer bölge idare mahkemesine'],
        ['Tebliğ tarihini izleyen yedi gün içinde o yer bölge idare mahkemesine', 'Tebliğ tarihini izleyen onbeş gün içinde Danıştaya', 'Tebliğ tarihini izleyen otuz gün içinde Danıştaya', 'Tebliğ tarihini izleyen altmış gün içinde o yer bölge idare mahkemesine', 'Tebliğ tarihini izleyen onbeş gün içinde ilgili idare mahkemesine'],
        '2577 sayılı Kanun m. 41’e göre bağlantı iddiaları mahkemelerce kabul edilmediğinde bu hususta verilen ara karar taraflara tebliğ edilir; taraflar tebliğ tarihini izleyen onbeş gün içerisinde, aynı yargı çevresindeki mahkemeler için o yer bölge idare mahkemesine başvuruda bulunabilir.', 'iyuk-baglanti-ret'))

    a(Q(B2, '2577', 'zor', 'madde', [('i', 43)], [
        ('i', 43, 'b) Görevsizlik veya yetkisizlik sebebiyle dosyanın gönderildiği mahkeme kendisini görevsiz veya yetkisiz gördüğü takdirde, söz konusu mahkeme ile ilk görevsizlik veya yetkisizlik kararını veren mahkeme aynı bölge idare mahkemesinin yargı çevresinde ise, uyuşmazlık bölge idare mahkemesince, aksi halde Danıştayca çözümlenir.')],
        IY + 'görevsizlik veya yetkisizlik sebebiyle dosyanın gönderildiği mahkeme kendisini görevsiz veya yetkisiz gördüğünde, bu mahkeme ile ilk kararı veren mahkeme aynı bölge idare mahkemesinin yargı çevresinde ise uyuşmazlık - - - - , aksi hâlde - - - - çözümlenir.\n' + K('Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?'),
        ['bölge idare mahkemesince - Danıştayca'],
        ['Danıştayca - bölge idare mahkemesince', 'bölge idare mahkemesince - Uyuşmazlık Mahkemesince', 'Danıştayca - Uyuşmazlık Mahkemesince', 'Uyuşmazlık Mahkemesince - Danıştayca', 'Hâkimler ve Savcılar Kurulunca - Danıştayca'],
        '2577 sayılı Kanun m. 43/1-b’ye göre görevsizlik veya yetkisizlik sebebiyle dosyanın gönderildiği mahkeme kendisini görevsiz veya yetkisiz gördüğü takdirde, iki mahkeme aynı bölge idare mahkemesinin yargı çevresinde ise uyuşmazlık bölge idare mahkemesince, aksi hâlde Danıştayca çözümlenir.', 'iyuk-gorev-uyusmazlik'))

    a(Q(B2, '2577', 'orta', 'capraz-madde', [('i', 43)], [
        ('i', 43, '3. Danıştay ve bölge idare mahkemesince görev ve yetki uyuşmazlıkları ile ilgili olarak verilen kararlar kesindir.'),
        ('i', 43, '4. Bu madde hükümleri gereğince verilen kararlar ile görevli ve yetkili kılınan mahkemeye yeniden dava açılması halinde harç alınmaz.')],
        IY + 'görev ve yetki uyuşmazlıkları ile ilgili;\n'
        'I. Danıştay ve bölge idare mahkemesince görev ve yetki uyuşmazlıkları ile ilgili olarak verilen kararlar kesindir.\n'
        'II. Görevli ve yetkili kılınan mahkemeye yeniden dava açılması hâlinde harç yeniden alınır.\n'
        'III. Danıştay ve bölge idare mahkemesince verilen bu kararlar yalnızca ilgili mahkemelere bildirilir, taraflara tebliğ olunmaz.\n'
        + K('numaralanmış ifadelerden hangileri doğrudur?'),
        ['Yalnız I'], ['Yalnız II', 'Yalnız III', 'I ve II', 'I ve III', 'II ve III', 'I, II ve III'],
        '2577 sayılı Kanun m. 43’e göre Danıştay ve bölge idare mahkemesince görev ve yetki uyuşmazlıklarına ilişkin verilen kararlar kesindir (I doğru). Görevli ve yetkili kılınan mahkemeye yeniden dava açılması hâlinde harç alınmaz (II yanlış). Bu kararlar ilgili mahkemelere bildirilir ve bu husus taraflara tebliğ olunur (III yanlış).', 'iyuk-gorev-kesin'))

    a(Q(B2, '2577', 'zor', 'capraz-madde', [('i', 52)], [
        ('i', 52, '2. İptal davalarında teminat istenmeyebilir.'),
        ('i', 52, '3. İdareden ve adli yardımdan yararlananlardan teminat alınmaz.'),
        ('i', 52, '4. (Ek: 20/7/2017-7035/8 md.) Temyiz ve istinaf incelemesi sırasında yürütmenin durdurulması istemleri hakkında verilen kararlar kesindir.'),
        ('i', 52, '5. Kararın bozulması, kararın yürütülmesini kendiliğinden durdurur.')],
        IY + 'kararların yürütülmesi ve teminat ile ilgili;\n'
        'I. İptal davalarında teminat istenmeyebilir.\n'
        'II. İdareden ve adli yardımdan yararlananlardan teminat alınır.\n'
        'III. Temyiz ve istinaf incelemesi sırasında yürütmenin durdurulması istemleri hakkında verilen kararlar kesindir.\n'
        'IV. Kararın bozulması, kararın yürütülmesini kendiliğinden durdurur.\n'
        + K('numaralanmış ifadelerden hangileri doğrudur?'),
        ['I, III ve IV'], ['I ve II', 'II ve IV', 'I, II ve III', 'II, III ve IV', 'Yalnız III', 'I, II, III ve IV'],
        '2577 sayılı Kanun m. 52’ye göre iptal davalarında teminat istenmeyebilir (I doğru); idareden ve adli yardımdan yararlananlardan teminat alınmaz (II yanlış); temyiz ve istinaf incelemesi sırasında yürütmenin durdurulması istemleri hakkında verilen kararlar kesindir (III doğru); kararın bozulması kararın yürütülmesini kendiliğinden durdurur (IV doğru).', 'iyuk-yd-teminat'))

    return L


def mali():
    L = []
    a = L.append

    a(Q(BM, '5018', 'orta', 'madde', [('m', 30, '1')], [
        ('m', 30, 'gerekli önlemleri almaya, standartları belirlemeye, sınırlamalar koymaya, kamu istihdam politikasının belirlenmesine ve uygulanmasına yön vermeye, bütçe harcama ve gerçekleşmelerini izlemeye, ödeneklerin dağıtım ve kullanımını belirli esaslara bağlamaya')],
        MY + 'Cumhurbaşkanı, merkezî yönetim bütçe kanununun uygulamasına ilişkin olarak aşağıdakilerden hangisini yapmaya yetkili olanlar arasında ' + K('__sayılmamıştır?__'),
        ['Merkezî yönetim bütçe kanunu teklifini Türkiye Büyük Millet Meclisi adına onaylamak', 'Kamu idarelerinin iç denetçilerini atamak', 'Sayıştay denetim raporlarını karara bağlamak'],
        ['Standartları belirlemek', 'Sınırlamalar koymak', 'Kamu istihdam politikasının belirlenmesine ve uygulanmasına yön vermek', 'Bütçe harcama ve gerçekleşmelerini izlemek', 'Ödeneklerin dağıtım ve kullanımını belirli esaslara bağlamak'],
        '5018 sayılı Kanun m. 30/1’e göre Cumhurbaşkanı gerekli önlemleri almaya, standartları belirlemeye, sınırlamalar koymaya, kamu istihdam politikasının belirlenmesine ve uygulanmasına yön vermeye, bütçe harcama ve gerçekleşmelerini izlemeye ve ödeneklerin dağıtım ve kullanımını belirli esaslara bağlamaya yetkilidir.', 'mali-cb-yetki'))

    a(Q(BM, '5018', 'orta', 'madde', [('m', 30, '3')], [
        ('m', 30, 'Genel yönetim kapsamındaki idareler bütçelerinin ilk altı aylık uygulama sonuçları, ikinci altı aya ilişkin beklentiler ve hedefler ile faaliyetlerini; Cumhurbaşkanlığı ise merkezî yönetim bütçe kanununun ilk altı aylık uygulama sonuçları, finansman durumu, ikinci altı aya ilişkin beklentiler ve hedefler ile faaliyetleri kapsayan malî durumu temmuz ayı içinde kamuoyuna açıklar.')],
        MY + 'genel yönetim kapsamındaki idareler bütçelerinin ilk altı aylık uygulama sonuçları, ikinci altı aya ilişkin beklentiler ve hedefler ile faaliyetlerini - - - - ayı içinde kamuoyuna açıklar.\n' + K('Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?'),
        ['temmuz'],
        ['ocak', 'nisan', 'haziran', 'eylül', 'ekim'],
        '5018 sayılı Kanun m. 30/3’e göre genel yönetim kapsamındaki idareler bütçelerinin ilk altı aylık uygulama sonuçlarını, Cumhurbaşkanlığı ise merkezî yönetim bütçe kanununun ilk altı aylık uygulama sonuçları ile finansman durumunu temmuz ayı içinde kamuoyuna açıklar.', 'mali-temmuz'))

    a(Q(BM, '5018', 'orta', 'madde', [('m', 36)], [
        ('m', 36, 'Gelir politikaları ve uygulamaları konusunda ilkeler, amaçlar, stratejiler ve taahhütler her malî yıl başında kamuoyuna duyurulur.'),
        ('m', 36, 'Mükellef ve sorumluların vergiye uyumu teşvik edilir.'),
        ('m', 36, 'Hakların korunması ve yükümlülükler konusunda mükelleflerin bilgilendirilmesi için ilgili idareler tarafından gerekli önlemler alınır.')],
        MY + 'gelirlerin toplanmasında uyulacak ilkeler arasında ' + K('aşağıdakilerden hangisi yer alır?'),
        ['Gelir politikaları ve uygulamaları konusunda ilkelerin, amaçların, stratejilerin ve taahhütlerin her malî yıl başında kamuoyuna duyurulması', 'Mükellef ve sorumluların vergiye uyumunun teşvik edilmesi', 'Hakların korunması ve yükümlülükler konusunda mükelleflerin bilgilendirilmesi için ilgili idarelerce gerekli önlemlerin alınması'],
        ['Gelir politikalarının her malî yıl sonunda Türkiye Büyük Millet Meclisine sunulması', 'Mükelleflere vergi borçlarının taksitlendirilmesi imkânının zorunlu olarak tanınması', 'Vergi cezalarının mükellef beyanına göre belirlenmesi', 'Gelirlerin toplanmasında yalnızca nakdî tahsilatın esas alınması', 'Gelir politikalarının yalnızca Sayıştaya bildirilmesi'],
        '5018 sayılı Kanun m. 36’ya göre gelirlerin toplanmasında; gelir politikalarının her malî yıl başında kamuoyuna duyurulması, mükellef ve sorumlulara gerekli hizmetlerin sağlanması, vergiye uyumun teşvik edilmesi ve mükelleflerin bilgilendirilmesi için gerekli önlemlerin alınması ilkelerine uyulur.', 'mali-gelir-ilke'))

    a(Q(BM, '5018', 'kolay', 'madde', [('m', 37)], [
        ('m', 37, 'Vergi, resim, harç ve benzeri malî yükümlülükler kanunla konulur, değiştirilir veya kaldırılır.')],
        MY + 'vergi, resim, harç ve benzeri malî yükümlülükler ' + K('hangi düzenleme ile konulur, değiştirilir veya kaldırılır?'),
        ['Kanunla'],
        ['Cumhurbaşkanlığı kararnamesiyle', 'Yönetmelikle', 'Hazine ve Maliye Bakanlığı tebliğiyle', 'Düzenleyici ve denetleyici kurum kararıyla', 'Cumhurbaşkanı kararıyla'],
        '5018 sayılı Kanun m. 37/1’e göre vergi, resim, harç ve benzeri malî yükümlülükler kanunla konulur, değiştirilir veya kaldırılır.', 'mali-kanunilik'))

    a(Q(BM, '5018', 'orta', 'madde', [('m', 37)], [
        ('m', 37, 'Genel bütçe gelirlerinin tarh, tahakkuk ve tahsili Hazine ve Maliye Bakanlığı veya tarh ve tahakkuka ilgili mevzuatına göre yetkili idareler tarafından yapılır.')],
        MY + 'genel bütçe gelirlerinin tarh, tahakkuk ve tahsili ' + K('kimler tarafından yapılır?'),
        ['Hazine ve Maliye Bakanlığı veya tarh ve tahakkuka ilgili mevzuatına göre yetkili idareler'],
        ['Yalnızca Hazine ve Maliye Bakanlığı', 'Yalnızca ilgili kamu idaresinin üst yöneticisi', 'Sayıştay', 'Yalnızca mahallî idareler', 'Yalnızca Cumhurbaşkanlığı Strateji ve Bütçe Başkanlığı'],
        '5018 sayılı Kanun m. 37/2’ye göre genel bütçe gelirlerinin tarh, tahakkuk ve tahsili Hazine ve Maliye Bakanlığı veya tarh ve tahakkuka ilgili mevzuatına göre yetkili idareler tarafından yapılır.', 'mali-genel-butce-gelir'))

    a(Q(BM, '5018', 'orta', 'madde', [('m', 37)], [
        ('m', 37, 'Tahsili zamanaşımına uğrayan gelirlerin silinmesine ilişkin usul ve esaslar, ilgili kanunlardaki hükümler saklı kalmak üzere, Hazine ve Maliye Bakanlığınca belirlenir.')],
        MY + 'tahsili zamanaşımına uğrayan gelirlerin silinmesine ilişkin usul ve esaslar, ilgili kanunlardaki hükümler saklı kalmak üzere ' + K('kim tarafından belirlenir?'),
        ['Hazine ve Maliye Bakanlığı'],
        ['Sayıştay', 'Cumhurbaşkanlığı Strateji ve Bütçe Başkanlığı', 'Gelirin ait olduğu kamu idaresinin üst yöneticisi', 'Türkiye Büyük Millet Meclisi', 'İç Denetim Koordinasyon Kurulu'],
        '5018 sayılı Kanun m. 37/4’e göre tahsili zamanaşımına uğrayan gelirlerin silinmesine ilişkin usul ve esaslar, ilgili kanunlardaki hükümler saklı kalmak üzere, Hazine ve Maliye Bakanlığınca belirlenir.', 'mali-zamanasimi-silme'))

    a(Q(BM, '5018', 'orta', 'madde', [('m', 38)], [
        ('m', 38, 'Kamu gelirlerinin tarh, tahakkuk, tahsiliyle yetkili ve görevli olanlar, ilgili kanunlarda öngörülen tarh, tahakkuk ve tahsil işlemlerinin zamanında ve eksiksiz olarak yapılmasından sorumludur.')],
        MY + 'kamu gelirlerinin tarh, tahakkuk ve tahsiliyle yetkili ve görevli olanlar ' + K('aşağıdakilerden hangisinden sorumludur?'),
        ['İlgili kanunlarda öngörülen tarh, tahakkuk ve tahsil işlemlerinin zamanında ve eksiksiz olarak yapılmasından'],
        ['Yalnızca tahsil işleminin eksiksiz yapılmasından', 'Yalnızca tarh işleminin zamanında yapılmasından', 'Gelirlerin yalnızca bütçeye kaydedilmesinden', 'Mükelleflerin borçlarının kendi kişisel mal varlığıyla ödenmesinden', 'Tahsil edilemeyen alacakların tamamının zamanaşımına uğramasından'],
        '5018 sayılı Kanun m. 38’e göre kamu gelirlerinin tarh, tahakkuk ve tahsiliyle yetkili ve görevli olanlar, ilgili kanunlarda öngörülen tarh, tahakkuk ve tahsil işlemlerinin zamanında ve eksiksiz olarak yapılmasından sorumludur.', 'mali-gelir-sorumlu'))

    a(Q(BM, '5018', 'zor', 'madde', [('m', 39, '1')], [
        ('m', 39, 'Malî yıl içinde kullanılabilecek özel ödenek miktarı, tahsil edilen özel gelir tutarını geçemez. Tahsil edilen özel gelirlerin ödenek tutarını aşması halinde, ödenek eklenemez.')],
        MY + 'malî yıl içinde kullanılabilecek özel ödenek miktarı - - - - geçemez; tahsil edilen özel gelirlerin ödenek tutarını aşması hâlinde ödenek - - - - .\n' + K('Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?'),
        ['tahsil edilen özel gelir tutarını - eklenemez'],
        ['tahsil edilen özel gelir tutarını - eklenebilir', 'bütçede öngörülen özel gelir tahminini - eklenemez', 'bütçede öngörülen özel gelir tahminini - eklenebilir', 'bir önceki yıl tahsil edilen özel gelir tutarını - eklenebilir', 'bütçede yer alan toplam ödenek tutarını - eklenemez'],
        '5018 sayılı Kanun m. 39/1’e göre özel gelirler karşılığında idarelere tahsis edilen özel ödenek miktarları ilgili idarelerin bütçelerinde gösterilir; malî yıl içinde kullanılabilecek özel ödenek miktarı tahsil edilen özel gelir tutarını geçemez ve tahsil edilen özel gelirlerin ödenek tutarını aşması hâlinde ödenek eklenemez.', 'mali-ozel-gelir'))

    a(Q(BM, '5018', 'orta', 'vaka-yorum', [('m', 40, '1')], [
        ('m', 40, 'Herhangi bir gerçek veya tüzel kişi tarafından, kamu hizmetinin karşılığı olarak veya kamu hizmetleriyle ilişkilendirilerek bağış veya yardım toplanamaz, benzeri adlar altında tahsilat yapılamaz.')],
        'Bir kişi, belirli bir kamu hizmetinin karşılığı olarak bağış toplamak istemektedir.\nBuna göre, ' + K('5018 sayılı Kanun bakımından aşağıdakilerden hangisi uygulanır?'),
        ['Kamu hizmetinin karşılığı olarak bağış veya yardım toplanamaz; benzeri adlar altında da tahsilat yapılamaz.'],
        ['Üst yöneticinin onayı alınırsa bağış toplanabilir.', 'Yalnızca nakdî bağış toplanabilir.', 'Toplanan tutar bütçeye gelir kaydedilmek şartıyla bağış toplanabilir.', 'Makbuz karşılığında bağış toplanabilir.', 'Valinin izni alınırsa bağış toplanabilir.'],
        '5018 sayılı Kanun m. 40/1’e göre herhangi bir gerçek veya tüzel kişi tarafından, kamu hizmetinin karşılığı olarak veya kamu hizmetleriyle ilişkilendirilerek bağış veya yardım toplanamaz, benzeri adlar altında tahsilat yapılamaz.', 'mali-bagis-yasak'))

    a(Q(BM, '5018', 'zor', 'madde', [('m', 40, '4')], [
        ('m', 40, 'Ancak, bu ödeneklerden tahsis amacı gerçekleştirilmiş olanlardan kalan tutarlar, tahsis amacının gerçekleştirilmesi bakımından yetersiz olanlar ile yılı bütçesinde belirlenen tutarı aşmayan ve iki yıl devrettiği halde harcanmayan ödenekleri iptal etmeye genel bütçe kapsamındaki kamu idarelerinde Cumhurbaşkanı, diğer kamu idarelerinde üst yönetici yetkilidir.')],
        MY + 'şartlı bağış ve yardımlardan doğan ödeneklerden yılı bütçesinde belirlenen tutarı aşmayan ve iki yıl devrettiği hâlde harcanmayan ödenekleri iptal etmeye ' + K('yetkili olanlar aşağıdakilerden hangisidir?'),
        ['Genel bütçe kapsamındaki kamu idarelerinde Cumhurbaşkanı, diğer kamu idarelerinde üst yönetici'],
        ['Tüm kamu idarelerinde Hazine ve Maliye Bakanı', 'Tüm kamu idarelerinde Cumhurbaşkanı', 'Tüm kamu idarelerinde üst yönetici', 'Genel bütçe kapsamındaki kamu idarelerinde Hazine ve Maliye Bakanı, diğer kamu idarelerinde Sayıştay', 'Genel bütçe kapsamındaki kamu idarelerinde Türkiye Büyük Millet Meclisi, diğer kamu idarelerinde Cumhurbaşkanı'],
        '5018 sayılı Kanun m. 40/4’e göre bu ödeneklerden tahsis amacı gerçekleştirilmiş olanlardan kalan tutarlar, tahsis amacının gerçekleştirilmesi bakımından yetersiz olanlar ile yılı bütçesinde belirlenen tutarı aşmayan ve iki yıl devrettiği hâlde harcanmayan ödenekleri iptal etmeye genel bütçe kapsamındaki kamu idarelerinde Cumhurbaşkanı, diğer kamu idarelerinde üst yönetici yetkilidir.', 'mali-bagis-iptal'))

    a(Q(BM, '5018', 'orta', 'madde', [('m', 41)], [
        ('m', 41, 'Mahallî idarelerce hazırlanan idare faaliyet raporlarının birer örneği Sayıştay ve Çevre ve Şehircilik Bakanlığına gönderilir.')],
        MY + 'mahallî idarelerce hazırlanan idare faaliyet raporlarının birer örneği ' + K('hangi kurumlara gönderilir?'),
        ['Sayıştay ve Çevre ve Şehircilik Bakanlığı'],
        ['Sayıştay ve İçişleri Bakanlığı', 'Cumhurbaşkanlığı ve Türkiye Büyük Millet Meclisi', 'İç Denetim Koordinasyon Kurulu ve Sayıştay', 'Hazine ve Maliye Bakanlığı ve İçişleri Bakanlığı', 'Valilik ve Cumhurbaşkanlığı'],
        '5018 sayılı Kanun m. 41’e göre mahallî idarelerce hazırlanan idare faaliyet raporlarının birer örneği Sayıştay ve Çevre ve Şehircilik Bakanlığına gönderilir.', 'mali-faaliyet-mahalli'))

    a(Q(BM, '5018', 'zor', 'madde', [('m', 41)], [
        ('m', 41, 'Sayıştayın görüşü alınarak Cumhurbaşkanı tarafından çıkarılacak yönetmelikle belirlenir.')],
        MY + 'faaliyet raporlarında yer alacak hususlar, raporların hazırlanması, ilgili idarelere verilmesi, kamuoyuna açıklanması ve bu işlemlere ilişkin süreler ile diğer usul ve esaslar ' + K('nasıl belirlenir?'),
        ['Sayıştayın görüşü alınarak Cumhurbaşkanı tarafından çıkarılacak yönetmelikle belirlenir.'],
        ['Hazine ve Maliye Bakanlığının görüşü alınarak Cumhurbaşkanı tarafından çıkarılacak yönetmelikle belirlenir.', 'Sayıştay tarafından çıkarılacak yönetmelikle belirlenir.', 'İç Denetim Koordinasyon Kurulunun görüşü alınarak Hazine ve Maliye Bakanı tarafından çıkarılacak yönetmelikle belirlenir.', 'Türkiye Büyük Millet Meclisi kararıyla belirlenir.', 'Her idarenin üst yöneticisinin çıkaracağı yönergeyle belirlenir.'],
        '5018 sayılı Kanun m. 41’e göre faaliyet raporlarına ilişkin usul ve esaslar Sayıştayın görüşü alınarak Cumhurbaşkanı tarafından çıkarılacak yönetmelikle belirlenir.', 'mali-faaliyet-yonetmelik'))

    a(Q(BM, '5018', 'orta', 'madde', [('m', 44)], [
        ('m', 44, 'Bu malların kaydı ile taşınırların muhafazası, kullanımı, mal yönetim hesabının verilmesi ve mal yönetim sorumlularıyla bunlar adına görev yapacak olanların belirlenmesine ilişkin usûl ve esaslar, Cumhurbaşkanı tarafından çıkarılan yönetmeliklerle belirlenir.')],
        MY + 'genel yönetim kapsamındaki kamu idarelerinde taşınırların muhafazası, kullanımı, mal yönetim hesabının verilmesi ve mal yönetim sorumlularının belirlenmesine ilişkin usul ve esaslar ' + K('hangi düzenlemeyle belirlenir?'),
        ['Cumhurbaşkanı tarafından çıkarılan yönetmeliklerle'],
        ['Hazine ve Maliye Bakanlığı tebliğiyle', 'Sayıştay genel tebliğiyle', 'İlgili kamu idaresinin üst yöneticisinin genelgesiyle', 'Kanunla', 'Cumhurbaşkanlığı Strateji ve Bütçe Başkanlığı genelgesiyle'],
        '5018 sayılı Kanun m. 44/1’e göre malların kaydı ile taşınırların muhafazası, kullanımı, mal yönetim hesabının verilmesi ve mal yönetim sorumlularıyla bunlar adına görev yapacak olanların belirlenmesine ilişkin usul ve esaslar Cumhurbaşkanı tarafından çıkarılan yönetmeliklerle belirlenir.', 'mali-tasinir'))

    a(Q(BM, '5018', 'orta', 'capraz-madde', [('m', 75), ('m', 77)], [
        ('m', 75, 'Malî yönetim ve kontrol sisteminin zaafa uğradığı, yolsuzluk veya kamu zararına yönelik emarelerin ortaya çıktığı durumlarda; Cumhurbaşkanı kamu idarelerinin tüm malî yönetim ve kontrol sistemlerini, malî karar ve işlemlerini mevzuata uygunluk yönünden teftiş ettirir.'),
        ('m', 77, 'Bu teftişler sonucunda düzenlenecek raporların bir örneği İç Denetim Koordinasyon Kuruluna, bir örneği de gerekli işlemlerin yapılması için ilgili vali veya belediye başkanına gönderilir.')],
        MY + 'mahallî idarelerin malî yönetim ve kontrol sistemlerinin mevzuata uygunluk yönünden teftişi sonucunda düzenlenecek raporların birer örneği ' + K('hangi kurum ve makamlara gönderilir?'),
        ['İç Denetim Koordinasyon Kurulu ve ilgili vali veya belediye başkanı'],
        ['Sayıştay ve Cumhurbaşkanlığı', 'Hazine ve Maliye Bakanlığı ve ilgili mahallî idare meclisi', 'İçişleri Bakanlığı Teftiş Kurulu ve Sayıştay', 'Kamu İhale Kurumu ve ilgili vali', 'Türkiye Büyük Millet Meclisi ve ilgili belediye meclisi'],
        '5018 sayılı Kanun m. 77/2’ye göre mahallî idarelerin malî yönetim ve kontrol sistemlerinin teftişi sonucunda düzenlenecek raporların bir örneği İç Denetim Koordinasyon Kuruluna, bir örneği de gerekli işlemlerin yapılması için ilgili vali veya belediye başkanına gönderilir. Kamu idareleri bakımından teftiş m. 75’e göre Cumhurbaşkanınca ettirilir.', 'mali-teftis'))

    a(Q(BM, '5018', 'orta', 'madde', [('m', 76, '2')], [
        ('m', 76, 'Kamu idareleri ve görevlileri; malî yönetim ve kontrol sistemleri ile bütçenin hazırlanması, uygulanması, sonuçlandırılması, muhasebeleştirilmesi, raporlanması işlemlerine ait bilgi ve belgeleri denetimle görevlendirilmiş olanlara ibraz etmek, görevin sağlıklı yapılmasını sağlayacak önlemleri almak ve her türlü yardım ve kolaylığı göstermek zorundadır.')],
        MY + 'kamu idareleri ve görevlilerinin, malî yönetim ve kontrol sistemleri ile bütçe işlemlerine ait bilgi ve belgeler bakımından denetimle görevlendirilmiş olanlara karşı ' + K('yükümlülüğü aşağıdakilerden hangisidir?'),
        ['Bilgi ve belgeleri ibraz etmek, görevin sağlıklı yapılmasını sağlayacak önlemleri almak ve her türlü yardım ve kolaylığı göstermek'],
        ['Bilgi ve belgeleri yalnızca mahkeme kararı varsa ibraz etmek', 'Bilgi ve belgeleri ancak üst yöneticinin yazılı izniyle ve bir yıl içinde ibraz etmek', 'Bilgi ve belgelerin yalnızca özetini sunmak', 'Denetim elemanlarının yardım talebini idarenin takdirine göre reddedebilmek', 'Bilgi ve belgeleri yalnızca Sayıştay denetçilerine ibraz etmek'],
        '5018 sayılı Kanun m. 76/2’ye göre kamu idareleri ve görevlileri, malî yönetim ve kontrol sistemleri ile bütçe işlemlerine ait bilgi ve belgeleri denetimle görevlendirilmiş olanlara ibraz etmek, görevin sağlıklı yapılmasını sağlayacak önlemleri almak ve her türlü yardım ve kolaylığı göstermek zorundadır.', 'mali-ibraz'))

    a(Q(BM, '5018', 'zor', 'madde', [('m', 77, '1')], [
        ('m', 77, 'Ancak, sosyal güvenlik kurumları ve mahallî idarelerin ayrıntılı harcama programları ile finansman programları bütçeleriyle birlikte hazırlanır, görüşülür ve onaylanır.')],
        MY + 'sosyal güvenlik kurumları ve mahallî idarelerin ayrıntılı harcama programları ile finansman programları ' + K('nasıl hazırlanır, görüşülür ve onaylanır?'),
        ['Bütçeleriyle birlikte hazırlanır, görüşülür ve onaylanır.'],
        ['Bütçelerinden bağımsız olarak Hazine ve Maliye Bakanlığınca hazırlanır ve onaylanır.', 'Bütçenin kabulünden sonra üç ay içinde hazırlanır ve onaylanır.', 'Yalnızca ilgili idarenin üst yöneticisince hazırlanır; görüşülmez ve onaylanmaz.', 'Bütçe uygulama döneminin ilk altı ayı sonunda hazırlanır.', 'Her malî yılın sonunda Sayıştay tarafından hazırlanır.'],
        '5018 sayılı Kanun m. 77/1’e göre sosyal güvenlik kurumları ve mahallî idare bütçelerinin hazırlanması ve uygulanması ile diğer malî işlemleri ilgili kanunlarındaki hükümlere tâbidir; ancak ayrıntılı harcama programları ile finansman programları bütçeleriyle birlikte hazırlanır, görüşülür ve onaylanır.', 'mali-sgk-mahalli'))

    return L


def ihale():
    L = []
    a = L.append

    a(Q(BH, '4734', 'orta', 'vaka-yorum', [('h', 16)], [
        ('h', 16, 'İhalenin iptal edilmesi halinde, verilmiş olan bütün teklifler reddedilmiş sayılır ve bu teklifler açılmaksızın isteklilere iade edilir. İhalenin iptal edilmesi nedeniyle isteklilerce idareden herhangi bir hak talebinde bulunulamaz.')],
        'İdare, ihale saatinden önce ihale dokümanında düzeltilmesi mümkün bulunmayan bir engel tespit ederek ihaleyi iptal etmiştir.\nBuna göre, ' + K('verilmiş teklifler ve isteklilerin hak talebi bakımından aşağıdakilerden hangisi uygulanır?'),
        ['Teklifler reddedilmiş sayılır ve açılmaksızın isteklilere iade edilir; istekliler idareden herhangi bir hak talebinde bulunamaz.'],
        ['Teklifler açılır ve değerlendirilerek yeniden yapılacak ihalede esas alınır.', 'Teklifler açılmaksızın idarede saklanır ve istekliler zarar talep edebilir.', 'Teklifler reddedilmiş sayılır ancak istekliler uğradıkları zararı idareden talep edebilir.', 'Teklifler açılır; yalnızca en düşük bedel teklif eden isteğe iade edilir.', 'Teklifler geçerli sayılır ve sözleşme en uygun teklif sahibiyle imzalanır.'],
        '4734 sayılı Kanun m. 16/2’ye göre ihalenin iptal edilmesi hâlinde verilmiş olan bütün teklifler reddedilmiş sayılır ve açılmaksızın isteklilere iade edilir; ihalenin iptal edilmesi nedeniyle isteklilerce idareden herhangi bir hak talebinde bulunulamaz.', 'ihale-iptal'))

    a(Q(BH, '4734', 'kolay', 'madde', [('h', 23)], [
        ('h', 23, 'jüri tarafından değerlendirme yapılmak üzere ödüllü veya ödülsüz yarışma yaptırabilir.')],
        KI + 'idarelerin gerekli gördükleri bir plân veya tasarım projesi elde edilmesine yönelik olarak yaptıracakları ödüllü veya ödülsüz yarışmada değerlendirme ' + K('kim tarafından yapılır?'),
        ['Jüri'],
        ['İhale komisyonu', 'Muayene ve kabul komisyonu', 'Kamu İhale Kurulu', 'İdarenin üst yöneticisi', 'Piyasa fiyat araştırması komisyonu'],
        '4734 sayılı Kanun m. 23’e göre idareler gerekli gördükleri plân veya tasarım projesi elde edilmesine yönelik olarak ilân yapılmak suretiyle jüri tarafından değerlendirme yapılmak üzere ödüllü veya ödülsüz yarışma yaptırabilir.', 'ihale-yarisma'))

    a(Q(BH, '4734', 'orta', 'madde', [('h', 24)], [
        ('h', 24, 'İhale dokümanında belirtilmeyen hususlara ilânlarda yer verilemez.')],
        KI + 'ihale dokümanında belirtilmeyen hususlara ihale ilânlarında ' + K('aşağıdakilerden hangisi uygulanır?'),
        ['Yer verilemez.'],
        ['İdarenin takdiriyle yer verilebilir.', 'Üst yöneticinin onayıyla yer verilebilir.', 'Kamu İhale Kurumunun izniyle yer verilebilir.', 'Yalnızca ek açıklama olarak yer verilebilir.', 'İhale komisyonunun kararıyla yer verilebilir.'],
        '4734 sayılı Kanun m. 24/1’e göre ihale dokümanında belirtilmeyen hususlara ilânlarda yer verilemez.', 'ihale-ilan-dokuman'))

    a(Q(BH, '4734', 'zor', 'madde', [('h', 24)], [
        ('h', 24, 'g) İhalenin sadece yerli isteklilere açık olup olmadığı ve yerli istekliler lehine fiyat avantajı uygulanıp uygulanmayacağı.'),
        ('h', 24, 'm) Tekliflerin geçerlilik süresi.'),
        ('h', 24, 'İhaleye konsorsiyumların teklif verip veremeyeceği.')],
        KI + 'ihale ilânlarında belirtilmesi zorunlu hususlar arasında ' + K('aşağıdakilerden hangisi yer alır?'),
        ['İhalenin sadece yerli isteklilere açık olup olmadığı ve yerli istekliler lehine fiyat avantajı uygulanıp uygulanmayacağı', 'Tekliflerin geçerlilik süresi', 'İhaleye konsorsiyumların teklif verip veremeyeceği'],
        ['Yaklaşık maliyet tutarı', 'İhale komisyonu üyelerinin ad ve soyadları', 'Kesin teminatın tutarı', 'Ödenecek avans tutarı', 'İhale yetkilisinin ad ve soyadı'],
        '4734 sayılı Kanun m. 24’e göre ihale ilânlarında, ihalenin sadece yerli isteklilere açık olup olmadığı ve fiyat avantajı uygulanıp uygulanmayacağı, tekliflerin geçerlilik süresi ve ihaleye konsorsiyumların teklif verip veremeyeceği belirtilir. Yaklaşık maliyete ise m. 9 uyarınca ilânlarda yer verilmez.', 'ihale-ilan-icerik'))

    a(Q(BH, '4734', 'zor', 'capraz-madde', [('h', 25), ('h', 24)], [
        ('h', 25, 'f) Ön yeterlik değerlendirmesinde uygulanacak kriterler.'),
        ('h', 25, 'h) Ön yeterlik dokümanının nerede görülebileceği ve hangi bedelle alınacağı.'),
        ('h', 25, 'i) Ön yeterlik başvurusunun sunulacağı yer ile son başvuru tarih ve saati.'),
        ('h', 24, 'k) Teklif ve sözleşme türü.'),
        ('h', 24, 'm) Tekliflerin geçerlilik süresi.')],
        KI + 'ön yeterlik ilânlarında belirtilmesi zorunlu hususlar arasında ' + K('aşağıdakilerden hangisi yer alır?'),
        ['Ön yeterlik değerlendirmesinde uygulanacak kriterler', 'Ön yeterlik dokümanının nerede görülebileceği ve hangi bedelle alınacağı', 'Ön yeterlik başvurusunun sunulacağı yer ile son başvuru tarih ve saati'],
        ['Teklif ve sözleşme türü', 'Tekliflerin geçerlilik süresi', 'Tekliflerin ihale saatine kadar nereye verileceği', 'İhalenin nerede, hangi tarih ve saatte yapılacağı', 'Geçici teminat verileceği'],
        '4734 sayılı Kanun m. 25’e göre ön yeterlik ilânlarında ön yeterlik kriterleri, ön yeterlik dokümanının görülebileceği yer ve bedeli ile başvurunun sunulacağı yer ve son başvuru tarih ve saati belirtilir. Teklif ve sözleşme türü, tekliflerin geçerlilik süresi gibi hususlar ise ihale ilânına (m. 24) özgüdür.', 'ihale-on-yeterlik-ilan'))

    a(Q(BH, '4734', 'orta', 'madde', [('h', 28)], [
        ('h', 28, 'Doküman bedeli, basım maliyetini aşmayacak ve rekabeti engellemeyecek şekilde idarelerce tespit edilir.')],
        KI + 'ihale ve ön yeterlik dokümanı bedeli ' + K('nasıl tespit edilir?'),
        ['Basım maliyetini aşmayacak ve rekabeti engellemeyecek şekilde idarelerce tespit edilir.'],
        ['Yaklaşık maliyetin binde biri oranında Kamu İhale Kurumunca tespit edilir.', 'Basım maliyetinin iki katını aşmayacak şekilde idarelerce tespit edilir.', 'Her ihale için Kamu İhale Kurulunca belirlenen sabit tutarda tespit edilir.', 'Rekabeti engelleyip engellemediğine bakılmaksızın ihale yetkilisince tespit edilir.', 'Teklif edilecek bedelin yüzde birinden az olmamak üzere tespit edilir.'],
        '4734 sayılı Kanun m. 28’e göre doküman bedeli, basım maliyetini aşmayacak ve rekabeti engellemeyecek şekilde idarelerce tespit edilir.', 'ihale-dokuman-bedeli'))

    a(Q(BH, '4734', 'orta', 'madde', [('h', 33)], [
        ('h', 33, 'İhalelerde, teklif edilen bedelin % 3’ünden az olmamak üzere, istekli tarafından verilecek tutarda geçici teminat alınır.')],
        KI + 'ihalelerde, teklif edilen bedelin - - - - az olmamak üzere, istekli tarafından verilecek tutarda geçici teminat alınır.\n' + K('Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?'),
        ['% 3’ünden'],
        ['% 1’inden', '% 2’sinden', '% 5’inden', '% 10’undan', '% 15’inden'],
        '4734 sayılı Kanun m. 33/1’e göre ihalelerde teklif edilen bedelin % 3’ünden az olmamak üzere, istekli tarafından verilecek tutarda geçici teminat alınır.', 'ihale-gecici-teminat'))

    a(Q(BH, '4734', 'zor', 'vaka-yorum', [('h', 33)], [
        ('h', 33, 'İhale dokümanında belirtilmesi şartıyla, danışmanlık hizmeti ihalelerinde geçici teminat alınması zorunlu değildir.')],
        KI + 'geçici teminat alınması, ihale dokümanında belirtilmesi şartıyla ' + K('hangi ihalelerde zorunlu değildir?'),
        ['Danışmanlık hizmeti ihalelerinde'],
        ['Mal alımı ihalelerinde', 'Yapım işi ihalelerinde', 'Danışmanlık hizmeti dışındaki hizmet alımı ihalelerinde', 'Tasarım yarışmalarına dayalı ihalelerde yalnızca', 'Yalnızca yaklaşık maliyeti belirli bir tutarın altında kalan her türlü ihalede'],
        '4734 sayılı Kanun m. 33’e göre ihalelerde geçici teminat alınır; ancak ihale dokümanında belirtilmesi şartıyla danışmanlık hizmeti ihalelerinde geçici teminat alınması zorunlu değildir.', 'ihale-danismanlik-teminat'))

    a(Q(BH, '4734', 'orta', 'madde', [('h', 66)], [
        ('h', 66, 'Bu Kanun hükümlerine ilişkin değişiklikler, ancak bu Kanuna hüküm eklenmek veya bu Kanunda değişiklik yapılmak suretiyle düzenlenir.')],
        KI + 'Kanun hükümlerine ilişkin değişiklikler ' + K('ancak hangi yolla düzenlenir?'),
        ['Bu Kanuna hüküm eklenmek veya bu Kanunda değişiklik yapılmak suretiyle'],
        ['Cumhurbaşkanlığı kararnamesi çıkarılmak suretiyle', 'Kamu İhale Kurumu yönetmeliği çıkarılmak suretiyle', 'Özel kanunlara ihaleye ilişkin hüküm konulmak suretiyle', 'Kamu İhale Kurulu kararı alınmak suretiyle', 'Hazine ve Maliye Bakanlığı tebliği yayımlanmak suretiyle'],
        '4734 sayılı Kanun m. 66’ya göre bu Kanun hükümlerine ilişkin değişiklikler, ancak bu Kanuna hüküm eklenmek veya bu Kanunda değişiklik yapılmak suretiyle düzenlenir.', 'ihale-degisiklik'))

    a(Q(BH, '4734', 'zor', 'madde', [('h', 67)], [
        ('h', 67, 'Bu Kanunda belirtilen eşik değerler ve parasal limitler, olağanüstü hallerde, belirtilen tarihin dışında da Kurumun teklifi üzerine Cumhurbaşkanı Kararı ile güncellenebilir.')],
        KI + 'eşik değerler ve parasal limitler, olağanüstü hâllerde, yıllık güncelleme tarihinin dışında da ' + K('nasıl güncellenebilir?'),
        ['Kurumun teklifi üzerine Cumhurbaşkanı Kararı ile'],
        ['Hazine ve Maliye Bakanlığının teklifi üzerine Cumhurbaşkanı Kararı ile', 'Kamu İhale Kurulunun kararı ile', 'Kurumun teklifi üzerine Türkiye Büyük Millet Meclisi kararı ile', 'Kurum Başkanının onayı ile', 'Kurumun teklifi üzerine Hazine ve Maliye Bakanı onayı ile'],
        '4734 sayılı Kanun m. 67’ye göre eşik değerler ve parasal limitler, olağanüstü hâllerde, belirtilen tarihin dışında da Kurumun teklifi üzerine Cumhurbaşkanı Kararı ile güncellenebilir.', 'ihale-esik-olaganustu'))

    a(Q(BH, '4734', 'orta', 'madde', [('h', 68)], [
        ('h', 68, 'a) Bu Kanun kapsamında yer alan işlerin ihalelerinde 8.9.1983 tarihli ve 2886 sayılı Devlet İhale Kanunu hükümleri uygulanmaz.')],
        KI + 'bu Kanun kapsamında yer alan işlerin ihalelerinde ' + K('aşağıdaki kanunlardan hangisinin hükümleri uygulanmaz?'),
        ['2886 sayılı Devlet İhale Kanunu'],
        ['4735 sayılı Kamu İhale Sözleşmeleri Kanunu', '5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanunu', '6245 sayılı Harcırah Kanunu', '657 sayılı Devlet Memurları Kanunu', '2577 sayılı İdari Yargılama Usulü Kanunu'],
        '4734 sayılı Kanun m. 68/a’ya göre Kanun kapsamında yer alan işlerin ihalelerinde 8.9.1983 tarihli ve 2886 sayılı Devlet İhale Kanunu hükümleri uygulanmaz.', 'ihale-2886'))

    return L
