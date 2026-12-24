import { expect, test } from '@playwright/test';

test('klavye düğmesinin yanından tam ekrana girilir, yazma alanı odaklanır', async ({ page }) => {
  await page.goto('/on-parmak-app/sinav/?grup=pgm-2026&metin=1&sure=180&mod=imlasiz&klavye=f');
  const ac = page.locator('[data-op-kb-toggle] + [data-op-tamekran-ac]');
  await expect(ac).toHaveText('Tam ekran');
  await ac.click();
  await expect(ac).toBeHidden();
  await expect(page.locator('[data-op-giris]')).toBeFocused();
  await page.locator('[data-op-tamekran-cik]').click();
  await expect(ac).toBeVisible();
});
