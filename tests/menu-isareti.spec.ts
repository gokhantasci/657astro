import { expect, test } from '@playwright/test';

for (const [yol, ad] of [['/kurum-haberleri/x/', 'Duyurular'], ['/tarifeler/noterlik/', 'Tarifeler'], ['/memur-maas-hesaplama/', 'Araçlar'], ['/hava-durumu/', 'Deprem']])
  test(`üst menü bulunulan bölümü işaretler: ${yol}`, async ({ page }) => {
    await page.goto(yol);
    await expect(page.locator('.bar__nav a[aria-current]')).toHaveText([ad]);
  });

test('tarife menüsü bütün tarifelere gider, açık olanı işaretler, dar ekranda kapalı gelir', async ({ page }) => {
  await page.goto('/bolum/tarifeler/');
  const menu = page.locator('.tarife-menu');
  await expect(menu.locator('nav a')).toHaveCount(await page.locator('.tarife-kart').count());
  await page.goto('/tarifeler/noterlik/');
  await expect(menu.locator('[aria-current="page"]')).toHaveText('Noterlik');
  await page.evaluate(() => scrollTo(0, 900));
  await expect(menu).toBeInViewport();
  await page.setViewportSize({ width: 390, height: 800 });
  await page.reload();
  await expect(menu).not.toHaveAttribute('open', '');
});
