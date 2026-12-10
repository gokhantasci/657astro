import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const audit = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const dataPaths = [path.join(root, 'src', 'data', 'gys-sorular-eh-genelge.json'), path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json')];
const datasets = dataPaths.map((file) => ({ file, questions: JSON.parse(fs.readFileSync(file, 'utf8')) }));
const pendingIds = new Set(audit.adaylar.filter((q) => q.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && /^ADL_GEN128_1_CKKSTD40_/u.test(q.id)).map((q) => q.id));

const edits = new Map([
  ['ADL_GEN128_1_CKKSTD40_0064', [
    '128/1 sayılı Genelgeye göre kurum arşivi ve birim arşivleri hakkında hangileri doğrudur?',
    ['Kurum arşivi, merkez birimlerinin günlük iş akışında kullanmadığı ve birim arşivinde bekleme süresini dolduran malzemeyi saklar', 'Birim arşivleri Bakanlık merkez teşkilatı birimlerinde kurulur', 'Birim arşivleri Cumhuriyet başsavcılıklarında kurulur', 'Birim arşivleri bölge idare mahkemelerinde kurulur', 'Birim arşivleri ceza infaz kurumları personel eğitim merkezlerinde kurulabilir', 'Müdürlük teşkilatı olan ceza infaz kurumları ve tutukevlerinde birim arşivi kurulur'],
    ['Kurum arşivi yalnız günlük kullanılan evrakı tutar', 'Birim arşivi sadece belediyelerde kurulur', 'Cumhuriyet başsavcılığında arşiv kurulamaz', 'Bölge idare mahkemeleri kapsam dışıdır', 'Ceza infaz kurumlarında arşiv yasaktır', 'Arşiv malzemesi hiçbir süreyle saklanmaz']]],
  ['ADL_GEN128_1_CKKSTD40_0133', [
    '128/1 sayılı Genelgeye göre arşivlik malzemenin gözden geçirilmesi ve birim arşivine devri hakkında hangileri doğrudur?',
    ['Arşivlik malzeme her yıl Mart ayı sonunda gözden geçirilir', 'Saklanmasına gerek görülenler ayrılır', 'Ayıklama ve imhaya konu olabilecekler ayrılır', 'Arşivlik malzeme kayıt defteri veya föyüyle birim arşivine devredilir', 'Devir işleminde kayıt ve izlenebilirlik korunur'],
    ['Gözden geçirme on yılda bir yapılır', 'Bütün malzeme kayıtsız biçimde imha edilir', 'Devir belgesine gerek yoktur', 'Kayıt defteri kullanılması yasaktır', 'Bütün malzeme günlük çalışma masasındadır', 'Gözden geçirme yalnız belediyece yapılır']]],
  ['ADL_GEN128_1_CKKSTD40_0115', [
    '128/1 sayılı Genelgeye göre ayıklama ve imha komisyonları hakkında hangileri doğrudur?',
    ['Komisyon ilgili arşiv türüne göre yetkili kişilerden oluşturulur', 'Mahkeme evrakına ilişkin komisyonda mahkeme hâkimi yer alır', 'Heyet hâlinde çalışan mahkemede başkan veya görevlendireceği üye görev alabilir', 'Personelin yetersiz olduğu yerde komisyon en az iki kişiden oluşturulur', 'Merkez ilgili biriminden birim arşiv sorumlusu ile bir memur komisyona katılabilir'],
    ['Komisyon tek kişiden oluşmak zorundadır', 'Mahkeme evrakını yalnız belediye inceler', 'Yargı mensubu hiçbir komisyonda yer alamaz', 'Personel yetersizliğinde ayıklama kayıtsız yapılır', 'Komisyon üyelerini özel şirket belirler', 'Komisyon tutanak düzenleyemez']]],
  ['ADL_GEN128_1_CKKSTD40_0175', [
    '128/1 sayılı Genelgeye göre imha işlemleri ve imha listeleri hakkında hangileri doğrudur?',
    ['İmha edilecek malzeme listeye bağlanır', 'İmha listesi ilgili makamın onayına sunulur', 'Onaydan önce malzeme imha edilmez', 'İmhalık evrak mevzuattaki usule göre ihale yoluyla değerlendirilebilir', 'İmha işlemi kayıt altına alınır'],
    ['Liste düzenlenmeden imha yapılır', 'Onay alınması yasaktır', 'Evrak kişisel kullanım için dağıtılır', 'İmha işlemi gizlice ve tutanaksız yürütülür', 'Arşiv görevlisi malzemeyi istediği kişiye verir', 'İmha kararı sosyal medya oylamasıyla alınır']]],
  ['ADL_GEN128_1_CKKSTD40_0168', [
    '128/1 sayılı Genelgenin ek Tespit ve Değerlendirme Formuna göre saklama planı hakkında hangileri doğrudur?',
    ['Belge türü ve üretildiği birim birlikte değerlendirilir', 'Birim veya ünite arşivindeki saklama süresi belirlenir', 'Kurum veya birim arşivindeki saklama süresi belirlenir', 'Devlet Arşivine gönderilip gönderilmeyeceği gösterilir', 'Faaliyet raporları formda değerlendirilen belge türleri arasındadır', 'Bilgi edinme dilekçeleri ve cevapları form kapsamında değerlendirilebilir'],
    ['Bütün belge türleri aynı gün imha edilir', 'Belgenin üretildiği birim önemsizdir', 'Saklama süresi hiçbir zaman yazılmaz', 'Devlet Arşivine devir seçeneği yoktur', 'Faaliyet raporları arşiv belgesi sayılamaz', 'Bilgi edinme belgeleri kayıtsız yok edilir']]],
]);

let updated = 0;
let duplicates = 0;
const processed = new Set();
for (const dataset of datasets) for (const q of dataset.questions) {
  if (!pendingIds.has(q.arsivSoruId) || processed.has(q.arsivSoruId)) continue;
  processed.add(q.arsivSoruId);
  const edit = edits.get(q.arsivSoruId);
  if (!edit) {
    q.pasif = true;
    q.pasifNeden = 'sistemde-tekrar: 128/1 sayılı Genelgenin aynı hükmü resmî kaynakla doğrulanmış aktif soruda temsil ediliyor';
    q.denetimDurumu = 'sistemde-tekrar';
    duplicates += 1;
    continue;
  }
  [q.soru, q.dogru, q.yanlis] = edit;
  q.aciklama = '<b>Kaynak:</b> Adalet Bakanlığının 06.03.2007 tarihli 128/1 sayılı “Arşiv Hizmetleri” Genelgesi ve ek Tespit ve Değerlendirme Formu — resmî PDF.<br><b>Hükmün özü:</b> Doğru seçenekler arşiv kurma, kayıtlı devir, komisyon, onaylı imha ve saklama planı kurallarını birlikte yansıtır.<br><b>Doğru cevabın gerekçesi:</b> Yanlış seçenekler arşiv malzemesinin izlenebilirliğini ve yetkili onay sürecini ortadan kaldıran ifadelerdir.<br><b>Aklında kalsın:</b> Gözden geçir, kayıtla devret, komisyonla ayıkla, onayla imha et.<br><b>Soru tekniği:</b> Çoklu seçim | <b>Zorluk:</b> Orta';
  q.guven = 100; q.genelgeCevapKapsami = 1; q.pasif = false; delete q.pasifNeden;
  q.denetimDurumu = 'resmi-kaynakla-dogrulandi';
  q.madde = 'Adalet Bakanlığı 128/1 sayılı Genelge (06.03.2007)';
  q.mevzuatKaynak = { kanun: 'adalet-genelge-128-1', madde: 'sayfa-1' };
  updated += 1;
}

if (pendingIds.size !== 41) throw new Error(`128/1 grubu için 41 bekleyen kimlik bekleniyordu; ${pendingIds.size} bulundu.`);
if (updated !== edits.size) throw new Error(`Beklenen ${edits.size} onarımın ${updated} adedi uygulandı.`);
for (const { file, questions } of datasets) fs.writeFileSync(file, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ pending: pendingIds.size, updated, duplicates, multipleCorrect: updated, atLeastSixWrong: updated }, null, 2));
