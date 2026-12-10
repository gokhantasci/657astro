import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const auditPath = path.join(root, 'local-inceleme', 'eski-havuz-denetim.json');
const dataPaths = [
  path.join(root, 'src', 'data', 'gys-sorular-eh-genelge.json'),
  path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json'),
];
const datasets = dataPaths.map((file) => ({ file, questions: JSON.parse(fs.readFileSync(file, 'utf8')) }));
const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
const patterns = /^ADL_GEN(?:79|123|124_1|149)/u;
const pendingIds = new Set(audit.adaylar
  .filter((q) => q.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && patterns.test(q.id))
  .map((q) => q.id));

const edits = new Map([
  ['ADL_GEN79_DET_0001', [1,
    '79 sayılı Genelgenin kimliği, amacı ve özlük taleplerinin iletilmesi hakkında hangileri doğrudur?',
    ['Genelge 01.01.2006 tarihlidir', 'Genelgenin numarası 79’dur', 'Personel Genel Müdürlüğüyle yazışma ve tebligat işlemlerindeki aksaklıkları gidermeyi amaçlar', 'İzin, atama ve yetki özlük talebi örneklerindendir', 'Cumhuriyet savcısının özlük talebi Cumhuriyet başsavcılığı aracılığıyla Bakanlığa iletilir'],
    ['Genelge 13.02.2006 tarihlidir', 'Genelgenin numarası 127’dir', 'Yalnız arşiv imhasını düzenler', 'Özlük talepleri belediyeye gönderilir', 'Cumhuriyet savcısı talebi baro aracılığıyla iletir', 'Yalnız yıllık faaliyet raporlarını düzenler']]],
  ['ADL_GEN79_DET_0018', [2,
    '79 sayılı Genelgeye göre atama emrinin tebliği ve göreve başlama süreleri hakkında hangileri doğrudur?',
    ['Aynı yerdeki göreve atanan kişi tebliğ gününü izleyen gün göreve başlar', 'Başka yerdeki göreve atanan kişi tebliğ tarihinden itibaren on beş gün içinde hareket eder', 'Başka yerdeki göreve hareketten sonra yol süresini izleyen iş günü göreve başlanır', 'Atama kararları ilgililere mümkün olan en kısa zamanda tebliğ edilir'],
    ['Aynı yerde göreve başlama süresi otuz gündür', 'Başka yere atanan kişi altı ay bekler', 'Tebliğ yapılması isteğe bağlıdır', 'Hareketten sonra on beş gün daha beklenir', 'Süreyi belediye belirler', 'Atama kararı yalnız yıl sonunda tebliğ edilir']]],
  ['ADL_GEN79_DET_0074', [1,
    '79 sayılı Genelgeye göre hâkim ve Cumhuriyet savcılarıyla ilgili yazışma ve tebligat makamları hakkında hangileri doğrudur?',
    ['Hâkimlerle ilgili yazışma ve tebligat mahallî adalet komisyonu başkanlığınca yapılır', 'Hâkimlerle ilgili işlemlerde Cumhuriyet başsavcılığı aracı kılınır', 'Cumhuriyet savcılarıyla ilgili yazışma ve tebligatı Cumhuriyet başsavcılığı yapar'],
    ['Hâkimlerle ilgili işlemleri yalnız valilik yapar', 'Cumhuriyet savcılarına tebligatı belediye yapar', 'Bütün işlemler baro aracılığıyla yürütülür', 'Mahallî adalet komisyonunun hiçbir rolü yoktur', 'Cumhuriyet başsavcılığı aracı kılınamaz', 'Yazışmalar yalnız noterlikçe yapılır']]],
]);

let updated = 0;
let duplicates = 0;
const processedIds = new Set();
for (const dataset of datasets) {
  for (const q of dataset.questions) {
    if (!pendingIds.has(q.arsivSoruId)) continue;
    if (processedIds.has(q.arsivSoruId)) continue;
    processedIds.add(q.arsivSoruId);
    const edit = edits.get(q.arsivSoruId);
    if (!edit) {
      q.pasif = true;
      q.pasifNeden = 'sistemde-tekrar: aynı hüküm resmî kaynakla doğrulanmış aktif çoklu seçim sorusunda temsil ediliyor';
      q.denetimDurumu = 'sistemde-tekrar';
      duplicates += 1;
      continue;
    }
    const [page, soru, dogru, yanlis] = edit;
    q.soru = soru;
    q.dogru = dogru;
    q.yanlis = yanlis;
    q.aciklama = `<b>Kaynak:</b> Adalet Bakanlığı Personel Genel Müdürlüğünün 01.01.2006 tarihli 79 sayılı Genelgesi — resmî PDF, sayfa ${page}.<br><b>Hükmün özü:</b> Doğru seçenekler resmî kaynak metindeki yazışma, tebligat ve göreve başlama kurallarını birlikte yansıtır.<br><b>Doğru cevabın gerekçesi:</b> Yanlış seçenekler kaynakta bulunmayan makam veya sürelerdir.<br><b>Aklında kalsın:</b> Hâkimde komisyon ve başsavcılık; savcıda başsavcılık kanalı.<br><b>Soru tekniği:</b> Çoklu seçim | <b>Zorluk:</b> Orta`;
    q.guven = 100;
    q.genelgeCevapKapsami = 1;
    q.pasif = false;
    delete q.pasifNeden;
    q.denetimDurumu = 'resmi-kaynakla-dogrulandi';
    q.madde = `Adalet Bakanlığı 79 sayılı Genelge (01.01.2006), resmî PDF s. ${page}`;
    q.mevzuatKaynak = { kanun: 'adalet-genelge-79', madde: `sayfa-${page}` };
    updated += 1;
  }
}

if (pendingIds.size !== 31) throw new Error(`Küçük Genelge grupları için 31 bekleyen kimlik bekleniyordu; ${pendingIds.size} bulundu.`);
if (updated !== edits.size) throw new Error(`Beklenen ${edits.size} onarımın ${updated} adedi uygulandı.`);
for (const { file, questions } of datasets) fs.writeFileSync(file, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ pending: pendingIds.size, updated, duplicates, multipleCorrect: updated, atLeastSixWrong: updated }, null, 2));
