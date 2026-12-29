import { expect, test } from '@playwright/test';

test('sıralama adı sıfat, isim ve numaradan seçilir', async ({ page }) => {
  let ad = 'Usta Baykuş 82';
  let gonderilen: Record<string, unknown> | undefined;
  await page.route('**/_657-servis/api/**', (route) => {
    const yol = new URL(route.request().url()).pathname;
    if (yol.endsWith('/klavye/ad')) {
      const veri = route.request().postDataJSON();
      if (veri.sifat) {
        gonderilen = veri;
        if (veri.numara === '1') return route.fulfill({ status: 409, json: { hata: 'Bu adı başka biri kullanıyor.' } });
        ad = `${veri.sifat} ${veri.isim} ${veri.numara}`.trim();
      }
      return route.fulfill({ json: { ad, sifatlar: ['Usta', 'Şaşkın'], isimler: ['Baykuş', 'Serçe', 'Uğur Böceği'], unvanlar: ['Zabıt Kâtibi', 'Mübaşir'] } });
    }
    return route.fulfill({ json: { ad, adSecilir: true, donemler: {}, siralar: {} } });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/on-parmak-app/');
  const pencere = page.getByRole('dialog', { name: 'Sıralama adınızı seçin' });
  await expect(pencere.locator('[data-ml-ad-onizleme]')).toHaveText('Usta Baykuş 82');
  await pencere.getByRole('button', { name: 'Şimdilik geç' }).click();
  await page.reload();
  const etiket = page.locator('[data-ml-kimlik]').first();
  await expect(etiket).toContainText('Usta Baykuş 82');
  await expect(pencere).toBeHidden();
  await etiket.getByRole('button', { name: 'Değiştir' }).click();
  await expect(pencere.getByLabel('Sıfat')).toHaveValue('Usta');
  await expect(pencere.getByLabel('İsim')).toHaveValue('Baykuş');
  await expect(pencere.getByLabel('Numara')).toHaveValue('82');
  await pencere.getByLabel('Sıfat').selectOption('Şaşkın');
  await pencere.getByLabel('İsim').selectOption('Zabıt Kâtibi');
  await expect(pencere.locator('[data-ml-ad-onizleme]')).toHaveText('Şaşkın Zabıt Kâtibi 82');
  await expect(pencere.locator('optgroup')).toHaveCount(2);
  await pencere.getByLabel('İsim').selectOption('Serçe');
  await pencere.getByLabel('Numara').fill('1');
  await pencere.getByRole('button', { name: 'Kaydet' }).click();
  await expect(pencere.getByRole('alert')).toHaveText('Bu adı başka biri kullanıyor.');
  await pencere.getByLabel('Numara').fill('');
  await pencere.getByLabel('Numara').pressSequentially('13a9329999');
  await expect(pencere.getByLabel('Numara')).toHaveValue('139329');
  await expect(pencere.locator('[data-ml-ad-onizleme]')).toHaveText('Şaşkın Serçe 139329');
  await pencere.getByRole('button', { name: 'Kaydet' }).click();
  await expect(pencere).toBeHidden();
  expect(gonderilen).toMatchObject({ sifat: 'Şaşkın', isim: 'Serçe', numara: '139329' });
  await expect(etiket).toContainText('Şaşkın Serçe 139329');
});

test('sunucu ad seçimini bilmiyorsa düğme görünmez', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (route) => route.fulfill({ json: { ad: 'Usta Baykuş 82', donemler: {}, siralar: {} } }));
  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-ml-kimlik]').first()).toHaveText('Sıralama adınız: Usta Baykuş 82');
});

for (const yol of ['/on-parmak-app/egzersizler/', '/on-parmak-app/gecmis/', '/on-parmak-app/dersler/']) {
  test(`ad üst çubuktan değiştirilir: ${yol}`, async ({ page }) => {
    let ad = 'Usta Baykuş 82';
    await page.route('**/_657-servis/api/**', (route) => {
      const veri = route.request().postDataJSON?.() ?? {};
      if (veri.sifat) ad = `${veri.sifat} ${veri.isim} ${veri.numara}`.trim();
      return route.fulfill({ json: { ad, sifatlar: ['Usta'], isimler: ['Baykuş', 'Serçe'], unvanlar: ['Mübaşir'] } });
    });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.addInitScript(() => localStorage.setItem('657:onparmak:kimlik', 'mevcut-kullanici'));
    await page.goto(yol);
    const dugme = page.getByRole('button', { name: 'Sıralama adını değiştir' });
    await expect(dugme).toBeInViewport();
    await expect(dugme).toContainText('Usta Baykuş 82');
    await dugme.click();
    const pencere = page.getByRole('dialog', { name: 'Sıralama adınızı seçin' });
    await pencere.getByLabel('İsim').selectOption('Serçe');
    await pencere.getByRole('button', { name: 'Kaydet' }).click();
    await expect(pencere).toBeHidden();
    await expect(dugme).toContainText('Usta Serçe 82');
    await expect(dugme).toBeInViewport({ ratio: 1 });
  });
}
