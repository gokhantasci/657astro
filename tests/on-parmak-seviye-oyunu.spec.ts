import { expect, test } from '@playwright/test';
import { SEVIYE_SAYISI, seviyeHedefi } from '../src/lib/klavye-kelime-gruplari';

test('seviye hedefleri', () => {
  expect(SEVIYE_SAYISI).toBe(21);
  expect(seviyeHedefi(1)).toBe(30);
  expect(seviyeHedefi(7)).toBe(90);
  expect(seviyeHedefi(21)).toBe(230);
});

test('seviye geçilince sonraki seviye açılır ve hatırlanır', async ({ page }) => {
  const hatalar: string[] = [];
  page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/on-parmak-app/oyunlar/');
  await page.locator('[data-oyun-sec="seviye"]').click();
  await expect(page.locator('[data-seviye]')).toHaveCount(21);
  await expect(page.locator('[data-oyun-sahne]')).not.toContainText('undefined');
  await expect(page.locator('[data-seviye="2"]')).toBeDisabled();
  await page.locator('[data-oyun-baslat]').click();
  const giris = page.locator('[data-oyun-giris]');
  await giris.fill('yanlis ');
  for (let i = 0; i < 30; i++) {
    const kelime = (await page.locator('[data-oyun-hedef]').innerText()).trim();
    await giris.fill(kelime);
  }
  await expect(page.locator('[data-oyun-sonuc]')).toContainText('Seviye Geçildi!');
  await expect(page.locator('[data-oyun-sonuc]')).toContainText('Doğru: 30 / 30 · Yanlış: 1');
  await expect(page.locator('[data-oyun-rekor]')).toHaveText('1');
  await expect(page.locator('[data-oyun-tekrar]')).toHaveText('2. Seviyeye Geç');
  await page.reload();
  await page.locator('[data-oyun-sec="seviye"]').click();
  await expect(page.locator('[data-seviye="2"]')).toBeEnabled();
  await expect(page.locator('[data-seviye="2"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-seviye="3"]')).toBeDisabled();
  await page.locator('[data-oyun-sahne]').screenshot({ path: 'test-results/seviye-secim.png' });
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.locator('[data-oyun-sahne]').screenshot({ path: 'test-results/seviye-secim-mobil.png' });
  // süre dolunca ilerleme değişmez
  await page.clock.install();
  await page.reload();
  await page.locator('[data-oyun-sec="seviye"]').click();
  await page.locator('[data-oyun-baslat]').click();
  await page.clock.runFor(181_000);
  await expect(page.locator('[data-oyun-sonuc]')).toContainText('Süre Doldu!');
  await expect(page.locator('[data-oyun-rekor]')).toHaveText('1');
  await expect(page.locator('[data-oyun-tekrar]')).toHaveText('Tekrar Oyna');
  expect(hatalar).toEqual([]);
});
