# 6098 Türk Borçlar Kanunu soruları (icra:ttk-tbk)
import json
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
exec(compile(open(D + 'gece-a-02-lib.py', encoding='utf-8').read(), 'lib', 'exec'))
_n = [2]
def t(sev, tur, mno, nos, soru, dogru, yanlis, acik, ek=()):
    _n[0] += 1
    ms = [n for n, _ in nos]
    Q('icra-tbk-%03d' % _n[0], '6098', 'icra:ttk-tbk', '6098', sev, tur,
      '6098 s. Türk Borçlar Kanunu m. ' + mno, [('6098', m) for m in ms], nos, soru, dogru, yanlis, acik)
K = '6098 sayılı Türk Borçlar Kanunu’na göre'

t('kolay', 'madde', '3', [('3', (0, 1))],
  f'{K}, kabul için süre belirleyerek sözleşme yapılmasını öneren kimse, önerisiyle ne zamana kadar bağlıdır?',
  ['Belirlediği sürenin sona ermesine kadar'],
  ['Önerinin ulaştığı günün sonuna kadar', 'Kabulün gönderildiği ana kadar', 'Hâkimin belirleyeceği uygun süreye kadar', 'Önerinin yapıldığı günü izleyen yedinci günün sonuna kadar', 'Karşı tarafın öneriyi öğrendiği tarihi izleyen otuz güne kadar', 'Taraflardan birinin ölümüne kadar'],
  'TBK m. 3 uyarınca kabul için süre belirleyen öneren, sürenin sona ermesine kadar önerisiyle bağlıdır; kabul bu süre içinde kendisine ulaşmazsa bağlılıktan kurtulur.')

t('kolay', 'madde', '4/1', [('4', (0,))],
  f'{K}, kabul için süre belirlenmeksizin hazır olan bir kişiye yapılan öneri hemen kabul edilmezse aşağıdakilerden hangisi doğrudur?',
  ['Öneren, önerisiyle bağlılıktan kurtulur.'],
  ['Öneri kendiliğinden kabul edilmiş sayılır.', 'Öneren, bir gün daha önerisiyle bağlı kalır.', 'Öneri, hâkim kararıyla bağlayıcı hâle gelir.', 'Öneren, kabul süresini bir hafta uzatmak zorundadır.', 'Öneri hükümsüz olur ve öneren tazminat öder.', 'Öneren, önerisiyle üç gün süreyle bağlı kalır.'],
  'TBK m. 4/1 uyarınca süre belirlenmeksizin hazır olana yapılan öneri hemen kabul edilmezse öneren bağlılıktan kurtulur.')

t('orta', 'vaka-yorum', '4/2', [('4', (1,))],
  'Bir mal sahibi, aracı olmaksızın telefonla görüştüğü kişiye belirli bir bedelle malını satmayı önermiştir. Süre belirtilmemiştir.\n**Buna göre bu öneri, TBK bakımından aşağıdakilerden hangisi gibi değerlendirilir?**',
  ['Hazır olanlar arasında yapılmış'],
  ['Hazır olmayanlar arasında yapılmış', 'Yalnızca bir davet', 'Kabul süresi yedi gün olan', 'Ancak yazılı kabulle bağlayıcı olan', 'Noter aracılığıyla yapılması gereken'],
  'TBK m. 4/2 uyarınca telefon, bilgisayar gibi iletişim sağlayabilen araçlarla doğrudan iletişim sırasında yapılan öneri hazır olanlar arasında yapılmış sayılır; hemen kabul edilmezse öneren bağlılıktan kurtulur.')

t('orta', 'madde', '5/3', [('5', (2,))],
  f'{K}, zamanında gönderilen kabul önerene geç ulaşır ve öneren onunla bağlı olmak istemezse önerenin yükümlülüğü aşağıdakilerden hangisidir?',
  ['Durumu hemen kabul edene bildirmek'],
  ['Durumu otuz gün içinde noter aracılığıyla bildirmek', 'Kabulü hâkim onayına sunmak', 'Karşı tarafa sözleşme bedelinin yarısını ödemek', 'Yeni bir öneri hazırlayıp göndermek', 'Kabulün geç ulaştığını ilanla duyurmak'],
  'TBK m. 5/3 gereği öneren geç ulaşan kabulle bağlı olmak istemiyorsa durumu hemen kabul edene bildirmek zorundadır; aksi hâlde sözleşme kurulmuş sayılır.')

t('orta', 'vaka-yorum', '7', [('7', (0,))],
  'Bir şirket, kendisine hiçbir sipariş verilmediği hâlde bir kişiye kitap seti göndermiştir. Kişi bu seti almıştır.\n**Buna göre aşağıdakilerden hangileri doğrudur?**',
  ['Gönderilmesi öneri sayılmaz.', 'Alan kişi, seti geri göndermekle yükümlü değildir.', 'Alan kişi, seti saklamakla yükümlü değildir.'],
  ['Alan kişi, seti yedi gün içinde geri göndermek zorundadır.', 'Alan kişinin susması kabul sayılır.', 'Alan kişi, setin bedelini ödemek zorundadır.', 'Alan kişi, seti hâkim kararıyla saklamak zorundadır.', 'Gönderi, kabul beklenen bir öneridir.', 'Alan kişi, kargo giderini ödemekle yükümlüdür.'],
  'TBK m. 7 uyarınca ısmarlanmamış bir şeyin gönderilmesi öneri sayılmaz; şeyi alan kişi onu geri göndermek veya saklamakla yükümlü değildir.')

t('orta', 'madde', '9/2', [('9', (1,))],
  f'{K}, ödül vaadinde bulunan kimse sonucun gerçekleşmesinden önce sözünden cayarsa aşağıdakilerden hangisi doğrudur?',
  ['Uygun giderleri öder; toplamı ödülü aşamaz.'],
  ['Ödülün iki katını öder.', 'Vaat kendiliğinden kalkar, ödeme yapmaz.', 'Giderleri sınırsız öder.', 'Ödülün yarısını peşin öder.', 'İlan giderlerini öder.', 'Ödülün tamamını öder.'],
  'TBK m. 9/2 uyarınca ödül vaadinden sonuçtan önce cayan veya sonucun gerçekleşmesini engelleyen, dürüstlük kurallarına uygun giderleri öder; ancak bu giderlerin toplamı ödülün değerini aşamaz.')

t('zor', 'madde', '10', [('10', (0, 1))],
  f'{K}, önerinin geri alınmasına ilişkin açıklama bakımından öneri hangi hâllerde yapılmamış sayılır?',
  ['Geri alma açıklaması diğer tarafa öneriden önce ulaşmışsa', 'Geri alma açıklaması diğer tarafa öneri ile aynı anda ulaşmışsa', 'Geri alma açıklaması sonradan ulaşmış, ancak öneriden önce öğrenilmişse'],
  ['Geri alma açıklaması kabulden sonra ulaşmışsa', 'Geri alma açıklaması yalnızca noter aracılığıyla yapılmışsa', 'Kabul önerene gönderildikten sonra geri alma öğrenilmişse', 'Öneren geri alma nedeniyle tazminat ödemişse', 'Geri alma açıklaması üç gün içinde onaylanmışsa'],
  'TBK m. 10/1 uyarınca geri alma açıklaması öneriden önce veya aynı anda ulaşırsa ya da sonradan ulaşmakla birlikte öneriden önce öğrenilirse öneri yapılmamış sayılır; kural kabulün geri alınmasında da uygulanır.')

t('orta', 'madde', '11/1', [('11', (0,))],
  f'{K}, açık kabulün gerekli olduğu ve hazır olmayanlar arasında kurulan sözleşme hangi andan başlayarak hüküm doğurur?',
  ['Kabulün gönderildiği andan'],
  ['Kabulün önerene ulaştığı andan', 'Önerinin yapıldığı andan', 'Önerenin kabulü öğrendiği andan', 'Tarafların sözleşmeyi imzaladığı andan', 'Önerinin ulaşma anından', 'Kabulün yazıldığı günü izleyen günden'],
  'TBK m. 11/1 uyarınca hazır olmayanlar arasında kurulan sözleşmeler, kabulün gönderildiği andan başlayarak hüküm doğurur.')

t('zor', 'capraz-madde', '6 ve 11/2', [('6', (0,)), ('11', (1,))],
  f'{K}, açık bir kabulün gerekli olmadığı durumlarda sözleşmenin kurulması ve hüküm doğurması bakımından aşağıdakilerden hangisi doğrudur?',
  ['Öneri uygun sürede reddedilmezse sözleşme kurulmuş sayılır ve hüküm önerinin ulaşma anından başlar.'],
  ['Öneri uygun sürede reddedilmezse sözleşme kurulmuş sayılır ve hüküm kabulün gönderildiği andan başlar.', 'Öneri reddedilmezse sözleşme kurulmaz, yalnızca bağlılık doğar.', 'Sözleşme, önerenin kabulü öğrendiği andan başlayarak hüküm doğurur.', 'Sözleşme ancak yazılı kabulle kurulmuş sayılır.', 'Sözleşme, hâkim kararıyla kurulmuş sayılır ve karar tarihinden itibaren hüküm doğurur.', 'Öneri otuz gün içinde reddedilmezse sözleşme kurulmuş sayılır.'],
  'TBK m. 6 uyarınca kanun, işin özelliği veya durumun gereği açık kabul beklenmiyorsa öneri uygun sürede reddedilmedikçe sözleşme kurulmuş sayılır; m. 11/2 uyarınca bu hâlde sözleşme önerinin ulaşma anından başlayarak hüküm doğurur.')

t('kolay', 'madde', '12/2', [('12', (1,))],
  f'{K}, kanunda öngörülen şekle uyulmaksızın kurulan sözleşme hakkında aşağıdakilerden hangisi doğrudur?',
  ['Hüküm doğurmaz.'],
  ['Hâkimin onayıyla geçerli olur.', 'Yalnızca bir tarafı bağlar.', 'İfa edilmişse iptal edilebilir sayılır.', 'Üç ay içinde şekle uygun hâle getirilebilir.', 'Ancak yazılı delille ispat edilebilir.', 'Noter onayıyla geçmişe etkili olarak geçerli olur.'],
  'TBK m. 12/2 uyarınca kanunda sözleşmeler için öngörülen şekil kural olarak geçerlilik şeklidir; öngörülen şekle uyulmaksızın kurulan sözleşmeler hüküm doğurmaz.')

t('orta', 'madde', '13/1', [('13', (0,))],
  f'{K}, kanunda yazılı şekilde yapılması öngörülen bir sözleşmenin değiştirilmesinde yazılı şekle uyulması zorunluluğunun dışında kalan değişiklik aşağıdakilerden hangisidir?',
  ['Sözleşme metniyle çelişmeyen tamamlayıcı yan hükümler'],
  ['Edim miktarının artırılması', 'Sözleşme süresinin uzatılması', 'Taraflardan birinin değiştirilmesi', 'Sözleşme bedelinin değiştirilmesi', 'Sözleşme metniyle çelişen yan hükümler', 'Ödeme yerinin değiştirilmesi'],
  'TBK m. 13/1 uyarınca yazılı şekil zorunlu sözleşmenin değiştirilmesinde de yazılı şekle uyulması gerekir; sözleşme metniyle çelişmeyen tamamlayıcı yan hükümler bu kuralın dışındadır.')

t('orta', 'capraz-madde', '14 ve 15', [('14', (1,)), ('15', (0, 1))],
  f'{K}, aşağıdakilerden hangileri kanunda aksi öngörülmedikçe yazılı şekil yerine geçer?',
  ['İmzalı bir mektup', 'Asılları borç altına girenlerce imzalanmış telgraf', 'Güvenli elektronik imza ile gönderilip saklanabilen metin'],
  ['Teyit edilmemiş faks', 'İmzasız e-posta metni', 'Tanık önünde yapılan sözlü beyan', 'Telefon görüşmesinin ses kaydı', 'Kısa mesaj ekran görüntüsü', 'Taraflarca paraflanmış taslak'],
  'TBK m. 14/2 uyarınca imzalı mektup, asılları imzalanmış telgraf, teyit edilmeleri kaydıyla faks veya benzer iletişim araçları ile güvenli elektronik imzayla gönderilip saklanabilen metinler yazılı şekil yerine geçer.')

t('orta', 'madde', '16', [('16', (0,))],
  f'{K}, imza atamayanlar, usulüne göre onaylanmış olması koşuluyla aşağıdakilerden hangilerini imza yerine kullanabilirler?',
  ['Parmak izi', 'El ile yapılmış bir işaret', 'Mühür'],
  ['Tanık beyanı', 'Sesli onay', 'Vekilin imzası', 'Kimlik fotokopisi', 'Telefonla verilen onay', 'Kayıtlı elektronik posta adresi'],
  'TBK m. 16/1 uyarınca imza atamayanlar, usulüne göre onaylanmış olması koşuluyla parmak izi, el ile yapılmış bir işaret ya da mühür kullanabilirler.')

t('orta', 'vaka-yorum', '17/1', [('17', (0,))],
  'Taraflar, kanunda şekle bağlanmamış bir sözleşmenin noter huzurunda yapılmasını kararlaştırmışlar, ancak sözleşmeyi adi yazılı olarak düzenlemişlerdir.\n**Buna göre bu sözleşme hakkında aşağıdakilerden hangisi doğrudur?**',
  ['Tarafları bağlamaz.'],
  ['Her hâlde geçerlidir.', 'Yalnızca borçluyu bağlar.', 'Hâkimin onayıyla geçerli olur.', 'Üç ay sonra kendiliğinden geçerli olur.', 'Yalnızca alacaklıyı bağlar.'],
  'TBK m. 17/1 uyarınca kanunda şekle bağlanmamış bir sözleşmenin taraflarca belirli bir şekilde yapılması kararlaştırılmışsa, belirlenen şekilde yapılmayan sözleşme tarafları bağlamaz.')

t('orta', 'madde', '17/2', [('17', (1,))],
  f'{K}, taraflar herhangi bir belirleme yapmaksızın yazılı şekil kararlaştırmışlarsa hangi hükümler uygulanır?',
  ['Yasal yazılı şekle ilişkin hükümler'],
  ['Noter onayına ilişkin hükümler', 'Resmî şekle ilişkin hükümler', 'Elektronik imzaya ilişkin hükümler', 'Örf ve âdete ilişkin hükümler', 'Tanıklığa ilişkin hükümler'],
  'TBK m. 17/2 uyarınca herhangi bir belirleme olmaksızın yazılı şekil kararlaştırılmışsa yasal yazılı şekle ilişkin hükümler uygulanır.')

t('kolay', 'madde', '18', [('18', (0,))],
  f'{K}, borcun sebebini içermemiş olan borç tanımasının hukuki durumu aşağıdakilerden hangisidir?',
  ['Geçerlidir.'],
  ['Geçersizdir.', 'Ancak noter onayıyla geçerli olur.', 'Yalnızca ticari işlerde geçerlidir.', 'Sebep sonradan eklenirse geçerli olur.', 'Hâkim onayına bağlıdır.'],
  'TBK m. 18 uyarınca borcun sebebini içermemiş olsa bile borç tanıması geçerlidir.')

t('orta', 'madde', '19/1', [('19', (0,))],
  f'{K}, bir sözleşmenin türünün ve içeriğinin belirlenmesinde ve yorumlanmasında esas alınan ölçüt aşağıdakilerden hangisidir?',
  ['Tarafların gerçek ve ortak iradeleri'],
  ['Kullanılan sözcüklerin sözlük anlamı', 'Tarafların yalnızca açıkladıkları irade', 'Ekonomik bakımdan güçlü tarafın iradesi', 'Sözleşmeyi düzenleyenin niyeti', 'Yalnızca yerel âdet', 'Üçüncü kişilerin anlayışı'],
  'TBK m. 19/1 uyarınca sözleşmenin türü ve içeriği belirlenirken ve yorumlanırken, tarafların yanlışlıkla veya gerçek amaçlarını gizlemek için kullandıkları sözcüklere bakılmaksızın gerçek ve ortak iradeleri esas alınır.')

t('orta', 'madde', '20/1', [('20', (0, 1, 2))],
  f'{K}, genel işlem koşullarına ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Önceden, tek başına hazırlanıp karşı tarafa sunulan hükümlerdir.', 'Sözleşmelerin metinlerinin özdeş olmaması hükümlerin genel işlem koşulu sayılmasını engellemez.', 'Her koşulun tartışılarak kabul edildiğine ilişkin kayıt, tek başına onları genel işlem koşulu olmaktan çıkarmaz.'],
  ['Yalnızca sözleşme metninin içinde yer alan hükümler genel işlem koşuludur.', 'Yazı türü ve şekli, nitelendirmede belirleyicidir.', 'Karşı tarafla müzakere edilmiş her hüküm genel işlem koşulu olmaktan çıkar.', 'Yetkili makam iznine dayalı hizmet sunanların sözleşmelerine uygulanmaz.', 'Ekte yer alan koşullar genel işlem koşulu sayılmaz.', 'Tek bir sözleşmede kullanılmak üzere hazırlanan hükümler de bu niteliktedir.'],
  'TBK m. 20 uyarınca genel işlem koşulları, düzenleyenin çok sayıda benzer sözleşmede kullanmak üzere önceden ve tek başına hazırlayıp sunduğu hükümlerdir; metinde veya ekte yer alması, yazı türü ve şekli önemsizdir.')

t('zor', 'madde', '21/1', [('21', (0,))],
  f'{K}, karşı tarafın menfaatine aykırı genel işlem koşullarının sözleşmenin kapsamına girebilmesi için aşağıdakilerden hangisi aranır?',
  ['Düzenleyenin koşulların varlığını açıkça bildirip içeriğini öğrenme imkânı sağlaması ve karşı tarafın kabul etmesi'],
  ['Koşulların noter huzurunda onaylanması ve ilanı', 'Koşulların yalnızca sözleşmenin ekinde yer alması', 'Düzenleyenin koşulları karşı tarafa yazılı olarak teslim etmesi ve imza alması', 'Karşı tarafın koşullara üç gün içinde itiraz etmemesi', 'Koşulların resmî bir makamca onaylanması', 'Karşı tarafın koşulları ayrıca müzakere etmesi'],
  'TBK m. 21/1 uyarınca düzenleyen, sözleşme yapılırken karşı tarafa koşulların varlığı hakkında açıkça bilgi verip içeriğini öğrenme imkânı sağlamalı ve karşı taraf da bunları kabul etmelidir; aksi hâlde koşullar yazılmamış sayılır.')

t('orta', 'madde', '23', [('23', (0,))],
  f'{K}, genel işlem koşullarında yer alan bir hüküm açık ve anlaşılır değilse veya birden çok anlama geliyorsa nasıl yorumlanır?',
  ['Düzenleyenin aleyhine ve karşı tarafın lehine'],
  ['Düzenleyenin lehine ve karşı tarafın aleyhine', 'Hükmün lafzına sıkı sıkıya bağlı kalınarak', 'Hâkimin takdirine göre tarafsız biçimde', 'Yerel âdete göre ve düzenleyen lehine', 'Hüküm geçersiz sayılarak'],
  'TBK m. 23 uyarınca genel işlem koşullarındaki belirsiz hükümler düzenleyenin aleyhine ve karşı tarafın lehine yorumlanır.')

t('zor', 'capraz-madde', '24 ve 22', [('22', (0,)), ('24', (0,))],
  f'{K}, genel işlem koşullarının bir kısmının yazılmamış sayılması hâline ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Sözleşmenin diğer hükümleri geçerliliğini korur ve düzenleyen, yazılmamış koşullar olmasaydı sözleşmeyi yapmayacağını ileri süremez.'],
  ['Sözleşmenin tamamı kesin olarak hükümsüz olur.', 'Düzenleyen, sözleşmeyi yapmayacağını ileri sürerek sözleşmeden dönebilir.', 'Sözleşmenin diğer hükümleri hâkim onayına bağlı olarak geçerli kalır.', 'Karşı taraf sözleşmeyi on gün içinde feshetmek zorundadır.', 'Yazılmamış sayılan koşullar yerine düzenleyen tek yanlı yeni hüküm koyabilir.', 'Sözleşmenin diğer hükümleri yalnızca karşı taraf onarsa geçerli olur.'],
  'TBK m. 22 uyarınca yazılmamış sayılan genel işlem koşulları dışındaki hükümler geçerliliğini korur; düzenleyen diğer hükümlerle sözleşmeyi yapmayacağını ileri süremez. m. 24 uyarınca düzenleyene tek yanlı değiştirme yetkisi veren kayıtlar yazılmamış sayılır.')

# Geçersizlik, irade sakatlıkları, temsil
t('orta', 'madde', '27/1', [('27', (0,))],
  f'{K}, aşağıdaki sözleşmelerden hangileri kesin olarak hükümsüzdür?',
  ['Kanunun emredici hükümlerine aykırı sözleşme', 'Konusu imkânsız olan sözleşme', 'Kişilik haklarına aykırı sözleşme'],
  ['Esaslı yanılmayla kurulan sözleşme', 'Aldatma sonucu yapılan sözleşme', 'Korkutma etkisiyle yapılan sözleşme', 'Aşırı yararlanma içeren sözleşme', 'Yetkisiz temsilcinin yaptığı sözleşme', 'Şekle aykırı olmayan ön sözleşme'],
  'TBK m. 27/1 uyarınca kanunun emredici hükümlerine, ahlaka, kamu düzenine, kişilik haklarına aykırı veya konusu imkânsız olan sözleşmeler kesin olarak hükümsüzdür. Yanılma, aldatma, korkutma ve aşırı yararlanma ise bağlayıcılığı ortadan kaldıran (iptal edilebilir) sakatlıklardır.')

t('zor', 'madde', '27/2', [('27', (1,))],
  'Bir sözleşmenin yalnızca bazı hükümleri emredici kurala aykırıdır. Ancak bu hükümler olmaksızın sözleşmenin hiç yapılmayacağı açıkça anlaşılmaktadır.\n**Buna göre TBK m. 27 uyarınca sözleşmenin durumu aşağıdakilerden hangisidir?**',
  ['Sözleşmenin tamamı kesin olarak hükümsüz olur.'],
  ['Yalnızca aykırı hükümler geçersiz olur, sözleşme geçerliliğini korur.', 'Sözleşme hâkim onayıyla geçerli hâle gelir.', 'Sözleşme iptale bağlı geçerli sayılır.', 'Sözleşmenin tamamı bir yıl içinde iptal edilebilir.', 'Aykırı hükümler yerine tarafların ileride anlaşması gerekir.'],
  'TBK m. 27/2 uyarınca kısmi hükümsüzlük diğer hükümleri etkilemez; ancak bu hükümler olmaksızın sözleşmenin yapılmayacağı açıkça anlaşılırsa sözleşmenin tamamı kesin olarak hükümsüz olur.')

t('zor', 'madde', '28/2', [('28', (1,))],
  f'{K}, aşırı yararlanma nedeniyle zarar gören düşüncesizlik veya deneyimsizliğini öğrendiği tarihten başlayarak ve her hâlde sözleşmenin kurulduğu tarihten başlayarak hangi sürelerde haklarını kullanabilir?',
  ['Bir yıl ve beş yıl'],
  ['Altı ay ve iki yıl', 'Bir ay ve bir yıl', 'İki yıl ve on yıl', 'Üç ay ve beş yıl', 'Bir yıl ve on yıl', 'Otuz gün ve üç yıl'],
  'TBK m. 28/2 uyarınca zarar gören hakkını, düşüncesizlik veya deneyimsizliğini öğrendiği (zor durumda kalmada bu durumun ortadan kalktığı) tarihten başlayarak bir yıl ve her hâlde sözleşmenin kurulduğu tarihten başlayarak beş yıl içinde kullanabilir.')

t('orta', 'madde', '31', [('31', (0, 1, 2, 3, 4, 5, 6))],
  f'{K}, aşağıdakilerden hangisi esaslı yanılma hâlleri arasında sayılmamıştır?',
  ['Basit hesap yanlışlıkları', 'Sözleşmenin temeli sayılmayan saikte yanılma'],
  ['Kurulmasını istediğinden başka bir sözleşme için irade açıklama', 'İstediğinden başka bir konu için irade açıklama', 'Sözleşme yapmak istediği kişiden başkasına irade açıklama', 'Belirli nitelikli bir kişiyi dikkate alırken başka kişi için irade açıklama', 'Gerçekte üstlenmek istediğinden önemli ölçüde fazla edim için irade açıklama', 'İstediğinden önemli ölçüde az karşı edim için irade açıklama'],
  'TBK m. 31/1 esaslı yanılma hâllerini sayar (sözleşme türü, konu, kişi, kişinin nitelikleri, edimin önemli ölçüde fazlası veya karşı edimin önemli ölçüde azı). Basit hesap yanlışları sözleşmenin geçerliliğini etkilemez; m. 32 uyarınca saikte yanılma kural olarak esaslı sayılmaz.')

t('orta', 'madde', '39/1', [('39', (0,))],
  f'{K}, yanılma veya aldatma sebebiyle ya da korkutma sonucunda sözleşme yapan taraf, sözleşmeyi onamış sayılmaması için yanılma veya aldatmayı öğrendiği ya da korkutmanın etkisinin ortadan kalktığı andan başlayarak ne kadar süre içinde sözleşme ile bağlı olmadığını bildirmelidir?',
  ['Bir yıl'],
  ['Altı ay', 'Otuz gün', 'İki yıl', 'Üç ay', 'Beş yıl', 'On gün'],
  'TBK m. 39/1 uyarınca yanılma, aldatma veya korkutma durumunda bir yıl içinde sözleşme ile bağlı olmadığı bildirilmez veya verilen şey geri istenmezse sözleşme onanmış sayılır.')

t('orta', 'madde', '36', [('36', (0, 1))],
  'Bir kişi, sözleşme yaparken üçüncü bir kişinin aldatması sonucu hataya düşmüştür. Karşı taraf aldatmayı sözleşme yapılırken bilmemekte ve bilecek durumda da bulunmamaktadır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Aldatılan, yanılması esaslı olmadıkça sözleşmeyle bağlı olmaktan kurtulamaz.'],
  ['Aldatılan, her hâlde sözleşmeyle bağlı olmaktan kurtulur.', 'Sözleşme kesin olarak hükümsüzdür.', 'Karşı taraf tazminat ödemek zorundadır.', 'Sözleşme hâkim kararıyla geçersiz olur.', 'Aldatılan yalnızca üç ay içinde cayabilir.'],
  'TBK m. 36/2 uyarınca üçüncü kişinin aldatması hâlinde, karşı taraf aldatmayı bilmiyor ve bilecek durumda değilse aldatılan yalnızca yanılması esaslı ise (m. 30) bağlı olmaktan kurtulabilir.')

t('orta', 'madde', '40/2', [('40', (1,))],
  f'{K}, temsilci hukuki işlemi yaparken temsilci sıfatını bildirmezse işlemin sonuçları kural olarak kime ait olur?',
  ['Temsilciye'],
  ['Temsil olunana', 'Karşı tarafa', 'Temsilci ile temsil olunana eşit oranda', 'Hâkimin belirleyeceği kişiye', 'Temsil olunanın mirasçılarına', 'İşlemi onaylayan üçüncü kişiye'],
  'TBK m. 40/2 uyarınca temsilci sıfatını bildirmezse işlemin sonuçları kendisine ait olur; ancak karşı taraf temsil ilişkisini durumdan çıkarıyor veya çıkarması gerekiyorsa ya da işlemi kimin yaptığı farksızsa sonuçlar temsil olunana ait olur.')

t('orta', 'madde', '42', [('42', (0, 1, 2))],
  f'{K}, hukuki işlemden doğan temsil yetkisine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Temsil olunan, yetkiyi her zaman sınırlayabilir veya geri alabilir.', 'Temsil olunan, geri alma hakkından önceden feragat edemez.', 'Yetkiyi üçüncü kişilere bildirmişse, geri aldığını bildirmedikçe iyiniyetli üçüncü kişilere karşı geri almayı ileri süremez.'],
  ['Temsil olunan, geri alma hakkından sözleşmeyle önceden feragat edebilir.', 'Yetki, ancak temsilcinin onayıyla geri alınabilir.', 'Geri alma, her hâlde noter aracılığıyla yapılmalıdır.', 'Yetki bildirilmiş olsa da geri alma iyiniyetli üçüncü kişilere karşı her zaman ileri sürülebilir.', 'Yetki, yalnızca haklı sebeple sınırlanabilir.', 'Yetkinin geri alınması hizmet sözleşmesinden doğan hakları ortadan kaldırır.'],
  'TBK m. 42 uyarınca temsil olunan yetkiyi her zaman sınırlayabilir veya geri alabilir, bu hakkından önceden feragat edemez ve yetkiyi üçüncü kişilere bildirmişse geri aldığını bildirmedikçe iyiniyetli üçüncü kişilere karşı ileri süremez.')

t('orta', 'madde', '43/1', [('43', (0, 1))],
  f'{K}, aksi kararlaştırılmadıkça veya işin özelliğinden anlaşılmadıkça hukuki işlemden doğan temsil yetkisi aşağıdaki hâllerden hangilerinde sona erer?',
  ['Temsil olunanın ölümü', 'Temsilcinin fiil ehliyetini kaybetmesi', 'Temsil olunanın iflas etmesi'],
  ['Temsilcinin yerleşim yerini değiştirmesi', 'Temsil olunanın evlenmesi', 'Temsilcinin hastalanması', 'Temsil olunanın başka bir ülkeye gitmesi', 'İşlemin on gün içinde yapılmaması', 'Temsilcinin yaşının ilerlemesi'],
  'TBK m. 43/1 uyarınca temsil yetkisi, temsil olunanın veya temsilcinin ölümü, gaipliğine karar verilmesi, fiil ehliyetini kaybetmesi veya iflası hâllerinde (tüzel kişilikte sona ermesi hâlinde de) sona erer.')

t('zor', 'vaka-yorum', '46-47', [('46', (0, 1)), ('47', (0, 1))],
  'Bir kişi, yetkisi olmadığı hâlde başkası adına bir araç satış sözleşmesi imzalamıştır. Satıcı sıfatıyla işlem yaptığı kişi, onun yetkisiz olduğunu bilmemektedir. Temsil olunan işlemi onamamıştır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Geçersizlikten doğan zarar, yetkisiz temsilciden istenebilir.'],
  ['İşlem temsil olunanı her hâlde bağlar.', 'Karşı taraf yalnızca temsil olunandan zarar isteyebilir.', 'Yetkisiz temsilci hiçbir sorumluluk taşımaz.', 'Zarar yalnızca kusurlu temsilciden ve noter huzurunda istenebilir.', 'İşlem kendiliğinden geçerli hâle gelir.'],
  'TBK m. 46 uyarınca yetkisiz temsilcinin işlemi ancak onanırsa temsil olunanı bağlar. m. 47/1 uyarınca onanmaması hâlinde işlemin geçersizliğinden doğan zarar yetkisiz temsilciden istenebilir; karşı tarafın yetkisizliği bildiğini veya bilmesi gerektiğini ispat ederse istem yapılamaz.')

t('orta', 'madde', '47/2', [('47', (1,))],
  f'{K}, yetkisiz temsilciden diğer zararların da giderilmesi hangi hâlde istenebilir?',
  ['Hakkaniyet gerektiriyorsa ve yetkisiz temsilci kusurluysa'],
  ['Yetkisiz temsilcinin kusuru olmasa bile', 'Yalnızca temsil olunan onamayı reddettiğinde', 'Her hâlde ve hâkimin takdirine gerek olmaksızın', 'Yalnızca karşı tarafın iflası hâlinde', 'Temsil olunanın rızasıyla', 'Hiçbir hâlde istenemez'],
  'TBK m. 47/2 uyarınca hakkaniyet gerektiriyorsa kusurlu yetkisiz temsilciden diğer zararların giderilmesi de istenebilir.')

# Haksız fiil ve sebepsiz zenginleşme (genel hükümler kapsamında)
t('orta', 'madde', '72/1', [('72', (0,))],
  f'{K}, haksız fiilden doğan tazminat istemi, zarar görenin zararı ve tazminat yükümlüsünü öğrendiği tarihten ve fiilin işlendiği tarihten başlayarak sırasıyla hangi sürelerin geçmesiyle zamanaşımına uğrar?',
  ['İki yıl - on yıl'],
  ['Bir yıl - on yıl', 'İki yıl - beş yıl', 'Beş yıl - on yıl', 'Altı ay - iki yıl', 'On yıl - yirmi yıl', 'Bir yıl - beş yıl'],
  'TBK m. 72/1 uyarınca tazminat istemi, zarar görenin zararı ve tazminat yükümlüsünü öğrendiği tarihten başlayarak iki yılın ve her hâlde fiilin işlendiği tarihten başlayarak on yılın geçmesiyle zamanaşımına uğrar; ceza kanunlarında daha uzun zamanaşımı öngörülen fiillerde o süre uygulanır.')

t('orta', 'capraz-madde', '72 ve 82', [('72', (0,)), ('82', (0,))],
  f'{K}, sebepsiz zenginleşmeden doğan istem hakkı, hak sahibinin geri isteme hakkı olduğunu öğrendiği tarihten ve zenginleşmenin gerçekleştiği tarihten başlayarak sırasıyla hangi sürelerin geçmesiyle zamanaşımına uğrar?',
  ['İki yıl - on yıl'],
  ['Bir yıl - on yıl', 'İki yıl - beş yıl', 'Beş yıl - on yıl', 'Bir yıl - beş yıl', 'On yıl - yirmi yıl', 'Üç yıl - on yıl'],
  'TBK m. 82/1 uyarınca sebepsiz zenginleşme istemi, geri isteme hakkını öğrenmeden itibaren iki yılın ve zenginleşmenin gerçekleştiği tarihten itibaren on yılın geçmesiyle zamanaşımına uğrar; süreler m. 72’dekiyle paraleldir.')

t('orta', 'madde', '78/1-2', [('78', (0, 1))],
  f'{K}, borçlanmadığı edimi kendi isteğiyle yerine getiren kimsenin geri isteminde aşağıdakilerden hangileri doğrudur?',
  ['Borçlu sandığını ispat ederse geri isteyebilir.', 'Zamanaşımına uğramış bir borcun ifası geri istenemez.', 'Ahlaki bir ödevin yerine getirilmesi sebebiyle yapılan ödeme geri istenemez.'],
  ['Borçlu sandığını ispat etse bile geri isteyemez.', 'Zamanaşımına uğramış borcun ifası daima geri istenebilir.', 'Ahlaki ödev nedeniyle yapılan ödeme yarı oranında geri istenebilir.', 'Geri istem yalnızca noter aracılığıyla yapılabilir.', 'Geri istemek için kusurun varlığı ispatlanmalıdır.', 'Geri istem hakkı bir ay içinde kullanılmalıdır.'],
  'TBK m. 78 uyarınca borçlanmadığı edimi isteyerek ifa eden, kendisini borçlu sanarak ifa ettiğini ispat ederse geri isteyebilir; zamanaşımına uğramış borcun ifası veya ahlaki ödevin yerine getirilmesinden doğan zenginleşmeler geri istenemez.')

t('zor', 'madde', '79', [('79', (0, 1))],
  'Bir kişi sebepsiz zenginleşme sonucu elde ettiği parayı, ileride geri vermek zorunda kalabileceğini hesaba katması gerektiği hâlde harcamıştır.\n**Buna göre TBK m. 79 uyarınca bu kişinin geri verme yükümlülüğü aşağıdakilerden hangisidir?**',
  ['Zenginleşmenin tamamını geri vermek'],
  ['Yalnızca elinde kalan kısmı geri vermek', 'Zenginleşmenin yarısını geri vermek', 'Hiçbir şey geri vermemek', 'Zenginleşmenin üçte birini geri vermek', 'Yalnızca faizini geri vermek'],
  'TBK m. 79/2 uyarınca zenginleşmeyi iyiniyetli olmaksızın elden çıkaran veya elden çıkarırken geri vermek zorunda kalabileceğini hesaba katması gereken kişi, zenginleşmenin tamamını geri vermekle yükümlüdür; m. 79/1’de ise yalnızca elinden çıkmış kısmı ispat eden o kısımdan kurtulur.')

# İfa
t('kolay', 'madde', '83', [('83', (0,))],
  f'{K}, borçlu borcunu kural olarak bizzat ifa etmekle yükümlü olmadığına göre, hangi durumda şahsen ifa etmek zorundadır?',
  ['Alacaklının borcun bizzat borçlu tarafından ifasında menfaati varsa'],
  ['Borç para borcu ise', 'Borç bir yıldan uzun süreliyse', 'Borç müteselsil ise', 'Alacaklı ihtarname çekmişse', 'Borç ticari nitelikteyse', 'Borç ipotekle güvence altındaysa'],
  'TBK m. 83 uyarınca borçlu, bizzat ifasında alacaklının menfaati bulunmadıkça borcunu şahsen ifa etmekle yükümlü değildir.')

t('orta', 'madde', '84', [('84', (0, 1))],
  f'{K}, borcun tamamı belli ve muaccel iken alacaklının kısmen ifayı kabul etmesi hâlinde aşağıdakilerden hangisi doğrudur?',
  ['Borçlu, borcun kendisi tarafından ikrar olunan kısmını ifadan kaçınamaz.'],
  ['Borçlu, kalan borç ödenene kadar ifadan kaçınabilir.', 'Alacaklı kısmi ifayı kabul etmekle kalan alacağından vazgeçmiş sayılır.', 'Kısmi ifa yapıldığı için borcun tamamı sona erer.', 'Kısmi ifa kabulü sözleşmeyi hükümsüz kılar.', 'Alacaklı, borçluya kalan borç için uzun süre vermek zorundadır.'],
  'TBK m. 84 uyarınca borcun tamamı belli ve muaccel ise alacaklı kısmen ifayı reddedebilir; kısmen ifayı kabul ederse borçlu, borcun kendisi tarafından ikrar olunan kısmını ifadan kaçınamaz.')

t('orta', 'madde', '89', [('89', (0, 1, 2, 3, 4))],
  f'{K}, ifa yeri hakkında aksine anlaşma yoksa para borçları nerede ifa edilir?',
  ['Alacaklının ödeme zamanındaki yerleşim yerinde'],
  ['Borçlunun yerleşim yerinde', 'Sözleşmenin kurulduğu yerde', 'Borç konusunun bulunduğu yerde', 'Alacaklının sözleşme yapıldığı sıradaki yerleşim yerinde', 'Borçlunun ödeme anındaki bulunduğu yerde', 'Ödemenin yapıldığı bankanın bulunduğu yerde'],
  'TBK m. 89 uyarınca aksine anlaşma yoksa para borçları alacaklının ödeme zamanındaki yerleşim yerinde, parça borçları sözleşmenin kurulduğu sırada borç konusunun bulunduğu yerde, diğer borçlar doğumları sırasında borçlunun yerleşim yerinde ifa edilir.')

t('orta', 'madde', '89', [('89', (0, 1, 2, 3, 4))],
  f'{K}, ifa yeri hakkında aksine anlaşma bulunmayan hâllerde aşağıdakilerden hangisi doğrudur?',
  ['Parça borçları, sözleşmenin kurulduğu sırada borç konusunun bulunduğu yerde ifa edilir.'],
  ['Parça borçları, alacaklının yerleşim yerinde ifa edilir.', 'Para borçları, borçlunun yerleşim yerinde ifa edilir.', 'Diğer bütün borçlar, alacaklının yerleşim yerinde ifa edilir.', 'Parça borçları, ifa gününde borç konusunun bulunduğu yerde ifa edilir.', 'Para borçları, sözleşmenin kurulduğu yerde ifa edilir.', 'Parça borçları, borçlunun ticari merkezinde ifa edilir.'],
  'TBK m. 89 uyarınca parça borçları sözleşmenin kurulduğu sırada borç konusunun bulunduğu yerde ifa edilir.')

t('orta', 'madde', '91', [('91', (0, 1))],
  f'{K}, borcun ifası için gün belirtilmeksizin yalnızca ay belirlenmişse ifa zamanı olarak ayın hangi günü anlaşılır?',
  ['Ayın son günü'],
  ['Ayın birinci günü', 'Ayın onbeşinci günü', 'Ayın ilk iş günü', 'Ayın ikinci haftasının sonu', 'Ayın yirminci günü', 'Ayın son iş günü'],
  'TBK m. 91/2 uyarınca gün belirtilmeksizin yalnızca ay belirlenmişse o ayın son günü anlaşılır; ayın başlangıcı veya sonu belirlenmişse birinci ve sonuncu gün, ayın ortası belirlenmişse onbeşinci gün anlaşılır.')

t('orta', 'madde', '92', [('92', (1, 2, 3, 4))],
  f'{K}, ifa zamanının belirlenmesinde aşağıdakilerden hangisi doğrudur?',
  ['Yarım aydan onbeş günlük süre anlaşılır.', 'Sekiz veya onbeş gün olarak belirlenmiş süre, bir veya iki haftayı değil tam sekiz veya onbeş günü ifade eder.'],
  ['Yarım aydan on günlük süre anlaşılır.', 'Gün olarak belirlenen süre, sözleşmenin kurulduğu gün dâhil hesaplanır.', 'Sekiz günlük süre bir haftayı ifade eder.', 'Yarım aydan yirmi günlük süre anlaşılır.', 'Hafta olarak belirlenmiş süre, kurulduğu günü izleyen pazartesi dolar.', 'Ay olarak belirlenen süre otuz gün sayılır.'],
  'TBK m. 92 uyarınca gün olarak belirlenmiş süre sözleşmenin kurulduğu gün sayılmaksızın hesaplanır; sekiz veya onbeş gün tam sekiz veya onbeş günü ifade eder; yarım aydan onbeş günlük süre anlaşılır.')

t('orta', 'vaka-yorum', '93', [('93', (0, 1))],
  'Bir borcun ifa günü, kanunda resmî tatil olarak kabul edilen bir güne rastlamaktadır. Taraflar bu konuda ayrıca bir anlaşma yapmamıştır.\n**Buna göre TBK m. 93 uyarınca ifa zamanı aşağıdakilerden hangisidir?**',
  ['Bu günü izleyen ve tatil olmayan ilk gün'],
  ['Bu günden önceki son iş günü', 'Bu günü izleyen ilk pazartesi', 'Bu günü izleyen üçüncü gün', 'Tatil günü; ifa o gün yapılmalıdır', 'Bu günü izleyen ayın ilk günü'],
  'TBK m. 93/1 uyarınca ifa zamanı veya sürenin son günü tatil gününe rastlarsa kendiliğinden bu günü izleyen ve tatil olmayan ilk güne geçer; aksine anlaşma geçerlidir.')

t('orta', 'madde', '95', [('95', (0,))],
  f'{K}, ifa için verilen süre uzatılmışsa yeni süre, aksi kararlaştırılmadıkça ne zaman başlar?',
  ['Önceki sürenin sona ermesini izleyen birinci günden'],
  ['Önceki sürenin sona erdiği günden', 'Uzatma anlaşmasının yapıldığı günden', 'Uzatmanın ilan edildiği günden', 'Önceki sürenin bitiminden yedi gün sonra', 'Hâkimin belirlediği günden'],
  'TBK m. 95 uyarınca süre uzatılmışsa yeni süre, aksi kararlaştırılmadıkça önceki sürenin sona ermesini izleyen birinci günden başlar.')

t('orta', 'madde', '97', [('97', (0,))],
  f'{K}, karşılıklı borç yükleyen bir sözleşmede ifa isteminde bulunan taraf kural olarak aşağıdakilerden hangisini yapmış olmalıdır?',
  ['Kendi borcunu ifa etmiş veya ifasını önermiş olmalıdır.'],
  ['Borçluya noter aracılığıyla ihtar çekmiş olmalıdır.', 'Karşı tarafı temerrüde düşürmüş olmalıdır.', 'Hâkimden ifa süresi talep etmiş olmalıdır.', 'Teminat göstermiş olmalıdır.', 'Sözleşmeyi onaylatmış olmalıdır.', 'Kendi borcunun yarısını peşin ödemiş olmalıdır.'],
  'TBK m. 97 uyarınca karşılıklı borç yükleyen sözleşmenin ifasını isteyen taraf, sözleşmenin koşullarına ve özelliklerine göre daha sonra ifa etme hakkı olmadıkça kendi borcunu ifa etmiş ya da ifasını önermiş olmalıdır.')

t('zor', 'madde', '98', [('98', (0, 1))],
  'Karşılıklı borç yükleyen bir sözleşmede satıcının borcunu ifada güçsüzlüğe düşmesi ve hakkındaki haciz işleminin sonuçsuz kalması nedeniyle alıcının hakkı tehlikeye düşmüştür.\n**Buna göre TBK m. 98 uyarınca alıcının hakkı aşağıdakilerden hangisidir?**',
  ['Karşı edimin ifası güvence altına alınıncaya kadar kendi ediminin ifasından kaçınabilir.'],
  ['Satıcıdan hemen cezai şart tahsil edebilir.', 'Sözleşmeyi kendiliğinden feshedilmiş sayabilir.', 'Satıcının borcunu hâkim onayı olmaksızın üstlenebilir.', 'Kendi borcunun tamamını yalnızca banka hesabına yatırabilir.', 'Karşı edimin yarısını alıp yarısını ödemeyebilir.'],
  'TBK m. 98/1 uyarınca karşı tarafın ifada güçsüzlüğe düşmesi, iflası veya haczin sonuçsuz kalması sebebiyle hakkı tehlikeye düşen taraf, karşı edimin ifası güvence altına alınıncaya kadar kendi ediminin ifasından kaçınabilir; uygun sürede güvence verilmezse sözleşmeden dönebilir.')

# Alacaklının temerrüdü, borçlunun temerrüdü, faiz
t('orta', 'madde', '106-107', [('106', (0,)), ('107', (0, 1))],
  f'{K}, alacaklının temerrüdü hâlinde borçlunun, teslim edeceği şeyi tevdi ederek borcundan kurtulmasına ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Hasar ve giderler alacaklıya aittir.', 'Tevdi yerini ifa yerindeki hâkim belirler.', 'Ticari mallar, hâkim kararı olmadan da bir ardiyeye tevdi edilebilir.'],
  ['Hasar ve giderler borçluya aittir.', 'Tevdi yerini alacaklı tek başına belirler.', 'Ticari mallar da yalnızca hâkim kararıyla tevdi edilebilir.', 'Tevdi için noter onayı şarttır.', 'Tevdi, alacaklının yazılı rızasına bağlıdır.', 'Tevdi yerini icra müdürü belirler.'],
  'TBK m. 107/1 uyarınca alacaklının temerrüdü hâlinde borçlu, hasar ve giderleri alacaklıya ait olmak üzere şeyi tevdi ederek borcundan kurtulabilir. m. 107/2 uyarınca tevdi yerini ifa yerindeki hâkim belirler, ticari mallar ise hâkim kararı olmadan da bir ardiyeye tevdi edilebilir.')

t('zor', 'madde', '108', [('108', (0, 1))],
  f'{K}, alacaklının temerrüdü hâlinde borçlunun teslim edeceği şeyi açık artırma yoluyla sattırıp bedelini tevdi edebilmesi için aşağıdakilerden hangileri aranır?',
  ['Şeyin bozulabilir olması veya bakım, koruma ya da tevdinin önemli gider gerektirmesi', 'Alacaklıya önceden ihtarda bulunulması', 'Hâkimin izni'],
  ['Alacaklının yazılı onayı', 'Noter huzurunda satış yapılması', 'Şeyin değerinin on bin liranın üzerinde olması', 'Borçlunun ticari tacir olması', 'Alacaklının iflas etmiş olması', 'Şeyin tapuya kayıtlı olması'],
  'TBK m. 108/1 uyarınca niteliği tevdiye uygun düşmeyen veya bozulabilir ya da bakımı, korunması veya tevdii önemli gider gerektiren şey, alacaklıya önceden ihtarda bulunulması koşuluyla hâkimin izniyle açık artırma yoluyla sattırılıp bedeli tevdi edilebilir.')

t('orta', 'madde', '112', [('112', (0,))],
  f'{K}, borç hiç veya gereği gibi ifa edilmezse borçlu, alacaklının zararını gidermekten hangi koşulla kurtulur?',
  ['Kendisine hiçbir kusurun yüklenemeyeceğini ispat ederek'],
  ['Alacaklının kusurlu olmadığını göstererek', 'Zararın yarısını önceden ödeyerek', 'Hâkimden süre alarak', 'Borçlunun ödeme gücünün bulunmadığını bildirerek', 'Alacaklıya ihtar çekerek'],
  'TBK m. 112 uyarınca borçlu, kendisine hiçbir kusurun yüklenemeyeceğini ispat etmedikçe alacaklının zararını gidermekle yükümlüdür.')

t('zor', 'madde', '115', [('115', (0, 1, 2))],
  f'{K}, borçlunun sorumluluğuna ilişkin önceden yapılan aşağıdaki anlaşmalardan hangileri kesin olarak hükümsüzdür?',
  ['Ağır kusurundan sorumlu olmayacağına ilişkin anlaşma', 'Alacaklı ile hizmet sözleşmesinden kaynaklanan her türlü borçtan sorumlu olmayacağına ilişkin anlaşma', 'İzne bağlı uzmanlık gerektiren meslekte hafif kusurundan sorumlu olmayacağına ilişkin anlaşma'],
  ['Hafif kusurundan sorumlu olmayacağına ilişkin genel anlaşma', 'Yardımcı kişilerin fiillerinden sorumluluğun kısmen kaldırılması anlaşması', 'Sorumluluğun belirli bir miktarla sınırlandırılması anlaşması', 'Beklenmedik hâl sebebiyle sorumsuzluk anlaşması', 'Temerrüt faizi oranına ilişkin anlaşma', 'Ceza koşulu miktarına ilişkin anlaşma'],
  'TBK m. 115 uyarınca ağır kusurdan sorumlu olmama, hizmet sözleşmesinden doğan borçlardan sorumlu olmama ve izne bağlı uzmanlık gerektiren hizmet, meslek veya sanatta hafif kusurdan sorumlu olmama anlaşmaları kesin olarak hükümsüzdür.')

t('orta', 'madde', '116/1-2', [('116', (0, 1))],
  f'{K}, borçlunun yardımcı kişilerin fiilinden doğan sorumluluğuna ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Önceden yapılan bir anlaşmayla tamamen veya kısmen kaldırılabilir.'],
  ['Önceden yapılan bir anlaşmayla hiçbir şekilde kaldırılamaz.', 'Yalnızca yardımcının kusurlu olduğu durumlarda doğar.', 'Yardımcı, borçlunun birlikte yaşadığı kişi ise doğmaz.', 'Anlaşmayla yalnızca ağırlaştırılabilir.', 'Ancak mahkeme izniyle kaldırılabilir.', 'Sorumluluk yalnızca çalışanlar için söz konusudur.'],
  'TBK m. 116/2 uyarınca yardımcı kişilerin fiilinden doğan sorumluluk önceden yapılan bir anlaşmayla tamamen veya kısmen kaldırılabilir; ancak m. 116/3 uyarınca izne bağlı uzmanlık gerektiren hizmetlerde böyle anlaşma kesin olarak hükümsüzdür.')

t('orta', 'madde', '117', [('117', (0, 1))],
  f'{K}, aşağıdaki hâllerden hangisinde borçlu ihtara gerek olmaksızın temerrüde düşer?',
  ['Haksız fiilde, fiilin işlendiği tarihte', 'Sebepsiz zenginleşmede (kötüniyetli), zenginleşmenin gerçekleştiği tarihte', 'İfa günü birlikte belirlenmişse, bu günün geçmesiyle'],
  ['Muaccel bir borçta, vade tarihinden önce', 'İfa günü belirlenmemiş sözleşmede, sözleşmenin kurulduğu tarihte', 'Alacaklının ihtarından önce, muacceliyet tarihinde', 'İyiniyetli zenginleşmede, zenginleşmenin gerçekleştiği tarihte', 'Karşı edimin ifasından önce', 'Borç doğduğu anda, her hâlde'],
  'TBK m. 117/2 uyarınca ifa günü birlikte belirlenmişse bu günün geçmesiyle; haksız fiilde fiilin işlendiği, sebepsiz zenginleşmede ise zenginleşmenin gerçekleştiği tarihte borçlu temerrüde düşer. Ancak sebepsiz zenginleşenin iyiniyetli olduğu hâllerde temerrüt için bildirim şarttır.')

t('orta', 'vaka-yorum', '117/1', [('117', (0,))],
  'Muaccel bir kira alacağında ifa günü sözleşmede belirlenmemiş, alacaklı borçluya hiçbir ihtarda da bulunmamıştır.\n**Buna göre TBK m. 117 uyarınca borçlunun temerrüdü bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Borçlu, alacaklının ihtarıyla temerrüde düşer.'],
  ['Borçlu, muacceliyetle kendiliğinden temerrüde düşer.', 'Borçlu, hâkim kararıyla temerrüde düşer.', 'Borçlu, ödeme gününü izleyen yedinci günün sonunda temerrüde düşer.', 'Borçlu, ancak icra takibiyle temerrüde düşer.', 'Borçlu hiçbir zaman temerrüde düşmez.'],
  'TBK m. 117/1 uyarınca muaccel bir borcun borçlusu alacaklının ihtarıyla temerrüde düşer; ifa gününün belirlenmiş olması gibi istisnalar m. 117/2’de sayılmıştır.')

t('zor', 'madde', '120', [('120', (0, 1, 2))],
  f'{K}, sözleşmeyle kararlaştırılacak yıllık temerrüt faizi oranı, yıllık faiz oranına göre ne kadar fazlasını aşamaz?',
  ['Yüzde yüz fazlasını'],
  ['Yüzde elli fazlasını', 'Yüzde yirmi beş fazlasını', 'Yüzde yetmiş beş fazlasını', 'Yüzde iki yüz fazlasını', 'Yüzde otuz fazlasını', 'Yüzde on fazlasını'],
  'TBK m. 120/2 uyarınca sözleşme ile kararlaştırılacak yıllık temerrüt faizi oranı, m. 120/1 uyarınca belirlenen yıllık faiz oranının yüzde yüz fazlasını aşamaz. (Karşılaştırma: m. 88/2 uyarınca akdî faiz için sınır yüzde elli fazlasıdır.)')

t('zor', 'capraz-madde', '88 ve 120', [('88', (1,)), ('120', (1,))],
  f'{K}, sözleşmeyle kararlaştırılacak yıllık faiz oranlarının üst sınırı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Akdî faiz için yüzde elli, temerrüt faizi için yüzde yüz fazlasını aşamaz.'],
  ['Akdî faiz için yüzde yüz, temerrüt faizi için yüzde elli fazlasını aşamaz.', 'Her iki faiz için yüzde elli fazlasını aşamaz.', 'Her iki faiz için yüzde yüz fazlasını aşamaz.', 'Akdî faiz için yüzde yirmi beş, temerrüt faizi için yüzde elli fazlasını aşamaz.', 'Akdî faiz için sınır yoktur, temerrüt faizi için yüzde yüz fazlasını aşamaz.', 'Akdî faiz için yüzde elli, temerrüt faizi için sınır yoktur.'],
  'TBK m. 88/2 uyarınca sözleşmeyle kararlaştırılacak yıllık faiz oranı, m. 88/1 uyarınca belirlenen oranın yüzde elli fazlasını; m. 120/2 uyarınca yıllık temerrüt faizi oranı yüzde yüz fazlasını aşamaz.')

t('orta', 'madde', '121/3', [('121', (0, 2))],
  f'{K}, temerrüt faizine ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Temerrüt faizine, ayrıca temerrüt faizi yürütülemez.'],
  ['Temerrüt faizine, ayrıca temerrüt faizi yürütülebilir.', 'Temerrüt faizi, yalnızca ticari işlerde istenebilir.', 'Temerrüt faizi, anapara ödenmeden istenemez.', 'Temerrüt faizi, her hâlde sözleşme tarihinden itibaren işler.', 'Faiz borcunda temerrüt faizi ancak noter ihtarıyla işlemeye başlar.', 'Temerrüt faizi, yalnızca hâkim kararıyla istenebilir.'],
  'TBK m. 121/3 uyarınca temerrüt faizine, ayrıca temerrüt faizi yürütülemez. Faiz veya irat borcunu ya da bağışlanan parayı ödemekte temerrüde düşen borçlu icra takibine girişildiği veya dava açıldığı günden itibaren temerrüt faizi öder.')

t('zor', 'vaka-yorum', '122', [('122', (0, 1))],
  'Bir alacaklı, temerrüt faizini aşan bir zarara uğramıştır. Borçlu, kendisinin hiçbir kusuru bulunmadığını ispat edememiştir.\n**Buna göre TBK m. 122 uyarınca aşağıdakilerden hangisi doğrudur?**',
  ['Borçlu, temerrüt faizini aşan zararı da gidermekle yükümlüdür.'],
  ['Borçlu yalnızca temerrüt faizini ödemekle yükümlüdür.', 'Borçlu, zararın yarısını ödemekle yükümlüdür.', 'Alacaklı ancak ayrı bir dava ile temerrüt faizini aşan zararı isteyebilir.', 'Borçlu, aşan zarar için yalnızca ihtar masraflarını öder.', 'Aşan zarar yalnızca hâkimin takdiriyle ve resen belirlenir.'],
  'TBK m. 122 uyarınca borçlu, kusursuzluğunu ispat etmedikçe temerrüt faizini aşan zararı da gidermekle yükümlüdür; zarar miktarı görülmekte olan davada belirlenebiliyorsa hâkim davacının istemi üzerine buna da hükmeder.')

t('orta', 'madde', '123-124', [('123', (0,)), ('124', (0, 1, 2, 3))],
  f'{K}, karşılıklı borç yükleyen sözleşmelerde temerrüde düşen borçluya ifa için süre verilmesine gerek olmayan hâl aşağıdakilerden hangisidir?',
  ['Borçlunun tutumundan süre verilmesinin etkisiz olacağının anlaşılması'],
  ['Alacaklının ifa konusunu önceden satmış olması', 'Borcun yüksek tutarlı olması', 'Borçlunun tacir olması', 'Borçlunun ifa için ek masraf talep etmesi', 'Sözleşmenin yazılı yapılmış olması', 'Alacaklının borçluya telefon etmiş olması'],
  'TBK m. 124/1 uyarınca borçlunun durumundan veya tutumundan süre verilmesinin etkisiz olacağının anlaşılması, temerrüdün ifayı alacaklı için yararsız kılması veya ifanın belirli zamanda yapılmamasının sözleşmeden anlaşılması hâllerinde süre verilmesine gerek yoktur.')

t('orta', 'madde', '125', [('125', (0, 1, 2))],
  f'{K}, temerrüde düşen borçluya verilen süre içinde borç ifa edilmediğinde alacaklının seçimlik hakları arasında aşağıdakilerden hangileri yer alır?',
  ['Borcun ifasını ve gecikme tazminatını isteme', 'İfadan ve gecikme tazminatından vazgeçtiğini bildirip olumlu zararın giderilmesini isteme', 'Sözleşmeden dönme'],
  ['Sözleşmeyi hâkim kararı olmadan yeniden yazma', 'Borçlunun mallarına hapis koyma', 'Sözleşmeyi her zaman geçmişe etkili iptal etme', 'Borçlunun yerine edimi tek başına üstlenme', 'Ceza koşulu yoksa tazminat isteme', 'Aynı anda hem ifayı hem dönmeyi isteme'],
  'TBK m. 125 uyarınca alacaklı, verilen süre içinde ifa edilmemişse her zaman borcun ifasını ve gecikme tazminatını isteyebilir; ifa ve gecikme tazminatından vazgeçtiğini hemen bildirerek borcun ifa edilmemesinden doğan zararın giderilmesini isteyebilir veya sözleşmeden dönebilir.')

t('zor', 'madde', '126', [('126', (0,))],
  f'{K}, ifasına başlanmış sürekli edimli sözleşmelerde borçlu temerrüde düşerse alacaklının hakkı aşağıdakilerden hangisidir?',
  ['Sözleşmeyi feshederek süresinden önce sona ermesinden doğan zararı da isteyebilir.'],
  ['Sözleşmeden geçmişe etkili olarak dönebilir.', 'Yalnızca gecikme tazminatı isteyebilir.', 'Sözleşmeyi hâkim kararı olmaksızın değiştirebilir.', 'Borçlunun tüm borçlarını muaccel kılabilir.', 'Sözleşmeyi feshedemez, yalnızca ifayı isteyebilir.', 'Ancak yeni bir süre vermek zorundadır.'],
  'TBK m. 126 uyarınca ifasına başlanmış sürekli edimli sözleşmelerde borçlunun temerrüdü hâlinde alacaklı, ifa ve gecikme tazminatı isteyebileceği gibi sözleşmeyi feshederek sözleşmenin süresinden önce sona ermesi yüzünden uğradığı zararın giderilmesini de isteyebilir.')

# Borcun sona ermesi, takas, zamanaşımı
t('orta', 'madde', '131', [('131', (0, 1))],
  f'{K}, asıl borç ifa ya da başka bir sebeple sona erdiğinde aşağıdakilerden hangileri de sona erer?',
  ['Rehin', 'Kefalet', 'Faiz', 'Ceza koşulu'],
  ['Zamanaşımı süresi', 'Dava hakkı', 'Alacaklının temerrüt tazminatı hakkı', 'Borçlunun ikrar beyanı', 'Takas beyanı', 'Hapis hakkı bulunan başka alacaklar'],
  'TBK m. 131/1 uyarınca asıl borç ifa ya da başka sebeple sona erdiğinde rehin, kefalet, faiz ve ceza koşulu gibi buna bağlı hak ve borçlar da sona erer.')

t('orta', 'madde', '132', [('132', (0,))],
  f'{K}, borcu doğuran işlem kanunen veya taraflarca belli bir şekle bağlı tutulmuş olsa bile ibra sözleşmesine ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Şekle bağlı olmaksızın yapılabilir ve borcu tamamen veya kısmen ortadan kaldırabilir.'],
  ['Borcu doğuran işlemle aynı şekilde yapılmak zorundadır.', 'Yalnızca noter huzurunda yapılabilir.', 'Yalnızca borcun tamamı için yapılabilir.', 'Ancak hâkim onayıyla geçerli olur.', 'Yazılı şekle bağlıdır.', 'Üçüncü kişi yararına yapılamaz.'],
  'TBK m. 132 uyarınca borcu doğuran işlem belli bir şekle bağlı olsa bile borç, tarafların şekle bağlı olmaksızın yapacakları ibra sözleşmesiyle tamamen veya kısmen ortadan kaldırılabilir.')

t('orta', 'madde', '133', [('133', (0, 1))],
  f'{K}, yenileme ile ilgili olarak aşağıdakilerden hangisi doğrudur?',
  ['Mevcut borç için yeni bir alacak senedi düzenlenmesi, tarafların açık yenileme iradeleri olmadıkça yenileme sayılmaz.'],
  ['Mevcut borç için yeni bir alacak senedi düzenlenmesi kendiliğinden yenileme sayılır.', 'Yenileme, yalnızca yazılı olarak yapılabilir.', 'Yenileme için hâkim onayı gerekir.', 'Kambiyo taahhüdünde bulunulması borcu yeniler.', 'Yenileme, tarafların örtülü iradesiyle de kurulur.', 'Yeni kefalet senedi düzenlenmesi borcu yeniler.'],
  'TBK m. 133 uyarınca yeni bir borçla mevcut borcun sona erdirilmesi ancak tarafların açık iradesiyle olur; kambiyo taahhüdü, yeni alacak senedi veya yeni kefalet senedi açık yenileme iradesi olmadıkça yenileme sayılmaz.')

t('orta', 'madde', '135', [('135', (0, 1))],
  f'{K}, alacaklı ve borçlu sıfatlarının aynı kişide birleşmesinin sonucu aşağıdakilerden hangisidir?',
  ['Borç sona erer; birleşme geçmişe etkili olarak ortadan kalkarsa borç varlığını sürdürür.'],
  ['Borç sona ermez, yalnızca zamanaşımı işlemez.', 'Borç sona erer ve hiçbir hâlde yeniden doğmaz.', 'Borç ancak hâkim kararıyla sona erer.', 'Borç yarı oranında sona erer.', 'Borç, birleşmeyi izleyen bir yıl sonra sona erer.', 'Üçüncü kişilerin haklarıyla birlikte sona erer.'],
  'TBK m. 135 uyarınca alacaklı ve borçlu sıfatlarının aynı kişide birleşmesiyle borç sona erer; birleşme geçmişe etkili olarak ortadan kalkarsa borç varlığını sürdürür. Üçüncü kişilerin önceden mevcut hakları etkilenmez.')

t('zor', 'madde', '136', [('136', (0, 1, 2))],
  'Karşılıklı borç yükleyen bir sözleşmede satıcının edimi, kendisine yüklenemeyen bir sebeple imkânsızlaşmıştır. Alıcı bedeli peşin ödemiştir.\n**Buna göre TBK m. 136 uyarınca aşağıdakilerden hangisi doğrudur?**',
  ['Satıcı borçtan kurtulur ve aldığı bedeli sebepsiz zenginleşme hükümlerine göre geri verir.'],
  ['Satıcı borçtan kurtulmaz, yerine misli bir edim vermelidir.', 'Satıcı bedeli hiç iade etmez.', 'Satıcı bedelin yarısını iade eder.', 'Alıcı, satıcıya ayrıca ceza koşulu öder.', 'Satıcı, bedelin iki katını iade eder.', 'Sözleşme alıcının tercihiyle geçerliliğini korur.'],
  'TBK m. 136/1-2 uyarınca borçlunun sorumlu tutulamayacağı sebeplerle ifa imkânsızlaşırsa borç sona erer; karşılıklı borç yükleyen sözleşmelerde borçtan kurtulan borçlu aldığı edimi sebepsiz zenginleşme hükümlerine göre geri vermekle yükümlü olur ve henüz ifa edilmemiş edimi isteme hakkını kaybeder.')

t('zor', 'madde', '138', [('138', (0, 1))],
  f'{K}, aşırı ifa güçlüğü nedeniyle borçlunun hâkimden sözleşmenin yeni koşullara uyarlanmasını isteyebilmesi için aşağıdakilerden hangileri gerekir?',
  ['Sözleşme yapılırken öngörülmeyen ve beklenmeyen olağanüstü bir durumun ortaya çıkması', 'Durumun borçludan kaynaklanmayan bir sebeple doğması', 'Borçlunun borcunu henüz ifa etmemiş veya haklarını saklı tutarak ifa etmiş olması'],
  ['Borçlunun tacir olması', 'Sözleşmenin yazılı yapılmış olması', 'Alacaklının temerrüde düşmüş olması', 'Sözleşme bedelinin yabancı para olmaması', 'Taraflarca uyarlama kaydının sözleşmeye konulmuş olması', 'Alacaklının uyarlamaya yazılı rıza vermesi'],
  'TBK m. 138 uyarınca öngörülmeyen olağanüstü bir durum borçludan kaynaklanmayan bir sebeple ortaya çıkar ve ifanın istenmesini dürüstlük kurallarına aykırı düşecek derecede borçlu aleyhine değiştirir; borçlu da borcunu henüz ifa etmemiş veya haklarını saklı tutarak ifa etmişse uyarlama, mümkün değilse dönme (sürekli edimlerde fesih) hakkı doğar. Hüküm yabancı para borçlarında da uygulanır.')

t('orta', 'madde', '139', [('139', (0, 1, 2))],
  f'{K}, takas bakımından aşağıdakilerden hangileri doğrudur?',
  ['İki borç da muaccelse her biri alacağını borcuyla takas edebilir.', 'Alacaklardan biri çekişmeli olsa bile takas ileri sürülebilir.', 'Zamanaşımına uğramış alacak, takas edilebileceği anda zamanaşımına uğramamışsa takas edilebilir.'],
  ['Takas ancak mahkeme kararıyla gerçekleşir.', 'Çekişmeli alacak takas edilemez.', 'Zamanaşımına uğramış alacak hiçbir hâlde takas edilemez.', 'Takas için iki borcun da aynı miktarda olması gerekir.', 'Takas, yalnızca para borçlarında olur.', 'Takas için alacaklının yazılı rızası şarttır.'],
  'TBK m. 139 uyarınca karşılıklı para veya özdeş edim borçlarında her iki borç muaccel ise takas yapılabilir; alacaklardan biri çekişmeli olsa da takas ileri sürülebilir; zamanaşımına uğramış alacak, takas edilebileceği anda henüz zamanaşımına uğramamışsa takas edilebilir.')

t('orta', 'madde', '143', [('143', (0,))],
  f'{K}, takasın gerçekleşmesi ve sonucu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Takas, borçlunun takas iradesini alacaklıya bildirmesiyle gerçekleşir; iki borç, takas edilebilecekleri anda daha az olan borç tutarınca sona erer.'],
  ['Takas kendiliğinden gerçekleşir; borçlar karşılıklı olarak tamamen sona erer.', 'Takas, ancak alacaklının kabulüyle gerçekleşir.', 'Takas, bildirimin yapıldığı tarihten itibaren geçerlidir ve geçmişe etkili değildir.', 'Takas bildirimi mahkemeye yapılmalıdır.', 'Takas bildirimi noter aracılığıyla yapılmak zorundadır.', 'Takas, daha çok olan borç tutarında sona erdirir.'],
  'TBK m. 143/1 uyarınca takas ancak borçlunun takas iradesini alacaklıya bildirmesiyle gerçekleşir; her iki borç, takas edilebilecekleri anda daha az olan borç tutarınca sona erer.')

t('orta', 'madde', '144', [('144', (0, 1, 2, 3))],
  f'{K}, takas haklarının doğumundan sonra ancak alacaklıların rızasıyla takas edilebilen alacaklar arasında aşağıdakilerden hangileri sayılır?',
  ['Tevdi edilmiş eşyanın geri verilmesine veya bedeline ilişkin alacaklar', 'Haksız olarak alınmış eşyanın geri verilmesine veya bedeline ilişkin alacaklar', 'Nafaka ve işçi ücreti gibi borçlunun ve ailesinin bakımı için zorunlu alacaklar'],
  ['Kira bedeli alacakları', 'Sözleşmeden doğan cezai şart alacakları', 'Faiz alacakları', 'Alım satım bedeli alacakları', 'Vekâlet ücreti alacakları', 'Komisyon alacakları'],
  'TBK m. 144 uyarınca tevdi edilmiş eşyanın, haksız olarak alınmış veya aldatma sonucunda alıkonulmuş eşyanın geri verilmesine veya bedeline ilişkin alacaklar ile nafaka ve işçi ücreti gibi zorunlu alacaklar ancak alacaklıların rızasıyla takas edilebilir.')

t('kolay', 'madde', '146', [('146', (0,))],
  f'{K}, kanunda aksine bir hüküm bulunmadıkça her alacak hangi zamanaşımı süresine tabidir?',
  ['On yıl'],
  ['Beş yıl', 'İki yıl', 'Bir yıl', 'On beş yıl', 'Yirmi yıl', 'Üç yıl'],
  'TBK m. 146 uyarınca kanunda aksine bir hüküm bulunmadıkça her alacak on yıllık zamanaşımına tabidir.')

t('orta', 'madde', '147', [('147', (0, 1, 2, 3, 4, 5, 6))],
  f'{K}, aşağıdaki alacaklardan hangileri beş yıllık zamanaşımına tabidir?',
  ['Kira bedelleri', 'Otel ve pansiyonlardaki konaklama bedelleri', 'Küçük sanat işlerinden doğan alacaklar', 'Vekâlet sözleşmesinden doğan alacaklar'],
  ['Satış sözleşmesinden doğan bedel alacakları', 'Ödünç sözleşmesinden doğan anapara alacakları', 'Haksız fiil tazminat alacakları', 'Sebepsiz zenginleşme alacakları', 'Kefaletten doğan alacaklar', 'Bağışlamadan doğan alacaklar'],
  'TBK m. 147 uyarınca kira bedelleri, anapara faizleri ve ücret gibi dönemsel edimler; konaklama ve yeme içme bedelleri; küçük sanat işleri ve küçük çaplı perakende satışlardan doğan alacaklar; ortaklık, vekâlet, komisyon, acentalık ve simsarlık sözleşmeleri ile eser sözleşmesinden doğan alacaklar beş yıllık zamanaşımına tabidir.')

t('orta', 'madde', '148', [('148', (0,))],
  f'{K}, alacakların zamanaşımı sürelerinin sözleşmeyle değiştirilebilirliğine ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Zamanaşımı süreleri sözleşmeyle değiştirilemez.'],
  ['Zamanaşımı süreleri sözleşmeyle kısaltılabilir ancak uzatılamaz.', 'Zamanaşımı süreleri sözleşmeyle uzatılabilir ancak kısaltılamaz.', 'Zamanaşımı süreleri yazılı sözleşmeyle serbestçe değiştirilebilir.', 'Süreler yalnızca ticari sözleşmelerde değiştirilebilir.', 'Süreler yalnızca hâkim onayıyla değiştirilebilir.', 'Süreler karşılıklı olarak iki katına çıkarılabilir.'],
  'TBK m. 148 uyarınca zamanaşımı süreleri sözleşmeyle değiştirilemez.')

t('orta', 'madde', '153', [('153', (0, 1, 2, 3, 4, 5, 6, 7))],
  f'{K}, aşağıdaki hâllerden hangilerinde zamanaşımı işlemeye başlamaz, başlamışsa durur?',
  ['Velayet süresince çocukların ana ve babalarından olan alacakları', 'Evlilik devam ettiği sürece eşlerin diğerinden olan alacakları', 'Hizmet ilişkisi süresince ev hizmetlilerinin işverenden olan alacakları'],
  ['İşçinin işverenden olan ücret alacakları', 'Kardeşlerin birbirinden olan alacakları', 'Ortakların ortaklıktan olan alacakları', 'Kiracının kiraya verenden olan alacakları', 'Mirasçıların murisin borçlusundan olan alacakları', 'Kefilin asıl borçludan olan rücu alacakları'],
  'TBK m. 153 uyarınca velayet süresince çocukların ana babadan, vesayet süresince vesayet altındakilerin vasiden, evlilik süresince eşlerin birbirinden, hizmet ilişkisi süresince ev hizmetlilerinin işverenden olan alacakları için zamanaşımı işlemez veya durur.')

t('orta', 'madde', '154', [('154', (0, 1, 2))],
  f'{K}, aşağıdakilerden hangileri zamanaşımını keser?',
  ['Borçlunun borcu ikrar etmesi', 'Borçlunun faiz ödemesi veya kısmen ifada bulunması', 'Alacaklının icra takibinde bulunması'],
  ['Alacaklının borçluya telefonla hatırlatma yapması', 'Borçlunun yerleşim yerini değiştirmesi', 'Alacağın üçüncü kişiye bildirilmesi', 'Borçlunun ölmesi', 'Alacaklının borçluya e-posta ile ödeme planı önermesi', 'Taraflar arasındaki yazışmanın devam etmesi'],
  'TBK m. 154 uyarınca borçlunun borcu ikrar etmesi (özellikle faiz ödemesi, kısmen ifa, rehin verme veya kefil gösterme) ile alacaklının dava veya def’i yoluyla mahkemeye veya hakeme başvurması, icra takibinde bulunması ya da iflas masasına başvurması zamanaşımını keser.')

t('zor', 'madde', '155', [('155', (0, 1, 2))],
  f'{K}, zamanaşımının kesilmesinin kefil ve asıl borçlu bakımından sonucu aşağıdakilerden hangisidir?',
  ['Asıl borçluya karşı kesilme kefile de etki eder; tersi etki etmez.'],
  ['Kefile karşı kesilme asıl borçluya da etki eder; tersi etki etmez.', 'Her iki hâlde de karşılıklı olarak etki eder.', 'Hiçbir hâlde karşı tarafa etki etmez.', 'Müteselsil kefalette karşılıklı etki eder.', 'Adi kefalette etki hiç doğmaz.', 'Kesilme yalnızca kefile karşı geçerli olur.'],
  'TBK m. 155/2-3 uyarınca zamanaşımı asıl borçluya karşı kesilince kefile karşı da kesilmiş olur; kefile karşı kesilmesi ise asıl borçluya karşı kesilmiş olmaz.')

t('orta', 'madde', '156', [('156', (0, 1))],
  f'{K}, borç bir senetle ikrar edilmiş veya bir mahkeme ya da hakem kararına bağlanmış ise zamanaşımının kesilmesinden sonra işlemeye başlayan yeni süre her zaman kaç yıldır?',
  ['On yıl'],
  ['Beş yıl', 'İki yıl', 'Bir yıl', 'Yirmi yıl', 'Üç yıl', 'On beş yıl'],
  'TBK m. 156/2 uyarınca borç bir senetle ikrar edilmiş veya bir mahkeme ya da hakem kararına bağlanmış ise yeni süre her zaman on yıldır.')

t('zor', 'madde', '158', [('158', (0,))],
  'Bir alacaklı, mahkemenin görevsiz olması nedeniyle davanın reddedilmesi üzerine yeniden dava açmak istemiş; ancak bu arada zamanaşımı süresi dolmuştur.\n**Buna göre TBK m. 158 uyarınca alacaklı kaç günlük ek süre içinde haklarını kullanabilir?**',
  ['Altmış gün'],
  ['Otuz gün', 'On beş gün', 'Doksan gün', 'Yedi gün', 'Altı ay', 'Bir yıl'],
  'TBK m. 158 uyarınca dava veya def’i, mahkemenin yetkili veya görevli olmaması, düzeltilebilecek bir yanlışlık yapılması ya da vaktinden önce açılması nedeniyle reddedilmiş ve bu arada zamanaşımı veya hak düşürücü süre dolmuşsa alacaklı altmış günlük ek süre içinde haklarını kullanabilir.')

t('orta', 'madde', '160-161', [('160', (0,)), ('161', (0,))],
  f'{K}, zamanaşımına ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Zamanaşımından önceden feragat edilemez.', 'Zamanaşımı ileri sürülmedikçe hâkim bunu kendiliğinden göz önüne alamaz.'],
  ['Zamanaşımından yazılı sözleşmeyle önceden feragat edilebilir.', 'Hâkim zamanaşımını resen göz önüne almak zorundadır.', 'Müteselsil borçlulardan birinin feragati diğerlerine karşı da ileri sürülebilir.', 'Asıl borçlunun feragati kefile karşı da ileri sürülebilir.', 'Zamanaşımı ancak dava dilekçesinde ileri sürülebilir.', 'Zamanaşımı itirazı yalnızca borçlunun mirasçıları tarafından yapılabilir.'],
  'TBK m. 160/1 uyarınca zamanaşımından önceden feragat edilemez; m. 161 uyarınca zamanaşımı ileri sürülmedikçe hâkim bunu kendiliğinden göz önüne alamaz. Müteselsil borçlulardan birinin veya asıl borçlunun feragati diğerlerine/kefile karşı ileri sürülemez.')

# Müteselsil borç, cayma parası, ceza koşulu
t('orta', 'madde', '162-163', [('162', (0, 1)), ('163', (0,))],
  f'{K}, müteselsil borçluluğa ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Alacaklı, borcun tamamını veya bir kısmını dilediği borçludan isteyebilir.'],
  ['Alacaklı önce tüm borçlulara başvurmak zorundadır.', 'Alacaklı her borçludan yalnızca payını isteyebilir.', 'Müteselsil borçluluk çok borçlu her borçta kendiliğinden doğar.', 'Borçluların sorumluluğu ilk ödemeyle sona erer.', 'Alacaklı en varlıklı borçludan isteyebilir.', 'Müteselsil borçluluk ancak yazılı sözleşmeyle kurulabilir.'],
  'TBK m. 163/1 uyarınca alacaklı, borcun tamamının veya bir kısmının ifasını dilerse borçluların hepsinden dilerse yalnız birinden isteyebilir; borçluların sorumluluğu borcun tamamı ödeninceye kadar devam eder. m. 162 uyarınca müteselsil borçluluk ya borçluların bildirimiyle ya da kanunda öngörülen hâllerde doğar.')

t('orta', 'madde', '167', [('167', (0, 1, 2))],
  f'{K}, müteselsil borçlular arasındaki iç ilişkide aksi kararlaştırılmamışsa her borçlu alacaklıya yapılan ifadan birbirlerine karşı nasıl sorumludur?',
  ['Eşit paylarla'],
  ['Yaşa göre orantılı paylarla', 'Yalnızca ifada bulunan borçlu sorumludur', 'Kusur oranına göre', 'Borca katılma sırasına göre', 'Alacaklının belirleyeceği paylarla', 'Hâkimin takdir edeceği paylarla'],
  'TBK m. 167/1 uyarınca aksi kararlaştırılmadıkça veya ilişkinin niteliğinden anlaşılmadıkça borçlulardan her biri alacaklıya yapılan ifadan birbirlerine karşı eşit paylarla sorumludur.')

t('orta', 'madde', '177-178', [('177', (0,)), ('178', (0,))],
  'Taraflar bir sözleşmede cayma parası kararlaştırmışlardır. Parayı veren taraf sözleşmeden cayarsa verdiği parayı bırakır.\n**Buna göre parayı alan taraf cayarsa TBK m. 178 uyarınca ne yapar?**',
  ['Aldığının iki katını geri verir.'],
  ['Aldığını aynen geri verir.', 'Aldığının yarısını geri verir.', 'Aldığının üç katını geri verir.', 'Hiçbir şey geri vermez.', 'Aldığını faiziyle birlikte geri verir.'],
  'TBK m. 178 uyarınca cayma parası kararlaştırılmışsa taraflardan her biri sözleşmeden caymaya yetkilidir; parayı veren cayarsa verdiğini bırakır, parayı alan cayarsa aldığının iki katını geri verir.')

t('orta', 'madde', '179-182', [('179', (0,)), ('182', (2,))],
  f'{K}, ceza koşuluna ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Hâkim, aşırı gördüğü ceza koşulunu kendiliğinden indirir.'],
  ['Hâkim, ceza koşulunu yalnızca borçlunun istemiyle indirebilir.', 'Hâkim, ceza koşulunu hiçbir hâlde indirmez.', 'Hâkim, ceza koşulunu yalnızca artırabilir.', 'Ceza koşulunun indirimi noter huzurunda yapılır.', 'Ceza miktarını yalnızca kanun belirler.', 'Alacaklı zarar görmemişse ceza istenemez.'],
  'TBK m. 182/3 uyarınca hâkim aşırı gördüğü ceza koşulunu kendiliğinden indirir. m. 180/1 uyarınca alacaklı zarara uğramamış olsa bile kararlaştırılan cezanın ifası gerekir.')

t('zor', 'capraz-madde', '179 ve 182', [('179', (0, 1)), ('182', (0, 1))],
  'Bir sözleşmede borcun hiç ifa edilmemesi hâli için ceza koşulu kararlaştırılmıştır. Asıl borç, sözleşmenin geçersizliği nedeniyle başından beri geçersizdir.\n**Buna göre TBK m. 182 uyarınca aşağıdakilerden hangisi doğrudur?**',
  ['Cezanın ifası istenemez.'],
  ['Cezanın ifası yine de istenebilir.', 'Cezanın yarısı istenebilir.', 'Ceza yalnızca hâkimin onayıyla istenebilir.', 'Ceza, asıl borca dönüşerek istenir.', 'Ceza yalnızca faiz olarak istenebilir.'],
  'TBK m. 182/2 uyarınca asıl borç herhangi bir sebeple geçersiz ise cezanın ifası istenemez; ceza koşulunun geçersizliği ise asıl borcun geçerliliğini etkilemez.')

# Alacağın devri, borcun üstlenilmesi, borca katılma
t('orta', 'madde', '183-184', [('183', (0,)), ('184', (0, 1))],
  f'{K}, alacağın devrine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Alacağın devrinin geçerliliği yazılı şekilde yapılmış olmasına bağlıdır.', 'Alacağın devri sözü verme şekle bağlı değildir.', 'Kanun, sözleşme veya işin niteliği engel olmadıkça devir borçlunun rızası aranmaksızın yapılabilir.'],
  ['Alacağın devri borçlunun yazılı rızasına bağlıdır.', 'Alacağın devri resmî şekilde yapılmak zorundadır.', 'Alacağın devri sözü verme de yazılı şekle bağlıdır.', 'Alacağın devri yalnızca noter onayıyla geçerli olur.', 'Alacak ancak borçlunun bildirimiyle devredilebilir.', 'Alacağın devri hâkim kararıyla yapılır.'],
  'TBK m. 183/1 uyarınca kanun, sözleşme veya işin niteliği engel olmadıkça alacaklı borçlunun rızasını aramaksızın alacağını devredebilir; m. 184 uyarınca devrin geçerliliği yazılı şekle bağlıdır, devir sözü vermek ise şekle bağlı değildir.')

t('orta', 'madde', '186', [('186', (0,))],
  'Alacağını üçüncü kişiye devreden alacaklı, devri borçluya bildirmemiştir. Devralan da bildirimde bulunmamıştır. Borçlu, devri bilmeksizin vadesinde önceki alacaklıya ödeme yapmıştır.\n**Buna göre TBK m. 186 uyarınca aşağıdakilerden hangisi doğrudur?**',
  ['Borçlu, iyiniyetle ödeme yaptığı için borcundan kurtulur.'],
  ['Borçlu, devralana ayrıca ödeme yapmak zorundadır.', 'Ödeme geçersizdir ve geri alınır.', 'Borçlu yarı oranında kurtulur.', 'Borçlu, ancak hâkim kararıyla kurtulur.', 'Devir hükümsüz sayılır.'],
  'TBK m. 186 uyarınca borçlu, alacağın devredildiği kendisine bildirilmemişse önceki alacaklıya iyiniyetle ifada bulunarak borcundan kurtulur.')

t('orta', 'madde', '188', [('188', (0, 1))],
  f'{K}, alacağın devrinde borçlunun savunmaları bakımından aşağıdakilerden hangisi doğrudur?',
  ['Borçlu, devri öğrendiği sırada devredene karşı sahip olduğu savunmaları devralana karşı da ileri sürebilir.'],
  ['Borçlu, devralana karşı hiçbir savunma ileri süremez.', 'Borçlu, yalnızca devri öğrendikten sonra doğan savunmaları ileri sürebilir.', 'Borçlu, savunmalarını ancak devredene karşı ileri sürebilir.', 'Borçlu, ancak takas savunmasını ileri sürebilir.', 'Borçlu, yalnızca zamanaşımı savunmasını ileri sürebilir.', 'Devralanın iyiniyeti bütün savunmaları ortadan kaldırır.'],
  'TBK m. 188/1 uyarınca borçlu, devri öğrendiği sırada devredene karşı sahip olduğu savunmaları devralana karşı da ileri sürebilir.')

t('zor', 'madde', '191', [('191', (0, 1))],
  f'{K}, alacak bir edim karşılığında devredilmişse devreden, devir sırasında hangi hususları garanti etmiş olur?',
  ['Alacağın varlığını ve borçlunun ödeme gücüne sahip olduğunu'],
  ['Yalnızca alacağın varlığını', 'Yalnızca borçlunun ödeme gücünü', 'Alacağın zamanaşımına uğramayacağını', 'Alacağın faizsiz olduğunu', 'Borçlunun gelecekteki ödeme gücünü', 'Alacağın kısmen ödeneceğini'],
  'TBK m. 191/1 uyarınca alacak bir edim karşılığında devredilmişse devreden, devir sırasında alacağın varlığını ve borçlunun ödeme gücüne sahip olduğunu garanti etmiş olur; karşılıksız devirde bu sorumluluk yoktur.')

t('orta', 'madde', '195-196', [('195', (0,)), ('196', (0,))],
  f'{K}, borçlunun yerine yenisinin geçmesi ve borçlunun borcundan kurtarılması hangi sözleşmeyle olur?',
  ['Borcu üstlenen ile alacaklı arasında yapılan dış üstlenme sözleşmesiyle'],
  ['Borçlu ile borcu üstlenen arasındaki iç üstlenme sözleşmesiyle', 'Yalnızca hâkim kararıyla', 'Borçlunun tek yanlı bildirimiyle', 'Alacaklının tek yanlı bildirimiyle', 'Borçlu ile alacaklı arasındaki sözleşmeyle', 'Üstlenenin kefalet sözleşmesiyle'],
  'TBK m. 196/1 uyarınca borçlunun yerine yenisinin geçmesi ve borçlunun borcundan kurtarılması, borcu üstlenen ile alacaklı arasında yapılacak sözleşmeyle olur (dış üstlenme). İç üstlenme (m. 195) ise borçlu ile üstlenen arasındadır.')

t('zor', 'madde', '197', [('197', (0,))],
  'Borcu üstlenen kişi, alacaklıya borcun üstlenilmesine ilişkin öneride bulunmuş ve kabul için bir süre koymuştur. Alacaklı bu sürenin bitimine kadar susmuştur.\n**Buna göre TBK m. 197 uyarınca öneri hakkında aşağıdakilerden hangisi doğrudur?**',
  ['Öneri reddedilmiş sayılır.'],
  ['Öneri kabul edilmiş sayılır.', 'Öneri hâkim kararıyla geçerli olur.', 'Öneri bir yıl daha bağlayıcı kalır.', 'Öneri sessizlikle ancak yarı oranında kabul edilmiş sayılır.', 'Öneri borçlu tarafından kabul edilmiş sayılır.'],
  'TBK m. 197/1 uyarınca üstlenen veya önceki borçlu kabul için süre koyabilir; alacaklı bu sürenin bitimine kadar susarsa öneri reddedilmiş sayılır.')

t('zor', 'madde', '198', [('198', (0, 1))],
  f'{K}, borcun üstlenilmesi hâlinde borcun güvencesi olarak rehin veren üçüncü kişinin ve kefilin sorumlulukları hangi koşulla devam eder?',
  ['Borcun üstlenilmesine yazılı olarak rıza göstermeleri hâlinde'],
  ['Alacaklının talebi hâlinde', 'Sözlü rıza göstermeleri hâlinde', 'Noter huzurunda rıza göstermeleri hâlinde', 'Üstlenenin teminat göstermesi hâlinde', 'Kendiliğinden, hiçbir koşul aranmaksızın', 'Hâkim kararıyla'],
  'TBK m. 198/2 uyarınca borcun güvencesi olarak rehin veren üçüncü kişinin ve kefilin sorumlulukları ancak onların borcun üstlenilmesine yazılı olarak rıza göstermeleri hâlinde devam eder.')

t('orta', 'madde', '201', [('201', (0, 1))],
  f'{K}, mevcut bir borca borçlunun yanında yer almak üzere katılan ile alacaklı arasında yapılan sözleşme sonucunda katılan ile borçlu alacaklıya karşı nasıl sorumlu olurlar?',
  ['Müteselsilen'],
  ['Adi kefil olarak', 'Yarı yarıya ayrı ayrı', 'Katılan yalnızca ikincil olarak', 'Borçlu kurtulur, katılan tek başına', 'Yalnızca borçlu', 'Eşit kusur oranında'],
  'TBK m. 201 uyarınca borca katılma sözleşmesiyle katılan, borçlu ile birlikte borçtan sorumlu olur; katılan ile borçlu alacaklıya karşı müteselsilen sorumludur.')

t('zor', 'madde', '202', [('202', (0, 1, 3))],
  f'{K}, bir malvarlığını veya işletmeyi aktif ve pasifleriyle birlikte devralan kişinin devir nedeniyle önceki borçlu ile birlikte müteselsil sorumluluğu, bildirim veya duyuru tarihinden itibaren kaç yıl devam eder?',
  ['İki yıl'],
  ['Bir yıl', 'Üç yıl', 'Beş yıl', 'On yıl', 'Altı ay', 'Dört yıl'],
  'TBK m. 202/2 uyarınca iki yıl süreyle önceki borçlu da devralanla birlikte müteselsil borçlu olarak sorumlu kalır; bildirme veya ilanla duyurma yükümlülüğü yerine getirilmedikçe bu süre işlemeye başlamaz.')

t('orta', 'madde', '205-206', [('205', (0, 1, 2)), ('206', (0, 1))],
  f'{K}, sözleşmenin devrinin geçerliliği hangi şekil koşuluna bağlıdır?',
  ['Devredilen sözleşmenin şekline'],
  ['Her hâlde resmî şekle', 'Her hâlde yazılı şekle', 'Noter onayına', 'Tapu sicili şerhine', 'Devralanın seçeceği şekle', 'Şekle bağlı değildir'],
  'TBK m. 205/3 uyarınca sözleşmenin devrinin geçerliliği, devredilen sözleşmenin şekline bağlıdır; sözleşmeye katılmanın geçerliliği de (m. 206/3) katılma konusu sözleşmenin şekline bağlıdır.')

# Satış sözleşmesi
t('orta', 'madde', '208', [('208', (0, 1, 2))],
  f'{K}, aksine bir düzenleme bulunmadığında taşınır satışlarında satılanın yarar ve hasarı alıcıya ne zaman geçer?',
  ['Zilyetliğin devri anında'],
  ['Sözleşmenin kurulduğu anda', 'Bedelin tamamen ödendiği anda', 'Tescil anında', 'Sözleşmenin yazılı hâle getirildiği anda', 'Satılanın ayıpsız olduğunun tespitinde', 'Alıcının satılanı kullanmaya başladığı ilk haftanın sonunda'],
  'TBK m. 208/1 uyarınca satılanın yarar ve hasarı taşınır satışlarında zilyetliğin devri, taşınmaz satışlarında tescil anına kadar satıcıya aittir.')

t('orta', 'madde', '223', [('223', (0, 1))],
  'Bir alıcı, satın aldığı makineyi teslim aldıktan sonra olağan bir gözden geçirmeyle görülebilecek ayıbı satıcıya hiç bildirmemiştir.\n**Buna göre TBK m. 223 uyarınca alıcının durumu aşağıdakilerden hangisidir?**',
  ['Satılanı kabul etmiş sayılır.'],
  ['Satıcı, ayıptan her hâlde sorumlu kalır.', 'Alıcı yine de dönme hakkını kullanabilir.', 'Alıcı yalnızca bedelden indirim isteyebilir.', 'Satıcı, bedeli yarı oranında iade eder.', 'Alıcı süresiz olarak onarım isteyebilir.'],
  'TBK m. 223/2 uyarınca alıcı gözden geçirmeyi ve bildirimde bulunmayı ihmal ederse satılanı kabul etmiş sayılır; olağan gözden geçirmeyle ortaya çıkarılamayacak ayıpta ise ayıp anlaşılınca hemen bildirilmelidir.')

t('orta', 'madde', '227', [('227', (0, 1, 2, 3, 4))],
  f'{K}, satıcının sorumlu olduğu bir ayıp bulunması hâlinde alıcının seçimlik hakları aşağıdakilerden hangileridir?',
  ['Satılanı geri vermeye hazır olduğunu bildirerek sözleşmeden dönme', 'Satılanı alıkoyup ayıp oranında bedelde indirim isteme', 'Aşırı masraf gerektirmiyorsa satılanın ücretsiz onarılmasını isteme', 'İmkân varsa satılanın ayıpsız bir benzeriyle değiştirilmesini isteme'],
  ['Satıcının mallarına ihtiyati haciz koydurma', 'Satış bedelinin iki katını isteme', 'Ayıp bedelini noter aracılığıyla satıcıdan tahsil etme', 'Satılanı üçüncü kişiye satma', 'Satıcıyı ceza davasıyla yargılatma', 'Satış bedelinin tamamını, satılanı elinde tutarak geri isteme'],
  'TBK m. 227/1 uyarınca alıcı seçimlik olarak dönme, ayıp oranında bedel indirimi, ücretsiz onarım veya ayıpsız benzeriyle değiştirme haklarından birini kullanabilir; genel hükümlere göre tazminat isteme hakkı saklıdır.')

t('orta', 'madde', '231', [('231', (0, 1))],
  f'{K}, satıcı daha uzun bir süre için üstlenmemişse satılanın ayıbından doğan sorumluluğa ilişkin davalar satılanın alıcıya devrinden başlayarak kaç yıl geçmekle zamanaşımına uğrar?',
  ['İki yıl'],
  ['Altı ay', 'Bir yıl', 'Beş yıl', 'On yıl', 'Üç yıl', 'Yirmi yıl'],
  'TBK m. 231/1 uyarınca ayıptan doğan sorumluluğa ilişkin davalar, devirden başlayarak iki yıl geçmekle zamanaşımına uğrar; satıcı ağır kusurluysa bu süreden yararlanamaz.')

t('orta', 'madde', '237', [('237', (0, 1, 2))],
  f'{K}, aşağıdaki sözleşmelerden hangileri resmî şekilde düzenlenmedikçe geçerli olmaz?',
  ['Taşınmaz satışı', 'Taşınmaz satışı vaadi', 'Geri alım sözleşmesi'],
  ['Taşınır satışı', 'Önalım sözleşmesi', 'Kira sözleşmesi', 'Ödünç sözleşmesi', 'Vekâlet sözleşmesi', 'Hizmet sözleşmesi'],
  'TBK m. 237 uyarınca taşınmaz satışı, taşınmaz satışı vaadi, geri alım ve alım sözleşmeleri resmî şekilde düzenlenmedikçe geçerli olmaz; önalım sözleşmesi ise yazılı şekilde yapılmalıdır.')

t('zor', 'madde', '238', [('238', (0,))],
  f'{K}, önalım, geri alım ve alım hakları en çok kaç yıllık süre için kararlaştırılabilir?',
  ['On yıl'],
  ['Beş yıl', 'Üç yıl', 'İki yıl', 'Yirmi yıl', 'Bir yıl', 'Otuz yıl'],
  'TBK m. 238 uyarınca önalım, geri alım ve alım hakları en çok on yıllık süre için kararlaştırılabilir.')

t('zor', 'madde', '242', [('242', (0,))],
  f'{K}, sözleşmeden doğan önalım hakkını kullanmak isteyen hak sahibi, satışın kendisine bildirildiği tarihten ve her hâlde satışın yapılmasından başlayarak sırasıyla hangi süreler içinde dava açmak zorundadır?',
  ['Üç ay - iki yıl'],
  ['Bir ay - bir yıl', 'İki ay - iki yıl', 'Altı ay - beş yıl', 'Üç ay - beş yıl', 'Bir yıl - on yıl', 'Otuz gün - altı ay'],
  'TBK m. 242 uyarınca hak sahibi, satışın kendisine bildirildiği tarihten başlayarak üç ay ve her hâlde satışın yapılmasından başlayarak iki yıl içinde dava açmak zorundadır.')

# Kira
t('orta', 'madde', '315', [('315', (0, 1))],
  'Konut kiracısı, muaccel olan kira bedelini ödememiştir. Kiraya veren, yazılı olarak süre vererek sözleşmeyi feshedeceğini bildirmek istemektedir.\n**Buna göre TBK m. 315 uyarınca kiracıya verilecek süre en az kaç gündür?**',
  ['Otuz gün'],
  ['On gün', 'On beş gün', 'Yirmi gün', 'Kırk beş gün', 'Altmış gün', 'Yedi gün'],
  'TBK m. 315/2 uyarınca kiracıya verilecek süre en az on gündür; konut ve çatılı işyeri kiralarında ise en az otuz gündür.')

t('orta', 'madde', '329', [('329', (0,))],
  f'{K}, taşınmaza ilişkin kira sözleşmesinin yerel âdet bulunmadığında feshi için fesih bildirim süresi ne kadardır?',
  ['Üç ay'],
  ['Bir ay', 'Altı ay', 'Onbeş gün', 'Bir yıl', 'İki ay', 'Dokuz ay'],
  'TBK m. 329 uyarınca taraflar, yerel âdet bulunmadığında altı aylık kira döneminin sonu için üç aylık fesih bildirim süresine uyarak taşınmaz kira sözleşmesini feshedebilir.')

t('orta', 'madde', '342', [('342', (0, 1))],
  f'{K}, konut ve çatılı işyeri kiralarında sözleşmeyle kiracıya güvence verme borcu getirilmişse bu güvence en fazla kaç aylık kira bedelini aşamaz?',
  ['Üç aylık'],
  ['Bir aylık', 'İki aylık', 'Altı aylık', 'Dört aylık', 'On iki aylık', 'Beş aylık'],
  'TBK m. 342/1 uyarınca konut ve çatılı işyeri kiralarında kiracıdan istenen güvence üç aylık kira bedelini aşamaz.')

t('zor', 'madde', '344', [('344', (0, 1))],
  f'{K}, yenilenen kira dönemlerinde uygulanacak kira bedeline ilişkin anlaşmanın geçerliliği hangi ölçüte bağlıdır?',
  ['Bir önceki kira yılında tüketici fiyat endeksindeki oniki aylık ortalamalara göre değişim oranını geçmemesine'],
  ['Enflasyon oranının iki katını geçmemesine', 'Bir önceki kira bedelinin yüzde onunu geçmemesine', 'Kiralananın emsal bedelinin yarısını geçmemesine', 'Üretici fiyat endeksindeki değişim oranını geçmemesine', 'Asgari ücret artışını geçmemesine', 'Kiralananın tapu değerindeki artışı geçmemesine'],
  'TBK m. 344/1 uyarınca yenilenen kira dönemlerinde uygulanacak kira bedeline ilişkin anlaşmalar, bir önceki kira yılında tüketici fiyat endeksindeki oniki aylık ortalamalara göre değişim oranını geçmemek koşuluyla geçerlidir.')

t('zor', 'madde', '347', [('347', (0, 1))],
  'Belirli süreli bir konut kira sözleşmesinin süresi bitmek üzeredir. Kiracı, sözleşmeyi sona erdirmek istemektedir.\n**Buna göre TBK m. 347 uyarınca kiracı, sözleşme süresinin bitiminden en az kaç gün önce bildirimde bulunmalıdır?**',
  ['On beş gün'],
  ['Yedi gün', 'Otuz gün', 'Kırk beş gün', 'Üç ay', 'Altı ay', 'On gün'],
  'TBK m. 347/1 uyarınca kiracı, belirli süreli sözleşmelerin süresinin bitiminden en az onbeş gün önce bildirimde bulunmadıkça sözleşme aynı koşullarla bir yıl için uzatılmış sayılır.')

t('zor', 'madde', '350', [('350', (0, 1, 2, 3))],
  f'{K}, kiraya verenin kira sözleşmesini dava yoluyla sona erdirebileceği hâllerden hangileri doğrudur?',
  ['Kiralananın kendisi, eşi, altsoyu veya üstsoyu için konut ya da işyeri gereksinimi sebebiyle kullanılması zorunluluğu', 'Kiralananın yeniden inşası veya imarı amacıyla esaslı onarım gerekmesi ve kullanımın imkânsız olması'],
  ['Kiralananın piyasa değerinin artması', 'Kiracının başka bir ilçeye taşınması', 'Kiraya verenin kira bedelini artırmak istemesi', 'Kiracının komşularla geçimsizliği', 'Kiraya verenin başka bir yatırım yapmak istemesi', 'Kiralananın satılması niyeti'],
  'TBK m. 350 uyarınca kiraya veren, konut veya işyeri gereksinimi sebebiyle kullanma zorunluluğu varsa ya da kiralananın yeniden inşası veya imarı amacıyla esaslı onarım, genişletme veya değiştirme gerekli ve kullanım imkânsızsa dava yoluyla sözleşmeyi sona erdirebilir.')

t('zor', 'madde', '355', [('355', (0, 2))],
  f'{K}, kiraya veren gereksinim amacıyla kiralananın boşaltılmasını sağladıktan sonra haklı sebep olmaksızın kiralananı eski kiracısından başkasına en az kaç yıl kiralayamaz?',
  ['Üç yıl'],
  ['Bir yıl', 'İki yıl', 'Beş yıl', 'Altı ay', 'On yıl', 'Dört yıl'],
  'TBK m. 355/1 uyarınca kiraya veren gereksinim amacıyla boşaltma sağladığında, haklı sebep olmaksızın kiralananı üç yıl geçmedikçe eski kiracısından başkasına kiralayamaz; aykırılıkta son kira yılında ödenen bir yıllık kira bedelinden az olmamak üzere tazminat öder.')

# Hizmet
t('orta', 'madde', '402', [('402', (0,))],
  f'{K}, işveren fazla çalışma için işçiye normal çalışma ücretini en az ne kadar fazlasıyla ödemekle yükümlüdür?',
  ['Yüzde elli'],
  ['Yüzde yirmi beş', 'Yüzde yüz', 'Yüzde on', 'Yüzde yetmiş beş', 'Yüzde otuz', 'Yüzde iki yüz'],
  'TBK m. 402/1 uyarınca işveren fazla çalışma için işçiye normal çalışma ücretini en az yüzde elli fazlasıyla ödemekle yükümlüdür.')

t('orta', 'madde', '432', [('432', (0, 1, 2))],
  f'{K}, belirsiz süreli hizmet sözleşmelerinde hizmet süresi bir yıldan beş yıla kadar sürmüş işçi için fesih bildirimi sonrası sözleşme kaç hafta sonra sona erer?',
  ['Dört hafta'],
  ['İki hafta', 'Altı hafta', 'Sekiz hafta', 'Bir hafta', 'On iki hafta', 'Üç hafta'],
  'TBK m. 432/2 uyarınca hizmet süresi bir yıla kadar işçi için iki hafta, bir yıldan beş yıla kadar için dört hafta, beş yıldan fazla için altı hafta sonra sözleşme sona erer; bu süreler kısaltılamaz, sözleşmeyle artırılabilir.')

t('orta', 'madde', '433', [('433', (0, 1))],
  f'{K}, hizmet sözleşmesine konulabilecek deneme süresi en fazla ne kadardır?',
  ['İki ay'],
  ['Bir ay', 'Üç ay', 'Altı ay', 'Onbeş gün', 'Dört ay', 'Bir yıl'],
  'TBK m. 433/1 uyarınca taraflar hizmet sözleşmesine iki ayı aşmamak koşuluyla deneme süresi koyabilir; bu sürede fesih süresine uyulmaksızın tazminatsız fesih mümkündür.')

t('zor', 'madde', '445', [('445', (0,))],
  f'{K}, işçinin sözleşmenin sona ermesinden sonra rekabet etmeme yükümlülüğü (rekabet yasağı) özel durum ve koşullar dışında en fazla ne kadar sürebilir?',
  ['İki yıl'],
  ['Bir yıl', 'Üç yıl', 'Beş yıl', 'Altı ay', 'On yıl', 'Dört yıl'],
  'TBK m. 445/1 uyarınca rekabet yasağının süresi, özel durum ve koşullar dışında iki yılı aşamaz.')

# Vekâlet
t('orta', 'madde', '504/3', [('504', (2,))],
  f'{K}, vekil özel olarak yetkili kılınmadıkça aşağıdakilerden hangilerini yapamaz?',
  ['Dava açmak', 'Sulh olmak', 'Kefil olmak', 'Taşınmazı devretmek'],
  ['Vekâlet verenin alacağını tahsil etmek', 'Vekâlet verene hesap vermek', 'Vekâlet verenin işini bizzat yürütmek', 'Giderler için avans istemek', 'İşi görmek için gerekli sözleşmeleri yapmak', 'Vekâlet verene bilgi sunmak'],
  'TBK m. 504/3 uyarınca vekil özel olarak yetkili kılınmadıkça dava açamaz, sulh olamaz, hakeme başvuramaz, iflas veya konkordato talep edemez, kambiyo taahhüdünde bulunamaz, bağışlama yapamaz, kefil olamaz, taşınmazı devredemez ve bir hak ile sınırlandıramaz.')

t('orta', 'madde', '512', [('512', (0,))],
  'Bir vekâlet sözleşmesinde vekil, vekâlet vereni zor durumda bırakacak uygun olmayan bir zamanda sözleşmeyi tek taraflı olarak sona erdirmiştir.\n**Buna göre TBK m. 512 uyarınca aşağıdakilerden hangisi doğrudur?**',
  ['Sözleşmeyi sona erdiren vekil, diğerinin bundan doğan zararını gidermekle yükümlüdür.'],
  ['Vekâlet sözleşmesi tek taraflı sona erdirilemez.', 'Vekil, hiçbir zarardan sorumlu değildir.', 'Fesih, hâkim onayı olmadan geçersizdir.', 'Vekil yalnızca ücret iadesiyle yükümlüdür.', 'Fesih ancak haklı sebeple yapılabilir.'],
  'TBK m. 512 uyarınca vekâlet veren ve vekil her zaman sözleşmeyi tek taraflı sona erdirebilir; ancak uygun olmayan zamanda sona erdiren taraf diğerinin zararını gidermekle yükümlüdür.')

t('orta', 'madde', '513', [('513', (0, 1))],
  f'{K}, sözleşmeden veya işin niteliğinden aksi anlaşılmadıkça vekâlet sözleşmesi aşağıdakilerden hangileriyle kendiliğinden sona erer?',
  ['Vekilin ölümü', 'Vekâlet verenin ehliyetini kaybetmesi', 'Vekâlet verenin iflası'],
  ['Vekilin evlenmesi', 'Vekâlet verenin yerleşim yerini değiştirmesi', 'Vekilin mesleki unvan değiştirmesi', 'Vekâlet verenin ücret ödemeyi geciktirmesi', 'Vekilin yurt dışına seyahati', 'İşin süresinin üç ayı aşması'],
  'TBK m. 513/1 uyarınca aksi anlaşılmadıkça vekâlet sözleşmesi, vekilin veya vekâlet verenin ölümü, ehliyetini kaybetmesi ya da iflası ile kendiliğinden sona erer.')

# Kefalet
t('orta', 'madde', '583', [('583', (0, 1, 2))],
  f'{K}, kefalet sözleşmesinin geçerli olması için aşağıdakilerden hangileri gereklidir?',
  ['Yazılı şekilde yapılması', 'Kefilin sorumlu olacağı azamî miktarın belirtilmesi', 'Kefalet tarihinin belirtilmesi'],
  ['Noter huzurunda düzenlenmesi', 'Asıl borçlunun yazılı onayı', 'İki tanığın imzası', 'Kefilin ticaret siciline kaydı', 'Bankaya bildirilmesi', 'Alacaklının noter onayı'],
  'TBK m. 583/1 uyarınca kefalet sözleşmesi yazılı şekilde yapılmadıkça ve kefilin sorumlu olacağı azamî miktar ile kefalet tarihi belirtilmedikçe geçerli olmaz; kefilin bunları (ve müteselsil kefilse bu sıfatı) kendi el yazısıyla belirtmesi şarttır.')

t('zor', 'madde', '584', [('584', (0,))],
  'Evli bir kişi, ticari işletmesiyle ilgili olmayan bir kredi için kefil olmak istemektedir. Eşiyle arasında ayrılık kararı yoktur.\n**Buna göre TBK m. 584 uyarınca kefalet bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Eşin yazılı rızası gerekir ve bu rıza en geç sözleşmenin kurulması anında verilmiş olmalıdır.'],
  ['Eşin rızası gerekmez.', 'Eşin sözlü rızası yeterlidir.', 'Eşin rızası sonradan da verilebilir.', 'Eşin rızası noter huzurunda alınmalıdır.', 'Eşin rızası yalnızca hâkim tarafından verilebilir.'],
  'TBK m. 584/1 uyarınca eşlerden biri, ayrılık kararı veya yasal olarak ayrı yaşama hakkı doğmadıkça ancak diğerinin yazılı rızasıyla kefil olabilir; bu rızanın sözleşmeden önce veya en geç kurulma anında verilmiş olması şarttır.')

t('zor', 'madde', '585', [('585', (0, 1, 2, 3, 4))],
  f'{K}, adi kefalette alacaklı borçluya başvurmadıkça kefili takip edemez; ancak aşağıdaki hâllerden hangilerinde doğrudan kefile başvurabilir?',
  ['Borçlu aleyhine yapılan takipte kesin aciz belgesi alınması', 'Borçlunun iflasına karar verilmesi', 'Borçluya konkordato mehli verilmiş olması'],
  ['Borçlunun yerleşim yerini değiştirmesi', 'Borçlunun borcunu bir gün geciktirmesi', 'Borçlunun ihtara cevap vermemesi', 'Borçlunun ölmesi', 'Kefilin takibe razı olması', 'Alacaklının kefile ihtarname çekmesi'],
  'TBK m. 585/1 uyarınca adi kefalette alacaklı, kesin aciz belgesi alınması, Türkiye’de takibatın imkânsız hâle gelmesi veya önemli ölçüde güçleşmesi, borçlunun iflası ya da konkordato mehli verilmesi hâllerinde doğrudan kefile başvurabilir.')

t('orta', 'madde', '598', [('598', (2, 3))],
  f'{K}, bir gerçek kişi tarafından verilmiş olan her türlü kefalet, sözleşmenin kurulmasından başlayarak en çok kaç yıl geçmekle kendiliğinden ortadan kalkar?',
  ['On yıl'],
  ['Beş yıl', 'Üç yıl', 'İki yıl', 'Yirmi yıl', 'Bir yıl', 'On beş yıl'],
  'TBK m. 598/3 uyarınca bir gerçek kişi tarafından verilmiş her türlü kefalet, sözleşmenin kurulmasından başlayarak on yılın geçmesiyle kendiliğinden ortadan kalkar.')

t('zor', 'madde', '596', [('596', (0, 4))],
  f'{K}, kefilin asıl borçluya karşı rücu hakkına ilişkin zamanaşımı ne zaman işlemeye başlar?',
  ['Kefilin alacaklıya ifada bulunduğu anda'],
  ['Asıl borcun muaccel olduğu anda', 'Kefalet sözleşmesinin kurulduğu anda', 'Alacaklının kefile başvurduğu anda', 'Asıl borcun sona erdiği tarihi izleyen yılbaşında', 'Kefilin borçluya bildirimde bulunduğu anda', 'Borçlunun iflasına karar verildiği anda'],
  'TBK m. 596/5 uyarınca kefilin rücu hakkına ilişkin zamanaşımı, kefilin alacaklıya ifada bulunduğu anda işlemeye başlar.')

t('zor', 'madde', '592', [('592', (3,))],
  'Alacaklı, kefalet sırasında var olan rehinleri haklı bir sebep olmaksızın ağır kusuruyla elinden çıkarmıştır.\n**Buna göre TBK m. 592 uyarınca kefilin durumu aşağıdakilerden hangisidir?**',
  ['Kefil borcundan kurtulur.'],
  ['Kefil borcun yarısından sorumlu kalır.', 'Kefil, rehin değeri kadar sorumlu olur.', 'Kefil borcun tamamından sorumlu kalır.', 'Alacaklı kefilden tazminat ister.', 'Kefil, yalnızca faizden sorumlu olur.'],
  'TBK m. 592/4 uyarınca alacaklı, haklı sebep olmaksızın yükümlülüklerini yerine getirmez, ağır kusuruyla belgeleri veya rehinleri elinden çıkarırsa kefil borcundan kurtulur; ödediğinin geri verilmesini ve ek zararının giderilmesini isteyebilir.')

ids = [q['id'] for q in OUT]
assert len(ids) == len(set(ids))
json.dump(OUT, open('d:/Yazılım/657astro/src/data/gys-sorular-ozgun-icra-tbk.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(OUT))
