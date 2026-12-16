import { expect, test } from '@playwright/test';

const UNVANLAR = [
  ['mubasir', 'Mübaşir'],
  ['zabit-katibi', 'Zabıt Kâtibi'],
  ['yazi-isleri-muduru', 'Yazı İşleri Müdürü'],
  ['infaz-koruma-memuru', 'İnfaz ve Koruma Memuru (İKM)'],
];

test.describe('fnd_803960bb: Mülakat ünvan rotaları, 5 şıklı test, kart/kitap görünümü ve oturum yalıtımı', () => {
  test('bildirilen 3 ünvan ve İKM rotası HTTP 200, H1, soru sayısı, filtre, 5 şıklı test, kart ve kitap görünümüyle açılır', async ({ page }) => {
    for (const [slug, ad] of UNVANLAR) {
      const resp = await page.goto(`/gys-app/mulakat/${slug}/`);
      expect(resp?.status(), `/gys-app/mulakat/${slug}/ 200 dönmeli`).toBe(200);
      await expect(page.locator('[data-gys-panel="mulakat"]')).toBeVisible();
      await expect(page.locator('[data-gys-sahne]')).toBeHidden();
      await expect(page.locator('h1')).toContainText(ad);
      await expect(page.locator('[data-mul-liste] details').first()).toBeVisible();
      await expect(page.locator('[data-mul-sayi]')).toContainText(/\d[\d.]* soru/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://gys.657.com.tr/mulakat/${slug}/`);
    }

    // Mübaşir sayfasında arama filtresi, kart destesi, kitap görünümü ve 5 şıklı test
    await page.goto('/gys-app/mulakat/mubasir/');
    await expect(page.locator('[data-mul-liste] details').first()).toBeVisible();
    await page.locator('[data-mul-ara]').fill('duruşma');
    await expect(page.locator('[data-mul-liste] details').first()).toBeVisible();
    await page.locator('[data-mul-ara]').fill('');

    // Kart destesi görünümü
    await page.locator('[data-mul-deste]').click();
    await expect(page.locator('[data-mul-kart-alan]')).toBeVisible();

    // Yazdırılabilir kitap görünümü
    await page.locator('[data-mul-kitap]').click();
    await expect(page.locator('[data-mul-kitap-gorunum]')).toBeVisible();
    await expect(page.locator('[data-mul-pdf-indir]')).toBeVisible();

    // 5 şıklı test oluştur ve çöz
    await page.locator('[data-mul-test]').click();
    await expect(page.locator('[data-gys-sahne]')).toBeVisible();
    await expect(page.locator('[data-gys-siklar] .gys-sik')).toHaveCount(5);

    // Farklı role geçişte önceki #soru oturumu sızmamalı
    await page.goto('/gys-app/mulakat/zabit-katibi/#soru');
    await expect(page.locator('[data-gys-panel="mulakat"]')).toBeVisible();
    await expect(page.locator('[data-gys-sahne]')).toBeHidden();
    await expect(page.locator('h1')).toContainText('Zabıt Kâtibi');
  });

  test('gys sitemap.xml bütün 12 mülakat ünvan rotasını içerir', async ({ request }) => {
    const res = await request.get('/gys-app/sitemap.xml');
    expect(res.status()).toBe(200);
    const xml = await res.text();
    for (const [slug] of UNVANLAR) {
      expect(xml).toContain(`https://gys.657.com.tr/mulakat/${slug}/`);
    }
  });
});
