import { test, expect } from '@playwright/test';

test('Maaş menüsü açıklaması ve enflasyon satırları ekran genişliğine uyar', async ({ page }) => {
  await page.goto('/enflasyon-farki-hesaplama-robotu/');
  const menu = page.locator('.maas-menu');
  const months = page.locator('.aylar .ay-alan');
  await expect(months).toHaveCount(6);
  for (const width of [1579, 1360, 1100, 1024, 960, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 980 });
    if (width < 960 && !await menu.evaluate((el: HTMLDetailsElement) => el.open)) {
      await menu.locator('summary').click();
    }
    await expect(menu.locator('.maas-menu__not')).toBeVisible();
    const metrics = await page.evaluate(() => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const aside = box('.maas-menu'), note = box('.maas-menu__not');
      const cells = Array.from(document.querySelectorAll('.ay-alan input'), el => el.getBoundingClientRect());
      const next = cells.find(c => c.top > cells[0].bottom)!;
      const results = Array.from(document.querySelectorAll('.sonuc__satirlar > div'), el => el.getBoundingClientRect().height);
      return {
        contained: note.top >= box('.maas-menu nav').bottom - 1 && note.right <= aside.right,
        overflow: document.documentElement.scrollWidth - innerWidth,
        gap: next.top - cells[0].bottom,
        top: cells[0].top - box('.olgular').bottom,
        height: Math.max(...results),
      };
    });
    expect(metrics.contained, String(width)).toBeTruthy();
    expect(metrics.overflow, String(width)).toBeLessThanOrEqual(1);
    expect(metrics.gap, String(width)).toBeLessThan(125);
    expect(metrics.top, String(width)).toBeLessThan(110);
    expect(metrics.height, String(width)).toBeLessThan(135);
  }
  await page.setViewportSize({ width: 1579, height: 980 });
  const result = page.locator('[data-e-deger]');
  const initial = await result.innerText();
  await page.locator('[data-e-kip="endeks"]').click();
  await expect(page.locator('[data-e-kip="endeks"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-e-kip="oran"]').click();
  await expect(result).toHaveText(initial);
});
