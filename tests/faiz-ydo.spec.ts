import { test, expect } from '@playwright/test';
import { faizYdoHesapla } from '../src/lib/faiz-ydo';
import kurallar from '../src/data/mali-kurallar.json' with { type: 'json' };
import yufe from '../src/data/yi-ufe-endeks.json' with { type: 'json' };

const faizVeri = kurallar.faiz as never;

test('faiz-ydo: elle türetilmiş örnek (100.000 TL, 01.01.2024 – 01.01.2025)', () => {
  const r = faizYdoHesapla({ tutar: 100000, baslangic: '2024-01-01', bitis: '2025-01-01' }, faizVeri, yufe.ydoTarihsel);
  // 2024: 152 gün %9 + 214 gün %24 (2024 artık yıl, yıl esası 365): 3.747,95 + 14.071,23
  expect(r.gun).toBe(366);
  expect(r.faiz!.faiz).toBeCloseTo(17819.18, 2);
  // 2024 YDO'su %43,93 → 01.01.2025'te uygulanır (bitiş günü dahil)
  expect(r.ydo.adimlar).toHaveLength(1);
  expect(r.ydo.toplam).toBeCloseTo(143930, 2);
  expect(r.fark).toBeCloseTo(143930 - 117819.18, 2);
});

test('faiz-ydo: zincirleme YDO ve 1 Ocak başlangıçta oran uygulanmaz; açıklanmamış yıl eksik sayılır', () => {
  const r = faizYdoHesapla({ tutar: 100000, baslangic: '2024-01-01', bitis: '2026-06-30' }, faizVeri, yufe.ydoTarihsel);
  expect(r.ydo.adimlar.map(a => a.tarih)).toEqual(['2025-01-01', '2026-01-01']);
  expect(r.ydo.toplam).toBeCloseTo(180617.76, 2); // 100.000 × 1,4393 × 1,2549
  const ileri = faizYdoHesapla({ tutar: 1000, baslangic: '2026-03-01', bitis: '2029-03-01' }, faizVeri, [{ yil: 2026, ekimOnIkiAyOrtalama: 27.83 }]);
  expect(ileri.eksikYdo).toEqual([2027, 2028]); // 2028 ve 2029 başları 2027 ve 2028 oranlarını bekler
  expect(ileri.ydo.adimlar.map(a => a.tarih)).toEqual(['2027-01-01']);
  expect(ileri.faiz).toBeNull();
  expect(() => faizYdoHesapla({ tutar: 0, baslangic: '2024-01-01', bitis: '2025-01-01' }, faizVeri, [])).toThrow();
  expect(() => faizYdoHesapla({ tutar: 5, baslangic: '2025-01-01', bitis: '2025-01-01' }, faizVeri, [])).toThrow();
});

test('faiz-ydo sayfası: hesaplar, tabloyu yeniler, hata gösterir', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/yasal-faiz-ve-yeniden-degerleme-hesaplama/');
  await page.locator('#fyTutar').fill('100.000');
  await page.locator('#fyBaslangic').fill('2024-01-01');
  await page.locator('#fyBitis').fill('2025-01-01');
  await page.getByRole('button', { name: 'Hesapla' }).click();
  await expect(page.locator('[data-fy-cikti="ydoToplam"]')).toContainText('143.930,00');
  await expect(page.locator('[data-fy-cikti="faiz"]')).toContainText('17.819,18');
  await expect(page.locator('[data-fy-tablo] tr')).toHaveCount(3);
  await page.locator('#fyBitis').fill('2023-01-01');
  await expect(page.locator('[data-fy-hata]')).toBeVisible();
  expect(errors).toEqual([]);
});
