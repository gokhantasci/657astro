# -*- coding: utf-8 -*-
from gece_b_01_core import Q

B = 'di'
K = '3071 sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun’a göre'

Q(B, 'orta', 'vaka', 'm4',
  ['dilekçe sahibinin adı-soyadı ve imzası ile iş veya ikametgâh adresinin bulunması gerekir.', 'c) 4 üncü maddede gösterilen şartlardan herhangi birini taşımayanlar', 'İncelenemezler.'],
  'Bir vatandaş, yetkili makama verdiği dilekçede adını-soyadını ve imzasını yazmış, ancak iş veya ikametgâh adresini göstermemiştir.\n**' + K + ', bu dilekçe hakkında aşağıdakilerden hangisi uygulanır?**',
  ['Dilekçe zorunlu şartlardan birini taşımadığı için incelenemez'],
  ['Dilekçe incelenir, eksik adres sonradan tamamlattırılır',
   'Dilekçe incelenir, yalnızca sonucu dilekçe sahibine bildirilmez',
   'Dilekçe, adres eksikliği nedeniyle yetkili idari makama gönderilir ve ayrıca dilekçe sahibine bilgi verilir',
   'Dilekçe yargı mercilerine gönderilir',
   'Dilekçe yalnızca imza bulunduğu için işleme alınır'],
  '3071 sayılı Kanun m. 4 uyarınca dilekçelerde dilekçe sahibinin adı-soyadı ve imzası ile iş veya ikametgâh adresinin bulunması gerekir; m. 6/c uyarınca bu şartlardan herhangi birini taşımayan dilekçeler incelenemez.',
  ek=['m6'])

Q(B, 'orta', 'vaka', 'm3',
  'Türkiye’de ikamet eden yabancılar karşılıklılık esası gözetilmek ve dilekçelerinin Türkçe yazılması kaydıyla bu haktan yararlanabilirler.',
  'Türkiye’de ikamet eden bir yabancı, Türkiye Büyük Millet Meclisine yabancı bir dilde yazılmış dilekçe vermiştir.\n**' + K + ', bu dilekçe bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Dilekçesi Türkçe yazılmadığı için dilekçe hakkından yararlanamaz'],
  ['Karşılıklılık esası gözetilmek şartıyla her dilde yazılmış dilekçesi incelenir',
   'Dilekçesi tercüme ettirilerek her hâlde incelenir',
   'Yabancı dilde yazılmış dilekçeler yalnızca Dışişleri Bakanlığına gönderilir',
   'Dilekçe, Türkiye’de ikamet eden yabancılar için Türkçe yazılma şartı aranmaksızın incelenir',
   'Dilekçe, yabancı bir dilde olsa da yalnızca idari makamlarca incelenir, Meclise gönderilemez'],
  '3071 sayılı Kanun m. 3 uyarınca Türkiye’de ikamet eden yabancılar karşılıklılık esası gözetilmek ve dilekçelerinin Türkçe yazılması kaydıyla dilekçe hakkından yararlanabilirler.')

Q(B, 'orta', 'vaka', 'm2',
  'Bu Kanun, Türk vatandaşları ve Türkiye’de ikamet eden yabancılar tarafından Türkiye Büyük Millet Meclisi ile idarî makamlara yapılan dilek ve şikâyetler hakkındaki başvuruları kapsar.',
  'Yurt dışında yaşayan ve Türkiye’de ikamet etmeyen yabancı uyruklu bir kişi, kendisiyle ilgili bir konuda Türkiye Büyük Millet Meclisine başvuruda bulunmuştur.\n**' + K + ', bu başvuru bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Kanun Türk vatandaşları ve Türkiye’de ikamet eden yabancıların başvurularını kapsadığından bu başvuru Kanun kapsamında değildir'],
  ['Kanun, karşılıklılık gözetilmeksizin tüm yabancıların başvurularını kapsar',
   'Başvuru yalnızca Türkçe yazılmışsa Kanun kapsamındadır',
   'Başvuru, kamu ile ilgili olduğu için Kanun kapsamındadır',
   'Başvuru Kanun kapsamındadır, ancak yalnızca idari makamlarca incelenir',
   'Başvuru Kanun kapsamındadır, ancak sonucu otuz gün yerine altmış gün içinde bildirilir'],
  '3071 sayılı Kanun m. 1 ve 2 uyarınca Kanun, Türk vatandaşları ve Türkiye’de ikamet eden yabancılar tarafından TBMM ile idari makamlara yapılan dilek ve şikâyet başvurularını kapsar; Türkiye’de ikamet etmeyen yabancı Kanun kapsamı dışındadır.',
  ek=['m3'])

Q(B, 'kolay', 'madde', 'm7',
  'dilekçe sahiplerine en geç otuz gün içinde gerekçeli olarak cevap verilir.',
  K + ', yetkili makamlara yapılan başvuruların sonucu veya yapılmakta olan işlemin safahatı hakkında dilekçe sahiplerine verilecek cevabın **niteliği** aşağıdakilerden hangisidir?',
  ['Gerekçeli olarak verilir'],
  ['Sözlü olarak verilir',
   'Yalnızca olumsuz sonuçlarda gerekçeli verilir',
   'Gerekçe gösterilmeksizin kısa bir yazıyla verilir',
   'Yalnızca ilgili makamın internet sitesinde ilan edilir',
   'Dilekçe sahibinin talep etmesi hâlinde yazılı olarak verilir'],
  '3071 sayılı Kanun m. 7 uyarınca yetkili makamlara yapılan başvuruların sonucu veya yapılmakta olan işlemin safahatı hakkında dilekçe sahiplerine en geç otuz gün içinde gerekçeli olarak cevap verilir.')

Q(B, 'zor', 'capraz-madde', 'm3',
  ['Türkiye’de ikamet eden yabancılar karşılıklılık esası gözetilmek ve dilekçelerinin Türkçe yazılması kaydıyla bu haktan yararlanabilirler.', 'b) Yargı mercilerinin görevine giren konularla ilgili olanlar', 'Türkiye Büyük Millet Meclisine gönderilen dilekçelerin, Dilekçe Komisyonunda incelenmesi ve karara bağlanması altmış gün içinde sonuçlandırılır.'],
  '3071 sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun’a göre;\nI. Türkiye’de ikamet eden yabancılar karşılıklılık esası gözetilmeksizin ve dilekçelerinin herhangi bir dilde yazılması kaydıyla dilekçe hakkından yararlanabilirler.\nII. Yargı mercilerinin görevine giren konularla ilgili dilekçeler incelenemez.\nIII. Türkiye Büyük Millet Meclisine gönderilen dilekçelerin Dilekçe Komisyonunda incelenmesi ve karara bağlanması altmış gün içinde sonuçlandırılır.\n**numaralanmış yargılar doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?**',
  ['Y D D'],
  ['D D D', 'D Y D', 'D D Y', 'Y Y D', 'Y D Y'],
  'I yanlıştır: m. 3 uyarınca yabancılar karşılıklılık esası gözetilmek ve dilekçelerinin Türkçe yazılması kaydıyla yararlanabilir. II doğrudur (m. 6/b). III doğrudur (m. 8).',
  ek=['m6', 'm8'])

Q(B, 'zor', 'madde', 'm8',
  'Dilekçe Komisyonu, görevleri ile ilgili olarak, kamu kurum ve kuruluşları, kamu kurumu niteliğindeki meslek kuruluşları ile özel kuruluşlardan her türlü bilgi ve belgeyi almak',
  K + ', Türkiye Büyük Millet Meclisi Dilekçe Komisyonu görevleri ile ilgili olarak aşağıdaki kuruluşlardan hangisinden her türlü bilgi ve belgeyi alabilir?',
  ['Kamu kurum ve kuruluşlarından',
   'Kamu kurumu niteliğindeki meslek kuruluşlarından',
   'Özel kuruluşlardan'],
  ['Yalnızca bakanlıklar ve bağlı kuruluşlarından',
   'Yalnızca valilikler ve kaymakamlıklardan',
   'Yalnızca yüksek yargı organlarından',
   'Yalnızca belediyeler ve il özel idarelerinden',
   'Yalnızca Türkiye Büyük Millet Meclisi Başkanlığına bağlı birimlerden'],
  '3071 sayılı Kanun m. 8 uyarınca Dilekçe Komisyonu görevleri ile ilgili olarak kamu kurum ve kuruluşları, kamu kurumu niteliğindeki meslek kuruluşları ile özel kuruluşlardan her türlü bilgi ve belgeyi almak, ilgilileri çağırıp bilgi almak, idari denetimin yapılmasını istemek, bilirkişi görevlendirmek ve yerinde inceleme yapmak yetkisine sahiptir.')

Q(B, 'orta', 'vaka', 'm5',
  'Dilekçe, konusuyla ilgili olmayan bir idari makama verilmesi durumunda, bu makam tarafından yetkili idari makama gönderilir ve ayrıca dilekçe sahibine de bilgi verilir.',
  'Bir vatandaşın belediye imar işlemine ilişkin dilekçesi, konuyla ilgili olmayan bir kamu kurumuna verilmiştir.\n**' + K + ', dilekçeyi alan kurum aşağıdakilerden hangisini yapmak zorundadır?**',
  ['Dilekçeyi yetkili idari makama gönderir ve ayrıca dilekçe sahibine de bilgi verir'],
  ['Dilekçeyi incelemeksizin iade eder ve dilekçe sahibine bilgi vermez',
   'Dilekçeyi yetkili makama göndermez, dilekçe sahibinden yetkili makama yeniden başvurmasını ister',
   'Dilekçeyi yargı mercilerine gönderir',
   'Dilekçeyi yetkili makama gönderir, ancak dilekçe sahibine bilgi verme zorunluluğu yoktur',
   'Dilekçeyi Türkiye Büyük Millet Meclisi Dilekçe Komisyonuna gönderir'],
  '3071 sayılı Kanun m. 5 uyarınca dilekçe, konusuyla ilgili olmayan bir idari makama verilirse bu makam tarafından yetkili idari makama gönderilir ve ayrıca dilekçe sahibine de bilgi verilir.')

Q(B, 'orta', 'madde', 'm8',
  'İlgili kamu kurum veya kuruluşları Türkiye Büyük Millet Meclisi Dilekçe Komisyonunca gönderilen dilekçeleri otuz gün içinde cevaplandırır.',
  'Türkiye Büyük Millet Meclisi Dilekçe Komisyonunca bir kamu kurumuna dilekçe gönderilmiştir.\n**' + K + ', bu kurumun dilekçeyi cevaplandırma süresi aşağıdakilerden hangisidir?**',
  ['Otuz gün'],
  ['On beş gün', 'Kırk beş gün', 'Altmış gün', 'Doksan gün', 'Yedi gün'],
  '3071 sayılı Kanun m. 8 uyarınca ilgili kamu kurum veya kuruluşları, Dilekçe Komisyonunca gönderilen dilekçeleri otuz gün içinde cevaplandırır. Komisyonun inceleme ve karara bağlama süresi ise altmış gündür.')
