import yapi
yapi.TAG = 'b08'
from yapi import *
L = []
B = 'yargi:komisyon-orgut'
def A(*a, **k): L.append(Q('adli-yazi', B, *a, **k))
def I(*a, **k): L.append(Q('idari-yazi', B, *a, **k))
def C(*a, **k): L.append(Q('2709', B, *a, **k))
AY = 'Adli Yargı Adalet Komisyonları Yazı İşleri Yönetmeliği’ne göre, '
IY = 'İdari Yargı Adalet Komisyonları Yazı İşleri Yönetmeliği’ne göre, '

A('orta', 'madde', 'Adli yazı işleri yön. m. 70', [('adli-yazi', '70')],
  'Komisyon yazı işleri müdürlüğünde; a) Özlük kaydı, b) Karar kaydı, c) Personel nöbet kaydı, ç) Genelge ve görüş kaydı, d) Duyuru kaydı',
  AY + 'komisyon yazı işleri müdürlüğünde tutulması zorunlu kayıtlar arasında aşağıdakilerden hangisi yer alır?',
  ['Personel nöbet kaydı'], ['Mahkûmiyet ilamı kaydı', 'Taşınmaz kaydı', 'Ceza infaz kaydı', 'Vergi levhası kaydı'],
  'Adli yargı adalet komisyonları yazı işleri yönetmeliğinin 70. maddesi uyarınca özlük, karar, personel nöbet, genelge ve görüş, duyuru gibi kayıtlar tutulması zorunludur.')
A('orta', 'madde', 'Adli yazı işleri yön. m. 71', [('adli-yazi', '71')],
  'Ataması komisyonca yapılan personelin bilgilerinin tutulduğu kayıttır.',
  AY + 'ataması komisyonca yapılan personelin bilgilerinin tutulduğu kayıt aşağıdakilerden hangisidir?',
  ['Özlük kaydı'], ['Karar kaydı', 'Duyuru kaydı', 'Sınav kaydı', 'Dava işleri kaydı'],
  'Yönetmeliğin 71. maddesine göre özlük kaydı, ataması komisyonca yapılan personelin bilgilerinin tutulduğu kayıttır.')
A('orta', 'madde', 'Adli yazı işleri yön. m. 72', [('adli-yazi', '72')],
  'Komisyonca verilen kararların tarih sırasına göre tutulduğu kayıttır.',
  AY + 'komisyonca verilen kararların tarih sırasına göre tutulduğu kayıt aşağıdakilerden hangisidir?',
  ['Karar kaydı'], ['Özlük kaydı', 'Gündem kaydı', 'Hâkim bilgi kaydı', 'Bilirkişi listesi kaydı'],
  'Yönetmeliğin 72. maddesine göre karar kaydı, komisyonca verilen kararların tarih sırasına göre tutulduğu kayıttır.')
A('zor', 'madde', 'Adli yazı işleri yön. m. 79', [('adli-yazi', '79')],
  'Komisyon tarafından her yıl için oluşturulan bilirkişi listelerinin tutulduğu kayıttır.',
  AY + 'komisyon tarafından her yıl için oluşturulan bilirkişi listelerinin tutulduğu kayıt aşağıdakilerden hangisidir?',
  ['Bilirkişi listesi kaydı'], ['Sınav kaydı', 'Hâkim bilgi kaydı', 'Dava işleri kaydı', 'Duyuru kaydı'],
  'Yönetmeliğin 79. maddesine göre bilirkişi listesi kaydı, komisyon tarafından her yıl için oluşturulan bilirkişi listelerinin tutulduğu kayıttır.')
A('orta', 'madde', 'Adli yazı işleri yön. m. 80', [('adli-yazi', '80')],
  'İlk defa Devlet memurluğuna atanacaklar için yapılacak sınavlar ile görevde yükselme ve unvan değişikliği gibi sınavlara ilişkin bilgilerin tutulduğu kayıttır.',
  AY + 'ilk defa Devlet memurluğuna atanacaklar için yapılacak sınavlar ile görevde yükselme ve unvan değişikliği sınavlarına ilişkin bilgilerin tutulduğu kayıt aşağıdakilerden hangisidir?',
  ['Sınav kaydı'], ['Özlük kaydı', 'Duyuru kaydı', 'Dava işleri kaydı', 'Komisyon gündem kaydı'],
  'Yönetmeliğin 80. maddesine göre sınav kaydı bu sınavlara ilişkin bilgilerin tutulduğu kayıttır.')
A('zor', 'madde', 'Adli yazı işleri yön. m. 81', [('adli-yazi', '81')],
  'Komisyonun taraf olduğu davalara ilişkin bilgilerin tutulduğu kayıttır.',
  AY + 'komisyonun taraf olduğu davalara ilişkin bilgilerin tutulduğu kayıt aşağıdakilerden hangisidir?',
  ['Dava işleri kaydı'], ['Karar kaydı', 'Sınav kaydı', 'Duyuru kaydı', 'Personel nöbet kaydı'],
  'Yönetmeliğin 81. maddesine göre dava işleri kaydı, komisyonun taraf olduğu davalara ilişkin bilgilerin tutulduğu kayıttır.')
A('orta', 'madde', 'Adli yazı işleri yön. m. 82', [('adli-yazi', '82')],
  'Komisyon, bölge adliye mahkemesi başkanının başkanlığında, Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenen bir asıl üye ile bölge adliye mahkemesi Cumhuriyet başsavcısından oluşur.',
  AY + 'bölge adliye mahkemesi adalet komisyonu kimlerden oluşur?',
  ['Bölge adliye mahkemesi başkanı, Kurulca daire başkanları arasından belirlenen bir asıl üye ve bölge adliye mahkemesi Cumhuriyet başsavcısı'],
  ['Bölge adliye mahkemesi başkanı, iki asıl üye ve adalet müfettişi', 'Adalet Bakanı, müsteşar ve Cumhuriyet başsavcısı', 'Yargıtay daire başkanı ve il Cumhuriyet başsavcısı', 'Bölge adliye mahkemesi başkanı ve adliye saymanı'],
  'Yönetmeliğin 82. maddesi uyarınca komisyon bölge adliye mahkemesi başkanının başkanlığında, Kurulca daire başkanları arasından belirlenen bir asıl üye ile bölge adliye mahkemesi Cumhuriyet başsavcısından oluşur.')
A('kolay', 'madde', 'Adli yazı işleri yön. m. 84', [('adli-yazi', '84')],
  'Toplantı gündemi, toplantıdan en az bir gün önce üyelere dağıtılır.',
  AY + 'toplantı gündemi toplantıdan en az ne kadar önce üyelere dağıtılır?',
  ['Bir gün'], ['Üç gün', 'Yedi gün', 'Onbeş gün', 'Aynı gün'],
  'Yönetmeliğin 84. maddesine göre toplantı gündemi, toplantıdan en az bir gün önce üyelere dağıtılır.')
A('kolay', 'madde', 'Adli yazı işleri yön. m. 85', [('adli-yazi', '85')],
  'Komisyon eksiksiz olarak en az 15 günde bir defa başkan tarafından belirlenecek gün ve saatte toplanır.',
  AY + 'komisyonun eksiksiz toplanma sıklığı en az hangi aralıktadır?',
  ['Onbeş günde bir'], ['On günde bir', 'Yirmi günde bir', 'Otuz günde bir', 'Altmış günde bir'],
  'Yönetmeliğin 85. maddesine göre komisyon eksiksiz olarak en az 15 günde bir defa başkanın belirlediği gün ve saatte toplanır.')
A('orta', 'madde', 'Adli yazı işleri yön. m. 87', [('adli-yazi', '87')],
  'Başkan, önce üye hâkimin oyundan başlayarak oyları toplar ve son olarak kendi oyunu açıklar.',
  AY + 'komisyonda oyların toplanmasına ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Başkan önce üye hâkimin oyundan başlayarak oyları toplar ve son olarak kendi oyunu açıklar.'],
  ['Başkan oyunu ilk olarak açıklar ve diğer üyeler onu izler.', 'Oylama gizli yapılır.', 'Komisyon oy birliğiyle karar verir.', 'Usul konularında azınlıkta kalanlar esas hakkında oylamaya katılmaz.'],
  'Yönetmeliğin 87. maddesi uyarınca oylama açık yapılır; başkan önce üye hâkimin oyundan başlayarak oyları toplar ve son olarak kendi oyunu açıklar, komisyon oy çokluğuyla karar verir.')
A('orta', 'madde', 'Adli yazı işleri yön. m. 88', [('adli-yazi', '88')],
  'Kararlar en geç yedi gün içinde yazılır ve ilgilisine tebliğe çıkarılır.',
  AY + 'komisyon kararları en geç kaç gün içinde yazılır ve ilgilisine tebliğe çıkarılır?',
  ['Yedi gün'], ['Üç gün', 'Onbeş gün', 'Otuz gün', 'Kırk beş gün'],
  'Yönetmeliğin 88. maddesine göre kararlar en geç yedi gün içinde yazılır ve ilgilisine tebliğe çıkarılır.')
A('orta', 'madde', 'Adli yazı işleri yön. m. 221', [('adli-yazi', '221')],
  'Komisyon, ağır ceza mahkemelerinin bulunduğu yerlerde; başkanı, bir asıl ve bir yedek üyesi Kurul tarafından belirlenecek hâkimler ile o yer Cumhuriyet başsavcısından oluşur.',
  AY + 'ağır ceza mahkemelerinin bulunduğu yerlerdeki adalet komisyonu kimlerden oluşur?',
  ['Kurulca belirlenen başkan, bir asıl ve bir yedek üye hâkimler ile o yer Cumhuriyet başsavcısı'],
  ['Adalet Bakanı ve il valisi', 'Kurulca belirlenen üç asıl üye ve adliye saymanı', 'Mahkeme başkanı ve yazı işleri müdürü', 'Bölge adliye mahkemesi başkanı ve adalet müfettişi'],
  'Yönetmeliğin 221. maddesi uyarınca komisyon, başkanı, bir asıl ve bir yedek üyesi Kurul tarafından belirlenecek hâkimler ile o yer Cumhuriyet başsavcısından oluşur.')
A('kolay', 'madde', 'Adli yazı işleri yön. m. 225', [('adli-yazi', '225')],
  'Komisyon eksiksiz olarak en az 15 günde bir defa başkan tarafından belirlenecek gün ve saatte toplanır.',
  AY + 'ilk derece adalet komisyonu en az kaç günde bir defa eksiksiz olarak toplanır?',
  ['Onbeş günde bir'], ['On günde bir', 'Yirmi günde bir', 'Otuz günde bir', 'Altmış günde bir'],
  'Yönetmeliğin 225. maddesine göre komisyon eksiksiz olarak en az 15 günde bir defa toplanır; ihtiyaç hâlinde başkanın çağrısıyla her zaman toplanabilir.')
A('orta', 'madde', 'Adli yazı işleri yön. m. 227', [('adli-yazi', '227')],
  'Komisyon kararları, UYAP ortamında üyeler ve başkan tarafından imzalanıp karar kaydına işlenir.',
  AY + 'komisyon kararları nasıl imzalanıp karar kaydına işlenir?',
  ['UYAP ortamında üyeler ve başkan tarafından imzalanıp karar kaydına işlenir.'],
  ['Yalnızca başkan tarafından ıslak imzayla imzalanır.', 'Adalet Bakanlığınca imzalanır.', 'Yazı işleri müdürü tarafından tek başına imzalanır.', 'İmzalanmadan arşive kaldırılır.'],
  'Yönetmeliğin 227. maddesine göre komisyon kararları UYAP ortamında üyeler ve başkan tarafından imzalanıp karar kaydına işlenir.')
A('orta', 'madde', 'Adli yazı işleri yön. m. 228', [('adli-yazi', '228')],
  'Kararlar en geç yedi gün içinde yazılır ve ilgilisine tebliğe çıkarılır.',
  AY + 'ilk derece adalet komisyonu kararlarının en geç kaç gün içinde yazılması gerekir?',
  ['Yedi gün'], ['Beş gün', 'Onbeş gün', 'Otuz gün', 'Altmış gün'],
  'Yönetmeliğin 228. maddesi uyarınca kararlar en geç yedi gün içinde yazılır ve ilgilisine tebliğe çıkarılır.')

I('orta', 'madde', 'İdari yazı işleri yön. m. 15', [('idari-yazi', '15')],
  'Komisyon, bölge idare mahkemesi başkanının başkanlığında, Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenen iki asıl üyeden oluşur.',
  IY + 'bölge idare mahkemesi adalet komisyonu kimlerden oluşur?',
  ['Bölge idare mahkemesi başkanının başkanlığında, Kurulca daire başkanları arasından belirlenen iki asıl üyeden oluşur.'],
  ['Bölge idare mahkemesi başkanı ve Cumhuriyet başsavcısından oluşur.', 'Adalet Bakanı ve iki müsteşar yardımcısından oluşur.', 'Danıştay başkanı ve iki daire başkanından oluşur.', 'Bölge idare mahkemesi başkanı ve yazı işleri müdüründen oluşur.'],
  'İdari yargı yönetmeliğinin 15. maddesine göre komisyon, bölge idare mahkemesi başkanının başkanlığında Kurulca daire başkanları arasından belirlenen iki asıl üyeden oluşur.')
I('kolay', 'madde', 'İdari yazı işleri yön. m. 16', [('idari-yazi', '16')],
  'Toplantı gündemi, toplantıdan en az bir gün önce üyelere dağıtılır.',
  IY + 'komisyon toplantı gündemi toplantıdan en az ne kadar önce üyelere dağıtılır?',
  ['Bir gün'], ['İki gün', 'Beş gün', 'Yedi gün', 'Onbeş gün'],
  'İdari yargı yönetmeliğinin 16. maddesine göre toplantı gündemi toplantıdan en az bir gün önce üyelere dağıtılır.')
I('kolay', 'madde', 'İdari yazı işleri yön. m. 17', [('idari-yazi', '17')],
  'Komisyon eksiksiz olarak en az 15 günde bir defa başkan tarafından belirlenecek gün ve saatte toplanır.',
  IY + 'komisyonun eksiksiz toplanma sıklığı en az hangi aralıktadır?',
  ['Onbeş günde bir'], ['On günde bir', 'Yirmi günde bir', 'Otuz günde bir', 'Altmış günde bir'],
  'İdari yargı yönetmeliğinin 17. maddesine göre komisyon eksiksiz olarak en az 15 günde bir defa toplanır.')
I('orta', 'madde', 'İdari yazı işleri yön. m. 19', [('idari-yazi', '19')],
  'Başkan, önce kıdemsiz üyenin oyundan başlayarak oyları toplar ve son olarak kendi oyunu açıklar.',
  IY + 'komisyonda oyların toplanmasında başkan hangi sırayı izler?',
  ['Önce kıdemsiz üyenin oyundan başlayarak oyları toplar, son olarak kendi oyunu açıklar.'],
  ['Önce kendi oyunu açıklar, ardından üyeleri dinler.', 'Önce kıdemli üyenin oyunu alır, sonra kendi oyunu açıklar.', 'Oyları gizli sandıkla toplar.', 'Yalnızca yedek üyenin oyuna başvurur.'],
  'İdari yargı yönetmeliğinin 19. maddesi uyarınca başkan önce kıdemsiz üyenin oyundan başlayarak oyları toplar ve son olarak kendi oyunu açıklar.')
I('orta', 'madde', 'İdari yazı işleri yön. m. 20', [('idari-yazi', '20')],
  'Kararlar en geç yedi gün içinde yazılır ve ilgilisine tebliğe çıkarılır.',
  IY + 'komisyon kararları en geç kaç gün içinde yazılır ve ilgilisine tebliğe çıkarılır?',
  ['Yedi gün'], ['Üç gün', 'Onbeş gün', 'Otuz gün', 'Doksan gün'],
  'İdari yargı yönetmeliğinin 20. maddesine göre kararlar en geç yedi gün içinde yazılır ve ilgilisine tebliğe çıkarılır.')

T = 'T.C. Anayasası’na göre, '
C('kolay', 'madde', 'Anayasa m. 138', [('anayasa', '138')],
  'Hakimler, görevlerinde bağımsızdırlar; Anayasaya, kanuna ve hukuka uygun olarak vicdanı kanaatlerine göre hüküm verirler.',
  T + 'hâkimler görevlerinde nasıl hüküm verirler?',
  ['Anayasaya, kanuna ve hukuka uygun olarak vicdanî kanaatlerine göre'], ['Yalnızca Bakanlığın genelgelerine göre', 'Yüksek mahkeme başkanlarının telkinlerine göre', 'Yasama Meclisinin tavsiyelerine göre', 'Yalnızca teamül ve geleneklere göre'],
  'Anayasa m. 138 uyarınca hâkimler görevlerinde bağımsızdır; Anayasaya, kanuna ve hukuka uygun olarak vicdanî kanaatlerine göre hüküm verirler.')
C('orta', 'madde', 'Anayasa m. 138', [('anayasa', '138')],
  'Hiçbir organ, makam, merci veya kişi, yargı yetkisinin kullanılmasında mahkemelere ve hakimlere emir ve talimat veremez; genelge gönderemez; tavsiye ve telkinde bulunamaz.',
  T + 'yargı yetkisinin kullanılmasında mahkemelere ve hâkimlere ilişkin aşağıdakilerden hangisi yasaktır?',
  ['Emir, talimat, genelge, tavsiye ve telkinde bulunmak'], ['Mahkeme kararlarını gerekçeli yazmak', 'Duruşmaları açık yapmak', 'Kararları yasal sürede tebliğ etmek', 'Mahkeme kararlarına uymak'],
  'Anayasa m. 138 uyarınca hiçbir organ, makam, merci veya kişi mahkemelere ve hâkimlere emir ve talimat veremez, genelge gönderemez, tavsiye ve telkinde bulunamaz.')
C('orta', 'madde', 'Anayasa m. 140', [('anayasa', '140')],
  'Hakimler ve savcılar adli ve idari yargı hakim ve savcıları olarak görev yaparlar. Bu görevler meslekten hakim ve savcılar eliyle yürütülür.',
  T + 'hâkimler ve savcılar nasıl görev yaparlar?',
  ['Adlî ve idarî yargı hâkim ve savcıları olarak, meslekten hâkim ve savcılar eliyle'], ['Adlî yargı hâkim ve savcıları olarak, Bakanlıkça atanan memurlar eliyle', 'Seçimle iş başına gelen görevliler eliyle', 'Askerî hâkim ve savcılar olarak, subaylar eliyle', 'İdarî yargı görevlileri olarak, valiler eliyle'],
  'Anayasa m. 140 uyarınca hâkimler ve savcılar adlî ve idarî yargı hâkim ve savcıları olarak görev yapar; bu görevler meslekten hâkim ve savcılar eliyle yürütülür.')
C('orta', 'madde', 'Anayasa m. 144', [('anayasa', '144')],
  'Adalet hizmetleri ile savcıların idarî görevleri yönünden Adalet Bakanlığınca denetimi, adalet müfettişleri ile hâkim ve savcı mesleğinden olan iç denetçiler; araştırma, inceleme ve soruşturma işlemleri ise adalet müfettişleri eliyle yapılır.',
  T + 'adalet hizmetlerinin Adalet Bakanlığınca denetimi kimler eliyle yapılır?',
  ['Adalet müfettişleri ile hâkim ve savcı mesleğinden olan iç denetçiler'], ['Danıştay üyeleri ile Sayıştay denetçileri', 'Yargıtay Cumhuriyet başsavcılığı personeli', 'İl valileri ve kaymakamlar', 'Hâkimler ve Savcılar Kurulu raportörleri'],
  'Anayasa m. 144 uyarınca adalet hizmetlerinin Bakanlıkça denetimi adalet müfettişleri ile hâkim ve savcı mesleğinden olan iç denetçiler eliyle yapılır.')
C('orta', 'madde', 'Anayasa m. 147', [('anayasa', '147')],
  'Anayasa Mahkemesi üyeleri oniki yıl için seçilirler. Bir kimse iki defa Anayasa Mahkemesi üyesi seçilemez.',
  T + 'Anayasa Mahkemesi üyeleri kaç yıl için seçilirler?',
  ['Oniki yıl'], ['Dört yıl', 'Altı yıl', 'Sekiz yıl', 'Onbeş yıl'],
  'Anayasa m. 147 uyarınca Anayasa Mahkemesi üyeleri oniki yıl için seçilir ve bir kimse iki defa üye seçilemez.')
C('kolay', 'madde', 'Anayasa m. 155', [('anayasa', '155')],
  'Danıştay, idari mahkemelerce verilen ve kanunun başka bir idari yargı merciine bırakmadığı karar ve hükümlerin son inceleme merciidir.',
  T + 'idari mahkemelerce verilen ve kanunun başka bir idari yargı merciine bırakmadığı karar ve hükümlerin son inceleme mercii aşağıdakilerden hangisidir?',
  ['Danıştay'], ['Yargıtay', 'Sayıştay', 'Anayasa Mahkemesi', 'Uyuşmazlık Mahkemesi'],
  'Anayasa m. 155 uyarınca Danıştay idari mahkemelerce verilen ve kanunun başka bir idari yargı merciine bırakmadığı karar ve hükümlerin son inceleme merciidir.')
C('orta', 'madde', 'Anayasa m. 158', [('anayasa', '158')],
  'Uyuşmazlık Mahkemesi adli ve idari yargı mercileri arasındaki görev ve hüküm uyuşmazlıklarını kesin olarak çözümlemeye yetkilidir.',
  T + 'adlî ve idarî yargı mercileri arasındaki görev ve hüküm uyuşmazlıklarını kesin olarak çözümlemeye yetkili mahkeme aşağıdakilerden hangisidir?',
  ['Uyuşmazlık Mahkemesi'], ['Yargıtay', 'Danıştay', 'Sayıştay', 'Yüksek Seçim Kurulu'],
  'Anayasa m. 158 uyarınca Uyuşmazlık Mahkemesi adlî ve idarî yargı mercileri arasındaki görev ve hüküm uyuşmazlıklarını kesin olarak çözümlemeye yetkilidir.')

if HATALAR:
    for h in HATALAR: print('HATA', h)
else:
    print(len(L), 'soru, toplam', kaydet(L))
