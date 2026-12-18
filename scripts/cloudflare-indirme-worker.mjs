import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { indirmeyiOlc } from '../cloudflare/indirme-akisi.mjs';

const dataUrl = new URL('../src/data/dosyalar.json', import.meta.url);
const workerUrl = new URL('../cloudflare/urun-indirmeleri.js', import.meta.url);
const configUrl = new URL('../cloudflare/urun-indirmeleri.wrangler.json', import.meta.url);
const dosyalar = () => JSON.parse(readFileSync(dataUrl, 'utf8'));

export function urunIndirmeWorkerKaynagi() {
  const kimlikler = Object.fromEntries(dosyalar().map((d) => {
    const url = new URL(d.indirme);
    return [url.host + url.pathname, d.id];
  }));

  return `// ÜRETİLMİŞ DOSYA — node scripts/cloudflare-indirme-worker.mjs
const DOSYA = ${JSON.stringify(kimlikler)};
const indirmeyiOlc = ${indirmeyiOlc.toString()};
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const secenek = url.hostname === '657.com.tr' ? { cf: { resolveOverride: 'kaynak.657.com.tr' } } : undefined;
    const yanit = await fetch(req, secenek);
    return indirmeyiOlc(req, yanit, DOSYA[url.host + url.pathname], env, ctx);
  },
};
`;
}

export function urunIndirmeWorkerAyari() {
  return {
    name: '657-urun-indirmeleri',
    main: 'urun-indirmeleri.js',
    compatibility_date: '2026-08-06',
    workers_dev: false,
    preview_urls: false,
    routes: dosyalar().map((d) => {
      const url = new URL(d.indirme);
      return { pattern: url.host + url.pathname + '*', zone_name: '657.com.tr' };
    }),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(workerUrl, urunIndirmeWorkerKaynagi());
  writeFileSync(configUrl, JSON.stringify(urunIndirmeWorkerAyari(), null, 2) + '\n');
}
