import { yerelOkunma } from './yerel-okunma.mjs';
import { request as yerelIstek } from 'node:http';
import {readFileSync, writeFileSync, existsSync, mkdirSync, statSync} from 'node:fs';
import { gysAdaletYoluMu, gysEskiProfilHedefi, gysKisiselGirisMi } from '../src/lib/gys-profil-yolu.mjs';

const ALANLAR = new Set(['maas', 'yargi', 'hukuk', 'uygulama']);

let onbellek;
export function paylasimYollari(arac) {
  if (!arac && onbellek) return onbellek;
  const kaynak = arac ?? JSON.parse(readFileSync(new URL('../src/data/araclar.json', import.meta.url), 'utf8')).araclar;
  const sonuc = kaynak.filter(a => a.tasindi && a.path && ALANLAR.has(a.category) && a.path.startsWith('/') && !a.path.startsWith('//'))
    .map(a => a.path).sort((a, b) => b.length - a.length);
  if (!arac) onbellek = sonuc;
  return sonuc;
}

export function paylasimHedefi(pathname, yollar) {
  let yol;
  try { yol = decodeURIComponent(pathname.split('?')[0]); } catch { return null; }
  if (/\.[a-z0-9]{1,8}$/i.test(yol)) return null;
  if (yol.replace(/\/$/, '') === '/emekli-memur-maas-hesaplama/5510') return null;
  for (const kok of yollar) if (yol.startsWith(kok) && yol.length > kok.length) return kok;
  return null;
}

const FEED_PATTERN = /^\/(?:feed|rss|comments\/feed|feed\/atom|feed\/rss2|(?:category|tag)\/[^/]+\/feed)\/?$/i;
const ONPARMAK_ALT_YOLLAR = /^\/(?:sinav|hiz-testi|dersler|egzersizler|gecmis|hatali-kelimeler|arsiv|metin-yazdir|kendinle-yaris|oyunlar|canli-sinav|zorluk-siralamasi|kriterler|paylas)(?:\/.*)?$/;
const GYS_ALT_YOLLAR = /^\/(?:sinavlar|sinav|konular|konu|sorular|soru|mulakat|canli-sinav|performans|studyo|ilanlar)(?:\/.*)?$/;

function gysProfilOnizleme(req, res, next) {
  if (!['GET', 'HEAD'].includes(req.method)) return next();
  const adres = req.url || '/';
  const yol = adres.split('?', 1)[0];
  const kok = '/gys-app';
  const yerel = yol.startsWith(kok + '/');
  const uygulamaYolu = yerel ? yol.slice(kok.length) : yol;
  const kaynak = req.headers.referer && URL.parse(req.headers.referer);
  const gysIcinden = kaynak && kaynak.host === req.headers.host && kaynak.pathname.startsWith(kok + '/');
  if (yerel || gysIcinden) {
    const hedef = gysEskiProfilHedefi(uygulamaYolu);
    if (hedef) {
      res.writeHead(301, { Location: kok + hedef + adres.slice(yol.length) });
      return res.end();
    }
  }
  if (yerel && gysKisiselGirisMi(uygulamaYolu, new URLSearchParams(adres.slice(yol.length)))) {
    res.setHeader('X-Robots-Tag', 'noindex, follow');
  }
  next();
}

export function devMiddlewareKur(server) {
  // Astro statik sayfalarda sorguyu kaldırmadan önce oda kodunu koru.
  function onparmakYerel(req, res, next) {
    if (/^\/_657-servis\/api\/klavye\/ad\/?$/.test(req.url) && req.method === 'POST' && req.headers.host?.endsWith(':48127')) {
      const istek = yerelIstek({ hostname:'127.0.0.1', port:48128, path:'/api/klavye/ad', method:'POST',
        headers: { 'Content-Type':'application/json', Origin:req.headers.origin || '' }, timeout:3000 }, yanit => {
        res.writeHead(yanit.statusCode, { 'Content-Type':'application/json', 'Cache-Control':'no-store' });
        yanit.pipe(res);
      });
      istek.on('timeout', () => istek.destroy());
      istek.on('error', () => { if (!res.headersSent) res.writeHead(503); res.end('{}'); });
      req.pipe(istek);
      return;
    }
    if (!/^\/duello\/?(?:\?|$)/.test(req.url || '')) return next();
    res.writeHead(302, { Location: '/on-parmak-app/duello/' + new URL(req.url, 'http://localhost').search });
    res.end();
  }
  server.middlewares.use(onparmakYerel);
  const yerelIstekler = new Set();
  const okunma = yerelOkunma();
  const yollar = paylasimYollari();

  const wrapTrailingSlash = () => {
    const origIdx = server.middlewares.stack.findIndex(m => m.handle?.name === 'devTrailingSlash');
    if (origIdx !== -1 && server.middlewares.stack[origIdx].handle?.name !== 'devTrailingSlashWrapper') {
      const origTrailing = server.middlewares.stack[origIdx].handle;
      server.middlewares.stack[origIdx].handle = function devTrailingSlashWrapper(req, res, next) {
        const rawUrl = req.url || '/';
        const [yol, sorgu] = rawUrl.split('?');
        if (yol === '/_657-servis/api/klavye/ad' && req.method === 'POST' && req.headers.host?.endsWith(':48127')) return onparmakYerel(req,res,next);
        // Allow the original file and previously cached slash redirects in local previews.
        if (/^\/(?:gys-|onparmak-)?manifest\.webmanifest\/?$/.test(yol)) {
          req.url = rawUrl.replace(/\.webmanifest\/(?=\?|$)/, '.webmanifest');
          return next();
        }
        if (yol === '/_657-servis/api/okunma' && req.method === 'POST') return okunma(req, res);

        // Windows'ta başka sürücüye bağlı node_modules için Vite bazen sürücü harfini atlar.
        const font = yol.match(/\/node_modules\/@fontsource\/(red-hat-(?:text|display|mono))\/files\/(\1-[a-z0-9-]+\.woff2?)$/);
        if (font && req.method === 'GET') {
          const file = new URL('../node_modules/@fontsource/' + font[1] + '/files/' + font[2], import.meta.url);
          if (existsSync(file)) {
            res.setHeader('Content-Type', font[2].endsWith('.woff2') ? 'font/woff2' : 'font/woff');
            return res.end(readFileSync(file));
          }
        }

        // Geliştirmede yalnız herkese açık özetleri oku. İstek başlıklarını ve çerezleri aktarma.
        if (req.method === 'GET' && (yol === '/_657-servis/api/platform-sayac' ||
            (yol === '/_657-servis/api/okunma/siralama' && ['donem=bugun','donem=hafta','donem=ay','donem=toplam','donem=24saat'].includes(sorgu)))) {
          const path = yol.endsWith('/siralama') ? yol + '?' + sorgu : yol;
          fetch('https://657.com.tr' + path, { signal: AbortSignal.timeout(3500), redirect: 'error' })
            .then(r => r.ok ? r.json() : null)
            .catch(() => null)
            .then(data => {
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Cache-Control', data ? 'max-age=60' : 'no-store');
              res.end(JSON.stringify(data ?? {}));
            });
          return;
        }

        if (yol === '/_657-servis/api/mevzuat/cek' && req.method === 'GET') {
          const p = new URLSearchParams(sorgu);
          const no = p.get('no') || '';
          const tur = p.get('tur') || '1';
          const tertip = p.get('tertip') || '5';
          const json = (status, veri) => {
            res.statusCode = status;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify(veri));
          };
          if (!/^\d{1,6}$/.test(no) || !/^(?:[1-5]|7|19)$/.test(tur) || !/^[1-5]$/.test(tertip)) {
            json(400, { error: 'Geçersiz mevzuat numarası, türü veya tertibi.' });
            return;
          }
          const url = new URL('https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe');
          url.search = new URLSearchParams({ MevzuatTur: tur, MevzuatNo: no, MevzuatTertip: tertip }).toString();
          fetch(url, { signal: AbortSignal.timeout(7000), headers: { 'User-Agent': 'Mozilla/5.0' } })
            .then(async (yanit) => {
              if (!yanit.ok) throw new Error('Resmî metin alınamadı.');
              json(200, { no, tur: Number(tur), tertip: Number(tertip), url: url.href, html: await yanit.text() });
            })
            .catch(() => json(502, { error: 'mevzuat.gov.tr bağlantısı yanıt vermedi.' }));
          return;
        }

        // 1. RSS Feed yönlendirmeleri (/feed -> /feed.xml)
        if (FEED_PATTERN.test(yol)) {
          res.statusCode = 301;
          res.setHeader('Location', '/feed.xml');
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end('301 Redirect to /feed.xml');
          return;
        }

        // Canlı Hesaplama API'si (GET & POST: /api/hesaplama ve /_657-servis/api/hesaplama)
        if (yol === '/api/hesaplama' || yol === '/_657-servis/api/hesaplama') {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
          res.setHeader('Content-Type', 'application/json; charset=utf-8');

          if (req.method === 'OPTIONS') {
            res.statusCode = 204;
            res.end();
            return;
          }

          // Yerel sayaç kopyası .astro/ altında tutulur: src/data içine yazmak Astro'nun dosya izleyicisini
          // tetikleyip sayfayı sürekli yeniletiyordu. Kaynak dosya yalnız ilk değerler için okunur.
          const kaynakDosya = new URL('../src/data/hesaplama-sayaclari.json', import.meta.url);
          const sayacDosya = new URL('../.astro/hesaplama-sayaclari.yerel.json', import.meta.url);
          const sayacOku = () => {
            try {
              if (!existsSync(sayacDosya)) { mkdirSync(new URL('../.astro/', import.meta.url), {recursive: true}); writeFileSync(sayacDosya, readFileSync(kaynakDosya, 'utf8'), 'utf8'); }
              const veri = JSON.parse(readFileSync(sayacDosya, 'utf8'));
              veri.baslangic ??= statSync(sayacDosya).birthtime.toISOString();
              const kayitlar = new URL('../services/oneriler/arac-sayaclari.json', import.meta.url);
              for (const {anahtar} of JSON.parse(readFileSync(kayitlar, 'utf8'))) {
                veri.sayaclar[anahtar] ??= {bugun: 0, buHafta: 0, buYil: 0, toplam: 0};
              }
              return veri;
            }
            catch { return { sayaclar: {} }; }
          };

          if (req.method === 'POST') {
            let govde = '';
            req.on('data', parca => { govde += parca; });
            req.on('end', () => {
              try {
                const { tur, istekId } = JSON.parse(govde || '{}');
                const istek = istekId && tur + ':' + istekId;
                const veri = sayacOku();
                if (!Object.hasOwn(veri.sayaclar, tur)) {
                  res.statusCode = 400;
                  res.end(JSON.stringify({ hata: 'Bilinmeyen araç' }));
                  return;
                }
                if (!istek || !yerelIstekler.has(istek)) {
                  veri.sayaclar[tur].bugun = (veri.sayaclar[tur].bugun || 0) + 1;
                  veri.sayaclar[tur].buHafta = (veri.sayaclar[tur].buHafta || 0) + 1;
                  veri.sayaclar[tur].buYil = (veri.sayaclar[tur].buYil || 0) + 1;
                  veri.sayaclar[tur].toplam = (veri.sayaclar[tur].toplam || 0) + 1;
                  writeFileSync(sayacDosya, JSON.stringify(veri, null, 2), 'utf8');
                  if (istek) {
                    if (yerelIstekler.size >= 1000) yerelIstekler.delete(yerelIstekler.values().next().value);
                    yerelIstekler.add(istek);
                  }
                }
                const toplam = Object.values(veri.sayaclar || {}).reduce((acc, s) => acc + (s.toplam || 0), 0);
                res.statusCode = 200;
                res.end(JSON.stringify({ basarili: true, toplam, baslangic: veri.baslangic, sayaclar: veri.sayaclar }));
              } catch (e) {
                res.statusCode = 400;
                res.end(JSON.stringify({ hata: 'Geçersiz istek' }));
              }
            });
            return;
          }

          const veri = sayacOku();
          const toplam = Object.values(veri.sayaclar || {}).reduce((acc, s) => acc + (s.toplam || 0), 0);
          res.statusCode = 200;
          res.end(JSON.stringify({ basarili: true, toplam, baslangic: veri.baslangic, sayaclar: veri.sayaclar }));
          return;
        }

        // 1.5. On Parmak yerel alt-alan adı önizlemesi (onparmak.localhost -> /on-parmak-app/..., /on-parmak-app/ referer'lı alt linkler)
        const host = String(req.headers.host || '').toLowerCase();
        const referer = String(req.headers.referer || '');
        const isStaticOrInternal = yol.startsWith('/@') || yol.startsWith('/__') || yol.startsWith('/src/') || yol.startsWith('/node_modules/') || yol.startsWith('/_astro/') || yol.startsWith('/dosyalar/') || yol.startsWith('/api/') || yol.startsWith('/_657-servis/') || /\.[a-z0-9]{1,8}$/i.test(yol);
        if (host.startsWith('onparmak.') && !isStaticOrInternal && !yol.startsWith('/on-parmak-app')) {
          if (!yol.endsWith('/')) {
            res.statusCode = 301;
            res.setHeader('Location', yol + '/' + (sorgu ? '?' + sorgu : ''));
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.end();
            return;
          }
          req.url = '/on-parmak-app' + yol + (sorgu ? '?' + sorgu : '');
        } else if (referer.includes('/on-parmak-app/') && !isStaticOrInternal && (yol === '/' || ONPARMAK_ALT_YOLLAR.test(yol))) {
          res.statusCode = 302;
          res.setHeader('Location', '/on-parmak-app' + (yol.endsWith('/') ? yol : yol + '/') + (sorgu ? '?' + sorgu : ''));
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end();
          return;
        } else if (host.startsWith('gys.') && !isStaticOrInternal && !yol.startsWith('/gys-app')) {
          if (!yol.endsWith('/')) {
            res.statusCode = 301;
            res.setHeader('Location', yol + '/' + (sorgu ? '?' + sorgu : ''));
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.end();
            return;
          }
          req.url = '/gys-app' + yol + (sorgu ? '?' + sorgu : '');
        } else if (referer.includes('/gys-app/') && !isStaticOrInternal && (yol === '/' || GYS_ALT_YOLLAR.test(yol) || gysAdaletYoluMu(yol))) {
          res.statusCode = 302;
          res.setHeader('Location', '/gys-app' + (yol.endsWith('/') ? yol : yol + '/') + (sorgu ? '?' + sorgu : ''));
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end();
          return;
        }

        // 2. Paylaşım URL'leri (ör. /maas-hesaplama/v1/... -> /maas-hesaplama/)
        const kok = paylasimHedefi(yol, yollar);
        if (kok) {
          req.url = kok + (sorgu ? '?' + sorgu : '');
        }

        // 3. Eksik trailing-slash isteklerini tamamla (Astro dev 404 yerine sitemizin sayfasına veya özel 404 sayfasına yönlendir)
        const isViteInternal = yol.startsWith('/@') || yol.startsWith('/__') || yol.startsWith('/src/') || yol.startsWith('/node_modules/') || (!!process.env.YEREL_SERVIS && yol.startsWith('/_657-servis/'));
        if (!isViteInternal && !yol.endsWith('/') && !/\.[a-z0-9]{1,8}$/i.test(yol)) {
          res.statusCode = 301;
          res.setHeader('Location', yol + '/' + (sorgu ? '?' + sorgu : ''));
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end();
          return;
        }

        return origTrailing(req, res, next);
      };
      console.log('[paylasimPlugin] devTrailingSlash wrapped successfully');
    }
  };

  if (server.httpServer) {
    server.httpServer.once('listening', wrapTrailingSlash);
  }
  process.nextTick(wrapTrailingSlash);
  setTimeout(wrapTrailingSlash, 100);
  setTimeout(wrapTrailingSlash, 1000);
}

export function paylasimPlugin() {
  return {
    name: '657-paylasim-adresleri',
    enforce: 'pre',
    configureServer(server) {
      server.middlewares.use(gysProfilOnizleme);
      devMiddlewareKur(server);
    },
    configurePreviewServer(server) {
      server.middlewares.use(gysProfilOnizleme);
      devMiddlewareKur(server);
      // Üretim GYS bağlantıları alt alan adında kökten açılır. Önizlemede
      // GYS sayfasından gelen bu gezinmeleri derlenmiş uygulama köküne al.
      server.middlewares.use((req, res, next) => {
        if (!['GET', 'HEAD'].includes(req.method) || !req.headers.referer) return next();
        const adres = req.url || '/';
        const yol = adres.split('?', 1)[0];
        if (yol !== '/' && !GYS_ALT_YOLLAR.test(yol) && !gysAdaletYoluMu(yol)) return next();
        const kaynak = URL.parse(req.headers.referer);
        if (!kaynak || kaynak.host !== req.headers.host || !kaynak.pathname.startsWith('/gys-app/')) return next();
        const sonEk = yol.endsWith('/') ? yol : yol + '/';
        res.writeHead(302, { Location: '/gys-app' + sonEk + adres.slice(yol.length) });
        res.end();
      });
    },
  };
}
