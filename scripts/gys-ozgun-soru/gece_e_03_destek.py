# -*- coding: utf-8 -*-
from gece_e_00_core import Q

# ---- Adli Destek ve Magdur Hizmetleri Yonetmeligi ----
B = 'ad'
YON = 'Adli Destek ve Mağdur Hizmetleri Yönetmeliği'

Q(B, 'orta', 'madde', 'm10',
  'Başkanlık aşağıdaki şube müdürlüklerinden oluşur: a) Adli Yardım Hizmetleri Şube Müdürlüğü. b) Çocuk Destek Hizmetleri Şube Müdürlüğü. c) Kadın Destek Hizmetleri Şube Müdürlüğü.',
  YON + '’ne göre, Adalet Bakanlığı Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığını oluşturan şube müdürlükleri arasında aşağıdakilerden hangisi __yer almaz__?',
  ['Ceza Yargılaması Destek Şube Müdürlüğü', 'Kırılgan Grup Destek Şube Müdürlüğü', 'Hukuk Yargılaması Destek Şube Müdürlüğü'],
  ['Adli Yardım Hizmetleri Şube Müdürlüğü', 'Çocuk Destek Hizmetleri Şube Müdürlüğü', 'Kadın Destek Hizmetleri Şube Müdürlüğü', 'Tanık ve Diğer Mağdur Destek Hizmetleri Şube Müdürlüğü', 'Taşra Teşkilatı Şube Müdürlüğü', 'Çocuk Teslimi ve Çocukla Kişisel İlişki Hizmetleri Şube Müdürlüğü'],
  YON + ' m. 10/1 uyarınca Başkanlık Adli Yardım, Çocuk Destek, Kadın Destek, Tanık ve Diğer Mağdur Destek, Taşra Teşkilatı, İdari ve Mali Hizmetler ile Çocuk Teslimi ve Çocukla Kişisel İlişki Hizmetleri şube müdürlüklerinden oluşur. Ceza yargılaması, hukuk yargılaması ve kırılgan grup destek birimleri müdürlüklerin bürolarıdır (m. 22).',
  ek=[(B, 'm22')])

Q(B, 'orta', 'madde', 'm17',
  'Bakanlıkta, adli destek ve mağdur hizmetlerine ilişkin danışma organı niteliğinde görev yapmak üzere ilgili Bakan Yardımcısının başkanlığında Danışma Kurulu oluşturulur.',
  YON + '’ne göre, Bakanlıkta adli destek ve mağdur hizmetlerine ilişkin danışma organı niteliğinde görev yapan Danışma Kurulunun başkanı kimdir?',
  ['İlgili Bakan Yardımcısı'],
  ['Adalet Bakanı', 'Adli Destek ve Mağdur Hizmetleri Dairesi Başkanı', 'Aile ve Sosyal Hizmetler Bakan Yardımcısı', 'Türkiye Barolar Birliği Başkanı', 'Hâkimler ve Savcılar Kurulu Başkanvekili', 'Yükseköğretim Kurulu Başkanı'],
  YON + ' m. 17/1 uyarınca Danışma Kurulu ilgili Bakan Yardımcısının başkanlığında oluşturulur; Daire Başkanı kurulun üyelerinden biridir ve sekretarya hizmetlerini Başkanlık yürütür.')

Q(B, 'zor', 'capraz-madde', 'm19',
  'Danışma Kurulu her takvim yılında en az bir defa toplanır. ... Başkanlıkça, toplantı tarihinden en az 1 ay önce Danışma Kuruluna üye gönderecek kurumlara toplantının yerini, tarihini ve saatini belirten davet yazısı gönderilir. ... gündem toplantı tarihinden en az on beş gün önce üyelere gönderilir. ... Koordinasyon kurulu her takvim yılında en az iki defa toplanır.',
  YON + '’ne göre;\nI. Danışma Kurulu her takvim yılında en az bir defa toplanır.\nII. Koordinasyon kurulu her takvim yılında en az iki defa toplanır.\nIII. Danışma Kurulu toplantısının gündemi, toplantı tarihinden en az bir hafta önce üyelere gönderilir.\n**numaralanmış yargılar doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?**',
  ['D D Y'],
  ['D Y D', 'Y D D', 'Y Y D', 'D Y Y', 'Y D Y', 'D D D'],
  YON + ' m. 19 uyarınca Danışma Kurulu her takvim yılında en az bir defa toplanır (I doğru); m. 30 uyarınca koordinasyon kurulu her takvim yılında en az iki defa toplanır (II doğru). Danışma Kurulunun gündemi toplantı tarihinden en az on beş gün önce üyelere gönderilir; bir hafta süre koordinasyon kurulu için öngörülmüştür (III yanlış).',
  ek=[(B, 'm30')])

Q(B, 'dip', 'madde', 'm30',
  'Müdürlükçe toplantı tarihinden en az yirmi gün önce koordinasyon kuruluna üye gönderecek kurumlara toplantının yerini, tarihini ve saatini belirten davet yazısı gönderilir. ... Kurumların öneri ve görüşleri de dikkate alınarak hazırlanan gündem toplantı tarihinden en az bir hafta önce üyelere gönderilir.',
  YON + '’ne göre, koordinasyon kuruluna üye gönderecek kurumlara toplantının yerini, tarihini ve saatini belirten davet yazısı müdürlükçe toplantı tarihinden en az - - - - önce gönderilir; hazırlanan gündem ise toplantı tarihinden en az - - - - önce üyelere gönderilir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['yirmi gün - bir hafta'],
  ['bir ay - on beş gün', 'yirmi gün - on beş gün', 'on beş gün - bir hafta', 'bir hafta - yirmi gün', 'yirmi gün - üç gün', 'bir ay - bir hafta'],
  YON + ' m. 30/2-3 uyarınca davet yazısı toplantı tarihinden en az yirmi gün önce, gündem ise en az bir hafta önce gönderilir.')

Q(B, 'orta', 'madde', 'm28',
  'Müdürlük kurulan yerlerde ... Cumhuriyet başsavcısı veya görevlendireceği Cumhuriyet başsavcıvekilinin başkanlığında ilgili kamu kurum ve kuruluşları ile sivil toplum kuruluşlarının temsilcilerinin katılımıyla koordinasyon kurulu oluşturulur.',
  YON + '’ne göre, müdürlük kurulan yerlerde oluşturulan koordinasyon kurulunun başkanı kimdir?',
  ['Cumhuriyet başsavcısı veya görevlendireceği Cumhuriyet başsavcıvekili'],
  ['Adalet komisyonu başkanı', 'Vali veya görevlendireceği vali yardımcısı', 'Adli destek ve mağdur hizmetleri müdürü', 'Baro başkanı veya temsilcisi', 'Aile ve sosyal hizmetler il müdürü', 'Adli Destek ve Mağdur Hizmetleri Dairesi Başkanı'],
  YON + ' m. 28/1 uyarınca koordinasyon kurulu Cumhuriyet başsavcısı veya görevlendireceği Cumhuriyet başsavcıvekilinin başkanlığında oluşturulur.')

Q(B, 'zor', 'madde', 'm28',
  'Koordinasyon kurulunda aşağıdaki üyeler yer alır: a) Adli destek ve mağdur hizmetleri müdürü. b) Aile ve sosyal hizmetler müdürü veya şube müdürü. c) Baro başkanı veya temsilcisi. ç) Belediye başkanı. d) Emniyet müdürü. e) Gençlik ve spor müdürü. f) Jandarma komutanı. g) Millî eğitim müdürü.',
  YON + '’ne göre, aşağıdakilerden hangisi koordinasyon kurulunun üyeleri arasında __sayılmamıştır__?',
  ['Defterdar', 'Adalet komisyonu başkanı', 'Vergi dairesi müdürü'],
  ['Adli destek ve mağdur hizmetleri müdürü', 'Baro başkanı veya temsilcisi', 'Belediye başkanı', 'Emniyet müdürü', 'Jandarma komutanı', 'Millî eğitim müdürü'],
  YON + ' m. 28/2 uyarınca koordinasyon kurulunda adli destek ve mağdur hizmetleri müdürü, aile ve sosyal hizmetler müdürü veya şube müdürü, baro başkanı veya temsilcisi, belediye başkanı, emniyet müdürü, gençlik ve spor müdürü, jandarma komutanı, millî eğitim müdürü, sağlık müdürü, sosyal yardımlaşma ve dayanışma vakfı müdürü ile bir dernek veya vakıf temsilcisi yer alır.')

Q(B, 'orta', 'madde', 'm22',
  'Müdürlük bünyesinde aşağıdaki bürolar bulunur: a) Bilgilendirme ve yönlendirme bürosu. b) Kırılgan grup destek bürosu. c) Ceza yargılaması destek bürosu. ç) Hukuk yargılaması destek bürosu. d) Adli yardım hizmetleri bürosu.',
  YON + '’ne göre, adli destek ve mağdur hizmetleri müdürlüğü bünyesinde bulunan bürolar arasında aşağıdakilerden hangisi __yer almaz__?',
  ['Tanık destek bürosu', 'Kadın destek bürosu', 'Çocuk destek bürosu'],
  ['Bilgilendirme ve yönlendirme bürosu', 'Kırılgan grup destek bürosu', 'Ceza yargılaması destek bürosu', 'Hukuk yargılaması destek bürosu', 'Adli yardım hizmetleri bürosu', 'Çocuk teslimi ve çocukla kişisel ilişki işlemleri bürosu'],
  YON + ' m. 22/1 uyarınca müdürlük bünyesinde bilgilendirme ve yönlendirme, kırılgan grup destek, ceza yargılaması destek, hukuk yargılaması destek, adli yardım hizmetleri ile çocuk teslimi ve çocukla kişisel ilişki işlemleri büroları bulunur.')

Q(B, 'zor', 'capraz-madde', 'm25',
  'Cumhuriyet başsavcılıkları ve mahkemeler tarafından 5395 sayılı Kanunun 15 inci maddesinin ikinci fıkrası, 22 nci maddesinin birinci ve ikinci fıkraları ile 34 üncü, 35 inci ve 39 uncu maddeleri gereğince yapılması istenen işlemleri yapmak.',
  'Cumhuriyet başsavcılığınca 5395 sayılı Çocuk Koruma Kanunu m. 15/2, m. 22/1-2, m. 34, m. 35 ve m. 39 gereğince yapılması istenen işlemler adli destek ve mağdur hizmetleri müdürlüğünde hangi büro tarafından yapılır?',
  ['Ceza yargılaması destek bürosu'],
  ['Hukuk yargılaması destek bürosu', 'Kırılgan grup destek bürosu', 'Bilgilendirme ve yönlendirme bürosu', 'Adli yardım hizmetleri bürosu', 'Çocuk teslimi ve çocukla kişisel ilişki işlemleri bürosu'],
  YON + ' m. 25/1-a uyarınca 5395 sayılı Kanunun belirtilen maddeleri gereğince yapılması istenen işlemleri ceza yargılaması destek bürosu yapar. Hukuk yargılaması destek bürosu ise 4787 sayılı Kanunun 5, 6 ve 7 nci maddeleri gereğince mahkemelerce istenen işlemleri yapar (m. 26).',
  ek=[(B, 'm26')])

Q(B, 'orta', 'madde', 'm23',
  'Bilgilendirme ve yönlendirme bürosunun görevleri şunlardır: ... 38 inci madde uyarınca bireysel değerlendirme yapılması gerektiği düşünülen mağdurları rızaları dâhilinde sisteme kaydederek kırılgan grup destek bürosuna yönlendirmek.',
  YON + '’ne göre, 38. madde uyarınca bireysel değerlendirme yapılması gerektiği düşünülen mağdurları rızaları dâhilinde sisteme kaydederek kırılgan grup destek bürosuna yönlendirme görevi hangi büroya aittir?',
  ['Bilgilendirme ve yönlendirme bürosu'],
  ['Ceza yargılaması destek bürosu', 'Hukuk yargılaması destek bürosu', 'Adli yardım hizmetleri bürosu', 'Çocuk teslimi ve çocukla kişisel ilişki işlemleri bürosu', 'Kırılgan grup destek bürosu'],
  YON + ' m. 23/1-b uyarınca bilgilendirme ve yönlendirme bürosu, bireysel değerlendirme yapılması gerektiği düşünülen mağdurları rızaları dâhilinde sisteme kaydederek kırılgan grup destek bürosuna yönlendirir.')

Q(B, 'orta', 'madde', 'm38',
  'Bireysel değerlendirme, müdürlüğün hizmet sunumuna ilişkin idari bir işlemdir.',
  YON + '’ne göre, bireysel değerlendirmenin hukuki niteliği aşağıdakilerden hangisidir?',
  ['Müdürlüğün hizmet sunumuna ilişkin idari bir işlemdir'],
  ['Ceza muhakemesi kapsamında yapılan bir delil toplama işlemidir', 'Hâkim kararına dayanan bir koruma tedbiridir', 'Cumhuriyet savcısının yürüttüğü bir soruşturma işlemidir', 'Bilirkişi incelemesi niteliğinde bir yargısal işlemdir', 'Adli kontrol kapsamında uygulanan bir tedbirdir', 'Kolluk tarafından yürütülen bir önleme faaliyetidir'],
  YON + ' m. 38/3 uyarınca bireysel değerlendirme, müdürlüğün hizmet sunumuna ilişkin idari bir işlemdir.')

Q(B, 'orta', 'madde', 'm40',
  'Bireysel değerlendirme ilgili kişi ile yüz yüze görüşülerek yapılır. ... önceden sosyal inceleme raporu hazırlanmış olması ve bu raporun içeriğinin adli destek görevlisi tarafından yeterli bulunması hâlinde bireysel değerlendirme evrak üzerinden yapılabilir.',
  YON + '’ne göre, bireysel değerlendirmenin yapılma usulü ile ilgili olarak aşağıdakilerden hangisi doğrudur?',
  ['İlgili kişi ile yüz yüze görüşülerek yapılır'],
  ['Her durumda yalnızca evrak üzerinden yapılır', 'Yalnızca telefon görüşmesi yoluyla yapılır', 'İlgili kişinin yakınlarıyla görüşülerek yapılır ve ilgili kişi dinlenmez', 'Cumhuriyet savcısının huzurunda yapılır', 'Yalnızca mahkeme salonunda yapılır', 'Yalnızca yazılı beyan alınarak yapılır'],
  YON + ' m. 40/3 uyarınca bireysel değerlendirme ilgili kişi ile yüz yüze görüşülerek yapılır; m. 40/5 uyarınca belirli şartlarla evrak üzerinden de yapılabilir.')

Q(B, 'zor', 'madde', 'm40',
  'Dördüncü fıkra kapsamında yönlendirilen kişiler hakkında önceden sosyal inceleme raporu hazırlanmış olması ve bu raporun içeriğinin adli destek görevlisi tarafından yeterli bulunması hâlinde bireysel değerlendirme evrak üzerinden yapılabilir.',
  'Kırılgan gruba girebileceği anlaşılan ve ceza yargılaması destek bürosundan yönlendirilen bir mağdur hakkında daha önce sosyal inceleme raporu hazırlanmıştır.\n**' + YON + '’ne göre, bu mağdur hakkında bireysel değerlendirme hangi şartla evrak üzerinden yapılabilir?**',
  ['Raporun içeriğinin adli destek görevlisi tarafından yeterli bulunması hâlinde'],
  ['Raporun mahkemece onaylanmış olması hâlinde', 'Mağdurun yazılı olarak yüz yüze görüşmeyi reddetmesi hâlinde', 'Raporun müdür yardımcısınca imzalanmış olması hâlinde', 'Mağdurun yurt dışında bulunması hâlinde yalnızca', 'Cumhuriyet savcısının yazılı talebi hâlinde'],
  YON + ' m. 40/5 uyarınca yönlendirilen kişiler hakkında önceden sosyal inceleme raporu hazırlanmış olması ve bu raporun içeriğinin adli destek görevlisi tarafından yeterli bulunması hâlinde bireysel değerlendirme evrak üzerinden yapılabilir.')

Q(B, 'orta', 'madde', 'm42',
  'mağdurun veya yasal temsilcisinin aydınlatılmış rızasıyla',
  YON + '’ne göre, kırılgan gruba girdiği tespit edilen mağdur hakkında adli destek planı hangi şartla hazırlanır?',
  ['Mağdurun veya yasal temsilcisinin aydınlatılmış rızasıyla'],
  ['Cumhuriyet savcısının talimatıyla', 'Hâkimin kararıyla', 'Müdürün re’sen kararıyla ve ilgilinin rızası aranmaksızın', 'Şüpheli veya sanığın talebiyle', 'Yalnızca baronun talebiyle', 'Kolluk amirinin yazılı istemiyle'],
  YON + ' m. 42/1 uyarınca adli destek planı, mağdurun veya yasal temsilcisinin aydınlatılmış rızasıyla hazırlanır.')

Q(B, 'orta', 'madde', 'm42',
  'Hazırlanan adli destek planı ilgisine göre Cumhuriyet başsavcılığına ya da mahkemeye bildirilir.',
  YON + '’ne göre, hazırlanan adli destek planı kime bildirilir?',
  ['İlgisine göre Cumhuriyet başsavcılığına ya da mahkemeye'],
  ['Yalnızca şüpheli veya sanığa', 'Yalnızca Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığına', 'Aile ve sosyal hizmetler il müdürlüğüne', 'Koordinasyon kuruluna', 'Barolar Birliği Başkanlığına', 'Yalnızca kolluk birimine'],
  YON + ' m. 42/4 uyarınca hazırlanan adli destek planı ilgisine göre Cumhuriyet başsavcılığına ya da mahkemeye bildirilir.')

Q(B, 'zor', 'madde', 'm44',
  'Kırılgan gruba dâhil olup ikinci fıkra kapsamına giren mağdurlara yönelik hizmetlerin sistemli bir şekilde ve zamanında sunulabilmesi için gerekli planlama, uygulama, izleme ve koordinasyon işlemlerinin tek bir adli destek görevlisi tarafından etkin şekilde yürütülebilmesi amacıyla vaka yönetimi uygulanabilir.',
  YON + '’ne göre, vaka yönetiminde mağdurlara yönelik hizmetlerin planlama, uygulama, izleme ve koordinasyon işlemleri kaç adli destek görevlisi tarafından yürütülür?',
  ['Tek bir adli destek görevlisi'],
  ['İki adli destek görevlisi', 'Bir adli destek görevlisi ile bir müdür yardımcısı', 'Müdürlükteki bütün adli destek görevlileri', 'Üç kişilik bir adli destek ekibi', 'Müdür ile müdür yardımcıları', 'Bir adli destek görevlisi ile Cumhuriyet savcısı'],
  YON + ' m. 44/1 uyarınca vaka yönetimiyle, hizmetlere ilişkin planlama, uygulama, izleme ve koordinasyon işlemlerinin tek bir adli destek görevlisi tarafından etkin şekilde yürütülmesi amaçlanır.')

Q(B, 'orta', 'vaka', 'm20',
  'İş durumu ve coğrafi konum göz önüne alınarak adalet komisyonu bulunmayan yerlerde Bakanlık onayı ile müdürlükler veya müdürlüğe bağlı bürolar kurulabilir.',
  'Bir ilçede adalet komisyonu bulunmamaktadır, ancak iş durumu ve coğrafi konum nedeniyle adli destek hizmetlerinin sunulması gerekmektedir.\n**' + YON + '’ne göre, bu ilçede hizmet sunumu için aşağıdakilerden hangisi yapılabilir?**',
  ['Bakanlık onayı ile müdürlük veya müdürlüğe bağlı büro kurulabilir'],
  ['Valilik onayı ile müdürlük kurulabilir', 'Cumhuriyet başsavcılığı kararıyla Başkanlığa bağlı şube kurulabilir', 'Hiçbir surette müdürlük veya büro kurulamaz', 'Hâkimler ve Savcılar Kurulu kararıyla müdürlük kurulabilir', 'Belediye meclisi kararıyla büro kurulabilir', 'Baro onayı ile büro kurulabilir'],
  YON + ' m. 20/3 uyarınca iş durumu ve coğrafi konum göz önüne alınarak adalet komisyonu bulunmayan yerlerde Bakanlık onayı ile müdürlükler veya müdürlüğe bağlı bürolar kurulabilir.')

Q(B, 'zor', 'madde', 'm34',
  'Cumhuriyet savcısı veya hâkim tarafından ifade ve beyanının özel ortamda alınması gerektiği ya da şüpheli veya sanık ile yüz yüze gelmesinde sakınca bulunduğu değerlendirilen çocuk veya mağdurların ifade ve beyanları özel ortamda adli destek görevlisi aracılığıyla alınır.',
  YON + '’ne göre, mağdurun şüpheli veya sanık ile yüz yüze gelmesinde sakınca bulunduğunu değerlendirerek ifadesinin özel ortamda adli destek görevlisi aracılığıyla alınmasını sağlayacak makam aşağıdakilerden hangisidir?',
  ['Cumhuriyet savcısı veya hâkim'],
  ['Adli destek ve mağdur hizmetleri müdürü', 'Kolluk amiri', 'Müdür yardımcısı', 'Aile ve sosyal hizmetler il müdürü', 'Baro başkanı', 'Koordinasyon kurulu'],
  YON + ' m. 34/2 uyarınca Cumhuriyet savcısı veya hâkim tarafından özel ortamda alınması gerektiği ya da şüpheli veya sanık ile yüz yüze gelmesinde sakınca bulunduğu değerlendirilen çocuk veya mağdurların ifadeleri özel ortamda adli destek görevlisi aracılığıyla alınır.')

Q(B, 'zor', 'madde', 'm36',
  'Aile mahkemesinin görev alanına giren iş ve işlemlerde hâkimin istemi üzerine müdürlükçe adli destek görevlisi görevlendirilmek suretiyle aşağıdaki hizmetler sunulur: a) Davanın esasına girilmeden önce veya davanın görülmesi sırasında, mahkemece istenen konular hakkında taraflar arasındaki uyuşmazlık nedenlerine ilişkin sosyal inceleme yapmak ve rapor hazırlamak.',
  YON + '’ne göre, aile mahkemesinin görev alanına giren iş ve işlemlerde hâkimin istemi üzerine görevlendirilen adli destek görevlisi tarafından sunulan hizmetler arasında aşağıdakilerden hangisi __yer almaz__?',
  ['Tarafların boşanmasına karar vermek', 'Velayetin kime verileceğine karar vermek', 'Nafaka miktarını belirlemek'],
  ['Taraflar arasındaki uyuşmazlık nedenlerine ilişkin sosyal inceleme yapmak ve rapor hazırlamak', 'Çocuğun beyanına tekrar başvurulması hâlinde adli görüşme odasında alınacak beyan sırasında hazır bulunmak', 'Duruşmada dinlenilmesine karar verilen çocuğu duruşmaya hazırlamak ve duruşmada hazır bulunmak', 'Tarafların aile, boşanma veya ebeveyn danışmanlığına yönlendirilmesi hususunda aile mahkemesine görüş bildirmek', 'Çocuk ve ebeveynleri hakkında uygulanabilecek tedbirlere yönelik görüş bildirmek'],
  YON + ' m. 36/1 uyarınca adli destek görevlisi sosyal inceleme, çocuğun beyanında hazır bulunma, duruşmaya hazırlama, danışmanlığa yönlendirme hususunda görüş bildirme ve tedbirlere yönelik görüş bildirme gibi hizmetler sunar. Boşanma, velayet ve nafaka konusunda karar vermek mahkemenin görevidir.')

Q(B, 'orta', 'madde', 'm33',
  'İhbar ve şikâyette bulunmak istemesi hâlinde mağdur, Cumhuriyet başsavcılığına yönlendirilir.',
  YON + '’ne göre, adli destek ve mağdur hizmetleri müdürlüğüne başvuran mağdur ihbar ve şikâyette bulunmak isterse nereye yönlendirilir?',
  ['Cumhuriyet başsavcılığına'],
  ['Aile mahkemesine', 'Baro başkanlığına', 'Valiliğe', 'Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığına', 'Mülki idare amirliğine', 'Koordinasyon kuruluna'],
  YON + ' m. 33/1 uyarınca ihbar ve şikâyette bulunmak istemesi hâlinde mağdur Cumhuriyet başsavcılığına yönlendirilir.')

Q(B, 'orta', 'capraz-madde', 'm39',
  'Adli destek görevlileri tarafından suçun niteliği ve ağırlığı, mağdur üzerindeki etkisi ile tekrarlanma riski dikkate alınarak; a) Adli sürece dâhil olan çocuklar, b) Cinsel dokunulmazlığa karşı işlenen suçların mağdurları, c) Aile içi şiddet mağdurları, ç) Terör suçlarının mağdurları, d) İnsan ticareti suçunun mağdurları, hakkında bireysel değerlendirme yapılır.',
  YON + ' m. 39’a göre adli destek görevlilerince bireysel değerlendirme yapılacak mağdurlar arasında aşağıdakilerden hangisi __sayılmamıştır__?',
  ['Hırsızlık suçunun mağdurları', 'Hakaret suçunun mağdurları', 'Dolandırıcılık suçunun mağdurları'],
  ['Adli sürece dâhil olan çocuklar', 'Cinsel dokunulmazlığa karşı işlenen suçların mağdurları', 'Aile içi şiddet mağdurları', 'Terör suçlarının mağdurları', 'İnsan ticareti suçunun mağdurları'],
  YON + ' m. 39/1 uyarınca bireysel değerlendirme adli sürece dâhil olan çocuklar ile cinsel dokunulmazlığa karşı işlenen suçların, aile içi şiddetin, terör suçlarının ve insan ticareti suçunun mağdurları hakkında yapılır; hırsızlık, hakaret ve dolandırıcılık mağdurları bu sayıma girmez, ancak m. 39/2 uyarınca ön değerlendirme ile suçtan daha fazla etkilendiği anlaşılan diğer mağdurlar hakkında da yapılabilir.')

# ---- 63 sayili CBK ----
B = 'cb'
CBK = '63 sayılı Suç Mağdurlarının Desteklenmesine Dair Cumhurbaşkanlığı Kararnamesi'

Q(B, 'orta', 'madde', 'm3',
  'Mağdurların, bu Cumhurbaşkanlığı Kararnamesindeki hizmet ve yardımlardan faydalanabilmesi için kolluğa, Cumhuriyet başsavcılığına veya müdürlüğe başvurması gerekir. ... başvuru şartı çocuklar için aranmaz',
  CBK + '’ne göre, mağdurların hizmet ve yardımlardan faydalanabilmesi için kolluğa, Cumhuriyet başsavcılığına veya müdürlüğe başvurması gerekir; bu başvuru şartı aşağıdakilerden hangileri için __aranmaz__?',
  ['Çocuklar'],
  ['Kadınlar', 'Yaşlılar', 'Engelliler', 'Yabancı uyruklu mağdurlar', 'Aile içi şiddet mağdurları', 'Cinsel suç mağdurları'],
  CBK + ' m. 3/6 uyarınca mağdurların hizmet ve yardımlardan faydalanabilmesi için kolluğa, Cumhuriyet başsavcılığına veya müdürlüğe başvurması gerekir; m. 3/7 uyarınca başvuru şartı çocuklar için aranmaz.',
  ek=[(B, 'm3')][:0])

Q(B, 'zor', 'madde', 'm6',
  'Kasten öldürme ve bu suça teşebbüs, neticesi sebebiyle ağırlaşmış yaralama, çocuğun cinsel istismarı, nitelikli cinsel saldırı ve neticesi sebebiyle ağırlaşmış işkence suçlarından mağdur olanlara aşağıdaki hizmetler sunulur',
  CBK + ' m. 6’ya göre “bazı mağdurlara yönelik hizmetler” kapsamında hizmet sunulacak mağdurlar arasında aşağıdakilerden hangisi __sayılmamıştır__?',
  ['Hırsızlık suçunun mağduru', 'Hakaret suçunun mağduru', 'Dolandırıcılık suçunun mağduru'],
  ['Kasten öldürme suçuna teşebbüs nedeniyle mağdur olan', 'Neticesi sebebiyle ağırlaşmış yaralama suçundan mağdur olan', 'Çocuğun cinsel istismarı suçundan mağdur olan', 'Nitelikli cinsel saldırı suçundan mağdur olan', 'Neticesi sebebiyle ağırlaşmış işkence suçundan mağdur olan'],
  CBK + ' m. 6/1 uyarınca kasten öldürme ve teşebbüsü, neticesi sebebiyle ağırlaşmış yaralama, çocuğun cinsel istismarı, nitelikli cinsel saldırı ve neticesi sebebiyle ağırlaşmış işkence suçlarından mağdur olanlara belirtilen hizmetler sunulur.')

Q(B, 'dip', 'madde', 'm6',
  'Tutuklu veya hükümlülerin ceza infaz kurumlarından tahliyesine veya firarına ilişkin bilgiler ceza infaz kurumu müdürlüğünce mağdurun bulunduğu yer kolluk birimine bildirilir.',
  CBK + ' m. 6 kapsamında hizmet sunulan mağdurlar bakımından tutuklu veya hükümlülerin ceza infaz kurumlarından tahliyesine veya firarına ilişkin bilgiler kim tarafından kime bildirilir?',
  ['Ceza infaz kurumu müdürlüğünce mağdurun bulunduğu yer kolluk birimine'],
  ['Cumhuriyet başsavcılığınca mağdurun kendisine doğrudan', 'Adli destek ve mağdur hizmetleri müdürlüğünce mağdurun bulunduğu yer valiliğine', 'Kolluk birimince ceza infaz kurumu müdürlüğüne', 'Ceza ve Tevkifevleri Genel Müdürlüğünce Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığına', 'Mahkemece mağdurun vekiline yazılı olarak', 'Denetimli serbestlik müdürlüğünce mağdurun bulunduğu yer mülki idare amirine'],
  CBK + ' m. 6/1-b uyarınca bu bilgiler ceza infaz kurumu müdürlüğünce mağdurun bulunduğu yer kolluk birimine bildirilir; kolluk birimince yapılan değerlendirme sonucunda gerekli koruyucu ve önleyici tedbirler alınır, mağdur için tehlike oluşturabilecek hâllerde mağdura bilgi verilir.')

Q(B, 'zor', 'madde', 'm7',
  'Adli sisteme dahil olan çocuklar ile cinsel dokunulmazlığa karşı işlenen suçlardan veya aile içi şiddet, terör ve insan ticareti suçlarından mağdur olanların başvurmaları halinde müdürlük bünyesinde çalışan adli destek görevlileri tarafından bu maddedeki hizmetlerin sunulması amacıyla bireysel değerlendirme yapılır.',
  CBK + ' m. 7’ye göre, müdürlük bünyesinde çalışan adli destek görevlilerince bireysel değerlendirme yapılacak mağdur grupları arasında aşağıdakilerden hangisi __yer almaz__?',
  ['Mala zarar verme suçunun mağdurları', 'Hırsızlık suçunun mağdurları', 'Güveni kötüye kullanma suçunun mağdurları'],
  ['Adli sisteme dâhil olan çocuklar', 'Cinsel dokunulmazlığa karşı işlenen suçların mağdurları', 'Aile içi şiddet suçunun mağdurları', 'Terör suçunun mağdurları', 'İnsan ticareti suçunun mağdurları'],
  CBK + ' m. 7/1 uyarınca başvurmaları hâlinde adli sisteme dâhil çocuklar ile cinsel dokunulmazlığa karşı işlenen suçlardan veya aile içi şiddet, terör ve insan ticareti suçlarından mağdur olanlar hakkında bireysel değerlendirme yapılır.')

Q(B, 'orta', 'madde', 'm7',
  'Bireysel değerlendirme sonucunda kırılgan gruba girdiği tespit edilen mağdurlara adli destek görevlisi aracılığıyla sunulacak hizmetler şunlardır: ... Tedavi veya rehabilitasyona ihtiyaç duyan mağdurları yönlendirmek. ... Adli süreç boyunca etkin desteğe ihtiyaç duyduğu değerlendirilen mağdurlara yönelik hizmetlerde vaka yönetimi uygulamak.',
  CBK + ' m. 7’ye göre, kırılgan gruba girdiği tespit edilen mağdurlara adli destek görevlisi aracılığıyla sunulacak hizmetler arasında aşağıdakilerden hangisi __yer almaz__?',
  ['Şüpheli veya sanık hakkında adli kontrol kararı vermek', 'Mağdur adına kamu davası açmak', 'Mağdurun ifadesinin doğruluğuna dair bilirkişi raporu düzenlemek'],
  ['Mağdurun dinlenilmesinden önce kaygı düzeyini düşürmek amacıyla ortamı, ilgili kişileri ve süreci açıklamak', 'Cumhuriyet savcısı veya hâkimin isteği üzerine sosyal inceleme raporu hazırlamak', 'İfade ve beyan işlemlerinin adli görüşme odasında gerçekleştirilmesini Cumhuriyet savcısı veya hâkime önermek', 'Tedavi veya rehabilitasyona ihtiyaç duyan mağdurları yönlendirmek', 'Adli süreç boyunca etkin desteğe ihtiyaç duyan mağdurlara yönelik hizmetlerde vaka yönetimi uygulamak'],
  CBK + ' m. 7/3 uyarınca adli destek görevlisi aracılığıyla; ortamı ve süreci açıklamak, ifade için gerekli tedbirleri bildirmek ve mağdur dinlenirken yanında bulunmak, sosyal inceleme raporu hazırlamak, adli görüşme odasını önermek, yönlendirme ve vaka yönetimi hizmetleri sunulur.')

Q(B, 'orta', 'madde', 'm2',
  'Adli destek görevlisi: Adalet Bakanlığı ve adliye bünyesinde psikolog, pedagog ve sosyal çalışmacı kadrolarında çalışanları',
  CBK + '’ne göre, adli destek görevlisi olarak tanımlanan kişiler aşağıdakilerden hangileridir?',
  ['Adalet Bakanlığı ve adliye bünyesinde psikolog, pedagog ve sosyal çalışmacı kadrolarında çalışanlar'],
  ['Adalet Bakanlığı ve adliye bünyesinde avukat, hekim ve sosyolog kadrolarında çalışanlar', 'Adliyelerde görevli zabıt katipleri ve mübaşirler', 'Cumhuriyet savcıları ve hâkimler', 'Aile ve Sosyal Hizmetler Bakanlığı bünyesinde çalışan sosyal hizmet uzmanları', 'Barolarca görevlendirilen adli yardım avukatları', 'Kolluk birimlerinde görevli çocuk polisleri'],
  CBK + ' m. 2/1-a uyarınca adli destek görevlisi, Adalet Bakanlığı ve adliye bünyesinde psikolog, pedagog ve sosyal çalışmacı kadrolarında çalışanlardır.')

Q(B, 'orta', 'madde', 'm10',
  'Adli yargı ilk derece mahkemesi adalet komisyonu bulunan yerlerde Bakanlığa bağlı olarak Cumhuriyet başsavcılığının gözetim ve denetiminde müdürlük kurulur.',
  CBK + '’ne göre, adli yargı ilk derece mahkemesi adalet komisyonu bulunan yerlerde Bakanlığa bağlı olarak kurulan adli destek ve mağdur hizmetleri müdürlüğü hangi makamın gözetim ve denetimindedir?',
  ['Cumhuriyet başsavcılığının'],
  ['Adalet komisyonu başkanının', 'Valinin', 'Bölge adliye mahkemesi başkanının', 'Hâkimler ve Savcılar Kurulunun', 'Teftiş Kurulu Başkanlığının', 'Mülki idare amirinin'],
  CBK + ' m. 10/2 uyarınca adalet komisyonu bulunan yerlerde Bakanlığa bağlı olarak Cumhuriyet başsavcılığının gözetim ve denetiminde müdürlük kurulur.')

Q(B, 'orta', 'madde', 'm12',
  'Bu Cumhurbaşkanlığı Kararnamesi kapsamına giren hizmetlerin sunumuna ve hizmet sunumunda karşılaşılan sorunların çözümüne ilişkin önerilerde bulunmak üzere kamu kurum ve kuruluşlarının temsilcilerinin katılımıyla Bakanlıkta Danışma Kurulu, müdürlük bulunan yerlerde ise koordinasyon kurulu oluşturulur.',
  CBK + '’ne göre, hizmet sunumuna ve karşılaşılan sorunların çözümüne ilişkin önerilerde bulunmak üzere Bakanlıkta ve müdürlük bulunan yerlerde sırasıyla hangi kurullar oluşturulur?',
  ['Danışma Kurulu - koordinasyon kurulu'],
  ['Koordinasyon kurulu - Danışma Kurulu', 'Yüksek İstişare Kurulu - danışma kurulu', 'Danışma Kurulu - adalet komisyonu', 'İnsan Hakları Kurulu - koordinasyon kurulu', 'Mağdur Hakları Kurulu - denetim kurulu', 'Danışma Kurulu - mağdur hakları kurulu'],
  CBK + ' m. 12/1 uyarınca Bakanlıkta Danışma Kurulu, müdürlük bulunan yerlerde ise koordinasyon kurulu oluşturulur.')

Q(B, 'zor', 'madde', 'm11',
  'Cumhuriyet savcısı veya hâkim tarafından talep edilmesi halinde 3/7/2005 tarihli ve 5395 sayılı Çocuk Koruma Kanununun 15 inci maddesinin ikinci fıkrası, 22 nci maddesinin birinci ve ikinci fıkrası ile 34 üncü maddesi ve 5271 sayılı Kanunun 236 ncı maddesinin üçüncü ve dördüncü fıkrası gereğince yapılacak işlemlerde adli destek görevlisi görevlendirilir.',
  CBK + ' m. 11/2’ye göre, Cumhuriyet savcısı veya hâkim tarafından talep edilmesi hâlinde adli destek görevlisi görevlendirilecek işlemler, 5395 sayılı Kanun’un belirtilen maddelerinin yanında hangi kanunun hangi maddesinin hangi fıkralarına dayanır?',
  ['5271 sayılı Kanunun 236 ncı maddesinin üçüncü ve dördüncü fıkraları'],
  ['5271 sayılı Kanunun 236 ncı maddesinin birinci ve ikinci fıkraları', '5237 sayılı Kanunun 236 ncı maddesinin üçüncü ve dördüncü fıkraları', '5271 sayılı Kanunun 234 üncü maddesinin üçüncü ve dördüncü fıkraları', '5271 sayılı Kanunun 52 nci maddesinin ikinci ve üçüncü fıkraları', '6100 sayılı Kanunun 236 ncı maddesinin üçüncü ve dördüncü fıkraları', '4787 sayılı Kanunun 5 inci maddesinin ikinci ve üçüncü fıkraları'],
  CBK + ' m. 11/2 uyarınca adli destek görevlisi, 5395 sayılı Kanun m. 15/2, m. 22/1-2 ve m. 34 ile 5271 sayılı Kanun m. 236/3-4 gereğince yapılacak işlemlerde Cumhuriyet savcısı veya hâkimin talebi hâlinde görevlendirilir.')

Q(B, 'orta', 'madde', 'm9',
  'Ceza Muhakemesi Kanununun 236 ncı maddesinin beşinci ve altıncı fıkralarının uygulanması bakımından cinsel suç mağdurlarının tekrarlanan mağduriyetini önlemek, adli ve tıbbî işlemlerin bu alanda eğitimli görevliler tarafından tek seferde gerçekleştirilmesini temin etmek amacıyla Bakanlığın talebi üzerine Sağlık Bakanlığı tarafından cinsel suç mağdurlarına yönelik hizmet veren merkezler kurulur.',
  CBK + '’ne göre, cinsel suç mağdurlarının tekrarlanan mağduriyetini önlemek ve adli ve tıbbî işlemlerin tek seferde gerçekleştirilmesini temin etmek amacıyla cinsel suç mağdurlarına yönelik hizmet veren merkezler hangi makamın talebi üzerine kim tarafından kurulur?',
  ['Bakanlığın talebi üzerine Sağlık Bakanlığı tarafından'],
  ['Sağlık Bakanlığının talebi üzerine Adalet Bakanlığı tarafından', 'Cumhuriyet başsavcılığının talebi üzerine valilik tarafından', 'Aile ve Sosyal Hizmetler Bakanlığının talebi üzerine belediyeler tarafından', 'Hâkimler ve Savcılar Kurulunun talebi üzerine Adli Tıp Kurumu tarafından', 'Baroların talebi üzerine İçişleri Bakanlığı tarafından'],
  CBK + ' m. 9/1 uyarınca Bakanlığın talebi üzerine Sağlık Bakanlığı tarafından cinsel suç mağdurlarına yönelik hizmet veren merkezler kurulur.')
