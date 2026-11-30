import { test, expect } from '@playwright/test';

test.describe('TÜİK TÜFE/Yİ-ÜFE otomasyonu, YDO ve yeni hesaplama araçları', () => {
  test('enflasyon farkı robotu YDO ve Ekim 12 aylık ortalama kıyaslamasını gösterir', async ({ page }) => {
    await page.goto('/enflasyon-farki-hesaplama-robotu/');
    const body = (await page.locator('main').textContent()) ?? '';
    expect(body).toContain('Yeniden Değerleme Oranı');
    expect(body).toContain('%27,83');
    expect(body).toContain('%31,23');
  });

  test('kira artış hesaplama Kasım 2026 (%31,23) verisini içerir', async ({ page }) => {
    await page.goto('/kira-artis-hesaplama/');
    await expect(page.locator('[data-ka="tufe"]')).toHaveText('%31,23');
    await expect(page.locator('h1')).toHaveText('Kira artış hesaplama');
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

  test('Geçmiş Enflasyon ve Alım Gücü aracı TÜFE ve Yİ-ÜFE karşılaştırmasını hesaplar', async ({ page }) => {
    await page.goto('/gecmis-enflasyon-alim-gucu-hesaplama/');
    await expect(page.locator('[data-ag-cikti="yeniTutar"]')).toContainText('TL');
    await expect(page.locator('[data-ag-cikti="tufeOran"]')).toHaveText(/^%\d/);
    await expect(page.locator('[data-ag-cikti="yufeOran"]')).toHaveText(/^%\d/);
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
