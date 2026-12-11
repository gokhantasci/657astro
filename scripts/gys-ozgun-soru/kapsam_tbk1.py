# 6098 TBK: henüz aktif sorusu olmayan maddeler (kapsam-girdi-tbk1.json)
import json
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
exec(compile(open(D + 'gece-a-02-lib.py', encoding='utf-8').read(), 'lib', 'exec'))
K = '6098 sayılı Türk Borçlar Kanunu’na göre'
_n = [0]
COVER = set()

def t(sev, tur, mno, nos, soru, dogru, yanlis, acik):
    _n[0] += 1
    nn = []
    for x in nos:
        if isinstance(x, str):
            m = next(y for y in mev('6098')['maddeler'] if y['no'] == x)
            x = (x, tuple(range(len(m['fikralar']))))
        nn.append(x)
    ms = []
    for n, _ in nn:
        COVER.add(n)
        if n not in ms: ms.append(n)
    Q('kapsam-tbk1-%03d' % _n[0], '6098', 'icra:ttk-tbk', '6098', sev, tur,
      '6098 s. Türk Borçlar Kanunu m. ' + mno, [('6098', m) for m in ms], nn, soru, dogru, yanlis, acik)

# ---- Sözleşmenin kurulması
t('kolay','madde','1/1',[('1',(0,))],
  f'{K}, bir sözleşme hangi şekilde kurulmuş olur?',
  ['Tarafların iradelerini karşılıklı ve birbirine uygun olarak açıklamalarıyla'],
  ['Taraflardan birinin iradesini yazılı olarak açıklamasıyla','Tarafların edimlerini karşılıklı olarak ifa etmeleriyle','Tarafların sözleşme metnini noter huzurunda imzalamasıyla','Önerenin önerisini ilan etmesiyle','Hâkimin tarafların iradesini onaylamasıyla'],
  'TBK m. 1/1 uyarınca sözleşme, tarafların iradelerini karşılıklı ve birbirine uygun olarak açıklamalarıyla kurulur.')

t('kolay','madde','1/2',[('1',(1,))],
  f'{K}, irade açıklaması aşağıdaki biçimlerden hangileriyle yapılabilir?',
  ['Açık biçimde','Örtülü biçimde'],
  ['Zorunlu olarak yazılı biçimde','Zorunlu olarak resmî biçimde','Zorunlu olarak noter huzurunda','Zorunlu olarak tanık önünde','Zorunlu olarak hâkim huzurunda'],
  'TBK m. 1/2 uyarınca irade açıklaması açık veya örtülü olabilir; kanunda ayrıca şekil öngörülmedikçe belirli bir biçim zorunlu değildir.')

t('orta','vaka-yorum','2',['2'],
  'Taraflar bir sözleşmenin esaslı noktalarında uyuşmuş, ancak ikinci derecedeki bir noktada uyuşamamışlardır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Sözleşme kurulmuş sayılır; uyuşmazlığı hâkim işin özelliğine bakarak karara bağlar.'],
  ['Sözleşme kurulmuş sayılmaz; taraflar baştan görüşmek zorundadır.','Sözleşme kurulmuş sayılır; uyuşmazlığı noter karara bağlar.','Sözleşme yarı oranında geçerli olur; taraflar payını belirler.','Sözleşme kurulmuş sayılır; ikinci derecedeki nokta yok hükmündedir.','Sözleşme, ikinci derecedeki noktada uyuşuluncaya kadar askıda kalır.'],
  'TBK m. 2 uyarınca esaslı noktalarda uyuşan taraflar bakımından sözleşme kurulmuş sayılır; ikinci derecedeki noktalarda uyuşulamazsa hâkim uyuşmazlığı işin özelliğine bakarak karara bağlar.')

t('orta','madde','2/3',[('2',(2,))],
  f'{K}, esaslı noktalarda uyuşan tarafların sözleşmesinin ikinci derecedeki noktalara bakılmaksızın kurulmuş sayılması kuralı hangi hükümleri etkilemez?',
  ['Sözleşmelerin şekline ilişkin hükümleri'],
  ['Zamanaşımına ilişkin hükümleri','Temerrüde ilişkin hükümleri','Yanılmaya ilişkin hükümleri','Genel işlem koşullarına ilişkin hükümleri','Sözleşmenin yorumuna ilişkin hükümleri'],
  'TBK m. 2/3 uyarınca sözleşmelerin şekline ilişkin hükümler saklıdır; ikinci derecedeki noktalarda uyuşulmamış olması, şekle ilişkin zorunlulukları ortadan kaldırmaz.')

t('orta','madde','8',['8'],
  f'{K}, öneren hangi hâllerde önerisi ile bağlı olmaz?',
  ['Bağlı olmama hakkının saklı olduğunu açıkça belirtmişse','İşin özelliğinden bağlanma niyetinde olmadığı anlaşılıyorsa','Durumun gereğinden bağlanma niyetinde olmadığı anlaşılıyorsa'],
  ['Önerisini noter aracılığıyla yapmışsa','Karşı taraf kabul süresini uzatmışsa','Karşı taraf kabulü geciktirmişse','Önerisini telefonla yapmışsa','Öneren sonradan mali sıkıntıya düşmüşse'],
  'TBK m. 8 uyarınca öneren bağlı olmama hakkını açıkça saklı tutarsa veya işin özelliğinden ya da durumun gereğinden bağlanma niyetinde olmadığı anlaşılırsa önerisi kendisini bağlamaz.')

t('orta','madde','25',['25'],
  f'{K}, genel işlem koşullarına aşağıdaki hükümlerden hangileri konulamaz?',
  ['Dürüstlük kurallarına aykırı olarak karşı tarafın aleyhine hükümler','Dürüstlük kurallarına aykırı olarak karşı tarafın durumunu ağırlaştıran hükümler'],
  ['Karşı tarafa ek süre tanıyan hükümler','Tarafların edim dengesini koruyan hükümler','Kanunun emredici hükümlerine uygun hükümler','Önceden yazılı olarak bildirilen hükümler','Tarafların müzakere ederek belirlediği hükümler'],
  'TBK m. 25 uyarınca genel işlem koşullarına, dürüstlük kurallarına aykırı olarak karşı tarafın aleyhine veya onun durumunu ağırlaştırıcı nitelikte hükümler konulamaz.')

t('orta','madde','30',['30'],
  f'{K}, sözleşme kurulurken esaslı yanılmaya düşen taraf bakımından aşağıdakilerden hangisi doğrudur?',
  ['Sözleşme ile bağlı olmaz.'],
  ['Sözleşme ile bağlı kalır, ancak tazminat isteyebilir.','Sözleşme kendiliğinden kesin hükümsüz olur.','Sözleşmeyi ancak hâkimin onayıyla sona erdirebilir.','Karşı taraftan ek süre isteyebilir.','Edimin yarısı ile bağlı olur.'],
  'TBK m. 30 uyarınca sözleşme kurulurken esaslı yanılmaya düşen taraf, sözleşme ile bağlı olmaz.')

t('zor','madde','32',['32'],
  f'{K}, saikte yanılmanın esaslı yanılma sayılabilmesi için aşağıdaki koşullardan hangileri birlikte aranır?',
  ['Yanılanın yanıldığı saiki sözleşmenin temeli sayması','Bunun iş ilişkilerinde geçerli dürüstlük kurallarına uygun olması','Bu durumun karşı tarafça da bilinebilir olması'],
  ['Saikin sözleşmede yazılı olarak belirtilmiş olması','Karşı tarafın saike ilişkin kabul açıklaması vermesi','Saikin hâkim tarafından onaylanması','Yanılmanın noter huzurunda bildirilmesi','Sözleşme bedelinin yüksek olması'],
  'TBK m. 32 uyarınca saikte yanılma kural olarak esaslı sayılmaz; yanılanın saiki sözleşmenin temeli sayması, bunun dürüstlük kurallarına uygun olması ve karşı tarafça bilinebilir olması hâlinde esaslı sayılır.')

t('orta','vaka-yorum','33',['33'],
  'Bir kişi, önerisini yabancı dilden çeviren çevirmen aracılığıyla karşı tarafa iletmiş, çevirmen öneriyi yanlış aktarmıştır.\n**Bu durumda hangi hükümler uygulanır?**',
  ['Yanılma hükümleri'],
  ['Aldatma hükümleri','Korkutma hükümleri','Aşırı yararlanma hükümleri','Vekâletsiz iş görme hükümleri','Temsile ilişkin hükümler'],
  'TBK m. 33 uyarınca sözleşmenin kurulmasına yönelik iradenin haberci veya çevirmen gibi bir aracı ya da bir araç tarafından yanlış iletilmiş olması hâlinde de yanılma hükümleri uygulanır.')

t('zor','vaka-yorum','34',['34'],
  'Bir sözleşmede yanılan taraf, sözleşmeyi başka bir anlamda kurduğunu ileri sürmüş; diğer taraf ise sözleşmenin yanılanın kastettiği anlamda kurulmasına razı olduğunu bildirmiştir.\n**Bu durumda sözleşmenin akıbeti aşağıdakilerden hangisidir?**',
  ['Sözleşme, yanılanın kastettiği anlamda kurulmuş sayılır.'],
  ['Sözleşme hükümsüz olur.','Sözleşme, açıklanan anlamıyla kurulmuş sayılır.','Sözleşme hâkim tarafından yeniden yorumlanır.','Diğer taraf yanılana tazminat öder.','Sözleşme iptal edilebilir hâle gelir.'],
  'TBK m. 34/2 uyarınca diğer tarafın sözleşmenin yanılanın kasdettiği anlamda kurulmasına razı olduğunu bildirmesi durumunda sözleşme bu anlamda kurulmuş sayılır.')

t('orta','madde','35/1',[('35',(0,))],
  f'{K}, yanılmasında kusurlu olan yanılan, hangi zararı gidermekle yükümlüdür?',
  ['Sözleşmenin hükümsüzlüğünden doğan zararı'],
  ['Sözleşmenin ifasından beklenen yararı','Karşı tarafın manevi zararını','Sözleşme bedelinin iki katını','Karşı tarafın yoksun kaldığı kârın tamamını','Karşı tarafın dolaylı zararlarının tamamını'],
  'TBK m. 35/1 uyarınca yanılan, yanılmasında kusurlu ise sözleşmenin hükümsüzlüğünden doğan zararı gidermekle yükümlüdür; ancak diğer taraf yanılmayı biliyor veya bilmesi gerekiyorsa tazminat istenemez.')

t('zor','vaka-yorum','35/1',[('35',(0,))],
  'Esaslı yanılmaya düşen ve yanılmasında kusurlu olan bir tarafın karşısındaki taraf, yanılmayı bilmektedir.\n**Bu durumda yanılanın tazminat sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Diğer taraf tazminat isteyemez.'],
  ['Yanılan, hükümsüzlükten doğan zararı tam olarak öder.','Yanılan, zararın yarısını öder.','Diğer taraf, hâkimin takdir ettiği tazminatı isteyebilir.','Yanılan, ifadan beklenen yararı öder.','Diğer taraf, sözleşme bedelinin iki katını isteyebilir.'],
  'TBK m. 35/1 uyarınca diğer taraf yanılmayı biliyor veya bilmesi gerekiyorsa tazminat istenemez.')

t('orta','vaka-yorum','38',['38'],
  f'{K}, aşağıdakilerden hangileri bakımından korkutma gerçekleşmiş sayılır?',
  ['Korkutulanın kendisinin kişilik haklarına yönelik ağır ve yakın zarar tehlikesinin doğduğuna inanmakta haklı olması','Korkutulanın yakınlarından birinin malvarlığına yönelik ağır ve yakın zarar tehlikesinin doğduğuna inanmakta haklı olması','Bir hakkın kullanılacağı korkutmasıyla diğer tarafın zor durumundan aşırı bir menfaat sağlanması'],
  ['Korkutulanın uzak ve belirsiz bir zarar tehlikesine inanması','Korkutulanın tehdidi önemsemediği hâlde sözleşme yapması','Hakkını kullanacağını açıklayanın aşırı menfaat sağlamaması','Korkutulanın yakınlarından birinin hoşnutsuzluğunun doğması','Kanundan doğan yetkinin kullanılacağının açıklanmasının tek başına yeterli sayılması'],
  'TBK m. 38 uyarınca ağır ve yakın zarar tehlikesinin doğduğuna inanmakta haklı olan korkutulan bakımından korkutma gerçekleşmiş sayılır; hak veya yetkinin kullanılacağı korkutmasında ise diğer tarafın zor durumundan aşırı menfaat sağlanması aranır.')

t('orta','vaka-yorum','45',['45'],
  'Temsilcinin yetkisi sona ermiş, ancak temsilci de işlem yaptığı üçüncü kişi de bunu bilmemektedir; temsilci bu durumda bir sözleşme yapmıştır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Temsil olunan, işlemin sonuçlarıyla bağlıdır.'],
  ['Temsil olunan, işlemle bağlı olmaz.','İşlem, temsil olunanın onayına kadar askıda kalır.','İşlem kesin hükümsüzdür.','Temsil olunan, bağlı olur ancak tazminat ödemez.','İşlem temsilciyi bağlar, temsil olunanı bağlamaz.'],
  'TBK m. 45/1 uyarınca temsilci yetkisinin sona ermiş olduğunu bilmediği sürece, temsil olunan veya halefleri temsilcinin yaptığı hukuki işlemlerin sonuçlarıyla bağlıdır; üçüncü kişiler yetkinin sona erdiğini biliyorlarsa bu kural uygulanmaz.')

# ---- Haksız fiil
t('orta','madde','49/2',[('49',(1,))],
  f'{K}, zarar verici fiili yasaklayan bir hukuk kuralı bulunmasa bile hangi fiille başkasına zarar veren zararı gidermekle yükümlüdür?',
  ['Ahlaka aykırı bir fiille kasten zarar veren'],
  ['Ahlaka aykırı bir fiille taksirle zarar veren','Âdete aykırı bir fiille kasten zarar veren','Dürüstlük kuralına aykırı bir fiille ağır ihmalle zarar veren','Hukuka uygun bir fiille kusurlu olarak zarar veren','Âdete aykırı bir fiille taksirle zarar veren'],
  'TBK m. 49/2 uyarınca zarar verici fiili yasaklayan bir hukuk kuralı bulunmasa bile ahlaka aykırı bir fiille başkasına kasten zarar veren de bu zararı gidermekle yükümlüdür.')

t('orta','madde','50/1',[('50',(0,))],
  f'{K}, haksız fiil davasında zarar gören aşağıdakilerden hangilerini ispat yükü altındadır?',
  ['Zararını','Zarar verenin kusurunu'],
  ['Zarar verenin ödeme gücünü','Zarar verenin sigortalı olduğunu','Zarar verenin ticaret sicil kaydını','Zararın doğduğu yerin âdetini','Zarar verenin yerleşim yerini'],
  'TBK m. 50/1 uyarınca zarar gören, zararını ve zarar verenin kusurunu ispat yükü altındadır.')

t('orta','madde','50/2',[('50',(1,))],
  f'{K}, uğranılan zararın miktarı tam olarak ispat edilemiyorsa hâkim ne yapar?',
  ['Olağan akışı ve alınan önlemleri gözeterek hakkaniyetle belirler.'],
  ['Talebi tamamen reddeder.','Zarar görenin beyan ettiği miktarı kabul eder.','Karşı tarafın kabul ettiği miktara hükmeder.','En düşük bilirkişi tutarını esas alır.','İspat için dava dışı süre verir.'],
  'TBK m. 50/2 uyarınca zararın miktarı tam olarak ispat edilemiyorsa hâkim, olayların olağan akışını ve zarar görenin aldığı önlemleri göz önünde tutarak miktarı hakkaniyete uygun olarak belirler.')

t('orta','vaka-yorum','51/2',[('51',(1,))],
  'Hâkim, haksız fiil sebebiyle hükmettiği tazminatın irat biçiminde ödenmesine karar vermiştir.\n**Bu durumda tazminat borçlusunun yükümlülüğü aşağıdakilerden hangisidir?**',
  ['Güvence göstermek'],
  ['Tazminatın yarısını peşin ödemek','Alacaklıdan kefil göstermesini istemek','Tazminatı bankaya yatırmak','Yasal faizin iki katını ödemek','Ödemeyi noter aracılığıyla yapmak'],
  'TBK m. 51/2 uyarınca tazminatın irat biçiminde ödenmesine hükmedilirse borçlu güvence göstermekle yükümlüdür.')

t('orta','madde','52/1',[('52',(0,))],
  f'{K}, hâkimin tazminatı indirebileceği veya tamamen kaldırabileceği hâller aşağıdakilerden hangileridir?',
  ['Zarar görenin zararı doğuran fiile razı olması','Zarar görenin zararın doğmasında ya da artmasında etkili olması','Zarar görenin tazminat yükümlüsünün durumunu ağırlaştırması'],
  ['Zarar verenin yerleşim yerini değiştirmesi','Zarar verenin sigortalı olması','Zarar görenin geçmişte dava açmış olması','Zararın geç ihbar edilmesi','Zarar verenin ölmüş olması'],
  'TBK m. 52/1 uyarınca zarar gören zararı doğuran fiile razı olmuş veya zararın doğmasında ya da artmasında etkili olmuş yahut tazminat yükümlüsünün durumunu ağırlaştırmış ise hâkim tazminatı indirebilir veya tamamen kaldırabilir.')

t('zor','vaka-yorum','52/2',[('52',(1,))],
  'Zarara hafif kusuruyla sebep olan bir kişi, tazminatı ödediğinde yoksulluğa düşecektir ve hakkaniyet de bunu gerektirmektedir.\n**Hâkim bu durumda ne yapabilir?**',
  ['Tazminatı indirebilir.'],
  ['Tazminatı artırabilir.','Tazminata hükmetmeyi iki yıl erteleyebilir.','Tazminat borcunu kamuya devredebilir.','Tazminatı faizle sınırlandırabilir.','Tazminatı zarar görenin mirasçılarına yükleyebilir.'],
  'TBK m. 52/2 uyarınca hafif kusurlu tazminat yükümlüsü tazminatı ödediğinde yoksulluğa düşecek olur ve hakkaniyet de gerektirirse hâkim tazminatı indirebilir.')

t('orta','madde','53',['53'],
  f'{K}, ölüm hâlinde uğranılan zararlar arasında özellikle gösterilenler arasında aşağıdakilerden hangileri yer almaz?',
  ['Ekonomik geleceğin sarsılmasından doğan kayıplar','Kazanç kaybı'],
  ['Cenaze giderleri','Ölüm hemen gerçekleşmemişse tedavi giderleri','Ölüm hemen gerçekleşmemişse çalışma gücünün azalmasından doğan kayıplar','Ölüm hemen gerçekleşmemişse çalışma gücünün yitirilmesinden doğan kayıplar','Ölenin desteğinden yoksun kalanların bu sebeple uğradığı kayıplar'],
  'TBK m. 53 ölüm hâlinde cenaze giderlerini, tedavi giderleri ile çalışma gücü kayıplarını ve destekten yoksun kalma zararlarını sayar; ekonomik geleceğin sarsılması ile kazanç kaybı m. 54’te bedensel zararlar arasında gösterilmiştir.')

t('orta','capraz-madde','53 ve 54',['53','54'],
  f'{K}, bedensel zararlar arasında özellikle gösterilenler arasında aşağıdakilerden hangileri yer almaz?',
  ['Cenaze giderleri','Ölenin desteğinden yoksun kalan kişilerin uğradığı kayıplar'],
  ['Tedavi giderleri','Kazanç kaybı','Çalışma gücünün azalmasından doğan kayıplar','Çalışma gücünün yitirilmesinden doğan kayıplar','Ekonomik geleceğin sarsılmasından doğan kayıplar'],
  'TBK m. 54 bedensel zararlar arasında tedavi giderleri, kazanç kaybı, çalışma gücü kayıpları ve ekonomik geleceğin sarsılmasından doğan kayıpları sayar; cenaze giderleri ile destekten yoksun kalma m. 53’te ölüm hâlindeki zararlar arasındadır.')

t('orta','capraz-madde','56 ve 58',['56','58'],
  f'{K}, manevi tazminat istenebilmesi bakımından aşağıdaki durumlardan hangileri hükme bağlanmıştır?',
  ['Bedensel bütünlüğün zedelenmesi','Kişilik hakkının zedelenmesi'],
  ['Alacağın zamanaşımına uğraması','Sözleşmenin hükümsüz sayılması','Taşınmazın tapu kaydında yanlışlık bulunması','Borcun muaccel olması','Vekâletsiz iş görmenin yapılması'],
  'TBK m. 56 bedensel bütünlüğün zedelenmesi, m. 58 ise kişilik hakkının zedelenmesi hâlinde manevi tazminat ödenmesine ilişkin hükümler içerir.')

t('orta','vaka-yorum','57',['57'],
  'Bir tacir, rakibi hakkında gerçek olmayan haberler yaymış; bu yüzden diğer tacirin müşterileri azalmıştır.\n**Müşterileri azalan kişi TBK m. 57 uyarınca aşağıdakilerden hangisini isteyebilir?**',
  ['Davranışa son verilmesini ve kusur varsa zararının giderilmesini'],
  ['Davranışın kusursuz olsa bile zararının giderilmesini','Rakibin ticaret sicil kaydının silinmesini','Rakibin cezai şart ödemesini','Rakibin işletmesinin kapatılmasını','Rakibin müşterilerinin kendisine devredilmesini'],
  'TBK m. 57 uyarınca gerçek olmayan haberlerin yayılması gibi davranışlar yüzünden müşterileri azalan kişi, bu davranışlara son verilmesini ve kusurun varlığı hâlinde zararının giderilmesini isteyebilir.')

t('orta','madde','57/2',[('57',(1,))],
  f'{K}, ticari işlere ait haksız rekabet hakkında hangi kanunun hükümleri saklıdır?',
  ['Türk Ticaret Kanunu'],
  ['Türk Medenî Kanunu','Hukuk Muhakemeleri Kanunu','İcra ve İflas Kanunu','Tüketicinin Korunması Hakkında Kanun','Sermaye Piyasası Kanunu'],
  'TBK m. 57/2 uyarınca ticari işlere ait haksız rekabet hakkında Türk Ticaret Kanunu hükümleri saklıdır.')

t('orta','madde','62',['62'],
  f'{K}, aynı zarardan sorumlu müteselsil borçlular arasında tazminatın paylaştırılmasında özellikle hangileri göz önünde tutulur?',
  ['Her birine yüklenebilecek kusurun ağırlığı','Yarattıkları tehlikenin yoğunluğu'],
  ['Her birinin yerleşim yeri','Zarar görene ilk ödemeyi yapan kişi olması','Her birinin yaşı','Her birinin ödeme sırası','Her birinin sigorta primi ödeme durumu'],
  'TBK m. 62 uyarınca paylaştırmada bütün durum ve koşullar, özellikle her birine yüklenebilecek kusurun ağırlığı ve yarattıkları tehlikenin yoğunluğu göz önünde tutulur.')

t('orta','vaka-yorum','65',['65'],
  'Ayırt etme gücü bulunmayan bir kişi başkasına zarar vermiştir; hakkaniyet de gerektirmektedir.\n**Hâkim aşağıdakilerden hangisine karar verebilir?**',
  ['Zararın tamamen veya kısmen giderilmesine'],
  ['Zararın tamamının her hâlde ödenmesine','Hukuki sorumluluğunun doğmadığına','Zararın devlet tarafından karşılanmasına','Zararın yasal temsilcisince tamamen ödenmesine','Zarar giderimine ilişkin kararın ceza hâkimince verilmesine'],
  'TBK m. 65 uyarınca hakkaniyet gerektiriyorsa hâkim, ayırt etme gücü bulunmayan kişinin verdiği zararın tamamen veya kısmen giderilmesine karar verir.')

t('orta','madde','66/2',[('66',(1,))],
  f'{K}, adam çalıştıran hangi hususlarda gerekli özeni gösterdiğini ispat ederse çalışanın verdiği zarardan sorumlu olmaz?',
  ['Çalışanı seçerken','İşiyle ilgili talimat verirken','Gözetim ve denetimde bulunurken'],
  ['Çalışanın ücretini öderken','Sigorta primlerini yatırırken','Çalışanı işten çıkarırken','İş yerini açarken','Çalışanı terfi ettirirken'],
  'TBK m. 66/2 uyarınca adam çalıştıran, çalışanını seçerken, işiyle ilgili talimat verirken, gözetim ve denetimde bulunurken gerekli özeni gösterdiğini ispat ederse sorumlu olmaz.')

t('zor','vaka-yorum','66/4',[('66',(3,))],
  'Adam çalıştıran, çalışanının işi yaparken verdiği zararı zarar görene ödemiştir.\n**Adam çalıştıran, çalışana hangi ölçüde rücu edebilir?**',
  ['Çalışanın bizzat sorumlu olduğu ölçüde'],
  ['Ödediği tazminatın tamamı için','Ödediği tazminatın yarısı için','Çalışanın bir aylık ücreti kadar','Rücu hakkı bulunmaz','Hâkimin takdir ettiği oranda'],
  'TBK m. 66/4 uyarınca adam çalıştıran, ödediği tazminat için zarar veren çalışana ancak onun bizzat sorumlu olduğu ölçüde rücu hakkına sahiptir.')

t('zor','vaka-yorum','67/3',[('67',(2,))],
  'Bir hayvan, bir başkası tarafından ürkütülmüş ve bu yüzden zarar vermiştir; hayvanı bulunduran zarar görene tazminat ödemiştir.\n**Hayvanı bulunduranın durumu aşağıdakilerden hangisidir?**',
  ['Hayvanı ürküten kişilere rücu hakkı saklıdır.'],
  ['Rücu hakkı bulunmaz.','Rücu hakkını üç yıl içinde kullanabilir.','Tazminatın yarısını zarar görenden geri ister.','Rücu hakkı hâkim kararıyla doğar.','Tazminatı hayvan sahibinin mirasçılarından ister.'],
  'TBK m. 67/3 uyarınca hayvan bir başkası veya bir başkasına ait hayvan tarafından ürkütülmüşse hayvanı bulunduranın bu kişilere rücu hakkı saklıdır.')

t('orta','vaka-yorum','68',['68'],
  'Bir kişinin hayvanı komşusunun taşınmazına girerek ekili alana zarar vermiştir.\n**Taşınmazın zilyedi aşağıdakilerden hangilerini yapabilir?**',
  ['Hayvanı yakalayabilir.','Zararı giderilinceye kadar hayvanı alıkoyabilir.','Durum ve koşullar haklı gösteriyorsa hayvanı etkisiz hâle getirebilir.'],
  ['Hayvanı satarak bedelinden zararını tahsil edebilir.','Hayvanı kendi mülkiyetine geçirebilir.','Hayvanı üçüncü kişiye devredebilir.','Hayvanı koşul gözetmeksizin telef edebilir.','Hayvan sahibine haber vermeden süresiz alıkoyabilir.'],
  'TBK m. 68 uyarınca zilyet hayvanı yakalayabilir, zararı giderilinceye kadar alıkoyabilir, durum ve koşullar haklı gösteriyorsa etkisiz hâle getirebilir; ayrıca derhâl hayvan sahibine bilgi vermek zorundadır.')

t('orta','madde','69',['69'],
  f'{K}, binanın bakımındaki eksikliklerden doğan zararlardan malikle birlikte müteselsilen sorumlu olan hak sahipleri kimlerdir?',
  ['İntifa hakkı sahipleri','Oturma hakkı sahipleri'],
  ['Kiracılar','Alt kiracılar','Önalım hakkı sahipleri','İpotek alacaklıları','Geçit hakkı sahipleri'],
  'TBK m. 69/2 uyarınca intifa ve oturma hakkı sahipleri de binanın bakımındaki eksikliklerden doğan zararlardan malikle birlikte müteselsilen sorumludur.')

t('orta','vaka-yorum','70',[('70',(0,))],
  'Bir kişi, komşusuna ait yıkılma tehlikesi taşıyan binadan zarar görme tehlikesiyle karşılaşmaktadır.\n**Bu kişi TBK m. 70 uyarınca hangi talepte bulunabilir?**',
  ['Tehlikenin giderilmesi için gerekli önlemlerin alınmasını hak sahiplerinden isteyebilir.'],
  ['Binayı kendi imkânlarıyla yıktırabilir.','Zarar doğmadan tazminat isteyebilir.','Binanın kamulaştırılmasını isteyebilir.','Binanın tahliye ettirilmesini isteyebilir.','Binanın sigortalanmasını isteyebilir.'],
  'TBK m. 70/1 uyarınca başkasına ait bina veya yapı eserlerinden zarar görme tehlikesiyle karşılaşan kişi, bu tehlikenin giderilmesi için gerekli önlemlerin alınmasını hak sahiplerinden isteyebilir.')

t('orta','madde','71/1',[('71',(0,))],
  f'{K}, önemli ölçüde tehlike arz eden bir işletmenin faaliyetinden zarar doğduğunda zarardan kimler sorumludur?',
  ['İşletme sahibi ve varsa işleten müteselsilen'],
  ['İşletme sahibi, işleten ise ancak kusurluysa','İşleten, işletme sahibi ise ancak kusurluysa','Zarara doğrudan sebep olan çalışan','İşletmenin sigortacısı','İşletme sahibi ile işleten paylı olarak'],
  'TBK m. 71/1 uyarınca önemli ölçüde tehlike arz eden bir işletmenin faaliyetinden zarar doğduğunda işletme sahibi ve varsa işleten müteselsilen sorumludur.')

t('orta','madde','73/1',[('73',(0,))],
  f'{K}, birlikte sorumlu kişiye rücu istemi, tazminatın tamamının ödendiği ve birlikte sorumlu kişinin öğrenildiği tarihten başlayarak - - - - ve her hâlde tazminatın tamamının ödendiği tarihten başlayarak - - - - geçmesiyle zamanaşımına uğrar.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['iki yılın - on yılın'],
  ['bir yılın - on yılın','iki yılın - yirmi yılın','üç yılın - on yılın','bir yılın - beş yılın','iki yılın - beş yılın','altı ayın - on yılın'],
  'TBK m. 73/1 uyarınca rücu istemi, tazminatın tamamının ödendiği ve birlikte sorumlu kişinin öğrenildiği tarihten başlayarak iki yılın ve her hâlde tazminatın tamamının ödendiği tarihten başlayarak on yılın geçmesiyle zamanaşımına uğrar.')

t('zor','vaka-yorum','73/2',[('73',(1,))],
  'Tazminatın ödenmesi kendisinden istenen bir kişi, durumu birlikte sorumlu olduğu kişilere bildirmemiştir.\n**Bu durumda rücu zamanaşımı bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Zamanaşımı, bildirimin dürüstlük kurallarına göre yapılabileceği tarihte işlemeye başlar.'],
  ['Zamanaşımı, ödeme tarihinde işlemeye başlar.','Zamanaşımı kesilmiş sayılır.','Rücu hakkı kendiliğinden düşer.','Zamanaşımı bildirim yapılıncaya kadar işlemez.','Rücu yirmi yıl sonra istenebilir.'],
  'TBK m. 73/2 uyarınca tazminatın ödenmesi istenen kişi durumu birlikte sorumlu kişilere bildirmezse zamanaşımı, bu bildirimin dürüstlük kurallarına göre yapılabileceği tarihte işlemeye başlar.')

t('zor','vaka-yorum','74',['74'],
  'Bir trafik kazasında ceza hâkimi sanık hakkında beraat kararı vermiştir. Zarar gören aynı olaydan dolayı tazminat davası açmıştır.\n**Hukuk hâkimi bakımından aşağıdakilerden hangileri doğrudur?**',
  ['Kusurun varlığı konusunda ceza hâkiminin beraat kararıyla bağlı değildir.','Ceza hukukunun sorumlulukla ilgili hükümleriyle bağlı değildir.','Ceza hâkiminin zararın belirlenmesine ilişkin kararıyla bağlı değildir.'],
  ['Beraat kararıyla bağlıdır.','Ceza hâkiminin kusura ilişkin değerlendirmesiyle bağlıdır.','Ceza mahkemesinin zarar tespitiyle bağlıdır.','Ceza zamanaşımı süresiyle bağlıdır.','Ceza mahkemesinin delil değerlendirmesiyle bağlıdır.'],
  'TBK m. 74 uyarınca hâkim kusur ve ayırt etme gücü hakkında karar verirken ceza hukukunun sorumlulukla ilgili hükümleriyle ve ceza hâkimince verilen beraat kararıyla bağlı değildir; ceza hâkiminin kusur ve zarara ilişkin kararı da hukuk hâkimini bağlamaz.')

t('orta','madde','75',['75'],
  f'{K}, bedensel zararın kapsamı karar verme sırasında tam olarak belirlenemiyorsa hâkim, kararın kesinleşmesinden başlayarak ne kadar süre içinde tazminat hükmünü değiştirme yetkisini saklı tutabilir?',
  ['İki yıl'],
  ['Altı ay','Bir yıl','Üç yıl','Beş yıl','On yıl','Otuz gün'],
  'TBK m. 75 uyarınca hâkim, kararın kesinleşmesinden başlayarak iki yıl içinde tazminat hükmünü değiştirme yetkisini saklı tutabilir.')

t('zor','vaka-yorum','76',['76'],
  'Bir tazminat davasında hâkim, davacının istemi üzerine davalının geçici ödeme yapmasına karar vermiş; dava sonunda tazminata hükmedilmemiştir.\n**Davacı, aldığı geçici ödemeler bakımından ne yapmak zorundadır?**',
  ['Yasal faizi ile birlikte geri vermek'],
  ['Faizsiz geri vermek','Yarısını geri vermek','Geri vermemek','Avans faiziyle geri vermek','İki katını geri vermek'],
  'TBK m. 76/2 uyarınca tazminata hükmedilmezse hâkim, davacının aldığı geçici ödemeleri yasal faizi ile birlikte geri vermesine karar verir.')

# ---- Sebepsiz zenginleşme
t('orta','madde','77/2',[('77',(1,))],
  f'{K}, sebepsiz zenginleşmede geri verme yükümlülüğü özellikle zenginleşmenin hangi sebebe dayanması durumunda doğar?',
  ['Geçerli olmayan bir sebebe','Gerçekleşmemiş bir sebebe','Sona ermiş bir sebebe'],
  ['Haklı bir sebebe','Zarar görenin kusuruna','Yazılı bir sözleşmeye','Zenginleşenin iyiniyetine','On yılı aşan bir sebebe'],
  'TBK m. 77/2 uyarınca geri verme yükümlülüğü, özellikle zenginleşmenin geçerli olmayan veya gerçekleşmemiş ya da sona ermiş bir sebebe dayanması durumunda doğmuş olur.')

t('zor','vaka-yorum','80/2',[('80',(1,))],
  'Kötüniyetli bir zenginleşen, geri verilecek şey için giderler yapmıştır.\n**Zenginleşen, geri verme isteminde bulunandan neyin ödenmesini isteyebilir?**',
  ['Zorunlu giderleri ile yararlı giderlerinin mevcut değer artışını'],
  ['Zorunlu ve yararlı giderlerinin tamamının ödenmesini','Zorunlu giderlerinin yarısının ödenmesini','Hâkimce belirlenen giderlerinin ödenmesini','Lüks giderleri dâhil bütün giderlerinin ödenmesini','Yararlı giderlerinin tamamının ödenmesini'],
  'TBK m. 80/2 uyarınca zenginleşen iyiniyetli değilse zorunlu giderlerinin ve yararlı giderlerinden sadece geri verme zamanında mevcut olan değer artışının ödenmesini isteyebilir.')

t('zor','vaka-yorum','81',['81'],
  'Bir kişi, hukuka aykırı bir sonucun gerçekleşmesi amacıyla başka bir kişiye para vermiştir.\n**Buna göre aşağıdakilerden hangileri doğrudur?**',
  ['Verilen şey geri istenemez.','Hâkim, şeyin Devlete mal edilmesine karar verebilir.'],
  ['Verilen şey yasal faiziyle geri istenebilir.','Verilen şeyin yarısı geri istenebilir.','Hâkim, şeyin bedelinin iki katına hükmeder.','Hâkim, şeyin üçüncü bir kişiye devrine karar verir.','Hâkim, şeyin belediyeye mal edilmesine karar verir.'],
  'TBK m. 81 uyarınca hukuka veya ahlaka aykırı bir sonucun gerçekleşmesi amacıyla verilen şey geri istenemez; ancak açılan davada hâkim bu şeyin Devlete mal edilmesine karar verebilir.')

# ---- Borcun ifası
t('zor','madde','85',['85'],
  f'{K}, bölünemeyen borcun birden çok borçlusu varsa aşağıdakilerden hangileri doğrudur?',
  ['Borçlulardan her biri borcun tamamını ifa etmekle yükümlüdür.','İfada bulunan borçlu, alacaklıya halef olur.','İfada bulunan borçlu, diğer borçlulardan payları oranında alacağını isteyebilir.'],
  ['Her borçlu kendi payı oranında ifa etmekle yükümlüdür.','İfada bulunan borçlu diğer borçlulardan eşit pay alır.','İfada bulunan borçlu diğer borçlulardan bir şey isteyemez.','Alacaklı borçlulardan birini seçip diğerlerini ibra etmek zorundadır.','İfa ancak borçluların tamamıyla birlikte yapılabilir.'],
  'TBK m. 85 uyarınca bölünemeyen borcun birden çok borçlusu varsa her biri borcun tamamını ifa etmekle yükümlüdür; durumun gereğinden aksi anlaşılmadıkça ifada bulunan borçlu alacaklıya halef olur ve diğer borçlulardan payları oranında alacağını isteyebilir.')

t('orta','madde','86',['86'],
  f'{K}, çeşit borcunda borçlunun seçeceği edim bakımından aşağıdakilerden hangisi doğrudur?',
  ['Ortalama nitelikten daha düşük olamaz.'],
  ['En yüksek nitelikte olmalıdır.','Alacaklının belirleyeceği nitelikte olmalıdır.','Hâkimin belirleyeceği nitelikte olmalıdır.','Ortalama nitelikten daha yüksek olamaz.','Piyasadaki en düşük nitelikte olmalıdır.'],
  'TBK m. 86 uyarınca çeşit borçlarında aksi anlaşılmadıkça edimin seçimi borçluya aittir; ancak borçlunun seçeceği edim ortalama nitelikten daha düşük olamaz.')

t('orta','capraz-madde','86 ve 87',['86','87'],
  f'{K}, seçimlik borçlarda hukuki ilişkiden ve işin özelliğinden aksi anlaşılmadıkça edimlerden birinin seçimi kime aittir?',
  ['Borçluya'],
  ['Alacaklıya','Hâkime','Üçüncü bir kişiye','Alacaklı ile borçluya birlikte','İcra müdürüne'],
  'TBK m. 87 uyarınca seçimlik borçlarda aksi anlaşılmadıkça edimlerden birinin seçimi borçluya aittir; m. 86’daki çeşit borcunda da seçim kural olarak borçluya ait olup ortalama nitelik sınırı vardır.')

t('orta','madde','90',['90'],
  f'{K}, ifa zamanı taraflarca kararlaştırılmamış ve hukuki ilişkinin özelliğinden de anlaşılmıyorsa borç ne zaman muaccel olur?',
  ['Doğumu anında'],
  ['Doğumunu izleyen yedinci günün sonunda','Alacaklının ihtar çektiği anda','Doğumunu izleyen otuzuncu günde','Hâkimin belirleyeceği tarihte','Doğumunu izleyen yılın sonunda'],
  'TBK m. 90 uyarınca ifa zamanı taraflarca kararlaştırılmadıkça veya hukuki ilişkinin özelliğinden anlaşılmadıkça her borç doğumu anında muaccel olur.')

t('orta','madde','94',['94'],
  f'{K}, borç hangi saatlerde ifa ve kabul edilir?',
  ['Alışılmış iş saatlerinde'],
  ['Gece yarısına kadar her saatte','Mesai bitiminden sonraki ilk saatte','Alacaklının belirleyeceği saatte','Borçlunun belirleyeceği saatte','Öğle saatlerinde'],
  'TBK m. 94 uyarınca borç, alışılmış iş saatlerinde ifa ve kabul edilir.')

t('zor','vaka-yorum','96',['96'],
  'Borçlu, vadesinden önce borcunu ifa etmek istemekte ve erken ifa sebebiyle indirim yapmak istemektedir; sözleşme, kanun ve âdette indirime ilişkin bir hüküm yoktur.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Borçlu edimini erken ifa edebilir, ancak indirim yapamaz.'],
  ['Borçlu erken ifada bulunamaz.','Borçlu erken ifa edebilir ve yarı oranında indirim yapabilir.','Borçlu ancak alacaklının onayıyla ifa edebilir.','Borçlu faizden indirim yapabilir.','Borçlu hâkim kararıyla indirim yapabilir.'],
  'TBK m. 96 uyarınca borçlu, aksi anlaşılmadıkça edimini sürenin sona ermesinden önce ifa edebilir; ancak kanun, sözleşme veya âdet gereği olmadıkça erken ifada bulunması sebebiyle indirim yapamaz.')

t('zor','madde','99',['99'],
  f'{K}, ülke parası dışında başka bir para birimiyle ödeme kararlaştırılmış ve sözleşmede aynen ödeme veya bu anlama gelen bir ifade bulunmuyorsa borç hangi rayiç üzerinden ülke parasıyla da ödenebilir?',
  ['Ödeme günündeki rayiç'],
  ['Sözleşme tarihindeki rayiç','Dava tarihindeki rayiç','Vadeyi izleyen ayın ortalama rayici','Alacaklının belirleyeceği günün rayici','Yıllık ortalama rayiç'],
  'TBK m. 99/2 uyarınca ülke parası dışında başka bir para birimiyle ödeme kararlaştırılmışsa ve aynen ödeme kaydı yoksa borç, ödeme günündeki rayiç üzerinden ülke parasıyla da ödenebilir.')

t('zor','vaka-yorum','100',['100'],
  'Alacağın bir kısmı için kefalet veya rehin gibi güvence alınmıştır. Borçlu, faiz ve giderleri ödemede gecikmemiş olup borcun bir kısmını ödemiştir.\n**Borçlunun bu ödeme bakımından durumu aşağıdakilerden hangisidir?**',
  ['Ödemeyi ana borçtan düşebilir; güvence altındaki kısma mahsup edemez.'],
  ['Ödemeyi güvence altındaki kısma mahsup edebilir.','Ödemeyi alacaklının onayıyla mahsup edebilir.','Ödeme önce faize mahsup edilir.','Ödeme hâkimce belirlenen kısma mahsup edilir.','Ödemeyi güvencesi daha iyi kısma mahsup edebilir.'],
  'TBK m. 100 uyarınca borçlu kısmen yaptığı ödemeyi ana borçtan düşme hakkına sahiptir; alacak kısmen güvenceye bağlanmışsa kısmi ödemeyi güvence altına alınan veya güvencesi daha iyi olan kısma mahsup etme hakkı yoktur.')

t('orta','vaka-yorum','101',['101'],
  'Birden çok borcu bulunan borçlu, ödeme sırasında hangi borcu ödediğini bildirmemiş ve alacaklının makbuzda gösterdiği borca derhâl itiraz etmemiştir.\n**Ödeme hangi borç için yapılmış sayılır?**',
  ['Alacaklının makbuzda gösterdiği borç için'],
  ['En eski muaccel borç için','Güvencesi en az olan borç için','Borçlunun sonradan göstereceği borç için','Bütün borçlara orantılı olarak','En yüksek tutarlı borç için'],
  'TBK m. 101 uyarınca borçlu bildirimde bulunmazsa yapılan ödeme, kendisi tarafından derhâl itiraz edilmedikçe alacaklının makbuzda gösterdiği borç için yapılmış sayılır.')

t('zor','vaka-yorum','102/1',[('102',(0,))],
  'Borçlunun birden çok muaccel borcu vardır. Ödeme sırasında borçlu bir açıklama yapmamış, makbuzda da bir açıklık bulunmamaktadır; borçlardan biri için takip yapılmıştır.\n**Ödeme hangi borç için yapılmış sayılır?**',
  ['Borçluya karşı ilk olarak takip edilen borç için'],
  ['Vadesi ilk önce gelmiş olan borç için','Güvencesi en az olan borç için','En yüksek tutarlı borç için','Alacaklının sonradan seçeceği borç için','Bütün borçlara eşit olarak'],
  'TBK m. 102/1 uyarınca açıklık bulunmayan durumda ödeme muaccel borç için yapılmış sayılır; birden çok borç muaccel ise ödemenin borçluya karşı ilk olarak takip edilen borç için yapılmış olduğu kabul edilir.')

t('zor','madde','102/2',[('102',(1,))],
  f'{K}, birden çok borcun vadesi aynı zamanda gelmişse mahsup - - - - yapılır; borçlardan hiçbirinin vadesi gelmemişse ödeme - - - - borç için yapılmış sayılır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['orantılı olarak - güvencesi en az olan'],
  ['eşit olarak - güvencesi en fazla olan','orantılı olarak - güvencesi en fazla olan','sırayla - güvencesi en az olan','eşit olarak - güvencesi en az olan','orantılı olarak - tutarı en yüksek olan','sırayla - vadesi en yakın olan'],
  'TBK m. 102/2 uyarınca birden çok borcun vadesi aynı zamanda gelmişse mahsup orantılı olarak yapılır; borçlardan hiçbirinin vadesi gelmemişse ödeme, güvencesi en az olan borç için yapılmış sayılır.')

t('orta','vaka-yorum','103/2',[('103',(1,))],
  'Borçlu, borcunun bir kısmını ödemiş; borç senedi alacaklıya başkaca haklar da vermektedir.\n**Borçlu bu durumda alacaklıdan aşağıdakilerden hangisini isteyebilir?**',
  ['Makbuz verilmesini ve ödemenin borç senedine işlenmesini'],
  ['Borç senedinin iptalini','Borç senedinin geri verilmesini','Borç senedinin noterde saklanmasını','Borcun ifa edilmiş sayılmasını','Borç senedinin yenilenmesini'],
  'TBK m. 103/2 uyarınca borcun tamamı ödenmemiş veya borç senedi alacaklıya başkaca haklar da vermekteyse borçlu ancak makbuz verilmesini ve ödemenin borç senedine işlenmesini isteyebilir.')

t('orta','madde','103/1',[('103',(0,))],
  f'{K}, borcun tamamını ödeyen borçlu aşağıdakilerden hangilerini isteyebilir?',
  ['Bir makbuz verilmesini','Borç senedinin geri verilmesini','Borç senedinin iptalini'],
  ['Borç senedinin noterde saklanmasını','Borç senedinin üçüncü kişiye devredilmesini','Borç senedinin yeniden düzenlenmesini','Ödemenin borç senedine şerh edilmesiyle yetinilmesini','Alacaklının teminat vermesini'],
  'TBK m. 103/1 uyarınca borcu ödeyen borçlu bir makbuz, borcun tamamı ödenmişse buna ilişkin borç senedinin geri verilmesini veya iptalini isteyebilir.')

t('zor','vaka-yorum','104',['104'],
  'Kiraya veren, kiracıdan Mart ayı kirasını almış ve herhangi bir çekince belirtmeksizin makbuz vermiştir.\n**Bu durumda önceki dönemlere ait kira bedelleri bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Önceki dönemlere ait edimler de ifa edilmiş sayılır.'],
  ['Önceki dönemler için ayrıca ispat gerekir.','Sonraki dönemlere ait edimler de ifa edilmiş sayılır.','Önceki dönemlerin yarısı ifa edilmiş sayılır.','Önceki dönemler faiziyle istenebilir.','Önceki dönemler için hâkim kararı gerekir.'],
  'TBK m. 104/1 uyarınca faiz veya kira bedeli gibi dönemsel edimlerden biri için alacaklı tarafından çekince belirtilmeksizin makbuz verilmişse önceki dönemlere ait edimler de ifa edilmiş sayılır.')

t('orta','vaka-yorum','105',['105'],
  'Alacaklı, borç senedini kaybettiğini ileri sürmektedir ve borçlu borcunu ödemek istemektedir.\n**Alacaklı, borçlunun isteği üzerine ne yapmak zorundadır?**',
  ['Senedin iptalini ve borcun bittiğini gösteren onaylı belge vermek'],
  ['Senedin kaybolduğuna ilişkin gazete ilanı yaptırmak','Borç tutarının iki katı kadar teminat göstermek','Senedin aslını mahkemeden getirtip teslim etmek','Borçlunun ödemesini üç yıl sonraya ertelemek','Tanık göstererek ödemeyi borçluya ispat etmek'],
  'TBK m. 105 uyarınca alacaklı borç senedini kaybettiğini iddia ederse borçlunun istemi üzerine borcu ödeme sırasında senedin iptalini ve borcun sona ermiş olduğunu gösteren resmen düzenlenmiş veya usulüne göre onaylanmış bir belge vermek zorundadır.')

t('orta','madde','109',['109'],
  f'{K}, tevdi edilen şeyi borçlunun geri alamayacağı hâller aşağıdakilerden hangileridir?',
  ['Alacaklının tevdi edilen şeyi kabul ettiğini açıklamış olması','Tevdiin bir rehnin ortadan kaldırılması sonucunu doğurmuş olması'],
  ['Alacaklının şeyi henüz kabul etmemiş olması','Tevdi yerinin mahkemece belirlenmiş olması','Alacağın zamanaşımına uğramış olması','Tevdiden otuz gün geçmiş olması','Borçlunun ek süre istemiş olması'],
  'TBK m. 109/1 uyarınca alacaklı tevdi edilen şeyi kabul ettiğini açıklamış veya tevdi bir rehnin ortadan kaldırılması sonucunu doğurmuş olmadıkça borçlu, tevdi edilen şeyi geri alabilir.')

# ---- Borca aykırılık
t('orta','vaka-yorum','113',[('113',(0,))],
  '6098 sayılı Türk Borçlar Kanunu’na göre, borçlu yapma borcunu ifa etmemiştir.\n**Alacaklı aşağıdakilerden hangisini isteyebilir?**',
  ['Masrafı borçluya ait olmak üzere edimin başkasınca ifasına izin verilmesini'],
  ['Masrafı kendisine ait olmak üzere edimin başkasınca ifasına izin verilmesini','Borçlunun şahsen hapsedilerek ifaya zorlanmasını','Borcun hâkim tarafından tamamen kaldırılmasını','Ceza koşulu ödenmeksizin sözleşmenin sona erdirilmesini','Borçlunun malvarlığının tamamına el konulmasını'],
  'TBK m. 113/1 uyarınca yapma borcu borçlu tarafından ifa edilmezse alacaklı, masrafı borçluya ait olmak üzere edimin kendisi veya başkası tarafından ifasına izin verilmesini isteyebilir; her türlü giderim isteme hakkı da saklıdır.')

t('orta','madde','114',['114'],
  f'{K}, borçlunun sorumluluğu bakımından aşağıdakilerden hangileri doğrudur?',
  ['İş özellikle borçlu için bir yarar sağlamıyorsa sorumluluk daha hafif olarak değerlendirilir.','Haksız fiil sorumluluğuna ilişkin hükümler kıyas yoluyla sözleşmeye aykırılık hâllerine de uygulanır.'],
  ['İş borçlu için yarar sağlamıyorsa sorumluluk daha ağır değerlendirilir.','Borçlu yalnızca kasttan sorumludur.','Sözleşmeye aykırılık hâllerine haksız fiil hükümleri uygulanamaz.','Borçlunun sorumluluğu işin niteliğine bakılmaksızın belirlenir.','Borçlu hafif kusurundan sorumlu tutulamaz.'],
  'TBK m. 114 uyarınca borçlu her türlü kusurdan sorumludur; sorumluluğun kapsamı işin özel niteliğine göre belirlenir, iş borçlu için yarar sağlamıyorsa sorumluluk daha hafif değerlendirilir ve haksız fiil hükümleri kıyas yoluyla sözleşmeye aykırılık hâllerine de uygulanır.')

t('orta','vaka-yorum','118',['118'],
  'Borçlu temerrüde düşmüş ve alacaklı geç ifa yüzünden zarara uğramıştır.\n**Borçlu zararı gidermekten hangi durumda kurtulur?**',
  ['Temerrüde düşmekte kusuru olmadığını ispat ederse'],
  ['Alacaklı kusurunu ispat edemezse','Alacaklı zararın miktarını ispat edemezse','Alacaklıya ek süre tanımışsa','Borcun ifa edilmesinden önce dava açılmışsa','Zarar miktarı borçlunun ödeme gücünü aşıyorsa'],
  'TBK m. 118 uyarınca temerrüde düşen borçlu, temerrüde düşmekte kusuru olmadığını ispat etmedikçe borcun geç ifasından dolayı alacaklının uğradığı zararı gidermekle yükümlüdür.')

t('zor','vaka-yorum','119',['119'],
  'Temerrüde düşen borçlunun ifa konusu şey, beklenmedik bir hâl sebebiyle zarar görmüştür.\n**Borçlu bu sorumluluktan hangi yolla kurtulabilir?**',
  ['Temerrüde düşmekte kusuru olmadığını ispat ederek','Borcunu zamanında ifa etmiş olsaydı bile beklenmedik hâlin ifa konusu şeye zarar vereceğini ispat ederek'],
  ['Alacaklıya ek süre tanıdığını bildirerek','Zararın sigorta kapsamında olduğunu göstererek','Beklenmedik hâlin ihbar edildiğini göstererek','Borç tarihinde yurt dışında bulunduğunu ispat ederek','Zarara karşı kefil göstererek'],
  'TBK m. 119 uyarınca temerrüde düşen borçlu beklenmedik hâl sebebiyle doğacak zarardan sorumludur; ancak temerrüde düşmekte kusuru olmadığını veya zamanında ifa etseydi bile zararın doğacağını ispat ederek kurtulabilir.')

# ---- Halefiyet vb.
t('zor','madde','127',['127'],
  f'{K}, alacaklıya ifada bulunan üçüncü kişi hangi hâllerde ifası ölçüsünde alacaklının haklarına halef olur?',
  ['Başkasının borcu için rehnedilen şeyi rehinden kurtarıp o şey üzerinde ayni hakkı bulunması','Halef olacağının, borçlu tarafından ifadan önce alacaklıya bildirilmesi'],
  ['Halefiyetin, alacaklı tarafından ifadan sonra kabul edilmesi','İfada bulunanın alacaklının yakını olması','Halefiyetin, borçluya ifadan sonra bildirilmesi','Alacağın zamanaşımına uğramış olması','İfanın noter huzurunda yapılmış olması'],
  'TBK m. 127 uyarınca üçüncü kişi, başkasının borcu için rehnedilen bir şeyi rehinden kurtardığı ve bu şey üzerinde mülkiyet veya başka bir ayni hakkı bulunduğu takdirde ya da halef olacağı borçlu tarafından ifadan önce alacaklıya bildirildiği takdirde alacaklının haklarına halef olur.')

t('orta','vaka-yorum','129',['129'],
  'Bir sözleşmede edimin üçüncü kişiye ifa edilmesi kararlaştırılmıştır. Üçüncü kişi, hakkını kullanmak istediğini borçluya bildirmiştir.\n**Bundan sonra alacaklı bakımından aşağıdakilerden hangileri doğrudur?**',
  ['Borçluyu ibra edemez.','Borcun nitelik ve kapsamını değiştiremez.'],
  ['Borçluyu ibra edebilir.','Borcun kapsamını daraltabilir.','Sözleşmeyi tek taraflı sona erdirebilir.','Edimin kendisine ifa edilmesini isteyebilir.','Üçüncü kişinin hakkını başkasına devredebilir.'],
  'TBK m. 129/2 uyarınca üçüncü kişi hakkını kullanmak istediğini borçluya bildirdikten sonra alacaklı borçluyu ibra edemeyeceği gibi borcun nitelik ve kapsamını da değiştiremez.')

t('orta','madde','130',[('130',(0,1,2))],
  f'{K}, başkasını çalıştıran kişi, çalıştırdığı kişiye karşı hukuki sorumluluğunu güvence altına almak üzere sigorta yaptırmışsa sigortadan doğan haklar kime ait olur?',
  ['Doğrudan doğruya çalışana'],
  ['Adam çalıştırana','Adam çalıştıran ile çalışana eşit olarak','Çalışanın mirasçılarına','Sigorta şirketine','Hâkimin belirleyeceği kişiye'],
  'TBK m. 130 uyarınca sigortadan doğan haklar doğrudan doğruya çalışana ait olur; ancak çalışana ödenecek sigorta tazminatı genel hükümlere göre ödenecek tazminattan indirilir.')

t('orta','vaka-yorum','134',['134'],
  'Taraflar arasındaki cari hesapta çeşitli kalemler kaydedilmektedir.\n**Borcun yenilenmiş olması için aşağıdakilerden hangisi gerekir?**',
  ['Hesabın kesilip sonucunun diğer tarafça kabul edilmesi'],
  ['Kalemlerin cari hesaba sadece kaydedilmiş olması','Kalemlerden birinin güvencesinin bulunması','Hesap özetinin diğer tarafa gönderilmesi','Hesabın bir yıl süreyle itirazsız kalması','Hesabın noter tarafından onaylanması'],
  'TBK m. 134 uyarınca kalemlerin bir cari hesaba sadece kaydedilmesi borcun yenilendiği anlamına gelmez; hesabın kesilmiş ve sonucunun diğer tarafça kabul edilmiş olması hâlinde borç yenilenmiş olur.')

t('zor','vaka-yorum','140',['140'],
  'Asıl borçlunun alacaklıya karşı takası ileri sürme hakkı vardır; alacaklı kefile başvurmuştur.\n**Kefil bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Asıl borçlunun takas hakkı bulundukça alacaklıya ifadan kaçınabilir.'],
  ['Kefaletten kendiliğinden kurtulur.','Alacaklıya ifada bulunmak zorundadır.','Asıl borçluya rücu hakkını kaybeder.','Borcun faizinden sorumlu olmaz.','Takas hakkını alacaklıya devreder.'],
  'TBK m. 140 uyarınca asıl borçlunun takası ileri sürme hakkı bulundukça kefili de alacaklıya ifada bulunmaktan kaçınabilir.')

t('orta','madde','142',['142'],
  f'{K}, borçlunun iflası hâlinde alacaklılar, alacaklarını müflise olan borçları ile takas edebilirler. Bu takas bakımından alacakların hangi nitelikte olması gerekir?',
  ['Muaccel olmasalar bile takas edilebilirler.'],
  ['Muaccel olmaları gerekir.','İflastan önce vadesi gelmiş olmaları gerekir.','Alacak tutarının yarısıyla sınırlı kalır.','Alacaklılar kurulunun onayı gerekir.','İflas masasının yazılı rızası gerekir.'],
  'TBK m. 142 uyarınca borçlunun iflası hâlinde alacaklılar, muaccel olmasalar bile alacaklarını müflise olan borçları ile takas edebilirler.')

t('zor','capraz-madde','145, 257 ve 326',['145','257','326'],
  f'{K}, takas hakkından önceden feragat edilemeyen durumlar aşağıdakilerden hangileridir?',
  ['Kira sözleşmesinden doğan alacaklar bakımından kiracı ve kiraya veren','Taksitle satışta alıcının satıcıdan olan alacağını takas hakkı'],
  ['Genel olarak borçlunun takas hakkı','Bağışlama sözleşmesinden doğan alacaklar','Satış sözleşmesinde peşin ödeme borcu','Mal değişim sözleşmesinden doğan borçlar','Ödünç sözleşmesinden doğan alacaklar'],
  'TBK m. 145 uyarınca borçlu kural olarak takas hakkından önceden de feragat edebilir; ancak m. 326 kira alacakları, m. 257 ise taksitle satışta alıcı bakımından önceden feragati engeller.')

t('zor','vaka-yorum','149',['149'],
  'Bir alacağın muaccel olması, alacaklının borçluya yapacağı bir bildirime bağlıdır.\n**Zamanaşımı hangi günden işlemeye başlar?**',
  ['Bildirimin yapılabileceği günden'],
  ['Bildirimin yapıldığı günden','Bildirimin ulaştığı günü izleyen günden','Alacağın doğduğu günden','Bildirim süresinin bittiği günden','Bildirimden bir yıl sonra'],
  'TBK m. 149 uyarınca zamanaşımı alacağın muaccel olmasıyla işlemeye başlar; muaccel olması bir bildirime bağlıysa bildirimin yapılabileceği günden işlemeye başlar.')

t('zor','madde','151',['151'],
  f'{K}, zamanaşımı sürelerinin hesaplanmasına ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Zamanaşımının başladığı gün sayılmaz.','Zamanaşımı ancak sürenin son günü de hak kullanılmaksızın geçince gerçekleşir.'],
  ['Zamanaşımının başladığı gün birinci gün sayılır.','Zamanaşımı sürenin son gününün başlangıcında gerçekleşir.','Zamanaşımı süresi resmî tatil günlerinde durur.','Sürenin son günü tatile rastlarsa süre bir önceki iş gününde biter.','Zamanaşımı sürenin son gününden önceki günün sonunda gerçekleşir.'],
  'TBK m. 151 uyarınca süreler hesaplanırken zamanaşımının başladığı gün sayılmaz ve zamanaşımı ancak sürenin son günü de hak kullanılmaksızın geçince gerçekleşmiş olur.')

t('zor','madde','157/2',[('157',(1,))],
  f'{K}, icra takibiyle kesilmiş olan zamanaşımı ne zaman yeniden işlemeye başlar?',
  ['Alacağın takibine ilişkin her işlemden sonra'],
  ['Takibin kesinleştiği günden','Ödeme emrinin tebliğinden','Takibin sona erdiği günden','Takip talebinin yapıldığı günden','Haciz tarihinden'],
  'TBK m. 157/2 uyarınca zamanaşımı icra takibiyle kesilmişse alacağın takibine ilişkin her işlemden sonra yeniden işlemeye başlar.')

t('zor','madde','157/1',[('157',(0,))],
  f'{K}, dava veya def’i yoluyla kesilmiş olan zamanaşımı ne zaman yeniden işlemeye başlar?',
  ['Dava süresince tarafların yargılamaya ilişkin her işleminden veya hâkimin her kararından sonra'],
  ['Davanın açıldığı günden','Davanın kesinleştiği günden','Dava dilekçesinin tebliğinden','Yargılama sonunda verilen karar tarihinden','Davanın reddi hâlinde karardan bir yıl sonra'],
  'TBK m. 157/1 uyarınca dava veya def’i yoluyla kesilmiş zamanaşımı, dava süresince tarafların yargılamaya ilişkin her işleminden veya hâkimin her kararından sonra yeniden işlemeye başlar.')

t('orta','vaka-yorum','159',['159'],
  'Bir alacak taşınır rehniyle güvenceye bağlanmıştır.\n**Bu alacak bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Zamanaşımı işlemeye devam eder; alacaklı hakkını rehinden alma yetkisini korur.'],
  ['Zamanaşımı rehin süresince işlemez.','Zamanaşımı işler, rehinden alma yetkisi sona erer.','Zamanaşımı rehnin paraya çevrilmesine kadar durur.','Zamanaşımı yarı sürede dolar.','Rehin kendiliğinden kalkar.'],
  'TBK m. 159 uyarınca alacağın bir taşınır rehniyle güvenceye bağlanmış olması zamanaşımının işlemesine engel olmaz; alacaklının hakkını rehinden alma yetkisi devam eder.')

t('zor','vaka-yorum','168/2',[('168',(1,))],
  'Müteselsil borçlulardan birinin borcu, alacaklı tarafından diğer borçluların zararına olarak hafifletilmiştir.\n**Bu durumda sonuçlara kim katlanır?**',
  ['Alacaklı'],
  ['Hafifletilen borçlu','Diğer borçluların tamamı','Borçlular eşit oranda','Hâkimin belirleyeceği borçlu','Alacaklının mirasçıları'],
  'TBK m. 168/2 uyarınca alacaklı diğerlerinin zararına olarak borçlulardan birinin durumunu iyileştirirse bunun sonuçlarına katlanır.')

t('zor','madde','169',['169'],
  f'{K}, müteselsil alacaklılık bakımından aşağıdakilerden hangileri doğrudur?',
  ['Borçlu, alacaklılardan birine yaptığı ifayla bütün alacaklılara karşı borcundan kurtulur.','Alacaklılardan birinin icraya veya mahkemeye başvurduğu kendisine bildirilmedikçe borçlu dilediği birine ifada bulunabilir.','Kendisine düşen paydan fazlasını elde eden alacaklı, fazlalığı payını alamamış diğer alacaklılara ödemekle yükümlüdür.'],
  ['Borçlu ifayı ancak alacaklıların tamamına birlikte yapabilir.','Alacaklılardan birine yapılan ifa diğer alacaklılara karşı borcu sona erdirmez.','Müteselsil alacaklılık ancak kanunla öngörülen hâllerde doğar.','Alacaklıların edim üzerindeki hakları ifa sırasına göre belirlenir.','Fazla ifa alan alacaklı, fazlalığı borçluya iade eder.'],
  'TBK m. 169 uyarınca müteselsil alacaklılık, borçlunun alacaklılardan her birine borcun tamamını isteme hakkını tanıdığı veya kanunun belirlediği durumlarda doğar; borçlu alacaklılardan birine yaptığı ifayla borcundan kurtulur ve fazlalığı elde eden alacaklı diğerlerine ödemekle yükümlüdür.')

t('zor','capraz-madde','170 ve 173',['170','173'],
  'Bir kira sözleşmesinde, kiracının kullanım hakkının “kiracı çocuğunun yurt dışı eğitimi bitip dönene kadar” devam edeceği kararlaştırılmıştır; dönüşün gerçekleşip gerçekleşmeyeceği ve zamanı bilinmemektedir.\n**Bu hüküm, 6098 sayılı Türk Borçlar Kanunu bakımından aşağıdakilerden hangisidir?**',
  ['Bozucu koşul'],
  ['Geciktirici koşul','Belirli süre','Ceza koşulu','Önsözleşme','Dönme hakkı'],
  'TBK m. 173 uyarınca sona ermesi önceden gerçekleşip gerçekleşmeyeceği bilinmeyen bir olguya bırakılan sözleşme bozucu koşula bağlanmıştır; hüküm ifade etmesi olguya bırakılsaydı m. 170 uyarınca geciktirici koşul olurdu.')

t('orta','madde','170/2',[('170',(1,))],
  f'{K}, geciktirici koşula bağlı sözleşme, aksi kararlaştırılmamışsa ne zaman hüküm ifade eder?',
  ['Ancak koşulun gerçekleştiği andan başlayarak'],
  ['Sözleşmenin kurulduğu andan başlayarak geriye etkili olarak','Koşulun gerçekleşmesinden bir gün önce','Koşulun gerçekleşme ihtimalinin ortaya çıktığı andan','Koşulun gerçekleştiği tarihi izleyen yılın başından','Hâkimin karar verdiği tarihten'],
  'TBK m. 170/2 uyarınca aksi kararlaştırılmamışsa geciktirici koşula bağlı sözleşme ancak koşulun gerçekleştiği andan başlayarak hüküm ifade eder.')

t('orta','madde','173/3',[('173',(2,))],
  f'{K}, bozucu koşulun gerçekleşmesi hâlinde sözleşmenin sona ermesi, aksi kararlaştırılmadıkça veya işin niteliğinden anlaşılmadıkça nasıl bir etki doğurur?',
  ['Geçmişe etkili olmaz.'],
  ['Geçmişe etkili olur.','Sözleşme tarihine kadar geriye gider.','Yalnız ifa edilmemiş edimlere etkili olur.','Hâkim kararıyla geçmişe etkili hâle gelir.','Koşulun gerçekleştiği yılın başından itibaren etkili olur.'],
  'TBK m. 173/3 uyarınca aksi kararlaştırılmadıkça veya işin niteliğinden anlaşılmadıkça sona erme geçmişe etkili olmaz.')

t('orta','madde','175',['175'],
  f'{K}, taraflardan biri koşulun gerçekleşmesine dürüstlük kurallarına aykırı olarak engel olursa koşul - - - - ; koşulun gerçekleşmesini dürüstlük kurallarına aykırı biçimde sağlarsa koşul - - - - sayılır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['gerçekleşmiş - gerçekleşmemiş'],
  ['gerçekleşmemiş - gerçekleşmiş','gerçekleşmiş - gerçekleşmiş','gerçekleşmemiş - gerçekleşmemiş','hükümsüz - gerçekleşmiş','gerçekleşmiş - hükümsüz','askıda - gerçekleşmemiş'],
  'TBK m. 175 uyarınca koşulun gerçekleşmesine dürüstlük kurallarına aykırı olarak engel olunursa koşul gerçekleşmiş, dürüstlük kurallarına aykırı biçimde sağlanırsa gerçekleşmemiş sayılır.')

t('orta','vaka-yorum','176',['176'],
  'Bir hukuki işlem, hukuka aykırı bir yapma fiilini sağlamak amacıyla konulan bir koşula bağlanmıştır.\n**Bu işlemin durumu aşağıdakilerden hangisidir?**',
  ['Kesin olarak hükümsüzdür.'],
  ['Koşul geçersiz, işlem geçerlidir.','Hâkim onayıyla geçerli olur.','İptal edilebilir.','Koşulsuz olarak hüküm doğurur.','Üç ay içinde iptal edilebilir.'],
  'TBK m. 176 uyarınca hukuka veya ahlaka aykırı bir yapma veya yapmama fiilini sağlamak amacıyla konulmuş koşula bağlı hukuki işlem kesin olarak hükümsüzdür.')

t('zor','vaka-yorum','180',['180'],
  'Sözleşmede ceza koşulu kararlaştırılmıştır. Alacaklı hiçbir zarara uğramamıştır; borçlu da borcunu ifa etmemiştir.\n**Bu durumda ceza koşulu bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Cezanın ifası gerekir.'],
  ['Ceza ödenmez.','Cezanın yarısı ödenir.','Hâkim cezayı kaldırmak zorundadır.','Ceza gerçek zarar kadar ödenir.','Ceza ancak alacaklı zarar ispat ederse ödenir.'],
  'TBK m. 180/1 uyarınca alacaklı hiçbir zarara uğramamış olsa bile kararlaştırılan cezanın ifası gerekir; zarar cezayı aşıyorsa borçlunun kusuru ispat edilmedikçe aşan miktar istenemez.')

# ---- Alacağın devri ve borcun üstlenilmesi
t('zor','vaka-yorum','187',['187'],
  'Bir alacağın kime ait olduğu çekişmelidir; borçlu iki kişi arasındaki uyuşmazlığı bilmektedir.\n**Borçlu borçtan nasıl kurtulabilir?**',
  ['Alacağın konusunu hâkim tarafından belirlenen yere tevdi ederek'],
  ['Alacaklılardan son başvuranı seçerek','Borcu zamanaşımına bırakarak','Edimi iki alacaklıya yarı yarıya ifa ederek','Alacağı icra dairesine havale ederek','Borcu faizsiz erteleyerek'],
  'TBK m. 187/1 uyarınca kime ait olduğu çekişmeli bulunan bir alacağın borçlusu ifadan kaçınabilir ve alacağın konusunu hâkim tarafından belirlenen yere tevdi etmekle borçtan kurtulur.')

t('orta','madde','189',['189'],
  f'{K}, alacağın devrinde aşağıdakilerden hangileri devralana geçer?',
  ['Devredenin kişiliğine özgü olanlar dışındaki öncelik hakları','Bağlı haklar','Asıl alacakla birlikte işlemiş faizler'],
  ['Devredenin kişiliğine özgü öncelik hakları','Devredenin diğer borçlulardan olan başka alacakları','Devredenin ayrı bir sözleşmeden doğan tazminat hakları','Devredenin devralana karşı rücu hakları','Devredenin devir öncesi ödediği faizler'],
  'TBK m. 189 uyarınca alacağın devri ile devredenin kişiliğine özgü olanlar dışındaki öncelik hakları ve bağlı haklar da devralana geçer; asıl alacakla birlikte işlemiş faizler de devredilmiş sayılır.')

t('orta','madde','190',['190'],
  f'{K}, alacağı devreden kişi devralana karşı hangi yükümlülükleri taşır?',
  ['Alacak senedini teslim etmek','İspatla ilgili diğer belgeleri teslim etmek','Alacağın ileri sürülebilmesi için gerekli bilgileri vermek'],
  ['Borçlunun ödeme gücünü garanti etmek','Devir bedelinin iki katı tutarında güvence vermek','Alacak tahsil edilemezse devir bedelini faiziyle iade etmek','Alacağın icra takibini devralan adına yürütmek','Devir tarihinden sonra borçluyla hiç ilişki kurmamak'],
  'TBK m. 190 uyarınca devreden, devralana alacak senedi ile elinde bulunan ispatla ilgili diğer belgeleri teslim etmek ve alacağını ileri sürebilmesi için gerekli bilgileri vermekle yükümlüdür.')

t('zor','madde','193',['193'],
  f'{K}, garanti ile yükümlü devredenden devralan aşağıdaki istemlerden hangilerinde bulunabilir?',
  ['İfa ettiği karşı edimin faizi ile birlikte geri verilmesini','Devrin sebep olduğu giderleri','Devreden kusursuzluğunu ispat etmedikçe uğradığı diğer zararları'],
  ['Devralan kusursuzluğunu ispat etmedikçe uğradığı diğer zararları','Alacağın iki katı tutarında cezai şartı','Borçludan alamadığı faizin üç katını','Devredenin devir sırasında elde ettiği kârı','Devreden kusurlu olmasa bile ek tazminatı'],
  'TBK m. 193 uyarınca devralan, ifa ettiği karşı edimin faizi ile birlikte geri verilmesini, devrin sebep olduğu giderleri, sonuçsuz girişimlerin giderlerini ve devreden kusursuzluğunu ispat etmedikçe uğradığı diğer zararları isteyebilir.')

t('orta','madde','199',['199'],
  f'{K}, borcun üstlenilmesinde savunmalar bakımından aşağıdakilerden hangileri doğrudur?',
  ['Üstlenilen borca ilişkin savunmaları ileri sürme hakkı yeni borçluya geçer.','Dış üstlenmede yeni borçlu önceki borçlunun kişisel savunmalarını ileri süremez.','Yeni borçlu iç üstlenme sözleşmesinden kaynaklanan savunmaları alacaklıya karşı ileri süremez.'],
  ['Savunma hakları önceki borçluda kalır.','Yeni borçlu önceki borçlunun bütün savunmalarını ileri sürebilir.','Yeni borçlu iç üstlenme savunmalarını alacaklıya karşı ileri sürebilir.','Savunma hakları alacaklıya geçer.','Savunma hakları hâkim kararıyla belirlenir.'],
  'TBK m. 199 uyarınca üstlenilen borca ilişkin savunmaları ileri sürme hakkı yeni borçluya geçer; dış üstlenmede önceki borçlunun kişisel savunmaları ve iç üstlenme sözleşmesinden doğan savunmalar alacaklıya karşı ileri sürülemez.')

t('zor','vaka-yorum','200',[('200',(0,))],
  'Alacaklı ile yeni borçlu arasındaki dış üstlenme sözleşmesi hükümsüz hâle gelmiştir.\n**Eski borcun durumu aşağıdakilerden hangisidir?**',
  ['İyiniyetli üçüncü kişilerin hakları saklı kalmak üzere bütün bağlı borçlarıyla varlığını sürdürür.'],
  ['Eski borç sona erer.','Yeni borç eski borcun yerine geçer.','Eski borç bağlı borçlarından ayrılarak sürer.','Borç eski ve yeni borçlu arasında paylaştırılır.','Alacaklı borçtan feragat etmiş sayılır.'],
  'TBK m. 200/1 uyarınca dış üstlenme sözleşmesi hükümsüz hâle gelirse iyiniyetli üçüncü kişilerin hakları saklı kalmak üzere eski borç bütün bağlı borçlarıyla birlikte varlığını sürdürür.')

t('orta','vaka-yorum','203',['203'],
  'İki işletme, aktif ve pasiflerin karşılıklı olarak devralınması yoluyla birleştirilmiştir.\n**Her iki işletmenin alacaklıları bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Bütün alacaklarını yeni işletmeden alabilirler.'],
  ['Alacaklarını eski işletmelerden alabilirler.','Alacakları hâkim kararıyla azaltılır.','Alacakları üç yıl sonra muaccel olur.','Alacaklarının yarısını yeni işletmeden alabilirler.','Alacakları kendiliğinden sona erer.'],
  'TBK m. 203 uyarınca bir işletme başka bir işletme ile aktif ve pasiflerin karşılıklı devralınması ya da birinin diğerine katılması yoluyla birleştirilirse her iki işletmenin alacaklıları bütün alacaklarını yeni işletmeden alabilirler.')

# ---- Satış sözleşmesi
t('orta','madde','207',[('207',(1,))],
  f'{K}, sözleşmeyle aksi kararlaştırılmamış veya aksine âdet bulunmuyorsa satıcı ve alıcı borçlarını nasıl ifa etmekle yükümlüdürler?',
  ['Aynı anda'],
  ['Önce alıcı, sonra satıcı','Önce satıcı, sonra alıcı','Satıcı bedelin yarısını aldıktan sonra','Taraflar yedi gün arayla','Alıcı bedeli tesliminden otuz gün sonra'],
  'TBK m. 207/2 uyarınca sözleşme ile aksi kararlaştırılmadıkça veya aksine bir âdet bulunmadıkça satıcı ve alıcı borçlarını aynı anda ifa etmekle yükümlüdürler.')

t('orta','madde','211',[('211',(0,))],
  f'{K}, aksine sözleşme veya âdet yoksa aşağıdaki giderlerden hangileri alıcıya aittir?',
  ['Satılanı devralmak üzere yapılan giderler','Satılanın ifa yerinden başka yere taşınması gerektiğinde taşıma giderleri'],
  ['Ölçme ve tartma gibi devir giderleri','Satıcının sözleşme öncesi yaptığı reklam giderleri','Satıcının sözleşmenin kurulması için yaptığı seyahat giderleri','Gidersiz devir kararlaştırılmışsa taşıma giderleri','Satıcının mal bulundurduğu işyerinin kira giderleri'],
  'TBK m. 211/1 uyarınca aksine sözleşme veya âdet yoksa ölçme ve tartma gibi devir giderleri satıcıya, satılanı devralmak üzere yapılan giderler ve ifa yerinden başka yere taşıma giderleri alıcıya aittir.')

t('zor','vaka-yorum','213',[('213',(2,))],
  'Borsada kayıtlı bir mal satılmış, satıcı malı devretmemiştir. Alıcı, başka bir mal satın almak zorunda kalmaksızın zararının giderilmesini istemektedir.\n**Zarar nasıl hesaplanır?**',
  ['Satış bedeli ile belirlenmiş ifa günündeki piyasa fiyatı arasındaki farka göre'],
  ['Satış bedeli ile dava tarihindeki piyasa fiyatı arasındaki farka göre','Satış bedelinin iki katına göre','Sözleşme tarihindeki piyasa fiyatı ile satış bedeli arasındaki farka göre','Satış bedeli ile alıcının belirleyeceği fiyat arasındaki farka göre','Satış bedeli ile ihtar tarihindeki piyasa fiyatı arasındaki farka göre'],
  'TBK m. 213/3 uyarınca satılan borsada kayıtlı veya piyasa fiyatı bulunan mallardan ise alıcı, başka bir mal satın alma zorunluluğu olmaksızın satış bedeli ile belirlenmiş ifa günündeki piyasa fiyatı arasındaki farka göre hesaplanacak zararın giderilmesini isteyebilir.')

t('zor','capraz-madde','214 ve 221',['214','221'],
  f'{K}, satıcının sorumluluğunu kaldıran veya sınırlayan anlaşma hangi durumlarda kesin olarak hükümsüzdür?',
  ['Satıcı satılanı ayıplı olarak devretmekte ağır kusurlu ise','Satıcı üçüncü kişinin hakkını gizlemişse'],
  ['Alıcı satılanı yeterince gözden geçirmişse','Alıcı ayıbı biliyorsa','Satıcı hafif kusurlu ise','Alıcı tacir ise','Satış borsada yapılmışsa'],
  'TBK m. 221 uyarınca ağır kusurlu satıcının ayıptan sorumluluğu kaldıran veya sınırlayan anlaşması, m. 214/3 uyarınca da üçüncü kişinin hakkını gizleyen satıcının zapttan sorumluluğu kaldıran veya sınırlayan anlaşması kesin olarak hükümsüzdür.')

t('orta','vaka-yorum','215',[('215',(0,))],
  'Satılanın elinden alınması tehlikesiyle karşılaşan alıcı, kendisine karşı açılan davayı satıcıya bildirmiştir.\n**Satıcının yükümlülüğü aşağıdakilerden hangisidir?**',
  ['Alıcının yanında davaya katılmak veya onun yerine davayı takip etmek'],
  ['Davayı alıcı adına tamamen kabul etmek','Davayı üçüncü kişiyle sulhla bitirmek','Dava sonuna kadar teminat göstermek','Üçüncü kişi lehine davadan feragat etmek','Davayı hâkimin atayacağı vekile devretmek'],
  'TBK m. 215/1 uyarınca alıcı davayı satıcıya bildirdiğinde satıcı, durumun gereğine göre ya alıcının yanında davaya katılmak ya da alıcı yerine geçerek üçüncü kişiye karşı davayı takip etmek ve savunmak zorundadır.')

t('zor','vaka-yorum','218',[('218',(0,1))],
  'Satılanın bir kısmı alıcının elinden alınmıştır; alıcı, durumu bilseydi satılanı satın almayacaktır.\n**Alıcı bu durumda hâkimden ne isteyebilir?**',
  ['Sözleşmenin sona ermesine karar verilmesini'],
  ['Satılanın bedelsiz bırakılmasını','Satış bedelinin iki katının iadesini','Sözleşmenin kendiliğinden feshedilmiş sayılmasını','Kalan kısmın bedelsiz kendisine bırakılmasını','Satıcının cezalandırılmasını'],
  'TBK m. 218/2 uyarınca alıcının, satılandaki bu durumu bilseydi onu satın almayacağı anlaşılıyorsa alıcı hâkimden sözleşmenin sona ermesine karar vermesini isteyebilir.')

t('orta','vaka-yorum','219',['219'],
  'Satılan malda satıcının bilmediği bir ayıp bulunmaktadır.\n**Satıcının sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Ayıpların varlığını bilmese bile sorumludur.'],
  ['Bilmediği ayıplardan sorumlu değildir.','Bilmediği ayıplardan yarı oranında sorumludur.','Sorumluluğu hâkimin takdirine bağlıdır.','Bilmediği ayıptan ancak alıcı ihtar ederse sorumlu olur.','Bilmediği ayıptan ağır kusuru varsa sorumlu olur.'],
  'TBK m. 219/2 uyarınca satıcı, ayıpların varlığını bilmese bile onlardan sorumludur.')

t('zor','vaka-yorum','222',['222'],
  'Alıcı, satılanı yeterince gözden geçirseydi görebileceği bir ayıbı görmemiştir.\n**Satıcı bu ayıptan hangi durumda sorumlu olur?**',
  ['Böyle bir ayıbın bulunmadığını ayrıca üstlenmişse'],
  ['Ayıp ihbar edilmişse','Ayıbın değeri sözleşme bedelinin yarısını aşmışsa','Satıcı ağır kusurlu değilse','Alıcı bedeli ödemişse','Her durumda'],
  'TBK m. 222/2 uyarınca satıcı, alıcının satılanı yeterince gözden geçirmekle görebileceği ayıplardan da ancak böyle bir ayıbın bulunmadığını ayrıca üstlenmişse sorumlu olur.')

t('orta','madde','224',['224'],
  f'{K}, hayvan satışında satıcının sorumlu olacağı süre yazılı olarak belirlenmemiş ve ayıp hayvanın gebeliğine ilişkin değilse ayıbın satıcıya bildirilmesi için devrin yapıldığı günden başlayarak kaç gün içinde bildirim yapılması ve bilirkişi incelemesinin istenmesi gerekir?',
  ['Dokuz gün'],
  ['Üç gün','Yedi gün','On beş gün','Otuz gün','Altı ay','Sekiz gün'],
  'TBK m. 224 uyarınca hayvan satışında ayıbın devrin yapıldığı veya alıcının devralmada temerrüdünün gerçekleştiği günden başlayarak dokuz gün içinde satıcıya bildirilmesi ve hayvanın bilirkişilerce gözden geçirilmesinin aynı süre içinde istenmesi gerekir.')

t('zor','vaka-yorum','226',['226'],
  '6098 sayılı Türk Borçlar Kanunu’na göre, başka yerden gönderilen satılanın ayıplı olduğunu ileri süren alıcı, satılanın durumunu usulüne göre tespit ettirmemiştir.\n**Bu durumda ispat yükü bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Ayıbın teslimde var olduğunu ispat yükü alıcıya düşer.'],
  ['Ayıbın bulunmadığını ispat yükü satıcıya düşer.','İspat yükü taraflara eşit paylaştırılır.','İspat yükü doğrudan hâkime düşer.','Alıcının dönme hakkı kendiliğinden sona erer.','Satıcı ayıptan sorumlu tutulamaz.'],
  'TBK m. 226/2 uyarınca alıcı satılanın durumunu gecikmeksizin usulüne göre tespit ettirmezse, ileri sürdüğü ayıbın satılanın kendisine ulaştığı zamanda var olduğunu ispat yükü alıcıya düşer.')

t('orta','madde','229',[('229',(0,1,2,3,4))],
  f'{K}, satış sözleşmesinden dönen alıcı satıcıdan aşağıdakilerden hangilerini isteyebilir?',
  ['Ödediği satış bedelinin faiziyle birlikte geri verilmesini','Yargılama giderleri ile satılan için yaptığı giderlerin ödenmesini','Ayıplı maldan doğan doğrudan zararının giderilmesini'],
  ['Satış bedelinin iki katı tutarında tazminatı','Satılanın değerindeki artışın ödenmesini','Satıcının elde ettiği kârın paylaşılmasını','Manevi tazminatı','Cezai şart ödenmesini'],
  'TBK m. 229 uyarınca dönen alıcı, ödediği satış bedelinin faiziyle birlikte geri verilmesini, yargılama giderleri ile satılan için yaptığı giderlerin ödenmesini ve ayıplı maldan doğan doğrudan zararının giderilmesini isteyebilir.')

t('zor','capraz-madde','230',['230'],
  f'{K}, satılanın aslı ile eklentileri bakımından dönme hakkına ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Aslı için dönme, ayrı bedel gösterilerek satılmış olsalar bile eklentileri de kapsar.','Eklentiler için dönme, satılanın aslını kapsamaz.'],
  ['Eklentiler için dönme, satılanın aslını da kapsar.','Aslı için dönme, ayrı bedel gösterilen eklentileri kapsamaz.','Dönme, eklentiler için ayrıca bildirimi gerektirir.','Eklentiler için dönme ancak hâkim kararıyla kullanılır.','Aslı için dönme, eklentilerin yarısını kapsar.'],
  'TBK m. 230/2 uyarınca satılanın aslı için satıştan dönülmesi, ayrı satış bedeli gösterilerek satılmış olsalar bile eklentileri de kapsar; fakat eklentiler için dönme satılanın aslını kapsamaz.')

t('orta','madde','232',['232'],
  f'{K}, aksine yerel âdet veya anlaşma yoksa satılanın devralınması ne zaman gereklidir?',
  ['Hemen'],
  ['Bedel ödendikten yedi gün sonra','Satıcının bildirimini izleyen otuz gün içinde','Sözleşmeyi izleyen ayın başında','Hâkimin belirleyeceği tarihte','Alıcının belirleyeceği tarihte'],
  'TBK m. 232/2 uyarınca aksine yerel âdet veya anlaşma yoksa satılanın hemen devralınması gereklidir.')

t('zor','vaka-yorum','235',['235'],
  'Satılanın zilyetliği satış bedeli ödenmeden alıcıya devredilmiştir; alıcı bedeli ödemede temerrüde düşmüştür.\n**Satıcının dönme hakkını kullanarak satılanı geri alabilmesi için aşağıdakilerden hangisi gerekir?**',
  ['Dönme hakkının sözleşmede açıkça saklı tutulmuş olması'],
  ['Alıcıya otuz gün ek süre verilmiş olması','Hâkimden dönme izni alınması','Bedelin yarısının ödenmiş olması','Dönme niyetinin ilanla duyurulması','Alıcının yazılı rızası'],
  'TBK m. 235/3 uyarınca satılanın zilyetliği satış bedeli ödenmeden alıcıya devredilmişse alıcının temerrüdü sebebiyle satıcının dönme hakkını kullanarak satılanı geri alması, bu hakkın sözleşmede açıkça saklı tutulmasına bağlıdır.')

t('zor','vaka-yorum','236',[('236',(2,))],
  'Borsada kayıtlı bir malın alıcısı, satış bedelini ödemede temerrüde düşmüştür. Satıcı, malı yeniden satmaksızın zararının giderilmesini istemektedir.\n**Zarar nasıl hesaplanır?**',
  ['Satış bedeli ile malın belirlenmiş ödeme günündeki fiyatı arasındaki farka göre'],
  ['Satış bedeli ile dava tarihindeki fiyatı arasındaki farka göre','Satış bedelinin iki katına göre','Sözleşme tarihindeki fiyat ile ödeme günü arasındaki farka göre','Satış bedeli ile satıcının belirleyeceği fiyat arasındaki farka göre','Malın alış maliyeti ile satış bedeli arasındaki farka göre'],
  'TBK m. 236/3 uyarınca satılan borsada kayıtlı veya piyasa fiyatı bulunan mallardan ise satıcı, satış gerekmeksizin satış bedeli ile malın belirlenmiş ödeme günündeki fiyatı arasındaki farka göre hesaplanacak zararın giderilmesini isteyebilir.')

t('orta','madde','239',['239'],
  f'{K}, sözleşmeden doğan önalım, alım ve geri alım hakları aksine anlaşma olmadıkça hangi niteliktedir?',
  ['Devredilemez, ancak miras yoluyla geçer.'],
  ['Devredilebilir, miras yoluyla geçmez.','Devredilebilir ve miras yoluyla da geçer.','Devredilemez ve mirasa da geçmez.','Devir ancak noter onayıyla geçerlidir.','Devir için şekil aranmaz.'],
  'TBK m. 239 uyarınca aksine anlaşma olmadıkça sözleşmeden doğan önalım, alım ve geri alım hakları devredilemez, ancak miras yoluyla geçer; devredilebileceği kararlaştırılmışsa devir hakkın kurulması için öngörülen şekilde yapılmalıdır.')

t('orta','madde','240',['240'],
  f'{K}, önalım hakkı aşağıdaki hâllerden hangilerinde kullanılamaz?',
  ['Taşınmazın mirasın paylaşımında mirasçılardan birine özgülenmesi','Taşınmazın cebrî artırma yoluyla satışı','Taşınmazın kamu hizmetlerinin yerine getirilmesi amacıyla edinilmesi'],
  ['Taşınmazın satılması','Ekonomik bakımdan satışa eşdeğer işlem yapılması','Taşınmazın noter huzurunda satılması','Taşınmazın ipotekli olarak satılması','Taşınmazın tapuda resmî şekilde satılması'],
  'TBK m. 240 uyarınca önalım hakkı taşınmazın satışı ya da satışa eşdeğer işlemlerde kullanılabilir; mirasın paylaşımında özgülenme, cebrî artırma yoluyla satış ve kamu hizmetleri amacıyla edinme hâllerinde kullanılamaz.')

t('orta','madde','241',[('241',(0,))],
  f'{K}, satıcı veya alıcı, satış sözleşmesinin yapıldığını ve içeriğini önalım hakkı sahibine hangi yolla bildirmek zorundadır?',
  ['Noter aracılığıyla'],
  ['Tapu müdürlüğü aracılığıyla','Mahkeme aracılığıyla','İcra müdürlüğü aracılığıyla','Muhtar aracılığıyla','Adi mektupla'],
  'TBK m. 241/1 uyarınca satıcı veya alıcı, satış sözleşmesinin yapıldığını ve içeriğini önalım hakkı sahibine noter aracılığıyla bildirmek zorundadır.')

t('zor','madde','244/3',[('244',(2,))],
  f'{K}, bir yapının ayıplı olmasından doğan davalar, mülkiyetin geçmesinden başlayarak - - - - ve satıcının ağır kusuru varsa - - - - geçmesiyle zamanaşımına uğrar.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['beş yılın - yirmi yılın'],
  ['iki yılın - yirmi yılın','beş yılın - on yılın','on yılın - yirmi yılın','üç yılın - on yılın','bir yılın - beş yılın','beş yılın - otuz yılın'],
  'TBK m. 244/3 uyarınca bir yapının ayıplı olmasından doğan davalar, mülkiyetin geçmesinden başlayarak beş yılın ve satıcının ağır kusuru varsa yirmi yılın geçmesiyle zamanaşımına uğrar.')

t('zor','vaka-yorum','252',['252'],
  'Satılan, denenmeksizin veya gözden geçirilmeksizin alıcıya verilmiştir.\n**Beğenme koşulunun gerçekleşmiş sayılması için aşağıdakilerden hangileri yeterlidir?**',
  ['Alıcının herhangi bir çekince belirtmeksizin satış bedelinin bir kısmını ödemesi','Alıcının satılanı deneme amacını aşacak biçimde kullanması','Alıcının satıcının ihtarı üzerine beğenmediğini hemen bildirmemesi ve geri vermemesi'],
  ['Alıcının satılanı beğenmediğini hemen bildirmesi','Alıcının satılanı satıcıya geri göndermesi','Alıcının çekince belirterek bedelin bir kısmını ödemesi','Alıcının satılanın niteliği hakkında bilgi istemesi','Alıcının satılanı kısa bir süre deneme amacıyla kullanması'],
  'TBK m. 252 uyarınca alıcı, satıcının ihtarı üzerine beğenmediğini hemen bildirmez veya geri vermezse; herhangi bir çekince belirtmeksizin bedelin tamamını veya bir kısmını öderse yahut satılanı deneme amacını aşacak biçimde kullanırsa beğenme koşulu gerçekleşmiş olur.')

# ---- Taksitle satış
t('zor','madde','253',[('253',(2,3,4,5,6,7,8,9,10,11,12,13))],
  f'{K}, malın satıcının ticari faaliyeti kapsamında taksitle satılması hâlinde sözleşmede aşağıdaki hususlardan hangileri belirtilir?',
  ['Satılanın peşin satış bedeli','Taksitle ödeme sebebiyle belirtilecek ilave bedel','Alıcının yedi gün içinde irade açıklamasını geri alma hakkı'],
  ['Satıcının ticaret sicil gazetesi sayısı','Satılanın piyasa değerinin bilirkişi tespiti','Alıcının gelir durumunu gösteren belge','Satıcının vergi borcu bulunmadığına dair belge','Satılanın sigorta poliçe numarası'],
  'TBK m. 253/3 uyarınca satıcının ticari faaliyeti kapsamında taksitle satışta sözleşmede, diğer hususların yanında satılanın peşin satış bedeli, taksitle ödeme sebebiyle ilave bedel ve alıcının yedi gün içinde irade açıklamasını geri alma hakkı belirtilir.')

t('zor','madde','253/3',[('253',(9,12))],
  f'{K}, ticari faaliyet kapsamındaki taksitle satışta temerrüt veya vadenin ertelenmesi durumunda ödenecek faiz, yasal faiz oranının yüzde - - - - fazlasını geçemez; sözleşmede taksit sayısı - - - - az olamaz.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['otuz - ikiden'],
  ['yirmi - ikiden','otuz - üçten','elli - ikiden','otuz - dörtten','on beş - üçten','yirmi beş - beşten'],
  'TBK m. 253/3 uyarınca sözleşmede ikiden az olmamak üzere taksit sayısı ve temerrüt veya vadenin ertelenmesi durumunda yasal faiz oranının yüzde otuz fazlasını geçmemek üzere ödenecek faiz belirtilir.')

t('orta','madde','255',[('255',(0,))],
  f'{K}, taksitle satış sözleşmesi alıcı bakımından, taraflarca imzalanmış sözleşmenin bir nüshasının eline geçmesinden - - - - sonra hüküm ve sonuçlarını doğurur.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['yedi gün'],
  ['üç gün','on gün','on beş gün','otuz gün','iki gün','bir ay'],
  'TBK m. 255/1 uyarınca taksitle satış sözleşmesi, alıcı bakımından taraflarca imzalanmış sözleşmenin bir nüshasının eline geçmesinden yedi gün sonra hüküm ve sonuçlarını doğurur; alıcı bu süre içinde irade açıklamasını geri aldığını yazılı bildirebilir.')

t('zor','vaka-yorum','255/1',[('255',(0,))],
  'Taksitle satışta alıcı, irade açıklamasını geri aldığını satıcıya bildiren mektubu geri alma süresinin son gününde postaya vermiştir.\n**Bu bildirim bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Postaya verilmiş olması sonuç doğurması için yeterlidir.'],
  ['Satıcıya ulaşması gerekir.','Noter aracılığıyla yapılması gerekir.','Süre geçmiş sayılır.','Hâkim onayı gerekir.','İki tanık huzurunda yapılması gerekir.'],
  'TBK m. 255/1 uyarınca geri alma bildiriminin sürenin son gününde postaya verilmiş olması, sonuç doğurması için yeterlidir; bu haktan önceden feragat edilemez.')

t('zor','madde','256',[('256',(0,))],
  f'{K}, taksitle satışta alıcı, peşin satış bedelinin en az - - - - en geç teslim anında peşin olarak, geri kalan kısmını da sözleşmenin kurulmasını izleyen - - - - içinde ödemekle yükümlüdür.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['onda birini - üç yıl'],
  ['beşte birini - üç yıl','onda birini - beş yıl','dörtte birini - iki yıl','onda birini - iki yıl','yarısını - üç yıl','beşte birini - beş yıl'],
  'TBK m. 256/1 uyarınca alıcı, peşin satış bedelinin en az onda birini en geç teslim anında peşin olarak, geri kalan kısmını da sözleşmenin kurulmasını izleyen üç yıl içinde ödemekle yükümlüdür.')

t('orta','madde','256/2',[('256',(1,))],
  f'{K}, taksitle satışta satılanın türüne göre peşinat miktarını ve yasal ödeme sürelerini yarıya kadar indirme veya iki katına kadar çıkarma yetkisi kime aittir?',
  ['Cumhurbaşkanına'],
  ['Adalet Bakanına','Ticaret Bakanına','Hazine ve Maliye Bakanına','Merkez Bankası Başkanına','Rekabet Kurulu Başkanına'],
  'TBK m. 256/2 uyarınca Cumhurbaşkanı, satılanın türüne göre peşinat miktarı ile yasal ödeme sürelerini yarıya kadar indirebileceği gibi iki katına kadar çıkartabilir.')

t('orta','vaka-yorum','257/2',[('257',(1,))],
  'Taksitle satıcı, satış bedeli alacağını bir bankaya devretmiştir.\n**Alıcının satış bedeli alacağına ilişkin def’ileri bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Sınırlanamaz ve ortadan kaldırılamaz.'],
  ['Devirle birlikte sona erer.','Bankaya karşı ileri sürülemez.','Ancak noter onayıyla korunur.','Yarı oranında sınırlanabilir.','Satıcının rızasına bağlıdır.'],
  'TBK m. 257/2 uyarınca alacağın devredilmesi durumunda alıcının satış bedeli alacağına ilişkin def’ileri sınırlanamaz ve ortadan kaldırılamaz.')

t('orta','vaka-yorum','258',['258'],
  'Taksitle satışta alıcının taksit borcu kambiyo senedine bağlanmamıştır; alıcı kalan satış bedelini bir defada ödemek istemektedir.\n**Bu durumda aşağıdakilerden hangileri doğrudur?**',
  ['Alıcı kalan bedeli her zaman bir defada ödeyerek borcundan kurtulabilir.','İlave bedelin ödenmemiş taksitlere isabet eden kısmı, en az yarısı oranında indirilir.'],
  ['Alıcı bunun için satıcının onayını almak zorundadır.','Ek bedel olduğu gibi tahsil edilir.','Bir defada ödeme için hâkim kararı gerekir.','Alıcı kalan bedelin iki katını ödemek zorundadır.','Alıcı ancak vade sonunda ödeme yapabilir.'],
  'TBK m. 258 uyarınca taksit borcu kambiyo senedine bağlanmış olmadıkça alıcı kalan satış bedelini her zaman bir defada ödeyerek borcundan kurtulabilir; ilave bedelin ödenmemiş taksitlere isabet eden kısmı yarısından az olmamak üzere indirilir.')

t('zor','madde','259/2',[('259',(1,))],
  f'{K}, taksitle satışta alıcı taksitleri ödemede temerrüde düşerse satıcının geri kalan satış bedelinin tamamını isteyebilmesi veya sözleşmeden dönebilmesi, alıcının hangi temerrüdüne bağlıdır?',
  ['Satış bedelinin en az onda birini oluşturan ve birbirini izleyen en az iki taksidi ödememesi','Satış bedelinin en az dörtte birini oluşturan bir taksidi ödememesi','En son taksidi ödememesi'],
  ['Satış bedelinin yarısını oluşturan taksidi ödememesi','Birbirini izleyen en az beş taksidi ödememesi','İlk taksidi ödememesi','Satış bedelinin yirmide birini oluşturan iki taksidi ödememesi','Herhangi bir taksidi bir gün geciktirmesi'],
  'TBK m. 259/2 uyarınca satıcının bu hakları, alıcının kararlaştırılan satış bedelinin en az onda birini oluşturan ve birbirini izleyen en az iki taksidi veya en az dörtte birini oluşturan bir taksidi ya da en son taksidi ödemede temerrüde düşmüş olmasına ve hakkın açıkça saklı tutulmasına bağlıdır.')

t('orta','madde','259/3',[('259',(2,))],
  f'{K}, satıcı, taksitle satışta geri kalan satış bedelinin ödenmesini isteme veya sözleşmeden dönme haklarını kullanmadan önce alıcıya en az ne kadar süre tanımak zorundadır?',
  ['Onbeş gün'],
  ['Yedi gün','On gün','Otuz gün','Kırk beş gün','Altmış gün','Üç gün'],
  'TBK m. 259/3 uyarınca satıcı, geri kalan satış bedelinin tamamen ödenmesini isteme veya sözleşmeden dönme haklarını kullanmadan önce alıcıya en az onbeş günlük bir süre tanımak zorundadır.')

t('zor','vaka-yorum','260/2',[('260',(1,))],
  'Taksitle satıcı, alıcının peşinatı ödemede temerrüde düşmesi yüzünden satılanın devrinden önce sözleşmeden dönmüştür. Sözleşmede ceza koşulu da kararlaştırılmıştır.\n**Ceza koşulu en çok peşin satış bedelinin yüzde kaçını aşamaz?**',
  ['Yüzde onunu'],
  ['Yüzde beşini','Yüzde yirmisini','Yüzde yirmi beşini','Yüzde ellisini','Yüzde otuzunu','Yüzde ikisini'],
  'TBK m. 260/2 uyarınca satıcı peşinat temerrüdü yüzünden satılanın devrinden önce dönerse ceza koşulu kararlaştırılmışsa bu koşul peşin satış bedelinin yüzde onunu aşamaz.')

t('orta','madde','261',['261'],
  f'{K}, hâkimin, temerrüde düşen alıcıya ödeme kolaylıkları sağlayabilmesi ve satıcının satılanı geri almasını yasaklayabilmesi için aşağıdaki koşullardan hangileri aranır?',
  ['Alıcının borçlarını ödeyeceği konusunda güvence vermesi','Satıcının yeni düzenleme dolayısıyla herhangi bir zararının söz konusu olmaması'],
  ['Alıcının borcun yarısını peşin ödemesi','Satıcının yazılı rızasının alınması','Alıcının tacir olması','Alıcının kefil göstermesi','Satılanın değerinin yarısının ödenmiş olması'],
  'TBK m. 261 uyarınca hâkim, temerrüde düşen alıcının borçlarını ödeyeceği konusunda güvence vermesi ve satıcının zararının söz konusu olmaması koşuluyla ödeme kolaylıkları sağlayabilir ve satıcının satılanı geri almasını yasaklayabilir.')

t('zor','vaka-yorum','262',['262'],
  'Yerleşim yeri Türkiye’de olan bir alıcı, taksitle satış sözleşmesine yetki ve tahkim şartı konulmasını kabul etmiştir.\n**Alıcı bakımından aşağıdakilerden hangileri doğrudur?**',
  ['Yerleşim yerindeki mahkemenin yetkisinden önceden feragat edemez.','Tahkim sözleşmesi yapamaz.'],
  ['Yetkili mahkemeyi sözleşmeyle serbestçe belirleyebilir.','Tahkim sözleşmesini noter huzurunda yapabilir.','Başka şehir mahkemelerinin yetkisini kabul edebilir.','Tahkim sözleşmesi yapabilir ancak yetki sözleşmesi yapamaz.','Hâkimin onayıyla tahkim şartı koyabilir.'],
  'TBK m. 262 uyarınca yerleşim yeri Türkiye’de olan alıcı, taksitle satış sözleşmesinden doğacak uyuşmazlıklar konusunda yerleşim yerindeki mahkemenin yetkisinden önceden feragat edemeyeceği gibi tahkim sözleşmesi de yapamaz.')

t('zor','capraz-madde','263 ve 259-261',['263'],
  f'{K}, alıcının tacir sıfatıyla hareket ettiği taksitle satışta, taksitle satışa ilişkin hükümlerden hangileri uygulanır?',
  ['Temerrüt hâlinde taksitlerin tamamının istenmesine veya dönmeye ilişkin hükümler','Dönme hâlinde satılanın geri verilmesine ve kullanım bedeline ilişkin hükümler','Hâkimin ödeme kolaylığı sağlamasına ilişkin hükümler'],
  ['Alıcının irade açıklamasını geri alma hakkına ilişkin hükümler','Asgari peşinata ilişkin hükümler','Alıcının takas hakkından önceden feragat edememesine ilişkin hükümler','Alıcının kalan bedeli bir defada ödeyebilmesine ilişkin hükümler','Yerleşim yeri mahkemesinin yetkisinden feragat edilememesine ilişkin hükümler'],
  'TBK m. 263/4 uyarınca alıcının tacir sıfatıyla hareket etmesi veya malın ticari işletme ihtiyacı için satın alınması durumunda taksitle satışa ilişkin hükümlerden yalnız m. 259/2, m. 260/1 ve m. 261 uygulanır.')

# ---- Ön ödemeli taksitle satış
t('orta','vaka-yorum','264',[('264',(0,))],
  'Bir alıcı, taşınır malın satış bedelini önceden kısım kısım ödemeyi, satıcı da bedelin tamamen ödenmesinden sonra malı alıcıya devretmeyi üstlenmiştir.\n**Bu sözleşme aşağıdakilerden hangisidir?**',
  ['Ön ödemeli taksitle satış'],
  ['Taksitle satış','Peşin satış','Beğenme koşuluyla satış','Örnek üzerine satış','Açık artırma yoluyla satış','Mal değişim sözleşmesi'],
  'TBK m. 264/1 uyarınca ön ödemeli taksitle satış, alıcının taşınır bir malın satış bedelini önceden kısım kısım ödemeyi, satıcının da bedelin tamamen ödenmesinden sonra satılanı alıcıya devretmeyi üstlendikleri satıştır.')

t('orta','madde','265',[('265',(0,))],
  f'{K}, ödeme süresi bir yıldan uzun veya belirsiz olan ön ödemeli taksitle satış sözleşmelerinde alıcı ödemeleri nereye yatırmakla yükümlüdür?',
  ['Sözleşmede belirtilen bir bankada kendi adına açılacak gelir getiren tasarruf veya yatırım hesabına'],
  ['Satıcı adına açılacak vadesiz hesaba','Noterde tutulan emanet hesabına','Alıcı ve satıcı adına açılacak ortak hesaba','Satıcının dilediği bankadaki hesaba','Mahkeme veznesine'],
  'TBK m. 265/1 uyarınca ödeme süresi bir yıldan uzun veya belirsiz olan sözleşmelerde alıcı ödemeleri sözleşmede belirtilen bir bankada kendi adına açılacak gelir getiren bir tasarruf veya yatırım hesabına yatırmakla yükümlüdür.')

t('zor','madde','267',['267'],
  f'{K}, ödeme süresi bir yıldan uzun veya belirsiz olan ön ödemeli taksitle satışta, satılanın devredilmesini isteyen alıcı hesabındaki bakiyeden satış bedelinin en çok kaçta kaçlık kısmını satıcı lehine serbest bırakabilir?',
  ['Üçte birini'],
  ['Yarısını','Beşte birini','Dörtte birini','Onda birini','Üçte ikisini','Tamamını'],
  'TBK m. 267 uyarınca satılanın devredilmesini isteyen alıcı, hesabındaki bakiyeden satış bedelinin en çok üçte birlik kısmını satıcı lehine serbest bırakabilir; sözleşmenin kuruluşu sırasında buna ilişkin taahhütte bulunulamaz.')

t('orta','vaka-yorum','268',[('268',(0,))],
  'Ön ödemeli taksitle satış sözleşmesine satıcı, kurulduğu sırada belirlenen toplam satış bedeline ek bedel isteme hakkını saklı tutan bir kayıt koymuştur.\n**Bu kaydın durumu aşağıdakilerden hangisidir?**',
  ['Geçersizdir.'],
  ['Hâkimin onayıyla geçerli olur.','Alıcının ölümüne kadar geçerlidir.','Ek bedelin yarısı için geçerlidir.','Geçerlidir, ancak ek bedel yüzde ellisini aşamaz.','Üç ay içinde iptal edilebilir.'],
  'TBK m. 268/1 uyarınca satıcının sözleşmenin kurulduğu sırada belirlenen toplam satış bedeline ek bir bedel isteme hakkını saklı tutan bütün kayıtlar geçersizdir.')

t('zor','madde','269/2',[('269',(1,))],
  f'{K}, ön ödemeli taksitle satışta alıcının sözleşmeden cayması hâlinde ödemesi öngörülen cayma parası, satıcının toplam alacağının yüzde ikisinden az ve yüzde kaçından fazla olamaz?',
  ['Yüzde beşinden'],
  ['Yüzde üçünden','Yüzde onundan','Yüzde yirmisinden','Yüzde ellisinden','Yüzde yedisinden','Yüzde birinden'],
  'TBK m. 269/2 uyarınca cayma parası, durumun özelliğine ve süreye bakılarak belirlenir; ancak bu miktar satıcının toplam alacağının yüzde ikisinden az ve yüzde beşinden fazla olamaz.')

t('zor','vaka-yorum','269/3',[('269',(2,))],
  'Ödeme süresi bir yıldan uzun olan ön ödemeli taksitle satışta alıcı sözleşmeden cayacaktır.\n**Aşağıdaki hâllerden hangilerinde alıcıdan cayma parası istenemez?**',
  ['Alıcının ölmesi sebebiyle ön ödemeleri yapamayacak duruma düşmesi','Alıcının kazanç elde etmekten sürekli olarak yoksun kalması sebebiyle ön ödemeleri yapamayacak duruma düşmesi','Alıcının olağan koşullarla taksitle satış önerisinin satıcı tarafından kabul edilmemesi'],
  ['Alıcının satılanı beğenmemesi','Alıcının başka bir şehre taşınması','Alıcının daha ucuz mal bulması','Alıcının ön ödemeleri geciktirmesi','Satıcının ödeme sürelerini kısaltması'],
  'TBK m. 269/3 uyarınca alıcının ölmesi veya kazanç elde etmekten sürekli yoksun kalması sebebiyle ön ödemeleri yapamayacak duruma düşmesi ya da olağan koşullarla taksitle satış önerisinin kabul edilmemesi yüzünden cayılırsa cayma parası istenemez.')

t('zor','madde','270',['270'],
  f'{K}, ön ödemeleri ifa borcu - - - - sona erer; ödeme süresi bir yıldan uzun veya belirsiz sözleşmelerde alıcı - - - - geçtiği hâlde satılanın devri isteminde bulunmazsa satıcı kendisini uyararak üç aylık süre tanır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['beş yılın geçmesiyle - sekiz yıl'],
  ['üç yılın geçmesiyle - sekiz yıl','beş yılın geçmesiyle - on yıl','on yılın geçmesiyle - sekiz yıl','iki yılın geçmesiyle - beş yıl','beş yılın geçmesiyle - altı yıl','üç yılın geçmesiyle - on yıl'],
  'TBK m. 270 uyarınca ön ödemeleri ifa borcu beş yılın geçmesiyle sona erer; ödeme süresi bir yıldan uzun veya belirsiz sözleşmelerde alıcı sekiz yıl geçtiği hâlde devir isteminde bulunmazsa satıcı uyararak üç aylık süre tanır.')

t('zor','madde','271/1',[('271',(0,))],
  f'{K}, ön ödemeli taksitle satışta alıcının belirli ön ödemeleri geciktirmesi hâlinde satıcı, alıcıya ayrıca hangi ödeme süresini tanıdıktan sonra sözleşmeden dönme hakkına sahip olur?',
  ['Bir aylık'],
  ['Onbeş günlük','Üç aylık','Yedi günlük','İki aylık','Altı aylık','Kırk beş günlük'],
  'TBK m. 271/1 uyarınca toplam alacağın en az onda birini oluşturan ve birbirini izleyen iki ön ödemenin veya en az dörtte birini oluşturan bir ön ödemenin ya da sonuncunun vadesi gelmişse satıcı, ayrıca tanıyacağı bir aylık ödeme süresinin geçmesinden sonra dönme hakkına sahip olur.')

t('orta','vaka-yorum','272',['272'],
  'Bir tacir, ticari işletmesinin ihtiyacı için ön ödemeli taksitle mal satın almıştır.\n**Bu satışa ilişkin aşağıdakilerden hangisi doğrudur?**',
  ['Ön ödemeli taksitle satışa ilişkin hükümler uygulanmaz.'],
  ['Hükümlerin tamamı uygulanır.','Hükümler kısmen uygulanır.','Alıcı yedi gün içinde geri alma hakkını kullanabilir.','Cayma parası iki katına çıkar.','Hükümler yalnız tacirin talebiyle uygulanır.'],
  'TBK m. 272 uyarınca alıcının tacir sıfatıyla hareket etmesi veya malın bir ticari işletmenin ihtiyacı için ya da meslekî amaçlarla satın alınması durumunda 264 ilâ 271 inci maddeler uygulanmaz.')

t('zor','madde','273',[('273',(0,))],
  f'{K}, taksitle satışa ilişkin hükümlerden hangileri ön ödemeli taksitle satışa da uygulanır?',
  ['Geri alma açıklamasına ilişkin hükümler','Hâkim tarafından sağlanan ödeme kolaylıklarına ilişkin hükümler','Yetkili mahkeme ve tahkime ilişkin hükümler'],
  ['Peşinat miktarına ilişkin hükümler','Alıcının kalan bedeli bir defada ödemesine ilişkin hükümler','Taksitlerin ödenmemesi hâlinde dönmeye ilişkin hükümler','Satıcının kullanım bedeli istemesine ilişkin hükümler','Taksit sayısının asgari sınırına ilişkin hükümler'],
  'TBK m. 273/1 uyarınca taksitle satışa ilişkin hükümlerden yasal temsilcinin rızasına, hüküm ve sonuçlarını doğurmasına, geri alma açıklamasına, alıcının def’ilerine, satıcının alacağının devrine, ödeme kolaylıklarına ve yetkili mahkeme ile tahkime ilişkin olanlar ön ödemeli taksitle satışa da uygulanır.')

# ---- Açık artırma
t('orta','madde','275',['275'],
  f'{K}, herkesin katılabileceği isteğe bağlı açık artırmalarda satış sözleşmesi, satıcı aksi yönde irade açıklamasında bulunmamışsa nasıl kurulmuş olur?',
  ['Artırmayı yönetenin en yüksek bedeli öneren kişiye ihale etmesiyle'],
  ['Artırmaya katılanların oybirliğiyle','Satıcının sonradan onay vermesiyle','İhale bedelinin ödenmesiyle','Artırma tutanağının noterce onaylanmasıyla','Artırmanın bitiminden yedi gün sonra'],
  'TBK m. 275 uyarınca satıcı aksi yönde irade açıklamasında bulunmamışsa isteğe bağlı açık artırmalarda satış sözleşmesi, artırmayı yönetenin en yüksek bedeli öneren kişiye ihale etmesiyle kurulur; cebrî artırmada da artırmayı yöneten memurun ihalesiyle kurulur.')

t('zor','vaka-yorum','276',['276'],
  'Bir açık artırmada, satış koşulları arasında aksine bir hüküm yoktur. Bir katılımcı öneride bulunmuş, daha sonra başka bir katılımcı daha yüksek bir öneri yapmıştır.\n**İlk katılımcının önerisiyle bağlılığı bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Bağlılığı sona erer.'],
  ['Artırmanın bitiminden otuz gün sonrasına kadar devam eder.','Satıcının onayına kadar sürer.','Daha düşük öneri yapılmasıyla sona erer.','İhale edilinceye kadar kesin olarak sürer.','Yazıya geçirilmedikçe başlamaz.'],
  'TBK m. 276 uyarınca aksine bir koşul yoksa öneride bulunanın bağlılığı, kendisinden daha yüksek bir öneri yapılmasıyla sona erer.')

t('zor','capraz-madde','277',['277'],
  f'{K}, taşınmazın açık artırma yoluyla satışında öneride bulunanın bağlılığının artırmadan sonra da devam edeceğini öngören koşulun geçersizliği kuralı aşağıdaki hâllerden hangilerinde uygulanmaz?',
  ['Cebrî artırmalarda','İhalenin bir kamu görevlisince onaylanması gerektiği durumlarda'],
  ['Alıcının tacir olduğu artırmalarda','Satıcının tacir olduğu artırmalarda','Satış bedelinin peşin ödendiği artırmalarda','Taşınmazın birden çok kişiye ait olduğu artırmalarda','Önerinin yazılı yapıldığı artırmalarda'],
  'TBK m. 277/2 uyarınca bağlılığın artırmadan sonra da devam edeceğini öngören koşul geçersizdir; ancak bu kural cebrî artırmalarda ve ihalenin bir kamu görevlisince onaylanması gerektiği durumlarda uygulanmaz.')

t('orta','vaka-yorum','278',['278'],
  'Artırma koşullarında aksi kararlaştırılmamıştır. İhale bedeli peşin olarak ödenmemiştir.\n**Satıcı bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Satıştan hemen dönebilir.'],
  ['İhale bedelinin iki katını isteyebilir.','Otuz gün ek süre vermek zorundadır.','İhale kendiliğinden yenilenir.','Ancak hâkim kararıyla dönebilir.','Bedeli bir yıl sonra faizsiz isteyebilir.'],
  'TBK m. 278 uyarınca artırma koşullarında aksi kararlaştırılmamışsa ihale bedelinin peşin ödenmesi gerekir; peşin veya artırma koşulları uyarınca ödenmezse satıcı satıştan hemen dönebilir.')

t('zor','madde','279',[('279',(0,))],
  f'{K}, artırmada taşınır bir mal alan kişi mülkiyetini - - - - kazanır; artırmadan alınan taşınmazın mülkiyeti ise ancak - - - - alıcıya geçer.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['ihale anında - tapu siciline tescille'],
  ['teslim anında - tapu siciline tescille','ihale anında - ihale tutanağının imzalanmasıyla','bedelin ödendiği anda - tapu siciline tescille','teslim anında - ihale anında','ihale anında - zilyetliğin devriyle','ihale anında - ihalenin ilanıyla'],
  'TBK m. 279/1 uyarınca artırmada taşınır bir mal alan kişi onun mülkiyetini ihale anında kazanır; artırmadan alınan taşınmazın mülkiyeti ancak tapu siciline tescille alıcıya geçer.')

t('zor','capraz-madde','280',['280'],
  f'{K}, açık artırmalarda satılanın zapttan ve ayıplarından sorumluluk bakımından aşağıdakilerden hangileri doğrudur?',
  ['Cebrî artırmalarda zapttan ve ayıptan sorumluluğa ilişkin hükümler uygulanmaz.','İsteğe bağlı açık artırmalarda satıcı, aldatma durumu dışında, artırma koşullarında açıkça belirtip duyurarak sorumluluktan kurtulabilir.'],
  ['Cebrî artırmalarda satıcı ayıptan her zaman sorumludur.','İsteğe bağlı artırmalarda satıcı sorumluluktan kurtulamaz.','İsteğe bağlı artırmada aldatma hâlinde de sorumluluk duyuru ile kaldırılabilir.','Cebrî artırmadan mal alan kişi ayıp sebebiyle bedelden indirim isteyebilir.','İsteğe bağlı artırmada satıcı zapttan sorumludur.'],
  'TBK m. 280 uyarınca cebrî artırmalarda zapttan ve ayıptan sorumluluk hükümleri uygulanmaz; isteğe bağlı açık artırmalarda satıcı sorumludur, ancak aldatma dışında artırma koşullarında açıkça belirtip duyurarak sorumluluktan kurtulabilir.')

t('zor','madde','281',[('281',(0,))],
  f'{K}, hukuka veya ahlaka aykırı yollara başvurularak ihale gerçekleştirilmişse her ilgili, iptal sebebini öğrendiği günden başlayarak - - - - ve her hâlde ihale tarihini izleyen - - - - içinde ihalenin iptalini mahkemeden isteyebilir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['on gün - bir yıl'],
  ['yedi gün - bir yıl','on gün - iki yıl','otuz gün - bir yıl','on gün - beş yıl','yedi gün - on yıl','on beş gün - iki yıl'],
  'TBK m. 281/1 uyarınca her ilgili, iptal sebebini öğrendiği günden başlayarak on gün ve her hâlde ihale tarihini izleyen bir yıl içinde ihalenin iptalini mahkemeden isteyebilir.')

# ---- Mal değişim
t('orta','vaka-yorum','282-283',['282','283'],
  'A, kendi aracının zilyetliğini ve mülkiyetini B’ye devretmeyi; B de karşılığında kendi arazisinin zilyetliğini ve mülkiyetini A’ya devretmeyi üstlenmiştir.\n**Bu sözleşme ve tarafların konumu aşağıdakilerden hangisidir?**',
  ['Mal değişim sözleşmesidir; her taraf vermeyi üstlendiği şey bakımından satıcı, alacağı şey bakımından alıcı durumundadır.'],
  ['Satış sözleşmesidir; A satıcı, B alıcıdır.','Bağışlama sözleşmesidir; A bağışlayan, B bağışlanandır.','Kira sözleşmesidir; A kiraya veren, B kiracıdır.','Ödünç sözleşmesidir; A ödünç veren, B ödünç alandır.','Mal değişim sözleşmesidir; taraflar satış hükümlerine tabi değildir.'],
  'TBK m. 282 uyarınca mal değişim sözleşmesi taraflardan her birinin karşılıklı mal devretmeyi üstlendiği sözleşmedir; m. 283 uyarınca satış hükümleri uygulanır ve her taraf vermeyi üstlendiği şey bakımından satıcı, alacağı şey bakımından alıcı durumundadır.')

# ---- Bağışlama
t('orta','madde','285',['285'],
  f'{K}, aşağıdakilerden hangileri bağışlama sayılmaz?',
  ['Henüz edinilmemiş bir haktan feragat etmek','Bir mirası reddetmek','Ahlaki bir ödevin yerine getirilmesi'],
  ['Taşınırın karşılıksız olarak devrini üstlenmek','Malvarlığından karşılıksız kazandırma yapmayı üstlenmek','Taşınmaz üzerinde karşılıksız ayni hak tanımayı üstlenmek','Sağlararası sonuç doğuracak karşılıksız kazandırma yapmak','Yüklemeli karşılıksız kazandırma yapmayı üstlenmek'],
  'TBK m. 285 uyarınca henüz edinilmemiş bir haktan feragat etmek veya bir mirası reddetmek bağışlama değildir; ahlaki bir ödevin yerine getirilmesi de bağışlama sayılmaz.')

t('orta','madde','286/2',[('286',(1,))],
  f'{K}, bağışlamayı izleyen - - - - içinde başlatılmış bir yargılama sonucunda bağışlayanın savurganlığı yüzünden kısıtlanmasına karar verilirse o bağışlama mahkemece iptal edilebilir.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['bir yıl'],
  ['altı ay','iki yıl','üç yıl','beş yıl','on yıl','otuz gün'],
  'TBK m. 286/2 uyarınca bağışlamayı izleyen bir yıl içinde başlatılmış bir yargılama sonucunda bağışlayanın savurganlığı yüzünden kısıtlanmasına karar verilirse o bağışlama mahkemece iptal edilebilir.')

t('zor','vaka-yorum','287',['287'],
  'Fiil ehliyeti bulunmayan ancak ayırt etme gücüne sahip bir kişi bağışlamayı kabul etmiştir. Yasal temsilcisi bağışlanan şeyin geri verilmesini emretmiştir.\n**Bağışlamanın durumu aşağıdakilerden hangisidir?**',
  ['Bağışlama ortadan kalkar.'],
  ['Bağışlama iptale tabi olur.','Bağışlama yarı oranında geçerli olur.','Bağışlama hâkim onayıyla yeniden kurulur.','Bağışlama bağışlayanın talebine bağlı kalır.','Bağışlama kısıtlının mirasçılarına geçer.'],
  'TBK m. 287 uyarınca fiil ehliyeti bulunmayan kişi ayırt etme gücüne sahipse bağışlamayı kabul edebilir; ancak yasal temsilcisi kabulü yasaklar veya bağışlanan şeyin geri verilmesini emrederse bağışlama ortadan kalkar.')

t('zor','madde','288/1-2',[('288',(0,1))],
  f'{K}, bağışlama sözü vermenin geçerliliği - - - - şekilde yapılmasına, taşınmaz bağışlama sözü vermenin geçerliliği ise ancak - - - - şekilde yapılmış olmasına bağlıdır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['yazılı - resmî'],
  ['sözlü - yazılı','yazılı - yazılı','resmî - resmî','resmî - yazılı','sözlü - resmî','elden - resmî'],
  'TBK m. 288 uyarınca bağışlama sözü vermenin geçerliliği yazılı şekle, taşınmaz veya taşınmaz üzerindeki ayni hakkın bağışlanması sözü vermenin geçerliliği ise ancak resmî şekle bağlıdır.')

t('zor','vaka-yorum','288/3',[('288',(2,))],
  'Bir taşınırın bağışlanması sözü şekle uyulmaksızın verilmiş; bağışlayan sonradan taşınırı bağışlananın eline teslim etmiştir.\n**Bu bağışlamanın durumu aşağıdakilerden hangisidir?**',
  ['Elden bağışlama hükmündedir.'],
  ['Hükümsüzdür.','Teslimden sonra iptal edilebilir.','Hâkim onayıyla geçerli olur.','Bağışlama sözü olarak geçerliliğini korur.','Yalnız bağışlayanı bağlar.'],
  'TBK m. 288/3 uyarınca şekle uyulmaması sebebiyle geçersiz olan bağışlama sözü verme, bağışlayan tarafından yerine getirildiğinde elden bağışlama hükmündedir; geçerliliği resmî şekle bağlı bağışlamalarda bu hüküm uygulanmaz.')

t('orta','madde','290/2',[('290',(1,))],
  f'{K}, yerine getirilmesi bağışlayanın ölümüne bağlı olan bağışlamada hangi hükümler uygulanır?',
  ['Vasiyete ilişkin hükümler'],
  ['Vekâlete ilişkin hükümler','Mirasın paylaşılmasına ilişkin hükümler','Satışa ilişkin hükümler','Kefalete ilişkin hükümler','Rehne ilişkin hükümler'],
  'TBK m. 290/2 uyarınca yerine getirilmesi bağışlayanın ölümüne bağlı olan bağışlamada vasiyete ilişkin hükümler uygulanır.')

t('zor','madde','291',[('291',(2,))],
  f'{K}, kamu yararına olarak bağışlamaya konulmuş bir yüklemenin yerine getirilmesini isteme yetkisi, bağışlayanın ölümünden sonra kime geçer?',
  ['İlgili kamu kurumuna'],
  ['Bağışlayanın mirasçılarına','Bağışlananın mirasçılarına','Hâkime','Cumhuriyet savcısına','Belediyeye'],
  'TBK m. 291/3 uyarınca kamu yararına olarak bağışlamaya konulmuş bir yüklemenin yerine getirilmesini isteme yetkisi, bağışlayanın ölümünden sonra ilgili kamu kurumuna geçer.')

t('zor','vaka-yorum','291/4',[('291',(3,))],
  'Yüklemeli bir bağışlamada bağışlama konusunun değeri yüklemenin yerine getirilmesi masraflarını karşılamamaktadır.\n**Bağışlanan bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Aşan kısım kendisine ödenmezse yüklemeyi yerine getirmekten kaçınabilir.'],
  ['Yüklemeyi her hâlde yerine getirmek zorundadır.','Bağışlamayı kendiliğinden geri almış sayılır.','Aşan kısım için bağışlayana tazminat öder.','Yükleme kendiliğinden ortadan kalkar.','Yüklemenin yarısını yerine getirmekle yetinir.'],
  'TBK m. 291/4 uyarınca bağışlama konusunun değeri yüklemenin yerine getirilmesi masraflarını karşılamaz ve aşan kısım kendisine ödenmezse bağışlanan yüklemeyi yerine getirmekten kaçınabilir.')

t('orta','madde','292',['292'],
  f'{K}, bağışlama konusu taşınmaza ilişkinse bağışlananın kendisinden önce ölmesi hâlinde bağışlama konusunun bağışlayana dönmesi koşulu nereye şerh verilebilir?',
  ['Tapu siciline'],
  ['Ticaret siciline','Vergi dairesi kayıtlarına','Noter defterine','Belediye kayıtlarına','Mahkeme kalemine'],
  'TBK m. 292/2 uyarınca bağışlama konusu taşınmaza veya taşınmaz üzerindeki bir ayni hakka ilişkin ise bağışlayana dönme koşulu tapu siciline şerh verilebilir.')

t('zor','vaka-yorum','293',['293'],
  'Bir kimse, bağışlamayı önerdiği malı başka mallarından fiilen ayırmıştır; ancak bağışlanan henüz kabul etmemiştir.\n**Bağışlama önerisi bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Bağışlananın kabulüne kadar geri alınabilir.'],
  ['Malın ayrılmasıyla önerisi geri alınamaz hâle gelir.','Öneri yalnız bir yıl içinde geri alınabilir.','Geri alma için hâkim izni gerekir.','Öneri otuz gün sonra geri alınamaz.','Geri alma için bağışlananın rızası gerekir.'],
  'TBK m. 293 uyarınca bir kimse başkasına bağışlamayı önerdiği malı başka mallarından fiilen ayırmış olsa bile bağışlananın kabulüne kadar bağışlama önerisini geri alabilir.')

t('orta','madde','294',[('294',(0,))],
  f'{K}, bağışlayan, bağışlamadan doğan zarardan bağışlanana karşı hangi hâlde sorumlu olur?',
  ['Zarara ağır kusuruyla sebep olduysa'],
  ['Zarara hafif kusuruyla sebep olduysa','Zarara kusursuz sebep olduysa','Zarar yüz bin Türk lirasını aşıyorsa','Bağışlanan zararı ihbar ettiyse','Zararın doğduğu yıl içinde dava açıldıysa'],
  'TBK m. 294/1 uyarınca bağışlayan, bağışlamadan doğan zarardan bu zarara ağır kusuruyla sebep olmadıkça bağışlanana karşı sorumlu değildir.')

t('zor','madde','295',['295'],
  f'{K}, bağışlayan aşağıdaki durumlardan hangileri gerçekleşmişse elden bağışlamayı veya yerine getirdiği bağışlama sözünü geri alabilir?',
  ['Bağışlananın bağışlayana veya yakınlarından birine karşı ağır bir suç işlemesi','Bağışlananın bağışlayana veya ailesinden birine karşı kanundan doğan yükümlülüklerine önemli ölçüde aykırı davranması','Bağışlananın yüklemeli bağışlamada haklı sebep olmaksızın yüklemeyi yerine getirmemesi'],
  ['Bağışlananın bağışlama konusu şeyi satması','Bağışlananın bağışlayanın davetini kabul etmemesi','Bağışlama konusu şeyin değerinin düşmesi','Bağışlananın başka birine de bağışta bulunması','Bağışlananın bağışlayanın doğum gününü kutlamaması'],
  'TBK m. 295 uyarınca bağışlayan, bağışlananın ağır bir suç işlemesi, kanundan doğan yükümlülüklerine önemli ölçüde aykırı davranması veya yüklemeyi haklı sebep olmaksızın yerine getirmemesi hâllerinde bağışlamayı geri alabilir.')

t('zor','madde','295/1',[('295',(0,))],
  f'{K}, bağışlayan geri alma sebeplerinden biri gerçekleştiği için elden bağışlamayı geri alırsa bağışlananın hangi ölçüde geri vermesini isteyebilir?',
  ['İstem tarihindeki zenginleşmesi ölçüsünde'],
  ['Bağışlama tarihindeki değer ölçüsünde','Eline geçen değerin iki katı ölçüsünde','Bağışlama konusunun karar tarihindeki piyasa değeri ölçüsünde','Bağışlayanın zararı ölçüsünde','Bağışlananın kusuru oranında'],
  'TBK m. 295/1 uyarınca bağışlayan, bağışlananın istem tarihindeki zenginleşmesi ölçüsünde bağışlama konusunun geri verilmesini isteyebilir.')

t('zor','madde','296',['296'],
  f'{K}, bağışlama sözü veren, aşağıdaki durumlardan hangilerinde sözünü geri alabilir ve ifadan kaçınabilir?',
  ['Elden bağışlanan malın geri verilmesini isteyebileceği sebeplerden biri varsa','Mali durumu sonradan sözün yerine getirilmesini olağanüstü ağır kılacak ölçüde değişmişse','Kendisi için yeni aile yükümlülükleri doğmuş veya önemli ölçüde ağırlaşmışsa'],
  ['Bağışlanan sözün yerine getirilmesini geç talep etmişse','Bağışlama sözü yazılı yapılmışsa','Bağışlanan bağışlayanla aynı yerde oturmuyorsa','Bağışlanan söz verildikten sonra evlenmişse','Bağışlanan söz verildikten sonra yurt dışına yerleşmişse'],
  'TBK m. 296 uyarınca bağışlama sözü veren, elden bağışlamanın geri alınmasını gerektiren bir sebep varsa, mali durumu sonradan sözün yerine getirilmesini olağanüstü ağır kılacak ölçüde değişmişse veya yeni aile yükümlülükleri doğmuş ya da ağırlaşmışsa sözünü geri alabilir ve ifadan kaçınabilir.')

t('zor','vaka-yorum','297/3',[('297',(2,))],
  'Bağışlayan, sağlığında geri alma sebebini öğrenememiş ve ölmüştür.\n**Mirasçıları, bağışlamayı geri alma hakkını ne kadar süre içinde kullanabilir?**',
  ['Ölümünden başlayarak bir yıl içinde'],
  ['Ölümünden başlayarak altı ay içinde','Ölümünden başlayarak iki yıl içinde','Ölümünden başlayarak üç yıl içinde','Ölümünden başlayarak beş yıl içinde','Ölümünden başlayarak otuz gün içinde','Ölümünden başlayarak on yıl içinde'],
  'TBK m. 297/3 uyarınca bağışlayan sağlığında geri alma sebebini öğrenememişse mirasçıları, ölümünden başlayarak bir yıl içinde bağışlamayı geri alma hakkını kullanabilirler.')

t('orta','madde','298',['298'],
  f'{K}, aksi kararlaştırılmamışsa dönemsel edimleri içeren bağışlama ne zaman sona erer?',
  ['Bağışlayanın ölümüyle'],
  ['Bağışlananın ölümüyle','Bağışlayanın ölümünden bir yıl sonra','Beş yıl geçmesiyle','Bağışlananın evlenmesiyle','Bağışlayanın iflasıyla'],
  'TBK m. 298 uyarınca aksi kararlaştırılmamışsa dönemsel edimleri içeren bağışlama, bağışlayanın ölümüyle sona erer.')

# ---- Kira
t('orta','madde','300',['300'],
  f'{K}, kararlaştırılan sürenin geçmesiyle herhangi bir bildirim olmaksızın sona ermeyecek kira sözleşmesi hangi nitelikte sayılır?',
  ['Belirli olmayan bir süre için yapılmış'],
  ['Belirli süreli','Bir yıl için yenilenmiş','Kendiliğinden sona ermiş','Hâkim kararıyla uzatılmış','Taraflarca iptal edilmiş'],
  'TBK m. 300 uyarınca kararlaştırılan sürenin geçmesiyle bildirim olmaksızın sona erecek kira sözleşmesi belirli sürelidir; diğer kira sözleşmeleri belirli olmayan bir süre için yapılmış sayılır.')

t('zor','capraz-madde','301',['301'],
  f'{K}, kiraya verenin kiralananı sözleşmede amaçlanan kullanıma elverişli durumda teslim etme ve bu durumda bulundurma yükümlülüğüne ilişkin kurallardan hangileri doğrudur?',
  ['Konut kiralarında kiracı aleyhine değiştirilemez.','Çatılı işyeri kiralarında kiracı aleyhine değiştirilemez.','Diğer kira sözleşmelerinde kiracı aleyhine genel işlem koşullarıyla aykırı düzenleme yapılamaz.'],
  ['Konut kiralarında genel işlem koşullarıyla kiracı aleyhine değiştirilebilir.','Çatılı işyeri kiralarında yazılı anlaşmayla kiracı aleyhine değiştirilebilir.','Diğer kira sözleşmelerinde kiracı aleyhine her türlü anlaşma yapılabilir.','Kiraya verenin yükümlülüğü sözleşme süresinin ortasında sona erer.','Kiracı aleyhine değişiklik hâkim onayıyla geçerli olur.'],
  'TBK m. 301 uyarınca bu hüküm konut ve çatılı işyeri kiralarında kiracı aleyhine değiştirilemez; diğer kira sözleşmelerinde ise kiracı aleyhine genel işlem koşulları yoluyla bu hükme aykırı düzenleme yapılamaz.')

t('orta','madde','302',['302'],
  f'{K}, kiralananla ilgili zorunlu sigorta, vergi ve benzeri yükümlülüklere, aksi kararlaştırılmamış veya kanunda öngörülmemiş ise kim katlanır?',
  ['Kiraya veren'],
  ['Kiracı','Kiracı ile kiraya veren yarı yarıya','Alt kiracı','Kiralananı kullanan kişi','Hâkimin belirleyeceği kişi'],
  'TBK m. 302 uyarınca kiralananla ilgili zorunlu sigorta, vergi ve benzeri yükümlülüklere, aksi kararlaştırılmamış veya kanunda öngörülmemiş ise kiraya veren katlanır.')

t('zor','vaka-yorum','304',['304'],
  '6098 sayılı Türk Borçlar Kanunu’na göre, kiralanan önemli olmayan ayıplarla kiracıya teslim edilmiştir.\n**Kiracı hangi hükümlere başvurabilir?**',
  ['Sonradan ortaya çıkan ayıplara ilişkin kiraya verenin sorumluluk hükümlerine'],
  ['Borçlunun temerrüdüne ilişkin genel hükümlere','Sebepsiz zenginleşmeye ilişkin hükümlere','Haksız fiile ilişkin sorumluluk hükümlerine','Satıcının ayıptan sorumluluğuna ilişkin hükümlere','Vekâletsiz iş görmeye ilişkin hükümlere'],
  'TBK m. 304 uyarınca önemli olmayan ayıplarla teslimde kiracı, kiralananda sonradan ortaya çıkan ayıplardan dolayı kiraya verenin sorumluluğuna ilişkin hükümlere başvurabilir; önemli ayıplarla teslimde ise borçlunun temerrüdüne veya sonradan ayıplı duruma gelmeye ilişkin hükümlere başvurur.')

t('orta','madde','305',[('305',(0,))],
  f'{K}, kiralanan sonradan ayıplı duruma gelirse kiracı kiraya verenden aşağıdakilerden hangilerini isteyebilir?',
  ['Ayıpların giderilmesini','Kira bedelinden ayıpla orantılı bir indirim yapılmasını','Zararının giderilmesini'],
  ['Kira bedelinin iki katı tutarında ceza ödenmesini','Kiralananın mülkiyetinin devrini','Kira bedelinin tamamının iadesini','Kira süresinin ücretsiz uzatılmasını','Kira borcundan kendiliğinden kurtulmayı'],
  'TBK m. 305/1 uyarınca kiralanan sonradan ayıplı duruma gelirse kiracı, ayıpların giderilmesini veya kira bedelinden ayıpla orantılı bir indirim yapılmasını ya da zararının giderilmesini isteyebilir.')

t('zor','vaka-yorum','306',[('306',(0,))],
  'Kiracı, kiralanandaki ayıbın giderilmesini kiraya verenden istemiş; uygun süre içinde ayıp giderilmemiştir.\n**Kiracı aşağıdakilerden hangilerini yapabilir?**',
  ['Ayıbı kiraya veren hesabına gidertebilir.','Giderim bedelinden doğan alacağını kira bedelinden indirebilir.','Kiralananın ayıpsız bir benzeriyle değiştirilmesini isteyebilir.'],
  ['Kiralananı kendi adına satın alabilir.','Kira süresini iki katına çıkarabilir.','Kiraya verenin mülkiyet payını isteyebilir.','Ayıbı gidertip masrafını kiraya verenin üçüncü kişi borçlarından mahsup edebilir.','Kira bedelini ödemeyi süresiz durdurabilir.'],
  'TBK m. 306/1 uyarınca verilen sürede ayıp giderilmezse kiracı, ayıbı kiraya veren hesabına gidertebilir ve bundan doğan alacağını kira bedelinden indirebilir veya kiralananın ayıpsız bir benzeri ile değiştirilmesini isteyebilir.')

t('zor','madde','307',['307'],
  f'{K}, kiracı, kiralananın kullanımını etkileyen ayıplar bakımından kira bedelinden ayıpla orantılı indirim isteyebilir. Bu indirim hangi süre için istenebilir?',
  ['Ayıpların kiraya veren tarafından öğrenilmesinden ayıbın giderilmesine kadar geçen süre için'],
  ['Sözleşmenin kurulmasından ayıbın giderilmesine kadar geçen süre için','Ayıbın ortaya çıkmasından tahliyeye kadar geçen süre için','Kiracının ayıbı öğrenmesinden dava tarihine kadar geçen süre için','Ayıbın bildirilmesinden sözleşmenin sona ermesine kadar geçen süre için','Teslimden ayıbın ihbarına kadar geçen süre için'],
  'TBK m. 307 uyarınca kiracı, ayıpların kiraya veren tarafından öğrenilmesinden ayıbın giderilmesine kadar geçen süre için kira bedelinden ayıpla orantılı bir indirim isteyebilir.')

t('orta','vaka-yorum','309',['309'],
  'Bir üçüncü kişi, kiralananda kiracının hakkıyla bağdaşmayan bir hak ileri sürmüş ve kiracı durumu kiraya verene bildirmiştir.\n**Kiraya verenin yükümlülüğü aşağıdakilerden hangisidir?**',
  ['Davayı üstlenmek ve kiracının uğradığı her türlü zararı gidermek'],
  ['Davaya yardımcı müdahil olarak katılmakla yetinmek','Kiracıyla dava masraflarını paylaşmak','Üçüncü kişinin iddiasını kabul etmek','Sözleşmeyi hemen feshetmek','Kiracıya yeni bir kiralanan göstermek'],
  'TBK m. 309 uyarınca üçüncü kişinin kiralananda kiracının hakkıyla bağdaşmayan bir hak ileri sürmesi durumunda kiraya veren, kiracının bildirimi üzerine davayı üstlenmek ve kiracının uğradığı her türlü zararı gidermekle yükümlüdür.')

t('orta','vaka-yorum','310',[('310',(0,))],
  'Kira sözleşmesinin kurulmasından sonra kiralanan satış yoluyla el değiştirmiştir.\n**Kira sözleşmesi bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Yeni malik kira sözleşmesinin tarafı olur.'],
  ['Kira sözleşmesi kendiliğinden sona erer.','Eski malik taraf olmaya devam eder.','Sözleşme yeni malikin onayına bağlıdır.','Kiracı otuz gün içinde tahliye etmek zorundadır.','Sözleşme belirsiz süreliye dönüşür.'],
  'TBK m. 310/1 uyarınca sözleşmenin kurulmasından sonra kiralanan herhangi bir sebeple el değiştirirse yeni malik kira sözleşmesinin tarafı olur.')

t('orta','madde','312',['312'],
  f'{K}, taşınmaz kiralarında kiracılık hakkının sözleşmeyle nereye şerhi kararlaştırılabilir?',
  ['Tapu siciline'],
  ['Ticaret siciline','Vergi dairesi kayıtlarına','Noter defterine','Belediye kayıtlarına','Mahkeme kalemine'],
  'TBK m. 312 uyarınca taşınmaz kiralarında sözleşmeyle kiracının kiracılık hakkının tapu siciline şerhi kararlaştırılabilir.')

t('zor','capraz-madde','314 ve 362',['314','362'],
  f'{K}, konut kirasında aksine sözleşme ve yerel âdet yoksa kira bedeli ve yan giderler ne zaman ödenir; ürün kirasında ise aksine hüküm veya âdet yoksa ne zaman ödenir?',
  ['Konut kirasında her ayın sonunda, ürün kirasında her kira yılının sonunda'],
  ['Konut kirasında her ayın başında, ürün kirasında her kira yılının başında','Konut kirasında her yılın sonunda, ürün kirasında her ayın sonunda','Her iki kirada her ayın sonunda','Her iki kirada her kira yılının sonunda','Konut kirasında her ayın on beşinde, ürün kirasında her altı ayın sonunda'],
  'TBK m. 314 uyarınca kira bedeli ve yan giderler aksine sözleşme ve âdet yoksa her ayın sonunda ve en geç kira süresinin bitiminde; m. 362 uyarınca ürün kirasında her kira yılının ve en geç kira süresinin sonunda ödenir.')

t('zor','madde','316',[('316',(1,))],
  f'{K}, konut ve çatılı işyeri kirasında kiracı özenle kullanma yükümlülüğüne aykırı davranırsa kiraya veren, aykırılığın giderilmesi için en az ne kadar süre vererek yazılı ihtarda bulunur?',
  ['Otuz gün'],
  ['On gün','On beş gün','Altmış gün','Kırk beş gün','Yedi gün','Üç ay'],
  'TBK m. 316/2 uyarınca konut ve çatılı işyeri kirasında kiraya veren, en az otuz gün süre vererek aykırılığın giderilmesi, aksi takdirde sözleşmeyi feshedeceği konusunda yazılı ihtarda bulunur.')

t('zor','vaka-yorum','321',['321'],
  'Kiracı, kiraya verenin yazılı rızasıyla kiralananda yenilik ve değişiklikler yapmıştır. Yazılı olarak başka bir anlaşma yoktur.\n**Aşağıdakilerden hangileri doğrudur?**',
  ['Kiraya veren, kiralananın eski durumuyla geri verilmesini isteyemez.','Kiracı, ortaya çıkan değer artışının karşılığını isteyemez.'],
  ['Kiraya veren, kiralananın eski hâle getirilmesini isteyebilir.','Kiracı, değer artışının karşılığını isteyebilir.','Kiraya veren rızasını sonradan geri alabilir.','Kiracı, değişiklik masrafının iki katını isteyebilir.','Sözlü rıza yeterli olurdu.'],
  'TBK m. 321 uyarınca kiraya verenin yazılı rızasıyla yapılan yenilik ve değişikliklerde kiraya veren, yazılı kararlaştırılmış olmadıkça eski durumun geri verilmesini isteyemez; kiracı da aksine yazılı anlaşma yoksa değer artışının karşılığını isteyemez.')

t('orta','vaka-yorum','322',[('322',(1,))],
  'Bir kiracı, kiraladığı konutu başka birine kiraya vermek istemektedir.\n**Bu işlem için aşağıdakilerden hangisi gerekir?**',
  ['Kiraya verenin yazılı rızası'],
  ['Kiraya verene sözlü bildirim','Kiraya verenin sözlü rızası','Hâkim izni','Noter onayı','Hiçbir şart gerekmez'],
  'TBK m. 322/2 uyarınca konut ve çatılı işyeri kiralarında kiracı, kiraya verenin yazılı rızası olmadıkça kiralananı başkasına kiralayamayacağı gibi kullanım hakkını da devredemez.')

t('zor','madde','323',[('323',(2,))],
  f'{K}, işyeri kiralarında kira ilişkisini devreden kiracı, kira sözleşmesinin bitimine kadar ve en fazla ne kadar süreyle devralanla birlikte müteselsilen sorumlu olur?',
  ['İki yıl'],
  ['Bir yıl','Üç yıl','Beş yıl','Altı ay','On yıl','Otuz gün'],
  'TBK m. 323/3 uyarınca işyeri kiralarında devreden kiracı, kira sözleşmesinin bitimine kadar ve en fazla iki yıl süreyle devralanla birlikte müteselsilen sorumlu olur.')

t('zor','vaka-yorum','325',[('325',(0,))],
  'Kiracı, sözleşme süresine uymaksızın kiralananı geri vermiş; kiraya verenden kabul etmesi beklenebilecek, ödeme gücüne sahip ve kira ilişkisini devralmaya hazır yeni bir kiracı bulmuştur.\n**Eski kiracının kira borçları bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Kira sözleşmesinden doğan borçları sona erer.'],
  ['Borçları makul bir süre daha devam eder.','Borçları sözleşme sonuna kadar devam eder.','Borçları yarı oranında devam eder.','Borçları altı ay devam eder.','Borçları hâkim kararıyla sona erer.'],
  'TBK m. 325/1 uyarınca kiracının makul sürenin geçmesinden önce kiraya verenden kabul etmesi beklenebilecek, ödeme gücüne sahip ve kira ilişkisini devralmaya hazır yeni bir kiracı bulması hâlinde kira sözleşmesinden doğan borçları sona erer.')

t('zor','capraz-madde','327 ve 367',['327','367'],
  f'{K}, belirli süreli ürün kirasında tarafların süre bitiminde örtülü olarak sözleşmeyi sürdürmeleri hâlinde, aksi kararlaştırılmadıkça sözleşme nasıl devam eder?',
  ['Birer yıl için yenilenmiş sayılır.'],
  ['Belirsiz süreli sözleşmeye dönüşür.','Kendiliğinden sona erer.','Aynı süre kadar uzamış sayılır.','Altı aylık dönemlerle yenilenir.','Hâkim kararıyla yenilenir.'],
  'TBK m. 367 uyarınca ürün kirasında tarafların örtülü olarak sözleşmeyi sürdürmeleri hâlinde kira sözleşmesi birer yıl için yenilenmiş sayılır; genel kira hükmü olan m. 327’de ise açık anlaşma olmaksızın sürdürme belirsiz süreli sözleşmeye dönüşmeyi doğurur.')

t('orta','vaka-yorum','328',[('328',(1,))],
  'Belirsiz süreli bir kira sözleşmesinde taraflardan biri, sözleşmede veya kanunda belirtilen bildirim süresine uymadan fesih bildiriminde bulunmuştur.\n**Bu bildirim bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Bir sonraki fesih dönemi için geçerli olur.'],
  ['Geçersizdir.','Derhâl hüküm doğurur.','İki fesih dönemi sonra hüküm doğurur.','Hâkimin belirleyeceği döneme geçerlidir.','Kiracı tazminat öder.'],
  'TBK m. 328/2 uyarınca sözleşmede veya kanunda belirtilen fesih dönemine veya bildirim süresine uyulmamışsa bildirim bir sonraki fesih dönemi için geçerli olur.')

t('orta','madde','330',[('330',(0,))],
  f'{K}, taraflardan her biri bir taşınıra ilişkin kira sözleşmesini - - - - önceden yapılacak fesih bildirim süresine uyarak her zaman feshedebilir.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['üç gün'],
  ['bir gün','yedi gün','on beş gün','bir ay','üç ay','altı ay'],
  'TBK m. 330/1 uyarınca taraflardan her biri bir taşınıra ilişkin kira sözleşmesini üç gün önceden yapılacak fesih bildirim süresine uyarak her zaman feshedebilir.')

t('zor','madde','331',[('331',(0,))],
  f'{K}, kira ilişkisinin devamını kendisi için çekilmez hâle getiren önemli sebeplerin varlığı durumunda taraflardan her biri sözleşmeyi nasıl feshedebilir?',
  ['Yasal fesih bildirim süresine uyarak her zaman'],
  ['Süreye uymaksızın hemen','Yalnız sözleşme süresinin sonunda','Ancak hâkim kararıyla','Bildirimden altı ay sonra','Karşı tarafın rızasıyla'],
  'TBK m. 331/1 uyarınca taraflardan her biri, kira ilişkisinin devamını kendisi için çekilmez hâle getiren önemli sebeplerin varlığı durumunda sözleşmeyi yasal fesih bildirim süresine uyarak her zaman feshedebilir.')

t('zor','capraz-madde','332 ve 370',['332','370'],
  f'{K}, ürün kirasında kiracının iflası hâlinde sözleşmenin akıbeti aşağıdakilerden hangisidir?',
  ['Sözleşme, iflasın açıldığı anda kendiliğinden sona erer.'],
  ['Kiraya veren işleyecek kira bedelleri için güvence ister, verilmezse hemen feshedebilir.','Sözleşme kira yılının sonunda sona erer.','Sözleşme iflas masasının kararıyla sona erer.','Sözleşme kiraya verenin fesih bildirimine kadar sürer.','Sözleşme hâkim kararıyla sona erer.'],
  'TBK m. 370 uyarınca ürün kirasında kiracının iflası hâlinde sözleşme, iflasın açıldığı anda kendiliğinden sona erer; genel kira hükmü olan m. 332’de ise kiraya veren güvence verilmesini isteyebilir ve verilmezse hemen feshedebilir.')

t('zor','capraz-madde','333 ve 371',['333','371'],
  f'{K}, ürün kirasında kiracının ölümü hâlinde sözleşmeyi kimler, hangi süreye uymak koşuluyla feshedebilir?',
  ['Kiracının mirasçıları ve kiraya veren, altı aylık yasal fesih bildirim sürelerine uymak koşuluyla'],
  ['Kiracının mirasçıları, en yakın fesih dönemi sonu için','Kiraya veren, bir aylık süreyle','Kiracının mirasçıları, süre aramaksızın hemen','Kiraya veren, en yakın fesih dönemi sonu için','Kiracının mirasçıları ve kiraya veren, bir yıllık süreyle'],
  'TBK m. 371 uyarınca ürün kirasında kiracının ölümü hâlinde mirasçıları ve kiraya veren altı aylık yasal fesih bildirim sürelerine uymak koşuluyla sözleşmeyi feshedebilir; genel kira hükmü olan m. 333’te ise yalnız mirasçılar, en yakın fesih dönemi sonu için feshedebilir.')

t('orta','vaka-yorum','334',[('334',(0,))],
  'Kiracı, kira süresi bitiminde kiralananı sözleşmeye uygun kullanım sonucu eskimiş ve bozulmuş olarak iade etmiştir.\n**Kiracının sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Sözleşmeye uygun kullanımdan doğan eskimelerden sorumlu değildir.'],
  ['Olağan eskimelerin tamamından sorumlu olur.','Eskimenin yarısı oranında sorumlu olur.','Kiralananı yeni değeriyle iade etmek zorundadır.','Aşınma payı olarak bir aylık kira ödemek zorundadır.','Eskimeye karşı sigorta yaptırmak zorundadır.'],
  'TBK m. 334/1 uyarınca kiracı kiralananı teslim aldığı durumda geri vermekle yükümlüdür; ancak sözleşmeye uygun kullanma dolayısıyla meydana gelen eskimelerden ve bozulmalardan sorumlu değildir.')

t('zor','vaka-yorum','335',['335'],
  'Kiraya veren, kiralananı geri alırken olağan incelemeyle belirlenebilecek bir eksikliği kiracıya hemen yazılı olarak bildirmemiştir.\n**Kiracının bu eksikliğe ilişkin sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Kiracı bu eksiklikten sorumluluktan kurtulur.'],
  ['Kiracı eksikliğin yarısından sorumlu olur.','Kiracı zamanaşımı süresince sorumlu kalır.','Kiracı ancak ağır kusurluysa sorumlu olur.','Kiraya veren bedeli depozitodan mahsup eder.','Kiracı sorumlu kalır, tazminat hâkimce indirilir.'],
  'TBK m. 335 uyarınca kiraya veren kiracının sorumlu olduğu eksiklikleri ve ayıpları ona hemen yazılı olarak bildirmezse kiracı her türlü sorumluluktan kurtulur; ancak olağan incelemeyle belirlenemeyecek eksikliklerde sorumluluk devam eder.')

t('zor','madde','336',[('336',(0,))],
  f'{K}, taşınmaz kiralarında kiraya veren, işlemiş - - - - ve işlemekte olan - - - - kira bedelinin güvencesi olmak üzere kiralananda bulunan taşınırlar üzerinde hapis hakkına sahiptir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['bir yıllık - altı aylık'],
  ['altı aylık - bir yıllık','iki yıllık - altı aylık','bir yıllık - üç aylık','üç aylık - bir aylık','bir yıllık - bir yıllık','iki yıllık - bir yıllık'],
  'TBK m. 336/1 uyarınca taşınmaz kiralarında kiraya veren, işlemiş bir yıllık ve işlemekte olan altı aylık kira bedelinin güvencesi olmak üzere kiralananda bulunan ve döşenmesine veya kullanılmasına yarayan taşınırlar üzerinde hapis hakkına sahiptir.')

t('zor','vaka-yorum','337',[('337',(1,))],
  'Kiraya veren, kiracının kiralanana getirdiği taşınırların kiracının mülkiyetinde olmadığını kira sözleşmesi devam ederken öğrenmiştir; ancak sözleşmeyi en yakın fesih döneminin sonu için feshetmemiştir.\n**Bu eşya üzerindeki hapis hakkı bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Hapis hakkını kaybeder.'],
  ['Hapis hakkını yarı oranında kaybeder.','Hapis hakkı mülkiyet sahibine geçer.','Hapis hakkı bir yıl daha devam eder.','Hapis hakkını korur.','Hapis hakkı hâkim kararıyla devam eder.'],
  'TBK m. 337/2 uyarınca kiraya veren, taşınırların kiracının mülkiyetinde olmadığını kira sözleşmesi devam ederken öğrendiği hâlde sözleşmeyi en yakın fesih döneminin sonu için feshetmezse bu eşya üzerindeki hapis hakkını kaybeder.')

t('zor','madde','338',[('338',(0,1))],
  f'{K}, kiraya verenin alıkoyma kararının konusu olan eşya gizlice veya zorla götürülürse, götürülmelerinden başlayarak kaç gün içinde kolluk gücünün yardımıyla kiralanana geri getirilir?',
  ['On gün'],
  ['Üç gün','Yedi gün','On beş gün','Otuz gün','Altı ay','Bir yıl'],
  'TBK m. 338/2 uyarınca alıkoyma kararının konusu olan eşya gizlice veya zorla götürülürse, götürülmelerinden başlayarak on gün içinde kolluk gücünün yardımıyla kiralanana geri getirilir.')

t('orta','madde','339',['339'],
  f'{K}, konut ve çatılı işyeri kiralarına ilişkin hükümler aşağıdakilerden hangisinde uygulanmaz?',
  ['Niteliği gereği geçici kullanıma özgülenmiş taşınmazların altı ay ve daha kısa süreyle kiralanmasında'],
  ['Kamu kurum ve kuruluşlarının yaptığı kira sözleşmelerinde','Konutla birlikte kullanımı bırakılan eşya hakkında','Çatılı işyerinin bir yıl süreyle kiralanmasında','Konutun üç yıl süreyle kiralanmasında','Çatılı işyerinin belirsiz süreyle kiralanmasında'],
  'TBK m. 339 uyarınca konut ve çatılı işyeri kiralarına ilişkin hükümler, niteliği gereği geçici kullanıma özgülenmiş taşınmazların altı ay ve daha kısa süreyle kiralanmalarında uygulanmaz; kamu kurum ve kuruluşlarının bütün kira sözleşmelerine ise uygulanır.')

t('zor','vaka-yorum','340',['340'],
  'Bir konut kirasında sözleşmenin sürdürülmesi, kiracının yararı olmaksızın kiralananın kullanımıyla doğrudan ilişkisi olmayan bir borç altına girmesine bağlanmıştır.\n**Bu durumda aşağıdakilerden hangisi doğrudur?**',
  ['Kirayla bağlantılı sözleşme geçersizdir.'],
  ['Kira sözleşmesinin tamamı geçersizdir.','Borç hâkimce indirilerek geçerli olur.','Kiracı üç ay içinde cayabilir.','Sözleşme geçerli, kiracı tazminat öder.','Kiraya veren tazminat öder.'],
  'TBK m. 340 uyarınca konut ve çatılı işyeri kiralarında sözleşmenin kurulması ya da sürdürülmesi, kiracının yararı olmaksızın kiralananın kullanımıyla doğrudan ilişkisi olmayan bir borç altına girmesine bağlanmışsa kirayla bağlantılı sözleşme geçersizdir.')

t('orta','madde','341/2',[('341',(1,))],
  f'{K}, konut ve çatılı işyeri kiralarında kullanma giderlerine katlanan taraf, bu giderler bakımından ne yapmakla yükümlüdür?',
  ['İspat edici belgelerin birer örneğini, istem üzerine diğer tarafa vermek'],
  ['Belgelerin asıllarını noterde saklamak','Giderleri yıllık olarak mahkemeye bildirmek','Giderlerin yarısını diğer tarafa ödemek','Belgeleri vergi dairesine ibraz etmek','Belgeleri on yıl boyunca muhafaza etmek'],
  'TBK m. 341/2 uyarınca giderlere katlanan taraf, bu giderleri ispat edici belgelerin birer örneğini, istem üzerine diğer tarafa vermek zorundadır.')

t('zor','madde','345',[('345',(1,))],
  f'{K}, kira bedelinin belirlenmesine ilişkin dava yeni dönemin başlangıcından en geç - - - - önceki bir tarihte açıldığı ya da kiraya veren tarafından bu süre içinde artış bildirimi yapılmış olması koşuluyla, izleyen yeni kira dönemi sonuna kadar açıldığında mahkemece belirlenen bedel yeni dönemin başlangıcından itibaren kiracıyı bağlar.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['otuz gün'],
  ['on beş gün','kırk beş gün','altmış gün','yedi gün','doksan gün','on gün'],
  'TBK m. 345/2 uyarınca dava yeni dönemin başlangıcından en geç otuz gün önceki bir tarihte açılmış ya da kiraya veren tarafından bu süre içinde artırım yazılı bildirilmişse, izleyen yeni kira dönemi sonuna kadar açılan davada belirlenen bedel yeni dönem başından itibaren kiracıyı bağlar.')

t('zor','madde','346',['346'],
  f'{K}, konut ve çatılı işyeri kiralarında aşağıdaki anlaşmalardan hangileri geçersizdir?',
  ['Kira bedelinin zamanında ödenmemesi hâlinde ceza koşulu ödeneceğine ilişkin anlaşma','Kira bedelinin zamanında ödenmemesi hâlinde sonraki kira bedellerinin muaccel olacağına ilişkin anlaşma'],
  ['Kira bedelinin ayın sonunda ödeneceğine ilişkin anlaşma','Isıtma giderlerinin kiracıya ait olduğuna ilişkin anlaşma','Kira bedelinin banka aracılığıyla ödeneceğine ilişkin anlaşma','Kira süresinin iki yıl olarak belirlenmesine ilişkin anlaşma','Yan giderlerin kiracı tarafından ödeneceğine ilişkin anlaşma'],
  'TBK m. 346 uyarınca kiracıya, kira bedeli ve yan giderler dışında başka bir ödeme yükümlülüğü getirilemez; özellikle kira bedelinin zamanında ödenmemesi hâlinde ceza koşulu ödeneceğine veya sonraki kira bedellerinin muaccel olacağına ilişkin anlaşmalar geçersizdir.')

t('orta','madde','348',['348'],
  f'{K}, konut ve çatılı işyeri kiralarında fesih bildiriminin geçerliliği hangi şekle bağlıdır?',
  ['Yazılı şekle'],
  ['Resmî şekle','Noter aracılığıyla yapılmasına','Tanık huzurunda yapılmasına','Elektronik posta ile yapılmasına','Sözlü bildirimin yeterli olmasına'],
  'TBK m. 348 uyarınca konut ve çatılı işyeri kiralarında fesih bildiriminin geçerliliği yazılı şekilde yapılmasına bağlıdır.')

t('zor','vaka-yorum','349',['349'],
  'Aile konutu olarak kullanılmak üzere kiralanan taşınmazın kiracısı, eşinin rızasını almadan kira sözleşmesini feshetmek istemektedir.\n**Aşağıdakilerden hangisi doğrudur?**',
  ['Kiracı, eşinin açık rızası olmadıkça kira sözleşmesini feshedemez.'],
  ['Kiracı, eşinin sözlü bildirimiyle feshedebilir.','Kiracı, hâkim kararı olmaksızın her hâlde feshedebilir.','Fesih için kiraya verenin rızası gerekir.','Fesih ancak noter aracılığıyla yapılabilir.','Eşin rızası yalnız fesih ihtarı için aranır.'],
  'TBK m. 349/1 uyarınca aile konutu olarak kullanılmak üzere kiralanan taşınmazlarda kiracı, eşinin açık rızası olmadıkça kira sözleşmesini feshedemez; rıza alınamazsa veya eş haklı sebep olmaksızın kaçınırsa hâkimden karar isteyebilir.')

t('zor','madde','351',[('351',(0,))],
  f'{K}, kiralananı sonradan edinen kişi, edinme tarihinden başlayarak - - - - içinde durumu kiracıya yazılı bildirmek koşuluyla, kira sözleşmesini - - - - sonra açacağı davayla sona erdirebilir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['bir ay - altı ay'],
  ['iki ay - altı ay','bir ay - bir yıl','on beş gün - altı ay','altı ay - bir ay','bir ay - üç ay','üç ay - bir yıl'],
  'TBK m. 351/1 uyarınca kiralananı sonradan edinen kişi, konut veya işyeri gereksinimi sebebiyle, edinme tarihinden başlayarak bir ay içinde durumu kiracıya yazılı bildirmek koşuluyla kira sözleşmesini altı ay sonra açacağı davayla sona erdirebilir.')

t('zor','vaka-yorum','352/3',[('352',(2,))],
  'Kiraya veren, kira sözleşmesi kurulurken kiracının oturmaya elverişli başka bir konutu bulunduğunu bilmemektedir; kiracının aynı ilçe sınırları içinde oturmaya elverişli konutu vardır.\n**Kiraya veren sözleşmeyi nasıl sona erdirebilir?**',
  ['Sözleşmenin bitiminden başlayarak bir ay içinde dava yoluyla'],
  ['Sözleşme süresi içinde her zaman','Sözleşmenin bitiminden başlayarak bir ay içinde icraya başvurarak','Kiralananın tesliminden başlayarak üç ay içinde dava yoluyla','Sözleşmenin bitiminden başlayarak altı ay içinde dava yoluyla','Bildirimden otuz gün sonra tahliye yoluyla'],
  'TBK m. 352/3 uyarınca kiracının veya birlikte yaşadığı eşinin aynı ilçe veya belde belediye sınırları içinde oturmaya elverişli bir konutu bulunması durumunda kiraya veren, kira sözleşmesinin kurulması sırasında bunu bilmiyorsa sözleşmenin bitiminden başlayarak bir ay içinde sözleşmeyi dava yoluyla sona erdirebilir.')

t('zor','vaka-yorum','353',['353'],
  'Kiraya veren, kira sözleşmesinin sona erdirilmesi için dava açma süresi dolmadan, dava açacağını kiracıya yazılı olarak bildirmiştir.\n**Dava açma süresi bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Bir kira yılı için uzamış sayılır.'],
  ['Üç ay uzamış sayılır.','Altı ay uzamış sayılır.','Bir ay uzamış sayılır.','İki kira yılı uzamış sayılır.','Uzamış sayılmaz.'],
  'TBK m. 353 uyarınca kiraya veren, en geç davanın açılması için öngörülen sürede dava açacağını kiracıya yazılı olarak bildirmişse dava açma süresi bir kira yılı için uzamış sayılır.')

t('orta','madde','356',['356'],
  f'{K}, ölen kiracının yerine, sözleşmeye ve kanun hükümlerine uydukları sürece taraf olarak kira sözleşmesini aşağıdakilerden hangileri sürdürebilir?',
  ['Ölen kiracının ortakları','Ortakların aynı meslek ve sanatı yürüten mirasçıları','Ölen kiracı ile birlikte aynı konutta oturanlar'],
  ['Ölen kiracının alacaklıları','Kiraya verenin mirasçıları','Ölen kiracının uzak akrabaları','Aynı mahallede oturan komşuları','Ölen kiracının işyeri çalışanları'],
  'TBK m. 356 uyarınca ölen kiracının ortakları veya bu ortakların aynı meslek ve sanatı yürüten mirasçıları ve ölen kiracı ile birlikte aynı konutta oturanlar, sözleşmeye ve kanun hükümlerine uydukları sürece taraf olarak kira sözleşmesini sürdürebilirler.')

t('orta','madde','357/2',[('357',(1,))],
  f'{K}, ürüne katılmalı kirada kira bedelinin devşirilecek ürünün hangi oranı olacağı sözleşmeyle kararlaştırılmamışsa bu oran nasıl belirlenir?',
  ['Yerel âdete göre'],
  ['Hâkimin takdirine göre','Yarı yarıya olarak','Üçte bir olarak','Kiraya verenin belirlemesine göre','Kiracının belirlemesine göre'],
  'TBK m. 357/2 uyarınca ürüne katılmalı kirada oran sözleşmeyle kararlaştırılmamışsa yerel âdete göre belirlenir.')

t('zor','vaka-yorum','361-365',['361','365'],
  f'{K}, ürün kirasında kiracının yerel âdete uygun olarak yapmak zorunda olduğu giderlerden hangileri aşağıdakilerdir?',
  ['Küçük onarımları yapmak','Bozulan veya kullanılmayla yok olan düşük değerli araç ve gereçlerin yerine yenilerini koymak'],
  ['Kira süresi içinde yapılması zorunlu esaslı onarımları kendi giderine yapmak','Binanın taşıyıcı sistemini onarmak','Yüksek değerli makinelerin yenilenmesini sağlamak','Kiralananın sigorta primlerini ödemek','Kiralananın vergilerini ödemek'],
  'TBK m. 365/2 uyarınca kiracı, yerel âdete uygun olarak küçük onarımları yapmak ve bozulan veya kullanılmayla yok olan düşük değerli araç ve gereçlerin yerine yenilerini koymak zorundadır; m. 361 uyarınca kira süresi içinde yapılması zorunlu esaslı onarımları ise kiraya veren yapar.')

t('zor','madde','362',[('362',(1,))],
  f'{K}, ürün kirasında kiracı, vadesi gelmiş kira bedelini veya yan giderleri ödemezse kiraya veren, kiracıya yazılı olarak en az ne kadar önel verip bu önel içinde ödenmemesi hâlinde sözleşmeyi feshedeceğini bildirebilir?',
  ['Altmış gün'],
  ['Otuz gün','On gün','Yedi gün','Kırk beş gün','Doksan gün','Üç gün'],
  'TBK m. 362/2 uyarınca ürün kirasında kiracı vadesi gelmiş kira bedelini veya yan giderleri ödemezse kiraya veren, yazılı olarak en az altmış günlük bir önel verip bu önel içinde ödenmemesi durumunda sözleşmeyi feshedeceğini bildirebilir.')

t('orta','vaka-yorum','363',[('363',(0,))],
  'Tarımsal bir taşınmazın her zamanki verimi, olağanüstü felaket veya doğal olaylar yüzünden önemli ölçüde azalmıştır.\n**Kiracı ne isteyebilir?**',
  ['Kira bedelinden orantılı bir miktarın indirilmesini'],
  ['Sözleşmenin hemen feshini','Kira bedelinin tamamının iadesini','Kiraya verenden tazminat ödenmesini','Kira süresinin iki katına çıkarılmasını','Kiralananın bedelsiz teslimini'],
  'TBK m. 363/1 uyarınca tarımsal bir taşınmazın her zamanki verimi olağanüstü felaket veya doğal olaylar yüzünden önemli ölçüde azalırsa kiracı, kira bedelinden orantılı bir miktarın indirilmesini isteyebilir.')

t('orta','madde','368',[('368',(0,))],
  f'{K}, belirsiz süreli ürün kirasında fesih bildirim süresi sözleşme veya yerel âdetle belirlenmemişse taraflardan her biri en az ne kadar süreli bildirimle sözleşmeyi feshedebilir?',
  ['Altı aylık'],
  ['Üç aylık','Bir aylık','On beş günlük','Bir yıllık','Kırk beş günlük','İki aylık'],
  'TBK m. 368/1 uyarınca belirsiz süreli sözleşmede fesih bildirim süresi sözleşme veya yerel âdetle belirlenmemişse en az altı aylık bir bildirim süresine uyulmak koşuluyla taraflardan her biri sözleşmeyi feshedebilir.')

t('zor','capraz-madde','372 ve 373',['372','373'],
  f'{K}, ürün kirasında kira sona erince kiracı hangi değer artışı için tazminat isteyebilir?',
  ['Kendisinin yaptığı masraflardan veya emeğinden doğan değer artışı'],
  ['Göstermekle yükümlü olduğu özen çerçevesinde meydana gelen değer artışı','Doğal olaylarla oluşan değer artışı','Piyasa koşullarıyla oluşan değer artışı','Kiraya verenin yaptığı yatırımdan doğan değer artışı','Komşu taşınmazların değerlenmesinden doğan artış'],
  'TBK m. 373/3 uyarınca kiracı kendisinin yaptığı masraflardan veya emeğinden doğan değer artışı için tazminat isteyebilir; m. 372/3 uyarınca gösterilmesi gereken özen çerçevesinde meydana gelen değer artışları için tazminat isteyemez.')

t('zor','vaka-yorum','374',['374'],
  'Tarımsal bir taşınmazın kira sözleşmesi sona ermiştir; kiracının ektiği ürünler henüz devşirilmemiştir.\n**Kiracı bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Tarım giderlerinin hâkimce belirlenen miktarını tazminat olarak isteyebilir.'],
  ['Ürünlerin tamamını hasat ederek devşirebilir.','Hasat sonuna kadar kira süresini uzatabilir.','Ürünün piyasa değerinin tamamını isteyebilir.','Ürünlerin yarısını devşirmeye hak kazanır.','Tazminat isteyemez ve ürüne de el koyamaz.'],
  'TBK m. 374 uyarınca tarımsal taşınmazın kiracısı henüz devşirilmemiş ürünler üzerinde hak ileri süremez; ancak ürünün yetişmesi için yaptığı tarım giderlerinin hâkimce belirlenecek miktarını tazminat olarak isteyebilir.')

t('orta','madde','375',[('375',(0,))],
  f'{K}, kiralananı geri veren ürün kiracısı, düzenli bir işletmenin gerektirdiği oranda aşağıdakilerden hangilerini kiralananda bırakmakla yükümlüdür?',
  ['Son yılın samanlarını','Hayvan yataklarını','Kuru ot ve gübreleri'],
  ['Tohumluk hububatı','Kiracının hayvanlarını','Tarım makinelerini','Sulama tesisatını','Ürün stokunu'],
  'TBK m. 375/1 uyarınca kiralananı geri veren kiracı, düzenli bir işletmenin gerektirdiği oranda son yılın samanlarını, hayvan yataklarını, kuru ot ve gübrelerini kiralananda bırakmakla yükümlüdür.')

t('zor','vaka-yorum','377',[('377',(0,))],
  'Geviş getiren hayvanların kirasında kiralanan hayvanlar zarar görmüştür; aksine anlaşma veya yerel âdet yoktur.\n**Kiracı bu zarardan hangi durumda sorumlu olmaz?**',
  ['Zararın, korumada dikkat ve özen gösterildiği hâlde meydana geldiğini ispat ederse'],
  ['Zararın hafif olduğunu ispat ederse','Zararı sigortaya bildirmişse','Zararı kiraya verene sözlü bildirmişse','Zarar kiracının kusuru dışında bir hayvandan geçmişse','Zarar kira süresinin son ayında doğmuşsa'],
  'TBK m. 377/1 uyarınca aksine anlaşma veya yerel âdet yoksa kiracı, kiralanan hayvanların uğradığı zarardan, zararın korumada dikkat ve özen gösterildiği hâlde meydana geldiğini ispat etmedikçe sorumludur.')

t('zor','vaka-yorum','378',[('378',(0,1))],
  'Geviş getiren hayvanların belirsiz süreli kirasında aksine anlaşma veya yerel âdet yoktur.\n**Taraflardan biri fesih hakkını nasıl kullanabilir?**',
  ['Dilediği zaman feshedebilir; ancak fesih dürüstlük kurallarına aykırı ve uygun olmayan bir zamanda yapılamaz.'],
  ['Altı aylık bildirim süresine uyarak feshedebilir.','Ancak hâkim kararıyla feshedebilir.','Yalnız kira yılı sonunda feshedebilir.','Her zaman süre gözetmeksizin feshedebilir.','Karşı tarafın yazılı rızasıyla feshedebilir.'],
  'TBK m. 378 uyarınca aksine anlaşma veya yerel âdet yoksa belirsiz bir süre için yapılan sözleşmeyi taraflardan her biri dilediği zaman feshedebilir; ancak fesih dürüstlük kurallarına aykırı ve uygun olmayan bir zamanda yapılamaz.')

# ---- çıktı
def _prefix(q):
    if 'Türk Borçlar' not in q['soru'] and 'TBK' not in q['soru']:
        x = q['soru']
        f = {'İ': 'i', 'I': 'ı'}.get(x[0], x[0].lower())
        q['soru'] = K + ', ' + f + x[1:]

DROP = {2,4,5,7,9,12,14,16,19,20,25,26,27,30,33,36,38,39,40,47,50,51,53,55,56,58,60,61,62,67,68,73,74,75,79,81,84,85,88,89,90,91,96,97,102,105,107,113,115,116,117,124,125,127,129,132,135,137,141,143,144,147,150,151,152,157,158,160,164,165,166,167,171,173,175,176,177,181,183,186,187,190,194,196,199,203,204,205}
OUT[:] = [q for i, q in enumerate(OUT, 1) if i not in DROP]
for i, q in enumerate(OUT, 1):
    _prefix(q)
    q['id'] = 'kapsam-tbk1-%03d' % i
ids = [q['id'] for q in OUT]
assert len(ids) == len(set(ids))
json.dump(OUT, open('d:/Yazılım/657astro/src/data/gys-sorular-ozgun-kapsam-tbk1.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
girdi = json.load(open(D + 'kapsam-girdi-tbk1.json', encoding='utf-8'))
eksik = set(girdi['6098']['eksikMaddeler'])
kap = {m for q in OUT for mm in q['maddeler'] for m in [mm['madde']] if m in eksik}
print('soru', len(OUT), 'kapsanan madde', len(kap), '/', len(eksik))
