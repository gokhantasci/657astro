import { expect, test, type Page } from '@playwright/test';
import veri from '../src/data/namaz-vakitleri.json' with { type: 'json' };

const gunler = veri.vakitler['54'].gunler;
const [ilk, yarin] = gunler;
const dakika = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
const tarih = (saat: string, gun = ilk.iso) => new Date(`${gun}T${saat}+03:00`);

async function ac(page: Page, saat: string, gun = ilk.iso) {
  await page.clock.setFixedTime(tarih(saat, gun));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.hostname === new URL(test.info().project.use.baseURL!).hostname && !url.pathname.startsWith('/_657-servis/')
      ? route.continue() : route.abort();
  });
  await page.goto('/namaz-vakitleri/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-nmz-il]').selectOption('54');
  await expect(page.locator('[data-nmz-yer]')).toContainText('Sakarya');
}

test('doğuş, öğle ve batış seçilen şehrin takvimini izler', async ({ page }) => {
  await ac(page, ilk.gunes + ':00');
  const evreler = page.locator('[data-nmz-evre]');
  const gunes = page.locator('[data-nmz-gunes]');
  await expect(evreler).toHaveText([ilk.gunes, ilk.ogle, ilk.aksam]);
  const sure = dakika(ilk.aksam) - dakika(ilk.gunes);
  await expect(page.locator('[data-nmz-gunduz]')).toHaveText(`${Math.floor(sure / 60)} sa ${sure % 60} dk`);
  await expect(gunes).toBeVisible();
  const dogus = await gunes.boundingBox();
  await page.clock.setFixedTime(tarih(ilk.ogle + ':00'));
  await expect(page.locator('[data-nmz-simdi]')).toHaveText(ilk.ogle);
  const tepe = await gunes.boundingBox();
  expect(tepe!.y).toBeLessThan(dogus!.y);
  expect(tepe!.x).toBeGreaterThan(dogus!.x);
  await page.clock.setFixedTime(tarih(ilk.aksam + ':00'));
  await expect(gunes).toBeHidden();
  await expect(page.locator('[data-nmz-sonraki-saat]')).toHaveText(ilk.yatsi);
  await page.locator('[data-nmz-il]').selectOption('65');
  const van = veri.vakitler['65'].gunler.find(g => g.iso === ilk.iso)!;
  await expect(evreler).toHaveText([van.gunes, van.ogle, van.aksam]);
  await expect(page.locator('.nmz-vakit-kart')).toHaveCount(6);
});

test('TSİ gece yarısında tarih ve imsak kalan saniyeyle birlikte yenilenir', async ({ page }) => {
  await ac(page, '23:59:59');
  const kalan = page.locator('[data-nmz-kalan]');
  await expect(page.locator('[data-nmz-sonraki-ad]')).toHaveText('Yarın İmsak');
  await expect(kalan).toHaveText(yarin.imsak + ':01');
  await page.clock.setFixedTime(tarih('00:00:00', yarin.iso));
  await expect(kalan).toHaveText(yarin.imsak + ':00');
  await expect(page.locator('[data-nmz-tarih]')).toHaveText(yarin.miladiUzun);
  await expect(page.locator('[data-nmz-hicri]')).toHaveText(yarin.hicri);
  await expect(page.locator('[data-nmz-sonraki-ad]')).toHaveText('Sıradaki: İmsak');
  await expect(page.locator('[data-nmz-rakam]')).toHaveText((yarin.imsak.replace(':', '') + '00').split(''));
});

test('yarın bulunmazsa bugünkü imsağı tekrarlamaz', async ({ page }) => {
  await ac(page, '23:59:59', gunler.at(-1)!.iso);
  await expect(page.locator('[data-nmz-kalan]')).toHaveText('--:--:--');
  await expect(page.locator('[data-nmz-sonraki-saat]')).toHaveText('—');
  await expect(page.locator('.nmz-vakit-kart')).toHaveCount(6);
  await page.clock.setFixedTime(new Date(tarih('23:59:59', gunler.at(-1)!.iso).getTime() + 1000));
  await expect(page.locator('[data-nmz-cetvel]')).toBeHidden();
  await expect(page.locator('.nmz-vakit-kart')).toHaveCount(0);
});

test('cetvelin üç saatlik işaretleri rakamlarla hizalı, sayaç panel içinde', async ({ page }) => {
  await ac(page, '00:01:00');
  for (const width of [320, 390, 768, 912, 1440]) {
    await page.setViewportSize({ width, height: 920 });
    const sorunlar = await page.locator('.nmz-hero').evaluate(hero => {
      const eksen = [...hero.querySelectorAll('.nmz-eksen span')].map(x => x.getBoundingClientRect());
      const cizgiler = [...hero.querySelectorAll('.nmz-cizgiler .ana')];
      const hatalar: string[] = [];
      eksen.forEach(({ left, right }, i) => {
        if (i && left <= eksen[i - 1].right) hatalar.push('çakışma');
        if (i && i < 8 && Math.abs((left + right) / 2 - cizgiler[i].getBoundingClientRect().left) > 2) hatalar.push('hiza');
      });
      if (hero.scrollWidth > hero.clientWidth) hatalar.push('taşma');
      return hatalar;
    });
    expect(sorunlar, String(width)).toEqual([]);
  }
});
