import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import agac from '../src/data/gys-agac.json' with { type: 'json' };
import konular from '../src/data/gys-konular.json' with { type: 'json' };
import { dugumBul, dugumSorulari, havuzMuhtemelSoruSayisi, konuSorulariniBul, type GysAgacDugum, type GysSoru } from '../src/lib/gys-motor';

const kok = agac.kok as GysAgacDugum;
const havuz = JSON.parse(readFileSync(new URL('../public/dosyalar/gys-sorular-havuz.json', import.meta.url), 'utf8')) as GysSoru[];
const yazisleri = '/gys-app/sinav/yazi-isleri-muduru/';
const alan = yazisleri + 'yazi-isleri-muduru-alan/';
const format = (adet: number) => adet.toLocaleString('tr-TR');

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('Sihirbaz kurum sayımında yalnız etkin soru köklerini sayar', async ({ page }) => {
  const adalet = dugumBul(kok, 'adalet-bakanligi')!;
  const adet = new Set(dugumSorulari(adalet, havuz).map(({ id }) => id)).size;
  await page.goto('/gys-app/');
  await page.locator('[data-gys-sihirbaz] [data-sh-sec="kurum-adalet"]').click();
  await expect(page.locator('[data-gys-sihirbaz] [data-sh-sec="adalet-bakanligi"] small'))
    .toContainText(format(adet) + ' benzersiz soru');
});

test('Yazı İşleri ve Tebligat kategorilerinde kök, seçenek birleşimleri ve kota ayrıdır', async ({ page }) => {
  for (const [yol, id, kota] of [
    [yazisleri, 'yazi-isleri-muduru', 80],
    [alan + 'yim-tebligat/', 'yim-tebligat', 5],
    [alan, 'yazi-isleri-muduru-alan', 48],
  ] as const) {
    const dugum = dugumBul(kok, id)!;
    const sorular = dugumSorulari(dugum, havuz);
    await page.goto(yol);
    await page.locator('summary', { hasText: 'Soru ve çözüm istatistikleri' }).click();
    const istatistik = page.locator('[data-gys-kat-ist]');
    await expect(istatistik.locator('[data-gys-kok-adedi]')).toHaveText(format(new Set(sorular.map((soru) => soru.id)).size));
    await expect(istatistik.locator('[data-gys-klasik-kombinasyon]')).toHaveText(format(havuzMuhtemelSoruSayisi(sorular, 'klasik')));
    await expect(istatistik.locator('[data-gys-ikili-kombinasyon]')).toHaveText(format(havuzMuhtemelSoruSayisi(sorular, 'ikili')));
    await expect(istatistik.getByText(kota + ' soru', { exact: true })).toBeVisible();
  }
  await page.goto(alan + 'yim-tebligat/');
  const alt = dugumBul(kok, 'yim-7201-kanun-yon')!;
  const altAdet = dugumSorulari(alt, havuz).length;
  const kart = page.locator('[data-gys-kategori="yim-7201-kanun-yon"]');
  await expect(kart).toContainText('Havuzda ' + format(altAdet) + ' soru');
  await expect(kart).toContainText('Sınavda 3 soru');
});

test('Tebligat konu listesi ve ayrıntı sayfası aynı soru köklerini sayar', async ({ page }) => {
  const konu = konular.find((kayit) => kayit.id === '7201-tebligat-kanunu')!;
  const dogrudan = konuSorulariniBul(konu, havuz);
  const adet = format(new Set(dogrudan.map(({ id }) => id)).size);
  await page.goto('/gys-app/konular/');
  await expect(page.locator('[data-gys-konu="7201-tebligat-kanunu"]')).toContainText(adet + ' benzersiz soru');
  await page.goto('/gys-app/konu/7201-tebligat-kanunu/');
  await expect(page.locator('[data-gys-kok-adedi]')).toHaveText(adet);
  await expect(page.locator('[data-gys-klasik-kombinasyon]')).toHaveText(format(havuzMuhtemelSoruSayisi(dogrudan, 'klasik')));
  await expect(page.locator('[data-gys-ikili-kombinasyon]')).toHaveText(format(havuzMuhtemelSoruSayisi(dogrudan, 'ikili')));
});
