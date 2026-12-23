// Cloudflare Worker'ını depodaki veriden üretir: cloudflare/worker.js (docs/cloudflare-yayin-kurallari.md).
// Kullanım: node scripts/cloudflare-worker.mjs  → çıktıyı Cloudflare panelindeki Worker'a yapıştırın ya da wrangler ile yayımlayın.
// Listeler (410, paylaşım kökleri) değiştiğinde betik yeniden çalıştırılır; tests/cloudflare-worker.spec.ts dosyanın güncel olduğunu denetler.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { paylasimYollari } from './paylasim-yollari.mjs';

export function workerKaynagi() {
  const eksik = JSON.parse(readFileSync('docs/seo-canli-eksik-adresler.json', 'utf8')).gruplar;
  const gone = [...new Set(Object.values(eksik).flat().filter(x => x.not).map(x => x.yol))].sort();
  const araclar = JSON.parse(readFileSync('src/data/araclar.json', 'utf8')).araclar;
  const paylasim = [...paylasimYollari(araclar)].sort((a, b) => b.length - a.length);
  // Yoast alt site haritaları ve WordPress beslemeleri yeni karşılıklarına 301 ile gider.
  const yoast = ['post-sitemap.xml', 'post-sitemap2.xml', 'post-sitemap3.xml', 'page-sitemap.xml', 'kelimeler-sitemap.xml', 'kelimeler-sitemap2.xml', 'kelimeler-sitemap3.xml', 'adlicevre-sitemap.xml', 'adlicevre-sitemap2.xml', 'category-sitemap.xml', 'post_tag-sitemap.xml', 'post_tag-sitemap2.xml', 'post_tag-sitemap3.xml', 'author-sitemap.xml', 'teftis-pages-sitemap.xml', 'wp-sitemap.xml'];
  return `// ÜRETİLMİŞ DOSYA — elle düzenlemeyin: node scripts/cloudflare-worker.mjs
// 657.com.tr/* rotasına bağlanır. Statik varlıklar (/_astro/*, /og/*, /fonts/*) Worker'sız rotalarla dışarıda tutulur.
// Eski sunucuda kalan yollar kaynak.657.com.tr kaydına gider; Host başlığı 657.com.tr kalır (ücretsiz planda Origin Rule bunu yapamaz).
const KAYNAK = /^\\/(?:_657-servis\\/|api\\/hesaplama|bamupdate\\/|modeller\\/|dosyalar\\/uygulamalar\\/|denetimtutanagi\\.docx$|wp-admin|wp-login\\.php$|wp-json\\/|wp-content\\/|wp-includes\\/)/;
const TEBLIGAT_UYUM = new Set(["/wp-content/themes/teftis/api/tebligatlar.php", "/wp-content/themes/teftis/657/tebligatlar.json", "/wp-content/themes/teftis/data/tebligatlar.json"]);
const GONE = new Set(${JSON.stringify(gone)});
const PAYLASIM = ${JSON.stringify(paylasim)};
const YOAST = new Set(${JSON.stringify(yoast.map(y => '/' + y))});
const FEED = /^\\/(?:feed|rss|comments\\/feed|feed\\/atom|feed\\/rss2|(?:category|tag)\\/[^/]+\\/feed)\\/?$/;
const ETIKET = /^\\/tag\\/([^/]+)\\/?(?:page\\/\\d+\\/?)?$/;
const YENILE = /<meta http-equiv="refresh" content="0;url=([^"]+)"/i;

const yonlendir = (url, yol) => Response.redirect(new URL(yol, url.origin).href, 301);

async function donustur(yanit, url) {
  // Derlemedeki meta-refresh yönlendirme sayfaları (eski sözlük, WordPress kuralları) gerçek 301 olur.
  // Yalnız ilk parça okunur; gerisi akış olarak iletilir (büyük sayfalar belleğe alınmaz).
  if (yanit.status === 200 && yanit.body && (yanit.headers.get('content-type') || '').includes('text/html')) {
    const okuyucu = yanit.body.getReader();
    const ilk = await okuyucu.read();
    if (ilk.done) return new Response(null, yanit);
    const m = new TextDecoder().decode(ilk.value.slice(0, 2048)).match(YENILE);
    if (m) { okuyucu.cancel(); return yonlendir(url, m[1].replace(/&amp;/g, '&')); }
    const akis = new ReadableStream({
      start(c) { c.enqueue(ilk.value); },
      async pull(c) { const p = await okuyucu.read(); if (p.done) c.close(); else c.enqueue(p.value); },
      cancel(r) { okuyucu.cancel(r); },
    });
    return new Response(akis, { status: yanit.status, statusText: yanit.statusText, headers: yanit.headers });
  }
  return yanit;
}

export default {
  async fetch(req) {
    const url = new URL(req.url);
    let yol;
    try { yol = decodeURIComponent(url.pathname); } catch { yol = url.pathname; }
    // Eski uygulama adresleri yeni, para birimi düzeltilmiş ortak veriyi alır.
    if (TEBLIGAT_UYUM.has(yol) && ['GET', 'HEAD'].includes(req.method)) {
      const hedef = new URL('/data/tebligatlar.json', url); hedef.search = url.search;
      return fetch(new Request(hedef, req));
    }
    if (KAYNAK.test(yol)) return fetch(req, { cf: { resolveOverride: 'kaynak.657.com.tr' } });
    if (GONE.has(yol)) return new Response('Bu içerik kişisel veri içerdiği için yayından kaldırıldı.', { status: 410, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=86400' } });
    if (yol === '/barkod.exe') return Response.redirect('https://barkod.657.com.tr/downloads/barkod.exe', 301);
    if (FEED.test(yol)) return yonlendir(url, '/feed.xml');
    if (YOAST.has(yol)) return yonlendir(url, '/sitemap.xml');
    const etiket = yol.match(ETIKET);
    if (etiket) return yonlendir(url, '/yazilar/?q=' + encodeURIComponent(etiket[1].replace(/-/g, ' ')));
    // Paylaşılabilir hesap adresi: aracın kök sayfası 200 ile döner; seçimleri tarayıcı betiği okur.
    const kok = !/\\.[a-z0-9]{1,8}$/i.test(yol) && PAYLASIM.find(p => yol.startsWith(p) && yol.length > p.length);
    if (kok) {
      // Adresin kendi sayfası varsa (ör. /hukuk-mahkemeleri/tam-kabul/ yönlendirmesi) o kullanılır; yoksa paylaşım adresidir.
      const kendi = await fetch(req);
      if (kendi.status !== 404) return donustur(kendi, url);
      const hedef = new URL(url); hedef.pathname = kok;
      const y = await fetch(hedef.href, { headers: req.headers, cf: { cacheEverything: true } });
      return new Response(y.body, { status: y.ok ? 200 : y.status, headers: y.headers });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return fetch(req);
    return donustur(await fetch(req), url);
  },
};
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  mkdirSync('cloudflare', { recursive: true });
  writeFileSync('cloudflare/worker.js', workerKaynagi());
  console.log('cloudflare/worker.js yazıldı.');
}
