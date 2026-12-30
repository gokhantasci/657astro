// Kitapçık hazırla görünümü ve unvanın altındaki mülakat dersi (kullanıcı kararı 17.12.2026).
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { konulardanSec, type DagilimKonusu } from '../src/lib/gys-konu-dagilimi';
import { aciklamaHtml, aciklamaMetni } from '../src/lib/gys-aciklama';

const DEPO = JSON.stringify({ surum: 2, seciliDugumId: 'yazi-isleri-muduru', secimOnayli: true, gunlukHedef: 50, tercih: { adet: '20', mod: 'klasik' }, sinavlar: {} });

async function ac(page: Page, yol: string) {
  await page.addInitScript((d) => { if (!localStorage.getItem('657:gys:v2')) localStorage.setItem('657:gys:v2', d); }, DEPO);
  await page.goto(`/gys-app${yol}`);
}
const onizleme = (page: Page) => page.frameLocator('[data-gys-kitapcik-onizleme]');

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('kitapçık: bütün konular seçiliyken sınavın soru sayısı ve dağılımı gelir', async ({ page }) => {
  await ac(page, '/#kitapcik');
  const panel = page.locator('[data-gys-panel="kitapcik"]');
  await expect(panel.getByRole('heading', { name: 'Kitapçık hazırla' })).toBeVisible();
  await expect(panel.locator('input[name="adet"][value="80"]')).toBeChecked();
  await expect(panel.locator('[data-gys-kitapcik-ozet]')).toContainText('80 soru');
  await expect(panel.locator('[data-gys-kitapcik-ozet]')).toContainText('Dağılım sınavdakiyle aynı');
  // Mülakat kendiliğinden yazılı denemeye karışmaz.
  await expect(panel.locator('input[name="konu"][value="mulakat"]')).not.toBeChecked();
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('kitapçık: seçilen tek konudan basılı deneme hazırlanır, aynı sorular ekranda çözülür', async ({ page }) => {
  await ac(page, '/#kitapcik');
  const panel = page.locator('[data-gys-panel="kitapcik"]');
  await panel.locator('[data-gys-kitapcik-temizle]').click();
  await panel.getByRole('checkbox', { name: /657 sayılı Devlet Memurları Kanunu/ }).check();
  await panel.locator('.gys-segment label').filter({ hasText: /^10$/ }).click();
  await panel.getByRole('button', { name: 'Kitapçığı hazırla' }).click();
  await expect(panel.getByRole('heading', { name: 'Kitapçığınız hazır' })).toBeVisible({ timeout: 30_000 });
  await expect(panel.locator('[data-gys-kitapcik-bilgi]')).toContainText('10 soru');
  await expect(onizleme(page).locator('body')).toContainText('657 sayılı Devlet Memurları Kanunu');
  await panel.getByRole('button', { name: 'Ekranda çöz' }).click();
  await expect(page.locator('[data-gys-sira]')).toHaveText('Soru 1 / 10');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('kitapçık: zorluk ve şık sayısı seçimi basılı denemeye yansır', async ({ page }) => {
  await ac(page, '/#kitapcik');
  const panel = page.locator('[data-gys-panel="kitapcik"]');
  await panel.locator('[data-gys-kitapcik-temizle]').click();
  await panel.getByRole('checkbox', { name: /657 sayılı Devlet Memurları Kanunu/ }).check();
  await panel.locator('[name="ozelAdet"]').fill('6');
  await panel.locator('select[name="mod"]').selectOption('uclu');
  await panel.getByRole('button', { name: 'Kitapçığı hazırla' }).click();
  await expect(panel.locator('[data-gys-kitapcik-bilgi]')).toContainText('6 soru', { timeout: 30_000 });
  const metin = await onizleme(page).locator('body').innerText();
  expect(metin).toMatch(/C\)/);
  expect(metin).not.toMatch(/^\s*[DE]\) /m);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('kitapçık: PDF iner', async ({ page }) => {
  test.setTimeout(90_000);
  await ac(page, '/#kitapcik');
  const panel = page.locator('[data-gys-panel="kitapcik"]');
  await panel.locator('[name="ozelAdet"]').fill('5');
  await panel.getByRole('button', { name: 'Kitapçığı hazırla' }).click();
  await expect(panel.locator('[data-gys-kitapcik-pdf]')).toBeVisible({ timeout: 30_000 });
  const [inen] = await Promise.all([page.waitForEvent('download', { timeout: 60_000 }), panel.locator('[data-gys-kitapcik-pdf]').click()]);
  expect(inen.suggestedFilename()).toMatch(/\.pdf$/);
  expect(readFileSync((await inen.path())!).subarray(0, 5).toString()).toBe('%PDF-');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('kitapçık: cevap anahtarı son sorudan sonraki sayfada tek başına durur', async ({ page }) => {
  await ac(page, '/#kitapcik');
  const panel = page.locator('[data-gys-panel="kitapcik"]');
  await panel.getByRole('button', { name: 'Kitapçığı hazırla' }).click();
  await expect(panel.locator('[data-gys-kitapcik-bilgi]')).toContainText(/Cevap anahtarı \d+\. sayfada/, { timeout: 30_000 });
  const sayfalar = await onizleme(page).locator('.sayfa').evaluateAll((liste) => liste.map((s) => ({
    soru: s.querySelectorAll('.dk-soru').length,
    anahtar: s.querySelectorAll('[data-parca="anahtar"] li, .dk-anahtar li').length,
  })));
  const sonSoru = sayfalar.findLastIndex((s) => s.soru > 0);
  expect(sayfalar.reduce((t, s) => t + s.soru, 0)).toBe(80);
  expect(sayfalar[sonSoru].anahtar).toBe(0);
  expect(sayfalar[sonSoru + 1]).toEqual({ soru: 0, anahtar: 80 });
  expect(sayfalar.slice(sonSoru + 2).every((s) => s.anahtar === 0)).toBe(true);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('mülakat: menüde yer almaz, unvanın altında ders gibi çözülür', async ({ page }) => {
  await ac(page, '/');
  await expect(page.getByRole('navigation').getByRole('link', { name: /mülakat/i })).toHaveCount(0);
  const ders = page.locator('[data-gys-mulakat-dersi]').first();
  await expect(ders).toContainText('Sözlü mülakat');
  await ders.getByRole('button', { name: 'Mülakat sorusu çöz' }).click();
  await expect(page.locator('[data-gys-sira]')).toHaveText('Soru 1 / 20', { timeout: 30_000 });
  await expect(page.locator('[data-gys-dugum-baslik]')).toHaveText('Yazı İşleri Müdürü mülakat testi');
  await expect(page.locator('.gys-siklar .gys-sik')).toHaveCount(5);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('mülakat: kitapçığı soru ve cevap düzeninde hazırlanır', async ({ page }) => {
  await ac(page, '/');
  await page.locator('[data-gys-kitapcik-ac="mulakat"]').first().click();
  const panel = page.locator('[data-gys-panel="kitapcik"]');
  await expect(panel.locator('input[name="tur"][value="cevapli"]')).toBeChecked();
  await expect(panel.locator('input[name="konu"]:checked')).toHaveCount(1);
  await panel.getByRole('button', { name: 'Kitapçığı hazırla' }).click();
  await expect(panel.locator('[data-gys-kitapcik-bilgi]')).toContainText('Yazı İşleri Müdürü mülakat soruları', { timeout: 30_000 });
  // Kapak, içindekiler ve bölümleriyle kitap düzenindedir.
  const kitap = onizleme(page);
  await expect(kitap.locator('.sayfa').first()).toContainText('Sözlü Mülakat Kitabı');
  await expect(kitap.locator('.sayfa').first()).toContainText('Yazı İşleri Müdürü');
  await expect(kitap.locator('.sayfa').nth(1)).toContainText('İçindekiler');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('unvan sayfası: mülakat testi ve kitapçığı doğrudan açılır', async ({ page }) => {
  await ac(page, '/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/');
  const ders = page.locator('[data-gys-mulakat-dersi]');
  await expect(ders.getByRole('heading', { name: 'Sözlü mülakat' })).toBeVisible();
  await ders.getByRole('link', { name: 'Mülakat kitapçığı hazırla' }).click();
  await expect(page.locator('[data-gys-panel="kitapcik"]')).toBeVisible();
  await expect(page.locator('[data-gys-panel="kitapcik"] input[name="tur"][value="cevapli"]')).toBeChecked();
});

for (const genislik of [320, 390]) {
  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme(`kitapçık: ${genislik} px genişlikte yatay taşma olmaz`, async ({ page }) => {
    await page.setViewportSize({ width: genislik, height: 800 });
    await ac(page, '/#kitapcik');
    await expect(page.getByRole('button', { name: 'Kitapçığı hazırla' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(genislik);
  });
}

test('konulardanSec: kotaya göre böler, eksik konunun payını diğerlerine verir, soru yinelemez', () => {
  const soru = (id: string) => ({ id, kanun: 'x', bolum: 'x', seviye: 'orta', soru: id, dogru: ['a'], yanlis: ['b'], aciklama: '' }) as never;
  const konu = (id: string, kota: number, adet: number): DagilimKonusu => ({ id, ad: id, kota, sorular: Array.from({ length: adet }, (_, i) => soru(`${id}-${i}`)) });
  const { sorular } = konulardanSec([konu('a', 6, 50), konu('b', 3, 50), konu('c', 1, 0)], 18);
  expect(sorular).toHaveLength(18);
  expect(new Set(sorular.map((s) => s.id)).size).toBe(18);
  expect(sorular.filter((s) => s.id.startsWith('a-')).length).toBeGreaterThan(sorular.filter((s) => s.id.startsWith('b-')).length);
});

test('açıklama: doğru şık harfi ekrandaki sıraya uyar, ham etiket kalmaz', () => {
  const ham = 'İlgili madde: 657 m. 1<br>Neden doğru: B seçeneği hükümle aynıdır. C seçeneği yanlıştır.<br>Aklında kalsın: Kısa not.';
  const metin = aciklamaMetni(ham, 'E');
  expect(metin).toContain('E seçeneği hükümle aynıdır');
  expect(metin).not.toMatch(/[BC] seçeneği|<br>/);
  expect(metin).toContain('Aklınızda kalsın:');
  expect(aciklamaHtml('Kural: <script>x</script> & y', 'A')).not.toContain('<script>');
});
