import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import agac from '../src/data/gys-agac.json' with { type: 'json' };
import memurSorulari from '../src/data/gys-sorular-eh-657.json' with { type: 'json' };
import parti9 from '../src/data/gys-sorular-parti9.json' with { type: 'json' };
import parti15 from '../src/data/gys-sorular-parti15.json' with { type: 'json' };
import iyukSorulari from '../src/data/gys-sorular-sorutxt-parti3.json' with { type: 'json' };
import sureler from '../src/data/gys-sureler.json' with { type: 'json' };
import { GYS_ILAN_TARIHI, surelerTablosuHtml, surelerTariheGore } from '../src/lib/gys-belge-uretici';
import { dugumSorulari, soruyuHazirla, type GysAgacDugum, type GysSoru } from '../src/lib/gys-motor';

const adaylar = ['p15-uds-sc-001', 'p15-uds-ped-001'];
const sozlesme = [...memurSorulari, ...parti9] as GysSoru[];
const baglam = { kategoriAd: 'Çocuk hukukuna ilişkin mevzuat', kategoriYol: 'ÜDS → Çocuk hukuku' };

test('657 m. 4/C mülga statüsünü çalışma motoru doğru kabul etmez', () => {
  const birlesik = sozlesme.find((q) => q.id === 'eh-adl-05096')!;
  const tek = sozlesme.find((q) => q.id === 'p9-657-001')!;
  expect(birlesik.dogru).toEqual(['Yalnız I ve II']);
  expect(tek.dogru).toEqual(['Memurlar', 'Sözleşmeli personel', 'İşçiler']);
  expect(tek.yanlis.some((s) => /4\/C kapsamındaki geçici personel/i.test(s))).toBe(true);
  for (const q of [birlesik, tek]) {
    for (const rastgele of [0.05, 0.33, 0.65, 0.95]) {
      const hazir = soruyuHazirla(q, 'klasik', () => rastgele);
      expect(hazir.siklar).toHaveLength(5);
      expect(hazir.siklar.filter((s) => s.dogru)).toHaveLength(1);
      expect(q.dogru).toContain(hazir.siklar.find((s) => s.dogru)?.metin);
    }
  }
});

test('İYUK m. 10 koşullu geç cevap ile m. 11 kalan süreyi ayırır', () => {
  const q = iyukSorulari.find((s) => s.id === 'st-p3-022')!;
  expect(q.dogru).toEqual(expect.arrayContaining([
    expect.stringMatching(/hiç dava açılmamış veya dava süreden reddedilmişse.*tebliğinden itibaren altmış gün/),
    expect.stringMatching(/11\. maddeye göre.*kalan 40 gün/),
  ]));
  expect(q.yanlis).toEqual(expect.arrayContaining([
    expect.stringMatching(/görülmekte olan dava/),
    expect.stringMatching(/esastan reddedilmiş/),
  ]));
});

test('doğrulanmış iki ÇKK sorusu yalnız Ek-2/F, G ve H çocuk hukuku yapraklarına bağlanır', () => {
  const sorular = (parti15 as GysSoru[]).filter((q) => adaylar.includes(q.id));
  const kok = agac.kok as GysAgacDugum;
  const unvanlar = kok.cocuklar!.flatMap((kurum) => kurum.cocuklar!.flatMap((sinav) => sinav.cocuklar!));
  const kapsam = unvanlar.filter((unvan) => dugumSorulari(unvan, sorular).length > 0);
  expect(kapsam.map((unvan) => unvan.id).sort()).toEqual(['uds-pedagog', 'uds-psikolog', 'uds-sosyal-calismaci']);
  for (const unvan of kapsam) {
    const yaprak = unvan.cocuklar!.flatMap((grup) => grup.cocuklar!).find((d) => d.id.endsWith('k11-cocuk-hukukuna-iliskin-mevzuat'))!;
    expect(yaprak.soruKotasi).toBe(5);
    expect(dugumSorulari(yaprak, sorular).map((s) => s.id).sort()).toEqual([...adaylar].sort());
  }
});

test('5395 m. 9/4-5 süreleri ancak 18 Ağustos 2026 ve sonrası sürümlerde görünür', () => {
  const kayitlar = sureler.filter((s) => s.kanun === '5395' && s.id.startsWith('sur-5395-9'));
  const ilan = surelerTariheGore(kayitlar, GYS_ILAN_TARIHI);
  const once = surelerTariheGore(kayitlar, '2026-08-17');
  const yururluk = surelerTariheGore(kayitlar, '2026-08-18');
  expect(ilan.map((s) => s.id)).toEqual(['sur-5395-9']);
  expect(once).toEqual(ilan);
  expect(yururluk.slice(1).map(({ sure }) => sure)).toEqual(['24', '24', '48', '48']);
  expect(surelerTablosuHtml(kayitlar, baglam)).not.toContain('7593');
  const guncel = surelerTablosuHtml(kayitlar, { ...baglam, mevzuatTarihi: '2026-08-18', surumNotu: '18.08.2026 itibarıyla güncel süreler' });
  expect(guncel).toContain('7593 m. 10 ve 16/b');
  expect(guncel).toContain('Sürüm: 18.08.2026 itibarıyla güncel süreler');
  expect(guncel).not.toContain('PGM İlanı');
});

test('elkoyma ve teknik takip süreleri, norm ve işlem bazında ayrı kayıtlardır', () => {
  const elkoyma = sureler.filter((s) => /^sur-oto-5271-m127-[12]$/.test(s.id));
  expect(elkoyma.map(({ sure }) => sure)).toEqual(['24', '48']);
  expect(elkoyma.every((s) => !s.pasif && s.madde.includes('127/3'))).toBe(true);
  expect(elkoyma[1].istisna).toContain('kendiliğinden kalkar');
  const takip = sureler.filter((s) => s.id.startsWith('sur-6284-teknik-'));
  expect(takip.map(({ sure }) => sure)).toEqual(['15', '15', '10', 'En az 7', '5']);
  expect(takip.every((s) => s.mevzuatUrl?.startsWith('https://magdur.adalet.gov.tr/'))).toBe(true);
});

test('ÖSYM aday erişimi, açık kitapçık ve planlanan sonuç tarihi ayrı gösterilir', async ({ page }) => {
  await page.goto('/gys-app/performans/');
  const duyuru = page.getByRole('complementary', { name: '2026-İcra · ÖSYM aday duyurusu' });
  await expect(duyuru.locator('time').nth(0)).toHaveAttribute('datetime', '2026-12-15T23:59:00+03:00');
  await expect(duyuru.getByRole('link', { name: 'ÖSYM AİS' })).toHaveAttribute('href', 'https://ais.osym.gov.tr/IslemTakvimi');
  await expect(duyuru.locator('time').nth(1)).toHaveAttribute('datetime', '2026-12-25');
  await expect(duyuru).toContainText('planlanıyor');
  await page.goto('/gys-app/sorular/');
  const arsiv = page.locator('#resmi-kitapciklar details').filter({ has: page.locator('time[datetime="2026-12-05"]') });
  await arsiv.locator('summary').click();
  await expect(arsiv.getByRole('link', { name: /%10 kitapçık/ })).toHaveAttribute('href', /^https:\/\/dokuman\.osym\.gov\.tr\/.*\.pdf$/);
});

test('güncel 657 anahtarı tekil soru görünümünde ve JSON-LD verisinde aynı', async ({ page }) => {
  await page.goto('/gys-app/soru/eh-adl-05096/');
  await page.getByText('Cevabı ve açıklamayı göster').click();
  await expect(page.locator('.gys-cevap__ic')).toContainText('Yalnız I ve II');
  const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(jsonLd.join('\n')).toContain('"text":"Yalnız I ve II"');
});

test('yönetmelik dayanağı soru sayfası ve yapılandırılmış veride aynı kaynağa gider', async ({ page }) => {
  await page.goto('/gys-app/soru/eh-adl-6284tt-det-0001/');
  await page.getByText('Cevabı ve açıklamayı göster').click();
  const kaynak = page.locator('.gys-cevap__ic a');
  await expect(kaynak).toHaveAttribute('href', /^https:\/\/magdur\.adalet\.gov\.tr\/.*#page=178$/);
  await expect(page.locator('.gys-cevap__ic')).toContainText('Teknik Takip Yönetmeliği m. 20/3');
  const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(jsonLd.join('\n')).toContain('"name":"6284 Teknik Takip Yönetmeliği m. 20/3"');
  expect(jsonLd.join('\n')).toContain(await kaynak.getAttribute('href'));
});

test('iki karma soru, ayrı hükümleri tek doğru ve dört farklı çeldiriciyle eşler', () => {
  const veri = JSON.parse(readFileSync(new URL('../src/data/gys-sorular-eh-magdur-aile.json', import.meta.url), 'utf8')) as GysSoru[];
  const kayitlar = ['eh-adl-6284tt-det-0180', 'eh-adl-63cbk-det-0180'].map((id) => veri.find((q) => q.id === id)!);
  expect(kayitlar.map((q) => q.maddeler!.map((m) => m.madde))).toEqual([['6', '20'], ['6', '16']]);
  for (const q of kayitlar) {
    expect(q.dogru).toHaveLength(1);
    expect(q.yanlis).toHaveLength(4);
    expect(new Set([...q.dogru, ...q.yanlis]).size).toBe(5);
  }
});
