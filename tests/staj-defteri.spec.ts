import { test, expect } from '@playwright/test';
import { unzipSync, strFromU8 } from 'fflate';
import { readFile } from 'node:fs/promises';

function cellText(xml: string, ref: string): string {
  const m = xml.match(new RegExp(`<c\\b[^>]*\\br="${ref}"(?:[^>/]|/(?!>))*(/>|>([\\s\\S]*?)</c>)`));
  if (!m || m[1] === '/>' || !m[2]) return '';
  return m[2].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

function cellAttr(xml: string, ref: string, attr: string): string {
  const m = xml.match(new RegExp(`<c\\b[^>]*\\br="${ref}"[^>]*>`));
  if (!m) return '';
  const am = m[0].match(new RegExp(`\\b${attr}="([^"]*)"`));
  return am ? am[1] : '';
}

test('staj defteri: 3-alanlı planlama, şablon senkronu, tatil hesabı ve Excel çıktısı', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text());
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/staj-defteri/', { waitUntil: 'networkidle' });

  // Şablon metinleri açık gelmeli; stajyer formunda ad, doğum, telefon ve başlama tarihi yer almalı
  await expect(page.locator('[data-staj-sablon-panel]')).toBeVisible();
  const formInputs = page.locator('[data-staj-form] input:not([aria-hidden="true"])');
  await expect(formInputs).toHaveCount(4);
  await expect(page.locator('[data-staj-edit-sablon]')).toBeHidden();

  // 26.10.2026 - 5 gün (28 Ekim yarım gün, 29 Ekim tam gün)
  await page.locator('[data-staj-ad]').fill('Test Stajyer');
  const tarihGirdisi = page.getByRole('textbox', { name: 'Başlama tarihi' });
  await tarihGirdisi.fill('26.10.2026');
  await tarihGirdisi.press('Tab');
  await page.locator('[data-staj-sure]').fill('5');

  await expect(page.locator('[data-staj-onizleme]')).toContainText('26/10/2026 – 30/10/2026 (5 gün)');
  await expect(page.locator('[data-staj-onizleme]')).toContainText('1 tam gün tatil');
  await expect(page.locator('[data-staj-onizleme]')).toContainText('1 yarım gün tatil');

  await page.locator('[data-staj-kaydet]').click();
  await expect(page.locator('.staj-satir')).toHaveCount(1);

  // Şablon metinlerini düzenleyip tüm kayıtlara uygula (panel zaten açık)
  await expect(page.locator('[data-staj-sablon-panel]')).toBeVisible();
  await page.locator('[data-sablon="birimAdi"]').fill('Sakarya 2. Asliye Ceza Mahkemesi');
  await page.locator('[data-sablon="amirUnvan"]').fill('Hâkim');
  await page.locator('[data-sablon="amirAdSoyad"]').fill('Örnek Hâkim');
  await page.locator('[data-sablon="amirSicilNo"]').fill('12345');
  await page.locator('[data-staj-sablon-tumune]').click();

  await expect(page.locator('.staj-satir')).toContainText('Sakarya 2. Asliye Ceza Mahkemesi');
  await expect(page.locator('.staj-satir')).toContainText('Örnek Hâkim');
  await expect(page.locator('.staj-satir')).toContainText('12345');

  // Yenilemeden sonra localStorage kalıcılığı
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('.staj-satir')).toHaveCount(1);
  await expect(page.locator('.staj-satir')).toContainText('Sakarya 2. Asliye Ceza Mahkemesi');

  // Gün önizlemesi
  await page.getByRole('button', { name: 'Günler' }).click();
  await expect(page.locator('.staj-gun-kart').nth(2)).toContainText('½ TATİL');
  await expect(page.locator('.staj-gun-kart').nth(2)).not.toContainText('(Yarım Gün) (Yarım Gün)');
  await expect(page.locator('.staj-gun-kart').nth(3)).toContainText('TATİL');

  // Excel indir ve XML hücrelerini doğrula
  const dlPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Excel indir' }).click();
  const dl = await dlPromise;
  expect(dl.suggestedFilename()).toBe('StajDefteri_Test_Stajyer_5gun_2026-10-26.xlsx');

  const dlPath = await dl.path();
  expect(dlPath).toBeTruthy();
  const zip = unzipSync(new Uint8Array(await readFile(dlPath!)));
  const sheetXml = strFromU8(zip['xl/worksheets/sheet1.xml']);

  // A1 orijinal sharedString korunmalı
  expect(cellAttr(sheetXml, 'A1', 't')).toBe('s');
  expect(cellText(sheetXml, 'A1')).toBe('39');
  expect(cellText(sheetXml, 'D2')).toBe('Test Stajyer');
  expect(cellText(sheetXml, 'D5')).toBe('Sakarya 2. Asliye Ceza Mahkemesi');
  expect(cellText(sheetXml, 'B7')).toBe('46321');
  expect(cellText(sheetXml, 'C7')).toBe('');
  expect(cellText(sheetXml, 'D7')).toBe('');
  expect(cellText(sheetXml, 'B9')).toBe('46323');
  expect(cellText(sheetXml, 'C9')).toBe('TATİL');
  expect(cellText(sheetXml, 'D9')).toBe('');
  expect(cellText(sheetXml, 'B10')).toBe('46324');
  expect(cellText(sheetXml, 'C10')).toBe('TATİL');
  expect(cellText(sheetXml, 'D10')).toBe('TATİL');
  expect(cellText(sheetXml, 'A23')).toBe('STAJA BAŞLAMA TARİHİ : 26/10/2026');
  expect(cellText(sheetXml, 'A24')).toBe('STAJ BİTİRME TARİHİ : 30/10/2026');
  expect(cellText(sheetXml, 'A28')).toContain('Mahkememizdeki (5) günlük stajını tamamladığı tasdik olunur. 30/10/2026');
  expect(cellText(sheetXml, 'G30')).toBe('Örnek Hâkim');
  expect(cellText(sheetXml, 'G31')).toBe('Hâkim - 12345');

  // Mobil taşma kontrolü (390px)
  await page.setViewportSize({ width: 390, height: 844 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);

  expect(errors).toEqual([]);
});
