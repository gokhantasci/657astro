import { test, expect } from '@playwright/test';
import { gunesGunHesapla, ilKoordinatlari, yazSaatiDurumu } from '../src/lib/gunes-saatleri';

const trOffsetFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Istanbul',
  timeZoneName: 'shortOffset',
});

function intlSaatDilimiFarki(yil: number, ay: number, gun: number): 2 | 3 {
  const parts = trOffsetFmt.formatToParts(new Date(Date.UTC(yil, ay - 1, gun, 12, 0, 0)));
  const tz = parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
  if (tz === 'GMT+3' || tz === 'UTC+3') return 3;
  if (tz === 'GMT+2' || tz === 'UTC+2') return 2;
  throw new Error(`Beklenmeyen Europe/Istanbul offset (${yil}-${ay}-${gun}): ${tz}`);
}

function dakikaCoz(hhmm: string): number {
  const [ss, dd] = hhmm.split(':').map(Number);
  return ss * 60 + dd;
}

test('güneş saatleri motoru UYAP yaz saati geçişleriyle ve 2015–2016 BKK kurallarıyla eşleşir', () => {
  const mart28 = gunesGunHesapla(40.1309, 33.0865, 2015, 3, 28);
  const mart29 = gunesGunHesapla(40.1309, 33.0865, 2015, 3, 29);
  expect(mart28.dogus).toBe('05:38');
  expect(mart28.batis).toBe('18:07');
  expect(mart28.yazSaati.saatDilimi).toBe('UTC+2');
  expect(mart28.geceBaslangic).toBe('19:07');
  expect(mart28.geceBitis).toBe('04:38');

  expect(mart29.dogus).toBe('06:37');
  expect(mart29.batis).toBe('19:08');
  expect(mart29.yazSaati.saatDilimi).toBe('UTC+3');
  expect(mart29.geceBaslangic).toBe('20:08');
  expect(mart29.geceBitis).toBe('05:37');

  // 2015/8159 BKK: 25 Ekim – 7 Kasım 2015 arası yaz saati (UTC+3), 8 Kasım 2015'te UTC+2
  const ekim25 = gunesGunHesapla(40.1309, 33.0865, 2015, 10, 25);
  expect(ekim25.yazSaati.saatDilimi).toBe('UTC+3');

  const antalya = ilKoordinatlari.find((il) => il.slug === 'antalya')!;
  const finike = antalya.towns.find((t) => t.slug === 'finike')!;
  const ekim29Finike = gunesGunHesapla(finike.latitude, finike.longitude, 2015, 10, 29);
  expect(ekim29Finike.yazSaati.saatDilimi).toBe('UTC+3');
  expect(ekim29Finike.dogus).toBe('07:18');
  expect(ekim29Finike.batis).toBe('18:06');

  const kasim7 = yazSaatiDurumu(2015, 11, 7);
  const kasim8 = yazSaatiDurumu(2015, 11, 8);
  expect(kasim7.saatDilimi).toBe('UTC+3');
  expect(kasim8.saatDilimi).toBe('UTC+2');

  // 2016: 1 Ocak – 26 Mart UTC+2, 27 Mart 2016+ sürekli UTC+3 (2016/9154 BKK)
  const ankara = ilKoordinatlari.find((il) => il.slug === 'ankara')!;
  const ocak1 = yazSaatiDurumu(2016, 1, 1);
  expect(ocak1.saatDilimi).toBe('UTC+2');
  expect(ocak1.surekliUtc3).toBe(false);

  const subat15Ankara = gunesGunHesapla(ankara.latitude, ankara.longitude, 2016, 2, 15);
  expect(subat15Ankara.yazSaati.saatDilimi).toBe('UTC+2');
  expect(subat15Ankara.yazSaati.surekliUtc3).toBe(false);
  expect(subat15Ankara.dogus).toBe('06:42');
  expect(subat15Ankara.batis).toBe('17:23');

  const mart26 = yazSaatiDurumu(2016, 3, 26);
  const mart27 = yazSaatiDurumu(2016, 3, 27);
  expect(mart26.saatDilimi).toBe('UTC+2');
  expect(mart26.surekliUtc3).toBe(false);
  expect(mart27.saatDilimi).toBe('UTC+3');
  expect(mart27.surekliUtc3).toBe(true);

  const guncel = gunesGunHesapla(37.0029, 35.3194, 2026, 12, 1);
  expect(guncel.yazSaati.surekliUtc3).toBe(true);
});

test('1990–2028 arası tüm 14.245 gün Europe/Istanbul saat dilimiyle 0 sapma verir', () => {
  const baslangic = Date.UTC(1990, 0, 1);
  const bitis = Date.UTC(2028, 11, 31);
  let taranan = 0;
  for (let ts = baslangic; ts <= bitis; ts += 86_400_000) {
    const d = new Date(ts);
    const yil = d.getUTCFullYear();
    const ay = d.getUTCMonth() + 1;
    const gun = d.getUTCDate();
    const motor = yazSaatiDurumu(yil, ay, gun).saatDilimiFarki;
    const gercek = intlSaatDilimiFarki(yil, ay, gun);
    expect(motor, `${yil}-${String(ay).padStart(2, '0')}-${String(gun).padStart(2, '0')} saat dilimi`).toBe(gercek);
    taranan += 1;
  }
  expect(taranan).toBe(14_245);
});

test('81 il ve 973 ilçe × 10 rastgele tarih (10.540 vaka) regresyon ve USNO yuvarlama doğrulaması', () => {
  expect(ilKoordinatlari).toHaveLength(81);
  const konumlar = [
    ...ilKoordinatlari.map((il) => ({ ad: il.name, lat: il.latitude, lon: il.longitude })),
    ...ilKoordinatlari.flatMap((il) => il.towns.map((t) => ({ ad: `${il.name}/${t.name}`, lat: t.latitude, lon: t.longitude }))),
  ];
  expect(konumlar).toHaveLength(1054);

  const baslangic = Date.UTC(1990, 0, 1);
  const gunSayisi = Math.round((Date.UTC(2028, 11, 31) - baslangic) / 86_400_000) + 1;
  let tohum = 20261201;
  const sonraki = () => {
    tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0;
    return tohum;
  };

  let vaka = 0;
  let dogusFarkSayisi = 0;
  let batisFarkSayisi = 0;

  for (const konum of konumlar) {
    for (let i = 0; i < 10; i++) {
      const gunOfset = sonraki() % gunSayisi;
      const d = new Date(baslangic + gunOfset * 86_400_000);
      const yil = d.getUTCFullYear();
      const ay = d.getUTCMonth() + 1;
      const gun = d.getUTCDate();

      const s = gunesGunHesapla(konum.lat, konum.lon, yil, ay, gun);
      expect(s.dogus).toMatch(/^\d{2}:\d{2}$/);
      expect(s.batis).toMatch(/^\d{2}:\d{2}$/);
      expect(s.dogusUsno).toMatch(/^\d{2}:\d{2}$/);
      expect(s.batisUsno).toMatch(/^\d{2}:\d{2}$/);
      expect(s.yazSaati.saatDilimiFarki).toBe(intlSaatDilimiFarki(yil, ay, gun));
      expect(s.dogusUsnoFarkli).toBe(s.dogusUsno !== s.dogus);
      expect(s.batisUsnoFarkli).toBe(s.batisUsno !== s.batis);

      const dogusFark = ((dakikaCoz(s.dogusUsno) - dakikaCoz(s.dogus)) + 1440) % 1440;
      const batisFark = ((dakikaCoz(s.batisUsno) - dakikaCoz(s.batis)) + 1440) % 1440;
      expect([0, 1]).toContain(dogusFark);
      expect([0, 1]).toContain(batisFark);

      if (s.dogusUsnoFarkli) dogusFarkSayisi += 1;
      if (s.batisUsnoFarkli) batisFarkSayisi += 1;
      vaka += 1;
    }
  }

  expect(vaka).toBe(10_540);
  expect(dogusFarkSayisi).toBeGreaterThan(1000);
  expect(dogusFarkSayisi).toBeLessThan(vaka - 1000);
  expect(batisFarkSayisi).toBeGreaterThan(1000);
  expect(batisFarkSayisi).toBeLessThan(vaka - 1000);
});

test('güneş doğuş-batış arayüzü il, ilçe, tarih ve yaz saati penceresiyle çalışır', async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/gunes-dogus-batis-saatleri/');
    await page.locator('#gb-il').selectOption('ankara');
    await page.locator('#gb-ilce').selectOption('akyurt');
    await page.locator('#gb-tarih').fill('2015-03-29');

    await expect(page.locator('[data-gb-dogus]')).toHaveText('06:37');
    await expect(page.locator('[data-gb-batis]')).toHaveText('19:08');
    await expect(page.locator('[data-gb-gece]')).toHaveText('20:08 – 05:37');
    await expect(page.locator('[data-gb-saat-dilimi]')).toContainText('UTC+3');
    await expect(page.locator('.gb-satir-secili')).toContainText('29.03.2015');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }

  await page.locator('[data-gb-dst-ac]').click();
  const dialog = page.locator('[data-gb-dst-dialog]');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('25.03.1990');
  await expect(dialog).toContainText('29.03.2015');
  await page.locator('[data-gb-dst-kapat]').click();
  await expect(dialog).toBeHidden();
});

test('sakarya adapazarı sorgu tablosu masaüstü ve mobilde düzgün hizalanır, 4. sütun sıkışmaz', async ({ page }) => {
  const url = '/gunes-dogus-batis-saatleri/?il=sakarya&tarih=2026-12-01&ilce=adapazari';

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);

  await expect(page.locator('[data-gb-konum-baslik]')).toContainText('Sakarya / Adapazarı');
  await expect(page.locator('[data-gb-konum-baslik]')).toContainText('01.12.2026');
  await expect(page.locator('[data-gb-gun-sayisi]')).toHaveText('31 gün');
  await expect(page.locator('.gb-satir-secili')).toContainText('01.12.2026');

  const masaOlcum = await page.evaluate(() => {
    const kap = document.querySelector<HTMLElement>('.gb-tablo-kap')!;
    const sutunGenislikleri = Array.from(document.querySelectorAll<HTMLElement>('.gb-tablo thead th')).map(
      (th) => th.getBoundingClientRect().width,
    );
    return {
      kapScroll: kap.scrollWidth,
      kapClient: kap.clientWidth,
      sutunGenislikleri,
    };
  });
  expect(masaOlcum.kapScroll).toBeLessThanOrEqual(masaOlcum.kapClient + 1);
  expect(masaOlcum.sutunGenislikleri).toHaveLength(6);
  for (const w of masaOlcum.sutunGenislikleri) {
    expect(w, `masaüstü sütun genişlikleri=${masaOlcum.sutunGenislikleri.join(',')}`).toBeGreaterThanOrEqual(85);
  }

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  const mobilOlcum = await page.evaluate(() => {
    const kap = document.querySelector<HTMLElement>('.gb-tablo-kap')!;
    const thead = document.querySelector<HTMLElement>('.gb-tablo thead')!;
    const tds = Array.from(document.querySelectorAll<HTMLElement>('.gb-tablo tbody tr:first-child td'));
    return {
      theadDisplay: getComputedStyle(thead).display,
      etiketsizSayisi: tds.filter((td) => !td.getAttribute('data-etiket')).length,
      tdSayisi: tds.length,
      kapTasma: kap.scrollWidth - kap.clientWidth,
      sayfaTasma: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  expect(mobilOlcum.theadDisplay).toBe('none');
  expect(mobilOlcum.tdSayisi).toBe(5);
  expect(mobilOlcum.etiketsizSayisi).toBe(0);
  expect(mobilOlcum.kapTasma).toBeLessThanOrEqual(1);
  expect(mobilOlcum.sayfaTasma).toBeLessThanOrEqual(1);
});

test('sakarya adapazarı sorgusunda ve seçim değişiminde kullanım sayacı POST ile artar', async ({ page }) => {
  let kullanimSayisi = 10;
  const gonderilenTurler: string[] = [];

  await page.route('**/_657-servis/api/hesaplama*', async (route) => {
    const req = route.request();
    if (req.method() === 'POST') {
      const body = req.postDataJSON() as { tur?: string };
      if (body.tur) gonderilenTurler.push(body.tur);
      kullanimSayisi += 1;
    }
    const base = {
      bugun: kullanimSayisi,
      buHafta: kullanimSayisi,
      buYil: kullanimSayisi,
      toplam: kullanimSayisi,
    };
    const yanit = {
      baslangic: '2026-11-05T00:00:00Z',
      toplam: kullanimSayisi,
      sayaclar: Object.fromEntries(
        ['maas', 'enflasyon', 'kesinlesme', 'yargilama', 'gunes-dogus-batis'].map((k) => [k, base]),
      ),
    };
    await route.fulfill({ contentType: 'application/json', body: JSON.stringify(yanit) });
  });

  await page.goto('/gunes-dogus-batis-saatleri/?il=sakarya&tarih=2026-12-01&ilce=adapazari');
  const sayac = page.locator('[data-hesap-sayaci="gunes-dogus-batis"]');
  await expect(sayac).toBeVisible();
  await expect.poll(() => gonderilenTurler.length).toBe(1);
  expect(gonderilenTurler[0]).toBe('gunes-dogus-batis');
  await expect(sayac.locator('[data-sayac-toplam]')).toHaveText('11');

  await page.locator('#gb-tarih').fill('2026-12-15');
  await expect.poll(() => gonderilenTurler.length).toBe(2);
  await expect(sayac.locator('[data-sayac-toplam]')).toHaveText('12');
});

test('arayüz USNO farkını yalnızca 1 dk yuvarlama farkı olduğunda gösterir ve 2015–2016 geçişlerini doğru yansıtır', async ({ page }) => {
  const sakarya = ilKoordinatlari.find((il) => il.slug === 'sakarya')!;
  const adapazari = sakarya.towns.find((t) => t.slug === 'adapazari')!;
  const aralikGunleri = Array.from({ length: 31 }, (_, i) => gunesGunHesapla(adapazari.latitude, adapazari.longitude, 2026, 12, i + 1));
  const dogusFarkli = aralikGunleri.find((g) => g.dogusUsnoFarkli)!;
  const dogusAyni = aralikGunleri.find((g) => !g.dogusUsnoFarkli)!;
  const batisFarkli = aralikGunleri.find((g) => g.batisUsnoFarkli)!;
  const batisAyni = aralikGunleri.find((g) => !g.batisUsnoFarkli)!;

  await page.goto(`/gunes-dogus-batis-saatleri/?il=sakarya&ilce=adapazari&tarih=${dogusFarkli.iso}`);
  await expect(page.locator('[data-gb-dogus]')).toHaveText(dogusFarkli.dogus);
  await expect(page.locator('[data-gb-dogus-usno]')).toBeVisible();
  await expect(page.locator('[data-gb-dogus-usno]')).toContainText(dogusFarkli.dogusUsno);
  await expect(page.locator('.gb-satir-secili .gb-usno-satir').first()).toBeVisible();

  await page.locator('#gb-tarih').fill(dogusAyni.iso);
  await expect(page.locator('[data-gb-dogus]')).toHaveText(dogusAyni.dogus);
  await expect(page.locator('[data-gb-dogus-usno]')).toBeHidden();

  await page.locator('#gb-tarih').fill(batisFarkli.iso);
  await expect(page.locator('[data-gb-batis-usno]')).toBeVisible();
  await expect(page.locator('[data-gb-batis-usno]')).toContainText(batisFarkli.batisUsno);

  await page.locator('#gb-tarih').fill(batisAyni.iso);
  await expect(page.locator('[data-gb-batis-usno]')).toBeHidden();

  // 2016-02-15 Ankara (UTC+2 kış saati)
  await page.goto('/gunes-dogus-batis-saatleri/?il=ankara&tarih=2016-02-15');
  await expect(page.locator('[data-gb-dogus]')).toHaveText('06:42');
  await expect(page.locator('[data-gb-batis]')).toHaveText('17:23');
  await expect(page.locator('[data-gb-saat-dilimi]')).toContainText('UTC+2');
  await expect(page.locator('[data-gb-dst-not]')).toContainText('01.01.2016');

  // 2015-10-29 Antalya/Finike (2015/8159 BKK -> UTC+3)
  await page.goto('/gunes-dogus-batis-saatleri/?il=antalya&ilce=finike&tarih=2015-10-29');
  await expect(page.locator('[data-gb-dogus]')).toHaveText('07:18');
  await expect(page.locator('[data-gb-batis]')).toHaveText('18:06');
  await expect(page.locator('[data-gb-saat-dilimi]')).toContainText('UTC+3');
});
