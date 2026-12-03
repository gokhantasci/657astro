import yapi
yapi.TAG = 'b11'
from yapi import *
L = []
def Z(kod, bolum, *a, **k): L.append(Q(kod, bolum, *a, **k))
I = '2577 sayılı İdari Yargılama Usulü Kanunu’na göre, '
B1, B2 = '2577:birinci-bolum', '2577:ikinci-ucuncu-bolum'

Z('2577', B1, 'kolay', 'madde', 'İYUK m. 1', [('2577', '1')],
  'Danıştay, bölge idare mahkemeleri, idare mahkemeleri ve vergi mahkemelerinde yazılı yargılama usulü uygulanır ve inceleme evrak üzerinde yapılır',
  I + 'Danıştay, bölge idare mahkemeleri, idare ve vergi mahkemelerinde uygulanan yargılama usulü aşağıdakilerden hangisidir?',
  ['Yazılı yargılama usulü; inceleme evrak üzerinde yapılır.'],
  ['Sözlü yargılama usulü; inceleme yalnızca duruşmada yapılır.', 'Basit yargılama usulü; inceleme yalnızca keşifle yapılır.', 'Karma yargılama usulü; duruşma zorunludur.', 'Tahkim usulü; inceleme hakem heyetince yapılır.'],
  'İYUK m. 1 uyarınca bu mahkemelerde yazılı yargılama usulü uygulanır ve inceleme evrak üzerinde yapılır.')
Z('2577', B1, 'orta', 'madde', 'İYUK m. 3', [('2577', '3')],
  'İdari davalar, Danıştay, idare mahkemesi ve vergi mahkemesi başkanlıklarına hitaben yazılmış imzalı dilekçelerle açılır',
  I + 'idari davalar hangi usulle açılır?',
  ['Danıştay, idare mahkemesi ve vergi mahkemesi başkanlıklarına hitaben yazılmış imzalı dilekçelerle'],
  ['Cumhuriyet başsavcılıklarına verilen sözlü beyanla', 'İlgili idareye verilen ihtarname ile', 'Yalnızca noter aracılığıyla çekilen ihtarnameyle', 'Yalnızca asliye hukuk mahkemesine hitaben yazılmış dilekçeyle'],
  'İYUK m. 3 uyarınca idari davalar Danıştay, idare mahkemesi ve vergi mahkemesi başkanlıklarına hitaben yazılmış imzalı dilekçelerle açılır.')
Z('2577', B1, 'zor', 'madde', 'İYUK m. 3', [('2577', '3')],
  'Dava konusu kararın ve belgelerin asılları veya örnekleri dava dilekçesine eklenir. Dilekçeler ile bunlara ekli evrakın örnekleri karşı taraf sayısından bir fazla olur',
  I + 'dilekçeler ile bunlara ekli evrakın örnek sayısı hakkında aşağıdakilerden hangisi doğrudur?',
  ['Örnekler karşı taraf sayısından bir fazla olur.'],
  ['Örnekler karşı taraf sayısı kadar olur.', 'Örnekler karşı taraf sayısının iki katı olur.', 'Yalnızca asıl nüsha verilir, örnek aranmaz.', 'Örnekler yalnızca üç adet olur.'],
  'İYUK m. 3 uyarınca dilekçeler ile bunlara ekli evrakın örnekleri karşı taraf sayısından bir fazla olur.')
Z('2577', B1, 'orta', 'madde', 'İYUK m. 6', [('2577', '6')],
  'Dava bu kaydın yapıldığı tarihte açılmış sayılır',
  I + 'harç ve posta ücretleri alındıktan sonra deftere kaydı yapılan dilekçeyle açılan dava hangi tarihte açılmış sayılır?',
  ['Dilekçenin deftere kaydının yapıldığı tarihte'],
  ['Dilekçenin davalıya tebliğ edildiği tarihte', 'Savunmanın verildiği tarihte', 'İlk inceleme kararının verildiği tarihte', 'Dilekçenin imzalandığı tarihte'],
  'İYUK m. 6 uyarınca harç ve posta ücretleri alındıktan sonra dilekçenin deftere kaydı yapılır ve dava bu kaydın yapıldığı tarihte açılmış sayılır.')
Z('2577', B1, 'zor', 'madde', 'İYUK m. 6', [('2577', '6')],
  '4 ncü maddede yazılı diğer yerlere verilen dilekçeler, en geç üç gün içinde Danıştay veya ait olduğu mahkeme başkanlığına taahhütlü olarak gönderilir',
  I + '4. maddede yazılı diğer yerlere (örneğin idare veya vergi mahkemesi bulunmayan yerlerde asliye hukuk hâkimliği) verilen dilekçeler en geç kaç gün içinde ilgili mahkeme başkanlığına nasıl gönderilir?',
  ['En geç üç gün içinde taahhütlü olarak'],
  ['En geç yedi gün içinde adi posta ile', 'En geç on beş gün içinde elden', 'En geç otuz gün içinde kurye ile', 'Aynı gün içinde faksla'],
  'İYUK m. 6 uyarınca 4. maddede yazılı diğer yerlere verilen dilekçeler en geç üç gün içinde Danıştay veya ait olduğu mahkeme başkanlığına taahhütlü olarak gönderilir.')
Z('2577', B1, 'orta', 'madde', 'İYUK m. 7', [('2577', '7')],
  'Dava açma süresi, özel kanunlarında ayrı süre gösterilmeyen hallerde Danıştayda ve idare mahkemelerinde altmış ve vergi mahkemelerinde otuz gündür',
  I + 'özel kanunlarında ayrı süre gösterilmeyen hâllerde dava açma süresi Danıştay ve idare mahkemelerinde ile vergi mahkemelerinde sırasıyla kaç gündür?',
  ['Altmış gün; otuz gün'], ['Otuz gün; altmış gün', 'Altmış gün; on beş gün', 'Doksan gün; otuz gün', 'Yedi gün; otuz gün'],
  'İYUK m. 7 uyarınca özel kanunlarında ayrı süre gösterilmeyen hâllerde dava açma süresi Danıştayda ve idare mahkemelerinde altmış, vergi mahkemelerinde otuz gündür.')
Z('2577', B1, 'zor', 'madde', 'İYUK m. 7', [('2577', '7')],
  'Adresleri belli olmayanlara özel kanunlarındaki hükümlere göre ilan yoluyla bildirim yapılan hallerde, özel kanununda aksine bir hüküm bulunmadıkça süre, son ilan tarihini izleyen günden itibaren onbeş gün sonra işlemeye başlar',
  I + 'adresleri belli olmayanlara ilan yoluyla bildirim yapılan hâllerde, özel kanunda aksine hüküm yoksa dava açma süresi ne zaman işlemeye başlar?',
  ['Son ilan tarihini izleyen günden itibaren onbeş gün sonra'],
  ['İlanın ilk yapıldığı tarihi izleyen günden itibaren', 'Son ilan tarihini izleyen günden itibaren otuz gün sonra', 'İlan tarihinden itibaren yedi gün sonra', 'İlan tarihini izleyen aybaşından itibaren'],
  'İYUK m. 7 uyarınca ilan yoluyla bildirim yapılan hâllerde süre, özel kanunda aksine hüküm bulunmadıkça son ilan tarihini izleyen günden itibaren onbeş gün sonra işlemeye başlar.')
Z('2577', B1, 'orta', 'madde', 'İYUK m. 8', [('2577', '8')],
  'Tatil günleri sürelere dahildir. Şu kadarki, sürenin son günü tatil gününe rastlarsa, süre tatil gününü izleyen çalışma gününün bitimine kadar uzar',
  I + 'sürenin son günü tatil gününe rastlarsa ne olur?',
  ['Süre, tatil gününü izleyen çalışma gününün bitimine kadar uzar.'],
  ['Süre tatil gününden önceki çalışma günü sona erer.', 'Süre kendiliğinden yedi gün uzar.', 'Süre kendiliğinden otuz gün uzar.', 'Süre dolmuş sayılır ve dava süreden reddedilir.'],
  'İYUK m. 8 uyarınca tatil günleri sürelere dâhildir; ancak sürenin son günü tatil gününe rastlarsa süre, tatil gününü izleyen çalışma gününün bitimine kadar uzar.')
Z('2577', B1, 'zor', 'madde', 'İYUK m. 8', [('2577', '8')],
  'Bu Kanunda yazılı sürelerin bitmesi çalışmaya ara verme zamanına rastlarsa bu süreler, ara vermenin sona erdiği günü izleyen tarihten itibaren yedi gün uzamış sayılır',
  I + 'kanunda yazılı sürelerin bitmesi çalışmaya ara verme (adli tatil) zamanına rastlarsa bu süreler ne kadar uzamış sayılır?',
  ['Ara vermenin sona erdiği günü izleyen tarihten itibaren yedi gün'],
  ['Ara vermenin sona erdiği günden itibaren otuz gün', 'Ara vermenin sona erdiği günü izleyen tarihten itibaren üç gün', 'Ara verme süresi kadar', 'Ara vermenin sona erdiği günden itibaren on beş gün'],
  'İYUK m. 8 uyarınca sürelerin bitmesi çalışmaya ara verme zamanına rastlarsa süreler, ara vermenin sona erdiği günü izleyen tarihten itibaren yedi gün uzamış sayılır.')
Z('2577', B1, 'orta', 'madde', 'İYUK m. 10', [('2577', '10')],
  'Otuz gün içinde bir cevap verilmezse istek reddedilmiş sayılır',
  I + 'haklarında idari davaya konu olabilecek bir işlemin yapılması için idareye başvuran ilgiliye otuz gün içinde cevap verilmezse sonuç ne olur?',
  ['İstek reddedilmiş sayılır.'], ['İstek kabul edilmiş sayılır.', 'Başvuru yenilenmedikçe hiçbir hukuki sonuç doğmaz.', 'Dava açma hakkı ortadan kalkar.', 'İdareye ek otuz gün süre verilmiş sayılır.'],
  'İYUK m. 10 uyarınca otuz gün içinde cevap verilmezse istek reddedilmiş sayılır; ilgili bu tarihten itibaren dava açma süresi içinde dava açabilir.')
Z('2577', B1, 'zor', 'madde', 'İYUK m. 10', [('2577', '10')],
  'Ancak, bekleme süresi başvuru tarihinden itibaren dört ayı geçemez',
  I + 'idarenin otuz gün içinde verdiği cevap kesin değilse ilgilinin kesin cevabı beklemesi hâlinde bekleme süresi en çok ne kadardır?',
  ['Başvuru tarihinden itibaren dört ay'], ['Başvuru tarihinden itibaren iki ay', 'Başvuru tarihinden itibaren altı ay', 'Başvuru tarihinden itibaren bir yıl', 'Başvuru tarihinden itibaren altmış gün'],
  'İYUK m. 10 uyarınca otuz günlük süre içinde verilen cevap kesin değilse ilgili kesin cevabı bekleyebilir; ancak bekleme süresi başvuru tarihinden itibaren dört ayı geçemez.')
Z('2577', B1, 'orta', 'madde', 'İYUK m. 11', [('2577', '11')],
  'Bu başvurma, işlemeye başlamış olan idari dava açma süresini durdurur',
  I + 'idari dava açılmadan önce idari işlemin kaldırılması, geri alınması veya değiştirilmesi için üst makama yapılan başvurunun dava açma süresine etkisi nedir?',
  ['İşlemeye başlamış olan dava açma süresini durdurur.'],
  ['Dava açma süresini hiç etkilemez.', 'Dava açma süresini yeniden başlatır ve sıfırlar.', 'Dava açma süresini yarıya indirir.', 'Dava açma hakkını sona erdirir.'],
  'İYUK m. 11 uyarınca idari dava açma süresi içinde yapılan bu başvuru, işlemeye başlamış olan idari dava açma süresini durdurur.')
Z('2577', B1, 'zor', 'madde', 'İYUK m. 11', [('2577', '11')],
  'İsteğin reddedilmesi veya reddedilmiş sayılması halinde dava açma süresi yeniden işlemeye başlar ve başvurma tarihine kadar geçmiş süre de hesaba katılır',
  I + 'üst makama yapılan başvurunun reddedilmesi veya reddedilmiş sayılması hâlinde dava açma süresi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Süre yeniden işlemeye başlar ve başvuru tarihine kadar geçmiş süre de hesaba katılır.'],
  ['Süre baştan yeniden başlar; geçmiş süre hesaba katılmaz.', 'Süre dolmuş sayılır.', 'Süre otuz gün uzatılmış sayılır.', 'Dava yalnızca vergi mahkemesinde açılabilir.'],
  'İYUK m. 11 uyarınca isteğin reddedilmesi veya reddedilmiş sayılması hâlinde dava açma süresi yeniden işlemeye başlar ve başvurma tarihine kadar geçmiş süre de hesaba katılır.')
Z('2577', B1, 'zor', 'madde', 'İYUK m. 13', [('2577', '13')],
  'bu eylemleri yazılı bildirim üzerine veya başka süretle öğrendikleri tarihten itibaren bir yıl ve her halde eylem tarihinden itibaren beş yıl içinde ilgili idareye başvurarak haklarının yerine getirilmesini istemeleri gereklidir',
  I + 'idari eylemlerden hakları ihlal edilenlerin dava açmadan önce idareye başvurma süreleri aşağıdakilerden hangisidir?',
  ['Eylemi öğrenmelerinden itibaren bir yıl ve her hâlde eylem tarihinden itibaren beş yıl'],
  ['Eylemi öğrenmelerinden itibaren altmış gün ve her hâlde eylem tarihinden itibaren bir yıl', 'Eylem tarihinden itibaren on yıl', 'Eylemi öğrenmelerinden itibaren altı ay ve her hâlde eylem tarihinden itibaren üç yıl', 'Eylemi öğrenmelerinden itibaren otuz gün'],
  'İYUK m. 13 uyarınca idari eylemlerden hakları ihlal edilenler, dava açmadan önce eylemi öğrendikleri tarihten itibaren bir yıl ve her hâlde eylem tarihinden itibaren beş yıl içinde ilgili idareye başvurmalıdır.')
Z('2577', B1, 'orta', 'madde', 'İYUK m. 16', [('2577', '16')],
  'Taraflar, yapılacak tebliğlere karşı, tebliğ tarihinden itibaren otuz gün içinde cevap verebilirler',
  I + 'taraflar yapılacak tebliğlere karşı tebliğ tarihinden itibaren kaç gün içinde cevap verebilir?',
  ['Otuz gün'], ['Yedi gün', 'On beş gün', 'Kırk beş gün', 'Altmış gün'],
  'İYUK m. 16 uyarınca taraflar, yapılacak tebliğlere karşı tebliğ tarihinden itibaren otuz gün içinde cevap verebilirler; bu süre haklı sebeplerle bir defaya mahsus olarak en fazla otuz gün uzatılabilir.')
Z('2577', B1, 'zor', 'madde', 'İYUK m. 16', [('2577', '16')],
  'Bu süre, ancak haklı sebeplerin bulunması halinde, taraflardan birinin isteği üzerine görevli mahkeme kararı ile otuz günü geçmemek ve bir defaya mahsus olmak üzere uzatılabilir',
  I + 'cevap verme süresinin uzatılması hakkında aşağıdakilerden hangisi doğrudur?',
  ['Haklı sebep bulunması hâlinde, istek üzerine mahkeme kararıyla otuz günü geçmemek ve bir defaya mahsus olmak üzere uzatılabilir.'],
  ['Süre hiçbir koşulda uzatılamaz.', 'Süre kendiliğinden iki katına çıkar.', 'Süre, süre bittikten sonra da istenirse uzatılabilir.', 'Süre, her başvuruda otuz gün olmak üzere sınırsız uzatılabilir.'],
  'İYUK m. 16 uyarınca cevap süresi, haklı sebeplerin bulunması hâlinde taraflardan birinin isteği üzerine mahkeme kararıyla otuz günü geçmemek ve bir defaya mahsus olmak üzere uzatılabilir; sürenin geçmesinden sonra yapılan uzatma talepleri kabul edilmez.')
Z('2577', B1, 'orta', 'madde', 'İYUK m. 19', [('2577', '19')],
  'Duruşma yapıldıktan sonra en geç onbeş gün içinde karar verilir',
  I + 'duruşma yapıldıktan sonra en geç kaç gün içinde karar verilir?',
  ['On beş gün'], ['Yedi gün', 'Otuz gün', 'Kırk beş gün', 'Altmış gün'],
  'İYUK m. 19 uyarınca duruşma yapıldıktan sonra en geç onbeş gün içinde karar verilir.')
Z('2577', B1, 'kolay', 'madde', 'İYUK m. 27', [('2577', '27')],
  'Danıştayda veya idari mahkemelerde dava açılması dava edilen idari işlemin yürütülmesini durdurmaz',
  I + 'dava açılmasının dava edilen idari işlemin yürütülmesine etkisi nedir?',
  ['Yürütmeyi durdurmaz.'], ['Yürütmeyi kendiliğinden durdurur.', 'Yürütmeyi otuz gün süreyle durdurur.', 'Yürütmeyi yalnızca vergi davalarında durdurur.', 'İşlemi geçersiz kılar.'],
  'İYUK m. 27 uyarınca dava açılması dava edilen idari işlemin yürütülmesini durdurmaz.')
Z('2577', B1, 'orta', 'madde', 'İYUK m. 27', [('2577', '27')],
  'idari işlemin uygulanması halinde telafisi güç veya imkânsız zararların doğması ve idari işlemin açıkça hukuka aykırı olması şartlarının birlikte gerçekleşmesi durumunda',
  I + 'yürütmenin durdurulmasına karar verilebilmesi için hangi şartların birlikte gerçekleşmesi gerekir?',
  ['İşlemin uygulanması hâlinde telafisi güç veya imkânsız zararların doğması ve işlemin açıkça hukuka aykırı olması'],
  ['Yalnızca işlemin hukuka aykırı olması', 'Yalnızca davacının talep etmiş olması', 'İşlemin kamu yararına aykırı olması ve idarenin savunma vermemiş olması', 'Davanın duruşmalı yapılması ve teminat yatırılması'],
  'İYUK m. 27 uyarınca yürütmenin durdurulması için idari işlemin uygulanması hâlinde telafisi güç veya imkânsız zararların doğması ve idari işlemin açıkça hukuka aykırı olması şartlarının birlikte gerçekleşmesi gerekir.')
Z('2577', B1, 'orta', 'madde', 'İYUK m. 28', [('2577', '28')],
  'Bu süre hiçbir şekilde kararın idareye tebliğinden başlayarak otuz günü geçemez',
  I + 'mahkeme kararlarının gereğini yerine getirmek üzere idarenin işlem tesis etmesi için öngörülen süre kararın idareye tebliğinden itibaren en fazla kaç günü geçemez?',
  ['Otuz gün'], ['Yedi gün', 'On beş gün', 'Kırk beş gün', 'Altmış gün'],
  'İYUK m. 28 uyarınca idare, mahkeme kararlarının gereğine göre gecikmeksizin işlem tesis etmeye veya eylemde bulunmaya mecburdur; bu süre kararın idareye tebliğinden başlayarak otuz günü geçemez.')

Z('2577', B2, 'orta', 'madde', 'İYUK m. 32', [('2577', '32')],
  'yetkili idare mahkemesi, dava konusu olan idari işlemi veya idari sözleşmeyi yapan idari merciin bulunduğu yerdeki idare mahkemesidir',
  I + 'Kanunda veya özel kanunlarda yetkili idare mahkemesi gösterilmemişse yetkili mahkeme hangisidir?',
  ['Dava konusu idari işlemi veya idari sözleşmeyi yapan idari merciin bulunduğu yerdeki idare mahkemesi'],
  ['Davacının yerleşim yerindeki idare mahkemesi', 'Ankara idare mahkemeleri', 'Davalı idarenin merkezinin bulunduğu yerdeki asliye hukuk mahkemesi', 'Davacının seçtiği herhangi bir idare mahkemesi'],
  'İYUK m. 32 uyarınca göreve ilişkin hükümler saklı kalmak şartıyla, yetkili idare mahkemesi gösterilmemişse yetkili mahkeme dava konusu işlemi veya idari sözleşmeyi yapan idari merciin bulunduğu yerdeki idare mahkemesidir.')
Z('2577', B2, 'zor', 'madde', 'İYUK m. 33', [('2577', '33')],
  'Kamu görevlilerinin atanması ve nakilleri ile ilgili davalarda yetkili mahkeme, kamu görevlilerinin yeni veya eski görev yeri idare mahkemesidir',
  I + 'kamu görevlilerinin atanması ve nakilleri ile ilgili davalarda yetkili mahkeme hangisidir?',
  ['Kamu görevlisinin yeni veya eski görev yeri idare mahkemesi'],
  ['Yalnızca kamu görevlisinin ikametgâhının bulunduğu yer idare mahkemesi', 'Yalnızca Ankara idare mahkemeleri', 'Kamu görevlisinin son görev yaptığı yer asliye hukuk mahkemesi', 'Atamayı yapan Bakanlık merkezinin bulunduğu yer vergi mahkemesi'],
  'İYUK m. 33 uyarınca kamu görevlilerinin atanması ve nakilleri ile ilgili davalarda yetkili mahkeme, kamu görevlilerinin yeni veya eski görev yeri idare mahkemesidir.')
Z('2577', B2, 'zor', 'madde', 'İYUK m. 33', [('2577', '33')],
  'Kamu görevlilerinin görevlerine son verilmesi, emekli edilmeleri veya görevden uzaklaştırılmaları ile ilgili davalarda yetkili mahkeme, kamu görevlisinin son görev yaptığı yer idare mahkemesidir',
  I + 'kamu görevlilerinin görevlerine son verilmesi, emekli edilmeleri veya görevden uzaklaştırılmaları ile ilgili davalarda yetkili mahkeme hangisidir?',
  ['Kamu görevlisinin son görev yaptığı yer idare mahkemesi'],
  ['Kamu görevlisinin ilk göreve başladığı yer idare mahkemesi', 'Kamu görevlisinin ikametgâhının bulunduğu yer asliye hukuk mahkemesi', 'Yalnızca Danıştay', 'Kurumun merkezinin bulunduğu yer vergi mahkemesi'],
  'İYUK m. 33 uyarınca görevlerine son verilmesi, emekli edilmeleri veya görevden uzaklaştırılmaları ile ilgili davalarda yetkili mahkeme, kamu görevlisinin son görev yaptığı yer idare mahkemesidir.')
Z('2577', B2, 'zor', 'madde', 'İYUK m. 33', [('2577', '33')],
  'Kamu görevlilerinin görevle ilişkisinin kesilmesi sonucunu doğurmayan disiplin cezaları ile ilerleme, yükselme, sicil, intibak ve diğer özlük ve parasal hakları',
  I + 'görevle ilişkinin kesilmesi sonucunu doğurmayan disiplin cezaları ile ilerleme, yükselme, sicil, intibak ve diğer özlük ve parasal haklara ilişkin davalarda yetkili mahkeme hangisidir?',
  ['İlgilinin görevli bulunduğu yer idare mahkemesi'],
  ['İlgilinin son görev yaptığı yer vergi mahkemesi', 'Yalnızca Ankara bölge idare mahkemesi', 'İlgilinin ikametgâhının bulunduğu yer asliye hukuk mahkemesi', 'Kurumun merkezinin bulunduğu yer idare mahkemesi'],
  'İYUK m. 33 uyarınca bu davalarda yetkili mahkeme ilgilinin görevli bulunduğu yer idare mahkemesidir.')
Z('2577', B2, 'orta', 'madde', 'İYUK m. 45', [('2577', '45')],
  'kararın tebliğinden itibaren otuz gün içinde istinaf yoluna başvurulabilir',
  I + 'idare ve vergi mahkemelerinin kararlarına karşı istinaf yoluna kararın tebliğinden itibaren kaç gün içinde başvurulabilir?',
  ['Otuz gün'], ['Yedi gün', 'On beş gün', 'Kırk beş gün', 'Altmış gün'],
  'İYUK m. 45 uyarınca idare ve vergi mahkemelerinin kararlarına karşı kararın tebliğinden itibaren otuz gün içinde, yargı çevresindeki bölge idare mahkemesine istinaf yoluna başvurulabilir.')
Z('2577', B2, 'orta', 'madde', 'İYUK m. 46', [('2577', '46')],
  'Belli bir meslekten, kamu görevinden veya öğrencilik statüsünden çıkarılma sonucunu doğuran işlemlere karşı açılan iptal davaları',
  I + 'aşağıdaki davalardan hangisinde Danıştay temyiz incelemesi, kararın tebliğinden itibaren otuz gün içinde yapılabilir?',
  ['Belli bir meslekten, kamu görevinden veya öğrencilik statüsünden çıkarılma sonucunu doğuran işlemlere karşı açılan iptal davası'],
  ['Kamu görevlisinin yıllık izin talebinin reddine ilişkin dava', 'Ders programı değişikliğine karşı açılan dava', 'Kıdem tazminatına ilişkin adli yargıda açılan dava', 'Tapu kaydındaki beyan şerhinin kaldırılmasına ilişkin dava'],
  'İYUK m. 46 uyarınca belli bir meslekten, kamu görevinden veya öğrencilik statüsünden çıkarılma sonucunu doğuran işlemlere karşı açılan iptal davalarında karar, Danıştayda kararın tebliğinden itibaren otuz gün içinde temyiz edilebilir.')

if HATALAR:
    for h in HATALAR: print('HATA', h)
else:
    print(len(L), 'soru, toplam', kaydet(L))
