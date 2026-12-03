import { test, expect } from '@playwright/test';

const ONPARMAK_ROTALARI = [
  '/on-parmak-app/',
  '/on-parmak-app/sinav/',
  '/on-parmak-app/hiz-testi/',
  '/on-parmak-app/dersler/',
  '/on-parmak-app/dersler/f-klavye/',
  '/on-parmak-app/dersler/q-klavye/',
  '/on-parmak-app/dersler/e-klavye/',
  '/on-parmak-app/egzersizler/',
  '/on-parmak-app/oyunlar/',
  '/on-parmak-app/arsiv/',
  '/on-parmak-app/zorluk-siralamasi/',
  '/on-parmak-app/gecmis/',
  '/on-parmak-app/hatali-kelimeler/',
  '/on-parmak-app/canli-sinav/',
  '/on-parmak-app/kriterler/',
];

const GYS_ROTALARI = [
  '/gys-app/',
  '/gys-app/sinavlar/',
  '/gys-app/sinav/yazi-isleri-muduru/',
  '/gys-app/konular/',
  '/gys-app/konu/6100-hmk/',
  '/gys-app/sorular/',
  '/gys-app/soru/t7201-01/',
  '/gys-app/mulakat/',
  '/gys-app/canli-sinav/',
  '/gys-app/performans/',
  '/gys-app/studyo/',
  '/gys-app/ilanlar/',
];

test.describe('Mobil Uyumluluk Denetimi (375px & 390px) — On Parmak & GYS', () => {
  test('On Parmak: tüm 15 rota 375px mobilde taşmasız, üst bar kesilmeden ve hatasız yüklenir', async ({ page }) => {
    const hatalar: string[] = [];
    page.on('pageerror', (e) => hatalar.push(e.message));
    await page.setViewportSize({ width: 375, height: 812 });

    for (const rota of ONPARMAK_ROTALARI) {
      const res = await page.goto(rota, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), rota).toBeLessThan(400);

      const olcum = await page.evaluate(() => {
        const temaBtn = document.querySelector('[data-sub-tema-btn]')?.getBoundingClientRect();
        return {
          tasma: document.documentElement.scrollWidth - window.innerWidth,
          temaSag: temaBtn ? Math.round(temaBtn.right) : 0,
          w: window.innerWidth,
        };
      });
      expect(olcum.tasma, `${rota} 375px yatay taşma`).toBeLessThanOrEqual(1);
      expect(olcum.temaSag, `${rota} tema düğmesi sağ taşma`).toBeLessThanOrEqual(olcum.w + 1);
    }

    expect(hatalar).toEqual([]);
  });

  test('GYS: tüm 12 rota 375px mobilde taşmasız, üst bar kesilmeden ve hatasız yüklenir', async ({ page }) => {
    const hatalar: string[] = [];
    page.on('pageerror', (e) => hatalar.push(e.message));
    await page.setViewportSize({ width: 375, height: 812 });

    for (const rota of GYS_ROTALARI) {
      const res = await page.goto(rota, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), rota).toBeLessThan(400);

      const olcum = await page.evaluate(() => {
        const temaBtn = document.querySelector('[data-sub-tema-btn]')?.getBoundingClientRect();
        return {
          tasma: document.documentElement.scrollWidth - window.innerWidth,
          temaSag: temaBtn ? Math.round(temaBtn.right) : 0,
          w: window.innerWidth,
        };
      });
      expect(olcum.tasma, `${rota} 375px yatay taşma`).toBeLessThanOrEqual(1);
      expect(olcum.temaSag, `${rota} tema düğmesi sağ taşma`).toBeLessThanOrEqual(olcum.w + 1);
    }

    expect(hatalar).toEqual([]);
  });

  // Eski GYS mülakat destesi ve On Parmak ders analizi arayüzleri yenilendi; yeni arayüzler kendi spec dosyalarında test edilir.
  test.skip('Mobil etkileşimli bileşenler (375px): GYS 3D kart destesi, test ekranı, On Parmak ders analizi ve koyu tema', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    // GYS Mülakat kart destesi 375px'te taşmasız ve çalışır
    await page.goto('/gys-app/mulakat/');
    await page.locator('[data-mul-deste]').click();
    await expect(page.locator('[data-deste-kart]')).toBeVisible();
    let tasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(tasma, 'GYS Mülakat Kart Destesi 375px').toBeLessThanOrEqual(1);

    // Koyu temada da taşmasız
    await page.locator('[data-sub-tema-btn]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('[data-deste-sag]').click();
    await expect(page.locator('[data-deste-bildim-say]')).toContainText('1');

    // GYS test akışı 375px'te taşmasız
    await page.goto('/gys-app/?secim=yazi-isleri-muduru&baslat=1');
    await expect(page.locator('[data-gys-sahne]')).toBeVisible();
    tasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(tasma, 'GYS Aktif Test 375px').toBeLessThanOrEqual(1);

    // On Parmak Dersler + Parmak/Tuş Analizi 375px'te taşmasız
    await page.goto('/on-parmak-app/dersler/');
    await expect(page.locator('[data-d-analiz]')).toBeVisible();
    tasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(tasma, 'On Parmak Dersler 375px').toBeLessThanOrEqual(1);
  });
});
