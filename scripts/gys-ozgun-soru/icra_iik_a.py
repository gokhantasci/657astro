# 2004 sayılı İcra ve İflas Kanunu m.1-111: icra takibi ve haciz soruları (icra:iik)
import json
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
exec(compile(open(D + 'gece-a-02-lib.py', encoding='utf-8').read(), 'gece-a-02-lib.py', 'exec'))

_n = [0]
def s(sev, tur, nos, soru, dogru, yanlis, acik):
    _n[0] += 1
    mnos = []
    for n, _ in nos:
        if n not in mnos:
            mnos.append(n)
    lbl = '2004 s. İcra ve İflas Kanunu m. ' + ', '.join(mnos)
    Q('icra-iik-a-%03d' % _n[0], '2004', 'icra:iik', 'icra', sev, tur, lbl,
      [('2004', n) for n in mnos], nos, soru, dogru, yanlis, acik)

K = 'İcra ve İflas Kanunu’na göre'

# ---- Genel hükümler, icra mahkemesi, şikayet, süreler (m.4-22) ----
s('kolay', 'madde', [('4', (1,))],
  '**' + K + ' icra ve iflas dairelerinin muamelelerine karşı yapılan şikâyet ve itirazları incelemekle görevli merci aşağıdakilerden hangisidir?**',
  ['İcra mahkemesi hâkimi'],
  ['İcra müdürü', 'İcra daireleri başkanı', 'Sulh hukuk hâkimi', 'Asliye hukuk mahkemesi hâkimi', 'Cumhuriyet savcısı', 'Adli yargı adalet komisyonu'],
  'Kanun m. 4 uyarınca icra ve iflas dairelerinin muamelelerine karşı yapılan şikâyetlerle itirazların incelenmesi icra mahkemesi hâkimi (veya kanunla bu görev verilmiş hâkim) tarafından yapılır. İcra müdürü ve icra daireleri başkanı idari ve gözetim görevlisidir, şikâyet mercii değildir.')

s('orta', 'vaka', [('5', (1,))],
  'Bir icra memurunun kusurlu işlemi yüzünden zarar gören alacaklı, tazminat davası açmak istemektedir.\n**Kanuna göre bu dava kime karşı ve hangi mahkemede açılmalıdır?**',
  ['İdare aleyhine, adliye mahkemesinde'],
  ['Yalnızca kusurlu memur aleyhine, icra mahkemesinde', 'İdare aleyhine, idare mahkemesinde', 'Memur ile idare aleyhine, idare mahkemesinde', 'Yalnızca icra müdürü aleyhine, asliye ceza mahkemesinde', 'Kusurlu memur aleyhine, sulh hukuk mahkemesinde'],
  'Kanun m. 5 uyarınca icra ve iflas dairesi görevlilerinin kusurlarından doğan tazminat davaları ancak idare aleyhine açılabilir ve bu davalara adliye mahkemelerinde bakılır. Devletin kusurlu görevliye rücu hakkı saklıdır; memura karşı doğrudan dava açılamaz.')

s('orta', 'madde', [('7', (0,))],
  K + ' icra ve iflas dairelerinin işlemlerinden doğan zarar ve ziyan davası, zarar görenin zararı öğrendiği günden itibaren - - - - ve her hâlde zarara yol açan fiilin işlenmesinden itibaren - - - - geçmekle zamanaşımına uğrar.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['bir yıl - on yıl'],
  ['altı ay - on yıl', 'iki yıl - on yıl', 'bir yıl - beş yıl', 'iki yıl - on beş yıl', 'altı ay - beş yıl', 'üç yıl - yirmi yıl'],
  'Kanun m. 7 uyarınca zarar ve ziyan davası zararın öğrenildiği günden bir yıl, her hâlde zarara yol açan fiilin işlenmesinden on yıl geçmekle zamanaşımına uğrar. Fiil ceza kanunlarınca daha uzun bir zamanaşımına tabi ise hukuk davasında da ceza zamanaşımı uygulanır.')

s('orta', 'capraz-madde', [('19', (1, 3)), ('8/a', (5,))],
  K + ' süreler ile ilgili;\nI. Gün olarak belirlenen sürelerde ilk gün hesaba katılmaz.\nII. Elektronik ortamda yapılan işlemlerde süre, resmî çalışma saati sonunda biter.\nIII. Sürenin son günü resmî tatile rastlarsa süre tatili takip eden günde biter.\n**numaralanmış yargılar doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?**',
  ['D Y D'],
  ['D D D', 'Y D D', 'D D Y', 'Y Y D', 'D Y Y', 'Y Y Y'],
  'm. 19/1 gereği gün olarak tayin olunan sürelerde ilk gün hesaba katılmaz (I doğru). m. 8/a gereği elektronik ortamda yapılan işlemlerde süre gün sonunda biter, çalışma saati sonunda değil (II yanlış). m. 19/3 gereği son gün resmî tatile rastlarsa süre tatili takip eden günde biter (III doğru).')

s('kolay', 'madde', [('16', (1,))],
  '**' + K + ' icra dairesinin işlemine karşı kanuna aykırılık veya hadiseye uygun bulunmama nedeniyle yapılacak şikâyet, işlemin öğrenildiği tarihten itibaren kaç gün içinde yapılır?**',
  ['Yedi gün'],
  ['Üç gün', 'On gün', 'On beş gün', 'Otuz gün', 'Bir ay', 'İki hafta'],
  'Kanun m. 16/1 uyarınca icra mahkemesine şikâyet, muamelenin öğrenildiği tarihten itibaren yedi gün içinde yapılır.')

s('orta', 'vaka', [('16', (1, 2))],
  'Alacaklı, icra müdürünün kendisinin haciz talebini hiçbir gerekçe göstermeden aylardır sürüncemede bıraktığını ileri sürmektedir.\n**Bu durumda alacaklının icra mahkemesine şikâyet hakkı süre bakımından nasıl değerlendirilir?**',
  ['Her zaman şikâyet edebilir.'],
  ['İşlemi öğrendiği tarihten itibaren yedi gün içinde şikâyet etmelidir.', 'Gecikmeden itibaren otuz gün içinde şikâyet etmelidir.', 'Şikâyet yerine yalnızca icra müdürüne başvurabilir.', 'Üç ay geçtikten sonra şikâyet edebilir.', 'Bir yıllık hak düşürücü süreye tabidir.'],
  'Kanun m. 16/2 uyarınca bir hakkın yerine getirilmemesinden veya sebepsiz sürüncemede bırakılmasından dolayı her zaman şikâyet olunabilir. Yedi günlük süre, m. 16/1 kapsamındaki işlemler içindir.')

s('orta', 'madde', [('18', (3,))],
  K + ' icra mahkemesi duruşma yapılmayan işlerde kararını işin kendisine geldiği tarihten itibaren en geç - - - - içinde verir; duruşmalar ancak zorunluluk hâlinde ve - - - - geçmemek üzere ertelenebilir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['on gün - otuz gün'],
  ['yedi gün - otuz gün', 'on gün - on beş gün', 'on beş gün - otuz gün', 'on gün - altmış gün', 'üç gün - on gün', 'yedi gün - on beş gün'],
  'Kanun m. 18/3 uyarınca duruşma yapılmayan işlerde icra mahkemesi en geç on gün içinde karar verir; duruşmalar ancak zorunluluk hâlinde ve otuz günü geçmemek üzere ertelenebilir.')

s('zor', 'madde', [('20', (0,))],
  '**' + K + ' kanunun belirlediği müddetleri değiştiren sözleşmeler ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Hükümsüzdür, ancak sürenin geçmesinden yararlanan borçlu bu hakkından vazgeçebilir.'],
  ['Geçerlidir, ancak icra mahkemesinin onayı gerekir.', 'Alacaklı lehine ise geçerlidir.', 'Noter onaylıysa geçerlidir.', 'Geçerlidir ve üçüncü kişileri de bağlar.', 'Hükümsüzdür ve borçlu da süre geçmesinden yararlanma hakkından vazgeçemez.'],
  'Kanun m. 20 uyarınca kanunun tayin ettiği müddetleri değiştiren bütün sözleşmeler hükümsüzdür; yalnızca müddetin geçmesinden istifade hakkı olan borçlu bu hakkından vazgeçebilir ve bu vazgeçme üçüncü şahıslara etki etmez.')

s('zor', 'vaka', [('21', (2,))],
  'İlamdaki adresini değiştiren borçlu, bu değişikliği alacaklıya noter vasıtasıyla bildirmemiştir.\n**Buna göre alacaklı tarafından yapılacak tebligat nasıl işlem görür?**',
  ['İlamdaki adrese yapılır; orada bulunamazsa Tebligat Kanunu m. 35 uygulanır.'],
  ['Yeni adres araştırılarak oraya yapılır.', 'İlanen tebligat yoluna gidilir.', 'Tebligat yapılmaz, takip düşer.', 'Muhtara bırakılarak yapılır.', 'İcra mahkemesinden adres araştırması istenir ve takip durur.'],
  'Kanun m. 21/2 uyarınca ilamda yazılı adresi değiştiren taraf bunu diğerine noter vasıtasıyla bildirmedikçe tebligat aynı adrese yapılır ve orada bulunmadığı takdirde Tebligat Kanunu m. 35 uygulanır.')

s('akademik', 'madde', [('21', (3,))],
  K + ' adres değişikliği karşı tarafa bildirildiği hâlde eski adrese tebligat yaptırarak Tebligat Kanunu m. 35’ten yararlanan taraf, diğer tarafa verdiği bütün zararları hangi oranda fazlasıyla ödemeye mecburdur?\n**Aşağıdakilerden hangisi doğrudur?**',
  ['Yüzde 15 fazlasıyla'],
  ['Yüzde 10 fazlasıyla', 'Yüzde 20 fazlasıyla', 'Yüzde 25 fazlasıyla', 'Yüzde 5 fazlasıyla', 'İki katı olarak', 'Yüzde 50 fazlasıyla'],
  'Kanun m. 21/3 uyarınca bu şekilde hareket eden taraf bütün zararları yüzde 15 fazlasıyla ödemeye mecbur olup ayrıca m. 343’teki ceza da uygulanır.')

s('kolay', 'vaka', [('22', (0,))],
  'Borçlu, hakkında yapılan haciz işlemine karşı icra mahkemesine şikâyette bulunmuştur. İcra mahkemesi henüz karar vermemiştir.\n**Bu durumda icra işlemleri bakımından aşağıdakilerden hangisi doğrudur?**',
  ['İcra mahkemesi karar vermedikçe işlemlere devam edilir.'],
  ['Şikâyet üzerine icra kendiliğinden durur.', 'Şikâyet süresi dolana kadar icra durur.', 'İcra müdürü şikâyet süresince işlemleri durdurmak zorundadır.', 'Alacaklı muvafakat vermedikçe işlemlere devam edilemez.', 'Şikâyet teminat gösterilmesi şartıyla icrayı durdurur.'],
  'Kanun m. 22 uyarınca şikâyet, icra mahkemesince karar verilmedikçe icrayı durdurmaz.')

s('orta', 'madde', [('33', (1,))],
  '**' + K + ' ilamlı takipte icra emrinin tebliği üzerine borçlu, borcun zamanaşımına uğradığı veya itfa ya da imhal edildiği itirazını kaç gün içinde ve hangi mercie başvurarak ileri sürebilir?**',
  ['Yedi gün içinde icra mahkemesine'],
  ['Yedi gün içinde icra dairesine', 'On beş gün içinde icra mahkemesine', 'Üç gün içinde icra müdürüne', 'Otuz gün içinde asliye hukuk mahkemesine', 'Yedi gün içinde ticaret mahkemesine'],
  'Kanun m. 33/1 uyarınca icra emrinin tebliği üzerine borçlu yedi gün içinde dilekçe ile icra mahkemesine başvurarak zamanaşımı, imhal veya itfa itirazında bulunabilir.')

s('kolay', 'madde', [('39', (0,))],
  '**' + K + ' ilama müstenit takip, son muamele üzerinden ne kadar süre geçmekle zamanaşımına uğrar?**',
  ['On yıl'],
  ['Beş yıl', 'Bir yıl', 'Yirmi yıl', 'İki yıl', 'Üç yıl', 'Altı ay'],
  'Kanun m. 39/1 uyarınca ilama müstenit takip, son muamele üzerinden on yıl geçmekle zamanaşımına uğrar. Noter senedine dayanan takipte ise senedin mahiyetine göre borçlar veya ticaret kanunlarındaki zamanaşımı uygulanır.')

# ---- Takip yolları (m.42-47) ----
s('orta', 'madde', [('42', (1, 2))],
  '**' + K + ' aşağıdakilerden hangisinde ilamsız takip yoluna başvurulamaz?**',
  ['Yabancı devlet aleyhine yürütülecek takipte', 'İdari yargının görev alanına giren konularda'],
  ['Gerçek kişi borçlu aleyhine para alacağı için', 'Teminat verilmesi için tacir aleyhine', 'Tüzel kişi aleyhine kira alacağı için', 'Tacir borçlu aleyhine para alacağı için', 'Ortak borçlular aleyhine para alacağı için'],
  'Kanun m. 42/2 uyarınca yabancı devlet aleyhine ilamsız takip yoluna başvurulamaz; m. 42/3 uyarınca idari yargının görev alanına giren konularda da ilamsız takip yapılamaz. Diğer şıklarda genel hükümler çerçevesinde ilamsız takip mümkündür.')

s('kolay', 'madde', [('42', (0,))],
  '**' + K + ' bir paranın ödenmesine veya teminat verilmesine dair ilamsız cebri icralar aşağıdaki yollardan hangileriyle yürütülür?**',
  ['Haciz yoluyla', 'Rehnin paraya çevrilmesi yoluyla', 'İflas yoluyla'],
  ['Tahliye yoluyla', 'İhtiyati tedbir yoluyla', 'Konkordato yoluyla', 'Tasarrufun iptali yoluyla', 'Arabuluculuk yoluyla', 'Hapisle tazyik yoluyla'],
  'Kanun m. 42/1 uyarınca para ve teminat borçlarına ilişkin cebri icralar takip talebiyle başlar ve haciz yoluyla, rehnin paraya çevrilmesi yoluyla veya iflas suretiyle yürür.')

s('orta', 'madde', [('43', (1,))],
  '**' + K + ' iflas yoluyla takip aşağıdakilerden hangileri hakkında yapılabilir?**',
  ['Ticaret Kanunu gereğince tacir sayılanlar', 'Tacirlere ilişkin hükümlere tabi bulunanlar', 'Özel kanunlarına göre tacir olmadıkları hâlde iflasa tabi oldukları bildirilenler'],
  ['Tacir sayılmayan esnaf gerçek kişiler', 'Memur sıfatındaki borçlular', 'Çiftçi sıfatındaki borçlular', 'Tüm gerçek kişi borçlular', 'Serbest meslek mensubu olan borçlular', 'Her türlü dernek ve vakıflar'],
  'Kanun m. 43/1 uyarınca iflas yoluyla takip yalnızca tacir sayılanlar, tacirlere ilişkin hükümlere tabi olanlar ve özel kanunlarına göre iflasa tabi oldukları bildirilen kişiler hakkında yapılabilir. Alacaklı bunlar hakkında haciz yoluyla da takip yapabilir.')

s('zor', 'madde', [('43', (2,))],
  '**' + K + ' iflas veya haciz yollarından birini seçen alacaklı, bu yolu bırakıp harç ödemeksizin diğerine kaç kez yeniden başvurabilir?**',
  ['Bir defaya mahsus olmak üzere'],
  ['İki defa', 'Sınırsız sayıda', 'Yalnızca itiraz süresi içinde sınırsız', 'Üç defa', 'Yeniden başvuru yapamaz', 'Bir defa, ancak yarım harç ödeyerek'],
  'Kanun m. 43/2 uyarınca bu yollardan birini seçen alacaklı, bir defaya mahsus olmak üzere o yolu bırakıp harç ödemeksizin diğerine yeni baştan başvurabilir.')

s('zor', 'madde', [('44', (1, 2))],
  K + ' ticareti terk eden tacir, bunu kayıtlı bulunduğu ticaret siciline - - - - içinde bildirmek zorundadır; bu ilan tarihinden itibaren - - - - içinde tacir hakkında iflas yoluyla takip yapılabilir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['15 gün - bir yıl'],
  ['7 gün - bir yıl', '15 gün - iki ay', '30 gün - bir yıl', '15 gün - altı ay', '7 gün - iki ay', '30 gün - iki yıl'],
  'Kanun m. 44/1 uyarınca ticareti terk eden tacir 15 gün içinde keyfiyeti ticaret siciline bildirmek ve mal beyanında bulunmakla yükümlüdür; m. 44/2 uyarınca ilan tarihinden itibaren bir yıl içinde hakkında iflas yoluyla takip yapılabilir.')

s('zor', 'madde', [('44', (3,))],
  '**' + K + ' ticareti terk eden tacir, mal beyanının tevdii tarihinden itibaren ne kadar süreyle haczi kabil malları üzerinde tasarruf edemez?**',
  ['İki ay'],
  ['Bir ay', 'Üç ay', 'Altı ay', 'Bir yıl', 'On beş gün', 'Yedi gün'],
  'Kanun m. 44/3 uyarınca ticareti terk eden tacir, mal beyanının tevdii tarihinden itibaren iki ay süreyle haczi kabil malları üzerinde tasarruf edemez. Bir yıllık süre ise iflas yoluyla takip içindir.')

s('orta', 'vaka', [('45', (0,))],
  'Alacağı ipotekle teminat altına alınmış bir alacaklı, tacir olan borçlusu aleyhine takip yapmak istemektedir.\n**Alacaklının başvurabileceği yol aşağıdakilerden hangisidir?**',
  ['Yalnızca rehnin paraya çevrilmesi yoluyla takip'],
  ['Doğrudan iflas yoluyla takip', 'Genel haciz yoluyla takip', 'İflas veya haciz yollarından dilediği', 'Önce haciz, sonra rehin yoluyla takip', 'Kambiyo senetlerine özgü haciz yoluyla takip'],
  'Kanun m. 45/1 uyarınca rehinle temin edilmiş bir alacağın borçlusu iflasa tabi olsa bile alacaklı yalnız rehnin paraya çevrilmesi yoluyla takip yapabilir. Rehin borcu ödemeye yetmezse kalan alacak için iflas veya haciz yoluna gidilebilir.')

s('zor', 'madde', [('45', (1,))],
  K + ' konut finansmanından kaynaklanan rehinle temin edilmiş alacaklar ile Toplu Konut İdaresi Başkanlığının rehinle temin edilmiş alacaklarının takibinde hangi yollara başvurulabilir?\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Rehnin paraya çevrilmesi veya haciz'],
  ['Yalnızca rehnin paraya çevrilmesi', 'Yalnızca haciz', 'Yalnızca iflas', 'Rehnin paraya çevrilmesi veya iflas', 'Yalnızca kambiyo senetlerine özgü haciz'],
  'Kanun m. 45/2 uyarınca bu alacakların takibinde rehnin paraya çevrilmesi yoluyla takip yapılabileceği gibi haciz yoluna da başvurulabilir. Genel kural olan yalnız rehin yoluyla takip zorunluluğu bu alacaklar için uygulanmaz.')

s('orta', 'madde', [('47', (0,))],
  '**' + K + ' Devletin bir akitten veya haksız fiilden doğan alacaklarının takibinde hangi hükümler uygulanır?**',
  ['Bu Kanunun hükümleri'],
  ['6183 sayılı Kanunun hükümleri', 'Yalnızca vergi usul hükümleri', 'Yalnızca iflas hükümleri', 'Genel bütçe kanunu hükümleri', 'İdari yargılama usulü hükümleri'],
  'Kanun m. 47 uyarınca para cezası ve diğer kamu alacaklarının takibi hakkındaki kanunlar saklıdır; ancak Devletin bir akitten veya haksız fiilden doğan alacakları hakkında bu Kanunun hükümleri uygulanır.')

# ---- Yetki, gece/tatil, talik (m.50-57) ----
s('orta', 'madde', [('50', (1, 2))],
  '**' + K + ' para borcuna ilişkin takipte yetki itirazı ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Esas hakkındaki itirazla birlikte yapılır; icra mahkemesi önce yetki meselesini kesin olarak karara bağlar.'],
  ['Esastan ayrı olarak yapılır; icra müdürü karar verir.', 'Esas hakkındaki itirazdan sonra yapılır; ticaret mahkemesi karar verir.', 'Yalnızca ödeme emrinin tebliğinden önce yapılabilir.', 'Esas hakkındaki itirazla birlikte yapılır; icra müdürü kesin karar verir.', 'Yetki itirazı ancak istinaf aşamasında ileri sürülebilir.'],
  'Kanun m. 50/2 uyarınca yetki itirazı esas hakkındaki itirazla birlikte yapılır ve icra mahkemesi tarafından önce yetki meselesi incelenip kesin olarak karara bağlanır.')

s('orta', 'madde', [('50', (1,))],
  '**' + K + ' para veya teminat borcu için takipte, Hukuk Usulü Muhakemeleri Kanunundaki yetki kurallarına ek olarak hangi icra dairesi de takibe yetkilidir?**',
  ['Takibe esas olan akdin yapıldığı yerdeki icra dairesi'],
  ['Alacaklının vekilinin bürosunun bulunduğu yerdeki icra dairesi', 'Borçlunun malının bulunduğu yerdeki icra dairesi', 'Senedin ibraz edildiği yerdeki icra dairesi', 'Alacaklının nüfusa kayıtlı olduğu yerdeki icra dairesi', 'Ödeme emrinin tebliğ edildiği yerdeki icra dairesi'],
  'Kanun m. 50/1 uyarınca HMK yetki hükümleri kıyasen uygulanır; ayrıca takibe esas olan akdin yapıldığı yerdeki icra dairesi de takibe yetkilidir.')

s('orta', 'madde', [('51', (1, 2))],
  '**' + K + ' aşağıdakilerden hangileri takip muamelelerinin yapılabileceği hâllerdendir?**',
  ['Gece iş görülen yerlerde hasılat haczi', 'Tatil günlerinde haciz ve tebligat yapılması', 'Borçlunun mal kaçırdığı anlaşıldığında gece vakti haciz yapılması'],
  ['Gece vakti olağan tebligat yapılması', 'İcrası talik edilmiş borçluya karşı takip muamelesi', 'Konkordato mühleti verilmiş borçluya karşı haciz yapılması', 'Gece vakti mal kaçırma şüphesi olmaksızın ev haczi', 'Gün batımından iki saat sonra olağan haciz yapılması'],
  'Kanun m. 51/1 uyarınca gece vakti ve tatil günlerinde takip muameleleri yapılamaz; ancak gece iş görülen yerlerde hasılat haczi, tatil günlerinde haciz ve tebligat ve mal kaçırma hâlinde gece haciz caizdir. m. 51/2 uyarınca icrası talik edilen veya konkordato mühleti verilen borçluya karşı takip muamelesi yapılamaz.')

s('zor', 'madde', [('52', (0,))],
  '**' + K + ' borçlunun eşi veya usul ya da füruundan biri öldüğünde borçlu aleyhindeki takip ne kadar süreyle talik olunur?**',
  ['Ölüm günü ile birlikte üç gün'],
  ['Ölüm gününden sonra yedi gün', 'Ölüm günü ile birlikte on beş gün', 'Ölüm günü ile birlikte bir ay', 'Ölüm gününden sonra üç gün', 'Cenaze işlemleri tamamlanana kadar', 'Ölüm günü ile birlikte beş gün'],
  'Kanun m. 52 uyarınca karısı veya kocası ve kan ya da sıhriyet itibariyle usul veya füruundan birisi ölen borçlu aleyhindeki takip, ölüm günü ile beraber üç gün için talik olunur.')

s('zor', 'vaka', [('52', (0,)), ('53', (0,))],
  'Borçlu, kardeşinin vefat ettiğini bildirerek takibin talik edilmesini istemiştir.\n**Kanuna göre bu talep bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Kardeşin ölümü m. 52 kapsamında olmadığından talik gerekmez.'],
  ['Takip ölüm günü ile birlikte üç gün talik edilir.', 'Takip yedi gün talik edilir.', 'Takip cenaze işlemleri bitene kadar talik edilir.', 'İcra mahkemesi talik kararı vermek zorundadır.', 'Takip bir ay süreyle talik edilir.'],
  'Kanun m. 52 yalnızca eş ile kan veya sıhriyet bakımından usul ve füruun ölümünde üç günlük talik öngörür; kardeş bu sayılanlar arasında yer almaz.')

s('zor', 'madde', [('53', (1, 2))],
  K + ' icra takibi sırasında borçlu ölmüş, tereke henüz taksim edilmemiş ve resmî tasfiyeye tabi tutulmamıştır.\n**Bu takibin mirasçıya karşı devam edebilmesi hangi yollarla mümkündür?**',
  ['Rehnin paraya çevrilmesi veya haciz yoluyla'],
  ['Yalnızca iflas yoluyla', 'Haciz veya iflas yoluyla', 'Rehin veya iflas yoluyla', 'Yalnızca kambiyo yoluyla', 'Yalnızca hapisle tazyik yoluyla'],
  'Kanun m. 53/3 uyarınca terekeye karşı devam eden takibin mirasçıya karşı devamı ancak rehnin paraya çevrilmesi veya haciz yollarıyla mümkündür.')

s('orta', 'vaka', [('54', (1, 2))],
  'Temsilcisi bulunmayan tutuklu bir borçlu aleyhine takip yürütülmektedir.\n**Kanuna göre icra memurunun yapacağı işlem aşağıdakilerden hangisidir?**',
  ['Temsilci tayini için süre verir; bildirilmezse takibe devam olunur.'],
  ['Tutukluluk süresince takip tamamen durur.', 'Derhal kayyım atar.', 'Takibi tahliyeye kadar talik eder.', 'Haciz yapılmasına izin vermez.', 'Borçlu adına yedi gün içinde ilan yaptırır.'],
  'Kanun m. 54 uyarınca mümessili olmayan tutuklu veya hükümlü için icra memuru temsilci tayini amacıyla münasip bir mühlet verir; süre içinde bildirilmezse takibe devam olunur. Mal kaçırma ihtimalinde mühlet içinde de haciz yapılabilir.')

s('orta', 'madde', [('55', (1, 2))],
  '**' + K + ' borçlunun mümessil tayin edemeyecek derecede ağır hastalığı nedeniyle takibin talikine ilişkin aşağıdakilerden hangisi doğrudur?**',
  ['Ağır hastalığın resmî belge ile belgelenmesi gerekir.'],
  ['Tanık beyanı yeterlidir.', 'Borçlunun beyanı yeterlidir.', 'İcra mahkemesi kararı şarttır.', 'Noter tasdikli dilekçe yeterlidir.', 'Alacaklının muvafakati şarttır.'],
  'Kanun m. 55 uyarınca takip, ağır hastalık hâlinde icra memurluğunca talik olunabilir; ağır hastalığın resmî belge ile tahakkuku lazımdır. Mal kaçırma ihtimalinde hastalık sırasında da haciz yapılabilir.')

s('akademik', 'vaka', [('56', (1,))],
  'Takip talik edilmiştir ve borçlunun itiraz süresinin son günü talik gününe rastlamaktadır.\n**Kanuna göre süre bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Süre, talikin bitiminden sonra bir gün daha uzar.'],
  ['Süre talik süresince durur ve talik bitince kaldığı yerden işler.', 'Süre talik başladığında yeniden başlar.', 'Süre kendiliğinden sona erer.', 'Süre bir hafta uzar.', 'Süre iki gün uzar.'],
  'Kanun m. 56 uyarınca takip talikleri esnasında müddetlerin cereyanı durmaz; müddetin nihayeti bir talik gününe rastlarsa müddet talikin bitiminden sonra bir gün daha uzar.')

# ---- Takip talebi, ödeme emri (m.58-61) ----
s('kolay', 'madde', [('58', (1,))],
  '**' + K + ' takip talebi aşağıdaki şekillerden hangileriyle yapılabilir?**',
  ['Yazılı olarak', 'Sözlü olarak', 'Elektronik ortamda'],
  ['Yalnızca noter aracılığıyla', 'Yalnızca vekil eliyle yazılı olarak', 'Telgrafla', 'Yalnızca elektronik imzayla', 'Yalnızca icra mahkemesi onayıyla', 'Yalnızca harç makbuzu ibraz ederek'],
  'Kanun m. 58/1 uyarınca takip talebi icra dairesine yazılı veya sözlü olarak ya da elektronik ortamda yapılır.')

s('orta', 'madde', [('58', (3, 6, 7, 8))],
  '**' + K + ' takip talebinde aşağıdakilerden hangileri gösterilir?**',
  ['Takip yollarından hangisinin seçildiği', 'Senet, senet yoksa borcun sebebi', 'Faizli alacaklarda faizin işlemeye başladığı gün'],
  ['Borçlunun mal beyanı', 'Borçlunun gelir durumuna ilişkin belge', 'Haczedilecek malın cinsi', 'Alacaklının tanık listesi', 'Borçlunun ödeme gücüne ilişkin rapor', 'Borçlunun sabıka kaydı'],
  'Kanun m. 58/2 uyarınca talepte alacaklı ve borçlunun kimlik ve adres bilgileri, alacağın veya teminatın tutarı ve faizin işlemeye başladığı gün, senet veya borcun sebebi ve seçilen takip yolu gösterilir. Mal beyanı ise ödeme emrinden sonra borçludan istenir.')

s('orta', 'madde', [('58', (9,))],
  '**' + K + ' alacak bir belgeye dayanıyorsa takip talebi anında icra dairesine ne tevdi edilmelidir?**',
  ['Belgenin aslı veya tasdikli, borçlu sayısından bir fazla örneği'],
  ['Yalnızca belgenin fotokopisi', 'Belgenin borçlu sayısı kadar noter onaylı örneği', 'Belgenin aslı ve iki örneği', 'Belge ibrazı gerekmez, beyan yeterlidir', 'Belgenin yalnızca tercümesi'],
  'Kanun m. 58 uyarınca alacak belgeye dayanıyorsa belgenin aslının veya alacaklı ya da mümessili tarafından tasdik edilmiş, borçlu sayısından bir fazla örneğinin takip talebi anında icra dairesine tevdii mecburidir.')

s('zor', 'vaka', [('58', (3,))],
  'Yabancı bir memlekette oturan alacaklı, takip talebinde Türkiye’de göstereceği bir yerleşim yeri bildirememiştir.\n**Kanuna göre alacaklının yerleşim yeri nasıl kabul edilir?**',
  ['İcra dairesinin bulunduğu yer yerleşim yeri sayılır.'],
  ['Takip talebi kabul edilmez.', 'Konsolosluğun bulunduğu yer yerleşim yeri sayılır.', 'Borçlunun yerleşim yeri esas alınır.', 'İcra mahkemesi bir yerleşim yeri tayin eder.', 'Alacaklıya tebligat yapılmaz.'],
  'Kanun m. 58/2-1 uyarınca alacaklı yabancı memlekette oturuyorsa Türkiye’de göstereceği yerleşim yeri takip talebinde yazılır; yerleşim yeri gösteremezse icra dairesinin bulunduğu yer yerleşim yeri sayılır.')

s('orta', 'madde', [('59', (1,))],
  '**' + K + ' alacaklı, takip talebinde bulunurken avans olarak peşinen aşağıdakilerden hangilerini öder?**',
  ['Yapılmasını talep ettiği muamelenin masrafını', 'Borçlunun 62. maddeye göre yapabileceği itirazın kendisine tebliğ masrafını'],
  ['Borcun yüzde onunu', 'İcra inkâr tazminatını', 'Haciz masraflarının tamamını', 'Borçlunun mal beyanına ilişkin masrafı', 'Satış giderlerinin tamamını', 'Yediemin ücretini'],
  'Kanun m. 59/1 uyarınca takip masrafları borçluya aittir; alacaklı ise yapılmasını talep ettiği muamelenin masrafını ve takip talebinde bulunurken borçlunun m. 62’ye göre yapabileceği itirazın kendisine tebliğ masrafını avans olarak peşinen öder.')

s('kolay', 'madde', [('60', (1,))],
  '**' + K + ' icra müdürü takip talebinin kanunda öngörülen şartları taşımadığına karar verirse bu karar nasıl işlem görür?**',
  ['Karar tutanağa yazılır.'],
  ['Karar alacaklıya ilanen bildirilir.', 'Talep re’sen icra mahkemesine gönderilir.', 'Alacaklıdan yeni avans istenir.', 'Talep icra savcılığına iletilir.', 'Talep kendiliğinden itiraz sayılır.'],
  'Kanun m. 60/1 uyarınca icra müdürü talebin şartları taşıdığına karar verirse ödeme emri düzenler; talebin kabul edilmemesi hâlinde verilen karar tutanağa yazılır.')

s('orta', 'madde', [('60', (4, 12))],
  K + ' ödeme emrinde borcun ve masrafların - - - - içinde ödenmesi ihtar edilir ve ödeme emri - - - - nüsha olarak düzenlenir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['yedi gün - iki'],
  ['on gün - iki', 'beş gün - iki', 'yedi gün - üç', 'on beş gün - üç', 'yedi gün - bir', 'üç gün - iki'],
  'Kanun m. 60 uyarınca ödeme emrinde borcun yedi gün içinde ödenmesi ihtar edilir; ödeme emri iki nüsha olarak düzenlenir, biri borçluya gönderilir, diğeri icra dosyasına konulur.')

s('orta', 'madde', [('60', (12,))],
  '**' + K + ' ödeme emri nüshaları arasında fark bulunduğunda hangi nüsha muteber sayılır?**',
  ['Borçluya gönderilen nüsha'],
  ['Alacaklıya verilen tasdikli nüsha', 'İcra dosyasındaki nüsha', 'İcra müdürünün belirlediği nüsha', 'İcra mahkemesince seçilen nüsha', 'Alacaklı vekilinin sunduğu nüsha'],
  'Kanun m. 60 uyarınca nüshalar arasında fark bulunduğu takdirde borçludaki nüsha muteber sayılır.')

s('zor', 'madde', [('60', (3, 4, 5, 9, 10))],
  '**' + K + ' ödeme emrinin ihtiva ettiği ihtarlar arasında aşağıdakilerden hangileri yer alır?**',
  ['Senet altındaki imza kendisine ait değilse yedi gün içinde bunun ayrıca ve açıkça bildirilmesi', 'Borç ödenmez veya itiraz olunmazsa cebri icraya devam edileceği', 'İtiraz etmezse mal beyanında bulunması ve bulunmazsa hapisle tazyik olunacağı'],
  ['Ödenmezse iflasın ilan edileceği', 'Yurt dışına çıkış yasağı konulacağı', 'Maaşının doğrudan haczedileceği', 'Alacaklının ayrıca dava açacağı', 'Bütün mallarına ihtiyati haciz konulacağı', 'Borçlunun tutuklanacağı'],
  'Kanun m. 60 uyarınca ödeme emri; borcun yedi gün içinde ödenmesi, imza itirazının ayrıca ve açıkça bildirilmesi, mal beyanı ve hapisle tazyik ihtarı ile borç ödenmez veya itiraz olunmazsa cebri icraya devam edileceği beyanını içerir. Diğer ihtarlar ödeme emrinde yer almaz.')

s('kolay', 'madde', [('61', (1,))],
  '**' + K + ' ödeme emri, takip talebinden itibaren en geç kaç gün içinde borçluya tebliğe gönderilir?**',
  ['Üç gün'],
  ['Yedi gün', 'Bir gün', 'Beş gün', 'On gün', 'İki gün', 'On beş gün'],
  'Kanun m. 61/1 uyarınca ödeme emri borçluya takip talebinden itibaren nihayet üç gün içinde tebliğe gönderilir.')

s('orta', 'vaka', [('61', (2,))],
  'Müşterek borçlu olan iki kişi aynı anda takip edilmektedir ve bir mümessil tarafından temsil edilmemektedirler.\n**Bu durumda ödeme emri nasıl tebliğ edilir?**',
  ['Her birine ayrı ayrı tebliğ edilir.'],
  ['Yalnızca birine tebliğ edilmesi yeterlidir.', 'Alacaklının seçtiği borçluya tebliğ edilir.', 'İlanen tek bir tebligat yapılır.', 'Birine tebliğ edilip diğerine bilgi verilir.', 'İcra müdürünün belirlediği borçluya tebliğ edilir.'],
  'Kanun m. 61/2 uyarınca müşterek borçlular aynı zamanda takip ediliyorsa, hepsinin veya bir kısmının bir mümessil tarafından temsil edilmesi hâli müstesna olmak üzere her birine ayrı ayrı ödeme emri tebliğ edilmesi lazımdır.')

s('dip', 'madde', [('61', (5,))],
  '**' + K + ' borçlu hakkında bir icra dairesinde ayrı günlerde birden fazla takip talebinde bulunulmuşsa ödeme emirlerinin tebliğe gönderilmesi bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Daha eski tarihli talepten önce yenisinin ödeme emri gönderilemez.'],
  ['Talep sırasına bakılmaksızın gönderilebilir.', 'Yeni talebin ödeme emri önce gönderilir.', 'Tüm ödeme emirleri tek bir ödeme emrinde birleştirilir.', 'Miktarı en yüksek olanın ödeme emri önce gönderilir.', 'Borçlunun seçtiği takibin ödeme emri önce gönderilir.'],
  'Kanun m. 61/5 uyarınca borçlu hakkında bir icra dairesinde ayrı ayrı günlerde birden ziyade takip talebinde bulunulmuşsa bunlardan hiçbirinde kendisinden daha eski olan talepten önce ödeme emri tebliğe gönderilemez.')

# ---- İtiraz (m.62-72) ----
s('kolay', 'madde', [('62', (1,))],
  '**' + K + ' borçlu, ödeme emrine itirazını kaç gün içinde icra dairesine bildirmek zorundadır?**',
  ['Ödeme emrinin tebliği tarihinden itibaren yedi gün'],
  ['Ödeme emrinin tebliği tarihinden itibaren üç gün', 'Ödeme emrinin tebliği tarihinden itibaren on beş gün', 'Ödeme emrinin tebliği tarihinden itibaren otuz gün', 'Ödeme emrinin tebliği tarihinden itibaren on gün', 'Takip talebi tarihinden itibaren yedi gün', 'Ödeme emrinin düzenlendiği tarihten itibaren yedi gün'],
  'Kanun m. 62/1 uyarınca itiraz etmek isteyen borçlu, itirazını ödeme emrinin tebliği tarihinden itibaren yedi gün içinde dilekçe ile veya sözlü olarak icra dairesine bildirmek zorundadır.')

s('orta', 'vaka', [('62', (1,))],
  'Borçlu, ödeme emrine itirazını takibi yapan icra dairesinin yetki çevresi dışındaki başka bir icra dairesine bildirmiştir.\n**Bu icra dairesinin yapması gereken işlem aşağıdakilerden hangisidir?**',
  ['Gereken masrafı alarak itirazı derhal yetkili icra dairesine göndermek'],
  ['İtirazı süre aşımı nedeniyle reddetmek', 'İtirazı kabul etmeyip borçluya iade etmek', 'İtirazı icra mahkemesine göndermek', 'İtirazı alacaklıya tebliğ edip takibi kendisi durdurmak', 'Borçludan yeniden dilekçe istemek'],
  'Kanun m. 62/1 uyarınca itiraz, takibi yapan icra dairesinden başka bir icra dairesine yapılırsa bu daire gereken masrafı itirazla birlikte alarak itirazı derhal yetkili icra dairesine gönderir; alınmayan masraftan memur şahsen sorumludur.')

s('orta', 'madde', [('62', (2,))],
  '**' + K + ' takibe itiraz edildiği alacaklıya hangi süre içinde ve nasıl bildirilir?**',
  ['Üç gün içinde bir muhtıra ile'],
  ['Yedi gün içinde ilanen', 'Üç gün içinde ilanen', 'Yedi gün içinde muhtıra ile', 'On beş gün içinde tebligatla', 'Aynı gün içinde sözlü olarak', 'On gün içinde elektronik posta ile'],
  'Kanun m. 62/2 uyarınca takibe itiraz edildiği, alacaklının yatırdığı avanstan karşılanmak suretiyle üç gün içinde bir muhtıra ile alacaklıya tebliğ edilir.')

s('zor', 'madde', [('62', (4,))],
  K + ' borcun bir kısmına itiraz eden borçlu, itirazında aşağıdakilerden hangisini açıkça göstermezse itiraz edilmemiş sayılır?\n**Buna göre doğru seçenek hangisidir?**',
  ['İtiraz ettiği kısmın cihetini ve miktarını'],
  ['İtirazın dayandığı delilleri', 'Kabul ettiği miktarın ödeme planını', 'Borcun zamanaşımına uğradığını', 'Alacaklının hakkına ilişkin hukuki sebebi', 'Yetkili mahkemenin adını', 'Yurt içi banka hesabını'],
  'Kanun m. 62/4 uyarınca borcun bir kısmına itiraz eden borçlunun o kısmın cihet ve miktarını açıkça göstermesi lazımdır; aksi takdirde itiraz edilmemiş sayılır.')

s('zor', 'vaka', [('62', (5,)), ('60', (5,))],
  'Borçlu, takibin dayandığı senetteki imzanın kendisine ait olmadığını itirazında ayrıca ve açıkça belirtmemiştir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['İcra takibi yönünden senetteki imzayı kabul etmiş sayılır.'],
  ['İmza inkârı sonradan icra mahkemesinde serbestçe ileri sürülebilir.', 'Senet hükümsüz sayılır.', 'Takip kendiliğinden durur.', 'İmza yönünden ispat yükü alacaklıya geçer.', 'İmza incelemesi için bilirkişi atanır.'],
  'Kanun m. 62/5 uyarınca takibin dayandığı senet altındaki imzayı reddeden borçlu bunu itirazında ayrıca ve açıkça beyan etmelidir; aksi takdirde icra takibi yönünden senetteki imzayı kabul etmiş sayılır. Aynı ihtar ödeme emrinde de yer alır (m. 60).')

s('orta', 'madde', [('63', (1,))],
  '**' + K + ' itirazın kaldırılması duruşmasında itiraz eden borçlunun itiraz sebepleri bakımından durumu aşağıdakilerden hangisidir?**',
  ['Senet metninden anlaşılanlar dışında sebepleri değiştiremez ve genişletemez.'],
  ['Sebeplerini serbestçe değiştirebilir ve genişletebilir.', 'Hâkimin izniyle sebeplerini genişletebilir.', 'Sebeplerini yalnızca bir defa değiştirebilir.', 'Alacaklının muvafakatiyle sebeplerini değiştirebilir.', 'Yeni sebep ileri süremez, ancak mevcutları genişletebilir.'],
  'Kanun m. 63 uyarınca itiraz eden borçlu, itirazın kaldırılması duruşmasında alacaklının dayandığı senet metninden anlaşılanlar dışında itiraz sebeplerini değiştiremez ve genişletemez.')

s('orta', 'madde', [('65', (2,))],
  '**' + K + ' kusuru olmaksızın bir mani sebebiyle süresi içinde itiraz edemeyen borçlu, maniin kalktığı günden itibaren kaç gün içinde mazeretini gösterir delillerle itirazını bildirmek zorundadır?**',
  ['Üç gün'],
  ['Yedi gün', 'Beş gün', 'On gün', 'On beş gün', 'İki gün', 'Otuz gün'],
  'Kanun m. 65/2 uyarınca borçlu, maniin kalktığı günden itibaren üç gün içinde mazeretini gösterir delillerle birlikte itiraz ve sebeplerini ve müstenidatını bildirmek zorundadır.')

s('orta', 'madde', [('65', (1,))],
  '**' + K + ' kusuru olmaksızın bir mani sebebiyle süresi içinde itiraz edemeyen borçlu, gecikmiş itirazını en geç hangi zamana kadar yapabilir?**',
  ['Paraya çevirme muamelesi bitinceye kadar'],
  ['Haciz konuluncaya kadar', 'Takibin kesinleşmesine kadar', 'Satış talebine kadar', 'Ödeme emrinin tebliğinden itibaren otuz güne kadar', 'İtirazın iptali davasının açılmasına kadar'],
  'Kanun m. 65/1 uyarınca borçlu kusuru olmaksızın bir mani sebebiyle müddeti içinde itiraz edememişse paraya çevirme muamelesi bitinceye kadar itiraz edebilir.')

s('zor', 'madde', [('65', (5,))],
  K + ' gecikmiş itiraz nedeniyle mazeretin kabul edilmesi hâlinde, daha önce borçlunun mallarına haciz konulmuşsa alacaklı, kararın tefhim veya tebliğinden itibaren - - - - içinde itirazın kaldırılmasını istemez veya mahkemeye başvurmazsa haciz - - - - .\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['yedi gün - kalkar'],
  ['üç gün - kalkar', 'on gün - kalkar', 'yedi gün - devam eder', 'on beş gün - kalkar', 'yedi gün - muvakkat hâle gelir', 'bir ay - kalkar'],
  'Kanun m. 65/5 uyarınca daha önce haciz konulmuşsa mazeretin kabulü kararının tefhim veya tebliğinden itibaren alacaklı yedi gün içinde itirazın kaldırılmasını istemez veya m. 67’ye göre başvurmazsa haciz kalkar.')

s('kolay', 'madde', [('66', (1,))],
  '**' + K + ' borçlu borcun yalnız bir kısmına itirazda bulunmuşsa takibe hangi miktar için devam olunur?**',
  ['Kabul ettiği miktar için'],
  ['Alacağın tamamı için', 'İtiraz ettiği miktar için', 'Alacağın yarısı için', 'Alacaklının talep ettiği miktar için', 'Alacağın hiçbir kısmı için'],
  'Kanun m. 66/1 uyarınca müddeti içinde yapılan itiraz takibi durdurur; borçlu borcun yalnız bir kısmına itiraz etmişse takibe kabul ettiği miktar için devam olunur.')

s('orta', 'vaka', [('66', (1,))],
  'Borçlu ödeme emrine süresi içinde itiraz etmiştir. Alacaklı bunun üzerine hemen haciz talep etmektedir.\n**Bu talep bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Süresinde yapılan itiraz takibi durdurduğundan haciz istenemez.'],
  ['İtiraz yalnızca ödeme süresini uzatır, haciz istenebilir.', 'Haciz talebi icra müdürünce kabul edilir.', 'İtiraz takibi yalnızca satış aşamasına kadar durdurur.', 'İtiraz alacaklıya tebliğ edilene kadar takip durur.', 'İtirazın teminatla ileri sürülmüş olması gerekir.'],
  'Kanun m. 66/1 uyarınca müddeti içinde yapılan itiraz takibi durdurur; takibin devamı için itirazın iptali veya kaldırılması gerekir.')

s('orta', 'madde', [('67', (1, 2))],
  K + ' takip talebine itiraz edilen alacaklı, itirazın tebliği tarihinden itibaren - - - - içinde mahkemeye başvurarak itirazın iptalini dava edebilir; borçlunun itirazının haksızlığına karar verilirse borçlu, hükmolunan meblağın yüzde - - - - aşağı olmamak üzere tazminata mahkûm edilir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['bir yıl - yirmisinden'],
  ['altı ay - yirmisinden', 'bir yıl - onundan', 'bir yıl - on beşinden', 'altı ay - onundan', 'üç ay - yirmisinden', 'bir yıl - kırkından'],
  'Kanun m. 67 uyarınca itirazın iptali davası itirazın tebliğinden itibaren bir yıl içinde açılır; itirazı haksız çıkan borçlu (veya takibinde haksız ve kötü niyetli alacaklı) diğer tarafın talebi üzerine hükmolunan meblağın yüzde yirmisinden aşağı olmamak üzere tazminata mahkûm edilir.')

s('akademik', 'vaka', [('67', (4,))],
  'Alacaklı, itirazın iptali davasını kanunda öngörülen süreyi geçirdikten sonra açmak istemektedir.\n**Alacaklının hukuki durumu aşağıdakilerden hangisidir?**',
  ['Alacağını genel hükümler dairesinde dava etme hakkı saklıdır.'],
  ['Alacak hakkı tamamen düşer.', 'Aynı alacak için bir daha takip yapılamaz ve dava açılamaz.', 'Yalnızca icra mahkemesine başvurabilir.', 'Dava hakkını yitirir ancak haciz isteyebilir.', 'İtiraz kesin olarak kaldırılmış sayılır.'],
  'Kanun m. 67/4 uyarınca itirazın iptali süresini geçiren alacaklının umumi hükümler dairesinde alacağını dava etmek hakkı saklıdır.')

s('zor', 'madde', [('67', (3,))],
  '**' + K + ' itiraz eden borçlunun veli, vasi veya mirasçı olması hâlinde borçlu hakkında tazminat hükmolunması hangi şarta bağlıdır?**',
  ['Kötü niyetin sübutuna'],
  ['İtirazın haksızlığının tespitine', 'Alacaklının talebine', 'Borcun kabul edilmesine', 'Ödeme emrinin tebliğine', 'Teminat gösterilmesine'],
  'Kanun m. 67/3 uyarınca itiraz eden veli, vasi veya mirasçı ise borçlu hakkında tazminat hükmolunması kötü niyetin sübutuna bağlıdır.')

s('orta', 'madde', [('68', (1,))],
  '**' + K + ' alacaklı, itirazın kesin olarak kaldırılmasını itirazın tebliğinden itibaren altı ay içinde istemediği takdirde hangi sonuç doğar?**',
  ['Yeniden ilamsız takip yapılamaz.'],
  ['Yeniden ilamsız takip yapılabilir.', 'Alacak zamanaşımına uğrar.', 'Takip kendiliğinden kesinleşir.', 'Alacaklı üç ay ek süre isteyebilir.', 'İtirazın iptali davası açma hakkı sona erer.'],
  'Kanun m. 68/1 uyarınca bu süre içerisinde itirazın kaldırılması istenmediği takdirde yeniden ilamsız takip yapılamaz.')

s('zor', 'madde', [('68', (1,))],
  '**' + K + ' alacaklı, takibi hangi belgeye dayanıyorsa itirazın kesin olarak kaldırılmasını isteyebilir?**',
  ['İmzası ikrar edilen borç ikrarını içeren senet', 'Noterlikçe tasdik edilen borç ikrarını içeren senet', 'Yetkili makamların usulüne göre verdiği makbuz veya belge'],
  ['Alacaklının kendi defter kayıtları', 'Tanık beyanı', 'Taraflar arasındaki yazışma örnekleri', 'Alacaklının tek taraflı düzenlediği ihtarname', 'İmzasız hesap özeti', 'Özel kişiler arasında düzenlenmiş imzasız makbuz'],
  'Kanun m. 68/1 uyarınca takibi imzası ikrar veya noterlikçe tasdik edilen borç ikrarını içeren bir senede ya da resmî dairelerin veya yetkili makamların yetkileri dahilinde ve usulüne göre verdikleri makbuz veya belgeye dayanan alacaklı itirazın kesin olarak kaldırılmasını isteyebilir.')

s('akademik', 'vaka', [('68', (5,))],
  'İtirazın kesin kaldırılması aşamasında borçlunun gösterdiği belge altındaki imzayı alacaklı inkâr etmiş, hâkim yaptığı inceleme sonunda imzanın alacaklıya ait olduğuna kanaat getirmiştir.\n**Alacaklı hakkında hangi karar verilir?**',
  ['Belgenin ilgili olduğu değerin yüzde onu oranında para cezası'],
  ['Alacağın yüzde yirmisi oranında para cezası', 'Alacağın yüzde beşi oranında para cezası', 'Alacağın yüzde on beşi oranında para cezası', 'Üç aya kadar hapis cezası', 'Cezaya hükmedilmeksizin yalnızca yargılama gideri'],
  'Kanun m. 68/5 uyarınca imzanın alacaklıya ait olduğuna kanaat getiren hâkim, alacaklının talebini reddeder ve alacaklıyı belgenin ilgili olduğu değer veya miktarın yüzde onu oranında para cezasına mahkûm eder.')

s('orta', 'madde', [('68/a', (1,))],
  '**' + K + ' takibin dayandığı özel senetteki imza itiraz sırasında reddedilmişse alacaklı, itirazın geçici olarak kaldırılmasını itirazın tebliğinden itibaren ne kadar süre içinde isteyebilir?**',
  ['Altı ay'],
  ['Bir yıl', 'Üç ay', 'Yedi gün', 'On beş gün', 'Bir ay', 'İki yıl'],
  'Kanun m. 68/a-1 uyarınca takibin dayandığı senet özel olup imza itiraz sırasında reddedilmişse alacaklı itirazın tebliğinden itibaren altı ay içinde itirazın geçici olarak kaldırılmasını isteyebilir.')

s('akademik', 'vaka', [('68/a', (2, 5))],
  'Senet altındaki imzayı reddeden borçlu, imza incelemesi duruşmasına mazeretsiz katılmamıştır. Duruşma günü davetiyede borçlunun gelmemesinin sonuçları da yazılıdır.\n**İcra mahkemesi ne karar verir?**',
  ['İtirazı geçici olarak kaldırır ve alacağın yüzde onu oranında para cezasına hükmeder.'],
  ['Borçluyu zorla getirtmek için duruşmayı erteler.', 'İtirazı kesin olarak kaldırır.', 'İtirazı reddeder ve yüzde yirmi tazminata hükmeder.', 'Takibi iptal eder.', 'Borçlu hakkında hapis cezası verir.'],
  'Kanun m. 68/a-2 ve 5 uyarınca borçlu, mazeretini önceden bildirip belgelemediği sürece duruşmada bizzat bulunmak zorundadır. Mazeretsiz gelmezse ve davetiyede bu husus yazılıysa başka cihet incelenmeksizin itiraz muvakkaten kaldırılır ve borçlu alacağın yüzde onu oranında para cezasına mahkûm edilir.')

s('akademik', 'capraz-madde', [('68', (5, 7)), ('68/a', (6, 8))],
  K + ' itirazın kaldırılmasına ilişkin;\nI. İtirazın geçici kaldırılmasında imzanın borçluya ait olduğuna karar verilirse borçlu alacağın yüzde onu oranında para cezasına mahkûm edilir.\nII. İtirazın kesin kaldırılmasında imza alacaklıya ait çıkarsa alacaklı belgedeki değerin yüzde yirmisi oranında para cezasına mahkûm edilir.\nIII. İtirazın kaldırılması talebinin esasa ilişkin nedenlerle kabulü veya reddi hâlinde diğer tarafın talebi üzerine yüzde yirmiden aşağı olmamak üzere tazminata hükmolunur.\n**numaralanmış yargılar doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?**',
  ['D Y D'],
  ['D D D', 'Y D D', 'D D Y', 'Y Y D', 'D Y Y', 'Y D Y'],
  'm. 68/a-6 gereği geçici kaldırmada imza borçluya aitse yüzde on para cezası verilir (I doğru). m. 68/5 gereği kesin kaldırmada imza alacaklıya aitse para cezası yüzde yirmi değil yüzde ondur (II yanlış). m. 68/7 ve m. 68/a-8 gereği tazminat yüzde yirmiden aşağı olamaz (III doğru).')

s('dip', 'vaka', [('68/a', (7,))],
  'Borçlu, daha önce reddettiği imzayı itirazın kaldırılması duruşmasında, alacaklının senedin aslını ibraz ettiği celsede kabul etmiştir.\n**Borçlu bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Para cezası hükmolunmaz ve yargılama giderleri yüklenmez.'],
  ['Yüzde on para cezasına mahkûm edilir.', 'Yüzde yirmi tazminata mahkûm edilir.', 'İtiraz kesin olarak kaldırılır ve ceza verilir.', 'Yargılama giderlerinin iki katını öder.', 'İmza incelemesi yeniden yapılır.'],
  'Kanun m. 68/a-7 uyarınca borçlu inkâr ettiği imzayı en geç alacaklının senedin aslını ibraz ettiği celsede kabul ederse hakkında para cezası hükmolunmaz ve yargılama giderleri yüklenmez; kötü niyetle takibe sebebiyet vermişse yargılama giderlerinden sorumlu olur.')

s('dip', 'madde', [('68/b', (1, 2))],
  K + ' cari hesap veya kredi şeklinde işleyen kredilerde krediyi kullandıran taraf, dönemleri takip eden - - - - içinde noter aracılığıyla hesap özeti göndermek zorundadır; krediyi kullanan taraf hesap özetine alındığından itibaren - - - - içinde itiraz etmezse özetin gerçeğe aykırılığını ancak borcunu ödedikten sonra dava edebilir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['on beş gün - bir ay'],
  ['yedi gün - bir ay', 'on beş gün - on beş gün', 'otuz gün - bir ay', 'on beş gün - yedi gün', 'on gün - iki ay', 'on beş gün - üç ay'],
  'Kanun m. 68/b uyarınca hesap özeti dönemi takip eden on beş gün içinde noter aracılığıyla gönderilir; krediyi kullanan taraf, özetin alındığından itibaren bir ay içinde itiraz etmezse gerçeğe aykırılığı ancak borcunu ödedikten sonra dava edebilir.')

s('orta', 'madde', [('69', (2,))],
  K + ' itirazın muvakkaten kaldırılması kararının tefhim veya tebliğinden itibaren - - - - içinde borçtan kurtulma davası açılabilir; davanın dinlenebilmesi için borçlunun dava konusu alacağın yüzde - - - - ilk duruşma gününe kadar depo etmesi şarttır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['yedi gün - on beşini'],
  ['on gün - on beşini', 'yedi gün - onunu', 'yedi gün - yirmisini', 'on beş gün - on beşini', 'otuz gün - yirmisini', 'üç gün - onunu'],
  'Kanun m. 69/2 uyarınca borçlu yedi gün içinde borçtan kurtulma davası açabilir; davanın dinlenebilmesi için dava konusu alacağın yüzde 15’ini ilk duruşma gününe kadar mahkeme veznesine nakden depo etmesi (veya eşdeğer teminat vermesi) şarttır.')

s('orta', 'vaka', [('69', (1,))],
  'İtirazın muvakkaten kaldırılmasına karar verilmiştir ve ödeme emrindeki süre geçmiştir.\n**Alacaklının talebi üzerine borçlunun mallarına hangi haciz konulur?**',
  ['Muvakkat haciz'],
  ['Kesin haciz', 'İhtiyati haciz', 'Rehnin paraya çevrilmesi haczi', 'Hapisle tazyik', 'Satışa hazır haciz'],
  'Kanun m. 69/1 uyarınca itirazın muvakkaten kaldırılmasına karar verilir ve ödeme emrindeki süre geçmişse alacaklının talebiyle borçlunun malları üzerine muvakkat haciz konur.')

s('orta', 'vaka', [('71', (1,))],
  'Takip kesinleştikten sonra borçlu, borcunu ödediğini ispatlamak ve takibin iptalini istemek istemektedir.\n**Borçlu hangi belge ile hangi merciden bu talepte bulunabilir?**',
  ['Noterden tasdikli veya imzası ikrar edilmiş belge ile icra mahkemesinden'],
  ['Tanık beyanı ile icra müdüründen', 'Adi yazılı belge ile icra müdüründen', 'Makbuz fotokopisi ile asliye hukuk mahkemesinden', 'Yeminle icra müdüründen', 'Banka dekontu ile icra dairesinden'],
  'Kanun m. 71/1 uyarınca takibin kesinleşmesinden sonraki devrede borcun ve ferilerinin itfa edildiğini veya alacaklının mühlet verdiğini noterden tasdikli veya imzası ikrar edilmiş bir belge ile ispat eden borçlu, takibin iptalini veya talikini her zaman icra mahkemesinden isteyebilir.')

s('orta', 'madde', [('72', (2,))],
  '**' + K + ' icra takibinden önce açılan menfi tespit davasında, takibin durdurulmasına ilişkin ihtiyati tedbir kararı verilebilmesi için alacağın en az yüzde kaçı oranında teminat gösterilmelidir?**',
  ['Yüzde on beş'],
  ['Yüzde on', 'Yüzde yirmi', 'Yüzde beş', 'Yüzde otuz', 'Yüzde elli', 'Yüzde yüz'],
  'Kanun m. 72/2 uyarınca icra takibinden önce açılan menfi tespit davasına bakan mahkeme, talep üzerine alacağın yüzde onbeşinden aşağı olmamak üzere gösterilecek teminat karşılığında icra takibinin durdurulması hakkında ihtiyati tedbir kararı verebilir.')

s('zor', 'vaka', [('72', (3,))],
  'Borçlu, icra takibi başladıktan sonra menfi tespit davası açmıştır.\n**Borçlunun mahkemeden ihtiyati tedbir yoluyla isteyebileceği tedbir aşağıdakilerden hangisidir?**',
  ['Teminat karşılığında icra veznesindeki paranın alacaklıya verilmemesi'],
  ['Teminat karşılığında takibin tamamen durdurulması', 'Haczedilen malların satışının durdurulması', 'Ödeme emrinin geri alınması', 'Alacaklının tüm mallarına tedbir konulması', 'Takibin iptal edilmesi'],
  'Kanun m. 72/3 uyarınca icra takibinden sonra açılan menfi tespit davasında ihtiyati tedbir yoluyla takibin durdurulmasına karar verilemez; borçlu ancak teminat karşılığında icra veznesindeki paranın alacaklıya verilmemesini isteyebilir.')

s('orta', 'madde', [('72', (6,))],
  '**' + K + ' takibe itiraz etmemiş veya itirazı kaldırılmış olması yüzünden borçlu olmadığı parayı ödemek zorunda kalan kişi, ödediği tarihten itibaren ne kadar süre içinde istirdat davası açabilir?**',
  ['Bir yıl'],
  ['Altı ay', 'İki yıl', 'Beş yıl', 'On yıl', 'Yedi gün', 'Otuz gün'],
  'Kanun m. 72/7 uyarınca borçlu olmadığı bir parayı tamamen ödemek zorunda kalan kişi, ödediği tarihten itibaren bir yıl içinde genel hükümler dairesinde mahkemeye başvurarak paranın geri alınmasını isteyebilir.')

s('zor', 'madde', [('72', (4,))],
  K + ' menfi tespit davası borçlu lehine sonuçlanır ve takibin haksız ve kötü niyetli olduğu anlaşılırsa borçlunun dava sebebiyle uğradığı zarar alacaklıdan tahsil edilir.\n**Takdir edilecek zarar, takip konusu alacağın en az yüzde kaçı olabilir?**',
  ['Yüzde yirmi'],
  ['Yüzde on', 'Yüzde on beş', 'Yüzde otuz', 'Yüzde beş', 'Yüzde elli', 'Yüzde yüz'],
  'Kanun m. 72/5 uyarınca takdir edilecek zarar, haksızlığı anlaşılan takip konusu alacağın yüzde yirmisinden aşağı olamaz. Alacaklı lehine sonuçlanan davada ise ihtiyati tedbir nedeniyle doğan zarar için aynı oran m. 72/4’te yer alır.')

s('zor', 'madde', [('72', (8,))],
  '**' + K + ' menfi tespit ve istirdat davaları hangi mahkemede açılabilir?**',
  ['Takibi yapan icra dairesinin bulunduğu yer mahkemesi', 'Davalının yerleşim yeri mahkemesi'],
  ['Davacının nüfusa kayıtlı olduğu yer mahkemesi', 'Alacağın doğduğu yer icra mahkemesi', 'Borçlunun malının bulunduğu yer mahkemesi', 'Alacaklı vekilinin yerleşim yeri mahkemesi', 'Ödeme emrinin tebliğ edildiği yer mahkemesi'],
  'Kanun m. 72/8 uyarınca menfi tespit ve istirdat davaları takibi yapan icra dairesinin bulunduğu yer mahkemesinde açılabileceği gibi davalının yerleşim yeri mahkemesinde de açılabilir.')

# ---- Mal beyanı (m.74-77) ----
s('orta', 'madde', [('75', (1,)), ('76', (1,))],
  K + ' itirazının iptaline veya kaldırılmasına karar verilen borçlu, kararın tebliğinden itibaren - - - - içinde mal beyanında bulunmak zorundadır; mal beyanında bulunmayan borçlu beyanda bulununcaya kadar bir defaya mahsus olmak üzere en çok - - - - hapisle tazyik olunur.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['üç gün - üç ay'],
  ['yedi gün - üç ay', 'üç gün - altı ay', 'yedi gün - bir ay', 'üç gün - bir yıl', 'on beş gün - üç ay', 'beş gün - altı ay'],
  'Kanun m. 75/1 uyarınca borçlu kararın tebliğinden itibaren üç gün içinde mal beyanında bulunmak zorundadır; m. 76 uyarınca mal beyanında bulunmayan borçlu icra mahkemesi hâkimi tarafından bir defaya mahsus ve üç ayı geçmemek üzere hapisle tazyik olunur.')

s('orta', 'madde', [('76', (1,))],
  '**' + K + ' mal beyanında bulunmayan borçlunun hapisle tazyiki hangi merci tarafından ve kaç kez uygulanır?**',
  ['İcra mahkemesi hâkimi tarafından bir defaya mahsus'],
  ['İcra müdürü tarafından bir defaya mahsus', 'İcra mahkemesi hâkimi tarafından her talepte', 'Sulh ceza hâkimi tarafından bir defaya mahsus', 'Cumhuriyet savcısı tarafından iki defa', 'İcra müdürü tarafından üç defa'],
  'Kanun m. 76 uyarınca mal beyanında bulunmayan borçlu, alacaklının talebi üzerine beyanda bulununcaya kadar icra mahkemesi hâkimi tarafından bir defaya mahsus olmak üzere hapisle tazyik olunur ve bu hapis üç ayı geçemez.')

s('orta', 'madde', [('77', (0,))],
  '**' + K + ' icra dairesine verdiği beyanda malı olmadığını bildiren borçlu, sonradan kazandığı malları kaç gün içinde bildirmek zorundadır?**',
  ['Yedi gün'],
  ['Üç gün', 'On gün', 'On beş gün', 'Otuz gün', 'Bir ay', 'Bir yıl'],
  'Kanun m. 77 uyarınca malı olmadığını bildirmiş veya borcuna yetecek mal göstermemiş ya da beyandan imtina etmiş borçlu, sonradan kazandığı malları ve gelirindeki artışları yedi gün içinde icra dairesine bildirmek zorundadır.')

# ---- Haciz (m.78-99) ----
s('orta', 'madde', [('78', (2,))],
  '**' + K + ' haciz isteme hakkı, ödeme emrinin tebliği tarihinden itibaren ne kadar süre geçmekle düşer?**',
  ['Bir yıl'],
  ['Altı ay', 'İki yıl', 'Üç ay', 'Beş yıl', 'On yıl', 'Otuz gün'],
  'Kanun m. 78/2 uyarınca haciz istemek hakkı, ödeme emrinin tebliği tarihinden itibaren bir sene geçmekle düşer. İtiraz veya dava hâlinde bunların vukuundan hükmün kesinleşmesine kadar geçen zaman hesaba katılmaz.')

s('akademik', 'vaka', [('78', (2,))],
  'Borçlu ödeme emrine itiraz etmiş, alacaklının açtığı itirazın iptali davası iki yıl sürerek alacaklı lehine kesinleşmiştir.\n**Haciz isteme hakkına ilişkin bir yıllık süre bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Davanın başlamasından kesinleşmesine kadar geçen süre hesaba katılmaz.'],
  ['Dava süresi bir yıldan fazla olduğundan hak düşmüştür.', 'Dava süresi hesaba katılır ve süre dolmuştur.', 'Süre kesinleşmeden sonra yeniden başlar ve iki yıl olur.', 'Süre dava açıldığı anda sona erer.', 'Süre yalnızca itiraz süresi boyunca durur.'],
  'Kanun m. 78/2 uyarınca itiraz veya dava hâlinde bunların vukuundan hükmün kesinleşmesine kadar geçen zaman hesaba katılmaz; bu nedenle bir yıllık süre dava süresince işlemez.')

s('orta', 'madde', [('78', (4, 5))],
  '**' + K + ' haciz talebi kanuni süre içinde yapılmaz veya geri alındıktan sonra bu süre içinde yenilenmezse dosya hakkında ne olur?**',
  ['Dosya muameleden kaldırılır.'],
  ['Takip düşer ve alacak sona erer.', 'Takip iptal edilir.', 'Dosya icra mahkemesine gönderilir.', 'Alacaklı hakkında para cezası verilir.', 'Dosya kendiliğinden kesinleşir.'],
  'Kanun m. 78/4 uyarınca haciz talebi kanuni süre içinde yapılmaz veya geri alındıktan sonra yenilenmezse dosya muameleden kaldırılır; yeniden haciz istemek, yenileme talebinin borçluya tebliğine bağlıdır.')

s('orta', 'madde', [('78', (5,))],
  '**' + K + ' muameleden kaldırılan dosyada alacaklının yeniden haciz isteyebilmesi hangi şarta bağlıdır?**',
  ['Yenileme talebinin borçluya tebliğine'],
  ['Yeni bir ödeme emri tebliğine', 'İcra mahkemesinin iznine', 'Yeni bir takip talebine', 'Borçlunun muvafakatine', 'Yeniden mal beyanı alınmasına'],
  'Kanun m. 78/5 uyarınca yeniden haciz istemek, alacaklı tarafından vukubulan yenileme talebinin borçluya tebliğine bağlıdır. İlama dayanmayan takiplerde yenileme talebi üzerine yeniden harç alınır; yenileme masraf ve harçları borçluya yüklenmez.')

s('kolay', 'madde', [('79', (0,))],
  K + ' icra dairesi haciz talebinden nihayet - - - - içinde haczi yapar.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['üç gün'],
  ['bir gün', 'yedi gün', 'on gün', 'beş gün', 'on beş gün', 'iki gün'],
  'Kanun m. 79/1 uyarınca icra dairesi talepten nihayet üç gün içinde haczi yapar.')

s('orta', 'vaka', [('79', (1,))],
  'Haczedilecek mal, takibin yapıldığı yerden farklı bir ilde bulunmaktadır. Bu hacizle ilgili bir şikâyet doğmuştur.\n**Şikâyet hangi mahkemece çözümlenir?**',
  ['İstinabe olunan icra dairesinin tabi bulunduğu icra mahkemesince'],
  ['Takibi yapan icra dairesinin bağlı olduğu icra mahkemesince', 'Malın sahibinin yerleşim yeri asliye hukuk mahkemesince', 'Alacaklının yerleşim yeri icra mahkemesince', 'Yargıtayca', 'Takibin yapıldığı yer asliye hukuk mahkemesince'],
  'Kanun m. 79/2 uyarınca haczolunacak mallar başka yerde ise haciz yapılması malların bulunduğu yerin icra dairesine yazılır ve hacizle ilgili şikâyetler istinabe olunan icra dairesinin tabi bulunduğu icra mahkemesince çözümlenir.')

s('zor', 'madde', [('79', (1,))],
  '**' + K + ' resmî sicile kayıtlı malların haczi bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Takibin yapıldığı icra dairesince kaydına işletilmek suretiyle doğrudan da yapılabilir.'],
  ['Mutlaka sicil dairesinin bulunduğu yer icra dairesine yazılarak yapılır.', 'Yalnızca icra mahkemesi kararıyla yapılabilir.', 'Sicil memuru tarafından re’sen yapılır.', 'Yalnızca fiziken ele geçirilerek yapılabilir.', 'Alacaklının noter aracılığıyla bildirimi ile yapılır.'],
  'Kanun m. 79/2’deki ek cümle uyarınca resmî sicile kayıtlı malların haczi, takibin yapıldığı icra dairesince kaydına işletilmek suretiyle doğrudan da yapılabilir.')

s('zor', 'madde', [('79/a', (1, 2))],
  K + ' icra müdürü, haciz yapılması talep edilen yerin konut olduğunu tespit ederse haciz yapılmasına karar verir ve bu kararı derhâl - - - - onayına sunar; mahkeme dosyanın tevdi edildiği tarihten itibaren en geç - - - - içinde inceleme yaparak karar verir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['icra mahkemesinin - üç gün'],
  ['icra savcısının - üç gün', 'icra mahkemesinin - yedi gün', 'sulh hukuk mahkemesinin - üç gün', 'icra mahkemesinin - on gün', 'asliye hukuk mahkemesinin - yedi gün', 'icra daireleri başkanlığının - üç gün'],
  'Kanun m. 79/a uyarınca konutta haciz kararı derhâl icra mahkemesinin onayına sunulur; mahkeme dosyanın tevdi edildiği tarihten itibaren en geç üç gün içinde dosya üzerinden inceleme yaparak kesin olarak karar verir.')

s('dip', 'madde', [('79/a', (4,))],
  '**' + K + ' konutta haciz usulüne ilişkin icra mahkemesi onayı hükümleri aşağıdaki haciz türlerinden hangisi bakımından uygulanmaz?**',
  ['İhtiyati haciz'],
  ['İlamsız takipte haciz', 'Kambiyo senedine dayalı takipte haciz', 'İlamlı takipte haciz', 'Ücret haczi', 'Taşınır mal haczi'],
  'Kanun m. 79/a-5 uyarınca ihtiyati haciz hakkında konutta haciz hükmü uygulanmaz.')

s('orta', 'vaka', [('80', (2,))],
  'Haciz sırasında borçlu, malın bulunduğu yerde bulunmamış ve hemen bulundurulması da mümkün olmamıştır.\n**Haciz bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Haciz gıyabında yapılır.'],
  ['Borçlu hazır oluncaya kadar haciz ertelenir.', 'Muhtar hazır bulundurulmadan haciz yapılamaz.', 'İcra mahkemesinden izin alınır.', 'Alacaklının yazılı muvafakati aranır.', 'Yeni bir ödeme emri tebliğ edilir.'],
  'Kanun m. 80/2 uyarınca borçlu haciz sırasında malın bulunduğu yerde bulunmaz ve hemen bulundurulması mümkün olmazsa haciz gıyabında yapılır.')

s('orta', 'vaka', [('80', (4,))],
  'Haczi yapan memur, borçlunun üzerinde para ve altın sakladığını anlamış, ancak borçlu bunları vermekten kaçınmaktadır.\n**Memurun yetkisi aşağıdakilerden hangisidir?**',
  ['Borçlunun şahsına karşı kuvvet kullanabilir.'],
  ['Yalnızca tutanak düzenleyebilir.', 'İcra mahkemesi kararı gelene kadar bekler.', 'Borçlunun üzerinde arama yapamaz.', 'Cumhuriyet savcısının emri olmadan işlem yapamaz.', 'Borçluyu hapisle tazyik eder.'],
  'Kanun m. 80/4 uyarınca haczi yapan memur, borçlunun üzerinde para, kıymetli evrak, altın veya gümüş veya diğer kıymetli şeyleri sakladığını anlar ve borçlu bunları vermekten kaçınırsa borçlunun şahsına karşı kuvvet kullanılabilir.')

s('kolay', 'madde', [('81', (1,))],
  '**' + K + ' köylerde haczi yapan memurun emirlerini ifaya mecbur olan kişiler aşağıdakilerden hangisidir?**',
  ['Muhtarlar'],
  ['Köy imamları', 'Köy öğretmenleri', 'Köy bekçileri', 'Ağalar', 'Köy ihtiyar heyeti üyeleri', 'Belediye encümeni'],
  'Kanun m. 81/2 uyarınca köylerde haczi yapan memurun emirlerini muhtarlar da ifaya mecburdur.')

s('orta', 'madde', [('82', (1, 15, 16, 7))],
  '**' + K + ' aşağıdakilerden hangileri haczolunamaz?**',
  ['Borçlunun haline münasip evi', 'Öğrenci bursları', 'Borçlunun ve ailesinin iki aylık yiyecek ve yakacakları'],
  ['Altın ve gümüş eşya', 'Değerli taşlar', 'Antika veya süs eşyası', 'Borçlunun banka mevduatı', 'Kıymetli evrak', 'Borçlunun üzerindeki nakit para'],
  'Kanun m. 82 uyarınca borçlunun haline münasip evi, öğrenci bursları ve borçlunun ve ailesinin iki aylık yiyecek ve yakacakları haczolunamaz. Para, kıymetli evrak, altın, gümüş, değerli taş, antika veya süs eşyası ise haczedilebilir.')

s('zor', 'madde', [('82', (6,))],
  K + ' borçlu ve ailesinin idareleri için lüzumlu ise borçlunun tercih edeceği bir süt veren mandası veya ineği veyahut - - - - keçi veya koyunu ve bunların - - - - yem ve yataklıkları haczolunamaz.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['üç - üç aylık'],
  ['iki - üç aylık', 'beş - iki aylık', 'üç - iki aylık', 'beş - üç aylık', 'iki - iki aylık', 'on - üç aylık'],
  'Kanun m. 82/1 (5) numaralı bent uyarınca borçlunun tercih edeceği bir süt veren mandası veya ineği veyahut üç keçi veya koyunu ve bunların üç aylık yem ve yataklıkları haczolunamaz.')

s('akademik', 'vaka', [('82', (15, 17))],
  'Borçlunun oturduğu ev, borcun doğmasına yol açan satım sözleşmesinin konusudur ve alacaklı, bu evin bedelinden doğan alacağı için takip yapmaktadır.\n**Haczedilemezlik bakımından aşağıdakilerden hangisi doğrudur?**',
  ['İstisna, borcun bu eşya bedelinden doğmaması hâline münhasır olduğundan ev haczedilebilir.'],
  ['Haline münasip ev her borç için haczedilemez.', 'Yalnızca nafaka alacağı için haczedilebilir.', 'Yalnızca vergi borcu için haczedilebilir.', 'İcra mahkemesi izin verirse haczedilebilir.', 'Alacaklının muvafakatiyle haczedilemez.'],
  'Kanun m. 82’nin son hükmüne göre 2, 4, 5, 7 ve 12 numaralı bentlerdeki (haline münasip ev dahil) haczedilemezlik istisnası, borcun bu eşya bedelinden doğmaması hâline münhasırdır. Borç bu malın bedelinden doğuyorsa mal haczedilebilir.')

s('zor', 'madde', [('82', (18,))],
  '**' + K + ' haczedilemeyen malların kıymetinin fazla olması durumunda (2, 4, 7 ve 12 numaralı bentler) ne yapılır?**',
  ['Bedelinden haline münasip bir kısmı borçluya bırakılmak üzere mal haczedilip satılır.'],
  ['Mal hiç haczedilemez.', 'Mal tamamen haczedilir ve bedel alacaklıya verilir.', 'Malın yarısı aynen borçluya bırakılır.', 'Mal teminat karşılığında borçluda bırakılır.', 'İcra mahkemesi malı borçluya devreder.'],
  'Kanun m. 82/18 uyarınca bu bentlerde sayılan malların kıymetinin fazla olması durumunda bedelinden haline münasip bir kısmı ihtiyacını karşılayabilmesi amacıyla borçluya bırakılmak üzere mal haczedilerek satılır.')

s('orta', 'madde', [('82', (19,))],
  '**' + K + ' haczi talep edilen mal veya hakların haczinin caiz olup olmadığını kim değerlendirir ve talebi kabul veya reddeder?**',
  ['İcra memuru'],
  ['İcra mahkemesi hâkimi', 'Alacaklı vekili', 'İcra daireleri başkanı', 'Yediemin', 'Cumhuriyet savcısı', 'Bilirkişi'],
  'Kanun m. 82 son fıkra uyarınca icra memuru, haczi talep edilen mal veya hakların haczinin caiz olup olmadığını değerlendirir ve talebin kabulüne veya reddine karar verir.')

s('orta', 'madde', [('83', (1, 2))],
  '**' + K + ' maaş ve ücretlerin haczinde, borçlu ve ailesinin geçinmesi için lüzumlu görülen miktar ayrıldıktan sonra haczolunacak miktar, bunların en az kaçta kaçı olmalıdır?**',
  ['Dörtte biri'],
  ['Üçte biri', 'Beşte biri', 'Yarısı', 'Onda biri', 'Tamamı', 'Üçte ikisi'],
  'Kanun m. 83/2 uyarınca haczolunacak miktar maaş, ücret ve benzeri gelirlerin dörtte birinden az olamaz.')

s('akademik', 'madde', [('83', (2,))],
  '**' + K + ' maaşlar üzerinde birden fazla haciz bulunması hâlinde kesintiler nasıl yapılır?**',
  ['Haciz sıraya konur; önde olan haczin kesintisi bitmedikçe sonrakine geçilemez.'],
  ['Tüm haciz alacaklarına eşit oranda paylaştırılır.', 'Alacak miktarlarına göre orantılı paylaştırılır.', 'Kesintiler aynı anda yapılır.', 'İcra müdürü dilediği sırayı belirler.', 'Son haciz koyan alacaklı önceliklidir.'],
  'Kanun m. 83/2 uyarınca birden fazla haciz varsa sıraya konur ve sırada önde olan haczin kesintisi bitmedikçe sonraki haciz için kesintiye geçilemez.')

s('orta', 'vaka', [('83/a', (1,)), ('82', (15,))],
  'Borçlu, kredi sözleşmesine yazdığı bir şartla, haline münasip evinin ve maaşının haczedilebileceğini önceden kabul etmiştir.\n**Bu anlaşmanın durumu aşağıdakilerden hangisidir?**',
  ['Önceden yapılan bu anlaşma muteber değildir.'],
  ['Noter onaylıysa geçerlidir.', 'Alacaklının talebi hâlinde geçerlidir.', 'Yalnızca ticari kredilerde geçerlidir.', 'İcra mahkemesi onaylarsa geçerlidir.', 'Borçlu ayrıca beyan ederse geçerlidir.'],
  'Kanun m. 83/a uyarınca m. 82 ve 83’te yazılı mal ve hakların haczolunabileceğine dair önceden yapılan anlaşmalar muteber değildir.')

s('orta', 'madde', [('83/b', (1,))],
  '**' + K + ' hayvan hacizlerinde, anaları tarafından beslenmeye muhtaç yavrular bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Yavrular analarından, analar da yavrularından ayrı haczedilemez.'],
  ['Yavrular analarından ayrı haczedilebilir.', 'Yalnızca ana haczedilebilir.', 'Yavrular satışa kadar anadan ayrılabilir.', 'Yavru haczedilemez, ana haczedilebilir.', 'Yavru bir aydan büyükse ayrı haczedilebilir.'],
  'Kanun m. 83/b uyarınca anaları tarafından beslenme ve bakılmaya muhtaç yavrular analarından ayrı haczedilemeyeceği gibi analar da yavrularından ayrı haczedilemez.')

s('kolay', 'madde', [('84', (0,))],
  '**' + K + ' yetişmemiş toprak ve ağaç mahsulleri, yetişme zamanından en çok ne kadar önce haczolunabilir?**',
  ['İki ay'],
  ['Bir ay', 'Üç ay', 'Altı ay', 'Bir yıl', 'Dört ay', 'On beş gün'],
  'Kanun m. 84/1 uyarınca yetişmemiş her nevi toprak ve ağaç mahsulleri yetişmeleri zamanından en çok iki ay evvel haczolunabilir.')

s('orta', 'vaka', [('85', (1,))],
  'Alacaklının ana para, faiz ve masrafları dahil alacağı 100.000 TL, borçlunun haczedilebilir malları ise bunun birkaç katı değerdedir.\n**Haczin kapsamı bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Alacağa yetecek miktar haczedilir; bunu aşan haciz yapılamaz.'],
  ['Borçlunun bütün malları haczedilir.', 'Malların yarısı haczedilir.', 'Alacağın iki katı kadar mal haczedilir.', 'Yalnızca taşınmazlar haczedilir.', 'Borçlunun belirlediği mallar dışındakilerin tamamı haczedilir.'],
  'Kanun m. 85/1 uyarınca alacaklının ana, faiz ve masraflar dahil bütün alacaklarına yetecek miktar haczolunur; ancak bu miktarı aşacak şekilde haciz yapılamaz.')

s('akademik', 'vaka', [('85', (2,))],
  'Borçlunun elindeki taşınır mal üzerinde üçüncü bir kişinin rehin hakkı bulunduğu haciz sırasında beyan edilmiştir.\n**Bu malın haczi bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Haczi en sona bırakılır.'],
  ['Mal hiç haczedilemez.', 'Mal ilk sırada haczedilir.', 'Haciz üçüncü kişinin onayına bağlıdır.', 'Mal icra mahkemesi kararıyla haczedilir.', 'Mal haczedilir ancak rehin alacaklısına teslim edilir.'],
  'Kanun m. 85/2 uyarınca taşınır mal üzerinde üçüncü bir şahsın sınırlı ayni hakkı bulunması veya malın üçüncü şahıs tarafından haczedilmiş olması hâlinde bu hususun tutanağa geçirilmesi gerekir ve bu tür mallar ile üçüncü şahıs tarafından ihtiyaten haciz veya istihkak iddia edilmiş mallar en sonraya bırakılır.')

s('zor', 'vaka', [('85', (3, 4))],
  'Haczedilen taşınmaz artırmaya çıkarılmadan önce borçlu, borcun itfasına yetecek taşınır mal göstermiştir.\n**Bu durumda aşağıdakilerden hangisi doğrudur?**',
  ['Taşınmazdaki haciz baki kalır, gösterilen taşınır mal da önce haczolunur.'],
  ['Taşınmazdaki haciz kalkar.', 'Taşınmaz satışı derhâl yapılır.', 'Gösterilen mal haczedilmez.', 'İcra dairesi taşınmazın idaresine el koyar.', 'Taşınmaz haczi alacaklının onayıyla kalkar.'],
  'Kanun m. 85/3 uyarınca haczolunan taşınmaz artırmaya çıkarılmadan borçlu borcun itfasına yetecek taşınır mal veya vadesi gelmiş sağlam alacak gösterirse taşınmaz üzerinde haciz baki kalmak üzere önce gösterilen taşınır veya alacak da haczolunur; m. 85/4 uyarınca icra dairesi bu hâlde taşınmazın idare ve işletmesine müdahale etmez.')

s('zor', 'vaka', [('86', (1, 2))],
  'Borçlu, mahcuz taşınır malını alacaklının muvafakati ve icra memurunun müsaadesi olmaksızın satmış, alıcı da malı zilyetliğe dayanarak iyi niyetle iktisap etmiştir.\n**Alıcının durumu aşağıdakilerden hangisidir?**',
  ['İyi niyetle iktisap ettiği haklar saklıdır.'],
  ['Satış mutlak olarak batıldır.', 'İyi niyet aranmaksızın satış alacaklıya karşı hükümsüzdür.', 'Alıcı yalnızca kötü niyetliyse korunur.', 'Satış icra mahkemesinin onayıyla geçerli olur.', 'Alıcı bedeli icra dairesine ödemek zorundadır.'],
  'Kanun m. 86/2 uyarınca haczedilmiş taşınır mal üzerinde üçüncü şahsın zilyetlik hükümlerine dayanarak iyi niyetle iktisap ettiği haklar saklıdır; m. 86/3 uyarınca iyi niyet kurallarına aykırı iktisaplar ise alacaklının haklarını ihlal ettikleri nispette batıldır.')

s('orta', 'madde', [('87', (1, 2))],
  '**' + K + ' sicile kayıtlı malın kıymet takdiri kimlere yaptırılır?**',
  ['Bilirkişilik bölge kurulu listesindeki, Bakanlıkça izin verilen bilirkişilere'],
  ['İcra müdürüne', 'Yalnızca noterlere', 'Tapu sicil müdürlüğü personeline', 'Alacaklının seçtiği değerleme uzmanlarına', 'Borçlunun gösterdiği bilirkişiye', 'Yediemine'],
  'Kanun m. 87/2 uyarınca sicile kayıtlı malın kıymet takdirinin bilirkişilik bölge kurulu listesinde kayıtlı ve bu konuda Adalet Bakanlığınca izin verilen bilirkişilere yaptırılması zorunludur; bunların bulunmaması hâlinde listede kayıtlı diğer bilirkişilere yaptırılır.')

s('orta', 'madde', [('88', (7,))],
  K + ' icra müdürlüklerinin talebi üzerine kolluk kuvvetleri tarafından yakalanan araçlar, en geç - - - - içinde en yakın icra müdürlüğüne teslim edilir.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['üç iş günü'],
  ['bir iş günü', 'beş iş günü', 'yedi iş günü', 'on iş günü', 'yirmi dört saat', 'üç takvim günü'],
  'Kanun m. 88/7 uyarınca icra müdürlüklerinin talebi üzerine kolluk kuvvetleri tarafından yakalanan araçlar en geç üç iş günü içinde en yakın icra müdürlüğüne teslim edilir.')

s('orta', 'madde', [('88', (5,))],
  '**' + K + ' haczedilen mallar nerede muhafaza edilir?**',
  ['Adalet Bakanlığınca yetki verilenlere ait lisanslı yediemin depolarında'],
  ['Alacaklının işyerinde', 'Borçlunun konutunda', 'Belediye depolarında', 'Cumhuriyet başsavcılığı depolarında', 'Mahkeme binasında'],
  'Kanun m. 88/5 uyarınca haczedilen mallar, Adalet Bakanlığı tarafından yetki verilen gerçek veya tüzel kişilere ait lisanslı yediemin depolarında muhafaza edilir.')

s('dip', 'madde', [('88/a', (3,))],
  K + ' haczin kalkmasına rağmen yedieminde kalan malların tasfiyesinde icra dairesi, borçluya tebligat çıkararak tebliğ tarihinden itibaren - - - - içinde yedieminlik ücretini ödemek suretiyle malı teslim alabileceğini ihtar eder.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['on gün'],
  ['yedi gün', 'üç gün', 'on beş gün', 'otuz gün', 'bir ay', 'iki ay'],
  'Kanun m. 88/a-3 uyarınca icra dairesi borçluya tebliğ tarihinden itibaren on gün içinde yedieminlik ücretini ödeyerek malı teslim alabileceğini, aksi hâlde malın tasfiye edileceğini ihtar eder.')

s('dip', 'madde', [('88/a', (6, 8))],
  '**' + K + ' yedieminde bulunan malın diğer yollarla tasfiye edilememesi hâlinde son aşamada malın mülkiyetinin bedelsiz devrine karar verilmesi için dosya icra mahkemesine gönderilirken devir hangi kuruma yapılır?**',
  ['Türkiye Kızılay Derneği'],
  ['Hazine', 'Türkiye Yeşilay Cemiyeti', 'Belediye başkanlığı', 'Adalet Bakanlığı', 'Türk Hava Kurumu', 'Sosyal Yardımlaşma ve Dayanışma Vakfı'],
  'Kanun m. 88/a-9 uyarınca yukarıdaki fıkralara göre malın tasfiye edilememesi hâlinde icra dairesi, malın mülkiyetinin bedelsiz olarak Türkiye Kızılay Derneğine devrine yönelik kararın verilmesi için dosyayı icra mahkemesine gönderir.')

s('orta', 'madde', [('89', (1, 2))],
  '**' + K + ' haciz ihbarnamesinin tebliği üzerine üçüncü şahıs, borcu olmadığı veya malın yedinde bulunmadığı gibi bir iddiada ise bunu icra dairesine kaç gün içinde bildirmek zorundadır?**',
  ['Tebliğden itibaren yedi gün'],
  ['Tebliğden itibaren üç gün', 'Tebliğden itibaren on beş gün', 'Tebliğden itibaren otuz gün', 'Tebliğden itibaren on gün', 'Tebliğden itibaren bir ay', 'Tebliğden itibaren yirmi gün'],
  'Kanun m. 89/2 uyarınca üçüncü şahıs, itiraz sebeplerini haciz ihbarnamesinin kendisine tebliğinden itibaren yedi gün içinde icra dairesine yazılı veya sözlü olarak bildirmeye mecburdur; aksi hâlde m. 89/3 uyarınca mal yedinde veya borç zimmetinde sayılır.')

s('akademik', 'madde', [('89', (3,))],
  K + ' ikinci haciz ihbarnamesine de itiraz etmeyen ve zimmetinde sayılan borcu ödemeyen üçüncü şahsa, - - - - içinde parayı icra dairesine ödemesi veya menfi tespit davası açması bildirilir; üçüncü şahıs dava açtığına dair belgeyi bildirim tarihinden itibaren - - - - içinde icra dairesine teslim ederse cebri icra işlemleri durur.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['on beş gün - yirmi gün'],
  ['yedi gün - yirmi gün', 'on beş gün - otuz gün', 'on beş gün - yedi gün', 'on gün - yirmi gün', 'otuz gün - yirmi gün', 'yedi gün - on beş gün'],
  'Kanun m. 89/3 uyarınca üçüncü şahsa on beş gün içinde parayı ödemesi veya menfi tespit davası açması bildirilir; dava açtığına dair belgeyi bildirimin yapıldığı tarihten itibaren yirmi gün içinde icra dairesine teslim ederse işlemler dava sonunda verilen kararın kesinleşmesine kadar durur.')

s('zor', 'madde', [('89', (3,))],
  '**' + K + ' haciz ihbarnamesine ilişkin menfi tespit davasını kaybeden üçüncü şahıs, dava konusu şeyin en az yüzde kaçı oranında tazminata mahkûm edilir?**',
  ['Yüzde yirmi'],
  ['Yüzde on', 'Yüzde on beş', 'Yüzde otuz', 'Yüzde elli', 'Yüzde beş', 'Yüzde yüz'],
  'Kanun m. 89/3 uyarınca üçüncü şahıs açtığı menfi tespit davasını kaybederse, mahkemece dava konusu şeyin yüzde yirmisinden aşağı olmamak üzere bir tazminata mahkûm edilir.')

s('orta', 'madde', [('89', (7,))],
  '**' + K + ' borçlunun hak ve alacaklarının bulunabileceği bir tüzel kişiye haciz ihbarnamesi nasıl tebliğ edilir?**',
  ['Tüzel kişinin şubesine veya tüm şubelerini kapsayacak şekilde merkezine tebliğ edilir.'],
  ['Yalnızca genel müdürlük merkezine tebliğ edilir.', 'Her şubesine ayrı ayrı tebliğ zorunludur.', 'Yalnızca bağlı olduğu ticaret odasına tebliğ edilir.', 'Yalnızca ticaret siciline tebliğ edilir.', 'Yalnızca yönetim kurulu başkanına şahsen tebliğ edilir.'],
  'Kanun m. 89/7 uyarınca haciz ihbarnamesi, borçlunun hak ve alacaklarının bulunabileceği bir tüzel kişinin veya müessesenin şubesine veya tüm şubelerini kapsayacak şekilde merkezine tebliğ edilir.')

s('orta', 'madde', [('91', (1,))],
  '**' + K + ' taşınmaz haczi, sicile kaydedilmek üzere icra dairesi tarafından hangi mercie bildirilir?**',
  ['Tapu sicili'],
  ['Vergi dairesi', 'Belediye', 'Noterlik', 'Ticaret sicil müdürlüğü', 'İcra mahkemesi', 'Cumhuriyet başsavcılığı'],
  'Kanun m. 91/1 uyarınca haciz keyfiyeti, ne miktar meblağ için yapıldığı ve alacaklının adı ile tebliğe yarar adresi icra dairesi tarafından tapu siciline bildirilir.')

s('orta', 'vaka', [('92', (3,))],
  'Haczedilen taşınmazda bir kiracı oturmaktadır.\n**İcra dairesi bu kiracıya hangi emri verir?**',
  ['İşleyecek kiraları icra dairesine ödemesini'],
  ['Kirayı borçluya ödemeyi sürdürmesini', 'Kiralanan yeri derhâl tahliye etmesini', 'Kirayı doğrudan alacaklıya ödemesini', 'Kira sözleşmesini feshetmesini', 'Kirayı tapu müdürlüğüne yatırmasını'],
  'Kanun m. 92/3 uyarınca icra dairesi, taşınmazın idare ve işletmesi için gerekli tedbirleri alır ve taşınmazda kiracı varsa bu kiracıya işleyecek kiraları icra dairesine ödemesini emreder.')

s('zor', 'madde', [('94', (1,))],
  '**' + K + ' anonim şirketlerde pay senedi veya pay ilmühaberi çıkarılmamışsa borçlunun şirketteki payı nasıl haczedilir?**',
  ['Payın icra dairesince şirkete tebliği ile haczedilir; haciz tebliğ tarihinde yapılmış sayılır.'],
  ['Pay defterine işlenmedikçe haciz geçerli olmaz.', 'Ticaret siciline tescil ile haczedilmiş sayılır.', 'Genel kurul kararıyla haczedilir.', 'Noter aracılığıyla ihtarla haczedilir.', 'Pay sahibine tebliğ ile haczedilir.'],
  'Kanun m. 94/1 uyarınca pay senedi veya ilmühaberi çıkarılmamışsa borçlunun şirketteki payı icra dairesi tarafından şirkete tebliğ olunarak haczedilir; haciz pay defterine işlenmemiş olsa bile şirkete tebliğ tarihinde yapılmış sayılır.')

s('zor', 'madde', [('94', (3,))],
  K + ' borçlunun zilyed bulunduğu bir taşınmaz üzerindeki fevkalade zamanaşımı ile iktisabını isteme hakkı haczedilirse icra dairesi, alacaklıya taşınmazın borçlusu adına tescili için - - - - içinde dava açma yetkisini verir.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['bir ay'],
  ['yedi gün', 'on beş gün', 'iki ay', 'üç ay', 'altı ay', 'bir yıl'],
  'Kanun m. 94/4 uyarınca icra dairesi zilyedliğin başkasına devrine mani tedbirleri alır ve alacaklıya bir ay içinde taşınmazın borçlusu adına tescili için dava açma yetkisini verir.')

s('orta', 'madde', [('96', (2,))],
  K + ' istihkak iddiası üzerine icra dairesi, iddiaya karşı itirazları olup olmadığını bildirmek üzere alacaklı ve borçluya - - - - günlük mühlet verir; sükûtları hâlinde istihkak iddiasını - - - - .\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['üç - kabul etmiş sayılırlar'],
  ['yedi - kabul etmiş sayılırlar', 'üç - reddetmiş sayılırlar', 'beş - kabul etmiş sayılırlar', 'on - kabul etmiş sayılırlar', 'üç - icra mahkemesine bırakmış sayılırlar', 'yedi - reddetmiş sayılırlar'],
  'Kanun m. 96/2 uyarınca icra dairesi istihkak iddiasına karşı itirazları olup olmadığını bildirmek üzere alacaklı ve borçluya üç günlük mühlet verir; sükûtları hâlinde istihkak iddiasını kabul etmiş sayılırlar.')

s('orta', 'madde', [('96', (3,))],
  '**' + K + ' malın haczine muttali olan borçlu veya üçüncü şahıs, ıttıla tarihinden itibaren kaç gün içinde istihkak iddiasında bulunmazsa aynı takipte bu iddiayı ileri sürme hakkını kaybeder?**',
  ['Yedi gün'],
  ['Üç gün', 'On gün', 'On beş gün', 'Otuz gün', 'Bir ay', 'İki hafta'],
  'Kanun m. 96/3 uyarınca malın haczine muttali olan borçlu veya üçüncü şahıs, ıttıla tarihinden itibaren yedi gün içinde istihkak iddiasında bulunmazsa aynı takipte bu iddiayı ileri sürmek hakkını kaybeder.')

s('zor', 'madde', [('97', (3,))],
  '**' + K + ' istihkak davası sebebiyle takibin talikine karar verilirse, alacaklının muhtemel zararına karşı teminat kimden alınır?**',
  ['İstihkak davacısından'],
  ['Alacaklıdan', 'Borçludan', 'İcra memurundan', 'Yedieminden', 'Devlet hazinesinden'],
  'Kanun m. 97/3 uyarınca takibin talikine karar verilirse, haksız çıktığı takdirde alacaklının muhtemel zararına karşı davacıdan m. 36’da gösterilen teminat alınır.')

s('akademik', 'capraz-madde', [('97', (11, 13, 15))],
  K + ' istihkak davasına ilişkin;\nI. Takibin talikine karar verilip dava reddolunursa, alacaklının alacağından istifası geciken miktarın en az yüzde yirmisi oranında tazminata hükmolunur.\nII. İstihkak davası sabit olur ve itiraz edenin kötü niyeti tahakkuk ederse, haczolunan malın değerinin en az yüzde onbeşi oranında tazminata hükmolunur.\nIII. İstihkak davasına yazılı yargılama usulüne göre bakılır.\n**numaralanmış yargılar doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?**',
  ['D D Y'],
  ['D D D', 'Y D D', 'D Y D', 'Y Y D', 'D Y Y', 'Y D Y'],
  'm. 97/13 uyarınca taliklı istihkak davası reddolunursa davacıdan istifası geciken miktarın en az yüzde yirmisi tazminat alınır (I doğru). m. 97/15 uyarınca kötü niyet hâlinde haczolunan malın değerinin en az yüzde onbeşi tazminata hükmolunur (II doğru). m. 97/11 uyarınca istihkak davasına basit yargılama usulüne göre bakılır (III yanlış).')

s('zor', 'vaka', [('97/a', (1,))],
  'Bir taşınır mal, borçlu ile üçüncü bir şahıs tarafından birlikte elde bulundurulmaktadır.\n**Haciz bakımından bu mal kimin elinde sayılır?**',
  ['Borçlunun elinde'],
  ['Üçüncü şahsın elinde', 'Her ikisinin eşit paylı elinde', 'Alacaklının seçtiği kişinin elinde', 'Mahkeme karar verene kadar kimsenin elinde değil', 'Ev sahibinin elinde'],
  'Kanun m. 97/a uyarınca bir taşınır malı elinde bulunduran kimse onun maliki sayılır; borçlu ile üçüncü şahısların taşınır malı birlikte ellerinde bulundurmaları hâlinde dahi mal borçlu elinde addolunur. Karinenin aksini ispat külfeti iddia eden kişiye düşer.')

s('akademik', 'capraz-madde', [('97', (6,)), ('99', (1,))],
  '**' + K + ' istihkak iddialarına ilişkin aşağıdaki açıklamalardan hangisi doğrudur?**',
  ['Haczedilen şey mülkiyet iddia eden üçüncü kişide ise icra müdürü, istihkak davası açması için alacaklıya yedi gün süre verir.'],
  ['Haczedilen şey mülkiyet iddia eden üçüncü kişide ise icra müdürü, istihkak davası açması için üçüncü kişiye yedi gün süre verir.', 'İcra mahkemesi kararından sonra üçüncü şahıs istihkak davasını on beş gün içinde açmak zorundadır.', 'Alacaklıya verilen süre içinde dava açılmazsa üçüncü kişinin iddiası reddedilmiş sayılır.', 'Alacaklı tarafından açılan dava sürerken haczedilen mal satılabilir.', 'Üçüncü kişi yedieminliği kabul ederse mal mutlaka muhafaza altına alınır.'],
  'm. 99/1 uyarınca haczedilen şey borçlunun elinde değil de üçüncü kişide ise icra müdürü, alacaklıya istihkak davası açması için yedi gün süre verir; süre içinde dava açılmazsa üçüncü kişinin iddiası kabul edilmiş sayılır ve alacaklının açtığı dava sonuçlanıncaya kadar satış yapılamaz. m. 97/6 uyarınca icra mahkemesi kararından sonra üçüncü şahıs yedi gün içinde dava açmak zorundadır.')

# ---- Hacze iştirak, haciz tutanağı, satış isteme (m.100-111) ----
s('zor', 'madde', [('100', (0, 5))],
  '**' + K + ' ilk haciz üzerine satılan malın tutarı vezneye girinceye kadar aşağıdaki alacaklılardan hangileri aynı derecede hacze iştirak edebilir?**',
  ['İlk hacizden önce açılmış davada alınan ilama dayanan alacaklılar', 'Önceki tarihli resmî veya tarih ve imzası tasdikli senede dayanan alacaklılar', 'Resmî dairelerin usulüne göre verdiği makbuz veya vesikaya dayanan alacaklılar'],
  ['Adi senede dayanan her alacaklı', 'Yalnızca vergi alacaklıları', 'Sözlü anlaşmaya dayanan alacaklılar', 'Faturaya dayanan alacaklıların tümü', 'İlk haciz tarihinden sonra açılan davada ilam alanlar', 'Haciz tarihinden sonra düzenlenen resmî senede dayananlar'],
  'Kanun m. 100 uyarınca ilk hacizden önce açılmış davada alınan ilama, önceki tarihli resmî veya tarih ve imzası tasdikli senede ve resmî dairelerin yetkileri dahilinde verdikleri makbuz veya vesikaya dayanan alacaklılar aynı derecede hacze iştirak eder.')

s('orta', 'madde', [('101', (1,))],
  K + ' borçlunun eşi ve çocuklarının evlenme, velayet veya vesayetten doğan alacakları için hacze iştirak hakkı, ancak haciz evliliğin devamı esnasında veya sona ermesini takip eden - - - - içinde yapıldığı takdirde kullanılabilir.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['bir yıl'],
  ['altı ay', 'iki yıl', 'üç ay', 'beş yıl', 'on yıl', 'otuz gün'],
  'Kanun m. 101/1 uyarınca bu hak ancak haciz, vesayetin veya velayetin veya evliliğin devamı esnasında veya sona ermesini takip eden sene içinde yapıldığı takdirde kullanılabilir.')

s('orta', 'madde', [('101', (2,))],
  K + ' hacze iştirak talepleri borçlu ve alacaklılara bildirilir ve itiraz etmeleri için - - - - günlük mühlet verilir; itiraz hâlinde iştirak talebinde bulunan kimse - - - - içinde dava açmazsa iştirak hakkı düşer.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['yedi - yedi gün'],
  ['üç - yedi gün', 'yedi - on beş gün', 'on - otuz gün', 'yedi - otuz gün', 'üç - üç gün', 'on beş - yedi gün'],
  'Kanun m. 101/2 uyarınca icra dairesi iştirak taleplerini borçlu ve alacaklılara bildirir ve itiraz için yedi günlük mühlet verir; itiraz hâlinde iştirak talebi geçici kabul edilir ve yedi gün içinde dava açılması gerekir, aksi hâlde iştirak hakkı düşer.')

s('orta', 'vaka', [('101', (3,))],
  'Nafaka ilamına dayanan bir alacaklı, başkasının yürüttüğü bir haciz dosyasına katılmak istemektedir.\n**Alacaklının hacze iştiraki bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Her zaman aynı derecede iştirak edebilir; kötü niyet hâli müstesnadır.'],
  ['Yalnızca ilk haciz tarihinden sonraki üç ay içinde iştirak edebilir.', 'Ancak bir sonraki derecede iştirak edebilir.', 'İştirak için önce ayrı bir takip yapması gerekir.', 'İştirak ancak icra mahkemesinin kararıyla olur.', 'Yalnızca haciz kaldırıldıktan sonra iştirak edebilir.'],
  'Kanun m. 101/3 uyarınca nafaka ilamına dayanan alacaklı, önce takip merasiminin icrasına lüzum olmaksızın her zaman aynı derecede hacze iştirak edebilir; kötü niyet hâli müstesnadır.')

s('orta', 'madde', [('102', (0,))],
  '**' + K + ' taşınır malın haczi için mahallinde tutulan tutanakta aşağıdakilerden hangileri yazılır?**',
  ['Alacaklı ve borçlunun isim ve şöhretleri', 'Haczin hangi gün ve saatte yapıldığı', 'Haczedilen mallar ve takdir edilen kıymetleri'],
  ['Borçlunun gelir vergisi dilimi', 'Borçlunun sabıka kaydı', 'Haczedilen malın satın alma tarihi', 'Alacaklının banka hesap bakiyesi', 'Alacaklı vekilinin adli sicil kaydı', 'Borçlunun mal beyanı'],
  'Kanun m. 102/1 uyarınca tutanakta alacaklı ve borçlunun isim ve şöhretleri, alacağın miktarı, haczin hangi gün ve saatte yapıldığı, haczedilen mallar ve takdir edilen kıymetleri ve varsa üçüncü şahısların iddiaları yazılır ve haczi icra eden memur tarafından imza edilir.')

s('orta', 'madde', [('103', (1,))],
  K + ' haciz tutanağı tutulurken alacaklı, borçlu veya adlarına tebellüğe yetkili kimse bulunmazsa, bulunmayan taraf tutanağı incelemek ve diyeceği varsa söylemek üzere - - - - içinde icra dairesine davet olunur.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['üç gün'],
  ['bir gün', 'yedi gün', 'on gün', 'beş gün', 'on beş gün', 'iki gün'],
  'Kanun m. 103/1 uyarınca bulunmayan alacaklı veya borçlu, üç gün içinde tutanağı tetkik etmek ve diyeceği varsa söylemek için icra dairesine davet olunur.')

s('orta', 'madde', [('105', (0, 1))],
  '**' + K + ' haczi kabil mal bulunamaması hâlinde düzenlenen haciz tutanağı hangi belge hükmündedir?**',
  ['Aciz vesikası'],
  ['İlam', 'Ödeme emri', 'İhtiyati haciz kararı', 'İflas kararı', 'Konkordato projesi', 'Rehin açığı belgesi'],
  'Kanun m. 105/1 uyarınca haczi kabil mal bulunmazsa haciz tutanağı m. 143’teki aciz vesikası hükmündedir. İcraca takdir edilen kıymete göre malların yetmediği anlaşılırsa tutanak muvakkat aciz vesikası yerine geçer.')

s('orta', 'madde', [('106', (1,))],
  '**' + K + ' alacaklı veya borçlu, hacizden itibaren ne kadar süre içinde haczolunan malın satışını isteyebilir?**',
  ['Bir yıl'],
  ['Altı ay', 'İki yıl', 'Üç ay', 'Beş yıl', 'Bir ay', 'Otuz gün'],
  'Kanun m. 106/1 uyarınca alacaklı veya borçlu, hacizden itibaren bir yıl içinde haczolunan malın satışını isteyebilir.')

s('zor', 'madde', [('106', (2,))],
  '**' + K + ' bir yıllık süre içinde satışı istenip de artırma sonucu satışı gerçekleştirilemeyen mahcuz hakkındaki satış isteme süresi, satış isteyen alacaklı bakımından ne kadar uzar?**',
  ['Bir yıl daha'],
  ['Altı ay daha', 'İki yıl daha', 'Üç ay daha', 'Bir ay daha', 'Süre uzamaz', 'Süresiz olarak'],
  'Kanun m. 106/2 uyarınca bir yıllık süre içinde satışı istenip de artırma sonucu satışı gerçekleştirilemeyen mahcuz hakkındaki satış isteme süresi, satış isteyen alacaklı bakımından birinci fıkradaki sürenin sona ermesinden itibaren bir yıl daha uzar.')

s('zor', 'madde', [('106', (6,))],
  K + ' satış talebiyle birlikte yatırılan miktarın satış işlemleri sırasında yetersiz kaldığı anlaşılırsa icra müdürü satış isteyene - - - - günlük süre verir; bu sürede eksik miktar tamamlanmazsa satış talebi - - - - sayılır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['on beş - vaki olmamış'],
  ['yedi - vaki olmamış', 'on beş - geri alınmış', 'otuz - vaki olmamış', 'on beş - reddedilmiş', 'üç - vaki olmamış', 'on - reddedilmiş'],
  'Kanun m. 106/7 uyarınca icra müdürü satış isteyene on beş günlük süre verir ve bu sürede eksik miktar tamamlanmazsa satış talebi vaki olmamış sayılır.')

s('orta', 'vaka', [('108', (0,))],
  'Haczi muvakkat olan bir alacaklı, satış talebinde bulunmak istemektedir.\n**Bu talep bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Satış talebinde bulunamaz ve hakkında 106. maddedeki süreler işlemez.'],
  ['Bir yıl sonra satış isteyebilir.', 'Teminat vererek satış isteyebilir.', 'İcra mahkemesi onaylarsa satış isteyebilir.', 'Satış talebinde bulunabilir ve süreler işler.', 'Yalnızca borçlu satış isteyebilir.'],
  'Kanun m. 108/1 uyarınca haczi muvakkat olan alacaklı satış talebinde bulunamaz ve hakkında m. 106’daki müddetler cereyan etmez.')

s('kolay', 'vaka', [('109', (1,))],
  'Bir haciz dosyasında yapılan satışın bedeli, hakkında haciz kesinleşmiş alacakların toplam miktarına ulaşmıştır.\n**Satış bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Satış tatil edilir.'],
  ['Satışa devam edilir.', 'Satış alacaklı sırasına göre sürdürülür.', 'Satış icra mahkemesi onayına sunulur.', 'Satış borçlunun talebiyle yapılır.', 'İhale bedeli yarıya indirilir.'],
  'Kanun m. 109 uyarınca satış bedeli, haklarında haciz kesinleşmiş alacakların mecmu miktarına baliğ olursa satış tatil edilir.')

s('orta', 'madde', [('110', (1,))],
  '**' + K + ' hacizli malın satılması yönündeki talep kaç defa geri alınabilir?**',
  ['Bir defa'],
  ['İki defa', 'Üç defa', 'Sınırsız sayıda', 'Hiç geri alınamaz', 'İcra mahkemesi onayıyla iki defa'],
  'Kanun m. 110/1 uyarınca bir malın satılması kanuni müddet içinde istenmez veya talep geri alınıp müddet içinde yenilenmezse haciz kalkar; hacizli malın satılması yönündeki talep bir defa geri alınabilir.')

s('orta', 'madde', [('110', (3,))],
  '**' + K + ' haczin kalkmasına sebebiyet veren alacaklı, o mala yönelik olarak hangi giderlerden sorumlu olur?**',
  ['Haczin konulması ve muhafazası gibi tüm giderlerden'],
  ['Yalnızca muhafaza giderlerinden', 'Yalnızca satış giderlerinden', 'Yalnızca yargılama giderlerinden', 'Yalnızca harçlardan', 'Borçlunun uğradığı manevi zarardan'],
  'Kanun m. 110/4 uyarınca birinci fıkra gereğince haczin kalkmasına sebebiyet veren alacaklı, o mala yönelik olarak haczin konulması ve muhafazası gibi tüm giderlerden sorumlu olur.')

s('orta', 'madde', [('111', (0, 1))],
  '**' + K + ' borçlu, alacaklının satış talebinden evvel borcunu muntazam taksitlerle ödemeyi taahhüt ederse icra muamelesinin durması için hangi şartlar aranır?**',
  ['Borçlunun kâfi miktar malının haczedilmiş bulunması', 'Her taksitin borcun dörtte birinden az olmaması', 'Taksitlerin aydan aya verilmesi', 'Müddetin üç aydan fazla olmaması', 'Birinci taksitin derhal verilmesi'],
  ['Taksitlerin haftalık ödenmesi', 'Müddetin bir yıldan fazla olması', 'Her taksitin borcun onda birinden az olmaması', 'Alacaklıdan noter onaylı muvafakat alınması', 'Borcun yarısının peşin ödenmesi', 'Borçlunun taşınmaz rehni göstermesi'],
  'Kanun m. 111/1-2 uyarınca borçlu satış talebinden evvel muntazam taksitle ödemeyi taahhüt eder ve ilk taksiti derhal verirse icra muamelesi durur; ancak kâfi miktar malın haczedilmiş olması, her taksitin borcun dörtte birinden az olmaması, taksitlerin aydan aya verilmesi ve müddetin üç aydan fazla olmaması şarttır.')

s('dip', 'vaka', [('111', (2,))],
  'Alacaklı ile borçlu, icra dairesinde borcun taksitlendirilmesi için art arda sözleşmeler yapmış ve toplam süre on iki yıla ulaşmıştır.\n**106 ve 150/e maddelerindeki süreler bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Süreler, on yılın aşıldığı tarihten itibaren kaldığı yerden işlemeye başlar.'],
  ['Süreler sözleşme süresince hiç işlemez.', 'Süreler yeniden başlar.', 'Süreler sözleşmenin başından itibaren işlemeye başlar.', 'Alacak zamanaşımına uğrar.', 'Haciz kendiliğinden kalkar.'],
  'Kanun m. 111/3 uyarınca taksit sözleşmelerinin devamı süresince m. 106 ve 150/e’deki süreler işlemez; ancak sözleşmelerin toplam süresinin on yılı aşması hâlinde, aştığı tarihten itibaren süreler kaldığı yerden işlemeye başlar.')

json.dump(OUT, open('d:/Yazılım/657astro/src/data/gys-sorular-ozgun-icra-iik-a.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(OUT))
