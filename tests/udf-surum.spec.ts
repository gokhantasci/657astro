import { test, expect } from '@playwright/test';

for (const width of [375, 1440]) {
  test('UDF indirme kartı ve kılavuzu ' + width, async ({page}) => {
    await page.setViewportSize({width, height: 850});
    await page.route('**/_657-servis/api/**', r => r.fulfill({json:{sayi:0, aktarim:true}}));
    await page.goto('/dosyalar/');
    await page.locator('#dosSearchInput').fill('macos');
    const card=page.locator('#udf-belge-studyosu');
    await expect(page.locator('[data-dos-card]:visible')).toHaveCount(1);
    await expect(card).toBeVisible();
    await expect(card).not.toContainText(/\bCAS\b/);
    await expect(card.getByRole('link',{name:'Windows (.exe)'})).toHaveAttribute('href',/udf-belge-studyosu\.exe\?v=/);
    const mac=card.getByRole('button',{name:'macOS'});
    const preview=await mac.isVisible();
    await (preview ? mac : card.locator('.dos-guide')).click();
    const box=page.getByRole('dialog');
    await expect(box).toBeVisible();
    if (preview) {
      await expect(box.locator('[data-mac-paket]')).toHaveCount(2);
      await expect(box.getByRole('link',{name:/Apple Silicon/})).toHaveAttribute('href',/arm64\.zip$/);
      await expect(box.getByRole('link',{name:/Intel/})).toHaveAttribute('href',/x64\.zip$/);
    } else {
      await expect(box.locator('[data-mac-paket]')).toHaveCount(0);
      await expect(box.getByRole('link',{name:/web editörünü/})).toBeVisible();
    }
    expect(await box.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(box).not.toBeVisible();
    await card.locator('.dos-guide').click();
    await box.getByRole('button',{name:'Kapat'}).click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}
