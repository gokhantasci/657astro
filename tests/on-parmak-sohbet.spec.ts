import { expect, test } from '@playwright/test';

test('düello lobisinde genel sohbet: listeler, gönderir, hatayı gösterir, HTML çalıştırmaz', async ({ page }) => {
  const hatalar: string[] = [];
  page.on('pageerror', e => hatalar.push(e.message));
  const mesajlar = [{ id: '1-1', ad: 'Sakin Turna 12', metin: '<img src=x onerror=alert(1)> merhaba', at: Date.now() }];
  let bildirilen = '';
  await page.route('http://127.0.0.1:3025/**', async r => {
    const istek = r.request();
    const yol = new URL(istek.url()).pathname;
    const json = (govde: unknown, status = 200) => r.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' }, body: JSON.stringify(govde) });
    if (istek.method() === 'OPTIONS') return json({});
    if (yol.endsWith('/bildir')) { bildirilen = yol; return json({ ok: true }); }
    if (yol !== '/api/sohbet') return json({ ok: true, rooms: [], stats: {} });
    if (istek.method() === 'GET') return json({ ok: true, mesajlar });
    const { metin, kimlik } = istek.postDataJSON();
    if (kimlik.length < 8 || metin === 'kötü') return json({ ok: false, error: 'Mesajda uygunsuz ifade var.' }, 400);
    mesajlar.push({ id: '2-2', ad: 'Neşeli Fener 40', metin, at: Date.now() });
    return json({ ok: true, mesajlar });
  });
  await page.goto('/on-parmak-app/duello/');
  const kutu = page.locator('[data-genel-sohbet]');
  await expect(kutu).toBeVisible();
  await expect(kutu.locator('li')).toHaveCount(1);
  await expect(kutu.locator('li span')).toContainText('<img src=x');
  await expect(kutu.locator('li img')).toHaveCount(0);
  await kutu.locator('input').fill('kötü');
  await kutu.locator('button[type=submit]').click();
  await expect(kutu.locator('[data-gs-hata]')).toHaveText('Mesajda uygunsuz ifade var.');
  await kutu.locator('input').fill('Herkese kolay gelsin');
  await kutu.locator('button[type=submit]').click();
  await expect(kutu.locator('li')).toHaveCount(2);
  await expect(kutu.locator('input')).toHaveValue('');
  await expect(kutu.locator('[data-gs-hata]')).toBeHidden();
  await kutu.locator('.gs-bildir').first().click();
  await expect(kutu.locator('.gs-bildir').first()).toHaveText('Bildirildi');
  await expect.poll(() => bildirilen).toBe('/api/sohbet/1-1/bildir');
  await kutu.screenshot({ path: 'test-results/sohbet.png' });
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await kutu.screenshot({ path: 'test-results/sohbet-mobil.png' });
  expect(hatalar).toEqual([]);
});

test('sunucu yoksa sohbet bölümü görünmez', async ({ page }) => {
  await page.route('http://127.0.0.1:3025/**', r => r.abort());
  await page.goto('/on-parmak-app/duello/');
  await expect(page.locator('#duName')).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator('[data-genel-sohbet]')).toBeHidden();
});

test('hiç mesaj yokken boş durum yazısı görünür', async ({ page }) => {
  await page.route('http://127.0.0.1:3025/**', r => r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, mesajlar: [], rooms: [], stats: {} }) }));
  await page.goto('/on-parmak-app/duello/');
  await expect(page.locator('[data-gs-liste] li')).toHaveText('Henüz mesaj yok. İlk selamı siz verin.');
});

test('sohbet kaydırmadan bulunur: genişte davetlerin altında, telefonda formun üstünde', async ({ page }) => {
  await page.route('http://127.0.0.1:3025/**', r => r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, mesajlar: [], rooms: [], stats: {} }) }));
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/on-parmak-app/duello/');
  const sohbet = page.locator('[data-genel-sohbet]'), form = page.locator('#duLobbyView > .du-card').first(), yan = page.locator('#duLobbyView > .du-side');
  await expect(sohbet).toBeVisible();
  let s = (await sohbet.boundingBox())!, f = (await form.boundingBox())!, y = (await yan.boundingBox())!;
  expect(s.x).toBeGreaterThan(f.x + f.width);              // sağ sütun
  expect(s.y - (y.y + y.height)).toBeLessThanOrEqual(20);  // davetlerin hemen altı
  await page.setViewportSize({ width: 390, height: 844 });
  s = (await sohbet.boundingBox())!; f = (await form.boundingBox())!;
  expect(s.y + s.height).toBeLessThanOrEqual(f.y);         // formun üstü
});
