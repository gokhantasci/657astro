import { expect, test } from '@playwright/test';

const selection = {
  surum: 2, seciliDugumId: 'yazi-isleri-muduru', secimOnayli: true, gunlukHedef: 50,
  tercih: { adet: '20', mod: 'klasik' }, sinavlar: {},
};

for (const width of [1366, 390]) {
  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme(`çalışma alanı ve sınav kapsamı ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript((depo) => {
      if (!localStorage.getItem('657:gys:v2')) localStorage.setItem('657:gys:v2', JSON.stringify(depo));
    }, selection);
    await page.goto('/gys-app/');
    await expect(page.locator('[data-gys-gun-sayac]')).toContainText(/Bugün\s*0\s*\/\s*50/);
    await expect(page.locator('[data-gys-form-dolu]')).toHaveText('0 / 80');
    const settings = page.locator('.gys-test-ayarlari');
    await expect(settings).not.toHaveAttribute('open', '');
    await settings.locator('summary').click();
    await expect(settings.locator('select[name=seviye]')).toBeVisible();
    await expect(settings.locator('select[name=mod]')).toBeVisible();
    await settings.locator('summary').click();
    await page.getByRole('button', {name:'20 karışık soru çöz'}).click();
    await expect(page.locator('[data-gys-soru-metin]')).toBeVisible({timeout: 25_000});
    await expect(page.locator('[data-gys-sira]')).toHaveText('Soru 1 / 20');
    await expect(page.locator('[data-gys-serit]')).toHaveCount(0);
    if (width > 1000) await expect(page.locator('[data-gys-optik]')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await page.getByRole('button', {name:'Çık ve kaydet'}).click();
    await expect(page.locator('[data-gys-devam-et]')).toHaveText('Devam et');
    await page.goto('/gys-app/konular/');
    await expect(page.locator('[data-gys-stat-secim]')).toContainText('Yazı İşleri Müdürü');
    const scope = page.locator('[data-gys-sinavim-konu]');
    await expect(scope).toBeVisible();
    await expect(scope).toContainText(/Sınavda 6 soru · bankada [\d.]+ soru/);
    await page.getByRole('button', {name:'Tüm konular',exact:true}).click();
    await expect(page.locator('[data-gys-tum-konular]')).toBeVisible();
    await page.getByRole('button', {name:'Sınavım',exact:true}).click();
    await expect(scope).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
  });
}
