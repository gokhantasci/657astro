import yapi
yapi.TAG='b02'
from yapi import *
L = []

# =================== 2576:bim-idare-vergi ===================
K = '2576'; b = '2576:bim-idare-vergi'
T = '2576 sayılı Bölge İdare, İdare ve Vergi Mahkemeleri Kuruluşu ve Görevleri Hakkında Kanun’a göre, '
M = ('2576', )

L.append(Q(K, b, 'kolay', 'madde', '2576 s.K. m. 1', [('2576', '1')],
 'Bölge idare mahkemeleri, idare mahkemeleri ve vergi mahkemeleri bu Kanunla verilen görevleri yerine getirmek üzere kurulmuş genel görevli bağımsız mahkemelerdir.',
 T + 'bölge idare mahkemeleri, idare mahkemeleri ve vergi mahkemeleri bu Kanunla verilen görevleri yerine getirmek üzere kurulmuş - - - - mahkemelerdir.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
 ['genel görevli bağımsız'],
 ['özel görevli bağımsız', 'genel görevli bağlı', 'ihtisas', 'geçici görevli'],
 '2576 sayılı Kanun m. 1 uyarınca bölge idare, idare ve vergi mahkemeleri bu Kanunla verilen görevleri yerine getirmek üzere kurulmuş genel görevli bağımsız mahkemelerdir.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 2', [('2576', '2')],
 'Bu mahkemelerin kaldırılmasına veya yargı çevrelerinin değiştirilmesine, İçişleri, Maliye Bakanlıkları ile Gümrük ve Tekel Bakanlığının görüşleri alınarak, Adalet Bakanlığının önerisi üzerine Hakimler ve Savcılar Yüksek Kurulunca karar verilir.',
 T + 'bölge idare mahkemeleri, idare mahkemeleri ve vergi mahkemelerinin kaldırılmasına veya yargı çevrelerinin değiştirilmesine hangi merci karar verir?\n**Bu karar yetkisi aşağıdakilerden hangisine aittir?**',
 ['Adalet Bakanlığının önerisi üzerine Hâkimler ve Savcılar Yüksek Kurulu'],
 ['Kendiliğinden Adalet Bakanlığı', 'Danıştay Başkanlar Kurulu', 'Adalet Bakanlığının önerisi üzerine Danıştay Genel Kurulu', 'İçişleri Bakanlığının önerisi üzerine Bakanlar Kurulu'],
 '2576 sayılı Kanun m. 2/3 uyarınca bu mahkemelerin kaldırılmasına veya yargı çevrelerinin değiştirilmesine, ilgili bakanlıkların görüşleri alınarak Adalet Bakanlığının önerisi üzerine Hâkimler ve Savcılar Yüksek Kurulunca karar verilir. Mahkemelerin kurulması ise Adalet Bakanlığına aittir.'))

L.append(Q(K, b, 'zor', 'madde', '2576 s.K. m. 2', [('2576', '2', '4')],
 'Aynı yargı çevresinde birden fazla idare veya vergi mahkemesinin faaliyet gösterdiği hâllerde, özel kanunlarda başkaca hüküm bulunmadığı takdirde, ihtisaslaşmanın sağlanması amacıyla, gelen işlerin yoğunluğu ve niteliği dikkate alınarak, mahkemeler arasındaki iş bölümü Hâkimler ve Savcılar Yüksek Kurulu tarafından belirlenebilir. Bu kararlar Resmî Gazete’de yayımlanır. Mahkemeler, tevzi edilen davalara bakmak zorundadır.',
 T + 'aynı yargı çevresinde birden fazla idare veya vergi mahkemesinin faaliyet gösterdiği hâllerde ihtisaslaşmanın sağlanması amacıyla mahkemeler arasındaki iş bölümü ile ilgili;\nI. İş bölümü, gelen işlerin yoğunluğu ve niteliği dikkate alınarak belirlenir.\nII. İş bölümünü belirleme yetkisi Hâkimler ve Savcılar Yüksek Kurulundadır.\nIII. İş bölümüne ilişkin kararlar Resmî Gazete’de yayımlanır.\nIV. Mahkemeler, tevzi edilen davalara bakmak zorunda değildir.\n**numaralanmış ifadelerden hangileri doğrudur?**',
 ['I, II ve III'],
 ['I ve IV', 'II ve IV', 'I, II ve IV', 'I, II, III ve IV'],
 '2576 sayılı Kanun m. 2/4 uyarınca iş bölümü, işlerin yoğunluğu ve niteliği dikkate alınarak Hâkimler ve Savcılar Yüksek Kurulunca belirlenebilir, kararlar Resmî Gazete’de yayımlanır ve mahkemeler tevzi edilen davalara bakmak zorundadır (IV yanlış).'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 3', [('2576', '3')],
 'Bölge idare mahkemeleri, başkanlık, başkanlar kurulu, daireler, bölge idare mahkemesi adalet komisyonu ve müdürlüklerden oluşur.',
 T + 'bölge idare mahkemelerinin oluşumunda yer alan birimler arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Cumhuriyet başsavcılığı', 'İdari Dava Daireleri Kurulu'],
 ['Başkanlar kurulu', 'Daireler', 'Bölge idare mahkemesi adalet komisyonu', 'Müdürlükler', 'Başkanlık'],
 '2576 sayılı Kanun m. 3/1 uyarınca bölge idare mahkemeleri başkanlık, başkanlar kurulu, daireler, bölge idare mahkemesi adalet komisyonu ve müdürlüklerden oluşur. Cumhuriyet başsavcılığı bölge adliye mahkemelerinin (5235 s.K. m. 26), İdari Dava Daireleri Kurulu ise Danıştayın yapısında yer alır.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 3', [('2576', '3')],
 'Bölge idare mahkemelerinde biri idare diğeri vergi olmak üzere en az iki daire bulunur. Gerekli hâllerde dairelerin sayısı, Adalet Bakanlığının teklifi üzerine Hâkimler ve Savcılar Yüksek Kurulunca artırılıp azaltılabilir.',
 T + 'bölge idare mahkemelerinde bulunması gereken daire sayısı ve türü ile dairelerin sayısının değiştirilmesi ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['En az iki daire bulunur; biri idare diğeri vergi dairesidir ve daire sayısı Adalet Bakanlığının teklifi üzerine Hâkimler ve Savcılar Yüksek Kurulunca artırılıp azaltılabilir.'],
 ['En az üç daire bulunur; biri idare, biri vergi, biri istinaf dairesidir ve daire sayısı Adalet Bakanlığınca artırılıp azaltılabilir.', 'En az iki daire bulunur; ikisi de idare dairesidir ve daire sayısı Danıştayca artırılıp azaltılabilir.', 'Yalnızca bir daire bulunur ve daire sayısı hiçbir hâlde değiştirilemez.', 'En az dört daire bulunur ve daire sayısı yalnızca kanunla değiştirilebilir.'],
 '2576 sayılı Kanun m. 3/2 uyarınca bölge idare mahkemelerinde biri idare diğeri vergi olmak üzere en az iki daire bulunur; daire sayısı gerekli hâllerde Adalet Bakanlığının teklifi üzerine Hâkimler ve Savcılar Yüksek Kurulunca artırılıp azaltılabilir.'))

L.append(Q(K, b, 'zor', 'madde', '2576 s.K. m. 3/B', [('2576', '3/B')],
 'Bölge idare mahkemesi başkanının görevleri şunlardır: Mahkemeyi temsil etmek / Bölge idare mahkemesi başkanlar kuruluna ve adalet komisyonuna başkanlık etmek, alınan kararları yürütmek / Bölge idare mahkemesinin genel yönetim işlerini yürütmek / Dosyayı, inceleyecek üyeye havale etmek ve kararların zamanında yazılmasını sağlamak',
 T + 'bölge idare mahkemesi başkanının görevleri arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Dosyayı, inceleyecek üyeye havale etmek ve kararların zamanında yazılmasını sağlamak'],
 ['Mahkemeyi temsil etmek', 'Bölge idare mahkemesi başkanlar kuruluna ve adalet komisyonuna başkanlık etmek, alınan kararları yürütmek', 'Bölge idare mahkemesinin genel yönetim işlerini yürütmek', 'Bölge idare mahkemesi memurlarını denetlemek veya denetletmek', 'Dairelerin benzer olaylarda kesin olarak verdikleri kararlar arasındaki uyuşmazlığın giderilmesi için başkanlar kuruluna başvurmak'],
 '2576 sayılı Kanun m. 3/B-1 uyarınca bölge idare mahkemesi başkanının görevleri arasında dosyayı inceleyecek üyeye havale etmek yer almaz; bu görev m. 3/B-2-b uyarınca daire başkanlarına aittir.'))

L.append(Q(K, b, 'zor', 'madde', '2576 s.K. m. 3/C', [('2576', '3/C')],
 'Bölge idare mahkemesi başkanlar kurulu, bölge idare mahkemesi başkanı ile daire başkanlarından oluşur. Bölge idare mahkemesi başkanının bulunmadığı hâllerde kurula daire başkanlarından en kıdemli olan başkanlık eder.',
 T + 'bölge idare mahkemesi başkanlar kurulunun oluşumu ve bu kurula başkan bulunmadığı hâllerde kuruluna kimin başkanlık edeceği ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Kurul, bölge idare mahkemesi başkanı ile daire başkanlarından oluşur; başkanın bulunmadığı hâllerde daire başkanlarından en kıdemli olan başkanlık eder.'],
 ['Kurul, yalnızca daire başkanlarından oluşur; başkanlığı en kıdemli üye yapar.', 'Kurul, başkan ile daire başkanlarının yanı sıra tüm üyelerden oluşur; başkanlığı Cumhuriyet başsavcısı yapar.', 'Kurul, başkan ile iki üyeden oluşur; başkanın bulunmadığı hâllerde toplantı yapılamaz.', 'Kurul, Hâkimler ve Savcılar Yüksek Kurulunca belirlenen üç daire başkanından oluşur.'],
 '2576 sayılı Kanun m. 3/C uyarınca bölge idare mahkemesi başkanlar kurulu, başkan ile daire başkanlarından oluşur; başkanın bulunmadığı hâllerde daire başkanlarından en kıdemli olan kurula başkanlık eder.'))

L.append(Q(K, b, 'dip', 'madde', '2576 s.K. m. 3/C', [('2576', '3/C')],
 'İlgili dava daireleri kurulunca üç ay içinde karar verilir. Aykırılık veya uyuşmazlığın giderilmesine ilişkin olarak bu fıkra uyarınca verilen kararlar kesindir.',
 T + 'bölge idare mahkemesi başkanlar kurulunun, kesin nitelikteki kararlar arasındaki aykırılık veya uyuşmazlığın giderilmesi için Danıştaydan karar verilmesini istemesi üzerine, ilgili dava daireleri kurulunca verilecek karar için öngörülen süre ve kararın niteliği ile ilgili;\n**boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir? İlgili dava daireleri kurulunca - - - - içinde karar verilir ve bu kararlar - - - - .**',
 ['üç ay - kesindir'],
 ['bir ay - kesindir', 'üç ay - temyiz edilebilir', 'altı ay - kesindir', 'on beş gün - itiraza tabidir'],
 '2576 sayılı Kanun m. 3/C-5 uyarınca başkanlar kurulunun istemi, konusuna göre İdari veya Vergi Dava Daireleri Kuruluna iletilir; kurulca üç ay içinde karar verilir ve bu karar kesindir.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 3/D', [('2576', '3/D')],
 'Bölge idare mahkemesi dairelerinin görevleri şunlardır: İlk derece mahkemelerince verilen ve istinaf yolu açık olan nihai kararlara karşı yapılan istinaf başvurularını inceleyerek karara bağlamak. / İlk derece mahkemelerince yürütmenin durdurulması istemleri hakkında verilen kararlara karşı yapılan itirazları inceleyerek karara bağlamak. / Yargı çevresi içinde bulunan ilk derece mahkemeleri arasındaki görev ve yetki uyuşmazlıklarını çözmek.',
 T + 'bölge idare mahkemesi dairelerinin görevleri arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Danıştay kararlarına karşı yapılan temyiz başvurularını karara bağlamak', 'Vergi uyuşmazlıklarında ilk derece mahkemesi sıfatıyla dava açma süresini belirlemek'],
 ['İstinaf yolu açık nihai kararlara karşı yapılan istinaf başvurularını inceleyerek karara bağlamak', 'Yürütmenin durdurulması istemleri hakkında verilen kararlara karşı yapılan itirazları inceleyerek karara bağlamak', 'Yargı çevresi içinde bulunan ilk derece mahkemeleri arasındaki görev ve yetki uyuşmazlıklarını çözmek', 'Yetkili ilk derece mahkemesinin bir davaya bakmasına fiilî veya hukukî bir engel çıkması hâlinde davanın başka bir mahkemeye nakline karar vermek'],
 '2576 sayılı Kanun m. 3/D-1 uyarınca bölge idare mahkemesi daireleri istinaf başvurularını ve yürütmenin durdurulmasına ilişkin itirazları inceler, yargı çevresindeki ilk derece mahkemeleri arasındaki görev ve yetki uyuşmazlıklarını çözer ve gerektiğinde davanın nakline karar verir. Danıştay kararlarına karşı temyiz incelemesi ise bölge idare mahkemelerinin görevi değildir.'))

L.append(Q(K, b, 'zor', 'madde', '2576 s.K. m. 3/D', [('2576', '3/D', '2')],
 'İki dairenin görevine ilişkin davalar, ilgili dairenin isteği üzerine o dairelerin birlikte yapacakları toplantıda karara bağlanır. Bu toplantıya daire başkanlarından kıdemli olan katılır ve başkanlık eder. Toplanma ve görüşme yeter sayısı beştir. Kararlar oy çokluğuyla verilir.',
 T + 'iki dairenin görevine ilişkin davalar, ilgili dairenin isteği üzerine o dairelerin birlikte yapacakları toplantıda karara bağlanır.\n**Bu toplantının toplanma ve görüşme yeter sayısı ile kararların nasıl verileceği aşağıdakilerden hangisidir?**',
 ['Yeter sayı beştir; kararlar oy çokluğuyla verilir.'],
 ['Yeter sayı üçtür; kararlar oy birliğiyle verilir.', 'Yeter sayı yedidir; kararlar oy çokluğuyla verilir.', 'Yeter sayı beştir; kararlar oy birliğiyle verilir.', 'Yeter sayı dörttür; kararlar başkanın oyuyla verilir.'],
 '2576 sayılı Kanun m. 3/D-2 uyarınca iki dairenin görevine ilişkin davalarda toplanma ve görüşme yeter sayısı beştir ve kararlar oy çokluğuyla verilir; toplantıya daire başkanlarından kıdemli olan katılır ve başkanlık eder.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 3/E', [('2576', '3/E')],
 'Bölge idare mahkemesi başkanı ve daire başkanları birinci sınıf olup birinci sınıfa ayrılmayı gerektiren nitelikleri yitirmemiş; daire üyeleri ise en az birinci sınıfa ayrılmış olup birinci sınıfa ayrılmayı gerektiren nitelikleri yitirmemiş idari yargı hâkim ve savcıları arasından Hâkimler ve Savcılar Yüksek Kurulunca atanır.',
 T + 'bölge idare mahkemesi başkanı, daire başkanları ve daire üyelerinin nitelikleri ve atanmaları ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Başkan ve daire başkanları birinci sınıf olup, üyeler en az birinci sınıfa ayrılmış idarî yargı hâkim ve savcıları arasından Hâkimler ve Savcılar Yüksek Kurulunca atanır.'],
 ['Başkan, daire başkanları ve üyeler ikinci sınıf idarî yargı hâkimleri arasından Adalet Bakanlığınca atanır.', 'Başkan ve daire başkanları Danıştay üyeleri arasından Cumhurbaşkanınca atanır.', 'Yalnızca başkan birinci sınıf olup, daire başkanları ve üyeler hâkim adayları arasından atanır.', 'Başkan, daire başkanları ve üyeler Danıştay Başkanlar Kurulunca atanır.'],
 '2576 sayılı Kanun m. 3/E-1 uyarınca bölge idare mahkemesi başkanı ve daire başkanları birinci sınıf, üyeler ise en az birinci sınıfa ayrılmış idari yargı hâkim ve savcıları arasından Hâkimler ve Savcılar Yüksek Kurulunca atanır.'))

L.append(Q(K, b, 'zor', 'madde', '2576 s.K. m. 3/E', [('2576', '3/E', '2')],
 'Danıştay daire başkanı ve üyeleri, istekleri üzerine Hâkimler ve Savcılar Yüksek Kurulunca bölge idare mahkemesi başkanlığına veya daire başkanlıklarına dört yıllığına atanabilirler.',
 T + 'Danıştay daire başkanı ve üyeleri, istekleri üzerine Hâkimler ve Savcılar Yüksek Kurulunca bölge idare mahkemesi başkanlığına veya daire başkanlıklarına - - - - atanabilirler.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
 ['dört yıllığına'],
 ['iki yıllığına', 'üç yıllığına', 'beş yıllığına', 'süresiz olarak'],
 '2576 sayılı Kanun m. 3/E-2 uyarınca Danıştay daire başkanı ve üyeleri, istekleri üzerine Hâkimler ve Savcılar Yüksek Kurulunca bölge idare mahkemesi başkanlığına veya daire başkanlıklarına dört yıllığına atanabilirler.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 3/F', [('2576', '3/F')],
 'Her daire, bir başkan ve iki üyenin katılımıyla toplanır. Görüşmeler gizli yapılır, kararlar çoğunlukla verilir.',
 T + 'bölge idare mahkemesi dairelerinin toplantı ve karar düzeni ile ilgili;\n**aşağıdakilerden hangisi doğrudur?**',
 ['Her daire bir başkan ve iki üyenin katılımıyla toplanır; görüşmeler gizli yapılır, kararlar çoğunlukla verilir.'],
 ['Her daire bir başkan ve dört üyenin katılımıyla toplanır; görüşmeler açık yapılır, kararlar oybirliğiyle verilir.', 'Her daire yalnızca başkan ve bir üyenin katılımıyla toplanır; kararlar başkanın oyuyla verilir.', 'Her daire bir başkan ve iki üyenin katılımıyla toplanır; görüşmeler herkese açık yapılır.', 'Her daire en az beş üyeyle toplanır; kararlar oybirliğiyle verilir.'],
 '2576 sayılı Kanun m. 3/F-1 uyarınca her daire bir başkan ve iki üyenin katılımıyla toplanır, görüşmeler gizli yapılır ve kararlar çoğunlukla verilir.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 4', [('2576', '4')],
 'İdare ve vergi mahkemelerinde birer başkan ile yeteri kadar üye bulunur. Mahkeme kurulları, başkan ile iki üyeden oluşur. Başkanın yokluğunda kıdemli üye başkana vekillik eder.',
 T + 'idare ve vergi mahkemelerinde mahkeme kurulları nasıl oluşur ve başkanın yokluğunda kim başkana vekillik eder?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['Kurul, başkan ile iki üyeden oluşur; başkanın yokluğunda kıdemli üye başkana vekillik eder.'],
 ['Kurul, başkan ile dört üyeden oluşur; başkanın yokluğunda en genç üye başkana vekillik eder.', 'Kurul, yalnızca iki üyeden oluşur; başkana mahkeme yazı işleri müdürü vekillik eder.', 'Kurul, başkan ile bir üyeden oluşur; başkanın yokluğunda kurul toplanamaz.', 'Kurul, başkan ile iki üyeden oluşur; başkanın yokluğunda Cumhuriyet savcısı vekillik eder.'],
 '2576 sayılı Kanun m. 4 uyarınca idare ve vergi mahkemelerinde birer başkan ile yeteri kadar üye bulunur; mahkeme kurulları başkan ile iki üyeden oluşur ve başkanın yokluğunda kıdemli üye başkana vekillik eder.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 5', [('2576', '5')],
 'İdare mahkemeleri, vergi mahkemelerinin görevine giren davalarla ilk derecede Danıştayda çözümlenecek olanlar dışındaki: a) İptal davalarını, b) Tam yargı davalarını, c) Tahkim yolu öngörülen imtiyaz şartlaşma ve sözleşmelerinden doğan uyuşmazlıklardan hariç, kamu hizmetlerinden birinin yürütülmesi için yapılan idarî sözleşmelerden dolayı taraflar arasında çıkan uyuşmazlıklara ilişkin davaları,',
 T + 'idare mahkemelerinin görevleri arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Genel bütçeye, il özel idareleri, belediye ve köylere ait vergi, resim ve harçlara ilişkin davaları çözmek'],
 ['İptal davalarını çözmek', 'Tam yargı davalarını çözmek', 'Kamu hizmetlerinden birinin yürütülmesi için yapılan idarî sözleşmelerden dolayı taraflar arasında çıkan uyuşmazlıklara ilişkin davaları çözmek', 'Diğer kanunlarla verilen işleri çözmek'],
 '2576 sayılı Kanun m. 5 uyarınca idare mahkemeleri iptal davaları, tam yargı davaları ve kamu hizmeti idari sözleşme uyuşmazlıklarına ilişkin davaları çözer. Genel bütçeye ve mahallî idarelere ait vergi, resim ve harçlara ilişkin davalar ise m. 6 uyarınca vergi mahkemelerinin görevindedir.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 6', [('2576', '6')],
 'Vergi mahkemeleri: a) Genel bütçeye, il özel idareleri, belediye ve köylere ait vergi, resim ve harçlar ile benzeri mali yükümler ve bunların zam ve cezaları ile tarifelere ilişkin davaları, b) (a) bendindeki konularda 6183 sayılı Amme Alacaklarının Tahsil Usulü Hakkında Kanunun uygulanmasına ilişkin davaları, c) Diğer kanunlarla verilen işleri, Çözümler.',
 T + 'vergi mahkemelerinin görevleri arasında aşağıdakilerden hangisi yer alır?',
 ['Vergi, resim ve harçlar ile benzeri mali yükümler ve bunların zam ve cezalarına ilişkin davaları çözmek'],
 ['Kamu görevlilerine verilen disiplin cezalarına karşı açılan iptal davalarını çözmek', 'Yargı çevresindeki idare ve vergi mahkemeleri arasında çıkan görev ve yetki uyuşmazlıklarını kesin karara bağlamak', 'Danıştay kararlarına karşı yapılan istinaf başvurularını karara bağlamak', 'Kamu hizmetlerinden birinin yürütülmesi için yapılan idarî sözleşmelerden doğan uyuşmazlıklara ilişkin davaları çözmek'],
 '2576 sayılı Kanun m. 6 uyarınca vergi mahkemeleri, genel bütçeye ve mahallî idarelere ait vergi, resim, harç ve benzeri malî yükümler ile bunların zam ve cezalarına ve tarifelere ilişkin davaları ve bu konularda 6183 sayılı Kanunun uygulanmasına ilişkin davaları çözer.'))

L.append(Q(K, b, 'zor', 'madde', '2576 s.K. m. 7', [('2576', '7')],
 'Kamu görevlilerine verilen uyarma cezasına karşı açılan davalar. / Kamu görevlileri hakkında tesis edilen geçici görevlendirme, yolluk, lojman ve izin işlemlerine karşı açılan davalar.',
 T + 'idare mahkemelerinde tek hâkim tarafından çözümlenecek davalar arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Kamu görevlilerine verilen kınama cezasına karşı açılan davalar'],
 ['Kamu görevlilerine verilen uyarma cezasına karşı açılan davalar', 'Kamu görevlileri hakkında tesis edilen geçici görevlendirme işlemlerine karşı açılan davalar', 'Kamu görevlileri hakkında tesis edilen yolluk, lojman ve izin işlemlerine karşı açılan davalar', '2022 sayılı 65 Yaşını Doldurmuş Muhtaç, Güçsüz ve Kimsesiz Türk Vatandaşlarına Aylık Bağlanması Hakkında Kanunun uygulanmasından doğan davalar'],
 '2576 sayılı Kanun m. 7/1-d uyarınca kamu görevlilerine verilen yalnızca uyarma cezasına karşı açılan davalar tek hâkim tarafından çözümlenir; kınama gibi diğer disiplin cezalarına karşı açılan davalar bu sayma içinde yer almaz.'))

L.append(Q(K, b, 'zor', 'madde', '2576 s.K. Ek m. 1', [('2576', 'Ek 1')],
 'Tek hâkimle çözümlenecek davaların belirlenmesinde dava tarihindeki, miktar artırımı yapılan hâllerde ise artırımın yapıldığı tarihteki parasal sınır esas alınır.',
 T + 'tek hâkimle çözümlenecek davaların belirlenmesinde hangi tarihteki parasal sınır esas alınır?\n**Esas alınacak parasal sınır aşağıdakilerden hangisidir?**',
 ['Dava tarihindeki parasal sınır; miktar artırımı yapılan hâllerde ise artırımın yapıldığı tarihteki parasal sınır'],
 ['Kararın verildiği tarihteki parasal sınır', 'Dava konusu işlemin tesis edildiği tarihteki parasal sınır', 'Dosyanın bölge idare mahkemesine gönderildiği tarihteki parasal sınır', 'Kararın kesinleştiği tarihteki parasal sınır'],
 '2576 sayılı Kanun Ek Madde 1/2 uyarınca tek hâkimle çözümlenecek davaların belirlenmesinde dava tarihindeki, miktar artırımı yapılan hâllerde ise artırımın yapıldığı tarihteki parasal sınır esas alınır.'))

L.append(Q(K, b, 'zor', 'madde', '2576 s.K. m. 10', [('2576', '10')],
 'Mahkeme başkanları / Her takvim yılı sonunda, mahkemelerindeki işlerin durumu ve bunların yürütülmesinde aksaklıklar varsa sebepleri hakkında bölge idare mahkemesi başkanlığına bir rapor verirler ve alınmasını lüzumlu gördükleri tedbirleri bildirirler.',
 T + 'idare ve vergi mahkemesi başkanlarının her takvim yılı sonunda mahkemelerindeki işlerin durumu hakkında hazırladıkları rapor hangi makama verilir?\n**Bu makam aşağıdakilerden hangisidir?**',
 ['Bölge idare mahkemesi başkanlığı'],
 ['Danıştay Başkanlığı', 'Adalet Bakanlığı Personel Genel Müdürlüğü', 'Hâkimler ve Savcılar Yüksek Kurulu Başkanlığı', 'İdari Dava Daireleri Kurulu Başkanlığı'],
 '2576 sayılı Kanun m. 10 uyarınca mahkeme başkanları her takvim yılı sonunda mahkemelerindeki işlerin durumu ve yürütülmesindeki aksaklıkların sebepleri hakkında bölge idare mahkemesi başkanlığına rapor verir ve gerekli gördükleri tedbirleri bildirir.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 12', [('2576', '12')],
 'Her mahkemede bir yazı işleri müdürlüğü kurulur. Adalet Bakanlığınca gerekli görülen yerlerde ayrıca idari, mali ve teknik işlerle ilgili müdürlükler kurulur. Her müdürlükte bir müdür ile yeteri kadar memur bulunur.',
 T + 'idare ve vergi mahkemelerinde müdürlüklerin kurulması ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Her mahkemede bir yazı işleri müdürlüğü kurulur; Adalet Bakanlığınca gerekli görülen yerlerde ayrıca idarî, malî ve teknik işlerle ilgili müdürlükler kurulur.'],
 ['Her mahkemede yazı işleri, idarî işler ve malî işler müdürlüklerinin üçü de zorunlu olarak kurulur.', 'Yazı işleri müdürlüğü yalnızca bölge idare mahkemelerinde kurulur.', 'İdarî, malî ve teknik işlerle ilgili müdürlükleri Danıştay Başkanlığı kurar.', 'Her mahkemede yazı işleri müdürlüğü yerine Cumhuriyet başsavcılığı kurulur.'],
 '2576 sayılı Kanun m. 12 uyarınca her mahkemede bir yazı işleri müdürlüğü kurulur; Adalet Bakanlığınca gerekli görülen yerlerde ayrıca idarî, malî ve teknik işlerle ilgili müdürlükler kurulur ve her müdürlükte bir müdür ile yeterli sayıda memur bulunur.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 14', [('2576', '14')],
 'Bölge idare mahkemeleri, idare mahkemeleri ve vergi mahkemelerinin idari işleri ile kalem hizmetlerinin yürütülmesi usul ve esasları Adalet Bakanlığınca çıkarılacak bir yönetmelikte gösterilir.',
 T + 'bölge idare mahkemeleri, idare mahkemeleri ve vergi mahkemelerinin idarî işleri ile kalem hizmetlerinin yürütülmesi usul ve esasları hangi düzenlemede gösterilir?\n**Bu düzenleme aşağıdakilerden hangisidir?**',
 ['Adalet Bakanlığınca çıkarılacak bir yönetmelik'],
 ['Danıştay Başkanlığınca çıkarılacak bir yönerge', 'Hâkimler ve Savcılar Yüksek Kurulunca çıkarılacak bir tebliğ', 'Cumhurbaşkanlığı genelgesi', 'İçişleri Bakanlığınca çıkarılacak bir yönetmelik'],
 '2576 sayılı Kanun m. 14 uyarınca bu mahkemelerin idarî işleri ile kalem hizmetlerinin yürütülmesi usul ve esasları Adalet Bakanlığınca çıkarılacak bir yönetmelikte gösterilir.'))

# =================== yargi:komisyon-orgut (2576 kısmı) ===================
b = 'yargi:komisyon-orgut'
L.append(Q(K, b, 'zor', 'madde', '2576 s.K. m. 3/G', [('2576', '3/G')],
 'Komisyon, bölge idare mahkemesi başkanının başkanlığında, Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenen iki asıl üyeden oluşur. Hâkimler ve Savcılar Yüksek Kurulu ayrıca daire başkan veya üyeleri arasından iki yedek üye belirler.',
 T + 'bölge idare mahkemesi adalet komisyonunun oluşumu ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Komisyon, bölge idare mahkemesi başkanının başkanlığında, Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenen iki asıl üyeden oluşur.'],
 ['Komisyon, bölge idare mahkemesi başkanının başkanlığında, Adalet Bakanlığınca belirlenen üç asıl üyeden oluşur.', 'Komisyon, Cumhuriyet başsavcısının başkanlığında iki daire üyesi ile bölge idare mahkemesi başkanından oluşur.', 'Komisyon, bölge idare mahkemesi başkanı ile bütün daire başkanlarından oluşur.', 'Komisyon, Danıştay Başkanlar Kurulunca belirlenen dört üyeden oluşur.'],
 '2576 sayılı Kanun m. 3/G-2 uyarınca bölge idare mahkemesi adalet komisyonu, bölge idare mahkemesi başkanının başkanlığında, Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenen iki asıl üyeden oluşur; ayrıca iki yedek üye belirlenir.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 3/G', [('2576', '3/G')],
 'Komisyon eksiksiz toplanır ve çoğunlukla karar verir. Bölge idare mahkemesi adalet komisyonu, 24/2/1983 tarihli ve 2802 sayılı Hâkimler ve Savcılar Kanununun 114 ve 115 inci maddelerinde belirtilen görevler ile diğer kanunlarla verilen görevleri yerine getirir.',
 T + 'bölge idare mahkemesi adalet komisyonunun toplanma ve karar usulü ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Komisyon eksiksiz toplanır ve çoğunlukla karar verir.'],
 ['Komisyon üye tamsayısının üçte ikisiyle toplanır ve oybirliğiyle karar verir.', 'Komisyon üye tamsayısının en az yarısıyla toplanır ve başkanın oyuyla karar verir.', 'Komisyon yalnızca başkanın çağrısıyla toplanır ve kararlar başkanın onayına bağlıdır.', 'Komisyon eksiksiz toplanır ve oybirliğiyle karar verir.'],
 '2576 sayılı Kanun m. 3/G-3 uyarınca bölge idare mahkemesi adalet komisyonu eksiksiz toplanır ve çoğunlukla karar verir.'))

L.append(Q(K, b, 'orta', 'madde', '2576 s.K. m. 3/H', [('2576', '3/H')],
 'Bölge idare mahkemesi başkanlığında, dairelerinde ve adalet komisyonunda yeterli sayıda yazı işleri müdürlüğü ve idari işler müdürlüğü ile ihtiyaç duyulan diğer müdürlükler kurulur. Her müdürlükte bir müdür ile yeterli sayıda memur bulunur.',
 T + 'bölge idare mahkemesi başkanlığında, dairelerinde ve adalet komisyonunda kurulan müdürlükler ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Yeterli sayıda yazı işleri müdürlüğü ve idarî işler müdürlüğü ile ihtiyaç duyulan diğer müdürlükler kurulur; her müdürlükte bir müdür ile yeterli sayıda memur bulunur.'],
 ['Yalnızca bir yazı işleri müdürlüğü kurulur ve bunun dışında hiçbir müdürlük kurulamaz; müdürlükte memur bulunmaz.', 'Müdürlükler yalnızca Danıştay Başkanlığının önerisiyle ve Hâkimler ve Savcılar Yüksek Kurulunun onayıyla kurulabilir.', 'Müdürlükler yalnızca bölge idare mahkemesi başkanlığında kurulur, dairelerde ve adalet komisyonunda kurulmaz.', 'Yeterli sayıda yazı işleri müdürlüğü kurulur; her müdürlükte iki müdür ile bir memur bulunur.'],
 '2576 sayılı Kanun m. 3/H uyarınca bölge idare mahkemesi başkanlığında, dairelerinde ve adalet komisyonunda yeterli sayıda yazı işleri müdürlüğü ve idarî işler müdürlüğü ile ihtiyaç duyulan diğer müdürlükler kurulur.'))

if __name__ == '__main__':
    print(len(L), 'soru')
    for h in HATALAR: print('HATA', h)
    print('toplam', kaydet(L))
