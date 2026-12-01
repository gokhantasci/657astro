import { test, expect } from '@playwright/test';
import { gunesGunHesapla } from '../src/lib/gunes-saatleri';

test('güneş saatleri motoru UYAP yaz saati geçişleriyle eşleşir', () => {
  const mart28 = gunesGunHesapla(40.1309, 33.0865, 2015, 3, 28);
  const mart29 = gunesGunHesapla(40.1309, 33.0865, 2015, 3, 29);
  expect(mart28.dogus).toBe('05:38');
  expect(mart28.batis).toBe('18:07');
  expect(mart28.yazSaati.saatDilimi).toBe('UTC+2');
  expect(mart28.geceBaslangic).toBe('19:07');
  expect(mart28.geceBitis).toBe('04:38');

  expect(mart29.dogus).toBe('06:37');
  expect(mart29.batis).toBe('19:08');
  expect(mart29.yazSaati.saatDilimi).toBe('UTC+3');
  expect(mart29.geceBaslangic).toBe('20:08');
  expect(mart29.geceBitis).toBe('05:37');

  const ekim25 = gunesGunHesapla(40.1309, 33.0865, 2015, 10, 25);
  expect(ekim25.yazSaati.saatDilimi).toBe('UTC+2');

  const guncel = gunesGunHesapla(37.0029, 35.3194, 2026, 12, 1);
  expect(guncel.yazSaati.surekliUtc3).toBe(true);
});

test('güneş doğuş-batış arayüzü il, ilçe, tarih ve yaz saati penceresiyle çalışır', async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/gunes-dogus-batis-saatleri/');
    await page.locator('#gb-il').selectOption('ankara');
    await page.locator('#gb-ilce').selectOption('akyurt');
    await page.locator('#gb-tarih').fill('2015-03-29');

    await expect(page.locator('[data-gb-dogus]')).toHaveText('06:37');
    await expect(page.locator('[data-gb-batis]')).toHaveText('19:08');
    await expect(page.locator('[data-gb-gece]')).toHaveText('20:08 – 05:37');
    await expect(page.locator('[data-gb-saat-dilimi]')).toContainText('UTC+3');
    await expect(page.locator('.gb-satir-secili')).toContainText('29.03.2015');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }

  await page.locator('[data-gb-dst-ac]').click();
  const dialog = page.locator('[data-gb-dst-dialog]');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('25.03.1990');
  await expect(dialog).toContainText('29.03.2015');
  await page.locator('[data-gb-dst-kapat]').click();
  await expect(dialog).toBeHidden();
});

test('sakarya adapazarı sorgu tablosu masaüstü ve mobilde düzgün hizalanır, 4. sütun sıkışmaz', async ({ page }) => {
  const url = '/gunes-dogus-batis-saatleri/?il=sakarya&tarih=2026-12-01&ilce=adapazari';

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);

  await expect(page.locator('[data-gb-konum-baslik]')).toContainText('Sakarya / Adapazarı');
  await expect(page.locator('[data-gb-konum-baslik]')).toContainText('01.12.2026');
  await expect(page.locator('[data-gb-gun-sayisi]')).toHaveText('31 gün');
  await expect(page.locator('.gb-satir-secili')).toContainText('01.12.2026');

  const masaOlcum = await page.evaluate(() => {
    const kap = document.querySelector<HTMLElement>('.gb-tablo-kap')!;
    const sutunGenislikleri = Array.from(document.querySelectorAll<HTMLElement>('.gb-tablo thead th')).map(
      (th) => th.getBoundingClientRect().width,
    );
    return {
      kapScroll: kap.scrollWidth,
      kapClient: kap.clientWidth,
      sutunGenislikleri,
    };
  });
  expect(masaOlcum.kapScroll).toBeLessThanOrEqual(masaOlcum.kapClient + 1);
  expect(masaOlcum.sutunGenislikleri).toHaveLength(6);
  for (const w of masaOlcum.sutunGenislikleri) {
    expect(w, `masaüstü sütun genişlikleri=${masaOlcum.sutunGenislikleri.join(',')}`).toBeGreaterThanOrEqual(85);
  }

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  const mobilOlcum = await page.evaluate(() => {
    const kap = document.querySelector<HTMLElement>('.gb-tablo-kap')!;
    const thead = document.querySelector<HTMLElement>('.gb-tablo thead')!;
    const tds = Array.from(document.querySelectorAll<HTMLElement>('.gb-tablo tbody tr:first-child td'));
    return {
      theadDisplay: getComputedStyle(thead).display,
      etiketsizSayisi: tds.filter((td) => !td.getAttribute('data-etiket')).length,
      tdSayisi: tds.length,
      kapTasma: kap.scrollWidth - kap.clientWidth,
      sayfaTasma: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  expect(mobilOlcum.theadDisplay).toBe('none');
  expect(mobilOlcum.tdSayisi).toBe(5);
  expect(mobilOlcum.etiketsizSayisi).toBe(0);
  expect(mobilOlcum.kapTasma).toBeLessThanOrEqual(1);
  expect(mobilOlcum.sayfaTasma).toBeLessThanOrEqual(1);
});

test('sakarya adapazarı sorgusunda ve seçim değişiminde kullanım sayacı POST ile artar', async ({ page }) => {
  let kullanimSayisi = 10;
  const gonderilenTurler: string[] = [];

  await page.route('**/_657-servis/api/hesaplama*', async (route) => {
    const req = route.request();
    if (req.method() === 'POST') {
      const body = req.postDataJSON() as { tur?: string };
      if (body.tur) gonderilenTurler.push(body.tur);
      kullanimSayisi += 1;
    }
    const base = {
      bugun: kullanimSayisi,
      buHafta: kullanimSayisi,
      buYil: kullanimSayisi,
      toplam: kullanimSayisi,
    };
    const yanit = {
      baslangic: '2026-11-05T00:00:00Z',
      toplam: kullanimSayisi,
      sayaclar: Object.fromEntries(
        ['maas', 'enflasyon', 'kesinlesme', 'yargilama', 'gunes-dogus-batis'].map((k) => [k, base]),
      ),
    };
    await route.fulfill({ contentType: 'application/json', body: JSON.stringify(yanit) });
  });

  await page.goto('/gunes-dogus-batis-saatleri/?il=sakarya&tarih=2026-12-01&ilce=adapazari');
  const sayac = page.locator('[data-hesap-sayaci="gunes-dogus-batis"]');
  await expect(sayac).toBeVisible();
  await expect.poll(() => gonderilenTurler.length).toBe(1);
  expect(gonderilenTurler[0]).toBe('gunes-dogus-batis');
  await expect(sayac.locator('[data-sayac-toplam]')).toHaveText('11');

  await page.locator('#gb-tarih').fill('2026-12-15');
  await expect.poll(() => gonderilenTurler.length).toBe(2);
  await expect(sayac.locator('[data-sayac-toplam]')).toHaveText('12');
});
