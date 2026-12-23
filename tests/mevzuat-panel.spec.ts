import { expect, test } from '@playwright/test';

test('mevzuat paneli küçültme durumunu ve yerini hatırlar', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/mevzuat/5237/');
  const panel = page.locator('.mev-ust-kutu');
  const dugme = page.locator('[data-mev-yuzen-kucult]');
  const kayit = () => page.evaluate(() => JSON.parse(localStorage.getItem('657:mevzuat:panel-konum') || 'null'));
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, 2400));
    await expect(panel).toHaveClass(/mev-ust-kutu--yuzen/, { timeout: 500 });
  }).toPass();
  expect(await kayit()).toBeNull(); // kullanıcı dokunmadan kayıt oluşmaz

  await dugme.click();
  const t = (await page.locator('[data-mev-yuzen-tutamac]').boundingBox())!;
  await page.mouse.move(t.x + 20, t.y + 10);
  await page.mouse.down();
  await page.mouse.move(t.x - 300, t.y + 500, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  const yer = (await panel.boundingBox())!;

  // Yeniden açılışta, kaydırmadan: küçük ve aynı yerde.
  await page.goto('/mevzuat/5271/');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(panel).toHaveClass(/mev-ust-kutu--kucuk/);
  await expect(dugme).toHaveText('+');
  await page.waitForTimeout(500); // açılış geçişi
  const acilis = (await panel.boundingBox())!;
  expect(Math.abs(acilis.x - yer.x)).toBeLessThan(2);
  expect(Math.abs(acilis.y - yer.y)).toBeLessThan(2);

  // Pencere daralınca sığar, eski boyutta eski yerine döner; kayıt bozulmaz.
  const once = await kayit();
  await page.setViewportSize({ width: 1000, height: 420 });
  await page.waitForTimeout(400);
  const dar = (await panel.boundingBox())!;
  expect(dar.x).toBeGreaterThanOrEqual(0);
  expect(dar.x + dar.width).toBeLessThanOrEqual(1000);
  expect(dar.y + dar.height).toBeLessThanOrEqual(420);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.waitForTimeout(400);
  const geri = (await panel.boundingBox())!;
  expect(Math.abs(geri.x - yer.x)).toBeLessThan(2);
  expect(Math.abs(geri.y - yer.y)).toBeLessThan(2);
  expect(await kayit()).toEqual(once);

  // Büyütünce sayfa başındaki yerine oturur ve bu da hatırlanır.
  await dugme.click();
  await expect(panel).not.toHaveClass(/mev-ust-kutu--yuzen/);
  await page.goto('/mevzuat/5237/');
  await expect(page.locator('[data-mev-yuzen-tutamac]')).toBeHidden();
  await expect(panel).not.toHaveClass(/mev-ust-kutu--yuzen/);
});
