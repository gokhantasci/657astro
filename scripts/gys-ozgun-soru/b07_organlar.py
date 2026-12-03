import yapi
yapi.TAG = 'b07'
from yapi import *
L = []
K = '2709'
T = 'T.C. Anayasası’na göre, '
def O(*a, **k):
    L.append(Q(K, 'anayasa:organlar', *a, **k))

O('kolay', 'madde', 'Anayasa m. 75', [('anayasa', '75')],
 'Türkiye Büyük Millet Meclisi genel oyla seçilen altıyüz milletvekilinden oluşur.',
 T + 'Türkiye Büyük Millet Meclisi kaç milletvekilinden oluşur?',
 ['Altıyüz'], ['Beşyüzelli', 'Beşyüz', 'Yediyüz', 'Altıyüzelli'],
 'Anayasa m. 75 uyarınca Türkiye Büyük Millet Meclisi genel oyla seçilen altıyüz milletvekilinden oluşur.')

O('kolay', 'madde', 'Anayasa m. 77', [('anayasa', '77')],
 'Türkiye Büyük Millet Meclisi ve Cumhurbaşkanlığı seçimleri beş yılda bir aynı günde yapılır.',
 T + 'Türkiye Büyük Millet Meclisi ve Cumhurbaşkanlığı seçimleri kaç yılda bir yapılır?',
 ['Beş yılda bir, aynı günde'], ['Dört yılda bir, aynı günde', 'Beş yılda bir, farklı günlerde', 'Altı yılda bir, aynı günde', 'Yedi yılda bir, farklı günlerde'],
 'Anayasa m. 77 uyarınca Türkiye Büyük Millet Meclisi ve Cumhurbaşkanlığı seçimleri beş yılda bir aynı günde yapılır.')

O('orta', 'madde', 'Anayasa m. 76', [('anayasa', '76')],
 'Onsekiz yaşını dolduran her Türk milletvekili seçilebilir.',
 T + 'milletvekili seçilebilmek için gereken asgari yaş aşağıdakilerden hangisidir?',
 ['Onsekiz'], ['Yirmi bir', 'Yirmi beş', 'Otuz', 'Kırk'],
 'Anayasa m. 76 uyarınca onsekiz yaşını dolduran her Türk milletvekili seçilebilir.')

O('orta', 'madde', 'Anayasa m. 78', [('anayasa', '78')],
 'Savaş sebebiyle yeni seçimlerin yapılmasına imkan görülmezse, Türkiye Büyük Millet Meclisi, seçimlerin bir yıl geriye bırakılmasına karar verebilir.',
 T + 'savaş sebebiyle yeni seçimlerin yapılmasına imkân görülmemesi hâlinde seçimlerin geriye bırakılmasına ilişkin aşağıdakilerden hangisi doğrudur?',
 ['Türkiye Büyük Millet Meclisi seçimlerin bir yıl geriye bırakılmasına karar verebilir.'],
 ['Cumhurbaşkanı seçimlerin altı ay geriye bırakılmasına tek başına karar verebilir.', 'Yüksek Seçim Kurulu seçimlerin iki yıl geriye bırakılmasına karar verebilir.', 'Seçimler hiçbir hâlde geriye bırakılamaz.', 'Anayasa Mahkemesi seçimlerin bir yıl geriye bırakılmasına karar verebilir.'],
 'Anayasa m. 78 uyarınca savaş sebebiyle yeni seçimlerin yapılmasına imkân görülmezse Türkiye Büyük Millet Meclisi seçimlerin bir yıl geriye bırakılmasına karar verebilir.')

O('orta', 'madde', 'Anayasa m. 87', [('anayasa', '87')],
 'para basılmasına ve savaş ilânına karar vermek / Türkiye Büyük Millet Meclisi üye tamsayısının beşte üç çoğunluğunun kararı ile genel ve özel af ilânına karar vermek',
 T + 'Türkiye Büyük Millet Meclisinin görev ve yetkilerine ilişkin;\nI. Para basılmasına karar vermek\nII. Savaş ilânına karar vermek\nIII. Üye tamsayısının beşte üç çoğunluğunun kararı ile genel ve özel af ilânına karar vermek\nIV. Olağanüstü hâl ilânına tek başına karar vermek\n**yukarıdakilerden hangileri bu görev ve yetkiler arasındadır?**',
 ['I, II ve III'], ['I ve II', 'II ve IV', 'I, III ve IV', 'I, II, III ve IV'],
 'Anayasa m. 87 uyarınca Meclis para basılmasına ve savaş ilânına karar verir; üye tamsayısının beşte üç çoğunluğuyla genel ve özel af ilânına karar verir (I, II ve III). Tek başına olağanüstü hâl ilânı Meclisin görevi olarak sayılmamıştır (IV).')

O('orta', 'madde', 'Anayasa m. 101', [('anayasa', '101')],
 'Cumhurbaşkanının görev süresi beş yıldır. Bir kimse en fazla iki defa Cumhurbaşkanı seçilebilir.',
 T + 'Cumhurbaşkanının görev süresi ve bir kimsenin en fazla kaç defa Cumhurbaşkanı seçilebileceği aşağıdakilerden hangisinde doğru verilmiştir?',
 ['Beş yıl; en fazla iki defa'], ['Dört yıl; en fazla iki defa', 'Beş yıl; en fazla üç defa', 'Yedi yıl; yalnızca bir defa', 'Altı yıl; en fazla üç defa'],
 'Anayasa m. 101 uyarınca Cumhurbaşkanının görev süresi beş yıldır ve bir kimse en fazla iki defa Cumhurbaşkanı seçilebilir.')

O('orta', 'madde', 'Anayasa m. 101', [('anayasa', '101')],
 'Cumhurbaşkanı, kırk yaşını doldurmuş, yükseköğrenim yapmış, milletvekili seçilme yeterliliğine sahip Türk vatandaşları arasından, doğrudan halk tarafından seçilir.',
 T + 'Cumhurbaşkanı adaylarında aranan nitelikler arasında aşağıdakilerden hangisi __bulunmaz__?',
 ['Ağır ceza mahkemesinde hâkimlik yapmış olmak'],
 ['Kırk yaşını doldurmuş olmak', 'Yükseköğrenim yapmış olmak', 'Milletvekili seçilme yeterliliğine sahip olmak', 'Türk vatandaşı olmak'],
 'Anayasa m. 101 uyarınca Cumhurbaşkanı kırk yaşını doldurmuş, yükseköğrenim yapmış, milletvekili seçilme yeterliliğine sahip Türk vatandaşları arasından doğrudan halk tarafından seçilir. Hâkimlik yapmış olmak şart değildir.')

O('kolay', 'madde', 'Anayasa m. 104', [('anayasa', '104')],
 'Cumhurbaşkanı Devletin başıdır. Yürütme yetkisi Cumhurbaşkanına aittir.',
 T + 'yürütme yetkisi aşağıdakilerden hangisine aittir?',
 ['Cumhurbaşkanına'], ['Türkiye Büyük Millet Meclisi Başkanına', 'Başbakana', 'Bakanlar Kuruluna', 'Anayasa Mahkemesi Başkanına'],
 'Anayasa m. 104 uyarınca Cumhurbaşkanı Devletin başıdır ve yürütme yetkisi Cumhurbaşkanına aittir.')

O('orta', 'madde', 'Anayasa m. 106', [('anayasa', '106')],
 'Cumhurbaşkanlığı makamının herhangi bir nedenle boşalması halinde, kırkbeş gün içinde Cumhurbaşkanı seçimi yapılır. Yenisi seçilene kadar Cumhurbaşkanı yardımcısı Cumhurbaşkanlığına vekâlet eder',
 T + 'Cumhurbaşkanlığı makamının herhangi bir nedenle boşalması hâlinde Cumhurbaşkanı seçimi kaç gün içinde yapılır?',
 ['Kırkbeş gün'], ['Otuz gün', 'Altmış gün', 'Doksan gün', 'Yüz yirmi gün'],
 'Anayasa m. 106 uyarınca makam boşalırsa kırkbeş gün içinde Cumhurbaşkanı seçimi yapılır; yenisi seçilene kadar Cumhurbaşkanı yardımcısı Cumhurbaşkanlığına vekâlet eder.')

O('zor', 'madde', 'Anayasa m. 116', [('anayasa', '116')],
 'Türkiye Büyük Millet Meclisi, üye tamsayısının beşte üç çoğunluğuyla seçimlerin yenilenmesine karar verebilir. Bu halde Türkiye Büyük Millet Meclisi genel seçimi ile Cumhurbaşkanlığı seçimi birlikte yapılır.',
 T + 'Türkiye Büyük Millet Meclisinin seçimlerin yenilenmesine karar verebilmesi için aranan çoğunluk aşağıdakilerden hangisidir?',
 ['Üye tamsayısının beşte üç çoğunluğu'], ['Üye tamsayısının salt çoğunluğu', 'Üye tamsayısının üçte iki çoğunluğu', 'Toplantıya katılanların salt çoğunluğu', 'Üye tamsayısının dörtte üç çoğunluğu'],
 'Anayasa m. 116 uyarınca Meclis, üye tamsayısının beşte üç çoğunluğuyla seçimlerin yenilenmesine karar verebilir; bu hâlde Meclis genel seçimi ile Cumhurbaşkanlığı seçimi birlikte yapılır.')

O('orta', 'madde', 'Anayasa m. 138', [('anayasa', '138')],
 'Hiçbir organ, makam, merci veya kişi, yargı yetkisinin kullanılmasında mahkemelere ve hakimlere emir ve talimat veremez; genelge gönderemez; tavsiye ve telkinde bulunamaz.',
 T + 'yargı yetkisinin kullanılmasında mahkemelere ve hâkimlere ilişkin aşağıdakilerden hangisi doğrudur?',
 ['Hiçbir organ, makam, merci veya kişi emir ve talimat veremez, genelge gönderemez, tavsiye ve telkinde bulunamaz.'],
 ['Yürütme organı yalnızca tavsiyede bulunabilir.', 'Adalet Bakanı genelge gönderebilir.', 'Yasama organı görülmekte olan dava hakkında soru sorabilir.', 'Cumhurbaşkanı mahkemelere talimat verebilir.'],
 'Anayasa m. 138 uyarınca hiçbir organ, makam, merci veya kişi yargı yetkisinin kullanılmasında mahkemelere ve hâkimlere emir ve talimat veremez, genelge gönderemez, tavsiye ve telkinde bulunamaz.')

O('orta', 'madde', 'Anayasa m. 139', [('anayasa', '139')],
 'Hakimler ve savcılar azlolunamaz, kendileri istemedikçe Anayasada gösterilen yaştan önce emekliye ayrılamaz',
 T + 'hâkimler ve savcıların teminatına ilişkin aşağıdakilerden hangisi doğrudur?',
 ['Kendileri istemedikçe Anayasada gösterilen yaştan önce emekliye ayrılamazlar.'],
 ['Görevlerinden Adalet Bakanı tarafından azledilebilirler.', 'Bir mahkemenin kaldırılması hâlinde özlük haklarından yoksun kılınabilirler.', 'Kadronun kaldırılması hâlinde aylıkları kesilebilir.', 'Cumhurbaşkanı kararıyla emekliye sevk edilebilirler.'],
 'Anayasa m. 139 uyarınca hâkimler ve savcılar azlolunamaz; kendileri istemedikçe Anayasada gösterilen yaştan önce emekliye ayrılamaz; bir mahkemenin veya kadronun kaldırılması sebebiyle de olsa aylık, ödenek ve diğer özlük haklarından yoksun kılınamaz.')

O('orta', 'madde', 'Anayasa m. 141', [('anayasa', '141')],
 'Mahkemelerde duruşmalar herkese açıktır. / Bütün mahkemelerin her türlü kararları gerekçeli olarak yazılır.',
 T + 'mahkemelerin çalışma esaslarına ilişkin;\nI. Duruşmalar herkese açıktır.\nII. Bütün mahkemelerin her türlü kararları gerekçeli olarak yazılır.\nIII. Kararlar yalnızca hüküm fıkrası yazılarak verilir.\nIV. Duruşmalar kural olarak kapalı yapılır.\n**yargılarından hangileri doğrudur?**',
 ['I ve II'], ['I ve III', 'II ve IV', 'III ve IV', 'I, II ve III'],
 'Anayasa m. 141 uyarınca mahkemelerde duruşmalar herkese açıktır (I) ve bütün mahkemelerin her türlü kararları gerekçeli olarak yazılır (II). Kararların yalnızca hüküm fıkrasıyla verilmesi (III) ve duruşmaların kural olarak kapalı yapılması (IV) Anayasaya aykırıdır.')

O('orta', 'madde', 'Anayasa m. 142', [('anayasa', '142')],
 'Disiplin mahkemeleri dışında askerî mahkemeler kurulamaz.',
 T + 'askerî mahkemelere ilişkin olarak aşağıdakilerden hangisi doğrudur?',
 ['Disiplin mahkemeleri dışında askerî mahkemeler kurulamaz.'],
 ['Barış zamanında da her tür davaya bakmak üzere askerî mahkemeler kurulabilir.', 'Askerî mahkemeler yalnızca Cumhurbaşkanı kararıyla kurulabilir.', 'Askerî mahkemelerin kurulması tamamen yasaktır, savaş hâlinde de kurulamaz.', 'Askerî mahkemeler sivillerin yargılanması için kurulabilir.'],
 'Anayasa m. 142 uyarınca disiplin mahkemeleri dışında askerî mahkemeler kurulamaz; ancak savaş hâlinde asker kişilerin görevleriyle ilgili işledikleri suçlara ait davalara bakmakla görevli askerî mahkemeler kurulabilir.')

O('kolay', 'madde', 'Anayasa m. 146', [('anayasa', '146')],
 'Anayasa Mahkemesi onbeş üyeden kurulur.',
 T + 'Anayasa Mahkemesi kaç üyeden kurulur?',
 ['Onbeş'], ['Onbir', 'Onüç', 'Onyedi', 'Yirmi'],
 'Anayasa m. 146 uyarınca Anayasa Mahkemesi onbeş üyeden kurulur.')

O('orta', 'madde', 'Anayasa m. 153', [('anayasa', '153')],
 'Anayasa Mahkemesinin kararları kesindir. İptal kararları gerekçesi yazılmadan açıklanamaz.',
 T + 'Anayasa Mahkemesi kararlarına ilişkin aşağıdakilerden hangisi doğrudur?',
 ['Kararları kesindir; iptal kararları gerekçesi yazılmadan açıklanamaz.'],
 ['Kararlarına karşı Yargıtayda temyiz yoluna gidilebilir.', 'İptal kararları gerekçesi sonradan yazılmak üzere açıklanabilir.', 'Kararları Türkiye Büyük Millet Meclisinin onayıyla kesinleşir.', 'İptal kararları yalnızca Resmî Gazetede yayımlanmasıyla gerekçelendirilir.'],
 'Anayasa m. 153 uyarınca Anayasa Mahkemesinin kararları kesindir ve iptal kararları gerekçesi yazılmadan açıklanamaz.')

O('orta', 'madde', 'Anayasa m. 159', [('anayasa', '159')],
 'Kurulun Başkanı Adalet Bakanıdır. Adalet Bakanlığı Müsteşarı Kurulun tabiî üyesidir.',
 T + 'Hâkimler ve Savcılar Kurulunun Başkanı aşağıdakilerden hangisidir?',
 ['Adalet Bakanı'], ['Yargıtay Birinci Başkanı', 'Danıştay Başkanı', 'Anayasa Mahkemesi Başkanı', 'Adalet Bakanlığı Müsteşarı'],
 'Anayasa m. 159 uyarınca Kurulun Başkanı Adalet Bakanıdır; Adalet Bakanlığı Müsteşarı ise Kurulun tabiî üyesidir.')

O('zor', 'madde', 'Anayasa m. 160', [('anayasa', '160')],
 'Sayıştayın kesin hükümleri hakkında ilgililer yazılı bildirim tarihinden itibaren onbeş gün içinde bir kereye mahsus olmak üzere karar düzeltilmesi isteminde bulunabilirler.',
 T + 'Sayıştayın kesin hükümleri hakkında ilgililer, yazılı bildirim tarihinden itibaren kaç gün içinde bir kereye mahsus olmak üzere karar düzeltilmesi isteminde bulunabilir?',
 ['Onbeş gün'], ['Yedi gün', 'Otuz gün', 'Kırk beş gün', 'Altmış gün'],
 'Anayasa m. 160 uyarınca Sayıştayın kesin hükümleri hakkında ilgililer yazılı bildirim tarihinden itibaren onbeş gün içinde bir kereye mahsus olmak üzere karar düzeltilmesi isteminde bulunabilirler.')

kaydet(L)
