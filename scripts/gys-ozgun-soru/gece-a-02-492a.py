# 492 Harçlar Kanunu soruları, bölüm 1: yargı harçları (icra:vergi-harc)
def h(id, sev, tur, mno, maddeler_nos, nos, soru, dogru, yanlis, acik, lbl=None):
    lbl = lbl or f'492 s. Harçlar Kanunu m. {mno}'
    Q('gece-a-' + id, '492', 'icra:vergi-harc', 'icra', sev, tur, lbl,
      [('492', n) for n in maddeler_nos], nos, soru, dogru, yanlis, acik)

h('492-001', 'kolay', 'madde', '1', ['1'], [('1', (0, 1, 2, 3, 4, 5, 6, 7, 8, 9))],
  '**492 sayılı Harçlar Kanunu m. 1 uyarınca bu Kanuna göre alınacak harçlar arasında aşağıdakilerden hangisi __sayılmamıştır__?**',
  ['Gümrük harçları', 'Belediye ilan ve reklam harçları', 'Damga harçları'],
  ['Noter harçları', 'Konsolosluk harçları', 'Trafik harçları', 'Gemi ve liman harçları', 'Tapu ve kadastro harçları', 'Vergi yargısı harçları'],
  '492 sayılı Kanun m. 1 bu Kanuna göre alınacak harçları sınırlı sayıda gösterir: yargı, noter, vergi yargısı, tapu ve kadastro, konsolosluk, pasaport ve benzeri, gemi ve liman, imtiyazname, ruhsatname ve diploma ile trafik harçları. Gümrük, belediye ilan ve reklam ile damga harçları bu listede yer almaz.')

h('492-002', 'orta', 'madde', '1', ['1'], [('1', (0, 1, 2, 3, 4, 5, 6, 7, 8, 9))],
  '**492 sayılı Harçlar Kanunu m. 1 uyarınca bu Kanuna göre alınacak harçlar aşağıdakilerden hangileridir?**',
  ['Yargı harçları', 'İmtiyazname, ruhsatname ve diploma harçları', 'Pasaport, ikamet tezkeresi, çalışma izni ve vize harçları'],
  ['Gümrük harçları', 'Belediye ilan ve reklam harçları', 'Damga harçları', 'Veraset ve intikal harçları', 'Tüketim harçları'],
  '492 sayılı Kanun m. 1 gereğince yargı harçları, imtiyazname, ruhsatname ve diploma harçları ile pasaport, ikamet tezkeresi, çalışma izni, çalışma izni muafiyeti, vize ve Dışişleri Bakanlığı tasdik harçları Kanuna göre alınacak harçlardandır. Diğer şıklardaki harç türleri maddede sayılmamıştır.')

h('492-003', 'orta', 'madde', '2/2', ['2'], [('2', (1,))],
  '492 sayılı Harçlar Kanunu’na göre ceza mahkemelerinde şahsi hukuka ait hakların hükme bağlanması hâlinde (1) sayılı tarifeye göre harç alınır.\n**Bu hükümde, harç alınmayacak olarak belirtilen harç türü aşağıdakilerden hangisidir?**',
  ['Celse harçları'],
  ['Karar ve ilam harcı', 'Başvurma harcı', 'Tahsil harcı', 'Peşin harç', 'Noter harcı'],
  '492 sayılı Kanun m. 2/2 uyarınca ceza mahkemelerinde şahsi hukuka ait hakların hüküm altına alınması hâlinde celse harçları hariç olmak üzere (1) sayılı tarifeye göre harç alınır.')

h('492-004', 'zor', 'capraz-madde', '3 ve 4', ['3', '4'], [('3', (0, 1)), ('4', (0,))],
  '492 sayılı Harçlar Kanunu’nun hakem kararları ve yabancı mahkeme ilamlarına ilişkin hükümleri bakımından aşağıdakilerden hangisi __yanlıştır__?',
  ['Yabancı hakem kararlarından harç alınmaz.', 'Kanun gereğince tahkim yolu ile halli mecburi olan davalar harçtan müstesnadır.', 'Hakem kararının infazı lazım geldiğine dair şerhten, hakem kararının değerine bakılmaksızın yalnızca maktu harç alınır.'],
  ['Hakem kararının infazı lazım geldiğine dair mahkeme başkanı veya hâkim tarafından verilen şerhlerden, hakem kararının mahiyetine göre karar ve ilam harcı alınır.',
   'Yabancı hakem kararlarından da aynı suretle harç alınır.',
   'Kanun gereğince tahkim yolu ile halli mecburi olan davalardan da aynı suretle harç alınır.',
   'Yabancı bir mahkeme tarafından verilen ilamların tenfizi için açılacak davalardan, ilamda hükmolunmuş şeyin değeri, nevi ve mahiyetine göre (1) sayılı tarife gereğince harç alınır.',
   'Hakem kararının infazına ilişkin şerhten alınacak harcın türü, hakem kararının mahiyetine göre belirlenir.'],
  'Yanlış ifadeler: yabancı hakem kararları ve kanun gereğince tahkim yoluyla halli zorunlu davalar da m. 3/2 uyarınca aynı suretle harca tabidir; infaz şerhinden m. 3/1 gereği kararın mahiyetine göre karar ve ilam harcı alınır, yalnızca maktu harç alınacağına dair bir hüküm yoktur. Yabancı mahkeme ilamlarının tenfizinde m. 4 gereği (1) sayılı tarife uygulanır.')

h('492-005', 'orta', 'capraz-madde', '5', ['5'], [('5', (1, 2))],
  '492 sayılı Harçlar Kanunu’na göre Bölge İdare Mahkemeleri ile Danıştay’da açılacak davalardan - - - - sayılı tarife gereğince harç alınır; ancak vergi, resim, harç ve benzeri mali yükümlerle ilgili olup bu mahkemelerin görevi içinde bulunan işlemler - - - - sayılı tarifeye göre harca tabidir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['(1) - (3)'],
  ['(2) - (3)', '(1) - (4)', '(3) - (1)', '(2) - (1)', '(4) - (3)', '(1) - (5)'],
  '492 sayılı Kanun m. 5 uyarınca Bölge İdare Mahkemeleri ile Danıştay’da açılacak davalardan (1) sayılı tarife gereğince, mali yükümlere ilişkin işlemlerden ise (3) sayılı tarife gereğince harç alınır.')

h('492-006', 'kolay', 'madde', '6/1', ['6'], [('6', (0,))],
  '**492 sayılı Harçlar Kanunu’na göre karşılık davalar harç bakımından nasıl işlem görür?**',
  ['Müstakil davalar gibi harca tabidir.'],
  ['Asıl dava ile birlikte tek dava sayılır ve ayrıca harç alınmaz.', 'Yalnızca maktu harca tabidir.', 'Asıl davada alınan harcın yarısı kadar harca tabidir.', 'Harçtan müstesnadır.', 'Karşılık dava açanın talebinin kabul edilmesine kadar harç alınması ertelenir.'],
  '492 sayılı Kanun m. 6/1 uyarınca karşılık davalar, müstakil davalar gibi harca tabidir.')

h('492-007', 'orta', 'madde', '6/2', ['6'], [('6', (1,))],
  '492 sayılı Harçlar Kanunu’na göre davaya müdahale eden kimse, kanun yollarına başvurursa nasıl bir harç ödemek zorundadır?\n**Bu hükme göre aşağıdakilerden hangisi doğrudur?**',
  ['İltihak ettiği taraftan alınan harca eşit harcı ödemek zorundadır.'],
  ['İltihak ettiği taraftan alınan harcın yarısını ödemek zorundadır.', 'İltihak ettiği taraftan alınan harcın iki katını ödemek zorundadır.', 'Yalnızca maktu başvurma harcını ödemek zorundadır.', 'Hiçbir harç ödemek zorunda değildir.', 'Karşı taraftan alınan harca eşit harcı ödemek zorundadır.'],
  '492 sayılı Kanun m. 6/2 gereğince davaya müdahale eden kimse kanun yollarına başvurursa, iltihak ettiği taraftan alınan harca eşit harcı ödemek mecburiyetindedir.')

h('492-008', 'orta', 'madde', '7', ['7'], [('7', (0,))],
  '492 sayılı Harçlar Kanunu’na göre muameleden kaldırılan dosya, Hukuk Usulü Muhakemeleri Kanunu’nda belirtilen süre içinde yenilenmediği takdirde, davanın görülebilmesi hangi şarta bağlıdır?',
  ['Yeniden harç verilmesine'],
  ['Karşı tarafın muvafakat vermesine', 'Yeni bir vekâletname ibraz edilmesine', 'Yalnızca gider avansının yeniden yatırılmasına', 'Mahkeme başkanının onayına', 'Peşin harcın üçte birinin yatırılmasına'],
  '492 sayılı Kanun m. 7 uyarınca muameleden kaldırılan dosya, HMK’da belirtilen süre içinde yenilenmezse davanın görülebilmesi yeniden harç verilmesine bağlıdır.')

h('492-009', 'zor', 'capraz-madde', '8, 9 ve 10', ['8', '9', '10'], [('8', (0,)), ('9', (0,)), ('10', (0,))],
  '492 sayılı Harçlar Kanunu’na göre;\nI. Bir hükmün bozulmasını müteakip verilecek hükümden yeni bir hüküm gibi karar ve ilam harcı alınır; bozulan hükümden evvelce alınmış karar ve ilam harcı sonraki hükme ait harçtan mahsup olunur.\nII. Tashihi karar talebinin kabulü üzerine temyiz olunan hüküm tasdik edilirse, temyiz olunan hükümden alınmış olan harç kadar yeniden harç alınır.\nIII. İadei muhakemenin kabulü üzerine cereyan edecek davalar harçtan müstesnadır.\n**numaralanmış yargılar doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?**',
  ['D D Y'],
  ['D D D', 'Y D D', 'D Y D', 'D Y Y', 'Y Y D', 'Y D Y'],
  'm. 8 uyarınca bozmadan sonraki hükümde yeni hüküm gibi harç alınır ve önceki harç mahsup edilir (I doğru). m. 9 uyarınca tashihi karar talebinin kabulü üzerine temyiz olunan hüküm tasdik edilirse temyiz olunan hükümden alınan harç kadar yeniden harç alınır (II doğru). m. 10 uyarınca iadei muhakemenin kabulü üzerine cereyan edecek davalar yeni davalar gibi harca tabidir, harçtan müstesna değildir (III yanlış).')

h('492-010', 'orta', 'madde', '10', ['10'], [('10', (0,))],
  '492 sayılı Harçlar Kanunu’na göre iadei muhakeme talebinde bulunan kişi, yargılamanın sonunda haklı çıkarsa evvelce alınan harç hakkında ne yapılır?\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Evvelce alınan harç mahsup edilir.'],
  ['Evvelce alınan harç yarı oranında iade edilir.', 'Evvelce alınan harç Hazineye gelir kaydedilir.', 'Evvelce alınan harç karşı taraftan tahsil edilir.', 'Evvelce alınan harç ancak ayrı bir dava ile geri istenebilir.', 'Evvelce alınan harç iki katı olarak yeniden tahsil edilir.'],
  '492 sayılı Kanun m. 10 gereğince iadei muhakemenin kabulü üzerine cereyan edecek davalar yeni davalar gibi harca tabidir; iadei muhakeme talebinde bulunan neticede haklı çıkarsa evvelce alınan harç mahsup edilir.')

h('492-011', 'orta', 'madde', '12/1', ['12'], [('12', (0,))],
  '492 sayılı Harçlar Kanunu’na göre hukuk ve ticaret mahkemelerinde celse harcı, muhakeme tarafların talep ve muvafakatleri üzerine talik edilmişse - - - - ; evvelce yapılması mümkün olan bir işlemin yapılmamış olmasından dolayı talik edilmişse - - - - alınır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['taraflardan - talike sebebiyet veren taraftan'],
  ['talike sebebiyet veren taraftan - taraflardan', 'davacıdan - davalıdan', 'davalıdan - davacıdan', 'taraflardan - her iki taraftan eşit oranda', 'talike sebebiyet veren taraftan - mahkeme başkanından'],
  '492 sayılı Kanun m. 12/1 uyarınca talik tarafların talep ve muvafakatleri üzerine yapılmışsa celse harcı taraflardan, evvelce yapılması mümkün bir işlemin yapılmamasından dolayı yapılmışsa talike sebebiyet veren taraftan alınır.')

h('492-012', 'zor', 'madde', '12/2-3', ['12'], [('12', (1, 2))],
  '492 sayılı Harçlar Kanunu’na göre celse harcının talike sebebiyet veren vekillere yüklenmesi hâlinde, vekil veya taraflara yüklenen celse harcı müteakip - - - - ödenmezse - - - - alınır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['iki celsede - bir misli fazlasıyla'],
  ['bir celsede - bir misli fazlasıyla', 'üç celsede - bir misli fazlasıyla', 'iki celsede - yarısı fazlasıyla', 'iki celsede - iki misli fazlasıyla', 'bir ay içinde - bir misli fazlasıyla'],
  '492 sayılı Kanun m. 12/2-3 uyarınca talike vekiller sebebiyet vermişse celse harcı vekillere yüklenir; vekil veya taraflara yüklenilen celse harcı müteakip iki celsede ödenmezse bir misli fazlasıyla alınır.')

h('492-013', 'zor', 'madde', '13', ['13'], [('13', (0, 2, 4, 6, 8, 9))],
  '**492 sayılı Harçlar Kanunu m. 13 uyarınca harçtan müstesna tutulan mevzular arasında aşağıdakilerden hangisi __yer almaz__?**',
  ['Boşanma davaları', 'Tapu iptali ve tescil davaları', 'Kira tespit davaları'],
  ['Vasi tayini ve azli kararları', 'Hâkimin reddi talebinin kabulü kararları', 'İcra tetkik mercilerinin cezaya mütedair kararları', 'Kamu adına Cumhuriyet savcıları tarafından hukuk mahkemelerine açılan davalar', 'Yetkili makamların istiyecekleri ilam ve sair evrak suretleri', 'İcra ve iflas dairelerinin kusuru yüzünden yanlış yapılmış işlemlerin ıslahı ve iptaline dair tetkik mercii kararları'],
  '492 sayılı Kanun m. 13 harçtan müstesna mevzuları sınırlı olarak sayar. Vasi tayini ve azli, hâkimin reddi talebinin kabulü, icra tetkik mercilerinin cezaya ilişkin kararları, savcıların kamu adına açtığı davalar, yetkili makamların istediği suretler ve icra ve iflas dairelerinin kusurundan doğan işlemlerin ıslahı ve iptali bu listede yer alır; boşanma, tapu iptali ve tescil ile kira tespit davaları yer almaz.')

h('492-014', 'zor', 'vaka', '13/J', ['13'], [('13', (10, 11))],
  'Genel Bütçeye dahil bir idare, 492 sayılı Harçlar Kanunu’nun (1) sayılı tarifesine giren bir davanın tarafıdır ve yargılama sonunda kısmen haklı çıkmıştır.\n**Buna göre bu idarenin işlemlerine ilişkin harçlar bakımından aşağıdakilerden hangisi doğrudur?**',
  ['İdare harçtan müstesnadır; hesaplanacak harçlar, idarenin haklılığı nispetinde karşı taraftan tahsil edilir.'],
  ['İdare harcın tamamını peşin öder, sonradan iade alamaz.', 'İdare harcın yarısını öder, yarısı Hazineden karşılanır.', 'İdare yalnızca başvurma harcından müstesnadır, diğer harçları öder.', 'Harçlar idarenin haklılığına bakılmaksızın karşı taraftan tahsil edilir.', 'İdare her hâlde harcın tamamını ödemekle yükümlüdür.'],
  '492 sayılı Kanun m. 13/J uyarınca Genel Bütçeye dahil idarelerin (1) ve (3) sayılı tarifelere giren bütün işlemleri harçtan müstesnadır. Bu işlemlerin hesaplanacak harçlarının, idarenin haklılığı nispetinde karşı taraftan tahsiline ilgili merciince karar verilir.')

h('492-015', 'kolay', 'madde', '14', ['14'], [('14', (0,))],
  '**492 sayılı Harçlar Kanunu’na göre adliye işlemlerinden ötürü harçtan muaf olanlar aşağıdakilerden hangileridir?**',
  ['Erler', 'İhtiyaçları Devlet tarafından deruhde ve temin olunan onbaşılar', 'İhtiyaçları Devlet tarafından deruhde ve temin olunan çavuşlar'],
  ['Astsubaylar', 'Subaylar', 'Uzman erbaşlar', 'İhtiyaçlarını kendisi karşılayan çavuşlar', 'Askerî öğrenciler'],
  '492 sayılı Kanun m. 14 uyarınca erler ile ihtiyaçları Devlet tarafından deruhde ve temin olunan onbaşılar ve çavuşlar adliye işlemlerinden ötürü harçtan muaftır.')

h('492-016', 'kolay', 'madde', '15', ['15'], [('15', (0,))],
  '492 sayılı Harçlar Kanunu’na göre yargı harçları (1) sayılı tarifede yazılı işlemlerden - - - - esas üzerinden, işlemin nev’ine ve mahiyetine göre - - - - esas üzerinden alınır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['değer ölçüsüne göre nispi - maktu'],
  ['değer ölçüsüne göre maktu - nispi', 'ağırlık ölçüsüne göre nispi - maktu', 'süre ölçüsüne göre nispi - maktu', 'değer ölçüsüne göre maktu - götürü', 'işlemin süresine göre nispi - nispi'],
  '492 sayılı Kanun m. 15 uyarınca yargı harçları (1) sayılı tarifede yazılı işlemlerden değer ölçüsüne göre nispi esas üzerinden, işlemin nev’i ve mahiyetine göre maktu esas üzerinden alınır.')

h('492-017', 'orta', 'madde', '16/3', ['16'], [('16', (2,))],
  '492 sayılı Harçlar Kanunu’na göre değer tayini mümkün olan hâllerde dava dilekçesinde değer gösterilmesi mecburidir. Değer gösterilmemişse davacıya tespit ettirilir.\n**Davacının değer tespitinden kaçınması hâlinde aşağıdakilerden hangisi uygulanır?**',
  ['Dava dilekçesi muameleye konmaz.'],
  ['Değer, mahkemece resen bilirkişiye belirlettirilir.', 'Dava maktu harç üzerinden görülür.', 'Dava dilekçesi reddedilerek dava dosyası kapatılır ve harç iade edilir.', 'Değer davalının beyanına göre belirlenir.', 'Dava açılmamış sayılır ve davacıdan para cezası alınır.'],
  '492 sayılı Kanun m. 16/3 uyarınca değer tayini mümkün olan hâllerde dilekçede değer gösterilmesi mecburidir; gösterilmemişse davacıya tespit ettirilir, tespitten kaçınma hâlinde dava dilekçesi muameleye konmaz.')

h('492-018', 'orta', 'vaka', '17', ['17'], [('17', (0,))],
  'Bir gayrimenkulün tahliyesi için dava açılmış ve taraflar arasında kira sözleşmesi yazılı olarak yapılmamıştır.\n**Buna göre 492 sayılı Harçlar Kanunu m. 17 uyarınca bu davada karar ve ilam harcı hangi değer üzerinden alınır?**',
  ['Bir yıllık kira bedeli'],
  ['Gayrimenkulün rayiç değeri', 'Aylık kira bedeli', 'Sözleşmenin kalan süresine ait kira toplamı', 'Gayrimenkulün emlak vergisi değeri', 'Beş yıllık kira bedeli'],
  '492 sayılı Kanun m. 17 uyarınca gayrimenkulün tahliyesi davalarında yazılı mukavele olsun veya olmasın bir yıllık kira bedeli üzerinden karar ve ilam harcı alınır.')

h('492-019', 'orta', 'madde', '29/A/1', ['29/A'], [('29/A', (1,))],
  '7155 sayılı Kanun uyarınca yapılan takiplerde Merkezî Takip Sistemi harcı ne zaman alınır?\n**492 sayılı Harçlar Kanunu m. 29/A’ya göre aşağıdakilerden hangisi doğrudur?**',
  ['Peşin alınır.'],
  ['Takip sonunda alınır.', 'Ödeme emrinin tebliğinden itibaren on beş gün içinde alınır.', 'Haciz aşamasına geçildiğinde alınır.', 'Takibin kesinleşmesinden itibaren bir ay içinde alınır.', 'İtiraz süresinin sonunda alınır.'],
  '492 sayılı Kanun m. 29/A/1 uyarınca 7155 sayılı Kanun kapsamındaki takiplerde Merkezî Takip Sistemi harcı peşin alınır.')

h('492-020', 'zor', 'madde', '29/A/2', ['29/A'], [('29/A', (2,))],
  '492 sayılı Harçlar Kanunu’na göre haciz aşamasına geçilmeden Merkezî Takip Sistemi aracılığıyla sonuçlanan icra takipleri için ayrıca - - - - ile - - - - alınmaz.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['icraya başvurma harcı - tahsil harcı'],
  ['peşin harç - karar ve ilam harcı', 'icraya başvurma harcı - karar ve ilam harcı', 'tahsil harcı - peşin harç', 'Merkezî Takip Sistemi harcı - tahsil harcı', 'karar ve ilam harcı - tahsil harcı'],
  '492 sayılı Kanun m. 29/A/2 uyarınca haciz aşamasına geçilmeden Merkezî Takip Sistemi aracılığıyla sonuçlanan icra takipleri için ayrıca icraya başvurma harcı ile tahsil harcı alınmaz.')

h('492-021', 'zor', 'vaka', '29/A/3', ['29/A'], [('29/A', (3,))],
  'Merkezî Takip Sistemi üzerinden başlatılan bir icra takibinde Merkezî Takip Sistemi harcı peşin tahsil edilmiş, daha sonra alacaklı takipten vazgeçmiştir.\n**Buna göre tahsil edilmiş olan Merkezî Takip Sistemi harcı hakkında aşağıdakilerden hangisi doğrudur?**',
  ['İade edilmez.'],
  ['Tamamı iade edilir.', 'Yarısı iade edilir.', 'Üçte biri iade edilir.', 'Borçluya iade edilir.', 'Tahsil harcı olarak mahsup edilmek üzere alacaklı adına saklanır.'],
  '492 sayılı Kanun m. 29/A/3 uyarınca icra takibinin Merkezî Takip Sistemi kapsamında sonuçlandırılamaması veya takipten vazgeçilmesi hâlinde tahsil edilmiş olan Merkezî Takip Sistemi harcı iade edilmez.')

h('492-022', 'akademik', 'vaka', '29/A/3', ['29/A'], [('29/A', (3,))],
  'Merkezî Takip Sistemi aracılığıyla başlatılan takip kesinleşmiş ve takibe icra dairesinde devam edilmiştir.\n**Buna göre 492 sayılı Harçlar Kanunu m. 29/A uyarınca tahsil edilmiş Merkezî Takip Sistemi harcı hakkında aşağıdakilerden hangisi doğrudur?**',
  ['Ödendiği tarihte geçerli olan icraya başvurma harcı tutarını aşan kısmı, takip sonunda alınacak tahsil harcına mahsup olunur.'],
  ['Tamamı takip sonunda alınacak tahsil harcına mahsup olunur.', 'Hiçbir kısmı mahsup edilmez.', 'İcraya başvurma harcı tutarını aşan kısmı borçluya iade edilir.', 'İcraya başvurma harcı tutarına eşit kısmı alacaklıya iade edilir.', 'İcraya başvurma harcı tutarını aşan kısmı Hazineye gelir kaydedilir.'],
  '492 sayılı Kanun m. 29/A/3 uyarınca kesinleşen takibe icra dairesinde devam edilmesi hâlinde, tahsil edilmiş Merkezî Takip Sistemi harcının ödendiği tarihte geçerli olan icraya başvurma harcı tutarını aşan kısmı takip sonunda alınacak tahsil harcına mahsup olunur.')

h('492-023', 'orta', 'madde', '28/b', ['28'], [('28', (4, 5))],
  '**492 sayılı Harçlar Kanunu’na göre icra takiplerinde tahsil harcı alacağı ne zaman doğar?**',
  ['İcranın yerine getirilmesiyle'],
  ['Takip talebinin icra dairesine verildiği anda', 'Ödeme emrinin tebliği ile', 'Haciz kararı verildiği anda', 'Borçlunun itiraz süresinin dolmasıyla', 'Takibin kesinleşmesi ile'],
  '492 sayılı Kanun m. 28/b uyarınca harç alacağı icranın yerine getirilmesiyle doğar; ödeme yapılmayan hâllerde harç alacağının doğması tarihinden itibaren 15 gün içinde ödenir.')

h('492-024', 'orta', 'madde', '28/c', ['28'], [('28', (8,))],
  '492 sayılı Harçlar Kanunu’na göre (1) sayılı tarifenin (D) bölümünde yazılı depozito, defter tutma ve miras işlerine ait harçlar, bu işlerin sonundan itibaren - - - - içinde ödenir.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['15 gün'],
  ['7 gün', '30 gün', 'bir ay', '10 gün', 'bir hafta'],
  '492 sayılı Kanun m. 28/c uyarınca depozito, defter tutma ve miras işlerine ait harçlar sonundan itibaren 15 gün içinde ödenir.')

h('492-025', 'kolay', 'madde', '31', ['31'], [('31', (0,))],
  '492 sayılı Harçlar Kanunu’na göre peşin alınan karar ve ilam harcının, işlemin hitamında ödenmesi gerekenden fazla olduğunun anlaşılması hâlinde fazlalık hakkında ne yapılır?',
  ['İstek üzerine geri verilir.'],
  ['Kendiliğinden Hazineye gelir kaydedilir.', 'Sonraki davalardan alınacak harca mahsup edilir.', 'Geri verilmez.', 'Yarısı geri verilir, yarısı Hazineye gelir kaydedilir.', 'Ancak dava açılmasından itibaren bir ay içinde geri verilir.'],
  '492 sayılı Kanun m. 31 uyarınca peşin alınan karar ve ilam harcı için hitamında ödenmesi gerekenden fazla olduğu anlaşılırsa fazlalık istek üzerine geri verilir.')

h('492-026', 'kolay', 'madde', '25 ve 26', ['25', '26'], [('25', (0,)), ('26', (0,))],
  '**492 sayılı Harçlar Kanunu m. 26 uyarınca yargı harçlarını kim alır?**',
  ['Harca konu olan işlemleri yapan mahkeme veya daire'],
  ['Yalnızca Ziraat Bankası şubeleri', 'Noterler', 'Belediyeler', 'Sayıştay', 'Cumhuriyet başsavcılıkları'],
  '492 sayılı Kanun m. 25 uyarınca yargı harçları makbuz karşılığında ödenir; m. 26 uyarınca harca konu olan işlemleri yapan mahkeme veya daire tarafından alınır. Kanunlarda aksine hüküm varsa o hüküm uygulanır.')
