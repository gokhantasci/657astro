# Kapsam D: hiç aktif sorusu bulunmayan 5271, 2576, 2709, 5235, 6100, 7201, 4787, 5070, 5395, 2577, 4982 madde soruları
import json
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
exec(compile(open(D + 'gece-a-02-lib.py', encoding='utf-8').read(), 'lib', 'exec'))
_n = [0]
import re as _re


def alinti(kod, no, idxs=(0,)):
    # değişiklik/mülga künyeleri (ör. "(Mülga üçüncü cümle: 25/5/2005 – 5353/12 md.)") alıntıdan ayıklanır
    d = mev(kod)
    m = next(x for x in d['maddeler'] if x['no'] == no)
    parts = []
    for i in idxs:
        f = m['fikralar'][i]
        f = _re.sub(r'^Madde\s+.*?\s[\u2014\u2013-]\s+', '', f, count=1)
        f = _re.sub(r'\s*\((?:De[gğ]i[sş]ik|Ek|Mülga|Aynen)[^)]*\)\s*', ' ', f).strip()
        parts.append(f)
    t = ' '.join(parts)
    assert '\u2014' not in t and '\u2013' not in t, (kod, no, t)
    return t


def mk(kod, kanun, ad, bolum_vars):
    def t(sev, tur, mlbl, nos, soru, dogru, yanlis, acik, bolum=None):
        _n[0] += 1
        ms = [n for n, _ in nos]
        Q('kapsam-d-%03d' % _n[0], kod, bolum or bolum_vars, kanun, sev, tur,
          '%s m. %s' % (ad, mlbl), [(kod, m) for m in ms], nos, soru, dogru, yanlis, acik)
    return t

# ---------------------------------------------------------------- 5271 CMK
t5271 = mk('5271', '5271', '5271 s. Ceza Muhakemesi Kanunu', '5271:yazi-isleri-kapsam')
KC = '5271 sayılı Ceza Muhakemesi Kanunu’na göre'
KA = '5271:koruma-arama'

t5271('kolay', 'madde', '3', [('3', (0,))],
  f'{KC}, mahkemelerin görevleri nasıl belirlenir?',
  ['Kanunla belirlenir.'],
  ['Yönetmelikle belirlenir.', 'Cumhurbaşkanlığı kararnamesiyle belirlenir.', 'Adalet Bakanlığı genelgesiyle belirlenir.', 'Hâkimler ve Savcılar Kurulu kararıyla belirlenir.', 'Yargıtay içtihadıyla belirlenir.', 'Bölge adliye mahkemesi kararıyla belirlenir.'],
  'CMK m. 3/1 uyarınca mahkemelerin görevleri kanunla belirlenir; görev kuralları idari düzenlemelerle değiştirilemez.')

t5271('orta', 'madde', '71', [('71', (0,))],
  f'{KC}, usulünce çağrıldığı hâlde gelmeyen bilirkişi hakkında 60. maddenin birinci fıkrası hükmü uygulanır. Bu durum ayrıca hangi makama bildirilir?',
  ['Bilirkişilik bölge kuruluna'],
  ['Hâkimler ve Savcılar Kuruluna', 'Cumhuriyet başsavcılığına', 'Adalet Bakanlığı Personel Genel Müdürlüğüne', 'Barolar Birliği başkanlığına', 'Yargıtay Cumhuriyet Başsavcılığına', 'Ceza infaz kurumu müdürlüğüne'],
  'CMK m. 71 uyarınca usulünce çağrıldığı hâlde gelmeyen veya gelip de yeminden, oy ve görüş bildirmekten çekinen bilirkişiler hakkında 60. maddenin birinci fıkrası uygulanır ve durum bilirkişilik bölge kuruluna bildirilir.')

t5271('kolay', 'madde', '82', [('82', (0,))],
  f'{KC}, 75 ilâ 81. maddelerde öngörülen işlemlerin yapılması ile ilgili usuller nerede gösterilir?',
  ['Yönetmelikte gösterilir.'],
  ['Tüzükte gösterilir.', 'Kanunun ekindeki cetvelde gösterilir.', 'Adalet Bakanlığı genelgesinde gösterilir.', 'Yargıtay Ceza Genel Kurulu kararında gösterilir.', 'Hâkimler ve Savcılar Kurulu ilkelerinde gösterilir.', 'Cumhurbaşkanlığı genelgesinde gösterilir.'],
  'CMK m. 82 uyarınca 75 ilâ 81. maddelerde öngörülen işlemlerin yapılması ile ilgili usuller yönetmelikte gösterilir.')

t5271('orta', 'madde', '83/1', [('83', (0,))],
  f'{KC}, aşağıdakilerden hangileri keşfi yapmaya yetkilidir?',
  ['Hâkim', 'Mahkeme', 'Naip hâkim', 'İstinabe olunan hâkim veya mahkeme', 'Gecikmesinde sakınca bulunan hâllerde Cumhuriyet savcısı'],
  ['Her hâlde Cumhuriyet savcısı', 'Adli kolluk amiri', 'Katılan vekili', 'Mahkeme zabıt kâtibi', 'Bilirkişi', 'Gecikmesinde sakınca bulunan hâllerde kolluk amiri'],
  'CMK m. 83/1 uyarınca keşif, hâkim veya mahkeme veya naip hâkim ya da istinabe olunan hâkim veya mahkeme ile gecikmesinde sakınca bulunan hâllerde Cumhuriyet savcısı tarafından yapılır.')

t5271('orta', 'madde', '83/2', [('83', (1,))],
  f'{KC}, keşif tutanağına var olan durumun yanında aşağıdakilerden hangisi de yazılır?',
  ['Varlığı umulup da elde edilemeyen delillerin yokluğu'],
  ['Keşfe katılanların kişisel görüşleri', 'Hükme esas alınacak delillerin değerlendirmesi', 'Şüphelinin savunma stratejisi', 'Mağdurun kişilik özellikleri', 'Bilirkişi ücretinin hesabı', 'Suçun hukuki nitelendirmesi'],
  'CMK m. 83/2 uyarınca keşif tutanağına, var olan durum ile olayın özel niteliğine göre varlığı umulup da elde edilemeyen delillerin yokluğu da yazılır.')

t5271('kolay', 'madde', '84/1', [('84', (0,))],
  f'{KC}, keşif yapılması sırasında aşağıdakilerden hangileri hazır bulunabilir?',
  ['Şüpheli', 'Sanık', 'Mağdur', 'Müdafi', 'Vekil'],
  ['Basın mensubu', 'Komşular', 'Üçüncü kişi', 'Oda temsilcisi', 'Gazeteci', 'Bilirkişi yakını'],
  'CMK m. 84/1 uyarınca keşif yapılması sırasında şüpheli, sanık, mağdur ve bunların müdafii ve vekili hazır bulunabilirler.')

t5271('zor', 'vaka-yorum', '84/5', [('84', (4,))],
  'Tutuklu bulunan bir sanığın, hakkındaki davada yapılacak keşifte hazır bulundurulması gündeme gelmiştir.\n**Buna göre aşağıdakilerden hangisi CMK’ya uygundur?**',
  ['Hâkim veya mahkeme, ancak zorunlu sayılan hâllerde hazır bulundurulmasına karar verebilir.'],
  ['Keşifte hazır bulunması her hâlde zorunludur.', 'Keşifte hazır bulundurulmasına karar verilemez.', 'Keşifte hazır bulundurulmasına Cumhuriyet savcısı karar verir.', 'Keşifte hazır bulundurulması ceza infaz kurumu müdürünün iznine bağlıdır.', 'Keşifte hazır bulunması müdafiin talebiyle zorunlu hâle gelir.', 'Keşifte hazır bulundurulmasına kolluk amiri karar verir.'],
  'CMK m. 84/5 uyarınca şüpheli veya sanık tutuklu ise, hâkim veya mahkeme tarafından ancak zorunlu sayılan hâllerde keşifte hazır bulundurulmasına karar verilebilir.')

t5271('orta', 'madde', '85/1', [('85', (1,))],
  f'{KC}, kendisine yüklenen suç hakkında açıklamada bulunmuş olan şüpheliye yer gösterme işlemini kimler yaptırabilir?',
  ['Cumhuriyet savcısı', '250. maddenin birinci fıkrasındaki suçlarda adli kolluk amiri'],
  ['Her suçta adli kolluk amiri', 'Sulh ceza hâkimi tek başına', 'Şüphelinin müdafii', 'Mağdurun vekili', 'Her suçta kolluk görevlisi', 'Bilirkişi'],
  'CMK m. 85/1 uyarınca yer gösterme işlemini Cumhuriyet savcısı yaptırabilir; 250. maddenin birinci fıkrası kapsamına giren suçlarda adli kolluk amiri de yetkilidir.')

t5271('orta', 'vaka-yorum', '85/2-3', [('85', (2, 3))],
  'Cumhuriyet savcısı, suçu açıklamış olan şüpheliye yer gösterme işlemi yaptırmıştır. Şüphelinin müdafii de olay yerine gelmiştir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Müdafi, soruşturmayı geciktirmemek kaydıyla işlem sırasında hazır bulunabilir.'],
  ['Müdafi, işlem sırasında hiçbir hâlde hazır bulunamaz.', 'Müdafi, işlem sırasında hazır bulunmak zorundadır.', 'Müdafi, ancak hâkim kararıyla hazır bulunabilir.', 'Müdafi, yalnızca işlem tutanağını imzalamak üzere çağrılır.', 'Müdafi, işlem bittikten sonra sonuçtan haberdar edilir.', 'Müdafi, ancak şüphelinin yazılı talebiyle hazır bulunabilir.'],
  'CMK m. 85/2 uyarınca soruşturmayı geciktirmemek kaydıyla müdafi de yer gösterme işlemi sırasında hazır bulunabilir; m. 85/3 uyarınca işlem, 169. maddeye uygun olarak tutanağa bağlanır.')

t5271('orta', 'madde', '86/1', [('86', (0,))],
  f'{KC}, ölü muayenesinden veya otopsiden önce ölünün kimliği nasıl belirlenir?',
  ['Her suretle ve özellikle kendisini tanıyanlara gösterilerek belirlenir.'],
  ['Yalnızca adli sicil kaydı üzerinden belirlenir.', 'Nüfus müdürlüğünün yazısıyla belirlenir.', 'Şüphelinin beyanıyla kesin olarak belirlenir.', 'Muhtarın yazılı bildirimi ile belirlenir.', 'Kimlik tespiti otopsiden sonra yapılır.', 'Ölünün yakınlarının dilekçesiyle belirlenir.'],
  'CMK m. 86/1 uyarınca engelleyici sebepler olmadıkça ölü muayenesinden veya otopsiden önce ölünün kimliği her suretle ve özellikle kendisini tanıyanlara gösterilerek belirlenir.')

t5271('orta', 'madde', '86/2-3', [('86', (1, 2))],
  f'{KC}, ölünün adlî muayenesi nasıl yapılır?',
  ['Cumhuriyet savcısının huzurunda ve bir hekim görevlendirilerek yapılır.'],
  ['Kolluk amirinin huzurunda ve iki hekim görevlendirilerek yapılır.', 'Sulh ceza hâkiminin huzurunda ve bir adli tıp uzmanı görevlendirilerek yapılır.', 'Cumhuriyet savcısının huzurunda ve iki hekim görevlendirilerek yapılır.', 'Mahkeme heyetinin huzurunda ve bir bilirkişi görevlendirilerek yapılır.', 'Kolluk görevlisinin huzurunda ve bir hekim görevlendirilerek yapılır.'],
  'CMK m. 86/3 uyarınca ölünün adlî muayenesi Cumhuriyet savcısının huzurunda ve bir hekim görevlendirilerek yapılır. Tıbbî belirtiler, ölüm zamanı ve ölüm nedenini belirlemek için tüm bulgular saptanır (m. 86/2).')

t5271('zor', 'madde', '87/1', [('87', (0,))],
  f'{KC}, zorunluluk bulunduğu için otopsi işlemi tek hekim tarafından yapılmışsa bu durum nasıl işlem görür?',
  ['Otopsi raporunda açıkça belirtilir.'],
  ['Otopsi geçersiz sayılır.', 'Otopsi, bölge adliye mahkemesinin onayına sunulur.', 'Otopsi, bir ay içinde ikinci hekimce yinelenir.', 'Cumhuriyet savcısına sözlü olarak bildirilir.', 'Durum yalnızca ölünün yakınlarına bildirilir.', 'Otopsi hâkim kararı olmadan hükümsüz kalır.'],
  'CMK m. 87/1 uyarınca zorunluluk bulunduğunda otopsi işlemi bir hekim tarafından da yapılabilir; bu durum otopsi raporunda açıkça belirtilir.')

t5271('orta', 'vaka-yorum', '87/3', [('87', (2,))],
  'Hayatını kaybeden bir kişiyi ölümünden hemen önceki hastalığında tedavi etmiş olan doktorun, otopsi ile ilgili durumu tartışılmaktadır.\n**Buna göre bu doktor bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Otopsi yapma görevi verilemez; ancak otopsi sırasında hazır bulunması ve hastalığın seyri hakkında bilgi vermesi istenebilir.'],
  ['Otopsi yapma görevi yalnızca bu doktora verilebilir.', 'Otopsi yapma görevi bu doktora verilebilir ve hazır bulunması istenemez.', 'Otopsi sırasında hazır bulunması hiçbir hâlde istenemez.', 'Otopsi yapma görevi Cumhuriyet savcısının onayıyla verilebilir.', 'Otopsi yapma görevi ancak ölenin yakınlarının rızasıyla verilebilir.'],
  'CMK m. 87/3 uyarınca ölümünden hemen önceki hastalığında öleni tedavi etmiş olan tabibe otopsi yapma görevi verilemez; ancak bu tabibin otopsi sırasında hazır bulunması ve hastalığın seyri hakkında bilgi vermesi istenebilir.')

t5271('zor', 'madde', '87/4', [('87', (3,))],
  f'{KC}, gömülmüş bir cesedin incelenmesi veya otopsi yapılması için mezardan çıkarılmasına soruşturma evresinde kim karar verir?',
  ['Cumhuriyet savcısı'],
  ['Sulh ceza hâkimi', 'Cumhuriyet başsavcılığı kalem amiri', 'Adli kolluk amiri', 'Mahkeme başkanı', 'Mülki idare amiri', 'Adli tıp kurumu başkanı'],
  'CMK m. 87/4 uyarınca mezardan çıkarma kararı soruşturma evresinde Cumhuriyet savcısı, kovuşturma evresinde mahkeme tarafından verilir.')

t5271('orta', 'madde', '88', [('88', (0,))],
  f'{KC}, yeni doğanın cesedi üzerinde adlî muayene veya otopside aşağıdakilerden hangileri saptanır?',
  ['Doğum sırasında veya doğumdan sonra yaşam bulgularının varlığı', 'Olağan süresinde doğup doğmadığı', 'Biyolojik olarak yaşamını rahim dışında sürdürebilecek kadar olgunlaşmış olup olmadığı'],
  ['Annenin sosyal güvenlik durumu', 'Doğumun gerçekleştiği yerin tapu kaydı', 'Doğuma yardım edenin mesleki sicili', 'Çocuğun gelecekteki velayet durumu', 'Çocuğun nüfus kaydına işlenme tarihi', 'Babanın kimliği'],
  'CMK m. 88 uyarınca yeni doğanın cesedi üzerinde adlî muayene veya otopside yaşam bulgularının varlığı, olağan süresinde doğup doğmadığı, biyolojik olarak yaşamını rahim dışında sürdürebilecek kadar olgunlaşmış olup olmadığı veya yaşama yeteneği bulunup bulunmadığı saptanır.')

t5271('orta', 'madde', '103/1', [('103', (0,))],
  f'{KC}, şüphelinin adlî kontrol altına alınarak serbest bırakılmasını sulh ceza hâkiminden kimler isteyebilir?',
  ['Cumhuriyet savcısı', 'Tutuklama kararı verilmiş şüpheli', 'Tutuklanan şüphelinin müdafii'],
  ['Mağdurun vekili', 'Tutuklanan şüphelinin eşi', 'Adli kolluk amiri', 'Ceza infaz kurumu müdürü', 'Baro başkanı', 'Şikâyetçi'],
  'CMK m. 103/1 uyarınca Cumhuriyet savcısı, şüphelinin adlî kontrol altına alınarak serbest bırakılmasını sulh ceza hâkiminden isteyebilir; hakkında tutuklama kararı verilmiş şüpheli ve müdafii de aynı istemde bulunabilir.', bolum=KA)

t5271('orta', 'vaka-yorum', '103/2', [('103', (1,))],
  'Soruşturma evresinde tutuklu bulunan bir şüpheli hakkında Cumhuriyet savcısı, tutuklamanın artık gereksiz olduğu kanısına varmıştır.\n**Buna göre Cumhuriyet savcısı aşağıdakilerden hangisini yapar?**',
  ['Şüpheliyi re’sen serbest bırakır.'],
  ['Şüpheliyi ancak mahkeme kararıyla serbest bırakır.', 'Şüpheliyi ancak Yargıtay kararıyla serbest bırakır.', 'Şüphelinin serbest bırakılması için kolluk amirinden izin alır.', 'Şüpheliyi ancak şüphelinin talebi üzerine serbest bırakır.', 'Şüpheliyi tutuklu bırakarak iddianame düzenler.'],
  'CMK m. 103/2 uyarınca soruşturma evresinde Cumhuriyet savcısı adlî kontrol veya tutuklamanın artık gereksiz olduğu kanısına varacak olursa şüpheliyi re’sen serbest bırakır.', bolum=KA)

t5271('orta', 'madde', '104/1-2', [('104', (0, 1))],
  f'{KC}, tutukluluk hâlinin devamına veya salıverilmeye ilişkin bir karara karşı hangi kanun yoluna başvurulabilir?',
  ['İtiraz'],
  ['Temyiz', 'İstinaf', 'Direnme', 'Yargılamanın yenilenmesi', 'Kanun yararına bozma', 'Karar düzeltme'],
  'CMK m. 104/2 uyarınca şüpheli veya sanığın tutukluluk hâlinin devamına veya salıverilmesine hâkim veya mahkemece karar verilir; bu kararlara itiraz edilebilir.', bolum=KA)

t5271('zor', 'madde', '104/3', [('104', (2,))],
  f'{KC}, dosya bölge adliye mahkemesine veya Yargıtaya geldiğinde salıverilme istemi hakkındaki karar nasıl verilir?',
  ['Dosya üzerinde yapılacak incelemeden sonra verilir; karar re’sen de verilebilir.'],
  ['Duruşma açılarak sanığın dinlenmesinden sonra verilir; karar re’sen verilemez.', 'Cumhuriyet başsavcısının yazılı görüşü alınmadan verilemez.', 'İlk derece mahkemesine geri gönderilerek verilir; karar re’sen verilemez.', 'Yalnızca sanığın başvurusu üzerine, inceleme yapılmaksızın verilir.', 'Sulh ceza hâkimliğinin görüşü alınarak verilir; karar re’sen verilemez.'],
  'CMK m. 104/3 uyarınca dosya bölge adliye mahkemesine veya Yargıtaya geldiğinde salıverilme istemi hakkındaki karar, ilgili daire veya Ceza Genel Kurulunca dosya üzerinde yapılacak incelemeden sonra verilir; bu karar re’sen de verilebilir.', bolum=KA)

t5271('orta', 'madde', '105', [('105', (1,))],
  f'{KC}, adlî kontrol ve tutukluluğun incelenmesine ilişkin 103 ve 104. maddeler uyarınca yapılan istem üzerine merciince kaç gün içinde karar verilir?',
  ['Üç gün'],
  ['Bir gün', 'İki gün', 'Beş gün', 'Yedi gün', 'On gün', 'On beş gün'],
  'CMK m. 105/1 uyarınca 103 ve 104. maddeler uyarınca yapılan istem üzerine, merciince Cumhuriyet savcısı, şüpheli, sanık veya müdafiin görüşü alındıktan sonra üç gün içinde istemin kabulüne, reddine veya adlî kontrol uygulanmasına karar verilir.', bolum=KA)

t5271('akademik', 'vaka-yorum', '105 ve 104', [('105', (1,)), ('104', (0,))],
  'Örgüt faaliyeti çerçevesinde işlenen bir suç nedeniyle tutuklu bulunan sanık, 104. madde uyarınca salıverilmesini istemiştir.\n**Buna göre merciin bu istem hakkında karar verme süresi aşağıdakilerden hangisidir?**',
  ['Yedi gün'],
  ['Bir gün', 'İki gün', 'Üç gün', 'Beş gün', 'On gün', 'On beş gün'],
  'CMK m. 105/1 uyarınca istem hakkında karar süresi üç gündür; ancak 103. maddenin birinci fıkrasının birinci cümlesi uyarınca yapılan istemler hariç olmak üzere örgüt faaliyeti çerçevesinde işlenen suçlar bakımından bu süre yedi gün olarak uygulanır. 104. madde kapsamındaki istem bu istisnanın dışında kalmadığından süre yedi gündür.', bolum=KA)

t5271('orta', 'madde', '106/1', [('106', (0,))],
  f'{KC}, salıverilecek şüpheli veya sanık adresini ve varsa telefon numarasını kime bildirmekle yükümlüdür?',
  ['Yetkili yargı merciine', 'Tutukevinin müdürüne'],
  ['Mağdurun vekiline', 'Baro başkanlığına', 'Kolluk amirine', 'Muhtara', 'Adli sicil müdürlüğüne', 'Katılan vekiline'],
  'CMK m. 106/1 uyarınca salıverilmeden önce şüpheli veya sanık, yetkili yargı merciine veya tutukevinin müdürüne adresini ve varsa telefon numarasını bildirmekle yükümlüdür.', bolum=KA)

t5271('zor', 'madde', '106/2', [('106', (1,))],
  f'{KC}, şüpheli veya sanığın önceden verdiği adreslerdeki değişiklikleri bildirmesi aşağıdaki yollardan hangileriyle yapılabilir?',
  ['Yeniden beyanda bulunmak suretiyle', 'İadeli taahhütlü mektupla'],
  ['Adi posta ile', 'Telefonla sözlü bildirimle', 'Kısa mesajla', 'Muhtara verilecek sözlü beyanla', 'Kolluk görevlisine verilecek sözlü ifadeyle', 'Üçüncü kişiye yaptırılacak bildirimle'],
  'CMK m. 106/2 uyarınca şüpheli veya sanığa, soruşturmanın veya kovuşturmanın sona erdirileceği tarihe kadar, yeniden beyanda bulunmak suretiyle veya iadeli taahhütlü mektupla önceden verdiği adreslerdeki her türlü değişiklikleri bildirmesi ihtar olunur.', bolum=KA)

t5271('akademik', 'madde', '113/1-b', [('113', (3, 4, 5))],
  f'{KC}, şüpheli veya sanık tarafından gösterilecek güvencenin karşıladığı ödemeler hangi sıraya göre yapılır?',
  ['Katılanın masrafları ile zararlar, kamusal giderler, para cezaları'],
  ['Kamusal giderler, katılanın masrafları ile zararlar, para cezaları', 'Para cezaları, kamusal giderler, katılanın masrafları ile zararlar', 'Katılanın masrafları ile zararlar, para cezaları, kamusal giderler', 'Kamusal giderler, para cezaları, katılanın masrafları ile zararlar', 'Para cezaları, katılanın masrafları ile zararlar, kamusal giderler'],
  'CMK m. 113/1-b uyarınca ödemeler şu sıraya göre yapılır: 1) katılanın yaptığı masraflar, suçun neden olduğu zararların giderilmesi ve eski hâle getirme (nafaka borçları dâhil), 2) kamusal giderler, 3) para cezaları.', bolum=KA)

t5271('orta', 'madde', '113/2', [('113', (6,))],
  f'{KC}, şüpheli veya sanığı güvence göstermeye zorunlu kılan kararda aşağıdakilerden hangisi gösterilir?',
  ['Güvencenin karşıladığı kısımlar ayrı ayrı gösterilir.'],
  ['Güvencenin Devlet Hazinesine gelir yazılacağı tarih gösterilir.', 'Güvencenin yalnızca para cezasını karşılayacağı belirtilir.', 'Güvencenin geri verileceği süre gösterilir.', 'Güvence yerine geçecek kefilin adresi gösterilir.', 'Güvence tutarının katılan tarafından belirleneceği belirtilir.'],
  'CMK m. 113/2 uyarınca şüpheli veya sanığı güvence göstermeye zorunlu kılan kararda, güvencenin karşıladığı kısımlar ayrı ayrı gösterilir.', bolum=KA)

t5271('zor', 'vaka-yorum', '115/2', [('115', (1,))],
  'Güvence göstererek serbest bırakılan bir sanık hakkında yargılama sonunda beraat kararı verilmiştir. Güvencenin suç mağduruna veya nafaka alacaklısına verilmemiş olan ikinci kısmı sorulmaktadır.\n**Buna göre bu kısım hakkında aşağıdakilerden hangisi doğrudur?**',
  ['Sanığa geri verilir.'],
  ['Devlet Hazinesine gelir yazılır.', 'Mağdura ödenir.', 'Kamusal giderlere mahsup edilir.', 'Para cezası olarak tahsil edilir.', 'Katılanın vekiline ödenir.'],
  'CMK m. 115/2 uyarınca güvencenin, suç mağduruna veya nafaka alacaklısına verilmemiş olan ikinci kısmı, kovuşturmaya yer olmadığı veya beraat kararları verildiğinde de şüpheli veya sanığa geri verilir.', bolum=KA)

t5271('akademik', 'madde', '115/3', [('115', (2,))],
  f'{KC}, hükümlülük hâlinde güvence nasıl kullanılır?',
  ['113. maddenin birinci fıkrasının (b) bendindeki hükümlere göre kullanılır, fazlası geri verilir.'],
  ['Tamamı Devlet Hazinesine gelir yazılır.', 'Önce para cezalarına, sonra katılanın zararlarına ayrılır.', 'Yalnızca katılanın masraflarına ayrılır, fazlası Hazineye irat kaydedilir.', 'Tamamı katılana ödenir.', 'Yalnızca kamusal giderlere ayrılır, fazlası geri verilir.'],
  'CMK m. 115/3 uyarınca hükümlülük hâlinde güvence 113. maddenin birinci fıkrasının (b) bendinde yer alan hükümlere göre kullanılır, fazlası geri verilir.', bolum=KA)

t5271('orta', 'madde', '140/A', [('140/A', (1,))],
  f'{KC}, 135 ila 140. maddelerde düzenlenen koruma tedbirlerinin uygulanmasına ilişkin usul ve esaslar hangi düzenlemeyle belirlenir?',
  ['Yönetmelikle'],
  ['Genelgeyle', 'Tebliğle', 'Tüzükle', 'Yargıtay kararıyla', 'Hâkimler ve Savcılar Kurulu kararıyla', 'Başsavcılık talimatıyla'],
  'CMK m. 140/A uyarınca 135 ila 140. maddelerde düzenlenen koruma tedbirlerinin uygulanmasına ilişkin usul ve esaslar yönetmelikle düzenlenir.', bolum=KA)

t5271('orta', 'vaka-yorum', '152', [('152', (0,))],
  'Aynı suçtan yargılanan üç sanığın yararları birbirine uygundur ve sanıklar ortak bir müdafi görevlendirilmesini istemektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Sanıkların savunması aynı müdafie verilebilir.'],
  ['Her sanık için ayrı müdafi görevlendirilmesi zorunludur.', 'Aynı müdafie yalnızca iki sanığın savunması verilebilir.', 'Aynı müdafie ancak mahkeme heyetinin oybirliğiyle savunma verilebilir.', 'Aynı müdafie yalnızca soruşturma evresinde savunma verilebilir.', 'Aynı müdafie ancak Cumhuriyet savcısının izniyle savunma verilebilir.'],
  'CMK m. 152 uyarınca yararları birbirine uygun olan birden fazla şüpheli veya sanığın savunması aynı müdafie verilebilir.')

t5271('orta', 'madde', '238/1', [('238', (0,))],
  f'{KC}, kamu davasına katılma, kamu davasının açılmasından sonra hangi yollarla olur?',
  ['Mahkemeye dilekçe verilmesi', 'Katılma istemini içeren sözlü başvurunun duruşma tutanağına geçirilmesi'],
  ['Cumhuriyet savcılığına dilekçe verilmesi', 'Kolluğa verilen ifadede katılma isteğinin belirtilmesi', 'Noter aracılığıyla ihtarname gönderilmesi', 'Sulh ceza hâkimliğine başvurulması', 'Baro başkanlığına bildirimde bulunulması', 'Mağdurun yakınları aracılığıyla bildirimde bulunulması'],
  'CMK m. 238/1 uyarınca katılma, kamu davasının açılmasından sonra mahkemeye dilekçe verilmesi veya katılma istemini içeren sözlü başvurunun duruşma tutanağına geçirilmesi suretiyle olur.')

t5271('zor', 'madde', '238/3', [('238', (2,))],
  f'{KC}, davaya katılma isteminin uygun olup olmadığına karar verilmeden önce aşağıdakilerden hangileri dinlenir?',
  ['Cumhuriyet savcısı', 'Sanık', 'Varsa sanığın müdafii'],
  ['Tanıklar', 'Bilirkişi', 'Suçtan zarar görenin yakınları', 'Adli kolluk amiri', 'Mahkeme zabıt kâtibi', 'Meslek odası temsilcisi'],
  'CMK m. 238/3 uyarınca Cumhuriyet savcısının, sanık ve varsa müdafiinin dinlenmesinden sonra davaya katılma isteminin uygun olup olmadığına karar verilir.')

t5271('orta', 'vaka-yorum', '240', [('240', (0, 1))],
  'Bir ceza davasında suçtan zarar gören kişi davaya katılmıştır. Tarihi belirlenmiş duruşma günü yaklaşmış, ancak vaktin darlığından katılan kimse çağrılamamıştır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Duruşma ve yargılama usulüne ilişkin diğer işlemler belirli gününde yapılır.'],
  ['Duruşma, katılan çağrılıncaya kadar ertelenmek zorundadır.', 'Davanın görülmesi, katılma nedeniyle durur.', 'Katılan çağrılamadığı için katılma hükümsüz kalır.', 'Duruşma, Cumhuriyet savcısının talebiyle ertelenir.', 'Katılan çağrılamadığı için dava düşer.'],
  'CMK m. 240 uyarınca katılma davayı durdurmaz; tarihi belirlenmiş olan duruşma ve yargılama usulüne ilişkin diğer işlemler vaktin darlığından dolayı katılan kimse çağrılamayacak veya kendisine haber verilemeyecek olsa bile belirli gününde yapılır.')

t5271('orta', 'madde', '242/1', [('242', (0,))],
  f'{KC}, katılan kanun yollarına nasıl başvurabilir?',
  ['Cumhuriyet savcısına bağlı olmaksızın başvurabilir.'],
  ['Yalnızca Cumhuriyet savcısı da başvurmuşsa başvurabilir.', 'Yalnızca sanığın yararına başvurabilir.', 'Cumhuriyet savcısının onayıyla başvurabilir.', 'Başvuru için mahkemeden ayrıca izin almak zorundadır.', 'Yalnızca temyiz yoluna başvurabilir.'],
  'CMK m. 242/1 uyarınca katılan, Cumhuriyet savcısına bağlı olmaksızın kanun yollarına başvurabilir.')

t5271('orta', 'madde', '242/2', [('242', (1,))],
  f'{KC}, karar katılanın başvurusu üzerine bozulursa işi yeniden kim takip eder?',
  ['Cumhuriyet savcısı'],
  ['Katılan', 'Katılanın vekili', 'Sanığın müdafii', 'Bölge adliye mahkemesi başkanı', 'Mahkeme başkanı', 'Mağdurun mirasçıları'],
  'CMK m. 242/2 uyarınca karar, katılanın başvurusu üzerine bozulursa, Cumhuriyet savcısı işi yeniden takip eder.')

t5271('orta', 'madde', '243/1', [('243', (0,))],
  f'{KC}, aşağıdakilerden hangileri hâlinde kamu davasına katılma hükümsüz kalır?',
  ['Katılanın vazgeçmesi', 'Katılanın ölmesi'],
  ['Duruşmanın ertelenmesi', 'Katılanın adresini değiştirmesi', 'Katılan vekilinin değişmesi', 'Cumhuriyet savcısının değişmesi', 'Sanığın müdafiinin değişmesi', 'Davanın başka mahkemeye devredilmesi'],
  'CMK m. 243/1 uyarınca katılan vazgeçerse veya ölürse katılma hükümsüz kalır; mirasçılar katılanın haklarını takip etmek üzere davaya katılabilirler.')

t5271('zor', 'vaka-yorum', '243 mirasçı', [('243', (0,))],
  'Kamu davasına katılan kişi, dava devam ederken vefat etmiştir. Mirasçıları, murisin haklarını takip etmek istemektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Mirasçılar, katılanın haklarını takip etmek üzere davaya katılabilirler.'],
  ['Mirasçılar davaya katılamaz; dava düşer.', 'Mirasçılar yalnızca tanık olarak dinlenebilir.', 'Mirasçılar yalnızca Cumhuriyet savcısı aracılığıyla hak talep edebilir.', 'Katılma kendiliğinden mirasçılara geçer ve ayrıca başvuru gerekmez.', 'Mirasçılar yalnızca tazminat davası açabilir.'],
  'CMK m. 243/1 uyarınca katılan ölürse katılma hükümsüz kalır; ancak mirasçılar katılanın haklarını takip etmek üzere davaya katılabilirler.')

t5271('orta', 'madde', '258', [('258', (0,))],
  f'{KC}, müsadere usulünde 256. maddeye göre verilecek hükümlere karşı Cumhuriyet savcısı, katılan ve 257. maddede belirlenen kişiler için hangi kanun yolu açıktır?',
  ['İstinaf'],
  ['Temyiz', 'İtiraz', 'Direnme', 'Yargılamanın yenilenmesi', 'Kanun yararına bozma', 'Karar düzeltme'],
  'CMK m. 258 uyarınca 256. maddeye göre verilecek hükümlere karşı Cumhuriyet savcısı, katılan ve 257. maddede belirlenen kişiler için istinaf yolu açıktır.')

t5271('zor', 'vaka-yorum', '283', [('283', (0,))],
  'Sanık hakkında verilen mahkûmiyet hükmüne karşı yalnızca sanık istinaf yoluna başvurmuş, Cumhuriyet savcısı ve katılan başvurmamıştır. Hüküm bölge adliye mahkemesince yeniden verilecektir.\n**Buna göre yeniden verilen hükümdeki ceza bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Önceki hükümle belirlenmiş olan cezadan daha ağır olamaz.'],
  ['Önceki hükümle belirlenmiş olan cezanın yarısını aşamaz.', 'Önceki hükümle belirlenmiş cezadan daha ağır olabilir.', 'Önceki hükümle belirlenmiş cezanın aynısı olmak zorundadır.', 'Önceki ceza en fazla bir derece artırılabilir.', 'Önceki hükümle belirlenmiş cezadan daha hafif olamaz.'],
  'CMK m. 283 uyarınca istinaf yoluna yalnız sanık lehine başvurulmuşsa, yeniden verilen hüküm önceki hükümle belirlenmiş olan cezadan daha ağır olamaz.')

t5271('orta', 'madde', '284', [('284', (0, 1))],
  f'{KC}, bölge adliye mahkemesi karar ve hükümlerine karşı aşağıdakilerden hangisi doğrudur?',
  ['Direnilemez; itiraz ve temyize ilişkin hükümler saklıdır.'],
  ['Direnilebilir; temyiz yolu kapalıdır.', 'Yalnızca aynı mahkemeye karar düzeltme başvurusu yapılabilir.', 'Her hâlde ikinci kez istinaf yoluna başvurulabilir.', 'Yalnızca Cumhuriyet savcısı direnebilir.', 'Direnme kararı verilebilir ve bu karar kesindir.'],
  'CMK m. 284 uyarınca bölge adliye mahkemesi karar ve hükümlerine karşı direnilemez; bunlara karşı herhangi bir kanun yoluna gidilemez. İtiraz ve temyize ilişkin hükümler saklıdır.')

t5271('zor', 'vaka-yorum', '287', [('287', (0,))],
  'Yargılama sırasında mahkeme, hükme esas teşkil eden bir ara karar vermiştir ve bu karara karşı ayrıca başvurulabilecek başka bir kanun yolu öngörülmemiştir.\n**Buna göre bu karar hakkında aşağıdakilerden hangisi doğrudur?**',
  ['Hükümle beraber temyiz olunabilir.'],
  ['Temyiz edilemez.', 'Ayrı bir temyiz başvurusuyla incelenebilir.', 'Ancak Cumhuriyet savcısı temyiz edebilir.', 'Hükümden önce kendiliğinden kesinleşir.', 'İtiraz yoluyla incelenebilir.'],
  'CMK m. 287 uyarınca hükümden önce verilip hükme esas teşkil eden veya başkaca kanun yolu öngörülmemiş olan mahkeme kararları da hükümle beraber temyiz olunabilir.')

t5271('akademik', 'madde', '292', [('292', (0,))],
  f'{KC}, sanığın aleyhine, yokluğunda verilen hükümlerde eski hâle getirme istemiyle ilgili olarak kaçıncı madde hükümleri uygulanır?',
  ['274. madde'],
  ['272. madde', '273. madde', '275. madde', '260. madde', '40. madde', '288. madde'],
  'CMK m. 292 uyarınca sanığın aleyhine, yokluğunda verilen hükümlerde eski hâle getirme istemiyle ilgili olarak 274. madde hükümleri uygulanır.')

t5271('orta', 'madde', '293', [('293', (0,))],
  f'{KC}, süresi içinde yapılan temyiz başvurusunun hukuki sonucu aşağıdakilerden hangisidir?',
  ['Hükmün kesinleşmesini engeller.'],
  ['Hükmün açıklanmasını engeller.', 'Hükmü kendiliğinden ortadan kaldırır.', 'Sanığın tutukluluğunu kendiliğinden sona erdirir.', 'Dosyanın başka mahkemeye gönderilmesini sağlar.', 'Hükmün tebliğini engeller.', 'Mahkemenin görevsizliğine yol açar.'],
  'CMK m. 293/1 uyarınca süresi içinde yapılan temyiz başvurusu, hükmün kesinleşmesini engeller.')

t5271('orta', 'madde', '294/2', [('294', (1,))],
  f'{KC}, temyiz sebebi hükmün hangi yönüne ilişkin olabilir?',
  ['Hukukî yönüne'],
  ['Maddî yönüne', 'Delillerin takdirine', 'Cezanın uygun görülüp görülmediğine', 'Şekli yönüne', 'Hâkimin kanaatine', 'Olayın gerçeklik yönüne'],
  'CMK m. 294/2 uyarınca temyiz sebebi, ancak hükmün hukukî yönüne ilişkin olabilir.')

t5271('zor', 'madde', '294/1', [('294', (0,))],
  f'{KC}, Cumhuriyet savcısı temyiz dilekçesinde aşağıdakilerden hangisini açıkça belirtir?',
  ['Temyiz isteğinin sanığın yararına veya aleyhine olduğunu'],
  ['Temyiz isteğinin bölge adliye mahkemesince reddedilmesi gerektiğini', 'Yargıtay dairesinin hangi üyelerden oluşacağını', 'Temyiz incelemesinin duruşmalı yapılmasını istediğini', 'Hükmün hangi tarihte kesinleşeceğini', 'Temyiz sebebinin hükmün maddî yönüne ilişkin olduğunu'],
  'CMK m. 294/1 uyarınca temyiz eden hükmün neden dolayı bozulmasını istediğini temyiz başvurusunda göstermek zorundadır; Cumhuriyet savcısı temyiz dilekçesinde, temyiz isteğinin sanığın yararına veya aleyhine olduğunu açıkça belirtir.')

t5271('orta', 'madde', '300/2', [('300', (1,))],
  f'{KC}, Yargıtayda yapılan temyiz duruşmasında her hâlde son söz kimindir?',
  ['Sanığın'],
  ['Müdafiin', 'Katılanın', 'Vekilin', 'Savcının', 'Raportörün', 'Tarafın'],
  'CMK m. 300/2 uyarınca duruşmada Yargıtay Cumhuriyet Başsavcısı veya yerine görevlendirdiği Yargıtay Cumhuriyet savcısı, sanık, müdafii, katılan ve vekili iddia ve savunmalarını açıklar; temyizi istemiş olan tarafa önce söz verilir ve her hâlde son söz sanığındır.')

t5271('zor', 'madde', '300/1', [('300', (0,))],
  f'{KC}, Yargıtayda temyiz duruşması açılmadan önce hangi işlemler gerçekleştirilir?',
  ['Görevlendirilen üye veya tetkik hâkimi tarafından hazırlanan rapor üyelere açıklanır.', 'Üyeler ayrıca bizzat dosyayı incelerler.'],
  ['Sanığa son savunması için çağrı kâğıdı gönderilir.', 'Katılanın tazminat talebi hakkında hüküm verilir.', 'Bölge adliye mahkemesinden yeniden gerekçeli karar istenir.', 'Cumhuriyet savcısı iddianameyi yeniden düzenler.', 'Tanıklar yeniden dinlenir.', 'Hükmün infazına ilişkin tedbirler alınır.'],
  'CMK m. 300/1 uyarınca duruşmadan önce görevlendirilen üye veya tetkik hâkimi tarafından hazırlanan rapor üyelere açıklanır; üyeler ayrıca bizzat dosyayı incelerler ve bu hususlar gerçekleştikten sonra duruşma açılır.')

t5271('orta', 'madde', '302/1', [('302', (0,))],
  f'{KC}, bölge adliye mahkemesinin temyiz olunan hükmünün Yargıtayca hukuka uygun bulunması hâlinde nasıl karar verilir?',
  ['Temyiz isteminin esastan reddine karar verilir.'],
  ['Hüküm kendiliğinden bozulur.', 'Dosya yeniden istinaf incelemesine gönderilir.', 'Temyiz isteminin kabulüne karar verilir.', 'Hüküm düzeltilerek onanır ve dosya mahkemeye gönderilmez.', 'Temyiz isteminin usulden reddine karar verilir.'],
  'CMK m. 302/1 uyarınca bölge adliye mahkemesinin temyiz olunan hükmünün Yargıtayca hukuka uygun bulunması hâlinde temyiz isteminin esastan reddine karar verilir.')

t5271('zor', 'madde', '302/2-3', [('302', (1, 2))],
  f'{KC}, Yargıtay hükmü temyiz dilekçesinde gösterilen sebeplerle bozduğunda ilâmda hangileri gösterilir?',
  ['Bozma sebepleri ayrı ayrı', 'Dilekçede açıklanmamış olsa bile saptanan bütün diğer hukuka aykırılık hâlleri'],
  ['Yalnızca dilekçede açıklanan bozma sebepleri', 'Yalnızca hükmü etkilemeyen şekli eksiklikler', 'Yalnızca katılanın lehine olan hukuka aykırılıklar', 'Hükmü veren hâkimin disiplin sorumluluğu', 'Yeniden yargılamada uygulanacak ceza miktarı', 'Sanığın tutukluluğunun devamına ilişkin gerekçe'],
  'CMK m. 302/2 uyarınca bozma sebepleri ilâmda ayrı ayrı gösterilir; m. 302/3 uyarınca hüküm temyiz dilekçesinde gösterilen sebeplerle bozulduğunda, dilekçede açıklanmış olmasa bile saptanan bütün diğer hukuka aykırılık hâlleri de ilâmda gösterilir.')

t5271('akademik', 'madde', '302/4', [('302', (3,))],
  f'{KC}, hükmün bozulmasına neden olan hukuka aykırılık, bu hükme esas olarak saptanan işlemlerden kaynaklanmışsa bu işlemler bakımından aşağıdakilerden hangisi doğrudur?',
  ['Bu işlemler de aynı zamanda bozulur.'],
  ['Bu işlemler geçerliliğini korur.', 'Bu işlemler Cumhuriyet savcısının kararıyla yenilenir.', 'Bu işlemler yalnızca sanık lehine ise bozulur.', 'Bu işlemler bölge adliye mahkemesince yeniden onaylanır.', 'Bu işlemlerin bozulması için ayrı bir temyiz başvurusu gerekir.'],
  'CMK m. 302/4 uyarınca hükmün bozulmasına neden olan hukuka aykırılık, bu hükme esas olarak saptanan işlemlerden kaynaklanmış ise, bunlar da aynı zamanda bozulur.')

t5271('zor', 'madde', '305', [('305', (0,))],
  f'{KC}, Yargıtayın temyiz duruşmasında hüküm 231. madde gereğince açıklanamıyorsa duruşmanın bitiminden itibaren kaç gün içinde karar verilir?',
  ['Yedi gün'],
  ['Üç gün', 'Beş gün', 'On gün', 'On beş gün', 'Otuz gün', 'Kırk beş gün'],
  'CMK m. 305 uyarınca hüküm 231. madde gereğince açıklanır; buna olanak bulunmadığı takdirde duruşmanın bitiminden itibaren yedi gün içinde karar verilir.')
# ---------------------------------------------------------------- 2576 BİM, İdare ve Vergi Mahkemeleri
t2576 = mk('2576', '2576', '2576 s. Bölge İdare, İdare ve Vergi Mahkemeleri Kuruluşu ve Görevleri Hakkında Kanun', '2576:bim-idare-vergi')
K76 = '2576 sayılı Bölge İdare, İdare ve Vergi Mahkemeleri Kuruluşu ve Görevleri Hakkında Kanun’a göre'

t2576('zor', 'madde', '3/I', [('3/I', (1,))],
  f'{K76}, bölge idare mahkemelerinde görev yapan başkan, daire başkanı ve üyelerin görevden doğan veya görev sırasında işlenen suçları ve şahsi suçlarıyla ilgili soruşturma ve kovuşturmalar hangi kanun hükümleri uyarınca yürütülür?',
  ['5235 sayılı Kanunun 47. maddesi hükümleri'],
  ['5235 sayılı Kanunun 46. maddesi hükümleri', '2577 sayılı Kanunun 20. maddesi hükümleri', '4483 sayılı Kanunun 3. maddesi hükümleri', '657 sayılı Kanunun 125. maddesi hükümleri', '2802 sayılı Kanunun 82. maddesi hükümleri', '5271 sayılı Kanunun 161. maddesi hükümleri'],
  '2576 sayılı Kanun m. 3/I uyarınca bölge idare mahkemelerinde görev yapan başkan, daire başkanı ve üyelerin görevden doğan veya görev sırasında işlenen suçları ve şahsi suçlarıyla ilgili soruşturma ve kovuşturmalar, 5235 sayılı Kanunun 47. maddesi hükümleri uyarınca yürütülür.')

t2576('akademik', 'capraz-madde', '3/I ve 5235 m. 47', [('3/I', (1,))],
  f'{K76}, bölge idare mahkemesi üyelerinin suçlarına ilişkin soruşturma ve kovuşturmalarda 5235 sayılı Kanunun 47. maddesindeki “en yakın bölge adliye mahkemesi” ibaresinden hangi mahkeme anlaşılır?',
  ['Görev yapılan bölge idare mahkemesinin bulunduğu ilin bağlı olduğu bölge adliye mahkemesi'],
  ['Görev yapılan bölge idare mahkemesine coğrafi olarak en yakın ildeki bölge adliye mahkemesi', 'Adalet Bakanlığınca belirlenen herhangi bir bölge adliye mahkemesi', 'Danıştay Başsavcılığınca belirlenen bölge adliye mahkemesi', 'Üyenin ikametgâhının bulunduğu ilin bağlı olduğu bölge adliye mahkemesi', 'Suçun işlendiği yere en yakın bölge idare mahkemesi'],
  '2576 sayılı Kanun m. 3/I uyarınca 5235 sayılı Kanunun 47. maddesinde yer alan en yakın bölge adliye mahkemesi ibaresinden, görev yapılan bölge idare mahkemesinin bulunduğu ilin bağlı olduğu bölge adliye mahkemesi anlaşılır.')

t2576('orta', 'madde', 'Ek Madde 1/1', [('Ek Madde 1', (1,))],
  f'{K76}, tek hâkimle çözümlenecek davalara ilişkin 7. maddedeki parasal sınırlar her yıl hangi oranda artırılarak uygulanır?',
  ['Vergi Usul Kanunundaki yeniden değerleme oranında'],
  ['Bir önceki yıla ilişkin tüketici fiyat endeksi artış oranında', 'Bir önceki yıla ilişkin yurt içi üretici fiyat endeksi artış oranında', 'Memur maaş katsayısının artış oranında', 'Asgari ücretin brüt artış oranında', 'Harçlar Kanunu uyarınca ilan edilen yeniden değerleme oranında', 'Cumhurbaşkanınca her yıl belirlenen oranda'],
  '2576 sayılı Kanun Ek Madde 1/1 uyarınca tek hâkimle çözümlenecek davalara ilişkin 7. maddedeki parasal sınırlar, her yıl bir önceki yıla ilişkin olarak 213 sayılı Vergi Usul Kanununun mükerrer 298. maddesi hükümleri uyarınca tespit ve ilan edilen yeniden değerleme oranında, takvim yılı başından geçerli olmak üzere artırılmak suretiyle uygulanır.')

t2576('zor', 'madde', 'Ek Madde 1/1 yuvarlama', [('Ek Madde 1', (1,))],
  f'{K76}, yeniden değerleme oranında artırılarak belirlenen parasal sınırların hangi kısmı dikkate alınmaz?',
  ['Bin Türk lirasını aşmayan kısımları'],
  ['Yüz Türk lirasını aşmayan kısımları', 'Beş yüz Türk lirasını aşmayan kısımları', 'On bin Türk lirasını aşmayan kısımları', 'Yüz bin Türk lirasını aşmayan kısımları', 'Sınırın yüzde onunu aşmayan kısımları', 'Sınırın yüzde birini aşmayan kısımları'],
  '2576 sayılı Kanun Ek Madde 1/1 uyarınca yeniden değerleme oranında artırılarak belirlenen sınırların bin Türk lirasını aşmayan kısımları dikkate alınmaz.')

t2576('akademik', 'vaka-yorum', 'Ek Madde 1/2', [('Ek Madde 1', (2,))],
  'Bir vergi davasının tek hâkimle mi yoksa kurul hâlinde mi çözümleneceği belirlenirken, dava açıldıktan sonra yargılama sırasında dava konusu miktar artırılmıştır.\n**Buna göre tek hâkimle çözümlenecek davaların belirlenmesinde miktar artırımı yapılan hâllerde hangi tarihteki parasal sınır esas alınır?**',
  ['Artırımın yapıldığı tarihteki parasal sınır'],
  ['Dava tarihindeki parasal sınır', 'Karar tarihindeki parasal sınır', 'İşlemin tesis tarihindeki parasal sınır', 'Cevap dilekçesinin verildiği tarihteki parasal sınır', 'Yargılamanın sona erdiği yılın başındaki parasal sınır'],
  '2576 sayılı Kanun Ek Madde 1/2 uyarınca tek hâkimle çözümlenecek davaların belirlenmesinde dava tarihindeki, miktar artırımı yapılan hâllerde ise artırımın yapıldığı tarihteki parasal sınır esas alınır.')

t2576('orta', 'madde', 'Geçici Madde 6/1', [('Geçici Madde 6', (0,))],
  f'{K76} ile kurulan mahkemeler göreve başladığında, bu mahkemelerin görev ve yetki alanlarına giren konularda daha önce Danıştaya açılmış olan davalar ve işler nasıl sonuçlandırılır?',
  ['Danıştayca sonuçlandırılır.'],
  ['Yetkili idare mahkemesine devredilir.', 'Yetkili bölge idare mahkemesine devredilir.', 'Yetkili vergi mahkemesine devredilir.', 'Adalet Bakanlığı kararıyla yeniden açılır.', 'Davacının başvurusu üzerine yeni mahkemeye gönderilir.', 'Yeniden dava açılmak üzere düşürülür.'],
  '2576 sayılı Kanun Geçici Madde 6/1 uyarınca kanunla kurulmuş mahkemeler göreve başladığında, bu mahkemelerin görev ve yetki alanlarına giren konularda daha önce Danıştaya açılmış olan davalar ve işler Danıştayca sonuçlandırılır.')

t2576('zor', 'madde', 'Geçici Madde 6/2', [('Geçici Madde 6', (1,))],
  f'{K76} ile yargı görev ve yetkileri kaldırılmış bulunan komisyonlar ve kurullarca verilmiş kararlar Danıştayca bozulduğu takdirde dosyalar nereye gönderilir?',
  ['Yetkili idare veya vergi mahkemesine'],
  ['Yetkili bölge idare mahkemesine', 'Kararı veren kurula', 'Danıştay ilgili dairesine yeniden', 'Adalet Bakanlığına', 'Danıştay Başsavcılığına', 'Hâkimler ve Savcılar Kuruluna'],
  '2576 sayılı Kanun Geçici Madde 6/2 uyarınca bu Kanunla yargı görev ve yetkileri kaldırılmış bulunan komisyonlar ve kurullarca verilmiş olan kararlar, Danıştayca bozulduğu takdirde dosyaları ile birlikte yetkili idare veya vergi mahkemesine gönderilir.')

t2576('orta', 'vaka-yorum', 'Geçici Madde 7', [('Geçici Madde 7', (0, 1))],
  'Kanunla kurulan idare mahkemeleri göreve başladığı tarihte, yargı yetkisi kaldırılmış bir kurulca karara bağlanmış ve Danıştaya başvurma süresi geçmemiş bir karar bulunmaktadır.\n**Buna göre bu karar hakkında Danıştaya kaç gün içinde başvurulabilir?**',
  ['Altmış gün'],
  ['Otuz gün', 'Kırk beş gün', 'Doksan gün', 'On beş gün', 'Yedi gün', 'Yüz yirmi gün'],
  '2576 sayılı Kanun Geçici Madde 7/2 uyarınca kanuna göre kurulan mahkemelerin göreve başladığı tarihte, yargı yetkisi kaldırılmış kurul ve komisyonlarca karara bağlanmış ve Danıştaya başvurma süresi geçmemiş kararlar hakkında altmış gün içinde Danıştaya başvurulabilir.')

t2576('zor', 'madde', 'Geçici Madde 9', [('Geçici Madde 9', (0,))],
  f'{K76} ile yargı yetkileri kaldırılmış kurullarda bulunan ve henüz karara bağlanmamış dosyalar, yeni mahkemelerin göreve başladıkları tarihten itibaren ne kadar süre içinde yetkili ve görevli idare ve vergi mahkemelerine devredilir?',
  ['Bir ay'],
  ['On beş gün', 'İki ay', 'Üç ay', 'Altı ay', 'Bir yıl', 'Kırk beş gün'],
  '2576 sayılı Kanun Geçici Madde 9 uyarınca mahkemelerin göreve başladıkları tarihte yargı yetkileri kaldırılmış kurullarda bulunan ve henüz karara bağlanmamış olan dosyalar bir ay içinde yetkili ve görevli idare ve vergi mahkemelerine devredilir.')

t2576('orta', 'madde', 'Geçici Madde 16', [('Geçici Madde 16', (0,))],
  f'{K76}, uygulanmasında hangi kanun hükümleri saklıdır?',
  ['2324 sayılı Anayasa Düzeni Hakkında Kanun'],
  ['2709 sayılı Türkiye Cumhuriyeti Anayasası', '2577 sayılı İdari Yargılama Usulü Kanunu', '2802 sayılı Hâkimler ve Savcılar Kanunu', '6100 sayılı Hukuk Muhakemeleri Kanunu', '657 sayılı Devlet Memurları Kanunu', '5018 sayılı Kamu Mali Yönetimi ve Kontrol Kanunu'],
  '2576 sayılı Kanun Geçici Madde 16 uyarınca bu Kanunun uygulanmasında, 27/10/1980 tarihli ve 2324 sayılı Anayasa Düzeni Hakkında Kanun hükümleri saklıdır.')

t2576('zor', 'madde', 'Geçici Madde 17', [('Geçici Madde 17', (1,))],
  f'{K76}, geçici birinci maddeye göre mahkeme başkan ve üyeliklerine atananların emeklilik talebi bakımından hangi süre ölçüsü uygulanır?',
  ['Göreve başladıkları tarihten itibaren üç yıl içinde emekliliklerini istemeleri hâlinde emeklilik işlemleri kazanılmış hak ve aylık derece kademeleri esas alınarak yapılır.'],
  ['Göreve başladıkları tarihten itibaren bir yıl içinde emekliliklerini istemeleri hâlinde emeklilik işlemleri kazanılmış hak esas alınarak yapılır.', 'Göreve başladıkları tarihten itibaren beş yıl içinde emekliliklerini istemeleri hâlinde idari yargı hâkimliği ek göstergeleri esas alınarak yapılır.', 'Göreve başladıkları tarihten itibaren altı ay içinde emekliliklerini istemeleri hâlinde emeklilik işlemleri yeniden başvuruya bağlı yapılır.', 'Atandıkları tarihten itibaren on yıl içinde emekliliklerini istemeleri hâlinde idari yargı hâkimliğine ait ek göstergeler dikkate alınır.', 'Göreve başladıkları tarihten itibaren iki yıl içinde emekliliklerini istemeleri hâlinde emeklilik işlemleri ek gösterge hesaba katılmaksızın yapılır.'],
  '2576 sayılı Kanun Geçici Madde 17 uyarınca atananların göreve başladıkları tarihten itibaren üç yıl içinde emekliliklerini istemeleri hâlinde emeklilik işlemleri, kazanılmış hak ve aylık derece ve kademeleri ile idari yargı hâkimliğine atanmadan önce alabilecekleri ek göstergeler dikkate alınmak suretiyle yapılır; idari yargı hâkimliğine ait ek göstergeler uygulamada dikkate alınmaz.')

t2576('akademik', 'vaka-yorum', 'Geçici Madde 18', [('Geçici Madde 18', (1,))],
  'İdare mahkemesince nihaî olarak karara bağlanmış bir dava hakkında, 7. maddede 4577 sayılı Kanunla yapılan değişikliğin (1) ve (2) numaralı fıkra hükümlerinin uygulanması tartışılmaktadır. Karar, değişikliğin yürürlüğe girdiği tarihten önce verilmiştir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Bu fıkra hükümleri bu davada uygulanmaz.'],
  ['Bu fıkra hükümleri bu davada geriye yürüyerek uygulanır.', 'Bu fıkra hükümleri ancak davacının talebiyle uygulanır.', 'Bu fıkra hükümleri yalnızca Danıştay kararıyla uygulanır.', 'Bu fıkra hükümleri yalnızca vergi davalarında uygulanmaz.', 'Bu fıkra hükümleri ancak idarenin talebiyle uygulanır.'],
  '2576 sayılı Kanun Geçici Madde 18 uyarınca değişik 7. maddenin (1) ve (2) numaralı fıkra hükümleri, değişikliğin yürürlüğe girdiği tarihten önce idare ve vergi mahkemelerince nihaî olarak karara bağlanmış davalar ile Danıştayın bozma kararı üzerine yeniden bakılan davalarda uygulanmaz.')

t2576('zor', 'madde', 'Geçici Madde 19', [('Geçici Madde 19', (0,))],
  f'{K76}, 2. maddenin (4) numaralı fıkrasında yapılan değişiklik sonrasında mahkemeler arasındaki iş bölümü esaslarına göre çalışmaya başlayacakları tarihe kadar açılmış olan davaların görülmesine nerede devam olunur?',
  ['Bulundukları mahkemelerde'],
  ['İş bölümüne göre belirlenen yeni mahkemelerde', 'Danıştay ilgili dairesinde', 'En yakın bölge idare mahkemesinde', 'Adalet Bakanlığınca belirlenen mahkemede', 'Davacının seçtiği mahkemede', 'Dosyanın tevzi edildiği yeni mahkemede'],
  '2576 sayılı Kanun Geçici Madde 19 uyarınca kararda mahkemelerin iş bölümü esaslarına göre çalışmaya başlayacakları tarih de belirtilir; bu tarihe kadar açılmış olan davaların görülmesine bulundukları mahkemelerde devam olunur.')

t2576('orta', 'madde', 'Geçici Madde 20/1', [('Geçici Madde 20', (1,))],
  f'{K76}, 3. maddede öngörülen bölge idare mahkemelerini Adalet Bakanlığı, 6545 sayılı Kanunla yapılan değişikliğin yürürlüğe girdiği tarihten itibaren ne kadar süre içinde kurar?',
  ['Üç ay'],
  ['Bir ay', 'İki ay', 'Altı ay', 'Dokuz ay', 'Bir yıl', 'İki yıl'],
  '2576 sayılı Kanun Geçici Madde 20/1 uyarınca Adalet Bakanlığı, Kanunun yürürlüğe girdiği tarihten itibaren üç ay içinde değişik 3. maddede öngörülen bölge idare mahkemelerini kurar; mevcut bölge idare mahkemeleri, yeni kurulanların göreve başlayacakları tarihe kadar faaliyetlerine devam ederler.')

t2576('zor', 'madde', 'Geçici Madde 20/2-4', [('Geçici Madde 20', (2, 4))],
  f'{K76}, yeni kurulan bölge idare mahkemelerinin göreve başlayacakları tarih itibarıyla aşağıdakilerden hangileri gerçekleşir?',
  ['Mevcut bölge idare mahkemelerindeki dosyalar yargı çevreleri dikkate alınarak yeni mahkemelere devredilir.', 'Devredilen dosyalar ilgili dairelere tevzi edilir.', 'Yeni mahkemelerin adalet komisyonları oluşturulur.'],
  ['Mevcut bölge idare mahkemelerindeki dosyalar Danıştaya devredilir.', 'Mevcut bölge idare mahkemelerinin dosyaları idare mahkemelerine gönderilir.', 'Yeni mahkemelerin başkanları Adalet Bakanlığınca atanır.', 'Dosyalar taraflara iade edilir.', 'Adalet komisyonları kaldırılır.', 'Dosyalar yeniden dava açılmak üzere düşürülür.'],
  '2576 sayılı Kanun Geçici Madde 20/2 ve 4 uyarınca yeni kurulan bölge idare mahkemelerinin göreve başlayacakları tarih itibarıyla mevcut mahkemelerdeki dosyalar yargı çevreleri dikkate alınarak yeni kurulan mahkemelere devredilir ve ilgili dairelere tevzi edilir; adalet komisyonları da aynı tarih itibarıyla oluşturulur.')

# ---------------------------------------------------------------- 2577 İYUK
t2577 = mk('2577', '2577', '2577 s. İdari Yargılama Usulü Kanunu', '2577:ikinci-ucuncu-bolum')
K77 = '2577 sayılı İdari Yargılama Usulü Kanunu’na göre'

t2577('orta', 'madde', '55/4', [('55', (3,))],
  f'{K77}, yargılamanın yenilenmesi istemlerinde duruşma yapılması neye bağlıdır?',
  ['Görevli daire veya mahkemenin kararına'],
  ['Davacının talebine', 'Karşı tarafın muvafakatine', 'Danıştay Başsavcısının görüşüne', 'Cumhuriyet savcısının talebine', 'Her hâlde zorunludur', 'Adalet Bakanlığının iznine'],
  'İYUK m. 55/4 uyarınca yargılamanın yenilenmesi istemlerinde duruşma yapılması, görevli daire veya mahkemenin kararına bağlıdır.')

t2577('orta', 'vaka-yorum', '55/2-3', [('55', (1, 2))],
  'İdari yargıda yargılamanın yenilenmesi isteminde bulunulmuştur. Karşı tarafın savunması alınmış ve istem incelenmiştir. İncelemede isteğin kanunda yazılı sebeplere dayanmadığı anlaşılmıştır.\n**Buna göre mahkeme veya daire aşağıdakilerden hangisine karar verir?**',
  ['İstemin reddine'],
  ['Davanın yeniden görülmesine', 'Dosyanın Danıştaya gönderilmesine', 'Kararın kendiliğinden kaldırılmasına', 'Karşı taraftan yeniden savunma istenmesine', 'Davanın görevsizlik nedeniyle reddine', 'Yürütmenin durdurulmasına'],
  'İYUK m. 55/2 uyarınca karşı tarafın savunması alındıktan sonra istekler incelenir ve kanunda yazılı sebepler varsa davaya yeniden bakılarak karar verilir; m. 55/3 uyarınca yargılamanın yenilenmesi istemleri kanunda yazılı sebeplere dayanmıyorsa istemin reddine karar verilir.')

t2577('orta', 'madde', '55/1', [('55', (0,))],
  f'{K77}, yargılamanın yenilenmesi isteminin ilişkin olduğu konu, diğer bir daire veya mahkemenin görevine girmiş ise karar kim tarafından verilir?',
  ['Görevine girdiği daire veya mahkemece'],
  ['İsteği alan daire veya mahkemece', 'Danıştay Başkanlar Kurulunca', 'Önceki kararı veren hâkimce', 'Adalet Bakanlığınca belirlenen mahkemece', 'Bölge idare mahkemesi başkanınca', 'Danıştay Başsavcılığınca'],
  'İYUK m. 55/1 uyarınca isteğin ilişkin olduğu konu, diğer bir daire veya mahkemenin görevine girmiş ise karar bu daire veya mahkemece verilir.')

t2577('zor', 'madde', '55/5', [('55', (4,))],
  f'{K77}, yargılamanın yenilenmesinde 55. madde ile 53. madde hükümleri saklı kalmak kaydıyla hangi hükümler uygulanır?',
  ['İdari Yargılama Usulü Kanununun diğer hükümleri'],
  ['Hukuk Muhakemeleri Kanununun tüm hükümleri', 'Ceza Muhakemesi Kanununun yeniden yargılamaya ilişkin hükümleri', 'Vergi Usul Kanununun hükümleri', 'İcra ve İflas Kanununun hükümleri', 'Medeni Kanunun hükümleri', 'Yalnızca Danıştay İçtüzüğünün hükümleri'],
  'İYUK m. 55/5 uyarınca bu madde ile 53. madde hükümleri saklı kalmak kaydıyla, yargılamanın yenilenmesinde bu Kanunun diğer hükümleri uygulanır.')

# ---------------------------------------------------------------- 2709 Anayasa
t2709 = mk('2709', 'anayasa', 'Anayasa', 'anayasa:temel')
KAN = 'T.C. Anayasası’na göre'

t2709('orta', 'madde', '21/1', [('21', (1,))],
  f'{KAN}, gecikmesinde sakınca bulunan hâllerde kanunla yetkili kılınmış merciin yazılı emriyle konuta girilmesi hâlinde, merciin kararı kaç saat içinde görevli hâkimin onayına sunulur?',
  ['Yirmi dört saat'],
  ['On iki saat', 'Otuz altı saat', 'Kırk sekiz saat', 'Yetmiş iki saat', 'Yedi gün', 'Üç gün'],
  'Anayasa m. 21/1 uyarınca yetkili merciin kararı yirmidört saat içinde görevli hâkimin onayına sunulur; hâkim kararını el koymadan itibaren kırksekiz saat içinde açıklar, aksi halde el koyma kendiliğinden kalkar.')

t2709('zor', 'vaka-yorum', '21/1 hâkim kararı', [('21', (1,))],
  'Gecikmesinde sakınca bulunduğu gerekçesiyle kanunla yetkili kılınmış merciin yazılı emri üzerine bir konutta arama yapılmış ve eşyaya el konulmuştur. Merciin kararı yirmi dört saat içinde hâkim onayına sunulmuştur.\n**Buna göre hâkim kararını el koymadan itibaren ne kadar süre içinde açıklamazsa el koyma kendiliğinden kalkar?**',
  ['Kırk sekiz saat'],
  ['Yirmi dört saat', 'Otuz altı saat', 'Yetmiş iki saat', 'On iki saat', 'Yedi gün', 'Beş gün'],
  'Anayasa m. 21/1 uyarınca hâkim, kararını el koymadan itibaren kırksekiz saat içinde açıklar; aksi halde, el koyma kendiliğinden kalkar.')

t2709('akademik', 'madde', '21/1 sebepler', [('21', (1,))],
  f'{KAN}, konuta girilmesi, arama yapılması ve eşyaya el konulmasına imkân veren sebepler arasında aşağıdakilerden hangisi __sayılmamıştır?__',
  ['Ekonomik refahın korunması', 'Fikri mülkiyetin korunması', 'Yargı bağımsızlığının korunması'],
  ['Millî güvenlik', 'Kamu düzeni', 'Suç işlenmesinin önlenmesi', 'Genel sağlığın korunması', 'Genel ahlâkın korunması', 'Başkalarının hak ve özgürlüklerinin korunması'],
  'Anayasa m. 21/1 uyarınca konuta girilmesi, arama yapılması ve eşyaya el konulması ancak millî güvenlik, kamu düzeni, suç işlenmesinin önlenmesi, genel sağlık ve genel ahlâkın korunması veya başkalarının hak ve özgürlüklerinin korunması sebeplerinden biri veya birkaçına bağlı olarak mümkündür; diğer sebepler bu sayımda yer almaz.')

t2709('orta', 'madde', '71/1', [('71', (0,))],
  f'{KAN}, kamu hizmetine girenlerin mal bildiriminde bulunmaları ve bu bildirimlerin tekrarlanma süreleri nasıl düzenlenir?',
  ['Kanunla düzenlenir.'],
  ['Yönetmelikle düzenlenir.', 'Cumhurbaşkanlığı genelgesiyle düzenlenir.', 'Adalet Bakanlığı tebliğiyle düzenlenir.', 'Sayıştay kararıyla düzenlenir.', 'Her kurumun iç yönergesiyle düzenlenir.', 'Türkiye Büyük Millet Meclisi İçtüzüğüyle düzenlenir.'],
  'Anayasa m. 71 uyarınca kamu hizmetine girenlerin mal bildiriminde bulunmaları ve bu bildirimlerin tekrarlanma süreleri kanunla düzenlenir.')

t2709('orta', 'vaka-yorum', '71/2', [('71', (0,))],
  'Yasama ve yürütme organlarında görev alan bir kişi, mal bildirimi yükümlülüğünden istisna edilmek istenmektedir.\n**Buna göre bu kişi bakımından Anayasaya uygun olan aşağıdakilerden hangisidir?**',
  ['Mal bildiriminden istisna edilemez.'],
  ['Kanunla istisna edilebilir.', 'Cumhurbaşkanı kararıyla istisna edilebilir.', 'Görev süresi boyunca bildirimden muaf tutulur.', 'Yalnızca bakanlar bildirimden muaf tutulabilir.', 'Yalnızca bildirimin tekrarlanma sürelerinden muaf tutulabilir.'],
  'Anayasa m. 71 uyarınca yasama ve yürütme organlarında görev alanlar, mal bildiriminde bulunma yükümlülüğünden istisna edilemez.')
# ---------------------------------------------------------------- 5235 Adlî Yargı Mahkemeleri
t5235 = mk('5235', '5235', '5235 s. Adlî Yargı İlk Derece Mahkemeleri ile Bölge Adliye Mahkemelerinin Kuruluş, Görev ve Yetkileri Hakkında Kanun', '5235:adli-yargi')
K35 = '5235 sayılı Adlî Yargı İlk Derece Mahkemeleri ile Bölge Adliye Mahkemelerinin Kuruluş, Görev ve Yetkileri Hakkında Kanun’a göre'

t5235('zor', 'vaka-yorum', 'Ek Madde 1/1', [('Ek Madde 1', (1,))],
  'Bölge adliye mahkemelerinin yargı çevresi 25. madde uyarınca değiştirilmiştir. Değişikliğin uygulanması için Resmî Gazetede belirlenen tarihten önce bir ilk derece mahkemesince verilen karar, istinaf incelemesi için gönderilmiştir.\n**Buna göre karar tarihi itibarıyla yetkili bölge adliye mahkemesi bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Yargı çevresinin değiştiği gerekçesiyle yetkisizlik kararı veremez.'],
  ['Yargı çevresinin değiştiği gerekçesiyle yetkisizlik kararı verebilir.', 'Dosyayı yeni yargı çevresindeki mahkemeye göndermek zorundadır.', 'Dosyayı Yargıtaya göndermek zorundadır.', 'Adalet Bakanlığının onayıyla yetkisizlik kararı verebilir.', 'Yalnızca Cumhuriyet başsavcısının talebi üzerine yetkisizlik kararı verebilir.'],
  '5235 sayılı Kanun Ek Madde 1/1 uyarınca yargı çevresinin 25. madde uyarınca değişmesi hâlinde, değişikliğin uygulanması için Resmî Gazetede belirlenen tarihten önce ilk derece mahkemelerince verilen kararların istinaf incelemesinde, karar tarihi itibarıyla yetkili bölge adliye mahkemelerince yargı çevresinin değiştiği gerekçesiyle yetkisizlik kararı verilemez.')

t5235('zor', 'madde', 'Ek Madde 1/2', [('Ek Madde 1', (2,))],
  f'{K35}, yargı çevresi değişikliğinin uygulanması için belirlenen tarihten önce bölge adliye mahkemeleri Cumhuriyet başsavcılığınca açılan soruşturmalar sonucunda açılacak kamu davaları nerede görülür?',
  ['Aynı yer bölge adliye mahkemesinde'],
  ['Yeni yargı çevresindeki bölge adliye mahkemesinde', 'Yargıtay ilgili ceza dairesinde', 'Soruşturmanın yapıldığı ildeki ağır ceza mahkemesinde', 'Adalet Bakanlığınca belirlenen mahkemede', 'Hâkimler ve Savcılar Kurulunca belirlenen mahkemede', 'Sanığın ikametgâhındaki asliye ceza mahkemesinde'],
  '5235 sayılı Kanun Ek Madde 1/2 uyarınca yargı çevresinin değişmesi hâlinde belirlenen tarihten önce bölge adliye mahkemeleri Cumhuriyet başsavcılığınca açılan soruşturmalarda yargı çevresinin değiştiği gerekçesiyle yetkisizlik kararı verilemez ve soruşturma neticesinde açılacak kamu davaları da aynı yer bölge adliye mahkemesinde görülür.')

t5235('orta', 'vaka-yorum', 'Geçici Madde 1', [('Geçici Madde 1', (0,))],
  '5235 sayılı Kanunun yürürlüğe girdiği tarihte görüşülmekte olan bir davada, kanunla mahkemelerin görevinde değişiklik söz konusu olmuştur. Davaya bakan mahkeme, değişiklik sonrasında alt görevli mahkeme hâline gelmiştir.\n**Buna göre bu mahkeme aşağıdakilerden hangisini yapar?**',
  ['Görevsizlik kararı vererek dosyayı üst görevli mahkemeye gönderir.'],
  ['Yargılamaya kendi görev alanında devam eder.', 'Dosyayı bölge adliye mahkemesine gönderir.', 'Dosyayı yetkisizlik kararıyla başka yer mahkemesine gönderir.', 'Davanın reddine karar verir.', 'Yargılamayı durdurarak Adalet Bakanlığına bildirir.'],
  '5235 sayılı Kanun Geçici Madde 1 uyarınca Kanunun yürürlüğe girdiği tarihte görüşülmekte olan dava ve işlerde mahkemelerin görevinde bir değişiklik söz konusu ise, üst görevli mahkemeler yargılamaya devam ederler, alt görevli mahkemeler görevsizlik kararı vererek dosyayı üst görevli mahkemeye gönderirler.')

t5235('orta', 'madde', 'Geçici Madde 2', [('Geçici Madde 2', (0,))],
  f'{K35}, Adalet Bakanlığı 25. maddede öngörülen bölge adliye mahkemelerini Kanunun yürürlüğe girdiği tarihten itibaren en geç ne kadar süre içinde kurar?',
  ['İki yıl'],
  ['Altı ay', 'Bir yıl', 'Üç yıl', 'Dört yıl', 'Beş yıl', 'On sekiz ay'],
  '5235 sayılı Kanun Geçici Madde 2 uyarınca Adalet Bakanlığı, Kanunun yürürlüğe girdiği tarihten itibaren en geç iki yıl içinde 25. maddede öngörülen bölge adliye mahkemelerini kurar; kuruluşları, yargı çevreleri ve göreve başlayacakları tarih Resmî Gazetede ilân edilir.')

t5235('orta', 'madde', 'Geçici Madde 3/1', [('Geçici Madde 3', (0,))],
  f'{K35}, bölge adliye mahkemeleri için ihtiyaç duyulan bina, araç ve gereçler hangi yollarla sağlanır?',
  ['Yapım yoluyla', 'Satın alma yoluyla', 'Kiralama yoluyla'],
  ['Bağış kabulü yoluyla', 'Hibe yoluyla', 'Bedelsiz devir yoluyla', 'Kamulaştırmasız el koyma yoluyla', 'İhalesiz tahsis yoluyla', 'Takas yoluyla'],
  '5235 sayılı Kanun Geçici Madde 3/1 uyarınca Kanunun yürürlüğe girdiği tarihten başlayarak en geç iki yıl içinde bölge adliye mahkemeleri için ihtiyaç duyulan bina, araç ve gereçler, yapım, satın alma veya kiralama yoluyla sağlanır.')

t5235('zor', 'madde', 'Geçici Madde 4', [('Geçici Madde 4', (1,))],
  f'{K35}, mahkemeler arasındaki iş dağılımı esaslarına göre çalışmaya başlayacakları tarihe kadar açılmış olan davaların görülmesine nasıl devam olunur?',
  ['Bulundukları mahkemelerde devam olunur.'],
  ['Yeni iş dağılımına göre belirlenen mahkemelerde devam olunur.', 'Dosyalar bölge adliye mahkemesine devredilir.', 'Dosyalar Yargıtaya gönderilir.', 'Davalar yeniden açılmak üzere düşer.', 'Davalar Adalet Bakanlığının kararıyla devredilir.'],
  '5235 sayılı Kanun Geçici Madde 4 uyarınca iş dağılımı kararında mahkemelerin iş dağılımı esaslarına göre çalışmaya başlayacakları tarih de belirtilir ve bu tarihe kadar açılmış olan davaların görülmesine bulundukları mahkemelerde devam olunur.')

t5235('zor', 'madde', 'Geçici Madde 5', [('Geçici Madde 5', (1,))],
  f'{K35}, 5. maddede yapılan değişiklik uyarınca heyet hâlinde çalışacak mahkemeler, belirlenen ve ilan edilen heyet hâlinde çalışma tarihine kadar nasıl çalışmaya devam eder?',
  ['Tek hâkimle çalışmaya devam eder.'],
  ['Üç hâkimden oluşan heyetle çalışır.', 'Bir başkan ve iki üyeyle çalışır.', 'Bölge adliye mahkemesi gözetiminde çalışır.', 'Cumhuriyet savcısının katılımıyla çalışır.', 'Naip hâkimle çalışır.', 'Çalışmalarına ara verir.'],
  '5235 sayılı Kanun Geçici Madde 5 uyarınca bu mahkemeler, belirlenen ve ilan edilen tarihe kadar tek hâkimle çalışmaya devam eder.')

t5235('akademik', 'vaka-yorum', 'Geçici Madde 6', [('Geçici Madde 6', (1,))],
  'Kanunun yürürlüğe girdiği tarihe kadar 3713 sayılı Terörle Mücadele Kanunu kapsamına giren bir suç nedeniyle bir dava açılmıştır ve dava ilgili mahkemede sürmektedir. Mahkemenin yetkisizlik kararı verip vermeyeceği tartışılmaktadır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Yetkisizlik kararı verilemez; dava kesin hükme kadar aynı mahkemede sürer.'],
  ['15. maddeye eklenen hüküm uyarınca yetkisizlik kararı verilmesi zorunludur.', 'Dava, yürürlük tarihinden itibaren altı ay içinde başka mahkemeye devredilir.', 'Dava yeni yetkili mahkemede baştan başlar.', 'Dava ancak Yargıtay kararıyla devam edebilir.', 'Dava kendiliğinden düşer.'],
  '5235 sayılı Kanun Geçici Madde 6 uyarınca Kanunun yürürlüğe girdiği tarihe kadar 3713 sayılı Kanun kapsamına giren suçlar sebebiyle açılmış olan davalarda, 15. maddeye eklenen hüküm uyarınca yetkisizlik kararı verilemez; bu davalara kesin hükümle sonuçlandırılıncaya kadar bu mahkemelerce bakılmaya devam olunur.')

t5235('akademik', 'vaka-yorum', 'Geçici Madde 7', [('Geçici Madde 7', (1,))],
  'Ağır ceza mahkemesinde nitelikli dolandırıcılık suçundan görülmekte olan bir davada, 7571 sayılı Kanunla bu suça bakacak mahkemenin görevi değiştirilmiştir. Değişiklik, dava ağır ceza mahkemesinde sürerken yürürlüğe girmiştir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Görevin değiştiği gerekçesiyle görevsizlik kararı verilemez; dava kesin hükümle sonuçlanıncaya kadar önceki göreve ilişkin kurallara göre görülür.'],
  ['Görevin değiştiği gerekçesiyle görevsizlik kararı verilmesi zorunludur.', 'Dava yürürlük tarihinden itibaren yeni görevli mahkemede baştan başlar.', 'Dava, Yargıtay kararıyla yeni görevli mahkemeye devredilir.', 'Dosya yürürlük tarihinden itibaren bir ay içinde yeni görevli mahkemeye gönderilir.', 'Dava, yeni görevli mahkemenin talebiyle devredilir.'],
  '5235 sayılı Kanun Geçici Madde 7 uyarınca maddenin yürürlüğe girdiği tarihte ağır ceza mahkemelerinde görülmekte olan davalarda nitelikli dolandırıcılık suçlarına bakan mahkemenin görevinin değiştiği gerekçesiyle görevsizlik veya bozma kararı verilemez; bu davalara kesin hükümle sonuçlandırılıncaya kadar önceki göreve ilişkin kurallara göre bakılmaya devam olunur.')

t5235('kolay', 'madde', '55', [('55', (0,))],
  f'{K35}, Kanun hangi tarihte yürürlüğe girer?',
  ['1 Haziran 2005'],
  ['1 Ocak 2005', '1 Mart 2005', '1 Temmuz 2005', '1 Eylül 2005', '1 Ocak 2006', '26 Eylül 2004'],
  '5235 sayılı Kanun m. 55 uyarınca Kanun 1 Haziran 2005 tarihinde yürürlüğe girer.')

# ---------------------------------------------------------------- 6100 HMK
t6100 = mk('6100', '6100', '6100 s. Hukuk Muhakemeleri Kanunu', '6100:usul')
KH = '6100 sayılı Hukuk Muhakemeleri Kanunu’na göre'

t6100('orta', 'madde', '76/1', [('76', (0,))],
  f'{KH}, avukat açtığı veya takip ettiği dava ve işlerde dosyaya konulmak üzere hangi belgeyi ibraz etmek zorundadır?',
  ['Noter onaylı vekâletname aslını veya avukat onaylı örneğini'],
  ['Barodan alınan yetki belgesini', 'Müvekkilin nüfus cüzdanı örneğini', 'Müvekkilin imzasını taşıyan sözleşme taslağını', 'Avukatlık ruhsatnamesinin noter onaylı örneğini', 'Müvekkilin yazılı onay mektubunu', 'Müvekkilin kimlik bilgilerini içeren dilekçeyi'],
  'HMK m. 76/1 uyarınca avukat, açtığı veya takip ettiği dava ve işlerde, noter tarafından onaylanan ya da düzenlenen vekâletname aslını veya avukat tarafından onaylanmış aslına uygun örneğini, dava yahut takip dosyasına konulmak üzere ibraz etmek zorundadır.')

t6100('orta', 'vaka-yorum', '76/2', [('76', (1,))],
  'Bir kamu kurumunun avukatı, kurumu temsilen dava takip etmektedir. Kurumun yetkili amiri, avukata usulüne uygun biçimde bir temsil belgesi düzenleyip vermiştir.\n**Buna göre bu belge bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Geçerlidir; ayrıca noterce onaylanmasına gerek yoktur.'],
  ['Geçerli olması için noterce onaylanması gerekir.', 'Geçerli olması için mahkeme başkanınca onaylanması gerekir.', 'Geçerli olması için baro tarafından tescil edilmesi gerekir.', 'Geçerli değildir; kamu avukatları vekâletname sunmak zorundadır.', 'Geçerli olması için Adalet Bakanlığı onayı gerekir.'],
  'HMK m. 76/2 uyarınca kamu kurum ve kuruluşlarının avukatlarına, yetkili amirleri tarafından usulüne uygun olarak düzenlenip verilmiş olan temsil belgeleri de geçerlidir ve ayrıca noterce onaylanmasına gerek yoktur.')

t6100('orta', 'vaka-yorum', '89', [('89', (0,))],
  'Davacı yabancı uyruklu olduğu için mahkemeye teminat yatırmıştır. Yargılama sırasında teminat gösterilmesini gerektiren sebep ortadan kalkmıştır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['İlgilinin talebi üzerine mahkeme teminatın iadesine karar verir.'],
  ['Teminat kendiliğinden iade edilir.', 'Teminat Devlet Hazinesine irat kaydedilir.', 'Teminat yargılama sonuna kadar iade edilemez.', 'Teminat karşı tarafa ödenir.', 'Teminatın iadesine ancak Yargıtay karar verebilir.'],
  'HMK m. 89/1 uyarınca teminat gösterilmesini gerektiren sebep ortadan kalktığı takdirde, ilgilinin talebi üzerine mahkeme teminatın iadesine karar verir.')

t6100('orta', 'madde', '97/1', [('97', (0,))],
  f'{KH}, eski hâle getirme nasıl talep edilir?',
  ['Dilekçeyle talep edilir; dilekçede talebin dayandığı sebepler ile bunların delil veya emareleri gösterilir.'],
  ['Sözlü olarak duruşmada talep edilir; sebep gösterilmesi gerekmez.', 'İhtarname ile talep edilir; delil gösterilmesi gerekmez.', 'Karşı tarafın muvafakatiyle talep edilir.', 'Cumhuriyet savcısı aracılığıyla talep edilir.', 'Talep, ilgili mahkemenin başkanına sunulan yazıyla yapılır.'],
  'HMK m. 97/1 uyarınca eski hâle getirme dilekçeyle talep edilir; dilekçede talebin dayandığı sebepler ile bunların delil veya emareleri gösterilir.')

t6100('zor', 'madde', '97/1 işlem', [('97', (0,))],
  f'{KH}, süresinde yapılamayan işlem hakkında eski hâle getirme talebinde bulunan taraf, süresinde yapamadığı işlemi ne zaman yapmak zorundadır?',
  ['Eski hâle getirme talebinde bulunmak için öngörülen süre içinde'],
  ['Talebin kabul edildiği tarihi izleyen günden itibaren', 'Mahkemenin vereceği ek süre içinde', 'Talebin reddedilmesi hâlinde', 'Duruşmanın sona erdiği tarihe kadar', 'Karşı tarafın cevabını vermesinden sonra', 'Dava sonuçlanıncaya kadar her zaman'],
  'HMK m. 97/1 uyarınca süresinde yapılamayan işlemin de eski hâle getirme talebinde bulunmak için öngörülen süre içinde yapılması zorunludur.')

t6100('orta', 'madde', '131', [('131', (0,))],
  f'{KH}, cevap dilekçesinin verilmesinden sonra ilk itirazlar bakımından aşağıdakilerden hangisi doğrudur?',
  ['Cevap süresi dolmamış olsa bile ilk itirazlar ileri sürülemez.'],
  ['Cevap süresi dolana kadar ilk itirazlar ileri sürülebilir.', 'İlk itirazlar yargılamanın her aşamasında ileri sürülebilir.', 'İlk itirazlar ancak mahkemenin izniyle ileri sürülebilir.', 'İlk itirazlar yalnızca ön inceleme duruşmasında ileri sürülebilir.', 'İlk itirazlar karşı tarafın muvafakatiyle ileri sürülebilir.'],
  'HMK m. 131 uyarınca cevap dilekçesinin verilmesinden sonra, cevap süresi dolmamış olsa bile ilk itirazlar ileri sürülemez.')

t6100('orta', 'madde', '166/1', [('166', (0,))],
  f'{KH}, aynı yargı çevresinde yer alan aynı düzey ve sıfattaki hukuk mahkemelerinde açılmış davalar, aralarında bağlantı bulunması durumunda hangi mahkemede birleştirilebilir?',
  ['İlk davanın açıldığı mahkemede'],
  ['İkinci davanın açıldığı mahkemede', 'Bölge adliye mahkemesince belirlenen mahkemede', 'Yargıtayca belirlenen mahkemede', 'Davalının yerleşim yerindeki mahkemede', 'Adalet Bakanlığınca belirlenen mahkemede', 'Dava değeri yüksek olan mahkemede'],
  'HMK m. 166/1 uyarınca aynı yargı çevresinde yer alan aynı düzey ve sıfattaki hukuk mahkemelerinde açılmış davalar, aralarında bağlantı bulunması durumunda, davanın her aşamasında, talep üzerine veya kendiliğinden ilk davanın açıldığı mahkemede birleştirilebilir.')

t6100('zor', 'madde', '166/2', [('166', (1,))],
  f'{KH}, ayrı yargı çevrelerinde yer alan aynı düzey ve sıfattaki hukuk mahkemelerinde açılmış davalarda bağlantı sebebiyle birleştirme hangi mahkemeden talep edilebilir?',
  ['İkinci davanın açıldığı mahkemeden'],
  ['İlk davanın açıldığı mahkemeden', 'Bölge adliye mahkemesinden', 'Yargıtaydan', 'Davacının seçtiği mahkemeden', 'Davalının yerleşim yeri mahkemesinden', 'Dava değeri yüksek olan mahkemeden'],
  'HMK m. 166/2 uyarınca davalar ayrı yargı çevrelerinde yer alan aynı düzey ve sıfattaki hukuk mahkemelerinde açılmış ise bağlantı sebebiyle birleştirme ikinci davanın açıldığı mahkemeden talep edilebilir; birinci davanın açıldığı mahkeme, talebin kabulü ile davaların birleştirilmesine ilişkin kararın kesinleşmesinden itibaren bununla bağlıdır.')

t6100('orta', 'madde', '166/4', [('166', (3,))],
  f'{KH}, davalar arasında bağlantı hangi hâllerde var sayılır?',
  ['Davaların aynı veya birbirine benzer sebeplerden doğması', 'Biri hakkında verilecek hükmün diğerini etkileyecek nitelikte bulunması'],
  ['Davaların aynı avukat tarafından takip edilmesi', 'Davaların aynı gün açılması', 'Tarafların aynı yerleşim yerinde bulunması', 'Davaların aynı dava değerine sahip olması', 'Davalıların akraba olması', 'Davaların aynı hâkime tevzi edilmesi'],
  'HMK m. 166/4 uyarınca davaların aynı veya birbirine benzer sebeplerden doğması ya da biri hakkında verilecek hükmün diğerini etkileyecek nitelikte bulunması durumunda bağlantı var sayılır.')

t6100('akademik', 'madde', '166/5', [('166', (4,))],
  f'{KH}, istinaf incelemesi ayrı dairelerde yapılması gereken davalar birleştirilirse istinaf incelemesi hangi dairede yapılır?',
  ['Uyuşmazlığı doğuran asıl hukuki ilişkiye ait kararı inceleyen dairede'],
  ['Dava değeri en yüksek olan davayı inceleyen dairede', 'İlk açılan davayı inceleyen dairede', 'Son açılan davayı inceleyen dairede', 'Bölge adliye mahkemesi başkanının belirlediği dairede', 'Yargıtay ilgili hukuk dairesinde', 'En az iş yükü bulunan dairede'],
  'HMK m. 166/5 uyarınca istinaf incelemesi ayrı dairelerde yapılması gereken davaların da bu madde hükmüne göre birleştirilmesine karar verilebilir; bu hâlde istinaf incelemesi, birleştirilen davalarda uyuşmazlığı doğuran asıl hukuki ilişkiye ait kararı inceleyen bölge adliye mahkemesi dairesinde yapılır.')

t6100('orta', 'madde', '167', [('167', (0,))],
  f'{KH}, mahkeme birlikte açılmış veya sonradan birleştirilmiş davaların ayrılmasına hangi amaçla ve ne zaman karar verebilir?',
  ['Yargılamanın iyi yürütülmesi için, her aşamada, talep üzerine veya kendiliğinden'],
  ['Taraflardan birinin talebi üzerine ve hüküm aşamasında', 'Tahkikatın tamamlanmasından sonra ve kendiliğinden', 'Karşı tarafın muvafakatiyle ve her aşamada', 'Bölge adliye mahkemesinin izniyle ve her aşamada', 'Dava açıldıktan sonraki bir ay içinde', 'Cumhuriyet savcısının görüşü alınarak ve her aşamada'],
  'HMK m. 167 uyarınca mahkeme, yargılamanın iyi bir şekilde yürütülmesini sağlamak için, birlikte açılmış veya sonradan birleştirilmiş davaların ayrılmasına, davanın her aşamasında, talep üzerine veya kendiliğinden karar verebilir; mahkeme ayrılmasına karar verilen davalara bakmaya devam eder.')

t6100('zor', 'madde', '168/1', [('168', (1,))],
  f'{KH}, aynı yargı çevresinde yer alan aynı düzey ve sıfattaki hukuk mahkemelerinde görülmekte olan davalar yönünden verilen birleştirme kararına karşı hangi kanun yoluna başvurulabilir?',
  ['Sadece istinaf yoluna'],
  ['Sadece temyiz yoluna', 'Sadece itiraz yoluna', 'Hükümle birlikte temyiz yoluna', 'Hiçbir kanun yoluna', 'Hem istinaf hem temyiz yoluna'],
  'HMK m. 168/1 uyarınca aynı yargı çevresinde yer alan aynı düzey ve sıfattaki hukuk mahkemelerinde görülmekte olan davalar yönünden verilen birleştirme kararına karşı sadece istinaf yoluna başvurulabilir.')

t6100('akademik', 'madde', '168/2', [('168', (2,))],
  f'{KH}, ilk derece mahkemelerince verilen ayırma kararlarına karşı istinaf yoluna ve bölge adliye mahkemelerinin birleştirme ve ayırma kararları hakkında temyiz yoluna nasıl gidilebilir?',
  ['Ancak hükümle birlikte gidilebilir.'],
  ['Ayrı bir başvuruyla her zaman gidilebilir.', 'Karar tebliğinden itibaren bir hafta içinde gidilebilir.', 'Hiçbir hâlde gidilemez.', 'Yalnızca karşı tarafın muvafakatiyle gidilebilir.', 'Ancak Cumhuriyet savcısının başvurusuyla gidilebilir.'],
  'HMK m. 168/2 uyarınca ilk derece mahkemelerince verilen ayırma kararlarına karşı istinaf yoluna, bölge adliye mahkemelerinin birleştirme ve ayırma kararları hakkında ise temyiz yoluna, ancak hükümle birlikte gidilebilir; bu husus tek başına bölge adliye mahkemesinde hükmün kaldırılarak esastan incelenme, Yargıtayda ise bozma sebebi teşkil etmez.')

t6100('orta', 'madde', '174', [('174', (0,))],
  f'{KH}, isticvap sonunda düzenlenen tutanağa aşağıdakilerden hangileri yazılır?',
  ['İsticvap olunan tarafça yapılan açıklamalar', 'Sorulan sorular', 'Verilen cevaplar'],
  ['Hâkimin hükme esas alacağı kanaati', 'Tanıkların beyanları', 'Bilirkişi raporunun özeti', 'Karşı tarafın vekilinin hukuki değerlendirmeleri', 'Mahkemenin gerekçeli kararı', 'Dosyadaki yazı işleri notları'],
  'HMK m. 174 uyarınca isticvap sonunda bir tutanak düzenlenir; isticvap olunan tarafça yapılan açıklamalar, sorulan sorular ve verilen cevaplar tutanağa yazılır.')

t6100('zor', 'vaka-yorum', '174 imza', [('174', (0,))],
  'İsticvap olunan taraf, tutanak taraflar huzurunda okunduktan sonra haklı bir gerekçe göstermeksizin tutanağı imzalamaktan kaçınmıştır.\n**Buna göre bu durum nasıl işlem görür?**',
  ['Hâkim tarafından tutanakla tespit olunur.'],
  ['İsticvap yeniden yapılır.', 'Tutanak geçersiz sayılır.', 'Taraf hakkında disiplin hapsi uygulanır.', 'Tutanak Cumhuriyet savcılığına gönderilir.', 'Taraf, iddia ve savunmasından vazgeçmiş sayılır.'],
  'HMK m. 174 uyarınca isticvap olunan taraf haklı bir gerekçe göstermeksizin tutanağı imzalamaktan kaçınırsa, bu durum hâkim tarafından tutanakla tespit olunur.')

t6100('akademik', 'capraz-madde', '175', [('175', (0,))],
  f'{KH}, niteliğine aykırı düşmediği sürece isticvapta da uygulanan hükümler aşağıdakilerden hangisine ilişkindir?',
  ['Tanıklığa'],
  ['Bilirkişi incelemesine', 'Keşfe', 'Yemine', 'Yargılamanın iadesine', 'Tahkime', 'Islaha'],
  'HMK m. 175 uyarınca tanıklığa ilişkin 249, 250 ve 259 ilâ 263. madde hükümleri, niteliğine aykırı düşmediği sürece isticvapta da uygulanır.')

t6100('orta', 'madde', '300', [('300', (0,))],
  f'{KH}, hükme katılan hâkimlerle zabıt kâtibinin imzalarını ve mahkeme mührünü taşıyan hüküm nerede korunur?',
  ['Arşivde'],
  ['Savcılıkta', 'Kurulda', 'Bakanlıkta', 'Başkanın odasında', 'Barolarda', 'İstinaf dairesinde'],
  'HMK m. 300 uyarınca hükme katılan hâkimlerle zabıt kâtibinin imzalarını ve mahkeme mührünü taşıyan hüküm arşivde korunur.')

t6100('orta', 'madde', '322/1', [('322', (0,))],
  f'{KH}, Kanunda ve diğer kanunlarda basit yargılama usulü hakkında hüküm bulunmayan hâllerde hangi usule ilişkin hükümler uygulanır?',
  ['Yazılı yargılama usulüne ilişkin hükümler'],
  ['Tahkim usulüne ilişkin hükümler', 'Sulh hukuk mahkemesi usulüne ilişkin hükümler', 'İcra ve iflas usulüne ilişkin hükümler', 'İdari yargılama usulüne ilişkin hükümler', 'Hakem yargılamasına ilişkin hükümler', 'Seri yargılamaya ilişkin hükümler'],
  'HMK m. 322/1 uyarınca bu Kanun ve diğer kanunlarda basit yargılama usulü hakkında hüküm bulunmayan hâllerde, yazılı yargılama usulüne ilişkin hükümler uygulanır.')

t6100('zor', 'madde', '322/2', [('322', (1,))],
  f'{KH}, paylaştırma ve ortaklığın giderilmesi için satış yapılması gereken hâllerde taşınır ve taşınmaz malların satışı hangi hükümlere göre yapılır?',
  ['İcra ve İflas Kanunu hükümlerine göre'],
  ['Hukuk Muhakemeleri Kanununun ihaleye ilişkin hükümlerine göre', 'Türk Medenî Kanununun miras hükümlerine göre', 'Kamu İhale Kanunu hükümlerine göre', 'Noterlik Kanunu hükümlerine göre', 'Türk Borçlar Kanununun satış sözleşmesi hükümlerine göre', 'Tapu Kanunu hükümlerine göre'],
  'HMK m. 322/2 uyarınca paylaştırma ve ortaklığın giderilmesi için satış yapılması gereken hâllerde hâkim satış için bir memur görevlendirir; taşınır ve taşınmaz malların satışı İcra ve İflas Kanunu hükümlerine göre yapılır.')

t6100('orta', 'madde', '360', [('360', (0,))],
  f'{KH}, istinaf bölümünde aksine hüküm bulunmayan hâllerde bölge adliye mahkemesinde hangi yargılama usulü uygulanır?',
  ['İlk derece mahkemesinde uygulanan yargılama usulü'],
  ['Her hâlde yazılı yargılama usulü', 'Her hâlde basit yargılama usulü', 'Tahkim usulü', 'Yargıtayda uygulanan usul', 'Seri yargılama usulü', 'Dosya üzerinden karar verme usulü'],
  'HMK m. 360 uyarınca istinaf bölümünde aksine hüküm bulunmayan hâllerde, ilk derece mahkemesinde uygulanan yargılama usulü, bölge adliye mahkemesinde de uygulanır.')

t6100('akademik', 'capraz-madde', '366', [('366', (0,))],
  f'{KH}, istinaf yolu ile ilgili 343 ilâ 349 ve 352. maddeleri hükümleri temyizde nasıl uygulanır?',
  ['Kıyas yoluyla uygulanır.'],
  ['Hiçbir şekilde uygulanmaz.', 'Aynen ve her hâlde uygulanır.', 'Yalnızca Yargıtay Hukuk Genel Kurulunda uygulanır.', 'Yalnızca temyiz süresi bakımından uygulanır.', 'Ancak Yargıtay Başkanlar Kurulu kararıyla uygulanır.'],
  'HMK m. 366 uyarınca Kanunun istinaf yolu ile ilgili 343 ilâ 349 ve 352. maddeleri hükümleri, temyizde de kıyas yoluyla uygulanır.')
# ---------------------------------------------------------------- 7201 Tebligat Kanunu
t7201 = mk('7201', '7201', '7201 s. Tebligat Kanunu', '7201:genel')
K72 = '7201 sayılı Tebligat Kanunu’na göre'

t7201('orta', 'madde', '62', [('62', (1, 2, 3, 4, 5, 6))],
  f'{K72}, Kanunla kaldırılan hükümler arasında aşağıdakilerden hangisi __sayılmamıştır?__',
  ['İcra ve İflas Kanununun 21. maddesi', 'Türk Medenî Kanununun 1. maddesi', 'Türk Ticaret Kanununun 18. maddesi'],
  ['Adli evrakın PTT İdaresi vasıtasıyla tebliğine dair kanun', 'Noterlik Kanununun 75. maddesi', 'Harçlar Kanununun 33. maddesi', 'Askerî Muhakeme Usulü Kanununun 75. maddesi', 'Ceza Muhakemeleri Usulü Kanununun 271. maddesi', 'Hukuk Usulü Muhakemeleri Kanununun 81. maddesinin ikinci fıkrası'],
  '7201 sayılı Kanun m. 62 uyarınca adli evrakın PTT İdaresi vasıtasıyla tebliğine dair kanun ile ek kanunlar, HUMK m. 81/2 ve 10. faslın birinci kısmı, CMUK m. 36, 37, 38, 271 ve 274, Askerî Muhakeme Usulü Kanunu m. 74, 75 ve 76, Noterlik Kanunu m. 33/2 ve m. 75 ile Harçlar Kanunu m. 33 kaldırılmıştır; diğer maddeler bu sayımda yer almaz.')

t7201('kolay', 'madde', '63', [('63', (0,))],
  f'{K72}, Kanun neşri tarihinden itibaren ne kadar süre sonra yürürlüğe girer?',
  ['Altı ay'],
  ['Üç ay', 'Bir ay', 'Dokuz ay', 'Bir yıl', 'On beş gün', 'Hemen'],
  '7201 sayılı Kanun m. 63 uyarınca Kanun neşri tarihinden altı ay sonra mer’iyete girer.')

t7201('orta', 'madde', 'Ek Madde 1/1-2', [('Ek Madde 1', (1, 2))],
  f'{K72}, Kat Mülkiyeti Kanununun uygulandığı hâllerde ortak taşınmazda oturmayan her bağımsız bölüm sahibi apartman yönetimi ve ortak giderlerle ilgili tebligat yönünden geçerli olmak üzere ne yapmak zorundadır?',
  ['Türkiye’de bir adresini yöneticiye yazılı olarak bildirmek zorundadır.'],
  ['Türkiye’de bir adresini noter aracılığıyla bildirmek zorundadır.', 'Elektronik tebligat adresi almak zorundadır.', 'Yöneticiye vekil tayin etmek zorundadır.', 'Adresini tapu müdürlüğüne bildirmek zorundadır.', 'Adresini yöneticiye sözlü olarak bildirmek zorundadır.', 'Yurt dışında yerleşik ise ilanen tebligatı kabul etmek zorundadır.'],
  '7201 sayılı Kanun Ek Madde 1 uyarınca Kat Mülkiyeti Kanununun uygulandığı hâllerde ortak taşınmazda oturmayan her bağımsız bölüm sahibi, apartman yönetimi ve ortak giderler ile ilgili tebligat yönünden geçerli olmak üzere, Türkiye’de bir adresini yöneticiye yazılı olarak bildirmek zorundadır; bu konudaki tebligatlar bu adrese yapılır.', bolum='7201:ozel')

t7201('zor', 'vaka-yorum', 'Ek Madde 1/3', [('Ek Madde 1', (3,))],
  'Bir apartmanda ortak taşınmazda oturmayan bağımsız bölüm sahibi, yöneticiye adres bildirmemiştir. Apartman yönetimi ve ortak giderlerle ilgili bir tebligat çıkarılacaktır. Bağımsız bölümde kiracı fiilen oturmaktadır.\n**Buna göre bu tebligat bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Tebligat bağımsız bölümde fiilen oturana yapılır, bir örneği ilan tahtasına asılır ve bağımsız bölüm sahibine yapılmış sayılır.'],
  ['Tebligat ilanen yapılır ve kiracıya hiçbir tebligat yapılmaz.', 'Tebligat bağımsız bölüm sahibinin nüfus adresine yapılır.', 'Tebligat kiracıya yapılır ve bağımsız bölüm sahibine yapılmış sayılmaz.', 'Tebligat noter aracılığıyla yapılır.', 'Tebligat apartman yöneticisine yapılır ve ilan tahtasına asılmaz.'],
  '7201 sayılı Kanun Ek Madde 1/3 uyarınca bağımsız bölüm sahibinin adres bildirmemesi veya yazılı olarak bildirdiği adrese tebligat yapılamaması hâllerinde, bundan sonraki bütün tebligatlar o kişiye ait bağımsız bölümde fiilen oturana yapılır; tebligatın bir örneği apartman girişinde bulundurulacak ilan tahtasına asılır ve bu şekilde yapılan tebligat bağımsız bölüm sahibine yapılmış sayılır.', bolum='7201:ozel')

t7201('zor', 'vaka-yorum', 'Ek Madde 1/4', [('Ek Madde 1', (4,))],
  'Adres bildirmeyen bir bağımsız bölüm sahibine ortak giderlerle ilgili tebligat çıkarılacaktır; ancak bağımsız bölümde fiilen oturan kimse bulunmamaktadır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['İlan tahtasına asılan tebligat örneği bağımsız bölüm sahibine yapılmış sayılır.'],
  ['Tebligat yapılamamış sayılır ve yeniden çıkarılması gerekir.', 'Tebligat, yöneticiye teslimle yapılmış sayılır.', 'Tebligat, noter aracılığıyla yapılmadıkça geçersizdir.', 'Tebligat, ancak gazetede ilanla yapılmış sayılır.', 'Tebligat, bağımsız bölüm sahibinin nüfus adresine gönderilince yapılmış sayılır.'],
  '7201 sayılı Kanun Ek Madde 1/4 uyarınca bağımsız bölümde fiilen oturan yoksa ilân tahtasına asılan tebligat örneği bağımsız bölüm sahibine yapılmış sayılır.', bolum='7201:ozel')

t7201('orta', 'madde', 'Ek Madde 2/1', [('Ek Madde 2', (1,))],
  f'{K72}, elektronik tebligat adresi her bir gerçek veya tüzel kişi için kaç adet oluşturulur ve hangi numara esas alınır?',
  ['Sadece bir tane; gerçek kişi için kimlik numarası, tüzel kişi için tabi oldukları sistem numarası esas alınır.'],
  ['Birden fazla; gerçek kişi için telefon numarası, tüzel kişi için vergi numarası esas alınır.', 'Sadece bir tane; gerçek kişi için vergi numarası, tüzel kişi için ticaret sicil numarası esas alınır.', 'İki tane; biri kişisel biri kurumsal olmak üzere kimlik numarası esas alınır.', 'Sadece bir tane; gerçek kişi için pasaport numarası esas alınır.', 'Kişi sayısı sınırsız; elektronik posta adresi esas alınır.'],
  '7201 sayılı Kanun Ek Madde 2/1 uyarınca elektronik tebligat adresi, Posta ve Telgraf Teşkilatı Anonim Şirketi tarafından, 7/a maddesi kapsamında kalan her bir gerçek kişi için kimlik numarası, tüzel kişi için ise tabi oldukları sistem numarası esas alınmak suretiyle sadece bir tane olacak şekilde oluşturulur ve sistemde kaydedilir.')

t7201('orta', 'madde', 'Ek Madde 2/2', [('Ek Madde 2', (2,))],
  f'{K72}, oluşturulan elektronik tebligat adresleri adres sahibine teslim edildikten sonra kimlerin kullanımına sunulur?',
  ['1. madde uyarınca tebligat çıkarmaya yetkili merciler'],
  ['Elektronik tebligat adresi sahiplerinin', 'Posta ve Telgraf Teşkilatı Anonim Şirketinin', 'Bilgi işlem müdürlüklerinin', 'Gerçek ve tüzel kişilerin tamamının', 'İlgili kurum ve birliklerin', 'Kimlik paylaşım sistemi yöneticilerinin'],
  '7201 sayılı Kanun Ek Madde 2/2 uyarınca oluşturulan elektronik tebligat adresleri, adres sahibine teslim edildikten sonra 1. madde uyarınca tebligat çıkarmaya yetkili makam ve mercilerin kullanımına sunulur.')

t7201('zor', 'vaka-yorum', 'Ek Madde 2/3', [('Ek Madde 2', (3,))],
  'Bir kamu kurumu, 7/a maddesi uyarınca elektronik tebligat zorunluluğuna tabi hâle gelmiştir.\n**Buna göre gerekli bildirimlerin ilgili kurum tarafından yapılma süresi ve Posta ve Telgraf Teşkilatı Anonim Şirketinin işlem süresi aşağıdakilerden hangisidir?**',
  ['Bir ay içinde bildirim yapılır; bildirimi takip eden bir ay içinde gerekli işlem yapılır.'],
  ['On beş gün içinde bildirim yapılır; bildirimi takip eden on beş gün içinde işlem yapılır.', 'Üç ay içinde bildirim yapılır; bildirimi takip eden bir ay içinde işlem yapılır.', 'Bir ay içinde bildirim yapılır; bildirimi takip eden üç ay içinde işlem yapılır.', 'Altı ay içinde bildirim yapılır; bildirimi takip eden altı ay içinde işlem yapılır.', 'Bir hafta içinde bildirim yapılır; bildirimi takip eden bir hafta içinde işlem yapılır.'],
  '7201 sayılı Kanun Ek Madde 2/3 uyarınca kurum, kuruluş veya birlikler ile gerçek veya tüzel kişilerin 7/a maddesi uyarınca elektronik tebligat zorunluluğuna tabi olmaları veya bunlar hakkında zorunluluğun ortadan kalkması hâllerinde gerekli bildirimler ilgili kurum, kuruluş veya birlik tarafından bir ay içinde yapılır ve bildirimi takip eden bir ay içinde Posta ve Telgraf Teşkilatı Anonim Şirketi tarafından gerekli işlem yapılır.')

t7201('orta', 'madde', 'Ek Madde 2/4', [('Ek Madde 2', (4,))],
  f'{K72}, elektronik tebligat sisteminin yürütülmesi için gerekli bilgi ve belgeleri ilgili kurum, kuruluş veya birliklerden kim ister ve istenen bilgi ve belgeler bakımından aşağıdakilerden hangisi doğrudur?',
  ['Posta ve Telgraf Teşkilatı Anonim Şirketi ister; ilgili kurum, kuruluş veya birlikler bunları göndermek zorundadır.'],
  ['Adalet Bakanlığı ister; ilgili kurumlar bunları göndermek zorunda değildir.', 'Cumhuriyet başsavcılığı ister; kurumlar bunları göndermek zorunda değildir.', 'Posta ve Telgraf Teşkilatı Anonim Şirketi ister; kurumlar bunları göndermek zorunda değildir.', 'Yargıtay ister; kurumlar bunları mahkeme kararıyla göndermek zorundadır.', 'Hâkimler ve Savcılar Kurulu ister; kurumlar bunları göndermek zorunda değildir.'],
  '7201 sayılı Kanun Ek Madde 2/4 uyarınca Posta ve Telgraf Teşkilatı Anonim Şirketi, elektronik tebligat sisteminin yürütülmesi için gerekli bilgi ve belgeleri ilgili kurum, kuruluş veya birliklerden ister; ilgili kurum, kuruluş veya birlikler talep edilen bilgi ve belgeleri şirkete göndermek zorundadır.')

t7201('orta', 'madde', 'Geçici Madde 1/2', [('Geçici Madde 1', (2,))],
  f'{K72}, 60. maddede belirtilen yönetmelik yürürlüğe girene kadar hangi düzenlemenin Kanuna aykırı olmayan hükümlerinin uygulanmasına devam edilir?',
  ['Tebligat Tüzüğünün'],
  ['Tebligat Genelgesinin', 'Tebligat Tebliğinin', 'Adli Yargı Yazışma Yönetmeliğinin', 'Posta Hizmetleri Yönetmeliğinin', 'Hukuk Muhakemeleri Kanununun', 'Harçlar Kanunu Uygulama Yönetmeliğinin'],
  '7201 sayılı Kanun Geçici Madde 1/2 uyarınca 60. maddede belirtilen yönetmelik, maddenin yürürlüğe girdiği tarihi izleyen altı ay içinde hazırlanır ve anılan yönetmelik yürürlüğe girene kadar Tebligat Tüzüğünün bu Kanuna aykırı olmayan hükümlerinin uygulanmasına devam edilir.')

t7201('zor', 'madde', 'Geçici Madde 1/3', [('Geçici Madde 1', (3,))],
  f'{K72}, mevzuatta Tebligat Tüzüğüne yapılan atıflar nasıl işlem görür?',
  ['60. madde hükmü uyarınca çıkarılacak yönetmeliğe yapılmış sayılır.'],
  ['Hükümsüz sayılır.', 'Hukuk Muhakemeleri Kanununa yapılmış sayılır.', 'Tebligat Kanununa yapılmış sayılır ve yönetmelik dikkate alınmaz.', 'Adalet Bakanlığı genelgesine yapılmış sayılır.', 'Posta Kanununa yapılmış sayılır.'],
  '7201 sayılı Kanun Geçici Madde 1/3 uyarınca mevzuatta Tebligat Tüzüğüne yapılan atıflar 60. madde hükmü uyarınca çıkarılacak yönetmeliğe yapılmış sayılır.')

t7201('orta', 'madde', 'Geçici Madde 2/11', [('Geçici Madde 2', (11,))],
  f'{K72}, elektronik tebligat adreslerinin oluşturulması için ilgili kurum, kuruluş veya birliklerden bilgi ve belge talebi yapıldığında talep edilen bilgilerin bildirilme süresi ve adreslerin oluşturulma süresi sırasıyla aşağıdakilerden hangisidir?',
  ['Bir ay - üç ay'],
  ['Üç ay - bir ay', 'Bir ay - altı ay', 'Altı ay - üç ay', 'On beş gün - bir ay', 'Üç ay - altı ay'],
  '7201 sayılı Kanun Geçici Madde 2 uyarınca ilgili kurum, kuruluş veya birlik talep edilen bilgileri bir ay içinde Posta ve Telgraf Teşkilatı Anonim Şirketine bildirmek zorundadır; şirket elektronik tebligat adreslerini bu bilgileri esas almak suretiyle üç ay içinde oluşturur.')

t7201('zor', 'madde', 'Geçici Madde 2/12', [('Geçici Madde 2', (12,))],
  f'{K72}, oluşturulan elektronik tebligat adresleri adres sahiplerine teslim edilmek üzere kime gönderilir?',
  ['İlgili kurum, kuruluş veya birliğe'],
  ['Doğrudan tüm adres sahiplerine', 'Adalet Bakanlığına', 'Cumhuriyet başsavcılıklarına', 'Mahalle muhtarlıklarına', 'Noterlere', 'Barolara ve mahkemelere'],
  '7201 sayılı Kanun Geçici Madde 2 uyarınca Posta ve Telgraf Teşkilatı Anonim Şirketi oluşturulan elektronik tebligat adreslerini, adres sahiplerine teslim edilmek üzere ilgili kurum, kuruluş veya birliğe gönderir ve teslim işlemi gerçekleştikten sonra bu adresleri 1. madde uyarınca tebligat çıkarmaya yetkili makam ve mercilerin kullanımına sunar.')

# ---------------------------------------------------------------- 4787 Aile Mahkemeleri
t4787 = mk('4787', '4787', '4787 s. Aile Mahkemelerinin Kuruluş, Görev ve Yargılama Usullerine Dair Kanun', '4787:aile-mahkemeleri')
K47 = '4787 sayılı Aile Mahkemelerinin Kuruluş, Görev ve Yargılama Usullerine Dair Kanun’a göre'

t4787('orta', 'madde', '9/1', [('9', (0,))],
  f'{K47}, 4320 sayılı Ailenin Korunmasına Dair Kanunun 1. maddesinin birinci fıkrasındaki “Sulh Hâkimi” ibaresi hangi ibareyle değiştirilmiştir?',
  ['Aile Mahkemesi Hâkimi'],
  ['Asliye Hukuk Hâkimi', 'Sulh Ceza Hâkimi', 'Cumhuriyet Savcısı', 'Aile Mahkemesi Başkanı', 'İcra Hâkimi', 'Çocuk Mahkemesi Hâkimi'],
  '4787 sayılı Kanun m. 9/1 uyarınca 4320 sayılı Ailenin Korunmasına Dair Kanunun 1. maddesinin birinci fıkrasındaki “Sulh Hâkimi” ibaresi “Aile Mahkemesi Hâkimi” olarak değiştirilmiştir.')

t4787('orta', 'vaka-yorum', 'Geçici Madde 1', [('Geçici Madde 1', (0,))],
  'Bir ilde aile mahkemesi kurulmuş ve mahkeme faaliyete geçmiştir. Aynı yargı çevresinde, aile mahkemesinin görev alanına giren ve henüz sonuçlanmamış davalar başka mahkemelerde görülmektedir.\n**Buna göre bu dava ve işler hakkında aşağıdakilerden hangisi doğrudur?**',
  ['Yetkili ve görevli aile mahkemesine devredilir.'],
  ['Bulundukları mahkemelerde sonuçlandırılır.', 'Yargıtaya gönderilir.', 'Davanın taraflarına yeniden dava açmaları için süre verilir.', 'Bölge adliye mahkemesine devredilir.', 'Düşmüş sayılır.'],
  '4787 sayılı Kanun Geçici Madde 1 uyarınca aile mahkemesi kurulan yerlerde bu mahkemeler faaliyete geçtiğinde, yargı çevresi içerisinde ve görev alanına giren sonuçlanmamış dava ve işler, yetkili ve görevli aile mahkemesine devredilir.')

t4787('zor', 'madde', 'Geçici Madde 2', [('Geçici Madde 2', (1,))],
  f'{K47}, Kanunun yürürlüğe girdiği tarihte aile mahkemelerinde görülmekte olan ve 4721 sayılı Türk Medenî Kanununun İkinci Kitabının Üçüncü Kısmında yer alan konularla ilgili dava ve işler hakkında ne yapılır?',
  ['Yetkili ve görevli mahkemesine devredilir.'],
  ['Aile mahkemesinde sonuçlandırılır.', 'Yargıtaya devredilir.', 'Davacının talebi hâlinde düşürülür.', 'Adalet Bakanlığınca belirlenen mahkemeye devredilir.', 'Bölge adliye mahkemesine devredilir.', 'Yeniden dava açılmak üzere reddedilir.'],
  '4787 sayılı Kanun Geçici Madde 2 uyarınca Kanunun yürürlüğe girdiği tarihte aile mahkemelerinde görülmekte olan ve 4721 sayılı Türk Medenî Kanununun İkinci Kitabının Üçüncü Kısmında yer alan konularla ilgili dava ve işler yetkili ve görevli mahkemesine devredilir.')

t4787('kolay', 'madde', '10', [('10', (0,))],
  f'{K47}, Kanun ne zaman yürürlüğe girer?',
  ['Yayımı tarihinde'],
  ['Yayımından bir ay sonra', 'Yayımından altı ay sonra', 'Yayımından bir yıl sonra', 'Bir sonraki yılbaşında', 'Adalet Bakanlığının belirleyeceği tarihte', 'Yayımından üç ay sonra'],
  '4787 sayılı Kanun m. 10 uyarınca Kanun yayımı tarihinde yürürlüğe girer.')

# ---------------------------------------------------------------- 5070 Elektronik İmza Kanunu
t5070 = mk('5070', '5070', '5070 s. Elektronik İmza Kanunu', '5070:e-imza')
K50 = '5070 sayılı Elektronik İmza Kanunu’na göre'

t5070('orta', 'madde', 'Ek Madde 1/2', [('Ek Madde 1', (2,))],
  f'{K50}, aşağıdakilerden hangileri elektronik mühür sahibi olabilir?',
  ['Kamu kurum ve kuruluşları', 'Kamu kurumu niteliğindeki meslek kuruluşları', 'Özel hukuk tüzel kişileri', 'Yargı mercileri', 'Noterlikler'],
  ['Gerçek kişi tacirler', 'Vergi mükellefi gerçek kişiler', 'Yurt dışında yerleşik gerçek kişiler', 'Bağımsız danışmanlar', 'Seçmen sıfatını taşıyan kişiler', 'Serbest çalışan gerçek kişiler'],
  '5070 sayılı Kanun Ek Madde 1/2 uyarınca elektronik mühür sahibi; elektronik mührü oluşturan kamu kurum ve kuruluşları, kamu idareleri, kamu kurumu niteliğindeki meslek kuruluşları ve üst kuruluşları, kamu ve özel hukuk tüzel kişileri ile yargı mercileri ve noterliklerdir.')

t5070('zor', 'madde', 'Ek Madde 1/3', [('Ek Madde 1', (3,))],
  f'{K50}, elektronik mühür aşağıdakilerden hangilerini garanti eden delil kaydıdır?',
  ['Elektronik belgenin veya verinin mühür sahibi tarafından oluşturulduğunu', 'Belgenin veya verinin kaynağını', 'Belgenin veya verinin bütünlüğünü'],
  ['Belge içeriğinin hukuka uygunluğunu', 'Belgenin alıcıya ulaştığını', 'Belgenin mahkemece kabul edileceğini', 'Belgenin süresinde sunulduğunu', 'Belgenin ücretsiz arşivleneceğini', 'Belgenin zamanaşımına uğramadığını'],
  '5070 sayılı Kanun Ek Madde 1/3 uyarınca elektronik mühür, elektronik belgenin veya verinin mühür sahibi tarafından oluşturulduğunu, belgenin veya verinin kaynağını ve bütünlüğünü garanti eden delil kaydıdır.')

t5070('orta', 'madde', 'Ek Madde 1/4', [('Ek Madde 1', (4,))],
  f'{K50}, elektronik mühür hangi hukuki niteliği haizdir?',
  ['Resmî mühür dâhil her türlü fiziki mühür ile aynı hukuki niteliği haizdir.'],
  ['Yalnızca özel hukuk tüzel kişilerinin fiziki mührü ile aynı niteliği haizdir.', 'Fiziki mührün yalnızca delil başlangıcı olarak yerine geçer.', 'Resmî mühür dışındaki fiziki mühürlerle aynı niteliği haizdir.', 'Hukuki nitelik taşımaz; yalnızca teknik bir kayıttır.', 'Noter onayı bulunduğunda fiziki mühürle aynı niteliği haizdir.'],
  '5070 sayılı Kanun Ek Madde 1/4 uyarınca elektronik mühür, resmî mühür dâhil her türlü fiziki mühür ile aynı hukuki niteliği haizdir.')

t5070('zor', 'madde', 'Ek Madde 1/5 ceza', [('Ek Madde 1', (5,))],
  f'{K50}, mühür sahibinin rızası veya talebi dışında mühür oluşturma verisini veya mühür oluşturma aracını elde edenlere verilecek hapis cezası aşağıdakilerden hangisidir?',
  ['Bir yıldan üç yıla kadar'],
  ['Altı aydan bir yıla kadar', 'Altı aydan iki yıla kadar', 'İki yıldan beş yıla kadar', 'Üç yıldan beş yıla kadar', 'Bir yıldan beş yıla kadar', 'Beş yıldan on yıla kadar'],
  '5070 sayılı Kanun Ek Madde 1/5 uyarınca mühür oluşturma verisini veya aracını mühür sahibinin rızası veya talebi dışında elde eden, veren, kopyalayan ve bu araçları yeniden oluşturanlar ile izinsiz mühür oluşturanlar bir yıldan üç yıla kadar hapis ve elli günden az olmamak üzere adlî para cezasıyla cezalandırılırlar.')

t5070('akademik', 'vaka-yorum', 'Ek Madde 1/5 artırım', [('Ek Madde 1', (5,))],
  'Mühür sahibinin rızası olmaksızın mühür oluşturma aracını kopyalayan kişinin, bir elektronik sertifika hizmet sağlayıcısı çalışanı olduğu anlaşılmıştır.\n**Buna göre bu kişiye verilecek ceza bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Cezalar yarısına kadar artırılır.'],
  ['Cezalar üçte bir oranında artırılır.', 'Cezalar iki katına çıkarılır.', 'Cezalar bir derece artırılır.', 'Ceza artırımı yapılmaz.', 'Cezalar dörtte bir oranında artırılır.'],
  '5070 sayılı Kanun Ek Madde 1/5 uyarınca suçun elektronik sertifika hizmet sağlayıcısı çalışanları tarafından işlenmesi hâlinde cezalar yarısına kadar artırılır.')

t5070('zor', 'capraz-madde', 'Ek Madde 1/6-7 ve m. 18', [('Ek Madde 1', (6, 7))],
  f'{K50}, elektronik mühür ve elektronik sertifika hizmet sağlayıcıları bakımından aşağıdakilerden hangileri doğrudur?',
  ['Elektronik imzaya ilişkin kanun hükümleri kıyasen elektronik mühür hakkında da uygulanır.', 'Yükümlülüklere aykırı hareket eden sağlayıcılar hakkında 18. maddedeki idari para cezaları uygulanır.'],
  ['Elektronik imzaya ilişkin hükümler elektronik mühür hakkında uygulanmaz.', 'Elektronik mühür bakımından sağlayıcılara idari para cezası uygulanamaz.', 'Sağlayıcıların elektronik imzaya ilişkin yükümlülükleri elektronik mühürde aranmaz.', 'Elektronik mühür hakkında yalnızca 18. madde ceza hükümleri uygulanır.', 'Aykırılık hâlinde sağlayıcılara yalnızca hapis cezası verilir.'],
  '5070 sayılı Kanun Ek Madde 1/6 uyarınca kanunlarda yer alan elektronik imzaya ilişkin hükümler kıyasen elektronik mühür hakkında da uygulanır; Ek Madde 1/7 uyarınca bu yükümlülüklere aykırı hareket eden elektronik sertifika hizmet sağlayıcıları hakkında 18. maddede belirtilen idari para cezaları uygulanır.')

t5070('orta', 'madde', 'Ek Madde 2/1', [('Ek Madde 2', (1,))],
  f'{K50}, internet sitesi kimlik doğrulama sertifikası aşağıdakilerden hangisidir?',
  ['Bir internet sitesi ile bu sitenin sahibi olan gerçek veya tüzel kişinin bilgilerini birbirine bağlayan elektronik kayıttır.'],
  ['Bir internet sitesinin alan adını tescil eden resmî belgedir.', 'Bir internet sitesine erişimi engelleyen mahkeme kararıdır.', 'Bir internet sitesinin içeriğini onaylayan noter belgesidir.', 'Bir internet sitesinin vergi kaydını gösteren elektronik beyannamedir.', 'Bir internet sitesinin sunucu adresini gösteren teknik rapordur.'],
  '5070 sayılı Kanun Ek Madde 2/1 uyarınca internet sitesi kimlik doğrulama sertifikası, bir internet sitesi ile bu sitenin sahibi olan gerçek veya tüzel kişinin bilgilerini birbirine bağlayan elektronik kayıttır.')

t5070('zor', 'madde', 'Ek Madde 2/2', [('Ek Madde 2', (2,))],
  f'{K50}, benzer altyapıyı kullanan diğer elektronik sertifikalar hangi amaçlarla kullanılmak üzere elektronik sertifika hizmet sağlayıcıları tarafından üretilir?',
  ['Elektronik veriyi şifreleme', 'Verinin bütünlüğünü belirleme', 'Verinin inkâr edilemezliğini belirleme', 'Verinin kaynağını belirleme'],
  ['Verinin ticari değerini belirleme', 'Verinin arşiv süresini belirleme', 'Verinin vergi matrahını belirleme', 'Verinin yurt dışına aktarım iznini belirleme', 'Verinin saklama maliyetini belirleme', 'Verinin sigorta bedelini belirleme'],
  '5070 sayılı Kanun Ek Madde 2/2 uyarınca benzer altyapıyı kullanan diğer elektronik sertifikalar, elektronik veriyi şifreleme veya verinin bütünlüğünü, inkâr edilemezliğini ve kaynağını belirleme gibi amaçlarla kullanılmak üzere elektronik sertifika hizmet sağlayıcıları tarafından açık anahtar altyapısı vasıtasıyla üretilen sertifikalardır.')

t5070('orta', 'capraz-madde', 'Ek Madde 2/3-4', [('Ek Madde 2', (3, 4))],
  f'{K50}, elektronik imzaya ilişkin hükümler ve sağlayıcıların yükümlülükleri internet sitesi kimlik doğrulama sertifikaları bakımından nasıl uygulanır?',
  ['Kıyasen uygulanır; aykırılıkta 18. maddedeki idari para cezaları verilir.'],
  ['Uygulanmaz; sertifikalar bu hükümlerin dışında kalır.', 'Ceza hükümleri kıyasen uygulanır; idari para cezası verilmez.', 'Aynen uygulanır; idari para cezası uygulanmaz.', 'Kamu kurumları bakımından kıyasen uygulanır.', 'Yurt dışı sağlayıcılar hakkında kıyasen uygulanır.'],
  '5070 sayılı Kanun Ek Madde 2/3 ve 2/4 uyarınca kanunlardaki elektronik imzaya ilişkin hükümler ile sağlayıcıların hak, yetki ve yükümlülükleri kıyasen internet sitesi kimlik doğrulama sertifikası ve benzer altyapıyı kullanan diğer elektronik sertifikalar hakkında da uygulanır; aykırı hareket eden sağlayıcılar hakkında 18. maddede belirtilen idari para cezaları uygulanır.')

# ---------------------------------------------------------------- 5395 Çocuk Koruma Kanunu
t5395 = mk('5395', '5395', '5395 s. Çocuk Koruma Kanunu', '5395:cocuk-koruma')
K53 = '5395 sayılı Çocuk Koruma Kanunu’na göre'

t5395('orta', 'madde', '48/1', [('48', (0,))],
  f'{K53}, Kanunla yürürlükten kaldırılan 7/11/1979 tarihli kanun aşağıdakilerden hangisidir?',
  ['2253 sayılı Çocuk Mahkemelerinin Kuruluşu, Görev ve Yargılama Usulleri Hakkında Kanun'],
  ['2828 sayılı Sosyal Hizmetler Kanunu', '4787 sayılı Aile Mahkemelerinin Kuruluş, Görev ve Yargılama Usullerine Dair Kanun', '2004 sayılı İcra ve İflas Kanunu', '4320 sayılı Ailenin Korunmasına Dair Kanun', '2556 sayılı Çocuk Hakları Kanunu', '1086 sayılı Hukuk Usulü Muhakemeleri Kanunu'],
  '5395 sayılı Kanun m. 48/1 uyarınca 7/11/1979 tarihli ve 2253 sayılı Çocuk Mahkemelerinin Kuruluşu, Görev ve Yargılama Usulleri Hakkında Kanun yürürlükten kaldırılmıştır.')

t5395('orta', 'madde', '48/2', [('48', (1,))],
  f'{K53}, mevzuatta yürürlükten kaldırılan 2253 sayılı Kanuna yapılan yollamalar nasıl işlem görür?',
  ['Bu Kanunun ilgili hükümlerine yapılmış sayılır.'],
  ['Hükümsüz sayılır.', '4787 sayılı Kanuna yapılmış sayılır.', 'Ceza Muhakemesi Kanununa yapılmış sayılır.', 'Türk Medenî Kanununa yapılmış sayılır.', 'Çocuk Hakları Sözleşmesine yapılmış sayılır.'],
  '5395 sayılı Kanun m. 48/2 uyarınca mevzuatta, yürürlükten kaldırılan 2253 sayılı Kanuna yapılan yollamalar, bu Kanunun ilgili hükümlerine yapılmış sayılır.')

t5395('zor', 'madde', 'Ek Madde 1/1', [('Ek Madde 1', (1,))],
  f'{K53}, aşağıdaki suçlardan hangileri nedeniyle adli sicil ve arşiv kayıtlarında kesinleşmiş mahkûmiyet kararı bulunanlar, çocukların yoğun olarak bulunduğu iş yerlerini şahsen işletemez ve bu iş yerlerinde çalıştırılamaz?',
  ['Çocukların cinsel istismarı', 'Uyuşturucu veya uyarıcı madde imal ve ticareti', 'İnsan ticareti', 'Kasten öldürme'],
  ['Hırsızlık', 'Dolandırıcılık', 'Hakaret', 'Kasten yaralama', 'Güveni kötüye kullanma', 'Tehdit'],
  '5395 sayılı Kanun Ek Madde 1/1 uyarınca cinsel saldırı, çocukların cinsel istismarı, reşit olmayanla cinsel ilişki, uyuşturucu veya uyarıcı madde imal ve ticareti, uyuşturucu veya uyarıcı madde kullanılmasını kolaylaştırma, müstehcenlik, fuhuş, insan ticareti ve kasten öldürme suçlarından kesinleşmiş mahkûmiyet kararı bulunanlar çocukların yoğun olarak bulunduğu iş yerlerini şahsen işletemez ve bu iş yerlerinde çalıştırılamaz.')

t5395('orta', 'madde', 'Ek Madde 1/1 iş yerleri', [('Ek Madde 1', (1,))],
  f'{K53}, çocukların yoğun olarak bulunduğu iş yerleri arasında aşağıdakilerden hangileri sayılmıştır?',
  ['Kreş', 'Okul kantini', 'İnternet kafeler', 'Çocuk spor okulu', 'Gündüz bakımevi'],
  ['Ticarethane', 'Noterlik', 'Eczane', 'Berber salonu', 'Otopark işletmesi', 'Akaryakıt istasyonu'],
  '5395 sayılı Kanun Ek Madde 1/1 uyarınca çocuk hizmet birimleri, adli görüşme odaları, eğitim kuruluşları, çocuk etkinlik ve oyun evleri, okul, okul servisi, okul kantini, yurt, kreş, gündüz bakımevi, çocuk kulübü, internet kafeleri ve salonları, e-oyun yerleri, çocuk spor okulu ile beden eğitimi ve spor tesisleri olarak işletilen iş yerleri bu kapsamdadır.')

t5395('zor', 'vaka-yorum', 'Ek Madde 1/2', [('Ek Madde 1', (2,))],
  'Bir kreşin, Kanunda sayılan suçlardan kesinleşmiş mahkûmiyeti bulunan bir kişi tarafından işletildiği tespit edilmiştir.\n**Buna göre bu kişiye iş yerinin devri için verilecek süre aşağıdakilerden hangisidir?**',
  ['Altı ay'],
  ['Bir ay', 'İki ay', 'Üç ay', 'Dokuz ay', 'Bir yıl', 'On beş gün'],
  '5395 sayılı Kanun Ek Madde 1/2 uyarınca bu kapsamdaki iş yerlerinin kapsamdaki kişilerce işletildiğinin tespit edilmesi hâlinde bu kişilere iş yerinin devri için altı ay süre verilir ve bu sürede kişinin iş yerini fiilen işletmesine izin verilmez; süre içinde devir yapılmazsa izin ve ruhsatlar derhâl iptal edilir.')

t5395('orta', 'madde', 'Ek Madde 1/3', [('Ek Madde 1', (3,))],
  f'{K53}, çocukların yoğun olarak bulunduğu iş yerlerinde çalışanlar, bu iş yerlerinde çalışabileceklerini gösteren resmî belgeyi ne sıklıkla işverene ibraz etmek zorundadır?',
  ['Altı ayda bir'],
  ['Ayda bir', 'Üç ayda bir', 'Yılda bir', 'İki yılda bir', 'Her gün', 'Beş yılda bir'],
  '5395 sayılı Kanun Ek Madde 1/3 uyarınca bu iş yerlerinde çalışanlar, adli sicil ve arşiv bilgilerine dayanılarak oluşturulan, bu iş yerlerinde çalışabileceğini gösterir resmî belgeyi altı ayda bir işverene ibraz etmek zorundadır.')

t5395('zor', 'madde', 'Ek Madde 1/4', [('Ek Madde 1', (4,))],
  f'{K53}, çalışması yasak olan kişileri çalıştıran işverene idari para cezasını kim verir ve cezanın tebliğinden itibaren bir ay içinde aykırılık giderilmezse ceza ne kadar olur?',
  ['Mahallî mülki idare amiri verir; çalıştırılan her bir kişi başına brüt asgari ücretin yedi katı olur.'],
  ['Cumhuriyet başsavcısı verir; çalıştırılan her bir kişi başına brüt asgari ücretin yedi katı olur.', 'Mahallî mülki idare amiri verir; çalıştırılan her bir kişi başına brüt asgari ücretin on katı olur.', 'Belediye başkanı verir; çalıştırılan her bir kişi başına brüt asgari ücretin beş katı olur.', 'Aile ve Sosyal Hizmetler il müdürü verir; çalıştırılan her bir kişi başına brüt asgari ücretin iki katı olur.', 'Mahallî mülki idare amiri verir; çalıştırılan her bir kişi başına brüt asgari ücretin üç katı olur.'],
  '5395 sayılı Kanun Ek Madde 1/4 uyarınca aykırı olarak işçi çalıştıran kişiye mahallîn mülki idare amiri tarafından çalıştırdığı her bir kişi başına brüt asgari ücretin üç katı idari para cezası verilir; aykırılığın cezanın tebliğinden itibaren bir ay içinde giderilmediğinin tespiti hâlinde her bir kişi başına brüt asgari ücretin yedi katı idari para cezası verilir.')

t5395('orta', 'madde', 'Ek Madde 1/5', [('Ek Madde 1', (5,))],
  f'{K53}, Ek Madde 1’in uygulanmasına ilişkin usul ve esaslar hangi bakanlıklarca müştereken belirlenir?',
  ['Adalet Bakanlığı ile Aile ve Sosyal Hizmetler Bakanlığınca'],
  ['Adalet Bakanlığı ile İçişleri Bakanlığınca', 'Adalet Bakanlığı ile Millî Eğitim Bakanlığınca', 'Aile ve Sosyal Hizmetler Bakanlığı ile Sağlık Bakanlığınca', 'İçişleri Bakanlığı ile Çalışma ve Sosyal Güvenlik Bakanlığınca', 'Gençlik ve Spor Bakanlığı ile Millî Eğitim Bakanlığınca'],
  '5395 sayılı Kanun Ek Madde 1/5 uyarınca bu maddenin uygulanmasına ilişkin usul ve esaslar, Adalet Bakanlığı ile Aile ve Sosyal Hizmetler Bakanlığı tarafından müştereken belirlenir.')

t5395('zor', 'vaka-yorum', 'Geçici Madde 1/2', [('Geçici Madde 1', (1,))],
  'Genel ceza mahkemesinde görülmekte olan bir davanın sanığı, 5395 sayılı Kanunun yürürlüğe girdiği tarihte on sekiz yaşını doldurmuştur.\n**Buna göre bu dava bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Çocuk mahkemeleri ile çocuk ağır ceza mahkemelerine devredilmez.'],
  ['Çocuk mahkemesine devredilir.', 'Çocuk ağır ceza mahkemesine devredilir.', 'Dava düşer.', 'Yargılama durdurularak Aile mahkemesine gönderilir.', 'Sanık hakkında Cumhuriyet savcısı yeniden iddianame düzenler.'],
  '5395 sayılı Kanun Geçici Madde 1/2 uyarınca genel ceza mahkemelerinde görülmekte olan ve Kanunun yürürlüğe girdiği tarihte on sekiz yaşını doldurmuş olan sanıklar hakkındaki dava ve işler, çocuk mahkemeleri ile çocuk ağır ceza mahkemelerine devredilmez.')

t5395('zor', 'madde', 'Geçici Madde 1/4', [('Geçici Madde 1', (3,))],
  f'{K53}, çocuk mahkemesi bulunmayan yerlerde bu mahkeme kurulup göreve başlayıncaya kadar korunma ihtiyacı olan çocuklar hakkında tedbir kararlarını hangi mahkemeler alır?',
  ['Görevli aile veya asliye hukuk mahkemeleri'],
  ['Görevli ağır ceza mahkemeleri', 'Görevli sulh ceza hâkimlikleri', 'Görevli idare mahkemeleri', 'Görevli icra hukuk mahkemeleri', 'Görevli asliye ceza mahkemeleri', 'Görevli bölge adliye mahkemeleri'],
  '5395 sayılı Kanun Geçici Madde 1/4 uyarınca çocuk mahkemesi bulunmayan yerlerde bu mahkeme kurulup göreve başlayıncaya kadar korunma ihtiyacı olan çocuklar hakkında tedbir kararları görevli aile veya asliye hukuk mahkemelerince alınır.')

t5395('orta', 'madde', 'Geçici Madde 1/5', [('Geçici Madde 1', (4,))],
  f'{K53}, Adalet Bakanlığının koordinatörlüğünde ilgili bakanlıklar ve bağlı kuruluşlar koruyucu ve destekleyici tedbirleri yerine getirmek üzere gerekli tedbirleri Kanunun yürürlüğü tarihinden itibaren ne kadar süre içinde alır?',
  ['Altı ay'],
  ['Üç ay', 'Bir ay', 'Dokuz ay', 'Bir yıl', 'İki yıl', 'On beş gün'],
  '5395 sayılı Kanun Geçici Madde 1/5 uyarınca Adalet Bakanlığının koordinatörlüğünde ilgili bakanlıklar ve bağlı kuruluşlar Kanunun yürürlüğü tarihinden itibaren altı ay içinde koruyucu ve destekleyici tedbirleri yerine getirmek üzere gerekli tedbirleri alır.')

t5395('orta', 'madde', 'Geçici Madde 2/1', [('Geçici Madde 2', (1,))],
  f'{K53}, çocuk teslimi ve kişisel ilişki kurulmasına ilişkin Dördüncü Kısmın uygulanmasına ilişkin yönetmelik, 7343 sayılı Kanunun yürürlüğe girdiği tarihten itibaren ne kadar süre içinde çıkarılır?',
  ['Altı ay'],
  ['Üç ay', 'Bir ay', 'Dokuz ay', 'Bir yıl', 'İki yıl', 'Kırk beş gün'],
  '5395 sayılı Kanun Geçici Madde 2/1 uyarınca Kanunun Dördüncü Kısmının uygulanmasına ilişkin yönetmelik, maddeyi ihdas eden Kanunun yürürlüğe girdiği tarihten itibaren altı ay içinde çıkarılır.')

t5395('zor', 'madde', 'Geçici Madde 2/2', [('Geçici Madde 2', (2,))],
  f'{K53}, Dördüncü Kısmın uygulanmasına Adalet Bakanlığınca belirlenen il veya ilçelerde başlanır. Ülke genelinde uygulamaya en geç ne zaman geçilir?',
  ['Yönetmeliğin yürürlüğe girdiği tarihten itibaren bir yılın sonunda'],
  ['Yönetmeliğin yürürlüğe girdiği tarihten itibaren altı ayın sonunda', 'Yönetmeliğin yürürlüğe girdiği tarihten itibaren iki yılın sonunda', 'Kanunun yayımından itibaren üç ayın sonunda', 'Kanunun yayımından itibaren bir ayın sonunda', 'Yönetmeliğin yürürlüğe girdiği tarihten itibaren beş yılın sonunda'],
  '5395 sayılı Kanun Geçici Madde 2/2 uyarınca Kanunun Dördüncü Kısmının uygulanmasına Adalet Bakanlığınca belirlenen il veya ilçelerde başlanır ve yönetmeliğin yürürlüğe girdiği tarihten itibaren en geç bir yılın sonunda ülke genelinde uygulamaya geçilir; Kısmın hangi il veya ilçede ne zaman uygulanacağı Adalet Bakanlığının resmî internet sitesinde duyurulur.')

t5395('akademik', 'madde', 'Geçici Madde 2/7', [('Geçici Madde 2', (10,))],
  f'{K53}, çocuk teslimi veya çocukla kişisel ilişki kurulmasına dair ilamların icrası için icra daireleri nezdinde yapılacak takip işlemleri ile bu iş ve işlemler için yapılacak masraflar bakımından aşağıdakilerden hangileri doğrudur?',
  ['Takip işlemleri tüm harçlardan istisnadır.', 'Masraflar, avukatlık ücreti hariç, Adalet Bakanlığı bütçesinden karşılanır.'],
  ['Takip işlemleri harçlara tabidir ve harçlar alacaklıdan alınır.', 'Masraflar tamamen alacaklı tarafından karşılanır.', 'Masraflar, avukatlık ücreti dâhil, Adalet Bakanlığı bütçesinden karşılanır.', 'Masraflar borçlu tarafından peşin yatırılır.', 'Takip işlemleri yalnızca yarı harca tabidir.'],
  '5395 sayılı Kanun Geçici Madde 2/7 uyarınca çocuk teslimi veya çocukla kişisel ilişki kurulmasına dair ilamların icrası için icra daireleri nezdinde yapılacak takip işlemleri 492 sayılı Kanun ile diğer kanunlar uyarınca alınması gereken tüm harçlardan istisnadır; bu iş ve işlemler için yapılacak tüm masraflar, avukatlık ücreti hariç, Adalet Bakanlığı bütçesinden karşılanır.')

t5395('zor', 'capraz-madde', 'Geçici Madde 2/8', [('Geçici Madde 2', (11,))],
  f'{K53}, çocuk teslimi ve kişisel ilişki kurulmasına ilişkin Dördüncü Kısmın uygulanmasına dair geçiş hükmünde kabul edilen usul ve esaslar, hangi kanun uyarınca yapılacak çocuk teslim işlemleri bakımından da uygulanır?',
  ['5717 sayılı Uluslararası Çocuk Kaçırmanın Hukuki Yön ve Kapsamına Dair Kanun'],
  ['4787 sayılı Aile Mahkemelerinin Kuruluş, Görev ve Yargılama Usullerine Dair Kanun', '4320 sayılı Ailenin Korunmasına Dair Kanun', '5271 sayılı Ceza Muhakemesi Kanunu', '5237 sayılı Türk Ceza Kanunu', '4721 sayılı Türk Medenî Kanunu', '2828 sayılı Sosyal Hizmetler Kanunu'],
  '5395 sayılı Kanun Geçici Madde 2/8 uyarınca bu maddede kabul edilen usul ve esaslar, 22/11/2007 tarihli ve 5717 sayılı Uluslararası Çocuk Kaçırmanın Hukuki Yön ve Kapsamına Dair Kanun uyarınca yapılacak çocuk teslim işlemleri bakımından da uygulanır.')

# ---------------------------------------------------------------- 4982 Bilgi Edinme Hakkı Kanunu
t4982 = mk('4982', '4982', '4982 s. Bilgi Edinme Hakkı Kanunu', '4982:bilgi-edinme')
K49 = '4982 sayılı Bilgi Edinme Hakkı Kanunu’na göre'

t4982('kolay', 'madde', '32', [('32', (0,))],
  f'{K49}, Kanun yayımı tarihinden itibaren ne kadar süre sonra yürürlüğe girer?',
  ['Altı ay'],
  ['Üç ay', 'Bir ay', 'Dokuz ay', 'Bir yıl', 'On beş gün', 'İki yıl'],
  '4982 sayılı Kanun m. 32 uyarınca Kanun yayımı tarihinden itibaren altı ay sonra yürürlüğe girer.')

t4982('kolay', 'madde', '33', [('33', (0,))],
  f'{K49}, Kanun hükümlerini kim yürütür?',
  ['Cumhurbaşkanı'],
  ['Başbakan', 'Adalet Bakanı', 'İçişleri Bakanı', 'Türkiye Büyük Millet Meclisi Başkanı', 'Bilgi Edinme Değerlendirme Kurulu Başkanı', 'Danıştay Başkanı'],
  '4982 sayılı Kanun m. 33 uyarınca Kanun hükümlerini Cumhurbaşkanı yürütür.')

# ---------------------------------------------------------------- çıktı
for _q in OUT:
    if 'mevzuat.gov.tr' not in _q['mevzuatUrl']:
        _q['mevzuatUrl'] = 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2709&MevzuatTur=1&MevzuatTertip=5'
        _q['kaynak'] = _q['kaynak'].split('yerel resmî metin:')[0] + 'yerel resmî metin: ' + _q['mevzuatUrl']
assert len({q['id'] for q in OUT}) == len(OUT)
with open('d:/Yazılım/657astro/src/data/gys-sorular-ozgun-kapsam-d.json', 'w', encoding='utf-8') as f:
    json.dump(OUT, f, ensure_ascii=False, indent=2)
    f.write('\n')
print('soru', len(OUT), 'madde', len({(q['maddeler'][0]['kanun'], m['madde']) for q in OUT for m in q['maddeler']}))
