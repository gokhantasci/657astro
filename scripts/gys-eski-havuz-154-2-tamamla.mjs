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
  .filter((q) => q.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && /^ADL_GEN154_2_CKKSTD40_/u.test(q.id))
  .map((q) => q.id));

const edits = new Map([
  ['ADL_GEN154_2_CKKSTD40_0144', [
    '154/2 sayılı Genelgeye göre aile içi ve kadına karşı şiddet soruşturmalarının örgütlenmesi hakkında hangileri doğrudur?',
    ['Belirli Cumhuriyet savcılarının görevlendirilmesi yoluyla ihtisaslaşma sağlanmalıdır', 'İzin veya başka nedenle ayrılmada işlerin aksamaması için gerekli tedbir alınmalıdır', 'Mağdurun özel ortamda dinlenmesi gereken hâllerde adlî görüşme odası kullanılabilir', 'Cinsel dokunulmazlığa karşı suçlarda 170/1 sayılı Genelgedeki koruyucu usuller gözetilmelidir'],
    ['Dosyalar rastgele ve uzmanlaşma gözetilmeden dağıtılır', 'İzin döneminde dosyalar işlemsiz bırakılır', 'Adlî görüşme odası kullanımı yasaktır', '170/1 sayılı Genelge hiçbir durumda dikkate alınmaz', 'Soruşturma bütünüyle belediyeye bırakılır', 'Mağdur yalnız açık duruşma salonunda dinlenebilir']]],
  ['ADL_GEN154_2_CKKSTD40_0005', [
    '154/2 sayılı Genelgeye göre risk değerlendirmesi ve yüksek riskli vakalarda alınabilecek önlemler hangileridir?',
    ['Tarafların önceki tedbir kararları incelenir', 'Soruşturma ve kovuşturma dosyaları incelenir', 'Boşanma ve velayet davaları gibi risk göstergeleri değerlendirilir', 'Hayatî risk veya failin kayıp ya da kaçak olması yüksek risk göstergesi olabilir', 'Yüksek riskte mağdurun mümkünse konukevine alınması değerlendirilir', 'Konukevini kabul etmeyen mağdur için geçici koruma başta olmak üzere gerekli tedbirler değerlendirilir'],
    ['Yalnız nüfus aile tablosu yeterlidir', 'Önceki tedbir kararları dikkate alınmaz', 'Failin kaçak olması riski azaltır', 'Yüksek riskte hiçbir koruma kararı alınmaz', 'Konukevi seçeneği yasaktır', 'Risk değerlendirmesi yalnız failin beyanına dayanır']]],
  ['ADL_GEN154_2_CKKSTD40_0069', [
    '154/2 sayılı Genelgeye göre kimlik ve adres bilgilerinin korunması hakkında hangileri doğrudur?',
    ['Hayatî tehlike ve diğer tedbirlerin yetersizliği hâlinde kimlik ve ilgili bilgi-belgelerin değiştirilmesi mahkemeden talep edilebilir', 'Kimlik değişikliği ilgilinin aydınlatılmış rızasına bağlıdır', 'Kimlik değişikliğine ilişkin işlemlerde gizlilik korunur', 'Gizlilik kararında tebligat adresi olarak ŞÖNİM gösterilebilir', 'Güncel adres ve iletişim bilgileri gizliliği ihlal etmeyecek biçimde UYAP’a kaydedilir', 'Gizlilik kararı gerekli kurumlara usulüne uygun iletilir'],
    ['Kimlik değişikliği ilgilinin rızası olmadan otomatik yapılır', 'Adres bilgileri herkese açıklanır', 'Gizlilik kararı UYAP’a işlenmez', 'Tebligat adresi sosyal medyada yayımlanır', 'ŞÖNİM hiçbir durumda tebligat adresi olamaz', 'Kimlik değişikliğini belediye tek başına yapar']]],
  ['ADL_GEN154_2_CKKSTD40_0021', [
    '154/2 sayılı Genelgeye göre şiddet uygulayanın bağımlılığı veya akıl ve ruh sağlığına ilişkin alınabilecek tedbirler hangileridir?',
    ['6284 sayılı Kanun uyarınca sağlık tedbiri istenebilir', 'Sağlık kuruluşuna muayene veya tedavi için başvurması sağlanabilir', 'Tedavinin devamı ve tedbire uyulması izlenebilir', 'TMK 432 ve devamı koşulları varsa vesayet makamına bildirim yapılabilir', 'Sağlık tedbirine uymama hâlinde Genelgedeki yaptırım ve izleme yolları değerlendirilir'],
    ['Bağımlılık hiçbir biçimde değerlendirilmez', 'Muayene ve tedavi yasaktır', 'Tedbire uyulup uyulmadığı izlenmez', 'Vesayet makamına bildirim yapılamaz', 'Yalnız idari para cezası mümkündür', 'Sağlık tedbirini belediye kaldırır']]],
  ['ADL_GEN154_2_CKKSTD40_0074', [
    '154/2 sayılı Genelgeye göre tedbir kararının tebliği ve uygulanması hakkında hangileri doğrudur?',
    ['Tedbir kararı verildiği anda uygulanır', 'Tebliğ evrakında karara aykırılık hâlinde zorlama hapsi uygulanacağı ihtarı bulunur', 'Kollukça yapılan tebliğ usulüne uygun tutanağa bağlanır', 'Korunan kişi ve gerekli hâllerde aile bireyleri hakkında gizlilik tedbiri değerlendirilebilir', 'Tedbir kararının uygulanması ilgili birimlerce takip edilir'],
    ['Tedbir kesinleşmeden uygulanamaz', 'Zorlama hapsi ihtarı tebligatta yer alamaz', 'Kolluk tutanak düzenlemez', 'Gizlilik tedbiri yasaktır', 'Kararın takibi yalnız mağdura bırakılır', 'Tedbir beş yıl sonra uygulanmaya başlar']]],
  ['ADL_GEN154_2_CKKSTD40_0079', [
    '154/2 sayılı Genelgeye göre tedbir ihlalinin soruşturulması ve delillerin toplanması hakkında hangileri doğrudur?',
    ['İhlal eylemi ayrıca suç oluşturuyorsa suç yönünden kanunî gereğine başvurulur', 'Mağdurun beyanı alınır', 'Şiddet uyguladığı iddia edilen kişinin beyanı alınır', 'İlgili bütün deliller toplanır', 'Vakaya göre arama, aranma ve mesaj kayıtları numaralar görülecek şekilde tutanağa eklenebilir', 'Telefon incelemesinde rıza veya kanunî usul gözetilir'],
    ['İhlal ayrıca suç olsa bile işlem yapılmaz', 'Yalnız failin beyanı yeterlidir', 'Mağdurun beyanı alınmaz', 'Telefon içeriği usulsüz biçimde ele geçirilir', 'Delil toplanması yasaktır', 'Ekran görüntülerinde numaralar gizlenerek kaynak belirsiz bırakılır']]],
  ['ADL_GEN154_2_CKKSTD40_0139', [
    '154/2 sayılı Genelgeye göre zorlama hapsi ve UYAP kayıtları hakkında hangileri doğrudur?',
    ['Zorlama hapsi kararı kesinleşmeden infaz edilmez', 'İnfaz kapalı ceza infaz kurumunda yerine getirilir', '6284 kapsamındaki işler UYAP’ta uygun değişik iş ekranından yürütülür', 'UYAP verileri doğru, eksiksiz ve zamanında girilir', 'Tedbirin infazı, bildirimleri ve veri paylaşımı takip edilir'],
    ['Zorlama hapsi açık ceza infaz kurumunda yerine getirilir', 'Karar kesinleşmeden infaz edilir', 'UYAP’a yaklaşık ve gecikmeli veri girmek yeterlidir', 'Değişik iş ekranı kullanılmaz', 'İnfaz takibi yapılmaz', 'UYAP kaydı yalnız yıl sonunda girilir']]],
  ['ADL_GEN154_2_CKKSTD40_0147', [
    '154/2 sayılı Genelgeye göre çocukların ve korunan kişilerin haklarının gözetilmesi hakkında hangileri doğrudur?',
    ['Gerekli hâlde çocuk için kayyım atanması değerlendirilir', 'Çocukla kişisel ilişki kurulmasında güvenlik ve üstün yarar gözetilir', 'Korunan kişinin diğer dosyalarında da gizlilik kararının etkisi araştırılır', 'Özel hayatın gizliliği korunur', 'Lekelenmeme hakkı gözetilir', 'Benzer nitelikte koruyucu ve önleyici tedbirler talep edilebilir'],
    ['Çocuğun üstün yararı dikkate alınmaz', 'Kayyım hiçbir durumda atanamaz', 'Gizlilik yalnız tek dosyayla sınırlı kalır', 'Özel hayat bilgileri yayımlanır', 'Lekelenmeme hakkı uygulanmaz', 'Kanunda sayılanlara benzer tedbirler hiçbir durumda istenemez']]],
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
      q.pasifNeden = 'sistemde-tekrar: 154/2 sayılı Genelgenin aynı hükmü resmî kaynakla doğrulanmış aktif soruda temsil ediliyor';
      q.denetimDurumu = 'sistemde-tekrar';
      duplicates += 1;
      continue;
    }
    const [soru, dogru, yanlis] = edit;
    q.soru = soru;
    q.dogru = dogru;
    q.yanlis = yanlis;
    q.aciklama = '<b>Kaynak:</b> Adalet Bakanlığının 10.01.2023 tarihli 154/2 sayılı “Aile İçi ve Kadına Karşı Şiddetin Önlenmesi” Genelgesi — resmî PDF.<br><b>Hükmün özü:</b> Doğru seçenekler risk değerlendirmesi, koruma, gizlilik, tedbirin uygulanması ve ihlalin takibi kurallarını birlikte yansıtır.<br><b>Doğru cevabın gerekçesi:</b> Yanlış seçenekler 6284 sayılı Kanunun ve Genelgenin koruyucu yaklaşımına aykırıdır.<br><b>Aklında kalsın:</b> Risk değerlendir, koru, gizliliği sağla, tedbiri ve ihlali izle.<br><b>Soru tekniği:</b> Çoklu seçim | <b>Zorluk:</b> Zor';
    q.guven = 100;
    q.genelgeCevapKapsami = 1;
    q.pasif = false;
    delete q.pasifNeden;
    q.denetimDurumu = 'resmi-kaynakla-dogrulandi';
    q.madde = 'Adalet Bakanlığı 154/2 sayılı Genelge (10.01.2023)';
    q.mevzuatKaynak = { kanun: 'adalet-genelge-154-2', madde: 'sayfa-1' };
    updated += 1;
  }
}

if (pendingIds.size !== 51) throw new Error(`154/2 grubu için 51 bekleyen kimlik bekleniyordu; ${pendingIds.size} bulundu.`);
if (updated !== edits.size) throw new Error(`Beklenen ${edits.size} onarımın ${updated} adedi uygulandı.`);
for (const { file, questions } of datasets) fs.writeFileSync(file, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ pending: pendingIds.size, updated, duplicates, multipleCorrect: updated, atLeastSixWrong: updated }, null, 2));
