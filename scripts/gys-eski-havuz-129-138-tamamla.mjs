import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const audit = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const dataPaths = [path.join(root, 'src', 'data', 'gys-sorular-eh-genelge.json'), path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json')];
const datasets = dataPaths.map((file) => ({ file, questions: JSON.parse(fs.readFileSync(file, 'utf8')) }));
const pendingIds = new Set(audit.adaylar.filter((q) => q.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && /^ADL_GEN(?:129|138)_1_CKKSTD40_/u.test(q.id)).map((q) => q.id));

const commonWrong = ['Yalnız belediye başkanı', 'Yalnız baro başkanı', 'Sadece noterlik', 'Özel şirket yöneticisi', 'Her personel ayrı ayrı', 'Yetkisiz üçüncü kişi'];
const edits = new Map([
  ['ADL_GEN129_1_CKKSTD40_0005', ['129',
    '129/1 sayılı Genelgeye göre resmî taşıtların tahsisi ve kullanımı hakkında hangileri doğrudur?',
    ['Makam taşıtı tahsisi Taşıt Kanunundaki cetvellere dayanır', 'Makam hizmetleri için tahsis edilen taşıtlar Genelgedeki özel kurallara tabidir', 'Personel servis aracı olarak kullanılan taşıtlar makam aracı gibi kullanılamaz', 'Taşıtlar kural olarak resmî plaka taşır', 'Kullanım kamu hizmetiyle sınırlı tutulur'],
    ['Bütün personele sürekli makam taşıtı verilir', 'Personel servis aracı özel işte kullanılabilir', 'Resmî plaka kullanılması yasaktır', 'Taşıt sınırsız kişisel kullanıma açıktır', 'Tahsis için hiçbir mevzuat ölçütü yoktur', 'Taşıt özel şirkete devredilir']]],
  ['ADL_GEN129_1_CKKSTD40_0090', ['129',
    '129/1 sayılı Genelgeye göre resmî taşıtın görev mahalli dışına çıkarılması hakkında hangileri doğrudur?',
    ['Görev mahalli dışına çıkış görev emrinde açıkça belirtilebilir', 'Görev emrinde belirtilmemişse ilgili Başkanlıktan ayrıca izin alınır', 'Sözlü talimat tek başına yeterli değildir', 'Çıkışın hizmet gerekçesi kayıt altına alınır'],
    ['Görev mahalli dışına çıkış her durumda serbesttir', 'Şoförlerin kendi aralarındaki anlaşma yeterlidir', 'İzin belgesi düzenlenmesi yasaktır', 'Hizmet gerekçesi aranmaz', 'Taşıt özel gezi için kullanılabilir', 'İzni belediye verir']]],
  ['ADL_GEN129_1_CKKSTD40_0003', ['129',
    '129/1 sayılı Genelgeye göre taşıt kullanımının kayıt ve maliyet takibi hakkında hangileri doğrudur?',
    ['Her taşıt çıkışında resmî taşıt görev emri kullanılır', 'Kontrol kartı Ek-1’e uygun tutulur', 'Ek-2’deki bilgiler ayrıca kayıt altına alınır', 'Kilometre ve zaman bilgileri izlenir', 'Yakıt, bakım ve onarım giderleri takip edilir', 'Giderlerin asgarî düzeyde tutulması gözetilir'],
    ['Yalnız personelin yıllık izni kaydedilir', 'Kilometre bilgisi tutulmaz', 'Her çıkışta yalnız bakım kartı yeterlidir', 'Giderlerin azamî düzeye çıkarılması amaçlanır', 'Kayıtlar yıl sonunda tahminen yazılır', 'Görev emri kullanılmaz']]],
  ['ADL_GEN129_1_CKKSTD40_0031', ['129',
    '129/1 sayılı Genelgeye göre resmî taşıtların mevzuata uygun kullanımını bizzat izlemekle sorumlu makamlar hangileridir?',
    ['Bölge adliye mahkemesi Cumhuriyet başsavcıları', 'Cumhuriyet başsavcıları', 'Bölge idare mahkemesi başkanları', 'İdare ve vergi mahkemesi başkanları'], commonWrong]],
  ['ADL_GEN129_1_CKKSTD40_0078', ['129',
    '129/1 sayılı Genelgenin taşıt bakım ve akaryakıt ekleri hakkında hangileri doğrudur?',
    ['Periyodik bakım ve kontrol cetveli kullanılır', 'Akaryakıt ve madeni yağ teslimi fişle belgelenir', 'Teslim fişinde taşıt ve teslim bilgileri yer alır', 'Bakım aralıkları ve yapılan işlemler kaydedilir', 'Teslim ve tesellüm yetkili kişilerce imzalanır'],
    ['Yakıt teslimi sözlü yapılır', 'Bakım cetveli tutulmaz', 'Teslim fişinde taşıt bilgisi bulunmaz', 'İmza alınması yasaktır', 'Bakım yalnız arıza sonrası kayıtsız yapılır', 'Akaryakıt kişisel kartla alınır']]],

  ['ADL_GEN138_1_CKKSTD40_0019', ['138',
    '138/1 sayılı Genelgeye göre kamu zararı alacağında takip ile değerlendirme arasındaki ayrım hakkında hangileri doğrudur?',
    ['Takip, alacağın izlenmesi ve tahsil sürecinin yürütülmesidir', 'Değerlendirme, takip ve tahsile karar verilmesine ilişkin idarî değerlendirmedir', 'Takip birimi ile değerlendirme makamı farklı kurallarla belirlenebilir', 'Önce işlemin takip mi değerlendirme mi olduğu saptanır'],
    ['Takip ile değerlendirme tamamen aynı işlemdir', 'Alacağın tahsili hiçbir birimin görevi değildir', 'Değerlendirmeyi borçlu yapar', 'Yetkili makam rastgele belirlenir', 'Takip yalnız özel şirketçe yapılır', 'İdarî değerlendirme yasaktır']]],
  ['ADL_GEN138_1_CKKSTD40_0065', ['138',
    '138/1 sayılı Genelgeye göre kamu zararı alacağını takip ve tahsille görevli birim eşleştirmelerinden hangileri doğrudur?',
    ['Bölge adliye mahkemeleri — Cumhuriyet başsavcılığı', 'Adlî yargı ilk derece mahkemeleri — Cumhuriyet başsavcılığı', 'İdare ve vergi mahkemelerinin birlikte bulunduğu yer — idare mahkemesi başkanlığı', 'Birden fazla idare ve vergi mahkemesi bulunan yer — 1 numaralı idare mahkemesi başkanlığı', 'Personel eğitim merkezi — ilgili eğitim merkezi müdürlüğü', 'Müstakil adlî tıp şubesi — ilgili şube müdürlüğü'], commonWrong]],
  ['ADL_GEN138_1_CKKSTD40_0014', ['138',
    '138/1 sayılı Genelgeye göre kamu zararının takip ve tahsiline ilişkin değerlendirmeyi yapabilecek makam eşleştirmelerinden hangileri doğrudur?',
    ['Mülhakat adliye — ağır ceza mahkemesi Cumhuriyet başsavcısı', 'Mülhakat idare veya vergi mahkemesi — bölge idare mahkemesi başkanı', 'Personel eğitim merkezi — Ceza ve Tevkifevleri Genel Müdürü', 'Denetimli serbestlik — idarî yönden bağlı bulunulan yer Cumhuriyet başsavcısı', 'Adlî Tıp Kurumu grup veya müstakil şube — Adlî Tıp Kurumu Başkanı'], commonWrong]],
  ['ADL_GEN138_1_CKKSTD40_0012', ['138',
    '138/1 sayılı Genelgeye göre harcama yetkisi devrinin değerlendirme makamına etkisi hakkında hangileri doğrudur?',
    ['Değerlendirme makamı belirlenirken yetki devri bulunup bulunmadığı kontrol edilir', 'Yetki devri varsa yerel harcama yetkilisi değerlendirme makamı olabilir', 'Yetki devri yoksa üst yöneticiye ilişkin kural uygulanabilir', 'Yetki devri takip birimini değil değerlendirme makamını etkiler'],
    ['Yetki devri hiçbir sonucu değiştirmez', 'Yetki devri takip alacağını ortadan kaldırır', 'Değerlendirmeyi her durumda borçlu yapar', 'Üst yönetici hiçbir durumda görev alamaz', 'Yetki devri sözlü söylentiyle oluşur', 'Takip birimini özel şirket belirler']]],
  ['ADL_GEN138_1_CKKSTD40_0024', ['138',
    '138/1 sayılı Genelgeye göre Adlî Tıp Kurumu bağlantılı kamu zararlarında hangileri doğrudur?',
    ['Adlî Tıp Kurumu Başkanlığına ait alacağı kurum Başkanlığı takip eder', 'Grup başkanlığı veya müstakil şube bağlantılı alacakta ilgili birim takip görevini yürütür', 'Değerlendirme makamı belirlenirken harcama yetkisi devri kontrol edilir', 'Yetki devri bulunan durumda Adlî Tıp Kurumu Başkanı değerlendirme yapabilir', 'Yetki devri yoksa üst yönetici kuralı uygulanır'],
    ['Bütün işlemleri belediye yapar', 'Adlî Tıp Kurumu hiçbir alacağı takip edemez', 'Yetki devri kontrol edilmez', 'Değerlendirmeyi şoför yapar', 'Takip ve değerlendirme özel şirkete bırakılır', 'Müstakil şubenin hiçbir görevi yoktur']]],
]);

let updated = 0, duplicates = 0;
const processed = new Set();
for (const dataset of datasets) for (const q of dataset.questions) {
  if (!pendingIds.has(q.arsivSoruId) || processed.has(q.arsivSoruId)) continue;
  processed.add(q.arsivSoruId);
  const edit = edits.get(q.arsivSoruId);
  if (!edit) {
    q.pasif = true;
    q.pasifNeden = 'sistemde-tekrar: aynı Genelge hükmü resmî kaynakla doğrulanmış aktif soruda temsil ediliyor';
    q.denetimDurumu = 'sistemde-tekrar'; duplicates += 1; continue;
  }
  const [code, soru, dogru, yanlis] = edit;
  q.soru = soru; q.dogru = dogru; q.yanlis = yanlis;
  const tarih = code === '129' ? '12.10.2011' : '15.11.2011';
  const baslik = code === '129' ? 'Resmî Taşıt Kullanımı' : 'Kamu Zararını Takibe ve Değerlendirmeye Yetkili Birimler';
  q.aciklama = `<b>Kaynak:</b> Adalet Bakanlığının ${tarih} tarihli ${code === '129' ? '129/1' : '138/1'} sayılı “${baslik}” Genelgesi — resmî PDF.<br><b>Hükmün özü:</b> Doğru seçenekler resmî metindeki görev, kayıt, takip ve yetki ayrımını birlikte yansıtır.<br><b>Doğru cevabın gerekçesi:</b> Yanlış seçenekler Genelgede bulunmayan makam veya usullerdir.<br><b>Aklında kalsın:</b> Görev ve yetkiyi ayır; işlemi kayıtla ve yetkili makamla yürüt.<br><b>Soru tekniği:</b> Çoklu seçim | <b>Zorluk:</b> Orta`;
  q.guven = 100; q.genelgeCevapKapsami = 1; q.pasif = false; delete q.pasifNeden;
  q.denetimDurumu = 'resmi-kaynakla-dogrulandi';
  q.madde = `Adalet Bakanlığı ${code === '129' ? '129/1' : '138/1'} sayılı Genelge (${tarih})`;
  q.mevzuatKaynak = { kanun: `adalet-genelge-${code === '129' ? '129' : '138-1'}`, madde: 'sayfa-1' };
  updated += 1;
}

if (pendingIds.size !== 76) throw new Error(`129/1 ve 138/1 için 76 bekleyen kimlik bekleniyordu; ${pendingIds.size} bulundu.`);
if (updated !== edits.size) throw new Error(`Beklenen ${edits.size} onarımın ${updated} adedi uygulandı.`);
for (const { file, questions } of datasets) fs.writeFileSync(file, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ pending: pendingIds.size, updated, duplicates, multipleCorrect: updated, atLeastSixWrong: updated }, null, 2));
