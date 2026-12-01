import { test, expect } from '@playwright/test';
import veri from '../src/data/kamu-misafirhaneleri.json' with { type: 'json' };

test.describe('Türkiye Kamu Misafirhaneleri Haritası, İl Sayfaları ve Veri Doğrulaması', () => {
  test('tüm 81 il verisinde sıfır bozuk non-ASCII URL, yanlış il veya ilçe çarpışması vardır', () => {
    let toplamWeb = 0;
    let toplamHarita = 0;
    let toplamYandex = 0;
    const hataliUrller: string[] = [];

    for (const il of veri.iller) {
      for (const t of il.tesisler as any[]) {
        if (t.web) toplamWeb++;
        if (t.haritaDogrulandi) toplamHarita++;
        if (t.yandexMaps) toplamYandex++;
        expect(t.googleMaps).toMatch(/^https:\/\/(?:www\.)?google\.com\/maps\//);
        expect(t.yandexMaps).toMatch(/^https:\/\/yandex\.com\.tr\/maps\//);
        expect(t.ad.startsWith('ve ')).toBe(false);

        for (const field of ['web', 'kurumWeb', 'googleMaps', 'yandexMaps', 'sosyal']) {
          const val = String(t[field] || '');
          if (val && /[^\x00-\x7F]/.test(val)) {
            hataliUrller.push(`${il.ad} / ${t.ad} [${field}]: ${val}`);
          }
        }
        // Genel il valilik kök adresi yanlışlıkla tesis web sitesi yapılmamalı
        if (t.web) {
          expect(t.web).not.toMatch(/^https?:\/\/(?:www\.)?[a-z0-9-]+\.gov\.tr\/?$/);
        }
      }
    }

    expect(hataliUrller).toEqual([]);
    expect(toplamYandex).toBe(veri.toplamTesis);
    expect(toplamWeb).toBeGreaterThanOrEqual(750);
    expect(toplamHarita).toBeGreaterThanOrEqual(1100);

    // Ağrı altında Aksaray kaydı kalmamalı
    const agri = veri.iller.find((x) => x.plaka === '04')!;
    expect(agri.tesisler.some((t) => t.ad.includes('Aksaray'))).toBe(false);

    // İl merkezi polisevleri başka ilçeye bağlanmamış olmalı
    const konya = veri.iller.find((x) => x.plaka === '42')!;
    const konyaPolis = konya.tesisler.find((t) => t.ad.includes('Konya Polisevi'));
    expect(konyaPolis?.googleMaps ?? '').not.toContain('Ere%C4%9Fli');

    const tekirdag = veri.iller.find((x) => x.plaka === '59')!;
    const tekirdagPolis = tekirdag.tesisler.find((t) => t.ad.includes('Tekirdağ Polisevi'));
    expect(tekirdagPolis?.googleMaps ?? '').not.toContain('%C3%87erkezk%C3%B6y');
  });

  test('ana harita sayfası 81 il, gerçek web, Google + Yandex Maps linkleri ve sıfır taşma ile çalışır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/kamu-misafirhaneleri/');
    await expect(page.locator('h1')).toContainText('Kamu Misafirhaneleri');
    await expect(page.locator('.km-il-chip')).toHaveCount(81);

    // Varsayılan Sakarya seçili olmalı ve gerçek Google + Yandex Maps + tesis web linkleri bulunmalı
    await expect(page.locator('[data-km-il-baslik]')).toContainText('Sakarya');
    await expect(page.locator('[data-km-kartlar]')).toContainText('Sakarya Polisevi');
    await expect(page.locator('[data-km-kartlar]')).toContainText('Tesis Web Sitesi');
    await expect(page.locator('[data-km-kartlar]')).toContainText('Google Maps Konumu');
    await expect(page.locator('[data-km-kartlar]')).toContainText('Yandex Harita Konumu');

    // Haritada Ankara'ya tıklayınca yan panel güncellenir
    await page.locator('#il-06').click();
    await expect(page.locator('[data-km-il-baslik]')).toContainText('Ankara');
    await expect(page.locator('[data-km-kartlar]')).toContainText('Ankara Hakimevi');
    await expect(page.locator('[data-km-il-link]')).toHaveAttribute('href', '/kamu-misafirhaneleri/ankara/');

    // Canlı arama
    await page.locator('[data-km-ara]').fill('Hakimevi');
    await expect(page.locator('[data-km-il-baslik]')).toContainText('Arama Sonuçları');
    await expect(page.locator('[data-km-kartlar]')).toContainText('İstanbul Hakimevi');

    // Sendika filtresi
    await page.locator('[data-km-ara]').fill('');
    await page.locator('#il-06').click();
    await page.locator('[data-km-kurum="Sendika"]').click();
    await expect(page.locator('[data-km-kartlar]')).toContainText('Eğitim-Bir-Sen');

    // Mobil taşma kontrolü
    await page.setViewportSize({ width: 375, height: 812 });
    const tasma = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(tasma).toBeLessThanOrEqual(2);
  });

  test('Sakarya il sayfası SEO, fiyat, gerçek web ve Google + Yandex Maps bağlantılarıyla açılır', async ({ page }) => {
    await page.goto('/kamu-misafirhaneleri/sakarya/');
    await expect(page.locator('h1')).toContainText('Sakarya Kamu Misafirhaneleri');
    expect(await page.locator('.kmi-kart').count()).toBeGreaterThanOrEqual(5);
    await expect(page.locator('main')).toContainText('Sakarya Polisevi');
    await expect(page.locator('main')).toContainText('Sakarya Büyükşehir Öğretmenevi');
    await expect(page.locator('main')).toContainText('120,00 TL');
    await expect(page.locator('a[href*="sakaryaogretmenevi.meb.k12.tr"]').first()).toBeVisible();
    await expect(page.locator('a[href*="yandex.com.tr/maps"]').first()).toBeVisible();

    const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(schemas.join('')).toContain('ItemList');
    expect(schemas.join('')).toContain('FAQPage');
    expect(schemas.join('')).toContain('BreadcrumbList');
  });
});
