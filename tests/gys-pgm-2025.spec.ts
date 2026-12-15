import { test, expect } from '@playwright/test';
import agac from '../src/data/gys-agac.json' with { type: 'json' };
import konular from '../src/data/gys-konular.json' with { type: 'json' };
import { dugumBolumleri, dugumSorulari, konuSorulariniBul, resmiDenemeyeUygun, soruyuHazirla, type GysSoru } from '../src/lib/gys-motor';
import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve(import.meta.dirname, '../src/data');
const TUM_SORULAR: GysSoru[] = fs
  .readdirSync(dataDir)
  .filter((f) => /^gys-sorular.*\.json$/.test(f))
  .sort()
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')));

test.describe('2025 PGM GYS & ÜDS · D01–D03 Kabul Testleri', () => {
  test('Alan havuzu ilan kotasına eşitse kitapçıkta kota seçili açılır', async ({ page }) => {
    await page.goto('/gys-app/sinav/uds-muhendis-gida/uds-muhendis-gida-alan/');
    await page.locator('[data-gys-kaynak-ac]').click();
    await page.locator('[data-gys-deneme-ac]').click();
    const tumu = page.locator('[data-gys-deneme-form]').getByRole('radio', { name: /Tümü/ });
    await expect(tumu).toHaveValue('48');
    await expect(tumu).toBeChecked();
  });

  test('D01: yalnız Adalet 2025 PGM (10 GYS + 12 ÜDS) bulunur, Ek-2/D TCK içermez ve ortak soru ID paylaşılır', async ({ page }) => {
    await page.goto('/gys-app/sinavlar/');
    await expect(page.locator('h1')).toBeVisible();
    const html = await page.locator('main').textContent();
    expect(html).not.toContain('Millî Eğitim Bakanlığı');
    expect(html).not.toContain('Sağlık Bakanlığı');
    expect(html).not.toContain('İçişleri Bakanlığı');
    expect(html).toContain('Yazı İşleri Müdürü');
    expect(html).toContain('Mühendis (Elektrik-Elektronik)');

    const gysGrp = agac.kok.cocuklar[0].cocuklar.find((x) => x.id === 'adalet-pgm-gys')!;
    const udsGrp = agac.kok.cocuklar[0].cocuklar.find((x) => x.id === 'adalet-pgm-uds')!;
    expect(gysGrp.cocuklar).toHaveLength(10);
    expect(udsGrp.cocuklar).toHaveLength(12);

    const yim = gysGrp.cocuklar.find((x) => x.id === 'yazi-isleri-muduru')!;
    const yimQs = dugumSorulari(yim, TUM_SORULAR);
    expect(yimQs.some((s) => s.kanun === '5237')).toBe(false);

    // Ortak bir soru (örn. gen-uyap-001) hem GYS hem ÜDS profilinde aynı ID ile yer alır
    const udsMuh = udsGrp.cocuklar[0];
    const udsQs = dugumSorulari(udsMuh, TUM_SORULAR);
    // Ortak (genel) sorular GYS ve ÜDS ağaçlarında aynı kimlikle paylaşılır.
    const udsKimlikler = new Set(udsQs.map((s) => s.id));
    expect(yimQs.some((s) => s.id.startsWith('gen-') && udsKimlikler.has(s.id))).toBe(true);
  });

  test('D02: HMK sızıntısı yok, 5070 sızıntısı yok, 7201 m.31 düzeltildi ve çoklu seçim / erken bitir baraj kuralı çalışır', async ({ page }) => {
    const hmkKonu = konular.find((k) => k.id === '6100-hmk')!;
    const hmkQs = konuSorulariniBul(hmkKonu, TUM_SORULAR);
    expect(hmkQs.length).toBeGreaterThan(0);
    expect(hmkQs.some((s) => s.kanun === '5271')).toBe(false);

    const eimzaKonu = konular.find((k) => k.id === '5070-elektronik-imza')!;
    const eimzaQs = konuSorulariniBul(eimzaKonu, TUM_SORULAR);
    expect(eimzaQs.length).toBeGreaterThan(0);
    expect(eimzaQs.some((s) => s.kanun === 'icra')).toBe(false);

    const t24 = TUM_SORULAR.find((s) => s.id === 't7201-24')!;
    expect(t24.dogru[0]).toContain('15');
    expect(t24.dogru[0]).not.toContain('22');

    // Çoklu seçim birim testi
    const cokluSoru = TUM_SORULAR.find((s) => !(s as { pasif?: boolean }).pasif && s.tur === 'madde' && s.dogru.length >= 2)!;
    const hazir = soruyuHazirla(cokluSoru, 'coklu');
    // V6: yalnız 1 doğru + 4 yanlış (2-5 şık) uygulanır; çoklu doğru seçenek tek doğruya indirgenir.
    expect(hazir.cokluSecim).toBe(false);
    expect(hazir.dogruHarfler).toHaveLength(1);

    // Erken bitirmede baraj iddiası verilmez ("Soru çöz" ayar ekranı kaldırıldı; test adresle başlar).
    await page.goto('/gys-app/?secim=yazi-isleri-muduru&baslat=1');
    await expect(page.locator('[data-gys-sahne]')).toBeVisible();
    // Belge araçları yalnız kategori sayfalarındadır; çalışma ekranında yoktur.
    await expect(page.locator('[data-gys-araclar]')).toHaveCount(0);

    await page.locator('[data-gys-siklar] .gys-sik').first().click();
    const onay = page.locator('[data-gys-coklu-onay]');
    if (await onay.count()) await onay.click();
    await page.locator('[data-gys-bitir]').click();
    await expect(page.locator('[data-gys-sonuc]')).toContainText('Alıştırma doğruluğu');
    await expect(page.locator('[data-gys-sonuc]')).not.toContainText('barajın üzerindesin');
  });

  test('D03: kaynaklar modalı, genelKonu gizleme, Hasan Abim Elma Sever kartı ve deneme kitapçığı soru sayısı', async ({ page }) => {
    // Genel konuda mevzuat düğmesi yoktur; Hasan Abim Elma Sever kartı açılır
    await page.goto('/gys-app/konu/ataturk-inkilap-ulusal-guvenlik/');
    await page.locator('[data-gys-kaynak-ac]').click();
    await expect(page.locator('[data-gys-belge="mevzuat"]')).toHaveCount(0);
    await page.locator('[data-gys-belge="kartlar"]').click();
    await expect(page.locator('[data-gys-kart-liste]')).toContainText('Hasan Abim Elma Sever');
    await expect(page.locator('[data-gys-kart-liste]')).toContainText('H: Havza Genelgesi → A: Amasya Genelgesi → E: Erzurum Kongresi → S: Sivas Kongresi');

    // "Tümü" kitapçığa uygun kategori sorularını birer kez kullanır.
    const kategoriKimlikleri = new Set<string>(JSON.parse((await page.locator('[data-gys-araclar]').getAttribute('data-gys-soru-kimlikleri')) ?? '[]'));
    const havuzSayi = new Set(TUM_SORULAR.filter((soru) => kategoriKimlikleri.has(soru.id) &&
      !soru.pasif && resmiDenemeyeUygun(soru)).map((soru) => soru.id)).size;
    expect(havuzSayi).toBeGreaterThan(0);
    await page.locator('[data-gys-deneme-ac]').click();
    const form = page.locator('[data-gys-deneme-form]');
    const tumuEtiketi = form.locator('label').filter({ hasText: 'Tümü' });
    await expect(tumuEtiketi).toContainText(String(havuzSayi));
    await tumuEtiketi.click();
    const tumu = form.getByRole('radio', { name: /Tümü/ });
    await expect(tumu).toBeChecked();
    await expect(tumu).toHaveValue(String(havuzSayi));
    await page.getByRole('button', { name: 'Kitapçığı oluştur', exact: true }).click();
    await expect(page.locator('[data-gys-belge-bilgi]')).toContainText(`${havuzSayi} soruluk deneme kitapçığı`);
    const tumuSrc = (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc'))!;
    expect((tumuSrc.match(/class="dk-soru"/g) ?? []).length).toBe(havuzSayi);
    await page.keyboard.press('Escape');

    // Yazı İşleri Müdürü kategorisinde mevzuat düğmesi görünür ve A4 tam metin kitapçıkta gys.657.com.tr + kanun maddeleri yer alır
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/gys-app/sinav/yazi-isleri-muduru/');
    await page.locator('[data-gys-kaynak-ac]').click();
    await expect(page.locator('[data-gys-belge="mevzuat"]')).toBeVisible();
    await page.locator('[data-gys-belge="mevzuat"]').click();
    await expect(page.locator('[data-gys-belge-bilgi]')).toContainText('madde tam metni');
    const mevSrcdoc = await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc');
    expect(mevSrcdoc).toContain('657.com.tr | GYS');
    expect(mevSrcdoc).toContain('Madde 1');
    expect(mevSrcdoc).toContain('20.08.2025');

    // Süreler ve Cezalar tabloları zenginleştirilmiş kapsamla üretilir
    await page.locator('[data-gys-belge="sureler"]').click();
    const sureSrc = await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc');
    expect(sureSrc).toContain('Başlangıç Anı');
    await page.locator('[data-gys-belge="cezalar"]').click();
    const cezaSrc = await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc');
    expect(cezaSrc).toContain('Yaptırım Türü');

    // 10 soruluk deneme kitapçığı: ders sırasıyla gruplanır, son sayfada cevap anahtarı
    await page.locator('[data-gys-deneme-ac]').click();
    await page.locator('[data-gys-deneme-form] input[value="10"]').check();
    await page.getByRole('button', { name: 'Kitapçığı oluştur', exact: true }).click();
    await expect(page.locator('[data-gys-belge-bilgi]')).toContainText('10 soruluk deneme kitapçığı');
    const onSrc = (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc'))!;
    expect((onSrc.match(/class="dk-soru"/g) ?? []).length).toBe(10);
    expect(onSrc).toContain('A SORU KİTAPÇIĞI CEVAP ANAHTARI');

    // 390px mobil taşma olmamalı
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
});
