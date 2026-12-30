// 657.com.tr alt alan adları için kenar hızlandırıcı (Cloudflare Worker).
//
// Amaç: onparmak.657.com.tr ve gys.657.com.tr isteklerinin eski sunucudaki
// nginx üzerinden 657.com.tr'ye geri dönmesini engellemek. İstek doğrudan
// 657.com.tr/<uygulama>/... adresine eşlenir ve HTML kenarda önbelleğe alınır.
//
// Eşleşmeyen yollar (/_657-servis/, bilinmeyen adresler) eski kaynağa bırakılır,
// böylece davranış değişmez ve geri dönüş kolaydır: yalnız rota silinir.
//
// Kaynak: docs/alt-alan-hizlandirma.md

import { gysAdaletYoluMu, gysEskiProfilHedefi, gysKisiselGirisMi } from '../src/lib/gys-profil-yolu.mjs';

const UYGULAMALAR = {
  'onparmak.657.com.tr': '/on-parmak-app',
  'gys.657.com.tr': '/gys-app',
};

const GYS_DIZIN = /^\/(konular|mulakat|canli-sinav|performans|studyo|ilanlar|sinavlar|sorular)\/?$/;
const ONPARMAK_DIZIN = /^\/(sinav|duello|hiz-testi|egzersizler|oyunlar|arsiv|metin-yazdir|zorluk-siralamasi|gecmis|hatali-kelimeler|canli-sinav|kriterler|siralama|kendinle-yaris|paylas)\/?$/;
const KOK_ON_EK = /^\/(?:_astro\/|veri\/|og\/|fonts\/|assets\/)/;
const KOK_AD = /^\/(?:favicon[^/]*|logo[^/]*|bayrak[^/]*|sw\.js|manifest\.webmanifest|onparmak-manifest\.webmanifest|gys-manifest\.webmanifest|on-parmak[^/]*|araclar[^/]*|yazilar[^/]*|adalet-bakanligi[^/]*|cte-kurum[^/]*|gys[^/]*)$/;

// nginx.ssl.conf_<domain> dosyalarındaki eşlemenin birebir karşılığı.
function hedef(host, yol) {
  const app = UYGULAMALAR[host];
  if (!app) return null;
  if (yol.startsWith('/_657-servis/')) return null;
  if (yol === '/') return app + '/';
  if (yol === '/sitemap.xml') return app + '/sitemap.xml';
  if (yol === '/robots.txt') return app + '/robots.txt';
  if (yol === '/657a9c4e2b8f1d0e5a7c3b9f4e2d8a1c.txt') return yol;
  if (yol === '/llms.txt' && host === 'onparmak.657.com.tr') return app + '/llms.txt';

  if (host === 'gys.657.com.tr') {
    const profil = gysEskiProfilHedefi(yol);
    if (profil) return { yonlendir: profil, sorguyuKoru: true };
    if (gysAdaletYoluMu(yol)) return yol.endsWith('/') ? app + yol : { yonlendir: yol + '/', sorguyuKoru: true };
    if (/^\/dosyalar\/gys-[^/]+\.pdf$/i.test(yol)) return yol;
    if (/^\/mulakat\/[a-z0-9-]+$/i.test(yol)) return { yonlendir: yol + '/', sorguyuKoru: true };
    if (yol.startsWith('/konu/') || yol.startsWith('/soru/') || yol.startsWith('/sinav/') || yol.startsWith('/mulakat/')) return app + yol;
    if (GYS_DIZIN.test(yol)) return app + yol;
  } else {
    if (yol === '/dersler') return { yonlendir: '/dersler/' };
    if (yol.startsWith('/dersler/')) return app + yol;
    if (/^\/arsiv\/[a-z0-9-]+$/.test(yol)) return { yonlendir: yol + '/' };
    if (/^\/arsiv\/[a-z0-9-]+\/$/.test(yol)) return app + yol;
    if (ONPARMAK_DIZIN.test(yol)) return app + yol;
  }

  if (KOK_ON_EK.test(yol)) return yol;
  if (KOK_AD.test(yol)) return yol;
  return null;
}

function onbellekSuresi(yol) {
  if (yol.startsWith('/_astro/')) return 31536000;
  if (yol.startsWith('/veri/')) return 300;
  if (/\.(?:woff2?|ttf|otf|eot|png|jpe?g|webp|avif|gif|svg|ico)$/i.test(yol)) return 2592000;
  if (/\.(?:json|xml|txt|webmanifest)$/i.test(yol)) return 300;
  return 60;
}

// uygulamaKok: '/gys-app' gibi uygulama kökü. Yönlendirme adresindeki bu ön ek
// atılır, böylece /gys-app/konular/ -> /konular/ olur.
function temizle(ham, url, uygulamaKok) {
  const b = new Headers(ham.headers);
  b.delete('content-encoding');
  b.delete('content-length');
  b.delete('transfer-encoding');
  b.delete('set-cookie');
  b.delete('vary');
  b.delete('cf-cache-status');
  b.delete('age');

  const konum = b.get('location');
  if (konum) {
    try {
      const l = new URL(konum, 'https://657.com.tr');
      if (l.hostname === '657.com.tr') {
        let p = l.pathname;
        if (uygulamaKok) {
          if (p === uygulamaKok) p = '/';
          else if (p.startsWith(uygulamaKok + '/')) p = p.slice(uygulamaKok.length);
        }
        l.protocol = 'https:';
        l.hostname = url.hostname;
        l.port = '';
        l.pathname = p;
        b.set('location', l.href);
      }
    } catch {}
  }
  return new Response(ham.body, { status: ham.status, statusText: ham.statusText, headers: b });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.hostname === 'onparmak.657.com.tr' && /^\/siralama\/?$/.test(url.pathname)
        && ['GET', 'HEAD'].includes(req.method)) {
      return Response.redirect(new URL('/', url.origin), 301);
    }
    // Araç dizini yalnız ana sitede yaşar; alt alandaki kopyası ana adrese gider.
    if (UYGULAMALAR[url.hostname] && /^\/araclar\/?$/.test(url.pathname) && ['GET', 'HEAD'].includes(req.method)) {
      return Response.redirect('https://657.com.tr/araclar/', 301);
    }
    const gys = url.hostname === 'gys.657.com.tr';
    if (!UYGULAMALAR[url.hostname] || (req.method !== 'GET' && !(gys && req.method === 'HEAD'))) return fetch(req);

    const yol = hedef(url.hostname, url.pathname);
    if (!yol) return fetch(req);
    if (typeof yol === 'object') {
      const hedefUrl = new URL(yol.yonlendir, url.origin);
      if (yol.sorguyuKoru) hedefUrl.search = url.search;
      return Response.redirect(hedefUrl, 301);
    }

    const uygulamaKok = UYGULAMALAR[url.hostname];
    const hedefUrl = new URL(yol, 'https://657.com.tr');
    hedefUrl.search = url.search;

    const canliSurum = gys && yol === '/veri/gys-etkin-surum.json';
    const aralik = req.headers.get('range');
    const kisiselGys = gys && gysKisiselGirisMi(url.pathname, url.searchParams);
    const sure = canliSurum || kisiselGys || req.method === 'HEAD' || aralik ? 0 : onbellekSuresi(yol);
    // Önbellek anahtarı alt alan adı URL'sidir: 657.com.tr için tanımlı Cache Rule
    // #9 ("HTML ve canlı veri — her istekte güncel") bu hostta cache:false veriyor,
    // bu yüzden 657.com.tr anahtarıyla yapılan put sessizce yok sayılıyor.
    const anahtarUrl = new URL(url.pathname, url.origin);
    if (gys && yol.startsWith('/veri/gys-')) anahtarUrl.search = url.search;
    const anahtar = new Request(anahtarUrl.href, { method: 'GET' });
    let yanit = sure ? await caches.default.match(anahtar) : undefined;
    let durum = 'HIT';

    if (!yanit) {
      durum = 'MISS';
      try {
        const ham = await fetch(hedefUrl.href, {
          method: req.method,
          headers: {
            accept: req.headers.get('accept') || '*/*',
            'accept-language': req.headers.get('accept-language') || 'tr',
            ...(aralik && { Range: aralik }),
          },
          redirect: 'manual',
          ...(canliSurum && { cache: 'no-store', cf: { cacheTtl: 0 } }),
        });
        yanit = temizle(ham, url, uygulamaKok);
      } catch {
        return fetch(req);
      }
      if (sure && yanit.status === 200) {
        const kopya = new Response(yanit.clone().body, { status: 200, headers: new Headers(yanit.headers) });
        kopya.headers.set('cache-control', `public, max-age=${sure}`);
        ctx.waitUntil(caches.default.put(anahtar, kopya));
      }
    }

    const b = new Headers(yanit.headers);
    if (canliSurum || kisiselGys || (gys && yanit.status >= 400)) b.set('cache-control', 'no-store');
    else if (sure === 60) b.set('cache-control', 'public, max-age=0, must-revalidate');
    else if (sure > 60) b.set('cache-control', `public, max-age=${sure}`);
    if (gys) {
      if (kisiselGys) b.set('x-robots-tag', 'noindex, follow');
      b.set('x-content-type-options', 'nosniff');
      b.set('referrer-policy', 'strict-origin-when-cross-origin');
      b.set('x-frame-options', 'DENY');
      if ((b.get('content-type') || '').includes('text/html') && !b.has('content-security-policy')) {
        b.set('content-security-policy', "frame-ancestors 'none'; base-uri 'self'; object-src 'none'");
      }
    }
    b.set('x-alt-alan', durum);
    return new Response(yanit.body, { status: yanit.status, statusText: yanit.statusText, headers: b });
  },
};
