import { test, expect } from '@playwright/test';

test('yazı detayında kapak görseli yoksa sabit YaziKapagi gösterilir, varsa gerçek kapak korunur', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  // 1) Kapak görseli olmayan yazı
  await page.goto('/adalet-e-imza-uygulamasi-indirme-kurulum-ve-hata-cozumleri/', { waitUntil: 'networkidle' });
  const yedek = page.locator('article .article__gorsel--yedek');
  await expect(yedek).toBeVisible();
  await expect(yedek).toHaveAttribute('aria-hidden', 'true');
  await expect(yedek.locator('.manset-yedek')).toBeVisible();
  // Başlık hiyerarşisi bozulmamalı: yedek kapak içinde h3 olmamalı
  await expect(yedek.locator('h1, h2, h3, h4')).toHaveCount(0);
  const baslik = await page.locator('article header h1').textContent();
  await expect(yedek.locator('.manset-yedek__baslik')).toContainText((baslik ?? '').trim());

  const overflowDesktop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflowDesktop).toBeLessThanOrEqual(1);

  if (process.env.KAPAK_SHOTS) {
    await page.screenshot({ path: `${process.env.KAPAK_SHOTS}/yazi-yedek-desktop.png` });
  }

  // Mobil (390px) kontrol
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(yedek.locator('.manset-yedek')).toBeVisible();
  const overflowMobile = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflowMobile).toBeLessThanOrEqual(1);

  if (process.env.KAPAK_SHOTS) {
    await page.screenshot({ path: `${process.env.KAPAK_SHOTS}/yazi-yedek-mobile.png` });
  }

  // 2) Kapak görseli olan yazı: gerçek görsel görünür, yedek görünmez
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/2024-yili-rakamlari-ile-enflasyon-farki-nasil-hesaplanir/', { waitUntil: 'networkidle' });
  await expect(page.locator('article .article__gorsel--yedek')).toHaveCount(0);
  const kapak = page.locator('article .article__gorsel img').first();
  await expect(kapak).toBeVisible();
  await expect.poll(() => kapak.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('vite-error-overlay')).toHaveCount(0);
});
