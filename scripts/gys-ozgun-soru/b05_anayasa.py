import yapi
yapi.TAG = 'b05'
from yapi import *
L = []
K = '2709'
T = 'T.C. Anayasası’na göre, '

def G(*a, **k):
    L.append(Q(K, 'anayasa:genel-esaslar', *a, **k))
def H(*a, **k):
    L.append(Q(K, 'anayasa:temel', *a, **k))

# ---------------- genel esaslar ----------------
G('kolay', 'madde', 'Anayasa m. 1', [('anayasa', '1')],
 'Türkiye Devleti bir Cumhuriyettir.',
 T + 'Türkiye Devletinin şekli aşağıdakilerden hangisidir?',
 ['Cumhuriyet'],
 ['Meşrutî monarşi', 'Federal devlet', 'Konfederasyon', 'Teokratik devlet'],
 'Anayasa m. 1 uyarınca Türkiye Devleti bir Cumhuriyettir.')

G('orta', 'madde', 'Anayasa m. 2', [('anayasa', '2')],
 'Türkiye Cumhuriyeti, toplumun huzuru, milli dayanışma ve adalet anlayışı içinde, insan haklarına saygılı, Atatürk milliyetçiliğine bağlı, başlangıçta belirtilen temel ilkelere dayanan, demokratik, laik ve sosyal bir hukuk Devletidir.',
 T + 'Türkiye Cumhuriyetinin nitelikleri arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Federal bir yapıda olması', 'Kalkınmacı bir devlet olması'],
 ['İnsan haklarına saygılı olması', 'Atatürk milliyetçiliğine bağlı olması', 'Demokratik olması', 'Laik olması', 'Sosyal bir hukuk Devleti olması'],
 'Anayasa m. 2 uyarınca Türkiye Cumhuriyeti insan haklarına saygılı, Atatürk milliyetçiliğine bağlı, başlangıçta belirtilen temel ilkelere dayanan, demokratik, laik ve sosyal bir hukuk Devletidir. Federal yapı ve kalkınmacı devlet nitelemesi bu maddede yer almaz.')

G('orta', 'madde', 'Anayasa m. 3', [('anayasa', '3')],
 'Türkiye Devleti, ülkesi ve milletiyle bölünmez bir bütündür. Dili Türkçedir. Bayrağı, şekli kanununda belirtilen, beyaz ay yıldızlı al bayraktır. Milli marşı "İstiklal Marşı"dır. Başkenti Ankara\'dır.',
 T + 'Türkiye Devletinin bütünlüğü, resmî dili, bayrağı, millî marşı ve başkentine ilişkin;\nI. Türkiye Devleti, ülkesi ve milletiyle bölünmez bir bütündür.\nII. Devletin dili Türkçedir.\nIII. Bayrağı, şekli kanununda belirtilen, beyaz ay yıldızlı al bayraktır.\nIV. Başkenti İstanbul’dur.\n**yargılarından hangileri doğrudur?**',
 ['I, II ve III'],
 ['I ve II', 'II ve IV', 'I, III ve IV', 'I, II, III ve IV'],
 'Anayasa m. 3 uyarınca Türkiye Devleti ülkesi ve milletiyle bölünmez bir bütündür, dili Türkçedir ve bayrağı beyaz ay yıldızlı al bayraktır (I, II ve III doğru). Başkent Ankara’dır, İstanbul değildir (IV yanlış).')

G('orta', 'madde', 'Anayasa m. 4', [('anayasa', '4')],
 'Anayasanın 1 inci maddesindeki Devletin şeklinin Cumhuriyet olduğu hakkındaki hüküm ile, 2 nci maddesindeki Cumhuriyetin nitelikleri ve 3 üncü maddesi hükümleri değiştirilemez ve değiştirilmesi teklif edilemez.',
 T + 'Devletin şeklinin Cumhuriyet olduğu hakkındaki hüküm, Cumhuriyetin nitelikleri ve Devletin bütünlüğü, resmî dili, bayrağı, millî marşı ve başkentine ilişkin hükümler ile ilgili;\n**aşağıdakilerden hangisi doğrudur?**',
 ['Bu hükümler değiştirilemez ve değiştirilmesi teklif edilemez.'],
 ['Bu hükümler yalnızca halkoylamasıyla değiştirilebilir.', 'Bu hükümler Türkiye Büyük Millet Meclisi üye tamsayısının beşte üç çoğunluğuyla değiştirilebilir.', 'Bu hükümler değiştirilebilir; ancak değiştirilmesi teklif edilemez.', 'Bu hükümler Cumhurbaşkanının onayıyla değiştirilebilir.'],
 'Anayasa m. 4 uyarınca 1. maddedeki Devletin şekli, 2. maddedeki Cumhuriyetin nitelikleri ve 3. madde hükümleri değiştirilemez ve değiştirilmesi teklif edilemez.')

G('orta', 'madde', 'Anayasa m. 5', [('anayasa', '5')],
 'Devletin temel amaç ve görevleri, Türk milletinin bağımsızlığını ve bütünlüğünü, ülkenin bölünmezliğini, Cumhuriyeti ve demokrasiyi korumak, kişilerin ve toplumun refah, huzur ve mutluluğunu sağlamak / insanın maddi ve manevi varlığının gelişmesi için gerekli şartları hazırlamaya çalışmaktır.',
 T + 'Devletin temel amaç ve görevleri arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Siyasal partilerin kuruluşunu denetlemek', 'Bütçe kanunu tekliflerini görüşmek ve kabul etmek', 'Türk Silahlı Kuvvetlerinin harp gücünü artırmak'],
 ['Türk milletinin bağımsızlığını ve bütünlüğünü, ülkenin bölünmezliğini korumak', 'Cumhuriyeti ve demokrasiyi korumak', 'Kişilerin ve toplumun refah, huzur ve mutluluğunu sağlamak', 'İnsanın maddî ve manevî varlığının gelişmesi için gerekli şartları hazırlamaya çalışmak'],
 'Anayasa m. 5 uyarınca Devletin temel amaç ve görevleri Türk milletinin bağımsızlığını ve bütünlüğünü, ülkenin bölünmezliğini, Cumhuriyeti ve demokrasiyi korumak, kişilerin ve toplumun refah, huzur ve mutluluğunu sağlamak ve insanın maddî ve manevî varlığının gelişmesi için gerekli şartları hazırlamaya çalışmaktır.')

G('orta', 'madde', 'Anayasa m. 6', [('anayasa', '6')],
 'Egemenlik, kayıtsız şartsız Milletindir. / Egemenliğin kullanılması, hiçbir surette hiçbir kişiye, zümreye veya sınıfa bırakılamaz. Hiçbir kimse veya organ kaynağını Anayasadan almayan bir Devlet yetkisi kullanamaz.',
 T + 'egemenliğin kullanılması ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Egemenliğin kullanılması hiçbir surette hiçbir kişiye, zümreye veya sınıfa bırakılamaz.'],
 ['Egemenliğin kullanılması Cumhurbaşkanına devredilebilir.', 'Egemenliğin kullanılması belirli bir zümreye kanunla bırakılabilir.', 'Egemenlik, Türkiye Büyük Millet Meclisi üyelerinin ortak mülküdür.', 'Egemenliğin kullanılması, olağanüstü hâllerde kayıtsız şartsız bir kişiye bırakılabilir.'],
 'Anayasa m. 6 uyarınca egemenlik kayıtsız şartsız Milletindir; kullanılması hiçbir surette hiçbir kişiye, zümreye veya sınıfa bırakılamaz ve hiçbir kimse veya organ kaynağını Anayasadan almayan bir Devlet yetkisi kullanamaz.')

G('orta', 'capraz-madde', 'Anayasa m. 7, m. 8, m. 9', [('anayasa', '7'), ('anayasa', '8'), ('anayasa', '9')],
 'Yasama yetkisi Türk Milleti adına Türkiye Büyük Millet Meclisinindir. Bu yetki devredilemez. / Yürütme yetkisi ve görevi, Cumhurbaşkanı tarafından, Anayasaya ve kanunlara uygun olarak kullanılır ve yerine getirilir. / Yargı yetkisi, Türk Milleti adına bağımsız ve tarafsız mahkemelerce kullanılır.',
 T + 'yasama, yürütme ve yargı yetkilerine ilişkin;\nI. Yasama yetkisi Türk Milleti adına Türkiye Büyük Millet Meclisinindir ve devredilemez.\nII. Yürütme yetkisi ve görevi Cumhurbaşkanı tarafından Anayasaya ve kanunlara uygun olarak kullanılır.\nIII. Yargı yetkisi Türk Milleti adına bağımsız ve tarafsız mahkemelerce kullanılır.\nIV. Yargı yetkisi Cumhurbaşkanı adına kullanılır.\n**yargılarından hangileri doğrudur?**',
 ['I, II ve III'],
 ['I ve II', 'I, II ve IV', 'II ve III', 'III ve IV'],
 'Anayasa m. 7 uyarınca yasama yetkisi devredilemez biçimde TBMM’nindir (I doğru); m. 8 uyarınca yürütme yetkisi Cumhurbaşkanı tarafından kullanılır (II doğru); m. 9 uyarınca yargı yetkisi Türk Milleti adına bağımsız ve tarafsız mahkemelerce kullanılır (III doğru, IV yanlış).')

G('orta', 'madde', 'Anayasa m. 10', [('anayasa', '10')],
 'Hiçbir kişiye, aileye, zümreye veya sınıfa imtiyaz tanınamaz. / Çocuklar, yaşlılar, özürlüler, harp ve vazife şehitlerinin dul ve yetimleri ile malul ve gaziler için alınacak tedbirler eşitlik ilkesine aykırı sayılmaz.',
 T + 'kanun önünde eşitlik ilkesi ile ilgili aşağıdakilerden hangisi __yanlıştır__?',
 ['Belirli bir aileye veya zümreye kanunla imtiyaz tanınabilir.'],
 ['Herkes kanun önünde eşittir.', 'Kadınlar ve erkekler eşit haklara sahiptir.', 'Çocuklar, yaşlılar ve özürlüler için alınacak tedbirler eşitlik ilkesine aykırı sayılmaz.', 'Devlet organları ve idare makamları bütün işlemlerinde kanun önünde eşitlik ilkesine uygun hareket etmek zorundadır.'],
 'Anayasa m. 10 uyarınca hiçbir kişiye, aileye, zümreye veya sınıfa imtiyaz tanınamaz; bu nedenle belirli bir aileye veya zümreye imtiyaz tanınabileceği ifadesi yanlıştır.')

G('orta', 'madde', 'Anayasa m. 11', [('anayasa', '11')],
 'Anayasa hükümleri, yasama, yürütme ve yargı organlarını, idare makamlarını ve diğer kuruluş ve kişileri bağlayan temel hukuk kurallarıdır. Kanunlar Anayasaya aykırı olamaz.',
 T + 'Anayasanın bağlayıcılığı ve üstünlüğü ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Anayasa hükümleri yasama, yürütme ve yargı organlarını, idare makamlarını ve diğer kuruluş ve kişileri bağlayan temel hukuk kurallarıdır.'],
 ['Anayasa hükümleri yalnızca yasama organını bağlayan yol gösterici ilkelerdir.', 'Kanunlar, Türkiye Büyük Millet Meclisinde oy çokluğuyla kabul edildiğinde Anayasaya aykırı olabilir.', 'Anayasa hükümleri yalnızca idare makamlarını ve kamu görevlilerini bağlar.', 'Anayasa hükümleri, Cumhurbaşkanı kararnameleri karşısında üstünlük taşımaz.'],
 'Anayasa m. 11 uyarınca Anayasa hükümleri yasama, yürütme ve yargı organlarını, idare makamlarını ve diğer kuruluş ve kişileri bağlayan temel hukuk kurallarıdır; kanunlar Anayasaya aykırı olamaz.')

# ---------------- temel hak ve ödevler ----------------
H('orta', 'madde', 'Anayasa m. 13', [('anayasa', '13')],
 'Temel hak ve hürriyetler, özlerine dokunulmaksızın yalnızca Anayasanın ilgili maddelerinde belirtilen sebeplere bağlı olarak ve ancak kanunla sınırlanabilir. Bu sınırlamalar, Anayasanın sözüne ve ruhuna, demokratik toplum düzeninin ve lâik Cumhuriyetin gereklerine ve ölçülülük ilkesine aykırı olamaz.',
 T + 'temel hak ve hürriyetler, özlerine dokunulmaksızın yalnızca Anayasanın ilgili maddelerinde belirtilen sebeplere bağlı olarak ve ancak - - - - sınırlanabilir.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
 ['kanunla'],
 ['Cumhurbaşkanlığı kararnamesiyle', 'yönetmelikle', 'mahkeme kararıyla', 'Bakanlar Kurulu kararıyla'],
 'Anayasa m. 13 uyarınca temel hak ve hürriyetler, özlerine dokunulmaksızın yalnızca Anayasanın ilgili maddelerinde belirtilen sebeplere bağlı olarak ve ancak kanunla sınırlanabilir.')

H('orta', 'madde', 'Anayasa m. 13', [('anayasa', '13')],
 'Bu sınırlamalar, Anayasanın sözüne ve ruhuna, demokratik toplum düzeninin ve lâik Cumhuriyetin gereklerine ve ölçülülük ilkesine aykırı olamaz.',
 T + 'temel hak ve hürriyetlere getirilecek sınırlamalar hangi ölçüte aykırı olamaz?\n**Bu sınırlamaların aykırı olamayacağı ilke aşağıdakilerden hangisidir?**',
 ['Ölçülülük ilkesi'],
 ['Kademeli yetki ilkesi', 'Yerindelik ilkesi', 'Hizmet kusuru ilkesi', 'Kamu yararının önceliği ilkesi'],
 'Anayasa m. 13 uyarınca sınırlamalar Anayasanın sözüne ve ruhuna, demokratik toplum düzeninin ve lâik Cumhuriyetin gereklerine ve ölçülülük ilkesine aykırı olamaz.')

H('zor', 'madde', 'Anayasa m. 15', [('anayasa', '15')],
 'kişinin yaşama hakkına, maddi ve manevi varlığının bütünlüğüne dokunulamaz; kimse din, vicdan, düşünce ve kanaatlerini açıklamaya zorlanamaz ve bunlardan dolayı suçlanamaz; suç ve cezalar geçmişe yürütülemez; suçluluğu mahkeme kararı ile saptanıncaya kadar kimse suçlu sayılamaz.',
 T + 'savaş, seferberlik veya olağanüstü hâllerde temel hak ve hürriyetlerin kullanılması kısmen veya tamamen durdurulabilse bile aşağıdakilerden hangisine dokunulamaz?',
 ['Suçluluğu mahkeme kararı ile saptanıncaya kadar kimsenin suçlu sayılamayacağı ilkesine'],
 ['Basın hürriyetinin sınırsız kullanımına', 'Seyahat hürriyetinin sınırsız kullanımına', 'Toplantı ve gösteri yürüyüşü düzenleme hakkının kullanılmasına', 'Konut dokunulmazlığına ilişkin güvencelere'],
 'Anayasa m. 15 uyarınca olağanüstü hâllerde de kişinin yaşama hakkına ve maddî ve manevî varlığının bütünlüğüne dokunulamaz, kimse din, vicdan, düşünce ve kanaatlerini açıklamaya zorlanamaz, suç ve cezalar geçmişe yürütülemez ve suçluluğu mahkeme kararı ile saptanıncaya kadar kimse suçlu sayılamaz. Basın, seyahat, toplantı ve konut dokunulmazlığına ilişkin güvenceler bu çekirdek içinde sayılmamıştır.')

H('orta', 'madde', 'Anayasa m. 17', [('anayasa', '17')],
 'Kimseye işkence ve eziyet yapılamaz; kimse insan haysiyetiyle bağdaşmayan bir cezaya veya muameleye tabi tutulamaz.',
 T + 'kişinin dokunulmazlığı, maddî ve manevî varlığı ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Kimseye işkence ve eziyet yapılamaz; kimse insan haysiyetiyle bağdaşmayan bir cezaya veya muameleye tabi tutulamaz.'],
 ['Kanunla yetkili kılınan hâllerde kimseye işkence yapılabilir.', 'Kişi, rızası olmadan her durumda bilimsel deneylere tabi tutulabilir.', 'Kişinin vücut bütünlüğüne yalnızca soruşturma hâllerinde dokunulamaz.', 'İnsan haysiyetiyle bağdaşmayan ceza yalnızca askerî mahkemelerce verilemez.'],
 'Anayasa m. 17 uyarınca kimseye işkence ve eziyet yapılamaz, kimse insan haysiyetiyle bağdaşmayan bir cezaya veya muameleye tabi tutulamaz; kişi rızası olmadan bilimsel ve tıbbi deneylere tabi tutulamaz.')

H('orta', 'madde', 'Anayasa m. 20, m. 21', [('anayasa', '20'), ('anayasa', '21')],
 'Yetkili merciin kararı yirmidört saat içinde görevli hâkimin onayına sunulur. Hâkim, kararını el koymadan itibaren kırksekiz saat içinde açıklar; aksi halde, el koyma kendiliğinden kalkar.',
 T + 'gecikmesinde sakınca bulunan hâllerde kanunla yetkili kılınmış merciin yazılı emriyle yapılan arama ve el koymada, yetkili merciin kararı - - - - içinde görevli hâkimin onayına sunulur; hâkim kararını el koymadan itibaren - - - - içinde açıklar, aksi hâlde el koyma kendiliğinden kalkar.\n**Boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
 ['yirmi dört saat - kırk sekiz saat'],
 ['kırk sekiz saat - yetmiş iki saat', 'on iki saat - yirmi dört saat', 'yirmi dört saat - yetmiş iki saat', 'kırk sekiz saat - yirmi dört saat'],
 'Anayasa m. 20 ve m. 21 uyarınca yetkili merciin kararı yirmi dört saat içinde görevli hâkimin onayına sunulur; hâkim kararını el koymadan itibaren kırk sekiz saat içinde açıklar, aksi hâlde el koyma kendiliğinden kalkar.')

H('zor', 'madde', 'Anayasa m. 23', [('anayasa', '23')],
 'Vatandaşın yurt dışına çıkma hürriyeti, ancak suç soruşturması veya kovuşturması sebebiyle hâkim kararına bağlı olarak sınırlanabilir. Vatandaş sınır dışı edilemez ve yurda girme hakkından yoksun bırakılamaz.',
 T + 'vatandaşın yurt dışına çıkma hürriyeti hangi sebeple ve hangi koşulla sınırlanabilir?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['Ancak suç soruşturması veya kovuşturması sebebiyle hâkim kararına bağlı olarak sınırlanabilir.'],
 ['Kamu düzeni sebebiyle valilik kararıyla sınırlanabilir.', 'Ancak kamu borcu sebebiyle idarî kararla sınırlanabilir.', 'Millî güvenlik sebebiyle Cumhurbaşkanlığı kararnamesiyle sınırlanabilir.', 'Hiçbir sebeple ve hiçbir koşulda sınırlanamaz.'],
 'Anayasa m. 23 uyarınca vatandaşın yurt dışına çıkma hürriyeti ancak suç soruşturması veya kovuşturması sebebiyle hâkim kararına bağlı olarak sınırlanabilir; vatandaş sınır dışı edilemez ve yurda girme hakkından yoksun bırakılamaz.')

H('orta', 'madde', 'Anayasa m. 28', [('anayasa', '28')],
 'Basın hürdür, sansür edilemez. Basımevi kurmak izin alma ve mali teminat yatırma şartına bağlanamaz.',
 T + 'basın hürriyeti ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Basın hürdür, sansür edilemez; basımevi kurmak izin alma ve malî teminat yatırma şartına bağlanamaz.'],
 ['Basın hürdür; ancak basımevi kurmak izin alma şartına bağlanabilir.', 'Basın hürdür; ancak olağan dönemde de sansür kanunla getirilebilir.', 'Basın hürdür; ancak basımevi kurmak malî teminat yatırma şartına bağlanabilir.', 'Basın hürriyeti Anayasa kapsamında bir temel hak olarak düzenlenmemiştir.'],
 'Anayasa m. 28 uyarınca basın hürdür ve sansür edilemez; basımevi kurmak izin alma ve malî teminat yatırma şartına bağlanamaz.')

H('orta', 'madde', 'Anayasa m. 36', [('anayasa', '36')],
 'Herkes, meşru vasıta ve yollardan faydalanmak suretiyle yargı mercileri önünde davacı veya davalı olarak iddia ve savunma ile adil yargılanma hakkına sahiptir. Hiçbir mahkeme, görev ve yetkisi içindeki davaya bakmaktan kaçınamaz.',
 T + 'hak arama hürriyeti kapsamında hiçbir mahkeme hangi konuda bir davaya bakmaktan kaçınamaz?\n**Bu konu aşağıdakilerden hangisidir?**',
 ['Görev ve yetkisi içindeki davaya bakmaktan'],
 ['Yetkisiz olduğu davaya bakmaktan', 'Taraflardan biri avukat tutmamışsa davaya bakmaktan', 'Kamu davasının açılmadığı davaya bakmaktan', 'Dava konusunun değeri düşükse davaya bakmaktan'],
 'Anayasa m. 36 uyarınca herkes adil yargılanma hakkına sahiptir ve hiçbir mahkeme görev ve yetkisi içindeki davaya bakmaktan kaçınamaz.')

H('zor', 'madde', 'Anayasa m. 38', [('anayasa', '38')],
 'Ceza ve ceza yerine geçen güvenlik tedbirleri ancak kanunla konulur. Suçluluğu hükmen sabit oluncaya kadar, kimse suçlu sayılamaz. / Ceza sorumluluğu şahsidir. / Hiç kimse, yalnızca sözleşmeden doğan bir yükümlülüğü yerine getirememesinden dolayı özgürlüğünden alıkonulamaz. / Ölüm cezası ve genel müsadere cezası verilemez.',
 T + 'suç ve cezalara ilişkin esaslarla ilgili;\nI. Ceza ve ceza yerine geçen güvenlik tedbirleri ancak kanunla konulur.\nII. Ceza sorumluluğu şahsîdir.\nIII. Sözleşmeden doğan bir yükümlülüğü yerine getirememesi nedeniyle kişi özgürlüğünden alıkonulabilir.\nIV. Genel müsadere cezası verilebilir.\n**yargılarından hangileri doğrudur?**',
 ['I ve II'],
 ['I, II ve III', 'II ve III', 'III ve IV', 'I, II ve IV'],
 'Anayasa m. 38 uyarınca ceza ve güvenlik tedbirleri ancak kanunla konulur (I doğru), ceza sorumluluğu şahsîdir (II doğru); yalnızca sözleşmeden doğan yükümlülüğü yerine getirememesi nedeniyle kimse özgürlüğünden alıkonulamaz (III yanlış) ve genel müsadere cezası verilemez (IV yanlış).')

H('zor', 'madde', 'Anayasa m. 40', [('anayasa', '40')],
 'Devlet, işlemlerinde, ilgili kişilerin hangi kanun yolları ve mercilere başvuracağını ve sürelerini belirtmek zorundadır.',
 T + 'Devlet, işlemlerinde ilgili kişilerin hangi hususları belirtmek zorundadır?\n**Devletin belirtmek zorunda olduğu hususlar aşağıdakilerden hangisidir?**',
 ['İlgili kişilerin hangi kanun yollarına ve mercilere başvuracağını ve sürelerini'],
 ['İşlemin hangi bütçe tertibinden karşılanacağını ve ödenek miktarını', 'İşlemi yapan görevlinin sicil numarasını ve unvanını', 'İşlemin hangi mevzuata göre arşivleneceğini ve saklama süresini', 'İşlemden etkilenen kişilerin yakınlarının adreslerini'],
 'Anayasa m. 40 uyarınca Devlet, işlemlerinde ilgili kişilerin hangi kanun yolları ve mercilere başvuracağını ve sürelerini belirtmek zorundadır.')

H('orta', 'madde', 'Anayasa m. 42', [('anayasa', '42')],
 'İlköğretim kız ve erkek bütün vatandaşlar için zorunludur ve Devlet okullarında parasızdır.',
 T + 'ilköğretim ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['İlköğretim kız ve erkek bütün vatandaşlar için zorunludur ve Devlet okullarında parasızdır.'],
 ['İlköğretim yalnızca erkek vatandaşlar için zorunludur ve Devlet okullarında parasızdır.', 'İlköğretim zorunludur; ancak Devlet okullarında ücretlidir.', 'İlköğretim isteğe bağlıdır ve Devlet okullarında parasızdır.', 'İlköğretim yalnızca özel okullarda yapılabilir ve parasızdır.'],
 'Anayasa m. 42 uyarınca ilköğretim kız ve erkek bütün vatandaşlar için zorunludur ve Devlet okullarında parasızdır.')

if __name__ == '__main__':
    print(len(L), 'soru')
    for h in HATALAR: print('HATA', h)
    print('toplam', kaydet(L))
