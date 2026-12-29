import { expect, test } from '@playwright/test';

test('kişi ilk üçün dışında kalan sırasını seçili dönemle birlikte görür', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/_657-servis/api/**', route => {
    const req = route.request();
    if (new URL(req.url()).pathname.endsWith('/metin-liderlik/ben')) {
      expect(req.method()).toBe('POST');
      // Ana sayfa en son ilanın (HSK 2027) ilk metniyle açılır.
      expect(req.postDataJSON().metinIdx).toBe(231);
      return route.fulfill({ json: {
        ad: 'Sakin Kumru 41',
        siralar: { gun: null, hafta: { sira: 4, dogru: 30 }, ay: null, tum: { sira: 11, dogru: 30 } },
      } });
    }
    return route.fulfill({ json: {
      donemler: { gun: [], hafta: [], ay: [], tum: [
        { ad: 'Çevik Turna 27', dogru: 184 }, { ad: 'Usta Atmaca 63', dogru: 172 },
        { ad: 'Azimli Leylek 53', dogru: 151 },
      ] },
    } });
  });
  await page.addInitScript(() => { Math.random = () => 0; });
  await page.goto('/on-parmak-app/');
  await page.waitForFunction(() => Boolean((document.querySelector('[data-ana-metin-ara]') as HTMLInputElement)?.value));
  await page.getByRole('button', { name: 'Metin sıralaması', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Metin sıralaması' });
  const kisisel = dialog.locator('[data-ml-kisisel]');
  await expect(dialog.locator('[data-ml-rumuz]')).toHaveText('Sakin Kumru 41');
  await expect(page.locator('[data-ml-kimlik]')).toContainText('Sakin Kumru 41');
  await expect(kisisel).toContainText('Sizin sıranız: 11.');
  await expect(dialog.locator('[data-ml-donem="tum"] li')).toHaveCount(3);
  await dialog.getByRole('button', { name: 'Bu hafta', exact: true }).click();
  await expect(kisisel).toContainText('Sizin sıranız: 4.');
  await dialog.getByRole('button', { name: 'Son 24 saat', exact: true }).click();
  await expect(kisisel).toContainText('Bu dönemde sıralama kaydınız yok.');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('kısa süreli çalışma kendi süresinin sıralamasını açar', async ({ page }) => {
  await page.route('**/_657-servis/api/**', route => route.fulfill({ json: {
    donemler: {}, ad: 'Sakin Kumru 41', siralar: { gun: null, hafta: null, ay: null, tum: null },
  } }));
  await page.goto('/on-parmak-app/sinav/?grup=pgm-2026&metin=1&sure=30&mod=imlasiz&klavye=e&baslat=1');
  await page.locator('[data-op-tamekran-onay] [data-op-modal-calisma-btn]').click();
  await page.locator('[data-op-baslat]').click();
  await expect(page.locator('[data-op-bitir]')).toBeEnabled({ timeout: 12_000 });
  const giris = page.locator('[data-op-giris]');
  await giris.press('x');
  await giris.press('Backspace');
  await giris.press('s');
  await page.keyboard.insertText('u');
  await giris.fill('suç toplumda');
  await page.locator('[data-op-bitir]').click();
  const sonuc = page.locator('[data-op-sonuc]');
  await expect(sonuc.getByText(/Bu sonuç çalışma geçmişinize kaydedildi/)).toBeVisible();
  const gunluk = await page.evaluate(() => {
    const gun = new Date(Date.now() + 3 * 3_600_000).toISOString().slice(0, 10);
    return JSON.parse(localStorage.getItem('657:onparmak:gunluk:v1:' + gun) || '{}');
  });
  expect(gunluk).toMatchObject({ tus: 4, backspaceTus: 1, bilinmeyenTus: 0 });
  expect(gunluk.dogruTus + gunluk.yanlisTus).toBe(3);
  expect(Number.isInteger(gunluk.dogruKelime)).toBeTruthy();
  await sonuc.getByRole('button', { name: 'Bu metnin sıralamasını aç' }).click();
  const dialog = page.getByRole('dialog', { name: 'Metin sıralaması' });
  // Ayrı bir sıralama denemesi yoktur; normal çalışma kendiliğinden işlenir.
  await expect(dialog.getByRole('button', { name: /sıralama denemesini başlat/ })).toHaveCount(0);
  await expect(dialog).toContainText('Her süre kendi içinde sıralanır');
  await expect(dialog.getByLabel('Süre')).toHaveValue('30');
});
