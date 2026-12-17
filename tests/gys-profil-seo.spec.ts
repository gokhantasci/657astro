import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import worker from '../cloudflare/alt-alan-hizlandir.js';
import { GYS_HIYERARSI_DIZINLERI, gysEskiProfilHedefi, gysHiyerarsiDiziniMi, gysProfilKapsami, gysProfilYolu } from '../src/lib/gys-profil-yolu.mjs';
import { pgmSinavKayitlari, sinavKimligi } from '../src/lib/gys-sinav-kaydi';
import { type GysAgacDugum } from '../src/lib/gys-motor';
import mufredat from '../src/data/gys-mufredat.json' with { type: 'json' };

const { kok } = JSON.parse(readFileSync(new URL('../src/data/gys-agac.json', import.meta.url), 'utf8')) as { kok: GysAgacDugum };
const { pgmIlanlari, kaynaklar } = JSON.parse(readFileSync(new URL('../src/data/gys-sinav-kayitlari.json', import.meta.url), 'utf8')) as {
  pgmIlanlari: { gys: string; uds: string }; kaynaklar: { id: string; url: string }[];
};
const profiller = pgmSinavKayitlari(kok, pgmIlanlari);
const gys = '/gys-app';
const site = 'https://gys.657.com.tr';
const ornek = '/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/';
const derin = 'yazi-isleri-muduru-alan/yim-tebligat/';

test('GYS-SEO · 22 resmî PGM profilinin canonical yolu, kaynağı, kimliği ve soruları', async ({ request }) => {
  test.setTimeout(120_000);
  expect(profiller).toHaveLength(22);
  expect(new Set(profiller.map(sinavKimligi)).size).toBe(22);
  const kanonikler = new Set<string>();
  const basliklar = new Set<string>();
  for (const profil of profiller) {
    const yol = gysProfilYolu(profil.unvan);
    expect(gysProfilKapsami(profil.unvan), profil.unvan).toBeTruthy();
    expect(kanonikler.has(yol)).toBe(false);
    kanonikler.add(yol);
    const eski = await request.get(gys + '/sinav/' + profil.unvan + '/?test=eski-adres', { maxRedirects: 0 });
    expect(eski.status(), profil.unvan).toBe(301);
    expect(eski.headers().location).toBe(gys + yol + '?test=eski-adres');
    const yanit = await request.get(gys + yol, { maxRedirects: 0 });
    expect(yanit.status(), yol).toBe(200);
    const html = await yanit.text();
    const ilan = kaynaklar.find(({ id }) => id === profil.kaynakIds[0]);
    expect(html).toContain('rel="canonical" href="' + site + yol + '"');
    const baslik = html.match(/<title>([^<]+)<\/title>/)?.[1];
    expect(baslik, profil.unvan).toBeTruthy();
    expect(basliklar.has(baslik!), profil.unvan).toBe(false);
    basliklar.add(baslik!);
    expect(html).toContain('data-gys-profil-kimligi');
    expect(html).toContain('datetime="2025-11-30"');
    expect(html).toContain('href="' + ilan?.url + '"');
    expect(html).toContain(String(profil.soru) + ' soru');
    expect(html).toContain(String(profil.sureDk) + ' dakika');
    expect(html).toMatch(/Havuzda [\d.]+ soru var|henüz soru eklenmedi/);
    expect(html).toContain('Bu sınavla çalış');
    expect(html).not.toContain('content="noindex, follow"');
  }
});

test.describe('GYS profili mobil ve SSR', () => {
  test.use({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  test('GYS-SEO · Yazı İşleri Müdürlüğü mobil profili ve Tebligat derin bağlantısı', async ({ page, request }) => {
    const eski = await request.get(gys + '/sinav/yazi-isleri-muduru/' + derin + '?src=eski', { maxRedirects: 0 });
    expect(eski.status()).toBe(301);
    expect(eski.headers().location).toBe(gys + ornek + derin + '?src=eski');
    const hedef = await request.get(eski.headers().location, { maxRedirects: 0 });
    expect(hedef.status()).toBe(200);
    expect(await hedef.text()).toContain('href="' + site + ornek + derin + '"');
    await page.goto(gys + ornek);
    await expect(page.getByRole('heading', { level: 1, name: 'Yazı İşleri Müdürü' })).toBeVisible();
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', site + ornek);
    await expect(page.locator('nav[aria-label=Konum] [aria-current=page]')).toHaveText('Yazı İşleri Müdürü');
    // İlan ayrıntısı kapalı bölümdedir; betik olmadan da açılır.
    await page.locator('summary', { hasText: 'Resmî ilan ve sınav takvimi' }).click();
    const bolum = page.getByRole('region', { name: 'Resmî ilan ve sınav takvimi' });
    await expect(bolum).toContainText('80 soru');
    await expect(bolum).toContainText('100 dakika');
    await expect(bolum.getByRole('list', { name: 'Resmî soru dağılımı' })).toContainText('32 soru');
    await expect(bolum.getByRole('list', { name: 'Resmî soru dağılımı' })).toContainText('48 soru');
    for (const tarih of ['2025-12-30', '2026-01-21', '2026-02-02', '2026-02-27', '2026-04-17', '2026-05-12']) {
      await expect(bolum.locator('time[datetime="' + tarih + '"]')).toBeVisible();
    }
    await expect(bolum).toContainText('doğrulanmış bir tarih açıklanmadı');
    const konuDizini = bolum.getByText(/Uygulamadaki mevzuat konu dizini/);
    await expect(konuDizini.locator('time')).toHaveAttribute('datetime', mufredat.guncelleme);
    await expect(bolum.getByRole('link', { name: 'Bu sınavla çalış' })).toHaveAttribute('href', /secim=yazi-isleri-muduru/);
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    const veriler = jsonLd.flatMap((satir) => JSON.parse(satir));
    const konum = veriler.find(({ '@type': tur }) => tur === 'BreadcrumbList');
    expect(konum.itemListElement.at(-1).item).toBe(site + ornek);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

test('GYS-SEO · sitemap her canonical profili ve alt kategoriyi tek kayıtla içerir', async ({ request }) => {
  test.setTimeout(180_000);
  const yanit = await request.get(gys + '/sitemap.xml');
  expect(yanit.status()).toBe(200);
  const xml = await yanit.text();
  const adresler = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(adresler.length).toBe(new Set(adresler).size);
  expect(adresler.some((adres) => gysEskiProfilHedefi(new URL(adres).pathname))).toBe(false);
  expect(adresler).not.toContain(site + '/performans/');
  expect(adresler).not.toContain(site + '/studyo/');
  expect(adresler.every((adres) => new URL(adres).origin === site && !new URL(adres).search)).toBe(true);
  expect(xml).toContain('<loc>' + site + ornek + '</loc><lastmod>2026-12-15</lastmod>');
  const adaletYollari = adresler.filter((adres) => adres.startsWith(site + '/adalet-bakanligi/'));
  const hiyerarsiYollari = adaletYollari.filter((adres) => gysHiyerarsiDiziniMi(new URL(adres).pathname));
  const kanonikler = adaletYollari.filter((adres) => !gysHiyerarsiDiziniMi(new URL(adres).pathname));
  expect(hiyerarsiYollari).toHaveLength(GYS_HIYERARSI_DIZINLERI.length);
  expect(kanonikler.length).toBeGreaterThan(22);
  for (const adres of hiyerarsiYollari) {
    const yol = new URL(adres).pathname;
    const sayfa = await request.get(gys + yol, { maxRedirects: 0 });
    expect(sayfa.status(), adres).toBe(200);
    const html = await sayfa.text();
    expect(html).toContain('rel="canonical" href="' + adres + '"');
    expect(html).not.toContain('content="noindex, follow"');
    expect(html).toContain('<h1');
    await sayfa.dispose();
  }
  for (let i = 0; i < kanonikler.length; i += 8) {
    await Promise.all(kanonikler.slice(i, i + 8).map(async (adres) => {
      const yol = new URL(adres).pathname;
      const eskiYol = '/sinav/' + yol.split('/').slice(4).join('/');
      const eski = await request.get(gys + eskiYol + '?src=arsiv', { maxRedirects: 0 });
      expect(eski.status(), eskiYol).toBe(301);
      expect(eski.headers().location).toBe(gys + yol + '?src=arsiv');
      await eski.dispose();
      const sayfa = await request.get(gys + yol, { maxRedirects: 0 });
      expect(sayfa.status(), adres).toBe(200);
      const html = await sayfa.text();
      expect(html).toContain('rel="canonical" href="' + adres + '"');
      expect(html).not.toContain('content="noindex, follow"');
      await sayfa.dispose();
    }));
  }
  for (const yol of ['/performans/', '/studyo/']) {
    expect(await (await request.get(gys + yol)).text()).toContain('content="noindex, follow"');
  }
  expect((await request.get(gys + '/?secim=yazi-isleri-muduru&baslat=1')).headers()['x-robots-tag']).toBe('noindex, follow');
});

test('GYS-SEO · kenarda eski URL doğrudan 301 ve ada göre kapsam ayrımı', async () => {
  expect(gysProfilYolu('sube-muduru-merkez')).toContain('/merkez/');
  expect(gysProfilYolu('uds-muhendis-elektrik-elektronik')).toContain('/merkez-tasra/');
  expect(gysEskiProfilHedefi('/sinav/baska-uygulama/')).toBeNull();
  for (const method of ['GET', 'HEAD']) {
    const yanit = await worker.fetch(new Request(site + '/sinav/yazi-isleri-muduru/' + derin + '?src=eski', { method }), {}, {
      waitUntil() { throw new Error('301 için upstream veya cache yazımı beklenmez'); },
    });
    expect(yanit.status).toBe(301);
    expect(yanit.headers.get('location')).toBe(site + ornek + derin + '?src=eski');
  }
  for (const yol of ['/sinav/yazi-isleri-muduru', ornek.slice(0, -1), '/adalet-bakanligi', '/adalet-bakanligi/gys', '/adalet-bakanligi/gys/tasra']) {
    const yanit = await worker.fetch(new Request(site + yol + '?src=eski'), {}, {});
    expect(yanit.status, yol).toBe(301);
    const beklenen = yol.startsWith('/sinav/') ? ornek : (yol.endsWith('/') ? yol : yol + '/');
    expect(yanit.headers.get('location'), yol).toBe(site + beklenen + '?src=eski');
  }

  const orijinalFetch = globalThis.fetch;
  const kaynakIstekleri: Request[] = [];
  globalThis.fetch = async (adres, secenekler) => {
    const istek = new Request(adres, secenekler);
    kaynakIstekleri.push(istek);
    return new Response(null, { headers: { 'content-type': 'text/html' } });
  };
  try {
    const ctx = { waitUntil() { throw new Error('Bu istekler önbelleğe alınmaz'); } };
    const kanonik = await worker.fetch(new Request(site + ornek, { method: 'HEAD' }), {}, ctx);
    expect(kanonik.status).toBe(200);
    expect(kaynakIstekleri[0].url).toBe('https://657.com.tr' + gys + ornek);
    expect(kaynakIstekleri[0].method).toBe('HEAD');
    const secim = '?secim=yazi-isleri-muduru&baslat=1';
    const kisisel = await worker.fetch(new Request(site + '/' + secim), {}, ctx);
    expect(kisisel.headers.get('x-robots-tag')).toBe('noindex, follow');
    expect(kisisel.headers.get('cache-control')).toBe('no-store');
    expect(kaynakIstekleri[1].url).toBe('https://657.com.tr' + gys + '/' + secim);
  } finally {
    globalThis.fetch = orijinalFetch;
  }
});
