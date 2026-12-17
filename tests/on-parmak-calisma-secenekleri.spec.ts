import { expect, test } from '@playwright/test';

test('yazdığını gizle ve hatalı kelimeyi düzeltmeden geçme', async ({ page }) => {
  const hatalar: string[] = [];
  page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/on-parmak-app/sinav/');
  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-ayar-tab="diger"]').click();
  await page.locator('[data-op-gerisayim-chk]').uncheck();
  await page.locator('[data-op-hata-kilit-chk]').check();
  await page.locator('[data-op-yazi-gizle-chk]').check();
  await page.locator('[data-op-ayar-modal] button[value="tamam"]').click();
  const giris = page.locator('[data-op-giris]');
  await giris.click();
  // ilk odakta açılan çalışma biçimi penceresi
  await page.locator('dialog[open] [data-op-modal-calisma-btn]').click();
  await expect(giris).toHaveClass(/op-yazi-gizli/);
  await expect(giris).toHaveCSS('color', 'rgba(0, 0, 0, 0)');
  await giris.pressSequentially('zzz ');
  await expect(giris).toHaveValue('zzz');
  await giris.press('Enter');
  await expect(giris).toHaveValue('zzz');
  for (let i = 0; i < 3; i++) await giris.press('Backspace');
  const ilk = (await page.locator('[data-op-hedef]').innerText().catch(() => '')).trim();
  expect(ilk.length).toBeGreaterThan(0);
  await giris.pressSequentially(`${ilk.split(/\s+/)[0]} `);
  await expect(giris).toHaveValue(`${ilk.split(/\s+/)[0]} `);
  expect(hatalar).toEqual([]);
});
