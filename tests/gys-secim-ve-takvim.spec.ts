import { test, expect, type Page } from '@playwright/test';

const depo = (ek: object = {}) => JSON.stringify({ surum: 2, seciliDugumId: 'yazi-isleri-muduru', secimOnayli: true, gunlukHedef: 50, tercih: { adet: '20', mod: 'klasik' }, sinavlar: {}, ...ek });
async function ac(page: Page, ek: object = {}, yol = '/gys-app/') {
  await page.addInitScript((d) => { if (!localStorage.getItem('657:gys:v2')) localStorage.setItem('657:gys:v2', d); }, depo(ek));
  await page.goto(yol);
}

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('Test ayarlarındaki dört seçim aranabilir kutudur ve alanını doldurur', async ({ page }) => {
  for (const en of [390, 1366]) {
    await page.setViewportSize({ width: en, height: 900 });
    await ac(page);
    await page.locator('.gys-test-ayarlari summary').click();
    const alanlar = page.locator('[data-gys-kurucu-cumle]');
    for (const ad of ['Soru sayısı', 'Konu', 'Zorluk', 'Şık sayısı']) await expect(alanlar.getByRole('combobox', { name: ad, exact: true })).toBeVisible();
    const tasma = await alanlar.evaluate((k) => [...k.querySelectorAll('label')].map((l) => {
      const g = l.querySelector('.secim__giris')!.getBoundingClientRect(), r = l.getBoundingClientRect();
      return Math.abs(g.width - r.width) > 2 || g.right > window.innerWidth;
    }).some(Boolean));
    expect(tasma).toBe(false);
    await page.evaluate(() => localStorage.removeItem('657:gys:v2'));
  }
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('GYS seçim kutularında yazarak arama yapılır', async ({ page }) => {
  await ac(page);
  await page.locator('.gys-test-ayarlari summary').click();
  const konu = page.getByRole('combobox', { name: 'Konu', exact: true });
  await konu.click();
  await konu.fill('ataturk');
  const secenek = page.getByRole('option');
  await expect(secenek).toHaveCount(1);
  await expect(secenek).toContainText('Atatürk İlkeleri');
  await konu.press('Enter');
  await expect(konu).toHaveValue(/Atatürk İlkeleri/);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('657:gys:v2')!).tercih.konu)).toBeTruthy();

  const hedef = page.getByRole('combobox', { name: 'Günlük hedef' });
  for (const sayi of ['20', '80', '40']) {
    await hedef.click();
    await hedef.fill(sayi);
    await hedef.press('Enter');
    await expect(hedef).toHaveValue(`${sayi} soru`);
    await expect(hedef).toBeFocused();
  }
  // Yeniden çizilen kutuların eski listeleri belgede birikmez.
  expect(await page.evaluate(() => [...document.querySelectorAll('.secim__liste')].filter((l) => !document.querySelector(`[aria-controls="${l.id}"]`)).length)).toBe(0);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('İlan yokken tarih boştur ve kişisel hedef unvana özel saklanır', async ({ page }) => {
  await ac(page);
  const yil = Number(new Intl.DateTimeFormat('en', { timeZone: 'Europe/Istanbul', year: 'numeric' }).format(new Date())) + 1;
  const tarih = page.locator('[data-gys-sinav-tarihi]');
  await expect(tarih).toHaveValue('');
  await expect(page.locator('[data-gys-gun-plani]')).toContainText('Aktif sınav tarihi yok');
  await tarih.fill(`${yil}-06-15`);
  await tarih.dispatchEvent('change');
  await page.reload();
  await expect(tarih).toHaveValue(`${yil}-06-15`);
  await expect(page.locator('[data-gys-gun-plani]')).toContainText('Hedefinize');
  await page.locator('[data-gys-secim-ac]:visible').first().click();
  const sh = page.locator('[data-gys-sihirbaz]');
  await sh.locator('[data-sh-sifirla]').click();
  await sh.locator('[data-sh-ara]').fill('mübaşir');
  await sh.locator('[data-sh-git="mubasir"]').click();
  await sh.locator('[data-sh-devam]').click();
  await expect(tarih).toHaveValue('');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('Resmî sınav takvimi varsa tarih kilitlidir', async ({ page }) => {
  const yil = new Date().getFullYear() + 1;
  let degisti = false;
  await page.route((u) => /agac/i.test(u.pathname), async (route) => {
    const yanit = await route.fetch();
    const veri = await yanit.json().catch(() => null);
    if (!veri?.kok) return route.fulfill({ response: yanit });
    const gez = (d: { id: string; sinavTarihi?: string; cocuklar?: never[] }) => { if (d.id === 'yazi-isleri-muduru') { d.sinavTarihi = `${yil}-03-07`; degisti = true; } d.cocuklar?.forEach(gez); };
    gez(veri.kok);
    return route.fulfill({ response: yanit, json: veri });
  });
  await ac(page, { sinavTarihi: `${yil}-09-01` });
  await expect(page.locator('[data-gys-sinav-resmi]')).toContainText(`07.03.${yil}`);
  expect(degisti).toBe(true);
  await expect(page.locator('[data-gys-sinav-tarihi]')).toHaveCount(0);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('Kitapçık modülü geç inse de ilk tıklama kitapçığı hazırlar', async ({ page }) => {
  await page.route((u) => /gys-kitapcik(\.|-)/.test(u.pathname) && !/css/.test(u.pathname), async (route) => {
    await new Promise((r) => setTimeout(r, 3000));
    await route.continue();
  });
  await ac(page, {}, '/gys-app/#kitapcik');
  const panel = page.locator('[data-gys-panel="kitapcik"]');
  await panel.getByRole('button', { name: 'Kitapçığı hazırla' }).click();
  await expect(panel.locator('[data-gys-kitapcik-bilgi]')).toContainText('Cevap anahtarı', { timeout: 45000 });
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('Konu kartlarında ilerleme baloncuklarla gösterilir, sayı satırı ad sütunundan başlar', async ({ page }) => {
  for (const en of [390, 1366]) {
    await page.setViewportSize({ width: en, height: 900 });
    await ac(page);
    const kart = page.locator('[data-gys-konu-kart]').first();
    await expect(kart.locator('[data-gys-kota] .gys-bal')).toHaveCount(6);
    await expect(page.locator('[data-gys-gun-sayac] .gys-sayac-bal .gys-bal')).toHaveCount(20);
    const sayi = kart.locator('.gys-ana-konu-kart__sayi');
    await expect(sayi).toHaveText(/^Sınavda 6 soru · bankada [\d.]+ soru$/);
    const olcu = await sayi.evaluate((s) => {
      const r = s.getBoundingClientRect(), ad = s.closest('a')!.querySelector('h4')!.getBoundingClientRect();
      return { genislik: r.width, solFark: Math.abs(r.left - ad.left) };
    });
    expect(olcu.genislik).toBeGreaterThan(80);
    expect(olcu.solFark).toBeLessThan(2);
    await page.evaluate(() => localStorage.removeItem('657:gys:v2'));
  }
});

