import { expect, test, type Page } from '@playwright/test';

const rota = (duzen: string) => `/on-parmak-app/dersler/${duzen}-klavye/`;

async function ac(page: Page, duzen: string) {
  await page.route('**/_657-servis/api/**', route => route.fulfill({ json: {} }));
  await page.goto(rota(duzen));
  await expect(page.locator('[data-d-el-rehberi]')).toBeVisible();
}

test('her düzenin tüm dersleri en az 30 grup ve 150 vuruştan oluşuyor', async ({ page }) => {
  test.setTimeout(240_000);
  for (const [duzen, toplam] of [['f', 72], ['q', 77], ['e', 77]] as const) {
    await ac(page, duzen);
    await expect(page.locator('.dr-asama')).toHaveText(['Temel', 'Uygulama', 'İleri']);
    await expect(page.locator('[data-d-tamam-ders]')).toHaveText(`0 / ${toplam}`);
    await expect(page.locator('[data-d-tamam-seviye]')).toHaveText(`0 / ${toplam * 3}`);
    const dersler = page.locator('[data-d-liste] .dr-item');
    await expect(dersler).toHaveCount(toplam);
    for (let d = 0; d < toplam; d++) {
      await dersler.nth(d).click();
      const seviyeler = page.locator('[data-d-seviyeler] button');
      await expect(seviyeler).toHaveCount(3);
      for (let s = 0; s < 3; s++) {
        await seviyeler.nth(s).click();
        const metin = await page.locator('[data-d-hedef]').textContent();
        expect(metin?.length).toBeGreaterThanOrEqual(150);
        expect(metin?.split(/\s+/).length).toBeGreaterThanOrEqual(30);
        await expect(page.locator('[data-d-hedef] .dr-ch--cur')).toHaveCount(1);
      }
    }
  }
});

test('yanlış vuruş beklenen tuşta kalır, iki temiz tur aynı seviyeyi pekiştirir', async ({ page }) => {
  await page.clock.install();
  await ac(page, 'f');
  const metin = page.locator('[data-d-hedef]');
  const giris = page.locator('[data-d-giris]');
  const birinci = (await metin.textContent())!;
  await expect(page.locator('[data-d-kb] .is-next')).toHaveAttribute('data-key', birinci[0]);
  await expect(page.locator('[data-d-el-rehberi] .is-aktif')).toHaveAttribute('data-parmak', '4');
  await giris.pressSequentially('x');
  await expect(metin.locator('.dr-ch--cur')).toHaveText(birinci[0]);
  await expect(page.locator('[data-d-hata]')).toHaveText('1');
  await giris.pressSequentially(birinci);
  await expect(page.getByRole('button', { name: 'Turu Tekrarla' })).toHaveCount(0);
  await expect.poll(async () => (await metin.textContent())!.length).toBeGreaterThan(birinci.length);
  await page.clock.fastForward(61_000);
  await giris.pressSequentially((await metin.textContent())!.slice(birinci.length));
  await expect(page.locator('[data-d-tur]')).toContainText('1/2');
  await expect(page.getByRole('button', { name: 'Turu Tekrarla' })).toBeFocused();
  await page.getByRole('button', { name: 'Turu Tekrarla' }).click();
  const ikinci = (await metin.textContent())!;
  expect(ikinci).not.toBe(birinci);
  await giris.pressSequentially(ikinci[0]);
  await page.clock.fastForward(61_000);
  await giris.pressSequentially(ikinci.slice(1));
  await expect(page.locator('[data-d-tur]')).toContainText('2/2');
  await expect(page.getByRole('button', { name: 'Sonraki Seviye' })).toBeFocused();
  await page.reload();
  await expect(page.locator('[data-d-tur]')).toContainText('2/2');
});

test('Q ve E ileri derslerinde I tuşu farklı parmak ve karşı Shift verir', async ({ page }) => {
  for (const [duzen, parmak, shift, yardimci] of [['q', '7', 'sol', '1'], ['e', '4', 'sağ', '9']] as const) {
    await ac(page, duzen);
    await page.getByRole('button', { name: /Büyük harften cümleye/i }).click();
    await expect(page.locator('[data-d-tus-ipucu]')).toHaveText('I');
    await expect(page.locator('[data-d-kb] .is-next')).toHaveAttribute('data-key', 'ı');
    await expect(page.locator('[data-d-kb] .is-modifier')).toHaveAttribute('data-shift', shift);
    await expect(page.locator('[data-d-el-rehberi] .is-aktif')).toHaveAttribute('data-parmak', parmak);
    await expect(page.locator('[data-d-el-rehberi] .is-yardimci')).toHaveAttribute('data-parmak', yardimci);
  }
});

test('rehber mobil genişliklerde taşmaz ve klavyeyle birlikte gizlenebilir', async ({ page }) => {
  await ac(page, 'e');
  for (const width of [320, 375, 414, 768, 1440]) {
    await page.setViewportSize({ width, height: 860 });
    const tasma = await page.evaluate(() => {
      const panel = document.querySelector('[data-d-el-rehberi]')!.getBoundingClientRect();
      const klavye = document.querySelector('[data-d-kb]')!.getBoundingClientRect();
      const w = document.documentElement.clientWidth;
      return Math.max(document.documentElement.scrollWidth - w, panel.right - w, klavye.right - w);
    });
    expect(tasma).toBeLessThanOrEqual(1);
  }
  const toggle = page.locator('[data-d-kb-toggle]');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-d-el-rehberi]')).toBeHidden();
  await expect(page.locator('[data-d-kb]')).toBeHidden();
  await toggle.click();
  await expect(page.locator('[data-d-el-rehberi]')).toBeVisible();
});
