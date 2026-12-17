import { expect, test } from '@playwright/test';

test('bulunamayan adres sorgusuz olarak bildirilir', async ({ page }) => {
  const istek = page.waitForRequest((r) => r.url().includes('/_657-servis/api/kayip-sayfa'));
  await page.route('**/_657-servis/api/kayip-sayfa', (r) => r.fulfill({ status: 204 }));
  await page.goto('/boyle-bir-sayfa-yok/?gizli=1');
  expect((await istek).postDataJSON()).toEqual({ yol: '/boyle-bir-sayfa-yok/', kaynak: '' });
});
