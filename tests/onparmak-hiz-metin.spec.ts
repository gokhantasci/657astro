import { expect, test } from '@playwright/test';

test('hız testinde arşivden metin seçilir, metin bitince baştan başlar', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (r) => r.fulfill({ json: {} }));
  await page.goto('/on-parmak-app/hiz-testi/?grup=pgm-2026&metin=2');
  await expect(page.locator('[data-ht-mode="text"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#htTxt')).toHaveValue('1');
  const ozet = page.locator('.ht-onizleme p');
  const ilk = await ozet.textContent();
  expect(ilk!.length).toBeGreaterThan(60);
  await page.locator('#htTxt').selectOption('0');
  await expect(ozet).not.toHaveText(ilk!);
  await page.locator('[data-ht-style="klasik"]').click();
  await page.locator('[data-ht-start]').click();
  const kaynak = page.locator('#htSource [data-ht-wi]');
  const kelimeler = await kaynak.allTextContents();
  await page.locator('#htInput').fill(kelimeler.join(' ') + ' ');
  await expect(kaynak).toHaveCount(kelimeler.length * 2);
  await page.locator('[data-ht-finish]').click();
  await expect(page.locator('[data-ht-res-acc]')).toHaveText('%100');
});

test('kendi metnini yazarken atlanan harf sonrasını yanlış saydırmaz', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (r) => r.fulfill({ json: {} }));
  await page.goto('/on-parmak-app/hiz-testi/');
  await page.locator('[data-ht-mode="custom"]').click();
  await page.locator('#htCustom').fill('mahkeme davanın kabulüne karar vermiş');
  await page.locator('[data-ht-style="klasik"]').click();
  await page.locator('[data-ht-start]').click();
  await page.locator('#htInput').fill('mahkme davanın kabulüne karar');
  await page.locator('[data-ht-finish]').click();
  await expect(page.locator('[data-ht-res-acc]')).toHaveText('%100');
  await expect(page.locator('[data-ht-res-yanlis]')).toHaveText('1');
});

test('hız testi tek dokunuşla başlar', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (r) => r.fulfill({ json: {} }));
  await page.goto('/on-parmak-app/hiz-testi/');
  await page.locator('[data-ht-hizli="60"]').click();
  await expect(page.locator('#htClock')).toHaveText('01:00');
  await expect(page.locator('#htInput, #htCapture')).toBeFocused();
});

test('kriterler sayfası hatayı ve barajı resmî kurala göre hesaplar', async ({ page }) => {
  await page.goto('/on-parmak-app/kriterler/');
  const sonuc = page.locator('[data-kr-dene-sonuc]');
  await expect(sonuc).toHaveText('3 hata: Kelime bölme');
  await page.getByRole('button', { name: /ada2let/ }).click();
  await expect(sonuc).toHaveText('1 hata: Karışık');
  await page.getByLabel('Sizin yazdığınız').fill('adalet');
  await expect(sonuc).toHaveText('Doğru yazılmış, hata yok.');
  const gecer = page.locator('[data-kr-gecer-sonuc]');
  await expect(gecer).toContainText('Baraj geçildi');
  await page.getByLabel('Atlanan kelime').fill('22');
  await expect(gecer).toContainText('22 kelime atlanmış');
  await page.getByLabel('Doğru kelime').fill('80');
  await expect(gecer).toContainText('10 doğru kelime daha gerekir');
});

test('metin ilerledikçe yazılan kelime görünür kalır', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (r) => r.fulfill({ json: {} }));
  await page.goto('/on-parmak-app/hiz-testi/?grup=pgm-2026&metin=2');
  await page.locator('[data-ht-style="klasik"]').click();
  await page.locator('[data-ht-start]').click();
  const kaynak = page.locator('#htSource [data-ht-wi]');
  const kelimeler = await kaynak.allTextContents();
  const son = Math.floor(kelimeler.length * 0.8);
  await page.locator('#htInput').fill(kelimeler.slice(0, son).join(' ') + ' ');
  await expect(kaynak.nth(son)).toBeInViewport({ ratio: 1 });
  expect(await kaynak.nth(son).evaluate((el) => {
    const k = el.parentElement!.getBoundingClientRect(), r = el.getBoundingClientRect();
    return r.top >= k.top && r.bottom <= k.bottom;
  })).toBe(true);
});
