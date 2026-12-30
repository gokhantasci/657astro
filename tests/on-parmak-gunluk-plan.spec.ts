import { expect, test, type Page } from '@playwright/test';
import { varsayilanHedef } from '../src/lib/onparmak-gunluk-plan';

const kayit = (dkOnce: number, ek = {}) => ({
  tarih: new Date(Date.now() - dkOnce * 60_000).toISOString(), grup: 'g', grupId: 'pgm-2026', metinIdx: 0, metin: 'm',
  sure: 180, net: 80, dogru: 80, hatali: 2, atlanan: 0, dks: 27, dogruluk: 96, basarili: false, klavye: 'f', tur: 'sinav',
  yontem: 'standart', yazilanKelime: 84, ...ek,
});
const doldur = (page: Page, kayitlar: object[]) => page.addInitScript((k) => {
  if (!localStorage.getItem('657:onparmak:gecmis')) localStorage.setItem('657:onparmak:gecmis', JSON.stringify(k));
}, kayitlar);

test.beforeEach(async ({ page }) => {
  await page.route('**/_657-servis/api/**', (r) => r.fulfill({ json: { donemler: {}, aktif: 1, siralar: {} } }));
});

for (const width of [390, 768, 1366]) {
  test(`plan ilk ekranda tek dokunuşla geri sayımı başlatır (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 768 });
    await doldur(page, [kayit(3000)]);
    await page.goto('/on-parmak-app/');
    const baslat = page.locator('[data-op-plan] a');
    await expect(baslat).toHaveAttribute('href', /\?id=[a-z0-9-]+&sure=180.*klavye=f/);
    await expect(baslat).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.locator('[data-plan-kb="q"]').click();
    await expect(page.locator('[data-plan-kb="q"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(baslat).toHaveAttribute('href', /klavye=q/);
    await baslat.click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(page.locator('[data-op-bitir]')).toBeEnabled({ timeout: 12_000 });
    await expect(page.locator('[data-op-giris]')).toBeFocused();
  });
}

test('ölçümden sonra hedefli adım açılır, bitince sonuç ekranı sıradaki adımı verir', async ({ page }) => {
  await doldur(page, [kayit(20)]);
  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-durum="bitti"]')).toContainText('80 net · %96 doğruluk');
  await page.locator('[data-op-plan] a').click();
  await expect(page).toHaveURL(/yontem=hece&sure=300/);
  const hedef = page.locator('[data-op-hedef]');
  await expect(hedef).not.toBeEmpty();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  const metin = (await hedef.innerText()).split(/\s+/).slice(0, 25).join(' ');
  await page.locator('[data-op-giris]').fill(metin);
  await page.locator('[data-op-bitir]').click();
  await expect(page.locator('.op-durum-bant')).toContainText('Çalışma tamamlandı · 25 doğru');
  await expect(page.locator('[data-op-sonuc]')).not.toContainText('BAŞARISIZ');
  const devam = page.locator('.op-plan-devam');
  await expect(devam).toContainText('2 / 3 adım tamam');
  await expect(devam.getByRole('link')).toHaveAttribute('href', /\?id=.*sure=180.*plan=1/);
  await page.goto('/on-parmak-app/gecmis/');
  await expect(page.locator('[data-g-koc] [aria-current="step"]')).toContainText('Yeni metinde ölçüm');
});

test('sınav hedefi tarayıcıda kalır ve kalan günü gösterir', async ({ page }) => {
  await page.goto('/on-parmak-app/');
  await page.getByText('Sınav tarihi ve hedef net').click();
  const tarih = new Date(Date.now() + 3 * 3_600_000 + 10 * 86_400_000).toISOString().slice(0, 10);
  await page.locator('[data-plan-tarih]').fill(tarih);
  await page.locator('[data-plan-net]').fill('115');
  await page.locator('[data-plan-net]').blur();
  await expect(page.locator('[data-plan-durum]')).toContainText('Sınava 10 gün · Hedef 115 net');
  await page.reload();
  await expect(page.locator('[data-plan-net]')).toHaveValue('115');
  await expect(page.locator('[data-plan-durum]')).toContainText('Sınava 10 gün');
});

test('hedef yazılmadıysa 120 kelime, çalışması varsa ortalamanın %20 fazlası önerilir', () => {
  const simdi = Date.parse('2026-12-30T12:00:00+03:00');
  expect(varsayilanHedef([], simdi)).toEqual({ tarih: '2027-01-09', net: 120 });
  expect(varsayilanHedef([kayit(20), kayit(10, { net: 100 })] as never, simdi).net).toBe(108);
  expect(varsayilanHedef([], Date.parse('2027-02-01'))).toEqual({ tarih: undefined, net: undefined });
});
