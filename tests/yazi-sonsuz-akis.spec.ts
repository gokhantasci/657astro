import { test, expect } from '@playwright/test';

const ILK_YOL = '/onparmak-657-klavye-sinavi-ve-ders-platformu-yayinda/';

test.describe('Haber sayfalarında sonsuz kaydırma (infinite scroll)', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/okunma', async (route) => {
      await route.fulfill({
        json: { sayi: 12, bugun: 3, baslangic: '2026-11-06T00:00:00+03:00' },
      });
    });
  });

  test('ilk yüklemede tek makale görünür; aşağı kaydırınca sıradaki haber yüklenir, URL ve başlık güncellenir', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(ILK_YOL);

    const akis = page.locator('[data-yazi-akis]');
    await expect(akis.locator('article.article')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('[data-yazi-akis-kontrol]')).toBeVisible();
    await expect(page.locator('[data-yazi-akis-durum]')).toContainText('Sıradaki haber:');

    const ilkBaslik = await page.title();
    const kuyruk: { path: string; title: string }[] = JSON.parse(
      (await page.locator('[data-yazi-kuyruk]').textContent()) || '[]'
    );
    expect(kuyruk.length).toBeGreaterThan(2);
    const ikinciYol = kuyruk[0].path;

    // Aşağı bekçiye doğru kaydır -> 2. haber otomatik yüklenmeli
    await page.locator('[data-yazi-akis-bekci]').scrollIntoViewIfNeeded();
    await expect(akis.locator('article.article')).toHaveCount(2, { timeout: 10000 });
    await expect(page.locator('h1')).toHaveCount(1);

    const ikinciMakale = akis.locator('article.article').nth(1);
    await expect(ikinciMakale).toHaveClass(/article--akista/);
    await expect(ikinciMakale.locator('h2.article__baslik')).toBeVisible();
    await expect(akis.locator('.yazi-akis__ayirici')).toHaveCount(1);

    // Klavye / programatik odaklanabilirlik denetimi
    await ikinciMakale.locator('h2.article__baslik').focus();
    const odaktaMi = await ikinciMakale
      .locator('h2.article__baslik')
      .evaluate((el) => document.activeElement === el);
    expect(odaktaMi).toBe(true);

    // 2. makaleye kaydır -> URL, başlık ve canonical 2. habere geçmeli
    await ikinciMakale.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await expect.poll(() => new URL(page.url()).pathname).toBe(ikinciYol);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`${ikinciYol.replace(/\//g, '\\/')}$`)
    );
    expect(await page.title()).not.toBe(ilkBaslik);

    // Tekrar en üste dön -> ilk haberin URL ve başlığı geri gelmeli
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => new URL(page.url()).pathname).toBe(ILK_YOL);
    expect(await page.title()).toBe(ilkBaslik);

    // Otomatik yüklemeyi kapatınca kaydırmayla otomatik yüklenmez; düğme ile 3. haber yüklenir
    await page.locator('[data-yazi-akis-oto]').click();
    await expect(page.locator('[data-yazi-akis-oto]')).toHaveAttribute('aria-pressed', 'false');
    await page.locator('[data-yazi-akis-bekci]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await expect(akis.locator('article.article')).toHaveCount(2);

    await page.locator('[data-yazi-akis-yukle]').click();
    await expect(akis.locator('article.article')).toHaveCount(3, { timeout: 10000 });
  });

  test('375px mobil ve koyu temada sonsuz akış yatay taşma yapmaz', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('657:tema', 'dark');
      localStorage.setItem('657:cerez', 'ret');
    });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(ILK_YOL);

    await page.locator('[data-yazi-akis-bekci]').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-yazi-akis] article.article')).toHaveCount(2, { timeout: 10000 });
    await page.locator('[data-yazi-akis] article.article').nth(1).scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);

    const tasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(tasma).toBeLessThanOrEqual(1);
  });
});
