import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import islevler from './gys-kalite-islevleri.json' with { type: 'json' };

const sayfalar = [
  ['ana', 'gys-app/index.astro', '/gys-app/'],
  ['canli-sinav', 'gys-app/canli-sinav/index.astro', '/gys-app/canli-sinav/'],
  ['ilanlar', 'gys-app/ilanlar/index.astro', '/gys-app/ilanlar/'],
  ['konu', 'gys-app/konu/[id].astro', '/gys-app/konu/5395-cocuk-koruma/'],
  ['konular', 'gys-app/konular/index.astro', '/gys-app/konular/'],
  ['mulakat-unvan', 'gys-app/mulakat/[unvan].astro', '/gys-app/mulakat/adli-destek-muduru/'],
  ['mulakat', 'gys-app/mulakat/index.astro', '/gys-app/mulakat/'],
  ['performans', 'gys-app/performans/index.astro', '/gys-app/performans/'],
  ['diger-bakanlik-ortak', 'gys-app/sinav/diger-bakanlik-ortak/index.astro', '/gys-app/sinav/diger-bakanlik-ortak/'],
  ['diger-kurumlar', 'gys-app/sinav/diger-kurumlar/[id].astro', '/gys-app/sinav/diger-kurumlar/sgk-2027/'],
  ['meb-sube-sef', 'gys-app/sinav/meb-sube-sef/index.astro', '/gys-app/sinav/meb-sube-sef/'],
  ['ogretmenlik-kariyer', 'gys-app/sinav/ogretmenlik-kariyer-basamaklari/index.astro', '/gys-app/sinav/ogretmenlik-kariyer-basamaklari/'],
  ['saglik-gys-unvan', 'gys-app/sinav/saglik-gys-unvan/index.astro', '/gys-app/sinav/saglik-gys-unvan/'],
  ['sinav-profil', 'gys-app/adalet-bakanligi/[...profil].astro', '/gys-app/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/'],
  ['sinavlar', 'gys-app/sinavlar/index.astro', '/gys-app/sinavlar/'],
  ['soru', 'gys-app/soru/[id].astro', '/gys-app/soru/eh-adl-05096/'],
  ['sorular', 'gys-app/sorular/index.astro', '/gys-app/sorular/'],
  ['studyo', 'gys-app/studyo/index.astro', '/gys-app/studyo/'],
  ['yonlendirme', 'gys/index.astro', '/gys/'],
];

const metinler = [
  ['robotlar', 'gys-app/robots.txt.ts', '/gys-app/robots.txt', /text\/plain/i],
  ['site-haritasi', 'gys-app/sitemap.xml.ts', '/gys-app/sitemap.xml', /(?:application|text)\/xml/i],
] as const;

const veriler = [
  ['agac', 'veri/gys-agac.json.ts', '/veri/gys-agac.json'],
  ['arama', 'veri/gys-arama/[ders].json.ts', '/veri/gys-arama/ders-2577.json'],
  ['belge', 'veri/gys-belge.json.ts', '/veri/gys-belge.json'],
  ['etkin-surum', 'veri/gys-etkin-surum.json.ts', '/veri/gys-etkin-surum.json'],
  ['havuz-dizini', 'veri/gys-havuz/[parca].json.ts', '/veri/gys-havuz/kimlik.json'],
  ['mulakat-verisi', 'veri/gys-mulakat.json.ts', '/veri/gys-mulakat.json'],
  ['servis-kayitlari', 'veri/gys-servis-kayitlari.json.ts', '/veri/gys-servis-kayitlari.json'],
  ['secim-adlari', 'veri/gys-secim-adlari.json.ts', '/veri/gys-secim-adlari.json'],
  ['tam-havuz', 'veri/gys-soru-havuzu.json.ts', '/veri/gys-soru-havuzu.json'],
];

const gelistirmeRotalari = [
  ['gelistirme-sinav', 'sinav/[...yol].astro', '/sinav/yazi-isleri-muduru/', '/gys-app/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/', 301],
  ['gelistirme-sinavlar', 'sinavlar/[...yol].astro', '/sinavlar/', '/gys-app/sinavlar/'],
];

const rotalar = [
  ...sayfalar.map(([id, kaynak, yol]) => ({ id, kaynak, yol, mime: /text\/html/i })),
  ...metinler.map(([id, kaynak, yol, mime]) => ({ id, kaynak, yol, mime })),
  ...veriler.map(([id, kaynak, yol]) => ({ id, kaynak, yol, mime: /application\/json/i })),
];

test('GYS-ENV-ROTA · kaynakta bulunan GYS rota aileleri envanterde yer alır', () => {
  const kaynaklar = readdirSync(new URL('../src/pages/', import.meta.url), {
    recursive: true, encoding: 'utf8',
  }).map(yol => yol.replaceAll('\\', '/'));
  const kayitlar = [...rotalar.map(rota => rota.kaynak), ...gelistirmeRotalari.map(([, kaynak]) => kaynak), 'gys-app/sinav/[...yol].astro'];
  const uygulamaRotalari = kaynaklar.filter((yol) => /\.(astro|ts)$/.test(yol) &&
    (yol.startsWith('gys-app/') || yol.startsWith('gys/') || yol.startsWith('veri/gys-') ||
      yol === 'sinav/[...yol].astro' || yol === 'sinavlar/[...yol].astro'));
  expect(kayitlar.sort()).toEqual(uygulamaRotalari.sort());
});

test('GYS-ENV-PANEL · ana uygulamanın panelleri işlev envanterine bağlıdır', () => {
  const sayfa = readFileSync(new URL('../src/components/GysSayfa.astro', import.meta.url), 'utf8');
  const paneller = [...new Set([...sayfa.matchAll(/data-gys-panel="([a-z]+)"/g)].map((eslesme) => eslesme[1]))];
  expect(islevler.flatMap(({ panel }) => panel ? [panel] : []).sort()).toEqual(paneller.sort());
});

test('GYS-ENV-ONIZLEME · GYS gezinmesi derlenmiş alt alan yoluna gider', async ({ request, baseURL }, testInfo) => {
  test.skip(process.env.GYS_QA_BUILD !== '1', 'Derlenmiş önizleme gerekli.');
  const yol = '/soru/c25-gys1-6-resmi/?form=A';
  const hedef = '/gys-app' + yol;
  const referer = new URL('/gys-app/soru/c25-gys1-6/', baseURL).href;
  const yanit = await request.get(yol, { headers: { referer }, maxRedirects: 0 });
  await testInfo.attach('rota-kaniti', { contentType: 'application/json', body: JSON.stringify({
    id: 'onizleme-gezinme', yol, beklenen: { http: 302, hedef },
    gozlenen: { http: yanit.status(), hedef: yanit.headers().location },
  }) });
  expect(yanit.status()).toBe(302);
  expect(yanit.headers().location).toBe(hedef);
});

for (const { id, kaynak, yol, mime } of rotalar) {
  test(`GYS-ROTA-${id} · ${yol}`, async ({ request }, testInfo) => {
    const yanit = await request.get(yol, { maxRedirects: 0 });
    const contentType = yanit.headers()['content-type'] ?? '';
    await testInfo.attach('rota-kaniti', { contentType: 'application/json', body: JSON.stringify({
      id, kaynak, yol, beklenen: { http: 200, mime: mime.source }, gozlenen: { http: yanit.status(), mime: contentType },
    }) });
    expect(yanit.status()).toBe(200);
    expect(contentType).toMatch(mime);
    const metin = await yanit.text();
    expect(metin.trim().length).toBeGreaterThan(10);
    if (mime.source.includes('json')) expect(metin.trimStart()[0]).toMatch(/^[\[{]$/);
    if (id === 'yonlendirme') expect(metin).toContain('https://gys.657.com.tr/');
  });
}

for (const [id, kaynak, yol, hedef, kod] of gelistirmeRotalari) {
  test(`GYS-ROTA-${id} · ${yol}`, async ({ request }, testInfo) => {
    const derlenmis = process.env.GYS_QA_BUILD === '1';
    const beklenen = derlenmis ? 404 : Number(kod ?? 302);
    const yanit = await request.get(yol, { maxRedirects: 0 });
    await testInfo.attach('rota-kaniti', { contentType: 'application/json', body: JSON.stringify({
      id, kaynak, yol, beklenen: { http: beklenen }, gozlenen: { http: yanit.status(), hedef: yanit.headers().location },
    }) });
    expect(yanit.status()).toBe(beklenen);
    if (!derlenmis) expect(yanit.headers().location).toBe(hedef);
  });
}
