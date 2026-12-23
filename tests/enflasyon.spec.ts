import { test, expect } from '@playwright/test';
import { enflasyonFarki, yukariYuvarla } from '../src/lib/enflasyon';
import { beklenenArtis } from '../src/lib/beklenen-artis';

const k = { memur_maas_aylik_katsayi: 1.575511, taban_aylik_katsayi: 25.794915, yan_odeme_katsayi: 0.499648, asgari_ucret: 28075.5 };
const s = { bedelli_askerlik_gosterge: 240000, yeni_bedelli_askerlik_gosterge: 300000, muhtar_gosterge: 14750, seyyanen_zam_gosterge: 15965 };
const resmi = [{ degisim: 1.78, endeks: 132.31 }, { degisim: 1.84, endeks: 134.75 }, { degisim: 1.84, endeks: 137.23 }];
const girdi = (tahmin: number[]) => ({ bazEndeks: 129.99, topluSozlesmeZam: 7, sonrakiZam: 5, aylar: [...resmi, ...tahmin.map(degisim => ({ degisim }))] });

test('fark oluşmazsa gereken enflasyon hesaplanır ve katsayı yalnızca sonraki zamla artar', () => {
 const r = enflasyonFarki(girdi([0, 0, 0]), k, s);
 // Canlı sitenin formülüyle: ((137,23 / 129,99) * 100 / 107) * 100 - 100 = -1,34
 expect(r.fark).toBe(-1.34);
 expect(r.gerekenEnflasyon).toBeCloseTo((129.99 * 107) / 137.23 - 100, 10);
 expect(r.kumulatifZam).toBe(5);
 expect(r.yeni.aylik).toBe(Number((1.575511 * 1.05).toFixed(6)));
});

test('fark oluşunca canlıdaki hesapla aynı sonuç verir', () => {
 const r = enflasyonFarki(girdi([1.5, 1.4, 1.2]), k, s);
 const son = 137.23 * 1.015 * 1.014 * 1.012;
 const fark = Number(((((son / 129.99) * 100) / 107) * 100 - 100).toFixed(2));
 expect(r.sonEndeks).toBeCloseTo(son, 10);
 expect(r.fark).toBe(fark);
 expect(fark).toBeGreaterThan(0);
 const kum = yukariYuvarla(100 * (1 + fark / 100) * 1.05 - 100, 2);
 expect(r.kumulatifZam).toBe(kum);
 expect(r.yeni.bedelli).toBeCloseTo(240000 * Number((1.575511 * (1 + kum / 100)).toFixed(6)), 6);
 expect(r.aylikToplam).toBe(yukariYuvarla(1.78 + 1.84 + 1.84 + 1.5 + 1.4 + 1.2, 2));
});

test('negatif TÜFE endeksi azaltır; yüzde yüz kayıp ve geçersiz sayı reddedilir', () => {
 expect(enflasyonFarki(girdi([-1, 0, 0]),k,s).sonEndeks).toBeCloseTo(137.23*.99,8);
 expect(() => enflasyonFarki(girdi([-100, 0, 0]), k, s)).toThrow();
 expect(() => enflasyonFarki(girdi([NaN, 0, 0]), k, s)).toThrow();
});

test('sayfa: resmî aylar kilitli, tahmin girilince sonuç yenilenir', async ({ page }) => {
 const beklenenDeger = `%${beklenenArtis.fark.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
 await page.goto('/enflasyon-farki-hesaplama-robotu/', { waitUntil: 'networkidle' });
 await expect(page.locator('#ay-0')).toHaveAttribute('readonly', '');
 await expect(page.locator('[data-e-deger]')).toHaveText(beklenenDeger);
 await page.locator('#ay-5').fill('1,5');
 await expect(page.locator('[data-e-baslik]')).toHaveText('Beklenen enflasyon farkı');
 await page.reload();
 await expect(page.locator('#ay-5')).toHaveValue('1,5');
 await page.locator('#ay-5').fill('-100');
 await expect(page.locator('[data-e-hata]')).toBeVisible();
 await page.getByRole('button', { name: 'Tahminleri sıfırla' }).click();
 await expect(page.locator('#ay-5')).toHaveValue('0');
 const sifirDeger = await page.locator('[data-e-deger]').textContent();
 // Alanı boşaltmak %0 yazmakla aynıdır; eski varsayılan tahmine dönülmez.
 await page.locator('#ay-5').fill('1,5');
 await page.locator('#ay-5').fill('');
 await page.locator('#ay-5').blur();
 await expect(page.locator('#ay-5')).toHaveValue('0');
 await expect(page.locator('[data-e-deger]')).toHaveText(sifirDeger!);
});

test('sayfa: endeks girilince oran ve fark doğrudan endeksten hesaplanır', async ({ page }) => {
 await page.goto('/enflasyon-farki-hesaplama-robotu/', { waitUntil: 'networkidle' });
 const veri = JSON.parse(await page.locator('#enflasyon-veri').textContent() ?? '{}').girdi;
 const onceki = veri.aylar[4].endeks, yeni = Number((onceki * 1.0234).toFixed(2));
 const tr = (n: number) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
 await page.getByRole('button', { name: 'Endeks gir' }).click();
 await expect(page.locator('#ay-0')).toHaveValue(tr(veri.aylar[0].endeks));
 await page.locator('#ay-5').fill(tr(yeni));
 await expect(page.locator('#ay-5-oran')).toContainText('%2,34');
 const fark = ((yeni / veri.bazEndeks * 100) / (100 + veri.topluSozlesmeZam) * 100 - 100);
 await expect(page.locator('[data-e-deger]')).toHaveText('%' + tr(Number(fark.toFixed(2))));
 // Seçilen biçim ve değer hatırlanır; virgülü unutulmuş endeks hesaba girmez.
 await page.reload({ waitUntil: 'networkidle' });
 await expect(page.locator('#ay-5')).toHaveValue(tr(yeni));
 await expect(page.getByRole('button', { name: 'Endeks gir' })).toHaveAttribute('aria-pressed', 'true');
 await page.locator('#ay-5').fill(String(Math.round(yeni * 100)));
 await expect(page.locator('[data-e-hata]')).toContainText('bir önceki aya yakın');
 await page.getByRole('button', { name: 'Tahminleri sıfırla' }).click();
 await expect(page.locator('#ay-5')).toHaveValue(tr(onceki));
 await expect(page.locator('#ay-5-oran')).toContainText('%0,00');
 await page.locator('#ay-5').fill(tr(yeni));
 await page.getByRole('button', { name: 'Oran gir' }).click();
 await expect(page.locator('#ay-5')).toHaveValue('2,34');
});
