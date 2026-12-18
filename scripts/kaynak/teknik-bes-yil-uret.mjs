// Teknik Hizmetler Sınıfı "kendi ihtisas dallarında 5 yıl ve daha fazla hizmet" temininde güçlük artışı (K-982).
// Dayanak: Devlet Memurlarına Ödenecek Zam ve Tazminatlara İlişkin Karar, I sayılı cetvel (B) Teknik Hizmetler,
// sıra 2–8 ve NOT 1 (HMB güncel metin, 2026/07). 5 yıla kadar 975/525/425, 5 yıl ve fazlası 1400/850/525 puan.
// Ailenin 5 yıl altındaki toplam yan ödeme puanı sırayı belirler; artış yalnız temininde güçlük zammıdır.
// Kullanım: node scripts/kaynak/teknik-bes-yil-uret.mjs  → src/data/teknik-hizmet-bes-yil.json
import fs from 'node:fs';

const KAYNAK = 'https://ms.hmb.gov.tr/uploads/sites/23/2026/07/Guncel-Zam-ve-Tazminat-Kararnamesi-134cb8963529832e.pdf';
// Sıra: iş güçlüğü + 5 yıla kadar temininde güçlük = toplam → 5 yıl ve fazlasında eklenen puan.
const SIRA = {1775: 425, 1750: 425, 1675: 425, 1625: 425, 1125: 325, 950: 100, 925: 100};
// Teknik Hizmetler Sınıfı kadro unvanları (657 m.36/II, ek gösterge cetveli II ve kararname (B) bölümü).
const UNVANLAR = new Set(['Mühendis', 'Mimar', 'İç Mimar', 'Peyzaj Mimarı', 'Bölge Plancısı', 'Şehir Plancısı', 'Şehir Bölge Plancısı',
  'İstatistikçi', 'Programcı', 'Tekniker', 'Ekonomist', 'Arkeolog', 'Jeolog', 'Hidrolog', 'Hidrojeolog', 'Jeomorfolog', 'Jeofizikçi',
  'Fizikçi', 'Matematikçi', 'Kimyager (TH)', 'Astronom', 'Kütüphaneci', 'Müze Araştırmacısı', 'Folklor Araştırmacısı', 'Sosyolog',
  'Kitap Patoloğu', 'Çözümleyici', 'Dekoratör', 'Desinatör', 'Grafiker', 'Heykeltraş', 'Kadastro Teknisyeni', 'Kaptan', 'Makinist',
  'Restoratör', 'Teknik Ressam', 'Topoğraf', 'Pilot', 'Hidrobiyolog', 'Sanat Tarihçisi', 'Kontrol Memuru', 'Teknisyen',
  'Teknik Öğretmen (THS)', 'Denizcilik Sörvey Mühendisi', 'İstidlalci']);
// Taban puanı birden çok değerli aile artış almaz ve "inceleme" listesinde raporlanır (ör. kurumsal (H) bölüm ekleri).
// İstidlalci tabanı memurlar-ek-kadro-uret.py içinde (THS_TABAN) düzeltilir.

const dosyalar = ['unvan-ek-kurallari', 'standart-kadro-kurallari', 'memurlar-ek-kurallari', 'memurlar-ayri-kurallari'];
const artis = {}, inceleme = [];
for (const f of dosyalar) {
  const v = JSON.parse(fs.readFileSync(`src/data/${f}.json`, 'utf8'));
  const aileler = new Map();
  for (const u of v.unvanlar) {
    if (!UNVANLAR.has(u.ad)) continue;
    aileler.set(u.aile, u.ad);
    for (const va of u.varyantlar ?? []) aileler.set(va.aile, `${u.ad} » ${va.ad}`);
  }
  for (const [id, ad] of aileler) {
    const a = v.aileler[id];
    const yo = [...new Set(Object.values(a.dereceler).map(d => d.yanOdeme))];
    if (yo.length === 1 && SIRA[yo[0]]) artis[id] = SIRA[yo[0]];
    else inceleme.push(`${id} (${ad}): ${yo.join('/')}`);
  }
}
const cikti = {kaynak: KAYNAK, aciklama: 'Teknik Hizmetler Sınıfında kendi ihtisas dalında 5 yıl ve daha fazla hizmeti olanlara temininde güçlük zammı artışı (I sayılı cetvel (B), NOT 1: teknik hizmetler sınıfında geçen süre esas alınır).', artislar: Object.fromEntries(Object.entries(artis).sort())};
fs.writeFileSync('src/data/teknik-hizmet-bes-yil.json', JSON.stringify(cikti, null, 1) + '\n');
console.log('aile', Object.keys(artis).length);
console.log('inceleme (artış uygulanmadı):\n ' + inceleme.join('\n '));
