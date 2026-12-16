import { expect, test } from '@playwright/test';
import { harmanZorlukPuani } from '../src/lib/klavye-zorluk';

test('az çalışmada sabit puan korunur, çok çalışmada performans katılır', () => {
  const metin = { toplam: 29, ortalamaNet: 50, ortalamaHataOrani: 10 };
  expect(harmanZorlukPuani(60, metin, 100, 5)).toBe(60);
  // kullanıcı puanı 50 + 50 + 10 = 100 (üst sınır), ağırlık %60 → 0,4·60 + 0,6·100 = 84
  expect(harmanZorlukPuani(60, { ...metin, toplam: 200 }, 100, 5)).toBe(84);
});

test('sıralama sayfası listeyi gösterir ve yarışı başlatır', async ({ page }) => {
  await page.route('**/_657-servis/api/klavye/**', (route) => {
    const url = route.request().url();
    const json = url.includes('liderlik')
      ? { liste: [{ ad: 'Çevik Turna 27', dogru: 180, yanlis: 3 }] }
      : url.includes('basla')
        ? { id: 'y1', metin: 'bir iki üç', sure: 180, ad: 'Sakin Kumru 41' }
        : { aktif: 4 };
    return route.fulfill({ json });
  });
  await page.goto('/on-parmak-app/siralama/');
  await expect(page.locator('[data-ys-liste]')).toContainText('Çevik Turna 27');
  await expect(page.locator('[data-op-aktif]')).toContainText('4 kişi');
  await page.getByRole('button', { name: 'Yarışa başla' }).click();
  await expect(page.locator('[data-ys-metin]')).toHaveText('bir iki üç');
  await expect(page.locator('[data-ys-durum]')).toContainText('Sakin Kumru 41');
});
