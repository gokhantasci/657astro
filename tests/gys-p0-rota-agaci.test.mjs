import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import worker from '../cloudflare/alt-alan-hizlandir.js';
import {
  GYS_HIYERARSI_DIZINLERI,
  gysAdaletYoluMu,
  gysEskiProfilHedefi,
  gysHiyerarsiDiziniMi,
  gysKanonikProfilMi,
} from '../src/lib/gys-profil-yolu.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SITE = 'https://gys.657.com.tr';

const KRITIK_YOLLAR = [
  '/adalet-bakanligi/',
  '/adalet-bakanligi/gys/',
  '/adalet-bakanligi/gys/merkez/',
  '/adalet-bakanligi/gys/tasra/',
  '/adalet-bakanligi/uds/',
  '/adalet-bakanligi/uds/merkez/',
  '/adalet-bakanligi/uds/tasra/',
  '/adalet-bakanligi/uds/merkez-tasra/',
  '/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/',
  '/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/yazi-isleri-muduru-ortak/',
  '/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/yazi-isleri-muduru-ortak/yazi-isleri-muduru-ortak-anayasa/',
  '/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/yazi-isleri-muduru-alan/',
  '/adalet-bakanligi/gys/tasra/bilgi-islem-muduru-tasra/',
  '/adalet-bakanligi/gys/tasra/adli-destek-muduru/adli-destek-muduru-ortak/',
  '/adalet-bakanligi/gys/tasra/zabit-katibi/zabit-katibi-ortak/',
  '/adalet-bakanligi/gys/tasra/sef-bilgi-islem-tasra/',
  '/adalet-bakanligi/gys/tasra/mubasir/',
  '/adalet-bakanligi/uds/tasra/uds-sosyal-calismaci/',
  '/mulakat/mubasir/',
  '/mulakat/zabit-katibi/',
  '/mulakat/yazi-isleri-muduru/',
  '/mulakat/infaz-koruma-memuru/',
];

test('fnd_a94953b3: 8 hiyerarşi üst dizini ve tüm kanonik profiller yol sözleşmesinde tanınır; geçersiz yollar reddedilir', () => {
  assert.equal(GYS_HIYERARSI_DIZINLERI.length, 8);
  for (const yol of GYS_HIYERARSI_DIZINLERI) {
    assert.equal(gysHiyerarsiDiziniMi(yol), true, yol);
    assert.equal(gysHiyerarsiDiziniMi(yol.slice(0, -1)), true, yol.slice(0, -1));
    assert.equal(gysAdaletYoluMu(yol), true, yol);
    assert.equal(gysKanonikProfilMi(yol), false, 'Hiyerarşi dizini profil olarak sayılmamalı: ' + yol);
  }
  assert.equal(gysAdaletYoluMu('/adalet-bakanligi/olmayan-dizin/'), false);
  assert.equal(gysAdaletYoluMu('/adalet-bakanligi/gys/merkez/yazi-isleri-muduru/'), false);
  assert.equal(gysAdaletYoluMu('/adalet-bakanligi/uds/tasra/yazi-isleri-muduru/'), false);
  assert.equal(gysEskiProfilHedefi('/sinav/yazi-isleri-muduru/yazi-isleri-muduru-ortak/yazi-isleri-muduru-ortak-anayasa/'),
    '/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/yazi-isleri-muduru-ortak/yazi-isleri-muduru-ortak-anayasa/');
});

test('fnd_a94953b3: Cloudflare Worker tüm hiyerarşi, unvan, kategori ve mülakat yollarını /gys-app kökenine eşler; 404 ana sayfaya yönlenmez', async () => {
  const orijinalFetch = globalThis.fetch;
  const orijinalCaches = globalThis.caches;
  globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
  const gidenler = [];
  globalThis.fetch = async (input, init) => {
    const req = input instanceof Request ? input : new Request(input, init);
    gidenler.push(req.url);
    if (req.url.startsWith('https://657.com.tr/gys-app/') || req.url.startsWith('https://657.com.tr/on-parmak-app/')) {
      return new Response('<html><h1>OK</h1></html>', { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
    }
    return new Response('Not Found', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } });
  };
  const ctx = { waitUntil() {} };
  try {
    // 1. Tüm kritik yollar (eğik çizgili -> 200 /gys-app/...; eğik çizgisiz -> 301 canonical)
    for (const yol of KRITIK_YOLLAR) {
      gidenler.length = 0;
      const r200 = await worker.fetch(new Request(SITE + yol, { method: 'GET' }), {}, ctx);
      assert.equal(r200.status, 200, `${yol} -> 200 dönmeli`);
      assert.equal(gidenler[0], `https://657.com.tr/gys-app${yol}`, `${yol} origin eşlemesi`);

      const r301 = await worker.fetch(new Request(SITE + yol.slice(0, -1) + '?kaynak=test', { method: 'GET' }), {}, ctx);
      assert.equal(r301.status, 301, `${yol.slice(0, -1)} -> 301 dönmeli`);
      assert.equal(r301.headers.get('location'), `${SITE}${yol}?kaynak=test`, `${yol} 301 hedefi`);
    }

    // 2. Geçersiz adresler 404 kalır (ana sayfaya yönlendirme yok)
    gidenler.length = 0;
    const r404 = await worker.fetch(new Request(`${SITE}/adalet-bakanligi/olmayan-unvan-xyz/`, { method: 'GET' }), {}, ctx);
    assert.equal(r404.status, 404);
    assert.equal(r404.headers.get('location'), null);

    // 3. On Parmak /duello/ canlı kuralı korunur
    gidenler.length = 0;
    const rDuello = await worker.fetch(new Request('https://onparmak.657.com.tr/duello/', { method: 'GET' }), {}, ctx);
    assert.equal(gidenler[0], 'https://657.com.tr/on-parmak-app/duello/');
    assert.equal(rDuello.status, 200);
  } finally {
    globalThis.fetch = orijinalFetch;
    globalThis.caches = orijinalCaches;
  }
});

test('fnd_a94953b3: derlenmiş dist/gys-app/sitemap.xml tüm <loc> kayıtları diskte var ve Worker ile eşleşir', async () => {
  const smPath = path.join(ROOT, 'dist', 'gys-app', 'sitemap.xml');
  if (!fs.existsSync(smPath)) return; // build öncesi saf birim koşusunda atla

  const xml = fs.readFileSync(smPath, 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length > 19000, `Beklenen >19000 sitemap loc, gelen: ${locs.length}`);
  assert.equal(locs.length, new Set(locs).size, 'Sitemap mükerrer <loc> içermemeli');

  // 1. Tüm sitemap kayıtları dist/gys-app içinde gerçek HTML dosyasıdır (0 eksik)
  const eksikler = [];
  for (const loc of locs) {
    const pathname = decodeURIComponent(new URL(loc).pathname);
    const dosya = path.join(ROOT, 'dist', 'gys-app', pathname.replace(/^\/+/, ''), 'index.html');
    if (!fs.existsSync(dosya)) eksikler.push(pathname);
  }
  assert.deepEqual(eksikler, [], `dist/gys-app içinde eksik sitemap sayfaları: ${eksikler.slice(0, 10).join(', ')}`);

  // 2. Tüm kritik yollar sitemap'te (veya canonical) ve HTML içeriği geçerli (soft404 değil)
  for (const yol of KRITIK_YOLLAR) {
    assert.ok(locs.includes(SITE + yol), `Sitemap eksik kritik yol: ${yol}`);
    const html = fs.readFileSync(path.join(ROOT, 'dist', 'gys-app', yol.replace(/^\/+/, ''), 'index.html'), 'utf8');
    assert.ok(html.includes(`rel="canonical" href="${SITE}${yol}"`), `Canonical uyumsuz: ${yol}`);
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? '';
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? '';
    assert.ok(h1.trim().length > 0, `H1 eksik: ${yol}`);
    assert.doesNotMatch(title + ' ' + h1, /Sayfa bulunamadı|\b404\b/i, `Soft-404 şüphesi: ${yol}`);
  }

  // 3. Sitemap'teki tüm non-/soru/ yolları + örnek /soru/ yolları Worker üzerinden 657.com.tr/gys-app'e eşlenir
  const nonSoru = locs.filter((u) => !new URL(u).pathname.startsWith('/soru/'));
  const soruOrnek = locs.filter((u) => new URL(u).pathname.startsWith('/soru/')).slice(0, 20);
  const orijinalFetch = globalThis.fetch;
  const orijinalCaches = globalThis.caches;
  globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
  globalThis.fetch = async (input, init) => {
    const req = input instanceof Request ? input : new Request(input, init);
    if (req.url.startsWith('https://657.com.tr/gys-app/')) {
      return new Response('', { status: 200, headers: { 'content-type': 'text/html' } });
    }
    return new Response('', { status: 404 });
  };
  try {
    const hataliWorker = [];
    for (const loc of [...nonSoru, ...soruOrnek]) {
      const r = await worker.fetch(new Request(loc, { method: 'HEAD' }), {}, { waitUntil() {} });
      if (r.status !== 200) hataliWorker.push(`${r.status} ${loc}`);
    }
    assert.deepEqual(hataliWorker, [], `Worker 200 vermeyen sitemap yolları: ${hataliWorker.slice(0, 10).join(', ')}`);
  } finally {
    globalThis.fetch = orijinalFetch;
    globalThis.caches = orijinalCaches;
  }
});
