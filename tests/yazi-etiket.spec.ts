import { test, expect } from '@playwright/test';

test.describe('Haber odak anahtar kelime ve etiket (tag) mimarisi', () => {
  test('On Parmak tanıtım yazısı hedef anahtar kelimeleri, etiketleri ve JSON-LD yapısını içerir', async ({ page }) => {
    await page.goto('/onparmak-657-klavye-sinavi-ve-ders-platformu-yayinda/');

    await expect(page.locator('h1')).toContainText(/On Parmak Çalışma/i);
    const govdeMetni = (await page.locator('article.article').textContent()) ?? '';
    for (const kw of ['zabıt katibi', 'icra katibi', 'katiplik metinleri', 'on parmak çalışma']) {
      expect(govdeMetni.toLocaleLowerCase('tr-TR')).toContain(kw);
    }

    const etiketBaglantilari = page.locator('.article__etiketler a');
    await expect(etiketBaglantilari).toHaveCount(5);
    await expect(page.locator('.article__etiketler')).toContainText('#on parmak çalışma');
    await expect(page.locator('.article__etiketler')).toContainText('#zabıt katibi');
    await expect(page.locator('.article__etiketler')).toContainText('#icra katibi');
    await expect(page.locator('.article__etiketler')).toContainText('#katiplik metinleri');

    const ldList = await page.locator('script[type="application/ld+json"]').allTextContents();
    const schemas = ldList.flatMap((t) => JSON.parse(t));
    const article = schemas.find((s) => s['@type'] === 'Article');
    expect(article).toBeTruthy();
    expect(article.about?.name).toBe('on parmak çalışma');
    expect(article.keywords).toContain('zabıt katibi');
    expect(article.keywords).toContain('icra katibi');
    expect(article.keywords).toContain('katiplik metinleri');
  });

  test('/yazilar/etiket/ ve /yazilar/etiket/on-parmak-calisma/ sayfaları ve site haritası geçerlidir', async ({ page, request }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/yazilar/etiket/');
    await expect(page.locator('h1')).toHaveText('Yazı ve Haber Etiketleri');
    expect(await page.locator('.etiket-kart').count()).toBeGreaterThanOrEqual(20);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

    await page.goto('/yazilar/etiket/on-parmak-calisma/');
    await expect(page.locator('h1')).toContainText(/on parmak çalışma/i);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/yazilar\/etiket\/on-parmak-calisma\/$/);
    expect(await page.locator('[data-yazi-kaydi]').count()).toBeGreaterThanOrEqual(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

    const smRes = await request.get('/sitemap-sayfalar.xml');
    expect(smRes.status()).toBe(200);
    const smBody = await smRes.text();
    expect(smBody).toContain('/yazilar/etiket/</loc>');
    expect(smBody).toContain('/yazilar/etiket/on-parmak-calisma/</loc>');
  });
});
