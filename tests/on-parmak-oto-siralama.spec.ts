import { expect, test, type Page } from '@playwright/test';

const adres = '/on-parmak-app/sinav/?grup=pgm-2026&metin=1&sure=180&mod=imlasiz&klavye=e&baslat=1';

async function hazirla(page: Page) {
  const istekler: { yol: string; veri: Record<string, unknown> }[] = [];
  await page.route('**/_657-servis/api/**', (route) => {
    const req = route.request();
    const yol = new URL(req.url()).pathname;
    if (yol.endsWith('/yaris/basla')) {
      istekler.push({ yol: 'basla', veri: req.postDataJSON() });
      return route.fulfill({ json: { id: 'deneme-1', sure: 180 } });
    }
    if (yol.endsWith('/yaris/bitir')) {
      istekler.push({ yol: 'bitir', veri: req.postDataJSON() });
      return route.fulfill({ json: { dogru: 33, yanlis: 0, listede: true, ad: 'Sakin Kumru 41', ilk10: [{ donem: 'gun', sira: 2 }] } });
    }
    return route.fulfill({ json: { donemler: {}, aktif: 1, ad: 'Sakin Kumru 41', siralar: {} } });
  });
  await page.clock.install();
  await page.goto(adres);
  await page.locator('[data-op-tamekran-onay] [data-op-modal-calisma-btn]').click();
  await page.locator('[data-op-baslat]').click();
  await page.clock.runFor(6_000);
  await expect(page.locator('[data-op-bitir]')).toBeEnabled();
  return istekler;
}

test('normal 3 dakikalık çalışma sıralamaya kendiliğinden işlenir', async ({ page }) => {
  const istekler = await hazirla(page);
  await page.locator('[data-op-giris]').fill('suç toplumda düzeni bozan');
  await page.clock.runFor(181_000);
  await expect(page.locator('[data-op-siralama-durum]')).toContainText('3 dakika sıralamasına işlendi (Sakin Kumru 41)');
  await expect(page.locator('[data-op-siralama-durum]')).toContainText('Son 24 saat 2. sıra');
  expect(istekler.map((i) => i.yol)).toEqual(['basla', 'bitir']);
  expect(typeof istekler[0].veri.metinIdx).toBe('number');
  expect(istekler[1].veri).toMatchObject({ id: 'deneme-1', yazilan: 'suç toplumda düzeni bozan', sure: 180 });
});

test('duraklatılan çalışma sıralamaya gönderilmez', async ({ page }) => {
  const istekler = await hazirla(page);
  await page.locator('[data-op-giris]').fill('suç toplumda');
  await page.locator('[data-op-duraklat]').click();
  await page.locator('[data-op-duraklat]').click();
  await page.clock.runFor(181_000);
  await expect(page.locator('[data-op-siralama-durum]')).toHaveText('Duraklatılan çalışma sıralamaya işlenmez.');
  expect(istekler.map((i) => i.yol)).toEqual(['basla']);
});

test('süre bitmeden metin biterse aynı metin baştan başlar, ikinci tur da puanlanır', async ({ page }) => {
  const istekler = await hazirla(page);
  const alan = page.locator('[data-op-hedef]');
  const metin = (await alan.locator('.op-w').allTextContents()).join(' ');
  const giris = page.locator('[data-op-giris]');
  await page.clock.runFor(60_000);
  await giris.fill(metin + ' ');
  await expect(alan.locator('.op-tur')).toContainText('2. tur');
  await expect(page.locator('[data-op-bitir]')).toBeEnabled();
  await giris.fill(`${metin} ${metin.split(' ').slice(0, 5).join(' ')} `);
  await page.clock.runFor(125_000);
  const adet = metin.split(' ').length;
  await expect(page.locator('[data-op-c-dogru]')).toHaveText(String(adet + 5));
  await expect(page.locator('[data-op-c-yanlis]')).toHaveText('0');
  // Tekrar turunu tanımayan sunucuya yalnız ilk tur gider.
  await expect.poll(() => istekler.at(-1)?.veri.yazilan).toBe(metin);
  await page.locator('[data-op-sifirla]').first().click();
  await expect(alan.locator('.op-tur')).toHaveCount(0);
  await expect(alan.locator('.op-w')).toHaveCount(adet);
});
