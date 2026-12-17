import { test, expect } from '@playwright/test';

// Yalnız kurgusal örnek kullanılır.
test('adli sicil: sonuç ilam bazında, soru sorulmadan verilir', async ({ page }) => {
  await page.goto('/adli-sicil-tekerrur/');
  await page.getByRole('button', { name: 'Örnekle dene' }).click();
  const sonuc = page.locator('#as-sonuc');
  await expect(sonuc).toContainText('Tekerrür: VAR görünüyor');
  await expect(sonuc).toContainText('İhbar: bakılmalı');
  await expect(sonuc.locator('.as-ilam').first()).toContainText('Hırsızlık');
  await expect(sonuc.locator('.as-ilam').first()).toContainText('Sicil kaydı: 1. sıra C (s. 1), 2. sıra Y (s. 1)');
  await sonuc.locator('.as-ilam > summary').first().hover();
  await expect(page.locator('#as-ipucu')).toContainText('Sicil kaydı 1. C (s. 1)');
  // Doğrudan adli para cezası sınırın altında: esas sayılmaz.
  await expect(sonuc.locator('.as-digerleri .as-ilam', { hasText: 'Tehdit' })).toHaveCount(1);
});

test('adli sicil: kamera kapalı, ölçüm betiği yüklenmez', async ({ page }) => {
  const istekler: string[] = [];
  page.on('request', r => istekler.push(r.url()));
  await page.goto('/adli-sicil-tekerrur/');
  await expect(page.getByRole('button', { name: 'Kamerayla okut' })).toBeHidden();
  expect(istekler.filter(u => /googletagmanager|google-analytics/.test(u))).toEqual([]);
});

test('adli sicil: 2006 tarihli çevrilme adli para kesindir, esas alınmaz', async ({ page }) => {
  await page.goto('/adli-sicil-tekerrur/');
  const sonuc = await page.evaluate(async () => {
    const yol = '/adli-sicil-tekerrur/';
    const { kesinlikSiniri } = await import(yol + 'ozet.mjs');
    return [kesinlikSiniri('2006-05-01', true), kesinlikSiniri('2012-05-01', true), kesinlikSiniri('2012-05-01', false)];
  });
  expect(sonuc).toEqual([2000, 0, 3000]);
});

test('adli sicil: karar metinleri kayıttan doldurulur', async ({ page }) => {
  await page.goto('/adli-sicil-tekerrur/');
  await page.getByRole('button', { name: 'Örnekle dene' }).click();
  await expect(page.getByRole('textbox', { name: 'Tekerrür (mükerrirlik) fıkrası' })).toHaveValue(/2019\/120 Esas ve 2019\/250 Karar sayılı ilamı ile mükerrir.*1\. KEZ/);
  await expect(page.getByRole('textbox', { name: 'İhbar fıkrası' })).toHaveValue(/HAGB ilamı.*2023\/12 Esas ve 2023\/113 Karar sayılı dosyasına İHBARDA/);
});

test('adli sicil: yüklenen fotoğraf okunur', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/adli-sicil-tekerrur/');
  const png = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 1600; c.height = 500;
    const x = c.getContext('2d')!;
    x.fillStyle = '#fff'; x.fillRect(0, 0, 1600, 500);
    x.fillStyle = '#000'; x.font = '30px Arial';
    ['1 C: ORNEK MAHKEMESI  E:2019/120  K:2019/250  SUC: HIRSIZLIK',
      'SUC TARIHI: 01/03/2019  KARAR TARIHI: 10/10/2019',
      'KESINLESME TARIHI: 18/10/2019  5 AY HAPIS'].forEach((s, i) => x.fillText(s, 40, 80 + i * 60));
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('#as-tarih').fill('2024-05-20');
  await page.locator('#as-dosya').setInputFiles({ name: 'kayit.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await expect(page.locator('#as-sonuc .as-karar').first()).toBeVisible({ timeout: 90_000 });
  await expect(page.locator('#as-durum')).not.toContainText('okunamadı');
});

test('adli sicil: mahkeme adına madde numarası, karar türü ve kanun karışmaz', async ({ page }) => {
  await page.goto('/adli-sicil-tekerrur/');
  await page.getByRole('button', { name: 'Örnekle dene' }).click();
  const sonuc = page.locator('#as-sonuc');
  await expect(sonuc).toContainText('Tekerrür: VAR görünüyor');
  const metin = await sonuc.innerText();
  expect(metin).not.toMatch(/\d +ORNEK/i);
  expect(metin).not.toMatch(/BIRAKILMASI ORNEK/i);
  expect(metin).not.toMatch(/Mahkemesi CMK/);
  expect(metin).toContain('Ornek 3. Asliye Ceza Mahkemesi · E. 2023/12');
});
