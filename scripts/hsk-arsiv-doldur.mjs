// HSK'nın yıllık arşivini (https://hsk.gov.tr/Arsiv/tumu-YYYY, 2010'dan bugüne) src/data/hsk-arsiv.json içine yazar.
// Neden ayrı dosya: haberler.mjs her kaynaktan yalnız son 40 haberi ve son 365 günü saklar; geçmiş arşiv orada kalamaz.
// kurum-haberleri.ts bu dosyayı haberler.json ile birleştirir (aynı başlık/adres tekrar etmez).
// Elle: node scripts/hsk-arsiv-doldur.mjs   (yılda birkaç kez ya da arşiv eksik görünürse)
import { readFile, writeFile } from 'node:fs/promises';
import { ayristir } from './haberler.mjs';
import { yayinDisi } from '../src/lib/yayin-filtresi.ts';

const HEDEF = new URL('../src/data/hsk-arsiv.json', import.meta.url);
const ILK_YIL = 2010;
const buYil = new Date().getUTCFullYear();

async function getir(url, deneme = 3) {
  try {
    const r = await fetch(url, { headers: { Accept: 'text/html', 'User-Agent': 'Mozilla/5.0 (compatible; 657.com.tr haber okuyucu; +https://657.com.tr/)' }, signal: AbortSignal.timeout(90000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } catch (e) {
    if (deneme > 1) return getir(url, deneme - 1);
    throw e;
  }
}

const onceki = await readFile(HEDEF, 'utf8').then(JSON.parse).catch(() => []);
const sonuc = new Map(onceki.map(h => [h.url, h]));
let eklenen = 0, okunan = 0;
for (let yil = buYil; yil >= ILK_YIL; yil--) {
  const kaynak = { ad: 'HSK', url: `https://hsk.gov.tr/Arsiv/tumu-${yil}`, ayristirici: 'hsk' };
  try {
    const liste = ayristir(await getir(kaynak.url), kaynak, 5000).filter(h => !yayinDisi(h.title));
    okunan++;
    for (const h of liste) if (!sonuc.has(h.url)) { sonuc.set(h.url, h); eklenen++; }
    console.log(`${yil}: ${liste.length} haber`);
  } catch (e) {
    console.warn(`${yil}: OKUNAMADI (${e.message}); önceki kayıtlar korunur`);
  }
}
if (!okunan) { console.error('Hiçbir yıl okunamadı; dosya değişmedi.'); process.exit(1); }
const liste = [...sonuc.values()].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'tr'));
await writeFile(HEDEF, JSON.stringify(liste, null, 1) + '\n');
console.log(`${liste.length} kayıt (${eklenen} yeni).`);
