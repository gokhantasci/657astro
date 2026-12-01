import { test, expect } from '@playwright/test';
import veri from '../src/data/alternatif-cozum-suclari.json' with { type: 'json' };

test.describe('Alternatif Çözümler suç listesi ve haber entegrasyonu', () => {
  test('birleşik veri dosyası üç resmî PDF kaydını eksiksiz ve temiz içerir', () => {
    expect(veri.ozet.basitSayisi).toBe(527);
    expect(veri.ozet.seriSayisi).toBe(20);
    expect(veri.ozet.uzlasmaYetiskinSsc).toBe(80);
    expect(veri.ozet.uzlasmaSadeceSsc).toBe(45);
    expect(veri.ozet.uzlasmaToplam).toBe(125);
    expect(veri.ozet.toplamSatir).toBe(618);
    expect(veri.ozet.cokluUsul).toBe(54);
    expect(veri.suclar).toHaveLength(618);

    const kasten86_2 = veri.suclar.find((s) => s.kanunNo === '5237' && s.madde === '86/2');
    expect(kasten86_2).toBeTruthy();
    expect(kasten86_2?.basit).toBe(true);
    expect(kasten86_2?.seri).toBe(false);
    expect(kasten86_2?.uzlasma).toBe('yetiskin_ve_ssc');

    const tecavuz154_2 = veri.suclar.find((s) => s.kanunNo === '5237' && s.madde === '154/2');
    expect(tecavuz154_2).toBeTruthy();
    expect(tecavuz154_2?.seri).toBe(true);

    const afet7269 = veri.suclar.find((s) => s.kanunNo === '7269' && s.madde === '47/b');
    expect(afet7269).toBeTruthy();

    for (const s of veri.suclar) {
      expect(s.sucAdi).not.toContain('Kastenyaralama');
      expect(s.sucAdi).not.toMatch(/^\d{3,4}\s+SAYILI\s+/);
      expect(s.madde.length).toBeGreaterThan(0);
    }
  });

  test('/alternatif-cozum-suclari/ tek tabloda arama, usul filtresi, masaüstü ve mobil düzeni çalışır', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/alternatif-cozum-suclari/');

    await expect(page.locator('[data-ac-rows] tr')).toHaveCount(50);
    await expect(page.locator('[data-ac-kart="seri"] .ac-kart__sayi')).toHaveText('20');

    // Arama ile aynı suçta birden fazla usulün tek satırda göründüğünü doğrula
    await page.locator('#acAra').fill('86/2');
    await expect(page.locator('[data-ac-rows] tr').first()).toContainText('86/2');
    const satir86_2 = page.locator('[data-ac-rows] tr').filter({ hasText: '5237 m. 86/2' }).first();
    await expect(satir86_2).toContainText('Tabi (CMK 251)');
    await expect(satir86_2).toContainText('Yetişkin + SSÇ');

    // Sıfırla ve Seri Muhakeme filtresine bas
    await page.locator('[data-ac-sifirla]').click();
    await page.locator('[data-ac-usul="seri"]').click();
    await expect(page.locator('[data-ac-rows] tr')).toHaveCount(20);
    await expect(page.locator('[data-ac-rows]')).toContainText('154/2');

    // Sadece SSÇ uzlaştırma filtresi
    await page.locator('[data-ac-usul="sadece_ssc"]').click();
    await expect(page.locator('[data-ac-rows] tr')).toHaveCount(45);
    await expect(page.locator('[data-ac-rows]')).toContainText('Sadece SSÇ');

    // Masaüstü taşma yok
    const masaustuTasma = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    expect(masaustuTasma).toBe(true);

    // Mobil 390px etiketli kart düzeni ve sıfır taşma
    await page.setViewportSize({ width: 390, height: 844 });
    const theadDisplay = await page.locator('.ac-tablo thead').evaluate((el) => getComputedStyle(el).display);
    expect(theadDisplay).toBe('none');
    await expect(page.locator('.ac-tablo tbody td[data-etiket]').first()).toBeVisible();
    const mobilTasma = await page.evaluate(() => document.documentElement.scrollWidth <= 391);
    expect(mobilTasma).toBe(true);
  });

  test('haber yazısı görselle açılır ve /alternatif-cozum-suclari/ bağlantısını taşır', async ({ page }) => {
    await page.goto('/basit-yargilama-seri-muhakeme-ve-uzlastirma-suclari-tek-tabloda/');
    await expect(page.locator('h1')).toContainText('Basit Yargılama, Seri Muhakeme ve Uzlaştırma');
    const imgWidth = await page.locator('article.article img').evaluate((img: HTMLImageElement) => img.naturalWidth);
    expect(imgWidth).toBeGreaterThan(0);
    await expect(page.locator('article.article a[href="/alternatif-cozum-suclari/"]').first()).toBeVisible();
  });

  test('Alternatif Çözümler anasayfa filtresinde ve kurum haberleri arşivinde listelenir', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('label[for="kaynak-alternatifcozumler"]')).toHaveText('Alternatif Çözümler');

    await page.goto('/kurum-haberleri/alternatif-cozumler/');
    await expect(page.locator('h1')).toContainText('Alternatif Çözümler');
    expect(await page.locator('ul.news li').count()).toBeGreaterThanOrEqual(5);
  });
});
