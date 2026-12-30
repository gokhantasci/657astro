import { expect, test, type Page } from '@playwright/test';
import veri from '../src/data/hava-durumu-81.json' with { type: 'json' };

const il = veri.iller.find(x => x.plaka === '54')!;
const [bugun, yarin] = il.gunluk.time;
const saat = (i: number) => (i < 24 ? bugun : yarin) + 'T' + String(i % 24).padStart(2, '0') + ':00';
const dizi = (f: (i: number) => number) => Array.from({ length: 25 }, (_, i) => f(i));
const tahmin = {
  current: { ...il.anlik, time: saat(0), temperature_2m: 10, weather_code: 0 },
  daily: { ...il.gunluk, sunrise: [bugun + 'T07:30', yarin + 'T07:31', ...il.gunluk.sunrise.slice(2)],
    sunset: [bugun + 'T19:30', yarin + 'T19:31', ...il.gunluk.sunset.slice(2)] },
  hourly: {
    time: dizi(i => i).map(saat), temperature_2m: dizi(i => i), precipitation_probability: dizi(i => i * 4),
    weather_code: dizi(i => [0, 1, 2, 3, 45, 61, 71, 95][i % 8]), visibility: dizi(() => 12000),
    wind_speed_10m: dizi(i => i * 2),
  },
};

async function ac(page: Page, canli = true) {
  const kok = new URL(test.info().project.use.baseURL!).origin;
  await page.clock.setFixedTime(new Date(saat(0) + ':00+03:00'));
  await page.route('**/*', async r => {
    const url = new URL(r.request().url());
    if (url.origin === kok && !url.pathname.startsWith('/_657-servis/')) return r.continue();
    if (canli && url.hostname === 'api.open-meteo.com') return r.fulfill({ json: tahmin });
    return r.abort();
  });
  await page.goto('/hava-durumu/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-hv-il]').selectOption('54');
  await expect(page.locator('[data-hv-yer]')).toHaveText('Sakarya');
  await expect(page.locator('[data-hv-durum]').first()).toHaveText(canli ? 'Canlı · Open-Meteo' : 'Son kayıt');
}

test('saatlik tahmin, gece gündüz geçişi ve başlangıca dönüş', async ({ page }) => {
  await ac(page);
  const resim = page.locator('[data-hv-resim]');
  const saatler = page.locator('#hv-surgusu');
  await expect(resim).toHaveAttribute('data-zaman', 'gece');
  await expect(page.locator('[data-hv-aqi]')).toHaveText('—');
  await expect(page.locator('.hv-saat-kart')).toHaveCount(8);
  for (const hava of ['parcali', 'parcali', 'kapali', 'sis', 'yagmur', 'kar', 'firtina', 'acik']) {
    await saatler.press('ArrowRight');
    await expect(resim).toHaveAttribute('data-hava', hava);
  }
  await expect(resim).toHaveAttribute('data-zaman', 'alaca');
  await saatler.press('ArrowRight');
  await expect(resim).toHaveAttribute('data-zaman', 'gunduz');
  await expect(page.locator('[data-hv-sicaklik]')).toHaveText('9°');
  await expect(page.locator('[data-hv-hissedilen-ozet]')).toHaveText('Yağış ihtimali %36');
  await saatler.press('End');
  await expect(page.locator('[data-hv-gun]')).toHaveText('07:31 / 19:31');
  await expect(resim).toHaveAttribute('data-zaman', 'gece');
  await page.locator('[data-hv-don]').press('Enter');
  await expect(saatler).toHaveValue('0');
  await expect(page.locator('[data-hv-sicaklik]')).toHaveText('10°');
  await expect(page.locator('[data-hv-gun]')).toHaveText('07:30 / 19:30');
});

test('saatlik veri yoksa günlük kayıtlarla çalışır', async ({ page }) => {
  await ac(page, false);
  await expect(page.locator('[data-hv-aralik]')).toHaveText('Günlük tahmin');
  await page.locator('#hv-surgusu').press('ArrowRight');
  await expect(page.locator('[data-hv-sicaklik]')).toHaveText(Math.round(il.gunluk.temperature_2m_max[1]) + '°');
  await expect(page.locator('[data-hv-zaman]')).toContainText('Günlük tahmin');
  await page.locator('[data-hv-don]').press('Enter');
  await expect(page.locator('[data-hv-zaman]')).toContainText(il.anlik.time.slice(11, 16));
});

test('hareket durur, azaltılmış hareket tercihi korunur', async ({ page }) => {
  await ac(page);
  const oynat = page.locator('[data-hv-oynat]');
  await page.locator('#hv-surgusu').press('ArrowRight');
  await oynat.press('Enter');
  const bulut = page.locator('[data-hv-resim] .bulut');
  await expect(bulut).toHaveCSS('animation-play-state', 'paused');
  await oynat.press('Enter');
  await expect(bulut).toHaveCSS('animation-play-state', 'running');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(oynat).toBeHidden();
  await expect(bulut).toHaveCSS('animation-name', 'none');
});

test('manzara, cetvel ve tarih etiketleri dar ve geniş ekrana sığar', async ({ page }) => {
  await ac(page);
  await page.locator('#hv-surgusu').press('ArrowRight');
  for (const width of [320, 390, 421, 720, 721, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const sorunlar = await page.locator('.hv-hero').evaluate(panel => {
      const hata = [];
      if (panel.scrollWidth > panel.clientWidth) hata.push('panel taşıyor');
      const aralik = [...panel.querySelectorAll('.hv-isaretler span')].map(el => el.getBoundingClientRect()).filter(x => x.width);
      if (aralik.some((e,i) => i && aralik[i - 1].right >= e.left)) hata.push('etiketler çakışıyor');
      return hata;
    });
    expect(sorunlar, String(width)).toEqual([]);
  }
});

test('harita sıcaklık ile hava durumu görünümü arasında geçer ve seçimi saklar', async ({ page }) => {
  await page.goto('/hava-durumu/');
  await page.locator('[data-hv-gorunum="hava"]').click();
  await expect(page.locator('#hv-harita-baslik')).toHaveText('Türkiye 81 İl Hava Durumu Haritası');
  await expect(page.locator('[data-hv-lejant="hava"] span').first()).toBeVisible();
  await expect(page.locator('[data-hv-lejant="sicaklik"]')).toBeHidden();
  await page.reload();
  await expect(page.locator('[data-hv-gorunum="hava"]')).toHaveAttribute('aria-pressed', 'true');
});
