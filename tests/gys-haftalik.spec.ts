// Haftanın sınavı: hafta hesabı, sabit soru sırası ve sayfadan başlatma (kullanıcı isteği 17.12.2026).
import { expect, test, type Page } from '@playwright/test';
import { haftaSinavAdi, kalanSure, sinavHaftasi, sonHaftalar, tohumluRastgele } from '../src/lib/gys-haftalik';

const DEPO = JSON.stringify({ surum: 2, seciliDugumId: 'yazi-isleri-muduru', secimOnayli: true, gunlukHedef: 50, tercih: { adet: '20', mod: 'klasik' }, sinavlar: {} });

test('hafta pazartesi 00.00 Türkiye saatinde değişir, yıl geçişi ISO haftasına uyar', () => {
  expect(sinavHaftasi(new Date('2026-12-20T20:59:59Z'))).toMatchObject({ no: 51, yil: 2026 });
  expect(sinavHaftasi(new Date('2026-12-20T21:00:00Z'))).toMatchObject({ no: 52, yil: 2026 });
  expect(sinavHaftasi(new Date('2027-01-02T09:00:00Z'))).toMatchObject({ no: 53, yil: 2026 });
  expect(sinavHaftasi(new Date('2027-01-04T09:00:00Z'))).toMatchObject({ no: 1, yil: 2027 });
  expect(sinavHaftasi(new Date('2026-12-17T09:00:00Z')).bitis.toISOString()).toBe('2026-12-20T21:00:00.000Z');
  expect(sonHaftalar(8, new Date('2027-01-06T09:00:00Z')).map((h) => h.no)).toEqual([47, 48, 49, 50, 51, 52, 53, 1]);
});

test('aynı hafta her cihazda aynı sırayı üretir, kalan süre okunur yazılır', () => {
  const dizi = (t: string) => { const r = tohumluRastgele(t); return Array.from({ length: 5 }, () => r()); };
  expect(dizi('2026-51-yim')).toEqual(dizi('2026-51-yim'));
  expect(dizi('2026-51-yim')).not.toEqual(dizi('2026-52-yim'));
  expect(dizi('x').every((n) => n >= 0 && n < 1)).toBe(true);
  expect(kalanSure(3 * 86_400_000 + 4 * 3_600_000)).toBe('3 gün 4 saat');
  expect(kalanSure(5 * 3_600_000 + 12 * 60_000)).toBe('5 saat 12 dakika');
});

async function sinaviAc(page: Page) {
  await page.addInitScript((d) => { if (!localStorage.getItem('657:gys:v2')) localStorage.setItem('657:gys:v2', d); }, DEPO);
  await page.goto('/gys-app/canli-sinav/');
  await page.locator('[data-cs-hafta-coz]').click();
  await expect(page.locator('[data-gys-deneme-sahne]')).toBeVisible({ timeout: 30_000 });
  return page.evaluate(() => JSON.parse(localStorage.getItem('657:gys:v2')!).oturum);
}

test('iki ayrı adaya aynı sorular, resmî sayı ve süreyle gelir', async ({ browser, baseURL }) => {
  const oturumlar = [];
  for (let i = 0; i < 2; i++) {
    const c = await browser.newContext({ baseURL });
    oturumlar.push(await sinaviAc(await c.newPage()));
    await c.close();
  }
  const ids = oturumlar.map((o) => o.sorular.map((s: { id: string }) => s.id));
  expect(ids[0]).toHaveLength(80);
  expect(ids[1]).toEqual(ids[0]);
  expect(oturumlar[0].sureDk).toBe(100);
  expect(JSON.stringify(oturumlar[0])).toContain(haftaSinavAdi('Yazı İşleri Müdürü', sinavHaftasi()));
});

test('soru sayfası: işaretlenen şık sonucu gösterir ve açıklamayı açar', async ({ page }) => {
  await page.goto('/gys-app/soru/c23-gys1-39/');
  const soru = page.locator('[data-gys-statik-soru]');
  await expect(soru.locator('details')).not.toHaveAttribute('open', '');
  await soru.locator('[data-gys-statik-sik="yanlis"]').first().click();
  await expect(soru.locator('[data-gys-statik-sonuc]')).toContainText('Bu kez olmadı. Doğru cevap:');
  await expect(soru.locator('.is-dogru')).toHaveCount(1);
  await soru.locator('[data-gys-statik-sik="dogru"]').click();
  await expect(soru.locator('[data-gys-statik-sonuc]')).toContainText('Doğru bildiniz.');
  await expect(soru.locator('.is-yanlis')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Sonraki soru' })).toHaveAttribute('href', /\/soru\//);
});
