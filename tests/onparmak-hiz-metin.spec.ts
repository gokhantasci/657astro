import { expect, test } from '@playwright/test';

test('hız testinde arşivden metin seçilir, metin bitince baştan başlar', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (r) => r.fulfill({ json: {} }));
  await page.goto('/on-parmak-app/hiz-testi/?grup=pgm-2026&metin=2');
  await expect(page.locator('[data-ht-mode="text"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#htTxt')).toHaveValue('1');
  const ozet = page.locator('.ht-onizleme p');
  const ilk = await ozet.textContent();
  expect(ilk!.length).toBeGreaterThan(60);
  await page.locator('#htTxt').selectOption('0');
  await expect(ozet).not.toHaveText(ilk!);
  await page.locator('[data-ht-style="klasik"]').click();
  await page.locator('[data-ht-start]').click();
  const kaynak = page.locator('#htSource [data-ht-wi]');
  const kelimeler = await kaynak.allTextContents();
  await page.locator('#htInput').fill(kelimeler.join(' ') + ' ');
  await expect(kaynak).toHaveCount(kelimeler.length * 2);
  await page.locator('[data-ht-finish]').click();
  await expect(page.locator('[data-ht-res-acc]')).toHaveText('%100');
});

test('kendi metnini yazarken atlanan harf sonrasını yanlış saydırmaz', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (r) => r.fulfill({ json: {} }));
  await page.goto('/on-parmak-app/hiz-testi/');
  await page.locator('[data-ht-mode="custom"]').click();
  await page.locator('#htCustom').fill('mahkeme davanın kabulüne karar vermiş');
  await page.locator('[data-ht-style="klasik"]').click();
  await page.locator('[data-ht-start]').click();
  await page.locator('#htInput').fill('mahkme davanın kabulüne karar');
  await page.locator('[data-ht-finish]').click();
  await expect(page.locator('[data-ht-res-acc]')).toHaveText('%100');
  await expect(page.locator('[data-ht-res-yanlis]')).toHaveText('1');
});
