import { expect, test } from '@playwright/test';

test('mobil geçmişte günlük değerler görünür ve dünkü özet bir kez açılır', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // Geliştirme sunucusunun dosya değişiminde sayfayı tekrar yüklemesini engeller.
  await page.routeWebSocket('ws://127.0.0.1:*/**', socket => socket.close());
  await page.addInitScript(() => {
    if (localStorage.getItem('op-gunluk-test')) return;
    localStorage.setItem('op-gunluk-test', '1');
    const simdi = Date.now();
    const gun = new Date(simdi + 3 * 3_600_000 - 86_400_000).toISOString().slice(0, 10);
    localStorage.setItem('657:onparmak:gunluk:v1:' + gun, JSON.stringify({
      tus: 42, dogruTus: 38, yanlisTus: 3, backspaceTus: 1, bilinmeyenTus: 0, tusSurumu: 2, gorunurMs: 480_000,
    }));
    localStorage.setItem('657:onparmak:gecmis', JSON.stringify([
      { tarih: new Date(simdi - 86_400_000).toISOString(), tur: 'calisma', dogru: 24, hatali: 2 },
      { tarih: new Date(simdi - 2 * 86_400_000).toISOString(), tur: 'sinav', dogru: 16, hatali: 6 },
    ]));
  });
  await page.goto('/on-parmak-app/gecmis/');
  const ozet = page.getByRole('region', { name: 'Dünkü çalışman' });
  await expect(ozet).toContainText('Dün 42 tuşa bastın, 24 doğru ve 2 yanlış kelime yazdın, OnParmak\'ta 8 dk geçirdin.');
  const region = page.getByRole('region', { name: 'Günlük ölçüm tablosu' });
  await expect(region.getByRole('row').filter({ hasText: '8 dk' }).getByRole('cell')).toHaveText(['42', '38', '3', '1', '0', '24', '2', '8 dk']);
  const eski = region.getByRole('row').filter({ has: page.getByRole('cell', { name: 'Doğru kelime 16', exact: true }) });
  await expect(eski.getByRole('cell')).toHaveText(['—', '—', '—', '—', '—', '16', '6', '—']);
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const rect = await ozet.boundingBox();
    expect(rect).toBeTruthy();
    expect(rect!.x).toBeGreaterThanOrEqual(0);
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(width);
    expect(rect!.y).toBeLessThan(48);
    expect(await ozet.evaluate(el => getComputedStyle(el).position)).toBe('fixed');
    expect(await region.evaluate(el => el.scrollWidth <= el.clientWidth + 1), `width=${width}`).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `page width=${width}`).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await ozet.getByRole('button').click();
  await expect(ozet).toBeHidden();
  await page.reload();
  await expect(ozet).toBeHidden();
  await expect(region.getByRole('table')).toBeVisible();
});

test('Bildirim klavye odağını çalmaz, Escape odağı geri verir', async ({ page }) => {
  await page.routeWebSocket('ws://127.0.0.1:*/**', socket => socket.close());
  await page.addInitScript(() => {
    const gun = new Date(Date.now() + 3 * 3600000 - 86400000).toISOString().slice(0, 10);
    localStorage.setItem('657:onparmak:gunluk:v1:' + gun, JSON.stringify({ gorunurMs: 360000 }));
  });
  await page.goto('/on-parmak-app/gecmis/');
  const box = page.locator('[data-op-dun]');
  await expect(box).toBeVisible();
  await expect(box).toContainText('6 dk');
  await expect(box).not.toContainText('0 tuşa');
  expect(await box.evaluate(el => el.contains(document.activeElement))).toBeFalsy();
  const main = page.locator('main#icerik');
  await main.focus();
  await box.getByRole('button').focus();
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
  await expect(main).toBeFocused();
  await page.reload();
  await expect(box).toBeHidden();
});
