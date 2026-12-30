import { test, expect } from '@playwright/test';

for (const width of [375,1366]) {
  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('Kurum amblemleri, MTSK ve tarihçe '+width,async({page})=>{
    test.setTimeout(45000);
    page.setDefaultTimeout(7000);
    await page.setViewportSize({ width, height: 830 });
    await page.goto('/gys-app/');
    const dialog=page.locator('dialog.gys-sihirbaz-pencere');
    await expect(dialog).toBeVisible({timeout:20000});
    const logos=dialog.locator('.sh-logo');
    await expect(logos).toHaveCount(15);
    expect(await logos.evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).overflow==='hidden' && getComputedStyle(n).borderRadius==='50%'))).toBe(true);
    for (const id of ['kurum-meb','mtsk-ehliyet','mtsk-esina']) await dialog.locator('[data-sh-sec="'+id+'"]').click();
    await expect(dialog.locator('a.btn')).toHaveAttribute('href','https://esinavdeneme.meb.gov.tr/');
    await expect(dialog.locator('[data-sh-devam]')).toHaveCount(0);
    await dialog.locator('[data-sh-onceki]').click();
    await expect(dialog.locator('[data-sh-sec="mtsk-esina"]')).toBeVisible();
    await page.goto('/gys-app/ilanlar/');
    if (await dialog.isVisible()) await dialog.locator('[data-sh-kapat]').first().click();
    const panel=page.locator('[data-takvim]');
    await expect(panel).toBeVisible();
    await expect(panel.locator('[data-kurum] option')).toHaveCount(16);
    for(const id of (await panel.locator('[data-kurum] option').evaluateAll(o=>o.map(el=>(el as HTMLOptionElement).value))).slice(1)){
      await panel.locator('[data-kurum]').selectOption(id);
      await expect(panel.locator('li:visible').first()).toHaveAttribute('data-yer',id);
    }
    await panel.locator('[data-kurum]').selectOption('kurum-adalet');
    await panel.locator('[data-zaman]').selectOption('eski');
    await panel.locator('[data-tur]').selectOption('Sınav');
    await expect(panel.locator('li:visible').first()).toContainText('Geçmiş');
    await expect(panel.locator('time[datetime="2023-08-19"]')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  });
}
