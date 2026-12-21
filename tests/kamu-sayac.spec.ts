import {test, expect} from '@playwright/test';
import {KAMU_HESAPLARI} from '../src/lib/kamu-hesaplar';

import {EK_HESAPLAR} from '../src/lib/ek-hesaplar/index';

for (const {id, yol} of [...KAMU_HESAPLARI, ...EK_HESAPLAR]) {
  test('kamu hesap sayacı ' + id, async ({page}) => {
    const seen: string[] = [];
    await page.addInitScript(() => localStorage.setItem('657:cerez', 'ret'));
    await page.route('**/api/hesaplama', async route => {
      const req = route.request();
      if (req.method() === 'POST') seen.push(req.postDataJSON().tur);
      await route.fulfill({json:{baslangic:'2026-11-05T00:00:00+03:00',sayaclar:{[id]:{bugun:1,buHafta:1,buYil:1,toplam:1}},toplam:1}});
    });
    await page.goto(yol);
    await expect(page.locator('[data-hesap-sayaci]')).toHaveAttribute('data-hesap-sayaci', id);
    await expect(page.locator('[data-sayfa-okunma] [data-okunma-path]')).toHaveAttribute('data-okunma-path', yol);
    await expect(page.locator('[data-kh-hata], [data-eh-hata]')).toBeHidden();
    await expect.poll(() => seen.length).toBe(1);
    await page.locator(':is(#kamu-hesap-form, #ek-hesap-form) [type=submit]').click();
    await page.waitForTimeout(650); // 500 ms'lik sayaç gecikmesi geçsin.
    expect(seen).toEqual([id]);
    if (id === 'egitim-ogretim-odenegi') {
      await page.locator('#brutTutar').fill('7800');
      await page.keyboard.press('Tab');
      await expect.poll(() => seen.length).toBe(2);
    }
  });
}
