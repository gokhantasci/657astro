import { test, expect } from '@playwright/test';
import tuikEndeks from '../src/data/tuik-endeks.json' with { type: 'json' };
import tufe12Ay from '../src/data/tufe-12-ay-ortalama.json' with { type: 'json' };
import tuikDetay from '../src/data/tuik-tufe-detay.json' with { type: 'json' };
import registry from '../services/oneriler/arac-sayaclari.json' with { type: 'json' };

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

  test('kira artış hesaplama Kasım 2026 (%31,13) ve 2005 sonrası geçmiş yılları içerir', async ({ page }) => {
    await page.goto('/kira-artis-hesaplama/');
    await expect(page.locator('[data-ka="tufe"]')).toHaveText('%31,13');
    await expect(page.locator('h1')).toHaveText('Kira artış hesaplama');
    await page.locator('#yenileme').selectOption('2019-01');
    await expect(page.locator('[data-ka="tufe"]')).not.toHaveText('%31,13');
    await page.locator('#yenileme').selectOption('2024-06');
    await expect(page.locator('[data-ka="yeniKira"]')).toContainText('TL');
  });

  test('Yeniden Değerleme Oranı aracı Ekim esaslı 2027 tahminini sıfırdan başlatır; boş alan %0, sıfırla %0 yapar; resmî YDO seçilebilir', async ({ page }) => {
    await page.goto('/yeniden-degerleme-orani-hesaplama/', { waitUntil: 'networkidle' });
    await expect(page.locator('#ydoYil')).toHaveValue('projeksiyon');
    await expect(page.locator('[data-ydo-proj-kutu]')).toBeVisible();
    const tahminler = page.locator('[data-ydo-ay]:not([readonly])');
    expect(await tahminler.count()).toBeGreaterThan(0);
    for (const v of await tahminler.evaluateAll((l) => l.map((i) => (i as HTMLInputElement).value))) expect(v).toBe('0');
    const sifirOran = await page.locator('[data-ydo-cikti="oran"]').textContent();
    expect(sifirOran).toMatch(/^%\d+/);

    await tahminler.first().fill('3');
    await expect(page.locator('[data-ydo-cikti="oran"]')).not.toHaveText(sifirOran!);
    // Boşaltmak %0 yazmakla aynıdır.
    await tahminler.first().fill('');
    await tahminler.first().blur();
    await expect(tahminler.first()).toHaveValue('0');
    await expect(page.locator('[data-ydo-cikti="oran"]')).toHaveText(sifirOran!);
    await tahminler.first().fill('3');
    await page.locator('[data-ydo-sifirla]').click();
    await expect(tahminler.first()).toHaveValue('0');
    await expect(page.locator('[data-ydo-cikti="oran"]')).toHaveText(sifirOran!);

    // Geçmiş resmî YDO seçilebilir.
    await page.locator('#ydoYil').selectOption('2026');
    await expect(page.locator('[data-ydo-cikti="oran"]')).toHaveText('%27,83');
    await expect(page.locator('[data-ydo-cikti="yeniTutar"]')).toContainText('12.783,00');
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

  test('YDO ve enflasyon tabloları masaüstü ve mobilde okunabilir sütunlarla ve yatay taşma olmadan açılır', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/yeniden-degerleme-orani-hesaplama/');

    const baslikKutu = await page.locator('#ydo-tablo-baslik').boundingBox();
    expect(baslikKutu?.height ?? 999).toBeLessThanOrEqual(48);

    const ilkYil = await page.locator('.veri-tablo tbody tr:first-child th').boundingBox();
    expect(ilkYil?.width ?? 999).toBeLessThan(260);

    const karsilikHucre = await page.locator('.veri-tablo tbody tr:first-child td').nth(2).boundingBox();
    expect(karsilikHucre?.width ?? 0).toBeGreaterThanOrEqual(120);
    expect(karsilikHucre?.height ?? 999).toBeLessThanOrEqual(48);

    const bolgeIcindekiArama = await page.locator('.maas-tablo[role="region"] .tablo-arac').count();
    expect(bolgeIcindekiArama).toBe(0);
    await expect(page.locator('.tablo-arac input[type="search"]')).toBeVisible();

    const masaustuTasma = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    expect(masaustuTasma).toBe(true);

    await page.setViewportSize({ width: 390, height: 844 });
    const theadDisplay = await page.locator('.veri-tablo thead').evaluate(el => getComputedStyle(el).display);
    expect(theadDisplay).toBe('none');
    await expect(page.locator('.veri-tablo tbody td[data-etiket]').first()).toBeVisible();
    const mobilTasma = await page.evaluate(() => document.documentElement.scrollWidth <= 391);
    expect(mobilTasma).toBe(true);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/enflasyon-farki-hesaplama-robotu/');
    const baslikGenislikleri = await page.locator('.veri-tablo thead th').evaluateAll(els => els.map(e => e.getBoundingClientRect().width));
    expect(baslikGenislikleri.length).toBe(12);
    for (const w of baslikGenislikleri) expect(w).toBeGreaterThanOrEqual(70);
  });

  test('yeni TÜİK araçlarında açılış hesabı ve yeni seçim sayacı artırır', async ({ page }) => {
    const counts: Record<string, number> = {};
    const posts: string[] = [];
    await page.addInitScript(() => localStorage.setItem('657:cerez', 'ret'));
    await page.route('**/_657-servis/api/hesaplama', async (route) => {
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON();
        posts.push(body.tur);
        counts[body.tur] = (counts[body.tur] ?? 0) + 1;
      }
      await route.fulfill({
        json: {
          baslangic: '2026-11-05T17:52:21Z',
          toplam: Object.values(counts).reduce((a, b) => a + b, 0),
          sayaclar: Object.fromEntries(
            registry.map((t) => [t.anahtar, { bugun: counts[t.anahtar] ?? 0, buHafta: counts[t.anahtar] ?? 0, buYil: counts[t.anahtar] ?? 0, toplam: counts[t.anahtar] ?? 0 }]),
          ),
        },
      });
    });

    for (const [yol, tur, selectId] of [
      ['/gecmis-enflasyon-alim-gucu-hesaplama/', 'alim-gucu-hesaplama', 'agTur'],
      ['/yeniden-degerleme-orani-hesaplama/', 'ydo-hesaplama', 'ydoYil'],
      ['/tufe-yi-ufe-endeksleme-hesaplama/', 'endeksleme-hesaplama', 'enSablon'],
    ] as const) {
      await page.goto(yol);
      await expect(page.locator(`[data-hesap-sayaci="${tur}"] [data-sayac-toplam]`)).toHaveText('1');
      const optionText = await page.locator(`#${selectId} option`).evaluateAll((opts) => {
        const alt = opts.find((o) => !(o as HTMLOptionElement).selected && !(o as HTMLOptionElement).disabled);
        return alt?.textContent ?? '';
      });
      await page.locator(`#${selectId}-ara`).click();
      await page.locator(`#${selectId}-liste`).getByRole('option', { name: optionText, exact: true }).click();
      await expect(page.locator(`[data-hesap-sayaci="${tur}"] [data-sayac-toplam]`)).toHaveText('2');
      expect(posts.filter((p) => p === tur)).toHaveLength(2);
    }
  });
});
