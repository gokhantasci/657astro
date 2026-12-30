import { expect, test } from '@playwright/test';
import celdirici from '../src/data/mulakat-celdiriciler.json' with { type: 'json' };
import { tekilTestSorulari, testSorular } from '../src/lib/mulakat';

test('sınav listesi arama ile süzülür, silinince eski hâline döner', async ({ page }) => {
  await page.goto('/gys-app/sinavlar/');
  const gruplar = page.locator('[data-gys-sinav-grup]');
  await expect(gruplar.first()).toHaveAttribute('open', '');
  await expect(gruplar.nth(1)).not.toHaveAttribute('open', '');
  await page.getByLabel('Sınav, kurum veya unvan ara').fill('yazı işleri müdürü');
  await expect(page.locator('[data-gys-sinav-suz-sonuc]')).toContainText('sınav bulundu');
  for (const ad of await page.locator('[data-gys-sinav-grup]:visible li:visible .gys-dizin__ad').allTextContents())
    expect(ad.toLocaleLowerCase('tr-TR')).toContain('yazı işleri');
  await page.getByLabel('Sınav, kurum veya unvan ara').fill('qqqqzz');
  await expect(page.locator('[data-gys-sinav-suz-sonuc]')).toContainText('uyan sınav yok');
  await page.getByLabel('Sınav, kurum veya unvan ara').fill('');
  await expect(gruplar.nth(1)).toBeVisible();
  await expect(gruplar.nth(1)).not.toHaveAttribute('open', '');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('soru bankasında arama en üstte, ders bağlantısı kendi grubunu açar', async ({ page }) => {
  await page.goto('/gys-app/sorular/');
  const ara = await page.locator('#gys-soru-ara').boundingBox();
  const kitap = await page.locator('#resmi-kitapciklar').boundingBox();
  expect(ara!.y).toBeLessThan(kitap!.y);
  const cip = page.locator('.gys-cip[href^="#ders-"]').nth(2);
  const hedef = page.locator((await cip.getAttribute('href'))!.replace(/^#(.*)$/, '[id="$1"]'));
  await expect(hedef).not.toHaveAttribute('open', '');
  await cip.click();
  await expect(hedef).toHaveAttribute('open', '');
  await expect(hedef).toBeInViewport();
  await page.goto('/gys-app/');
  await expect(page.locator('[data-gys-sinav-ozet]')).toHaveText(/^Havuzda [\d.]+ soru var\.$/);
  const html = await (await page.request.get('/gys-app/')).text();
  expect(html).toContain(await page.locator('[data-gys-sinav-ozet]').innerText());
});

test('mülakat testinde aynı soru metni bir kez sorulur ve her sorunun çeldiricisi vardır', () => {
  const metin = (s: { soru: string }) => s.soru.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  expect(new Set(tekilTestSorulari.map(metin)).size).toBe(tekilTestSorulari.length);
  expect(new Set(testSorular.map(metin)).size).toBe(tekilTestSorulari.length);
  expect(tekilTestSorulari.filter((s) => ((celdirici as Record<string, string[]>)[s.slug]?.length ?? 0) < 4).map((s) => s.slug)).toEqual([]);
});
