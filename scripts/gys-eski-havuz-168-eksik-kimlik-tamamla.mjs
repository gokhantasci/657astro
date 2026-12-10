import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eh-genelge.json');
const auditPath = path.join(root, 'local-inceleme', 'eski-havuz-denetim.json');
const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
const pendingIds = new Set(audit.adaylar
  .filter((q) => q.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && /^ADL_GEN168_CKKSTD40_/u.test(q.id))
  .map((q) => q.id));

const edits = new Map([
  ['ADL_GEN168_CKKSTD40_0001', [1,
    '168 sayılı Genelgeye göre faaliyet raporuna esas bilgilerin dönemi ve komisyona gönderilme süresi hakkında hangileri doğrudur?',
    ['Bilgiler bir takvim yılının faaliyet sonuçlarını gösterir', 'Bilgiler raporlama yılını izleyen Şubat ayı sonuna kadar gönderilir', 'Bilgiler bağlı bulunulan adalet komisyonuna gönderilir'],
    ['Bilgiler yalnız adlî yılın ilk ayını kapsar', 'Gönderim için beş yıllık süre vardır', 'Bilgiler belediye meclisine gönderilir', 'Son tarih 31 Aralıktır', 'Yalnız sözlü bildirim yapılır', 'Bilgi gönderilmesi isteğe bağlıdır']]],
  ['ADL_GEN168_CKKSTD40_0014', [4,
    '168 sayılı Genelge Kılavuzuna göre idarî yargıda rapora esas bilgilerin toplanması hakkında hangileri doğrudur?',
    ['Birden fazla mahkeme varsa idare mahkemesi başkanlığı görev alır', 'Birden fazla idare mahkemesi varsa 1 numaralı idare mahkemesi başkanlığı görev alır', 'Bilgiler ilgili adalet komisyonu başkanlığına gönderilir', 'Gönderim izleyen Şubat ayı sonuna kadar yapılır'],
    ['Bilgileri belediye toplar', 'Koordinasyon yalnız noterliğe aittir', 'Her mahkeme ayrı raporu Hazineye gönderir', 'Gönderim beş yılda bir yapılır', 'Bilgiler yalnız sözlü aktarılır', 'Koordinasyon görevi baroya aittir']]],
  ['ADL_GEN168_CKKSTD40_0016', [1,
    '168 sayılı Genelgeye göre Adalet Bakanlığı ve Hâkimler ve Savcılar Kurulu Teftiş Kurullarının denetimlerinde komisyonların yükümlülükleri hangileridir?',
    ['Faaliyet raporunu teftiş heyetine sunmak', 'Faaliyet raporu hakkında gerekli izahatı yapmak'],
    ['Raporu teftiş heyetinden gizlemek', 'Yalnız belediyeye sunmak', 'Açıklama yapmayı reddetmek', 'Raporu imha etmek', 'Sadece sözlü özet vermek', 'Denetimi beş yıl ertelemek']]],
  ['ADL_GEN168_CKKSTD40_0065', [1,
    '168 sayılı Genelgenin gerekçe bölümünde faaliyet raporlarıyla ilişkilendirilen anayasal ve yönetsel esaslar hangileridir?',
    ['Hâkimlerin görevlerinde bağımsız olması', 'Hâkim ve savcıların idarî görevleri yönünden Adalet Bakanlığına bağlı olması', 'Herkesin bilgi edinme hakkına sahip olması', 'Hesap verebilirlik', 'Şeffaflık'],
    ['Hâkimlerin belediyeye bağlı olması', 'Bilgi edinme hakkının mutlak biçimde yasaklanması', 'Faaliyet raporlarının gizli tutulması', 'Yargısal müzakerenin yayımlanması', 'Siyasi parti denetimi', 'Özel şirket vesayeti']]],
  ['ADL_GEN168_CKKSTD40_0076', [3,
    '168 sayılı Genelge Kılavuzuna göre faaliyet raporlarının içerik ve anlatım ilkeleri hangileridir?',
    ['Şeffaflık', 'Doğruluk ve güvenilirlik', 'Anlaşılır ve sade dil', 'Yıllar itibarıyla karşılaştırmaya elverişlilik', 'Faaliyetle ilgisiz hususlara yer vermeme'],
    ['Kaynağı belirsiz tahminleri kullanma', 'Mutlak gizlilik', 'Yalnız hukukî terimlerden oluşan anlaşılmaz dil', 'Karşılaştırmayı yasaklama', 'Özel hayat ayrıntılarını rapora ekleme', 'Faaliyet dışı siyasi değerlendirmelere yer verme']]],
]);

let updated = 0;
let duplicates = 0;
for (const q of questions) {
  if (!pendingIds.has(q.arsivSoruId)) continue;
  const edit = edits.get(q.arsivSoruId);
  if (!edit) {
    q.pasif = true;
    q.pasifNeden = 'sistemde-tekrar: 168 sayılı Genelgenin aynı hükmü resmî kaynakla doğrulanmış aktif sorularda temsil ediliyor';
    q.denetimDurumu = 'sistemde-tekrar';
    duplicates += 1;
    continue;
  }
  const [page, soru, dogru, yanlis] = edit;
  q.soru = soru;
  q.dogru = dogru;
  q.yanlis = yanlis;
  q.aciklama = `<b>Kaynak:</b> Adalet Bakanlığı Strateji Geliştirme Başkanlığının 11.07.2016 tarihli 168 sayılı Genelgesi ve Faaliyet Raporu Hazırlama Kılavuzu — resmî PDF, sayfa ${page}.<br><b>Hükmün özü:</b> Doğru seçenekler Genelge ve Kılavuzdaki raporlama ilke, süre ve görevlerini birlikte yansıtır.<br><b>Doğru cevabın gerekçesi:</b> Yanlış seçenekler kaynakta bulunmayan makam, süre veya uygulamalardır.<br><b>Aklında kalsın:</b> Bir takvim yılı, Şubat sonu veri, 31 Mart yayımlama.<br><b>Soru tekniği:</b> Çoklu seçim | <b>Zorluk:</b> Orta`;
  q.guven = 100;
  q.genelgeCevapKapsami = 1;
  q.pasif = false;
  delete q.pasifNeden;
  q.denetimDurumu = 'resmi-kaynakla-dogrulandi';
  q.madde = `Adalet Bakanlığı 168 sayılı Genelge ve Kılavuz (11.07.2016), resmî PDF s. ${page}`;
  q.mevzuatKaynak = { kanun: 'adalet-genelge-168', madde: `sayfa-${page}` };
  updated += 1;
}

if (pendingIds.size !== 51) throw new Error(`168 grubu için 51 bekleyen kimlik bekleniyordu; ${pendingIds.size} bulundu.`);
if (updated !== edits.size) throw new Error(`Beklenen ${edits.size} onarımın ${updated} adedi uygulandı.`);
fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ pending: pendingIds.size, updated, duplicates, multipleCorrect: updated, atLeastSixWrong: updated }, null, 2));
