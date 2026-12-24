import { test, expect } from '@playwright/test';
import veri from '../src/data/kamu-misafirhaneleri.json' with { type: 'json' };

const SPAM_DOMAIN_RE = /(firmasec\.com|tikla\.com\.tr|polisevi\.net|ogretmenevine\.com|business\.site|eatbu\.com|tr\.gg|karasoft\.gen\.tr)/i;
const GECERLI_CID_RE = /1s0x[1-9a-f][0-9a-f]*:0x[1-9a-f]/i;

const normAd = (s: string) =>
  s
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLocaleLowerCase('tr-TR')
    .replace(/\s+/g, ' ')
    .trim();

test.describe('Türkiye Kamu Misafirhaneleri Haritası, İl Sayfaları ve Veri Doğrulaması', () => {
  test('tüm 81 il verisinde sıfır bozuk Google Maps/non-ASCII URL, sıfır spam web, sıfır mükerrer ve >=%95 kurumsal link vardır', () => {
    let toplamWeb = 0;
    let toplamWebVeyaKurum = 0;
    let toplamHarita = 0;
    let toplamYandex = 0;
    const hataliUrller: string[] = [];
    const bozukHaritaUrlleri: string[] = [];
    const spamWebler: string[] = [];
    const mukerrerler: string[] = [];

    for (const il of veri.iller) {
      const gorulenAdlar = new Set<string>();
      for (const t of il.tesisler as any[]) {
        if (t.web) toplamWeb++;
        if (t.web || t.kurumWeb) toplamWebVeyaKurum++;
        if (t.haritaDogrulandi) toplamHarita++;
        if (t.yandexMaps) toplamYandex++;
        expect(t.googleMaps).toMatch(/^https:\/\/(?:www\.)?google\.com\/maps\//);
        expect(t.yandexMaps).toMatch(/^https:\/\/yandex\.com\.tr\/maps\//);
        expect(t.ad.startsWith('ve ')).toBe(false);
        expect(t.ad).not.toMatch(/^(Adresi|Telefonu?|Tel):/i);

        const gm = String(t.googleMaps || '');
        if (/\/maps\/place\/@/.test(gm)) {
          bozukHaritaUrlleri.push(`${il.ad} / ${t.ad}: ${gm}`);
        }
        if (gm.includes('/maps/place/') && (!gm.includes('data=') || gm.includes('0x0:0x0') || !GECERLI_CID_RE.test(gm))) {
          bozukHaritaUrlleri.push(`${il.ad} / ${t.ad} [Place eksik CID]: ${gm}`);
        }

        if (t.web && SPAM_DOMAIN_RE.test(String(t.web))) {
          spamWebler.push(`${il.ad} / ${t.ad}: ${t.web}`);
        }

        const anahtar = normAd(t.ad);
        if (gorulenAdlar.has(anahtar)) {
          mukerrerler.push(`${il.ad} / ${t.ad}`);
        }
        gorulenAdlar.add(anahtar);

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
    expect(bozukHaritaUrlleri).toEqual([]);
    expect(spamWebler).toEqual([]);
    expect(mukerrerler).toEqual([]);
    expect(toplamYandex).toBe(veri.toplamTesis);
    expect(toplamWeb).toBeGreaterThanOrEqual(750);
    expect(toplamHarita).toBeGreaterThanOrEqual(1100);
    expect(toplamWebVeyaKurum / veri.toplamTesis).toBeGreaterThanOrEqual(0.95);

    // Ağrı altında Aksaray kaydı kalmamalı
    const agri = veri.iller.find((x) => x.plaka === '04')!;
    expect(agri.tesisler.some((t) => t.ad.includes('Aksaray'))).toBe(false);

    // Sakarya özel kontrolleri
    const sakarya = veri.iller.find((x) => x.plaka === '54')!;
    const sakOrman = sakarya.tesisler.find((t) => t.ad.includes('Sakarya Orman'));
    expect(sakOrman?.web).toContain('ogm.gov.tr/sakaryaobm');
    const sakPolis = sakarya.tesisler.find((t) => t.ad.includes('Sakarya Polisevi'));
    expect(sakPolis?.googleMaps).toContain('query=');
    expect(sakarya.tesisler.filter((t) => t.ad.includes('Sakarya Büyükşehir Öğretmenevi'))).toHaveLength(1);

    // İl merkezi polisevleri başka ilçeye bağlanmamış olmalı
    const konya = veri.iller.find((x) => x.plaka === '42')!;
    const konyaPolis = konya.tesisler.find((t) => t.ad.includes('Konya Polisevi'));
    expect(konyaPolis?.googleMaps ?? '').not.toContain('Ere%C4%9Fli');

    const tekirdag = veri.iller.find((x) => x.plaka === '59')!;
    const tekirdagPolis = tekirdag.tesisler.find((t) => t.ad.includes('Tekirdağ Polisevi'));
    expect(tekirdagPolis?.googleMaps ?? '').not.toContain('%C3%87erkezk%C3%B6y');
  });

  test('ana harita sayfası 81 il, görünür gerçek web domaini, Google + Yandex Maps linkleri ve sıfır taşma ile çalışır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/kamu-misafirhaneleri/');
    await expect(page.locator('h1')).toContainText('Kamu Misafirhaneleri');
    await expect(page.locator('.km-il-chip')).toHaveCount(81);

    // Varsayılan Sakarya seçili olmalı ve gerçek alan adı + Google + Yandex Maps linkleri görünmeli
    await expect(page.locator('[data-km-il-baslik]')).toContainText('Sakarya');
    await expect(page.locator('[data-km-kartlar]')).toContainText('Sakarya Polisevi');
    await expect(page.locator('[data-km-kartlar]')).toContainText('Tesis Web Sitesi (sakarya.pol.tr)');
    await expect(page.locator('[data-km-kartlar]')).toContainText('ogm.gov.tr');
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

test('Rehberde tesis ayrıntıları, telefonlar ve ilk 30 sonrasındaki eşleşmeler erişilebilir', async ({ page }) => {
  await page.goto('/kamu-misafirhaneleri/?il=sakarya');
  const ilk = page.locator('.km-kart').first();
  await expect(ilk.locator('a[href^="tel:"]')).toHaveCount(2);
  await expect(ilk.locator('.km-aciklama')).toBeHidden();
  await ilk.locator('summary').press('Enter');
  await expect(ilk.locator('.km-aciklama')).toBeVisible();
  await expect(ilk.locator('.km-aciklama')).toContainText('Örnek ücret');
  const ara = page.locator('[data-km-ara]');
  await ara.fill('Öğretmenevi');
  await expect(page.locator('.km-harita-panel')).toBeHidden();
  await expect(page.locator('.km-kart')).toHaveCount(30);
  await page.locator('[data-km-devam]').click();
  await expect(page.locator('.km-kart')).toHaveCount(60);
  await expect(page.locator('.km-kart').nth(30)).toBeFocused();
  await ara.fill('eşleşmeyentesis123');
  await expect(page.locator('.km-sutunlar')).toBeHidden();
  await expect(page.locator('[data-km-devam]')).toBeHidden();
  await ara.clear();
  await expect(page.locator('.km-harita-panel')).toBeVisible();
  await expect(page.locator('.km-sutunlar')).not.toHaveAttribute('hidden');
});

test('Tesis satırları farklı genişliklerde sayfa dışına taşmaz', async ({ page }) => {
  for (const path of ['/kamu-misafirhaneleri/?il=ankara', '/kamu-misafirhaneleri/sakarya/']) {
    await page.goto(path);
    await page.locator('.km-kart summary').first().press('Enter');
    for (const width of [320, 390, 768, 1024, 1100, 1440]) {
      await page.setViewportSize({ width, height: 880 });
      const hatalar = await page.locator('.km-kart').evaluateAll((satirlar) =>
        satirlar.filter((satir) => {
          const sag = satir.getBoundingClientRect().right;
          return sag > document.documentElement.clientWidth + 1 ||
            Array.from(satir.querySelectorAll('summary, a, strong, h2, h3')).some((el) => el.getBoundingClientRect().right > sag + 1);
        }).length);
      expect(hatalar, path + ' ' + width).toBe(0);
    }
  }
});
