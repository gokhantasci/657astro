import { expect, test } from '@playwright/test';

const donemler = {
  gun: [], hafta: [{ ad: 'Sakin Kumru 41', dogru: 151 }], ay: [{ ad: 'Sakin Kumru 41', dogru: 151 }],
  tum: [{ ad: 'Çevik Turna 27', dogru: 184 }, { ad: 'Usta Atmaca 63', dogru: 172 }, { ad: 'Sakin Kumru 41', dogru: 151 }],
};

test('metin sıralaması penceresi dönem sekmeleriyle tek liste gösterir', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (route) => route.fulfill({ json: { donemler, aktif: 2 } }));
  await page.goto('/on-parmak-app/sinav/');
  await page.evaluate(() => document.dispatchEvent(new CustomEvent('op:metin-liderlik', { detail: { idx: 0, ad: '1 - deneme metni (300 kelime)', sadeceGor: false } })));
  const pencere = page.locator('[data-op-liderlik]');
  await expect(pencere.locator('[data-ml-donem="tum"] li')).toHaveCount(3);
  await expect(pencere.locator('[data-ml-panel]:visible')).toHaveCount(1);
  if (process.env.GORUNTU) await pencere.screenshot({ path: process.env.GORUNTU + '/dolu.png' });
  await pencere.getByRole('button', { name: 'Son 24 saat' }).click();
  await expect(pencere.locator('[data-ml-bos="gun"]')).toBeVisible();
  await expect(pencere.locator('[data-ml-panel="tum"]')).toBeHidden();
  if (process.env.GORUNTU) await pencere.screenshot({ path: process.env.GORUNTU + '/bos.png' });

  // Pencerede ayrı deneme düğmesi ya da yazı alanı yoktur.
  await pencere.getByRole('button', { name: 'Kapat' }).click();
  await page.evaluate(() => document.dispatchEvent(new CustomEvent('op:metin-liderlik', { detail: { idx: 0, ad: '1 - deneme metni (300 kelime)', sadeceGor: true } })));
  await expect(pencere.locator('[data-ml-basla], textarea')).toHaveCount(0);
  await expect(pencere.locator('[data-ml-panel="tum"]')).toBeVisible();

  if (process.env.GORUNTU) {
    await pencere.getByRole('button', { name: 'Kapat' }).click();
    await page.setViewportSize({ width: 375, height: 700 });
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
    await page.evaluate(() => document.dispatchEvent(new CustomEvent('op:metin-liderlik', { detail: { idx: 0, ad: '1 - deneme metni (300 kelime)', sadeceGor: false } })));
    await expect(pencere.locator('[data-ml-donem="tum"] li')).toHaveCount(3);
    await pencere.screenshot({ path: process.env.GORUNTU + '/mobil-koyu.png' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await pencere.screenshot({ path: process.env.GORUNTU + '/koyu.png' });
  }
});
