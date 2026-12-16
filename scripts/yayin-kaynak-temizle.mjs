// Yayın paketinden kamusal olmayan kaynak izlerini siler. Kaynak yalnız resmî kurum,
// üniversite ve mevzuat olabilir. Depodaki veri (üretim künyesi) değişmez, yalnız dist/.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const KOK = process.argv[2] || 'dist';
const YASAK = /kamu\s*s[ıiİ]nav|sorular\.txt|memurlar\.net|ozkansoft/i;
const KUNYE = new Set(['kaynakHavuzlari', 'kaynakHavuz', 'kaynakSoruIds', 'kaynakSoruId', 'kaynakSorularTxtIds', 'kaynakKimlik']);
const temizle = (v) => {
  if (Array.isArray(v)) return v.map(temizle);
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v)
    .filter(([k, x]) => !KUNYE.has(k) && !(typeof x === 'string' && k === 'fileName' && YASAK.test(x)))
    .map(([k, x]) => [k, k === 'kaynakTuru' && /^kamus/i.test(x) ? 'uyarlama' : temizle(x)]));
};

let silinen = 0;
const kalan = [];
async function gez(dizin) {
  for (const g of await readdir(dizin, { withFileTypes: true })) {
    const yol = join(dizin, g.name);
    if (g.isDirectory()) { await gez(yol); continue; }
    if (!/\.(html|json|js|mjs|txt|xml)$/.test(g.name) || /[\\/]vendor[\\/]/.test(yol)) continue;
    let metin = await readFile(yol, 'utf8');
    if (g.name.endsWith('.json') && /kaynak(Havuz|SoruId|Sorular|Kimlik)|kamus/i.test(metin)) {
      metin = JSON.stringify(temizle(JSON.parse(metin)));
      await writeFile(yol, metin);
      silinen++;
    }
    const iz = metin.match(YASAK);
    if (iz) kalan.push(`${yol}: ${metin.slice(Math.max(0, iz.index - 60), iz.index + 60).replace(/\s+/g, ' ')}`);
  }
}
await gez(KOK);
console.log(`Kaynak temizliği: ${silinen} dosyada üretim künyesi silindi.`);
if (kalan.length) {
  // Saatlik haber yayını durmasın diye yalnız uyarır; --sert ile hata döner.
  console.warn(`UYARI: yayında yasaklı kaynak izi (${kalan.length} dosya):\n` + kalan.slice(0, 40).join('\n'));
  if (process.argv.includes('--sert')) process.exit(1);
}
