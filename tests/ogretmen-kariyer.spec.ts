import { test, expect } from '@playwright/test';
import { DONEMLER, acikBasvuruDonemi, adimDurumu, uygunluk, type UygunlukGirdisi } from '../src/lib/ogretmen-kariyer';

// Dot fnd_69cdd0ad (K-983): 7528 s. Kanun m.20 ve Geçici m.3, MEB 2026 ve 2026/3 kılavuzları.
const temel: UygunlukGirdisi = { unvan: 'ogretmen', ogretmenlikYili: 10, uzmanlikYili: 0, kanunTarihindeGorevde: true, kademeCezasi: false };

test('10 yıl sınırı: öğretmen uzman öğretmenlik eğitimine 10. yılda başvurur, 9 yılda başvuramaz', () => {
  expect(uygunluk(temel)).toMatchObject({ hedef: 'uzman', uygun: true, yol: 'm20-2' });
  const eksik = uygunluk({ ...temel, ogretmenlikYili: 9 });
  expect(eksik).toMatchObject({ hedef: 'uzman', uygun: false });
  expect(eksik.gerekce.join(' ')).toContain('1 yıl eksik');
});

test('Uzman öğretmen 10 yıl uzmanlıkla m.20/3 yolundan başöğretmenliğe başvurur', () => {
  const r = uygunluk({ ...temel, unvan: 'uzman', ogretmenlikYili: 19, uzmanlikYili: 10, kanunTarihindeGorevde: false });
  expect(r).toMatchObject({ hedef: 'basogretmen', uygun: true, yol: 'm20-3' });
  expect(uygunluk({ ...temel, unvan: 'uzman', ogretmenlikYili: 19, uzmanlikYili: 9 })).toMatchObject({ uygun: false });
});

test('Geçici m.3: 18.10.2024 tarihinde görevde ve 20 yılı dolduran öğretmen doğrudan başöğretmenlik eğitimine başvurur', () => {
  // Uzman olmayan öğretmen de bu yoldan başöğretmenliğe gider (kılavuz 3.4/b, "öğretmen ve uzman öğretmenler").
  expect(uygunluk({ ...temel, ogretmenlikYili: 20 })).toMatchObject({ hedef: 'basogretmen', uygun: true, yol: 'gecici-3' });
  expect(uygunluk({ ...temel, unvan: 'uzman', ogretmenlikYili: 22, uzmanlikYili: 2 })).toMatchObject({ hedef: 'basogretmen', yol: 'gecici-3' });
  // Kanun tarihinde görevde olmayan: geçiş hükmü uygulanmaz, 20 yıl olsa da hedef uzman öğretmenliktir.
  expect(uygunluk({ ...temel, ogretmenlikYili: 20, kanunTarihindeGorevde: false })).toMatchObject({ hedef: 'uzman', yol: 'm20-2' });
  expect(uygunluk({ ...temel, ogretmenlikYili: 19 })).toMatchObject({ hedef: 'uzman', yol: 'm20-2' });
});

test('Kademe ilerlemesinin durdurulması cezası her yolu kapatır', () => {
  for (const g of [temel, { ...temel, ogretmenlikYili: 25 }, { ...temel, unvan: 'uzman' as const, uzmanlikYili: 12, ogretmenlikYili: 22 }]) {
    const r = uygunluk({ ...g, kademeCezasi: true });
    expect(r.uygun).toBe(false);
    expect(r.gerekce.join(' ')).toContain('m.20/4');
  }
});

test('2027 takvimi: süre tarihi 30.04.2027, başvuru 30 Aralık - 8 Ocak, kılavuzun EK-1 ve EK-2 tarihleri', () => {
  const [guncel] = DONEMLER;
  expect(guncel).toMatchObject({ id: '2027-1', sureTarihi: '2027-04-30', yayim: '2026-12-23' });
  const adim = (ad: string) => guncel.takvim.find((a) => a.ad === ad)!;
  expect(adim('Eğitim programına başvuru (MEBBİS)')).toMatchObject({ bas: '2026-12-30', bit: '2027-01-08' });
  expect(adim('Ek başvuru (MEBBİS)')).toMatchObject({ bas: '2027-02-15', bit: '2027-02-19' });
  expect(adim('Eğitimler (ÖBA)')).toMatchObject({ bas: '2027-01-04', bit: '2027-04-16' });
  expect(guncel.bakanlikDisiTakvim!.at(-1)).toMatchObject({ bit: '2027-05-28' });
  expect(acikBasvuruDonemi('2026-12-24')?.id).toBe('2027-1');
  expect(acikBasvuruDonemi('2027-02-20')).toBeNull();
});

test('2026/3 takvimi: eğitim son günü, sertifika süreci', () => {
  const guncel = DONEMLER.find((d) => d.id === '2026-3')!;
  expect(guncel.sureTarihi).toBe('2026-12-31');
  const adim = (ad: string) => guncel.takvim.find((a) => a.ad === ad)!;
  expect(adim('Eğitim programına başvuru (MEBBİS)')).toMatchObject({ bas: '2026-09-01', bit: '2026-09-09' });
  expect(adim('Ek başvuru (MEBBİS)')).toMatchObject({ bas: '2026-11-02', bit: '2026-11-06' });
  expect(adimDurumu(adim('Eğitimler (ÖBA)'), '2026-12-18')).toBe('suruyor');
  expect(adimDurumu(adim('Eğitimler (ÖBA)'), '2026-12-19')).toBe('bitti');
  expect(adimDurumu(adim('Sertifikaların düzenlenmesi'), '2026-12-19')).toBe('suruyor');
  const [liste, sertifika] = guncel.bakanlikDisiTakvim!.slice(-2);
  expect(liste).toMatchObject({ ad: 'Sertifika alacakların listesinin MEB’e gönderilmesi', bit: '2027-01-29' });
  expect(sertifika).toMatchObject({ ad: 'Sertifikaların düzenlenmesi', bit: '2027-02-12' });
  expect(adimDurumu(adim('Sertifikaların düzenlenmesi'), '2027-01-30')).toBe('bitti');
  expect(adimDurumu(liste, '2027-01-30')).toBe('bitti');
  expect(adimDurumu(sertifika, '2027-02-12')).toBe('suruyor');
  expect(adimDurumu(sertifika, '2027-02-13')).toBe('bitti');
  expect(acikBasvuruDonemi('2026-09-05')?.id).toBe('2026-3');
});

test('Rehber sayfası: sınav simülasyonu yok, şartlar, takvim, hesap ve arşiv var', async ({ page }) => {
  await page.goto('/gys-app/sinav/ogretmenlik-kariyer-basamaklari/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Uzman öğretmenlik ve başöğretmenlik');
  await expect(page.locator('main')).toContainText('yazılı sınav yoktur');
  const bugun = new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
  if (!acikBasvuruDonemi(bugun)) await expect(page.locator('main')).toContainText('Şu anda açık başvuru dönemi yok');
  await expect(page.locator('.gys-basla, .gys-kagit, details.gys-kapali').getByRole('link', { name: /test çöz|sınava başla|deneme/i })).toHaveCount(0);
  const ek1 = page.locator('[data-okb-kurum="ek1"]');
  const ek2 = page.locator('[data-okb-kurum="ek2"]');
  await expect(ek1.locator('[data-okb-adim]')).toHaveCount(9);
  await expect(ek2.locator('[data-okb-adim]')).toHaveCount(4);
  await expect(ek1.getByRole('listitem').filter({ hasText: 'Sertifikaların düzenlenmesi' })).toHaveAttribute('data-bit', '2027-05-07');
  await expect(ek2.getByRole('listitem').filter({ hasText: 'Sertifika alacakların listesi' })).toHaveAttribute('data-bit', '2027-05-14');
  await expect(ek2.getByRole('listitem').filter({ hasText: 'Sertifikaların düzenlenmesi' })).toHaveAttribute('data-bit', '2027-05-28');
  if (!acikBasvuruDonemi(bugun)) {
  const ozet = page.getByRole('list', { name: 'Kurum türüne göre sertifika düzenleme son günleri' });
  await expect(ozet.getByRole('listitem').nth(0)).toContainText(/MEB.*0?7[. ](?:05|Mayıs)[. ]2027/);
  await expect(ozet.getByRole('listitem').nth(1)).toContainText(/Bakanlık dışı.*28[. ](?:05|Mayıs)[. ]2027/);
  }
  await expect(page.locator('[data-okb-sonuc]')).toContainText('Uzman Öğretmenlik Eğitim Programı başvurusuna uygunsunuz');
  await page.locator('input[name="ogretmenlikYili"]').fill('21');
  await expect(page.locator('[data-okb-sonuc]')).toContainText('Başöğretmenlik Eğitim Programı başvurusuna uygunsunuz');
  await page.locator('input[name="kademeCezasi"]').check();
  await expect(page.locator('[data-okb-sonuc]')).toContainText('şartlar henüz sağlanmıyor');
  await expect(page.locator('details.gys-kapali summary', { hasText: 'Önceki dönemler' })).toHaveCount(1);
  await page.setViewportSize({ width: 375, height: 800 });
  const tasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(tasma).toBeLessThanOrEqual(1);
});
