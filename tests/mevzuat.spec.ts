import { test, expect } from '@playwright/test';

test('mini mevzuat okuyucu, pratik seçici, vurgular, hover kartı, favoriler, gerekçe/kıyaslama ve çevrimdışı sürüm çalışır', async ({ page }) => {
  await page.goto('/mevzuat/');
  await expect(page.locator('h1')).toContainText('Ceza Mevzuatı');
  await expect(page.locator('#mev-kanun-sec option')).toHaveCount(18);
  await expect(page.locator('.mev-kanun-tab')).toHaveCount(6);

  // Yatay scroll olmadan pratik kanun seçici ve dizin çalışır
  const selectBox = await page.getByRole('combobox', { name: 'Kanun:' }).boundingBox();
  expect(selectBox?.width ?? 0).toBeGreaterThan(150);

  // TCK m. 86: atlama, rozetler, vurgular, kalın numaralar, iki yana yaslı tam genişlik ve kıyaslama
  await page.locator('[data-mev-madde-input]').fill('86');
  await page.locator('[data-mev-atla-form] button[type="submit"]').click();
  const m86 = page.locator('#m86');
  await expect(m86).toBeVisible();
  await expect(m86).toContainText('Uzlaşma');
  await expect(m86).toContainText('Basit Yargılama');
  await expect(m86).toContainText('(2) numaralı fıkra');
  await expect(m86.locator('.mev-v--ceza').first()).toContainText('yıl');
  await expect(m86.locator('.mev-v--sikayet').first()).toContainText('şikâyeti üzerine');
  await expect(m86.locator('.mev-v--artirim').first()).toContainText('yarı oranında');
  await expect(m86.locator('.mev-numara').first()).toContainText('Madde 86');

  // Paragraflar max-width: 65ch sınırlamasına takılmadan iki yana yaslanır
  const pStyle = await m86.locator('.mev-p').first().evaluate((el) => {
    const cs = getComputedStyle(el);
    return { align: cs.textAlign, maxWidth: cs.maxWidth };
  });
  expect(pStyle.align).toBe('justify');
  expect(pStyle.maxWidth).toBe('none');

  // Kalıcı bağlantı (#) butonu hash günceller ve görsel onay verir
  await m86.locator('[data-mev-baglanti]').click();
  await expect(m86.locator('[data-mev-baglanti]')).toHaveText('# ✓');
  expect(page.url()).toContain('#m86');

  // Sık kullanılanlara ekleme ve filtreleme çalışır
  await m86.locator('[data-mev-favori]').click();
  await expect(m86.locator('[data-mev-favori]')).toHaveText('★');
  await page.locator('[data-mev-filtre="favori"]').click();
  await expect(page.locator('[data-mev-madde]:visible')).toHaveCount(1);
  await expect(m86).toBeVisible();
  await page.locator('[data-mev-filtre="hepsi"]').click();

  // Gerekçe ve eski metinle kelime kıyaslaması açılır
  const tarihceBtn = m86.locator('.mev-ek-detay summary');
  await expect(tarihceBtn).toBeVisible();
  await tarihceBtn.click();
  await expect(m86.locator('.mev-ek-detay')).toContainText('Gerekçe');
  await expect(m86.locator('.mev-kiyas-diff del').first()).toBeVisible();

  // Atıf üzerine gelince CMK m. 253 önizleme kartı (hovercard) açılır
  const atifLink = m86.locator('[data-mev-atif="5271:m253"]').first();
  await atifLink.hover();
  const hoverKart = page.locator('#mev-atif-kart');
  await expect(hoverKart).toBeVisible();
  await expect(hoverKart).toContainText('Uzlaştırma');

  // Elle mevzuat yapıştırma ve Arabuluculuk rozeti düzenleme modalı çalışır
  await page.locator('[data-mev-ekle-ac]').click();
  const dialog = page.locator('[data-mev-ekle-dialog]');
  await expect(dialog).toBeVisible();
  await page.locator('[data-mev-cek-no]').fill('9991');
  await page.locator('[data-mev-cek-ad]').fill('Deneme Kanunu');
  await page.locator('.mev-yapistir-detay summary').click();
  await page.locator('[data-mev-yapistir-metin]').fill('Madde 1 – (1) Deneme metnidir.\n\nMadde 2 – (1) Arabuluculuk kapsamındadır.');
  await page.locator('[data-mev-yapistir-uygula]').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('#m1')).toBeVisible();

  await page.locator('#m1 [data-mev-duzenle]').click();
  await expect(dialog).toBeVisible();
  await page.locator('input[data-mev-duz-tur][value="arabuluculuk"]').check();
  await page.locator('[data-mev-duzenle-form] button[type="submit"]').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('#m1')).toContainText('Arabuluculuk');

  // Ana TCK görünümüne dönüp Seri Muhakeme filtresini (9 madde) doğrula
  await page.goto('/mevzuat/5237/');
  await page.locator('[data-mev-filtre="seri"]').click();
  await expect(page.locator('[data-mev-madde]:visible')).toHaveCount(9);
  await expect(page.locator('#m179')).toContainText('Seri Muhakeme');

  // CMK 5271 sayfası ve surum.json uç noktası çalışır
  const surumYaniti = await page.request.get('/mevzuat/surum.json');
  expect(surumYaniti.status()).toBe(200);
  const surum = await surumYaniti.json();
  expect(surum.kanunlar).toHaveLength(18);
  expect(surum.indirmeUrl).toContain('657-ceza-mevzuati.html');

  // 5326 Kabahatler Kanunu dizininde yatay scroll olmaz, mobil 375px taşma olmaz
  await page.goto('/mevzuat/5326/#m1');
  const dizinTasma = await page.locator('.mev-agac-ic').evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(dizinTasma).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/mevzuat/5271/');
  await expect(page.locator('#m250')).toContainText('Seri muhakeme');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

  // Çevrimdışı tek dosya HTML sürümü: dizin araması, filtreler, vurgu/hover, güncelleme durumu ve imza
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route('**/mevzuat/surum.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(surum),
  }));
  await page.goto('/dosyalar/657-ceza-mevzuati.html');
  await expect(page.locator('#law-select option')).toHaveCount(18);
  await expect(page.locator('#law-quick .tab')).toHaveCount(6);
  await expect(page.locator('.offline-imza')).toContainText('657.com.tr');
  await expect(page.locator('.offline-imza')).toContainText('Gökhan TAŞÇI - Sakarya Yazı İşleri Müdürü');

  // Dizin içi arama ve Uzlaşma / Basit Yargılama filtreleri
  await page.locator('#inp-tree-search').fill('yaralama');
  await expect(page.locator('.tree-btn[data-jump="m86"]')).toBeVisible();
  await page.locator('#inp-tree-search').fill('');
  await page.locator('#inp-jump').fill('268');
  await page.locator('#btn-jump').click();
  await expect(page.locator('#art-5237-m268')).toContainText('Seri Muhakeme');
  await page.locator('.chip[data-f="uzlasma"]').click();
  await expect(page.locator('#art-5237-m86')).toBeVisible();
  await page.locator('.chip[data-f="hepsi"]').click();

  // Güncellemeleri Kontrol Et progress/banner bildirimini doğrula
  await page.locator('#btn-guncelle').click();
  await expect(page.locator('#update-banner')).toBeVisible();
  await expect(page.locator('#update-banner')).toContainText('Güncelsiniz');
});
