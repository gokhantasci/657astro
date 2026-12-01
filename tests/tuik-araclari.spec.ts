import { test, expect } from '@playwright/test';
import tuikEndeks from '../src/data/tuik-endeks.json' with { type: 'json' };
import tufe12Ay from '../src/data/tufe-12-ay-ortalama.json' with { type: 'json' };
import tuikDetay from '../src/data/tuik-tufe-detay.json' with { type: 'json' };

test.describe('TÜİK TÜFE/Yİ-ÜFE otomasyonu, YDO ve yeni hesaplama araçları', () => {
  test('press/58291 tarihsel serileri: 2005-2026 12 aylık ortalamalar, 13 COICOP grubu, çekirdek ve mevsimsel diziler eksiksizdir', () => {
    const ortalamaAnahtarlari = Object.keys(tufe12Ay.aylar);
    expect(ortalamaAnahtarlari.length).toBeGreaterThanOrEqual(262);
    expect(ortalamaAnahtarlari[0]).toBe('2005-01');
    expect(tuikDetay.aylar).toHaveLength(tuikEndeks.aylar.length);
    expect(tuikDetay.gruplar).toHaveLength(13);
    expect(tuikDetay.cekirdek).toHaveLength(6);
    expect(tuikDetay.mevsimsel).toHaveLength(3);
    expect(tuikDetay.agirlikYillari).toContain(2016);
    expect(tuikDetay.agirlikYillari).toContain(2026);
    expect(tuikDetay.guncelKatkilar).toHaveLength(13);
    for (const g of tuikDetay.gruplar) expect(g.endeksler).toHaveLength(tuikDetay.aylar.length);
  });

  test('enflasyon farkı robotu YDO, COICOP katkıları, çekirdek göstergeler ve 2005-2026 6 aylık arşivi gösterir', async ({ page }) => {
    await page.goto('/enflasyon-farki-hesaplama-robotu/');
    const body = (await page.locator('main').textContent()) ?? '';
    expect(body).toContain('Yeniden Değerleme Oranı');
    expect(body).toContain('%27,83');
    expect(body).toContain('%31,23');
    expect(body).toContain('Ana Harcama Grupları, Katkılar ve Çekirdek Göstergeler');
    expect(body).toContain('Gıda ve alkolsüz içecekler');
    expect(body).toContain('Geçmiş Yarıyıllık (6 Aylık) Resmî TÜFE Arşivi');
    expect(body).toContain('2026 Ocak–Haziran');
  });

  test('kira artış hesaplama Kasım 2026 (%31,23) ve 2005 sonrası geçmiş yılları içerir', async ({ page }) => {
    await page.goto('/kira-artis-hesaplama/');
    await expect(page.locator('[data-ka="tufe"]')).toHaveText('%31,23');
    await expect(page.locator('h1')).toHaveText('Kira artış hesaplama');
    await page.locator('#yenileme').selectOption('2019-01');
    await expect(page.locator('[data-ka="tufe"]')).not.toHaveText('%31,23');
    await page.locator('#yenileme').selectOption('2024-06');
    await expect(page.locator('[data-ka="yeniKira"]')).toContainText('TL');
  });

  test('Yeniden Değerleme Oranı aracı resmî YDO ve canlı 2027 projeksiyonunu hesaplar', async ({ page }) => {
    await page.goto('/yeniden-degerleme-orani-hesaplama/');
    await expect(page.locator('[data-ydo-cikti="oran"]')).toHaveText('%27,83');
    await expect(page.locator('[data-ydo-cikti="yeniTutar"]')).toContainText('12.783,00');

    await page.locator('#ydoYil').selectOption('projeksiyon');
    await expect(page.locator('[data-ydo-proj-kutu]')).toBeVisible();
    const oran = await page.locator('[data-ydo-cikti="oran"]').textContent();
    expect(oran).toMatch(/^%\d+/);
  });

  test('Geçmiş Enflasyon ve Alım Gücü aracı TÜFE, Yİ-ÜFE, 13 COICOP grubu ve çekirdek B/C hesaplar', async ({ page }) => {
    await page.goto('/gecmis-enflasyon-alim-gucu-hesaplama/');
    await expect(page.locator('[data-ag-cikti="yeniTutar"]')).toContainText('TL');
    await expect(page.locator('[data-ag-cikti="tufeOran"]')).toHaveText(/^%\d/);
    await expect(page.locator('[data-ag-cikti="yufeOran"]')).toHaveText(/^%\d/);
    await expect(page.locator('[data-ag-grup-satir]')).toHaveCount(16);

    await page.locator('#agTur').selectOption('grup:01');
    await expect(page.locator('[data-ag-cikti="aciklama"]')).toContainText('Gıda ve alkolsüz içecekler');
    await page.locator('#agTur').selectOption('cekirdek:C');
    await expect(page.locator('[data-ag-cikti="aciklama"]')).toContainText('Çekirdek TÜFE (C)');
  });

  test('TÜFE / Yİ-ÜFE Sözleşme Endeksleme ağırlık şablonlarını hesaplar', async ({ page }) => {
    await page.goto('/tufe-yi-ufe-endeksleme-hesaplama/');
    await expect(page.locator('[data-en-cikti="yeniTutar"]')).toContainText('TL');
    await page.locator('#enSablon').selectOption('yufe');
    await expect(page.locator('#enTufeAgirlik')).toHaveValue('0');
    await expect(page.locator('[data-en-yufe-agirlik]')).toHaveText('%100');
  });

  test('tanıtım haberi tüm yeni araç bağlantıları ve görselle açılır', async ({ page }) => {
    await page.goto('/tuik-tufe-yi-ufe-otomasyonu-ydo-ve-yeni-hesaplama-araclari/');
    await expect(page.locator('h1')).toContainText('TÜİK TÜFE ve Yİ-ÜFE');
    await expect(page.locator('article.article img')).toBeVisible();
  });
});
