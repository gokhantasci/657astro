import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const archive = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'adalet-genelgeleri.json'), 'utf8'));
const outputDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const configs = [
  { code: '154-2', title: '154-2 No\'lu Aile İçi ve Kadına Karşı Şiddetin Önlenmesi Genelgesi', date: '2023-01-10' },
  { code: '176', title: '176 No\'lu Genelge Adli Görüşme Odaları', date: '2021-04-01' },
  { code: '123', title: '123 No\'lu Genelge Bilgisayar ve Yan Donanımları Kullanma Talimatı', date: '2006-02-09' },
];

const summary = {};
for (const config of configs) {
  const entry = archive.find((item) => item.baslik === config.title);
  if (!entry) throw new Error(`${config.code}: resmî arşiv kaydı bulunamadı`);
  const pages = (entry.sayfalar || []).filter((page) => String(page.metin || '').trim());
  if (!pages.length) throw new Error(`${config.code}: resmî arşivde metinli sayfa yok`);
  const payload = {
    kod: `adalet-genelge-${config.code}`,
    ad: entry.baslik,
    grup: 'Alan · Adalet Bakanlığı Genelgeleri',
    bolumler: ['genelge:arsiv'],
    surum: config.date,
    mevzuatUrl: entry.kaynak,
    metinEldeEtme: 'Adalet Bakanlığı resmî PDF arşivi sayfa metni; sayfa düzeyinde doğrulama.',
    maddeSayisi: pages.length,
    maddeler: pages.map((page) => ({
      id: `sayfa-${page.no}`,
      no: `Sayfa ${page.no}`,
      baslik: `${entry.baslik} · sayfa ${page.no}`,
      kapsam: `${entry.baslik} · resmî PDF sayfası`,
      fikralar: [String(page.metin).replace(/\s+/g, ' ').trim()],
    })),
  };
  fs.writeFileSync(path.join(outputDir, `adalet-genelge-${config.code}.json`), `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  summary[config.code] = { sayfa: pages.length, karakter: pages.reduce((sum, page) => sum + page.metin.length, 0) };
}

console.log(JSON.stringify(summary, null, 2));
