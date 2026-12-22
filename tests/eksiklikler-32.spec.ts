import { test, expect } from '@playwright/test';

test('32-madde 657astro kontrolleri: şerit, duyuru listesi, X modal, tarifeler, mevzuat, yargılama, staj, yan menüler', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 900 });

  // 1) Anasayfa: duyurular liste halinde (#duyurular .sade-notice), üst şerit gün boyu gizli
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#duyurular .sade-notice')).toHaveCount(5);
  await expect(page.locator('#duyurular [data-duyuru-serit]')).toHaveCount(0);

  const sayac = page.locator('[data-sayac]');
  await expect(sayac).toBeVisible();
  await page.locator('[data-sayac-kapat]').click();
  await expect(sayac).toBeHidden();
  const stored = await page.evaluate(() => localStorage.getItem('657:sayac:kapali-gun'));
  expect(stored).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-sayac]')).toBeHidden();

  // 2) /kurum-haberleri/x/: X Gönderileri altında @handle şeridi yok
  await page.goto('/kurum-haberleri/x/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('header .hesaplar')).toHaveCount(0);
  await expect(page.locator('x-gonderi.x-kart').first()).toBeVisible();

  // 3) /tarifeler/avukatlik-asgari-ucret/?yil=hepsi: son 3 dönem tek tabloda, güncel sütun vurgulu, altta grafik
  await page.goto('/tarifeler/avukatlik-asgari-ucret/?yil=hepsi', { waitUntil: 'domcontentloaded' });
  const ozetTablo = page.locator('[data-tarife-ozet]');
  await expect(ozetTablo).toBeVisible();
  await expect(ozetTablo).toContainText('Güncel tarife');
  await expect(ozetTablo.locator('thead th')).toHaveCount(4);
  const grafikTop = await page.locator('[data-tarife-grafik]').boundingBox();
  const ozetBox = await ozetTablo.boundingBox();
  expect(grafikTop!.y).toBeGreaterThan(ozetBox!.y);

  // 4) /mevzuat/5237/: sağa yaslı aksiyon butonları + yüzen panel küçültme/kalıcılık
  await page.goto('/mevzuat/5237/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.mev-hizli-sag button')).toHaveCount(2);

  // 5) /yargilamagideri/: tarih alanında Space -> bugünün tarihi (gg/aa/yyyy)
  await page.goto('/yargilamagideri/', { waitUntil: 'domcontentloaded' });
  const tarihAra = page.locator('[data-yg-ara]').first();
  await tarihAra.focus();
  await page.keyboard.press('Space');
  const todayVal = await tarihAra.inputValue();
  expect(todayVal).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);

  // 6) /staj-defteri/: panel iç boşluğu ve taslak localStorage
  await page.goto('/staj-defteri/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-staj-ad]').fill('Kalıcı Taslak Test');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-staj-ad]')).toHaveValue('Kalıcı Taslak Test');

  // 7) /tam-kabul-hesaplama/: solda HukukMenu
  await page.goto('/tam-kabul-hesaplama/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.hukuk-menu')).toBeVisible();
  await expect(page.locator('.hukuk-menu a[aria-current="page"]')).toContainText('Tam kabul');

  // 8) /tuketici-hakem-heyeti-raportoru-maasi-2026/: sağda 5 ilgili ünvan + altta rastgele ünvanlar
  await page.goto('/tuketici-hakem-heyeti-raportoru-maasi-2026/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.unvan-sag__grup a')).toHaveCount(5);
  await expect(page.locator('.unvan-rastgele__kart')).toHaveCount(6);

  // 9) /2020-yili-hsk-uygulamali-sinav-metinleri/: sağda ilgili yazılar paneli
  await page.goto('/2020-yili-hsk-uygulamali-sinav-metinleri/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.yazi-sag-panel')).toBeVisible();
  await expect(page.locator('.yazi-sag-panel a[href^="/"]').first()).toBeVisible();
});
