import { test, expect } from '@playwright/test';
import { desteklenenYaziSluglari, yaziUnvanMaasOzeti } from '../src/lib/yazi-unvan-maas';

test('tüm eşlenen yazılar geçerli kadrolu, sözleşmeli ve emekli maaş verisi üretir', () => {
  expect(desteklenenYaziSluglari.length).toBeGreaterThanOrEqual(30);
  for (const slug of desteklenenYaziSluglari) {
    const ozet = yaziUnvanMaasOzeti(slug);
    expect(ozet, `${slug} özeti null dönmemeli`).not.toBeNull();
    expect(ozet!.satirlar.length).toBeGreaterThan(0);
    for (const s of ozet!.satirlar) {
      expect(s.kadrolu.dusuk, `${slug} -> ${s.kadroluId} kadrolu düşük`).not.toBeNull();
      expect(s.kadrolu.yuksek, `${slug} -> ${s.kadroluId} kadrolu yüksek`).not.toBeNull();
      expect(s.kadrolu.hesapHref).toContain(`unvan=${s.unvanKodu}`);
      expect(s.emekli.aylik25, `${slug} -> ${s.kadroluId} emekli 25`).not.toBeNull();
      expect(s.emekli.aylik30, `${slug} -> ${s.kadroluId} emekli 30`).not.toBeNull();
      expect(s.emekli.ikramiye25, `${slug} -> ${s.kadroluId} ikramiye 25`).not.toBeNull();
      if (s.sozlesmeli.mevcut) {
        expect(s.sozlesmeli.dusuk, `${slug} -> ${s.kadroluId} sözleşmeli düşük`).not.toBeNull();
        expect(s.sozlesmeli.yuksek, `${slug} -> ${s.kadroluId} sözleşmeli yüksek`).not.toBeNull();
      }
    }
  }
});

test('kaloriferci atanma şartları yazısında kadrolu, sözleşmeli, emekli maaşları ve canlı hesap bağlantıları çalışır', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', err => errors.push(err.message));

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/2026-yili-adalet-bakanligi-destek-personeli-kaloriferci-atanmak-icin-sartlar-nelerdir/');

  // Geri dönüşte sonsuz akış başka bir unvanın maaş bağlantılarını da yükleyebilir.
  const ozet = page.locator('#guncel-maas-ve-hesaplama[data-yazi-maas-ozet]');
  await expect(ozet).toBeVisible();
  await expect(ozet).toContainText('Kadrolu (4/A)');
  await expect(ozet).toContainText('Sözleşmeli (4/B)');
  await expect(ozet).toContainText('Emekli (5434)');
  await expect(ozet).toContainText('Kendi Şartlarınıza Göre Nasıl Hesaplarsınız?');
  await expect(ozet).not.toContainText('NaN');
  await expect(ozet).not.toContainText('undefined');

  const tlHucreler = await ozet.locator('td.num').allTextContents();
  expect(tlHucreler.filter(t => /TL$/.test(t.trim())).length).toBeGreaterThanOrEqual(6);

  // İçindekiler menüsünde maaş bölümü bağlantısı olmalı
  await expect(page.locator('.yazi-icindekiler a[href="#guncel-maas-ve-hesaplama"]:visible')).toBeVisible();

  // Masaüstü taşma kontrolü
  const masaustuTasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(masaustuTasma).toBeLessThanOrEqual(1);

  // Mobil (390px) taşma kontrolü
  await page.setViewportSize({ width: 390, height: 844 });
  const mobilTasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(mobilTasma).toBeLessThanOrEqual(1);

  // Kadrolu Maaşını Hesapla -> Kaloriferci seçili açılmalı
  await page.setViewportSize({ width: 1280, height: 900 });
  await Promise.all([
    page.waitForURL(/\/memur-maas-hesaplama\/\?.*unvan=27/),
    ozet.getByRole('link', { name: 'Kadrolu Maaşını Hesapla' }).click(),
  ]);
  const kadroluSeciliAd = await page.locator('#unvan option:checked').textContent();
  expect(kadroluSeciliAd?.trim()).toBe('Kaloriferci');

  // Geri dön ve Sözleşmeli (4/B) Hesapla -> Destek Personeli (unvan=12) seçili açılmalı
  await page.goBack();
  await Promise.all([
    page.waitForURL(/\/sozlesmeli-memur-maas-hesaplama\/\?.*unvan=12/),
    ozet.getByRole('link', { name: 'Sözleşmeli (4/B) Hesapla' }).click(),
  ]);
  await expect(page.locator('#unvan')).toHaveValue('12');
  await expect(page.locator('[data-d-net]')).toContainText('TL');

  // Geri dön ve Emekli Maaşı ve İkramiye Hesapla -> Kaloriferci (unvan=27) seçili açılmalı
  await page.goBack();
  await Promise.all([
    page.waitForURL(/\/emekli-memur-maas-hesaplama\/\?.*unvan=27/),
    ozet.getByRole('link', { name: 'Emekli Maaşı ve İkramiye Hesapla' }).click(),
  ]);
  await expect(page.locator('#unvan')).toHaveValue('27');
  await expect(page.locator('[data-d-net]')).toContainText('TL');
  await expect(page.locator('[data-d-ikramiye]')).toContainText('TL');

  expect(errors).toEqual([]);
});

test('diğer unvan, çoklu unvan, GYS ve HSK yazılarında maaş özeti doğru gösterilir, ilgisiz yazıda gizlenir', async ({ page }) => {
  // Zabıt Katibi
  await page.goto('/2026-yili-zabit-katibi-olarak-atanmak-icin-sartlar-nelerdir/');
  await expect(page.locator('[data-yazi-maas-ozet]')).toBeVisible();
  await expect(page.locator('[data-yazi-maas-ozet]')).toContainText('Zabıt Katibi cetveli');

  // Mühendis ve İstatistikçi (çoklu unvan -> 2 grup)
  await page.goto('/2026-yili-adalet-bakanligi-muhendis-ve-istatistikci-atanmak-icin-sartlar-nelerdir/');
  await expect(page.locator('[data-yazi-maas-ozet] [data-yazi-maas-unvan]')).toHaveCount(2);

  // Sözleşmeli Bilişim Personeli (375 KHK Ek m.6 notu + 2 kıyaslama grubu)
  await page.goto('/2026-yili-adalet-bakanligi-sozlesmeli-bilisim-personeli-atanmak-icin-sartlar-nelerdir/');
  await expect(page.locator('[data-yazi-maas-ozet]')).toContainText('375 sayılı KHK Ek m. 6');
  await expect(page.locator('[data-yazi-maas-ozet] [data-yazi-maas-unvan]')).toHaveCount(2);

  // Yazı İşleri Müdürü GYS (kadrolu-only notu + emekli)
  await page.goto('/adalet-bakanligi-yazi-isleri-muduru-gorevde-yukselme-sinav-sartlari-nelerdir/');
  await expect(page.locator('[data-yazi-maas-ozet]')).toContainText('Görevde yükselme ile atanan kadrolu (4/A) unvandır.');

  // HSK 8 kadrolu personel alımı (VHKİ + İstatistikçi)
  await page.goto('/hsk-2026-yili-8-kadrolu-personel-alimi-vhki-ve-istatistikci/');
  await expect(page.locator('[data-yazi-maas-ozet] [data-yazi-maas-unvan]')).toHaveCount(2);

  // İlgisiz yazıda görünmemeli
  await page.goto('/2026-avukatlik-asgari-ucret-tarifesi-aaut/');
  await expect(page.locator('[data-yazi-maas-ozet]')).toHaveCount(0);
});
