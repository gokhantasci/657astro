import { test, expect } from '@playwright/test';

test('mini mevzuat okuyucu, seri/basit/uzlaşma filtreleri ve çevrimdışı sürüm çalışır', async ({ page }) => {
  await page.goto('/mevzuat/');
  await expect(page.locator('h1')).toContainText('Ceza Mevzuatı');
  await expect(page.locator('.mev-kanun-tab')).toHaveCount(18);

  // TCK m. 86 uzlaşma + basit yargılama + şikâyet rozetleri görünür ve maddeye atlanabilir
  await page.locator('[data-mev-madde-input]').fill('86');
  await page.locator('[data-mev-atla-form] button[type="submit"]').click();
  const m86 = page.locator('#m86');
  await expect(m86).toBeVisible();
  await expect(m86).toContainText('Uzlaşma');
  await expect(m86).toContainText('Basit Yargılama');

  // Seri Muhakeme filtresi yalnız seri muhakemeye tabi TCK maddelerini (9 adet) gösterir
  await page.locator('[data-mev-filtre="seri"]').click();
  await expect(page.locator('[data-mev-madde]:visible')).toHaveCount(9);
  await expect(page.locator('#m179')).toContainText('Seri Muhakeme');

  // CMK 5271 sayfası ve surum.json uç noktası çalışır
  const surumYaniti = await page.request.get('/mevzuat/surum.json');
  expect(surumYaniti.status()).toBe(200);
  const surum = await surumYaniti.json();
  expect(surum.kanunlar).toHaveLength(18);

  // Mobil 375px taşma olmaz
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/mevzuat/5271/');
  await expect(page.locator('#m250')).toContainText('Seri muhakeme');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

  // Çevrimdışı tek dosya HTML sürümü doğrudan tarayıcıda açılır ve gömülü kanunları listeler
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/dosyalar/657-ceza-mevzuati.html');
  await expect(page.locator('#law-tabs .tab')).toHaveCount(18);
  await page.locator('#inp-jump').fill('268');
  await page.locator('#btn-jump').click();
  await expect(page.locator('#art-5237-m268')).toContainText('Seri Muhakeme');
});
