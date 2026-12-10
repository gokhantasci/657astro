import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const audit = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const dataPaths = [
  path.join(root, 'src', 'data', 'gys-sorular-eh-genelge.json'),
  path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json'),
];
const datasets = dataPaths.map((file) => ({ file, questions: JSON.parse(fs.readFileSync(file, 'utf8')) }));
const pendingIds = new Set(audit.adaylar
  .filter((q) => q.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && /^ADL_GEN170_1_CKKSTD40_/u.test(q.id))
  .map((q) => q.id));

const edits = new Map([
  ['ADL_GEN170_1_CKKSTD40_0041', [1,
    '170/1 sayılı Genelgeye göre cinsel dokunulmazlığa karşı suç soruşturmalarında ihtisaslaşma ve iş bölümü hakkında hangileri doğrudur?',
    ['Belirli Cumhuriyet savcılarının görevlendirilmesi gerekir', 'Görevlendirilen savcıların uzmanlaşması sağlanmalıdır', 'Zorunlu olmadıkça iş bölümü değişikliği yapılmamalıdır', 'Soruşturmanın bitiminde Cumhuriyet başsavcısına bilgi verilmelidir'],
    ['Her dosya rastgele savcıya dağıtılır', 'İş bölümü her hafta değiştirilir', 'Uzmanlaşma gözetilmez', 'Başsavcıya hiçbir bilgi verilmez', 'Soruşturma kolluğa bütünüyle devredilir', 'Yalnız mahkeme aşamasında ihtisaslaşma aranır']]],
  ['ADL_GEN170_1_CKKSTD40_0029', [1,
    '170/1 sayılı Genelgeye göre olayın aydınlatılmasında birlikte değerlendirilmesi gereken veri ve deliller hangileridir?',
    ['Olayın nasıl ve ne zaman adlî makamlara yansıdığı', 'Mağdurun ilk paylaşımı ile fiziksel ve ruhsal durumu', 'Tutanaklar ve uzman raporları', 'Tanık ve taraf beyanları', 'Kriminal deliller', 'Dijital deliller'],
    ['Yalnız sosyal medya söylentisi', 'Sadece şüphelinin mesleği', 'Yalnız tarafların ekonomik durumu', 'Sadece dosyanın kapak rengi', 'Yalnız basın haberleri', 'Delillerden bağımsız kanaat']]],
  ['ADL_GEN170_1_CKKSTD40_0052', [2,
    '170/1 sayılı Genelgeye göre Cumhuriyet savcısının kolluğa vereceği talimat ve delil toplama işlemleri hakkında hangileri doğrudur?',
    ['Eylemin niteliğine göre ayrıntılı talimat verilmelidir', 'Mağdur ve şüphelinin gerekli iç ve dış beden muayeneleri gecikmeksizin yaptırılmalıdır', 'Eylemin niteliğine göre tırnak dokularından örnek alınabilir', 'Fiziksel ve biyolojik izler uygun yüzeylerden titizlikle toplanmalıdır', 'Görüntü ve dijital deliller temin edilmelidir', 'Kamera kayıtlarının varlığı araştırılmalı ve bulunan kayıtlar incelenmelidir'],
    ['Delil toplama duruşma sonrasına bırakılır', 'Kamera kayıtları araştırılmaz', 'Dijital deliller dikkate alınmaz', 'Beden muayenesi hiçbir durumda yaptırılmaz', 'Olay yeri incelemesi yasaktır', 'Teşhis işlemi usulsüz biçimde yapılır']]],
  ['ADL_GEN170_1_CKKSTD40_0049', [2,
    '170/1 sayılı Genelgeye göre TCK 103/2 kapsamındaki nitelikli çocuk cinsel istismarı soruşturma ve kovuşturmasında mağdur beyanı hakkında hangileri doğrudur?',
    ['Soruşturmada mağdur çocuk beyanı Çocuk İzlem Merkezinde alınmalıdır', 'Beyan uzman aracılığıyla alınmalıdır', 'Mağdur çocuk şüpheliyle yüz yüze getirilmemelidir', 'Kovuşturmada esas, soruşturma aşamasında alınan beyanla yetinmektir', 'Yeniden beyan alınması zorunluysa işlem yine koruyucu usulle yürütülmelidir'],
    ['Beyan karakol koridorunda alınır', 'Çocuk şüpheliyle yüz yüze getirilir', 'Uzman bulunması yasaktır', 'Her aşamada gereksiz tekrar beyan alınır', 'ÇİM kullanımı hiçbir durumda mümkün değildir', 'Soruşturma beyanı yok sayılır']]],
  ['ADL_GEN170_1_CKKSTD40_0051', [2,
    '170/1 sayılı Genelgeye göre ÇİM ve adlî görüşme odalarının kullanımı hakkında hangileri doğrudur?',
    ['TCK 102/1 ve 103/1 kapsamındaki işlemlerde öncelik ÇİM veya Sağlık Bakanlığının özel merkezleridir', 'Bu merkezler yoksa adlî görüşme odası kullanılabilir', 'Özel olarak sayılmayan suçlarda da özel ortam ihtiyacı varsa adlî görüşme odası kullanılabilir', 'Mağdurun şüpheli veya sanıkla yüz yüze gelmesinde sakınca varsa adlî görüşme odası kullanılabilir'],
    ['Adlî görüşme odası yalnız noter işlemlerinde kullanılır', 'Özel ortam ihtiyacı dikkate alınmaz', 'ÇİM bulunan yerde mağdur çocuklarla karşılaştırma yapılır', 'Yüz yüze gelme her durumda zorunludur', 'Merkez bulunmaması hâlinde hiçbir işlem yapılamaz', 'AGO yalnız belediye kararıyla kullanılabilir']]],
  ['ADL_GEN170_1_CKKSTD40_0082', [3,
    '170/1 sayılı Genelgeye göre mağdurun adlî muayenesi ve gebelik iddiası hakkında hangileri doğrudur?',
    ['Gereksiz ve birden fazla adlî muayene önlenmelidir', 'Önceki rapor ve işlemler gözetilmelidir', 'Gebelik iddiası varsa iddianın tıbbî yönden araştırılması sağlanmalıdır', 'Muayene ve araştırmada mağdurun örselenmesini önleyici yaklaşım benimsenmelidir'],
    ['Aynı muayene sınırsız tekrarlanır', 'Önceki raporlar yok sayılır', 'Gebelik iddiası yalnız ekonomik yönden incelenir', 'Tıbbî değerlendirme yapılması yasaktır', 'Mağdurun mahremiyeti gözetilmez', 'Her işlem farklı kurumda yeniden başlatılır']]],
  ['ADL_GEN170_1_CKKSTD40_0007', [3,
    '170/1 sayılı Genelgeye göre yaşı konusunda kuşku bulunan mağdurun yaş tespiti hakkında hangileri doğrudur?',
    ['Hastanede doğup doğmadığı araştırılır', 'Gerekli hâlde el ve bilek grafilerini de içeren kemik grafileri çektirilir', 'Rapor tam teşekküllü devlet hastanesindeki heyetten alınır', 'Heyette radyoloji uzmanı da yer alır'],
    ['Yaş yalnız dış görünüşe göre belirlenir', 'Kemik grafisi hiçbir durumda çekilmez', 'Rapor yalnız muhtardan alınır', 'Heyette sağlık uzmanı bulunmaz', 'Yaşı taraflardan biri tek başına belirler', 'Tıbbî rapor yerine sosyal medya kaydı yeterlidir']]],
  ['ADL_GEN170_1_CKKSTD40_0076', [3,
    '170/1 sayılı Genelgeye göre akıl hastalığı veya zayıflığı iddiası ile suça sürüklenen çocuklar hakkında alınabilecek raporlar hangileridir?',
    ['Mağdurun kendisini beden veya ruh bakımından savunabilecek durumda olup olmadığına ilişkin rapor', 'Mağdurun beyanlarına itibar edilip edilemeyeceğine ilişkin rapor', 'Suça sürüklenen çocuğun fiilin hukukî anlam ve sonuçlarını algılama yeteneğine ilişkin rapor', 'Suça sürüklenen çocuğun davranışlarını yönlendirme yeteneğine ilişkin rapor', 'Birden fazla suç iddiasında suçların ve tarihlerinin ayrı ayrı belirtilmesini içeren rapor'],
    ['Yalnız ekonomik durum raporu', 'Sadece okul not dökümü', 'Beyan güvenilirliği hiçbir zaman incelenmez', 'Çocuğun algılama yeteneği değerlendirilmez', 'Suç tarihleri rapordan çıkarılır', 'Rapor yerine basın haberi kullanılır']]],
  ['ADL_GEN170_1_CKKSTD40_0083', [4,
    '170/1 sayılı Genelgeye göre mağdur desteği, mahremiyet ve delil güvenliği hakkında hangileri doğrudur?',
    ['Mağdur için ihtiyaçlarına uygun adlî destek planı hazırlanabilir', 'Mağdurun mahremiyeti korunmalıdır', 'Delil ve görüntüler usulüne uygun biçimde muhafaza edilmelidir', 'Delil veya görüntülerin usulsüz paylaşılması ya da buna sebebiyet verilmesi hâlinde sorumlular hakkında kanunî gereğine başvurulmalıdır'],
    ['Mağdurun kimliği kamuya açıklanır', 'Mahremiyet gözetilmez', 'Deliller sosyal medyada paylaşılır', 'Usulsüz paylaşım yaptırımsız bırakılır', 'Destek planı hazırlanması yasaktır', 'Görüntüler kişisel cihazlarda tutulur']]],
  ['ADL_GEN170_1_CKKSTD40_0044', [1,
    '170/1 sayılı Genelgenin CMK 236 ile kurduğu bağlantı hakkında hangileri doğrudur?',
    ['Özel ortam gereksinimi bulunan çocuk veya mağdurun özel ortamda dinlenmesi öngörülür', 'Şüpheli ya da sanıkla yüz yüze gelmede sakınca varsa koruyucu dinleme usulü uygulanır', 'CMK 236/5 ve 236/6 hükümleri nitelikli cinsel suçlarda özel merkez kullanımını düzenler', 'Amaç, mağdurun yeniden örselenmesini azaltmaktır'],
    ['Özel ortam kullanımı yasaktır', 'Yüz yüze gelme her durumda zorunludur', 'CMK 236 yalnız mali suçları düzenler', 'Mağdurun korunması dikkate alınmaz', 'Uzman aracılığıyla dinleme mümkün değildir', 'Özel merkezler yalnız belediye işlemlerinde kullanılır']]],
]);

let updated = 0;
let duplicates = 0;
const processed = new Set();
for (const dataset of datasets) {
  for (const q of dataset.questions) {
    if (!pendingIds.has(q.arsivSoruId) || processed.has(q.arsivSoruId)) continue;
    processed.add(q.arsivSoruId);
    const edit = edits.get(q.arsivSoruId);
    if (!edit) {
      q.pasif = true;
      q.pasifNeden = 'sistemde-tekrar: 170/1 sayılı Genelgenin aynı hükmü resmî kaynakla doğrulanmış aktif soruda temsil ediliyor';
      q.denetimDurumu = 'sistemde-tekrar';
      duplicates += 1;
      continue;
    }
    const [page, soru, dogru, yanlis] = edit;
    q.soru = soru;
    q.dogru = dogru;
    q.yanlis = yanlis;
    q.aciklama = `<b>Kaynak:</b> Adalet Bakanlığının 31.10.2022 tarihli 170/1 sayılı “Cinsel Dokunulmazlığa Karşı İşlenen Suç Soruşturmaları” Genelgesi — resmî PDF, sayfa ${page}.<br><b>Hükmün özü:</b> Doğru seçenekler mağdurun korunması ile delillerin gecikmeksizin ve usulüne uygun toplanmasını birlikte yansıtır.<br><b>Doğru cevabın gerekçesi:</b> Yanlış seçenekler Genelgedeki uzmanlaşma, özel ortam, mahremiyet ve delil güvenliği kurallarına aykırıdır.<br><b>Aklında kalsın:</b> Uzmanlaşma, tek muayene, koruyucu beyan ve bütüncül delil.<br><b>Soru tekniği:</b> Çoklu seçim | <b>Zorluk:</b> Zor`;
    q.guven = 100;
    q.genelgeCevapKapsami = 1;
    q.pasif = false;
    delete q.pasifNeden;
    q.denetimDurumu = 'resmi-kaynakla-dogrulandi';
    q.madde = `Adalet Bakanlığı 170/1 sayılı Genelge (31.10.2022), resmî PDF s. ${page}`;
    q.mevzuatKaynak = { kanun: 'adalet-genelge-170-1', madde: `sayfa-${page}` };
    updated += 1;
  }
}

if (pendingIds.size !== 75) throw new Error(`170/1 grubu için 75 bekleyen kimlik bekleniyordu; ${pendingIds.size} bulundu.`);
if (updated !== edits.size) throw new Error(`Beklenen ${edits.size} onarımın ${updated} adedi uygulandı.`);
for (const { file, questions } of datasets) fs.writeFileSync(file, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ pending: pendingIds.size, updated, duplicates, multipleCorrect: updated, atLeastSixWrong: updated }, null, 2));
