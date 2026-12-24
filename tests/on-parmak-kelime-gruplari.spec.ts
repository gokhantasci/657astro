import { expect, test } from '@playwright/test';
import { KELIME_GRUPLARI, grupAkisi, yanlisKelimeSayisi } from '../src/lib/klavye-kelime-gruplari';

test('kelime grupları dolu, yinelemesiz ve akışı gruptan', () => {
  for (const grup of KELIME_GRUPLARI) {
    expect(grup.kelimeler.length, grup.ad).toBeGreaterThanOrEqual(30);
    if (grup.id !== 'sik') expect(new Set(grup.kelimeler).size, grup.ad).toBe(grup.kelimeler.length);
  }
  expect(KELIME_GRUPLARI.find(g => g.id === 'iller')!.kelimeler).toHaveLength(81);
  const akis = grupAkisi(['a', 'b'], 10).split(' ');
  expect(akis).toHaveLength(10);
  expect(akis.every((k, i) => k !== akis[i - 1])).toBe(true);
});

test('yanlış kelime sayımı yarım kalan doğru kelimeyi saymaz', () => {
  expect(yanlisKelimeSayisi('dava sanık karar', 'dava sanik kar')).toBe(1);
  expect(yanlisKelimeSayisi('dava sanık karar', 'dava sanik kar ')).toBe(2);
  expect(yanlisKelimeSayisi('dava sanık', '')).toBe(0);
});

test('hız testinde kelime grubu seçilir, sonuçta toplam ve yanlış kelime görünür', async ({ page }) => {
  const hatalar: string[] = [];
  page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/on-parmak-app/hiz-testi/');
  await page.locator('[data-ht-mode="grup"]').click();
  await page.locator('#htWordGroup').selectOption('iller');
  await page.locator('[data-ht-start]').first().click();
  const hedef = (await page.locator('#htSource').innerText()).trim().split(/\s+/);
  const iller = KELIME_GRUPLARI.find(g => g.id === 'iller')!.kelimeler.map(k => k.toLocaleLowerCase('tr-TR').replace(/â/g, 'a'));
  expect(hedef.slice(0, 20).every(k => iller.includes(k))).toBe(true);
  await page.locator('#htInput').pressSequentially(`${hedef[0]} yanlis ${hedef[2]} `);
  await page.locator('[data-ht-finish]').click();
  await expect(page.locator('[data-ht-res-toplam]')).toHaveText('3');
  await expect(page.locator('[data-ht-res-dogru]')).toHaveText('2');
  await expect(page.locator('[data-ht-res-yanlis]')).toHaveText('1');
  await page.locator('[data-ht-res-kelime]').screenshot({ path: 'test-results/ht-kelime-sonuc.png' });
  const gecmis = await page.evaluate(() => JSON.parse(localStorage.getItem('657:onparmak:gecmis') || '[]')[0]);
  expect(gecmis).toMatchObject({ metin: 'Kelime Grubu · Türkiye illeri', dogru: 2, hatali: 1 });
  // seçim hatırlanır
  await page.reload();
  await expect(page.locator('[data-ht-mode="grup"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#htWordGroup')).toHaveValue('iller');
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(hatalar).toEqual([]);
});
