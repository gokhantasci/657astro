import { test, expect } from '@playwright/test';
import {
  bildirimGerekenler,
  bosDepo,
  bugunBekleyenOzeti,
  bugunIso,
  dosyaGenelNotKaydet,
  dosyaNotEkle,
  dosyaNotGuncelle,
  dosyaSafahatiListesi,
  hatirlatmaEkle,
  hatirlatmaGuncelle,
  hatirlatmaTamamla,
  sebepFiltrele,
  sikSebepler,
  tarihGunEkle,
  tarihNoktali,
} from '../src/lib/hatirlatma';

test('hatirlatma alan mantigi: top 10 sik sebep, Turkce filtreleme, +22 gun onerisi, safahat ve bildirim tekillestirme', () => {
  const bugun = '2026-12-01';
  let depo = bosDepo();

  // 12 farkli kullanici sebebi ekle -> en sik 10 tanesi chip olmali, "Kesinlesme kontrol et" +22 gun ogrenmeli
  const tarih22 = tarihGunEkle(bugun, 22);
  for (let i = 0; i < 3; i++) {
    depo = hatirlatmaEkle(depo, { dosyaNo: '2026/1', sebep: 'Kesinleşme kontrol et', tarih: tarih22 }, bugun).depo;
  }
  for (let i = 1; i <= 11; i++) {
    depo = hatirlatmaEkle(
      depo,
      { dosyaNo: `2026/${i + 1}`, sebep: `Özel İşlem ${i}`, tarih: tarihGunEkle(bugun, i) },
      bugun,
    ).depo;
  }

  const chipler = sikSebepler(depo, 10);
  expect(chipler).toHaveLength(10);
  expect(chipler[0].sebep).toBe('Kesinleşme kontrol et');
  expect(chipler[0].sonGunOnerisi).toBe(22);

  // Turkce normalizasyonlu canli filtreleme
  const filtreli = sebepFiltrele(depo, 'kesinlesme', 10);
  expect(filtreli.length).toBeGreaterThan(0);
  expect(filtreli[0].sebep).toBe('Kesinleşme kontrol et');
  expect(filtreli[0].sonGunOnerisi).toBe(22);

  // Dosya notu ve safahati
  depo = dosyaGenelNotKaydet(depo, '2026/1', 'Sanık müdafiine tebligat bekliyor.');
  depo = dosyaNotEkle(depo, '2026/1', 'Kalemden UYAP kontrolü yapıldı.');
  const safahat1 = dosyaSafahatiListesi(depo, bugun).find(d => d.dosyaNo === '2026/1')!;
  expect(safahat1.notlar).toHaveLength(1);
  expect(safahat1.genelNot).toContain('Sanık müdafiine');
  depo = dosyaNotGuncelle(depo, '2026/1', safahat1.notlar[0].id, 'UYAP kontrolü tamamlandı.');
  expect(dosyaSafahatiListesi(depo, bugun).find(d => d.dosyaNo === '2026/1')!.notlar[0].metin).toBe(
    'UYAP kontrolü tamamlandı.',
  );

  // Bugun ve gecikmis isler + tekil bildirim kontrolu
  const bugunEk = hatirlatmaEkle(depo, { dosyaNo: '2026/99', sebep: 'Bugünkü kontrol', tarih: bugun }, bugun);
  depo = bugunEk.depo;
  const bugunOzet = bugunBekleyenOzeti(depo, bugun);
  expect(bugunOzet.toplamAcil).toBe(1);
  expect(bugunOzet.bugunSayisi).toBe(1);

  const gonderilecek = bildirimGerekenler(depo, {}, bugun, '10:00');
  expect(gonderilecek.map(h => h.id)).toContain(bugunEk.kayit.id);
  const tekrar = bildirimGerekenler(depo, { [bugunEk.kayit.id]: bugun }, bugun, '10:05');
  expect(tekrar.map(h => h.id)).not.toContain(bugunEk.kayit.id);

  // Tamamlama ve guncelleme
  depo = hatirlatmaGuncelle(depo, bugunEk.kayit.id, { not: 'Güncel not' }, bugun).depo;
  expect(depo.hatirlatmalar.find(h => h.id === bugunEk.kayit.id)!.not).toBe('Güncel not');
  depo = hatirlatmaTamamla(depo, bugunEk.kayit.id, true);
  expect(bugunBekleyenOzeti(depo, bugun).toplamAcil).toBe(0);
});

test('kesinlesme sayfasi: baglantiyi kopyala altinda hatirlatma ekle, otomatik listeleme, tamamla, duzenle ve sil', async ({ page }) => {
  await page.addInitScript(() => {
    try { localStorage.setItem('657:cerez', 'ret'); } catch { /* yok */ }
  });
  await page.goto('/kesinlesme/?teblig=2026-10-05&sure=2&tur=hafta');

  const kopyalaKutu = page.locator('.sonuc__paylas');
  const hatirlatKutu = page.locator('.sonuc__hatirlat');
  await expect(kopyalaKutu.locator('button')).toHaveText('Bağlantıyı kopyala');
  await expect(hatirlatKutu.locator('[data-k-hatirlat-ekle]')).toHaveText('Tarayıcıya bu tarihe hatırlatma olarak ekle');

  // Baglantiyi kopyala ustte, hatirlatma hemen altinda olmali
  const kBox = await kopyalaKutu.boundingBox();
  const hBox = await hatirlatKutu.boundingBox();
  expect(kBox && hBox && hBox.y >= kBox.y + kBox.height - 2).toBeTruthy();

  await hatirlatKutu.locator('[data-k-hatirlat-ekle]').click();
  const pencere = page.locator('[data-htr-pencere]');
  await expect(pencere).toBeVisible();
  await expect(page.locator('[data-htr-tarih]')).toHaveValue('2026-10-20');

  await page.locator('[data-htr-dosya]').fill('2026/1');
  await page.locator('[data-htr-sebep]').fill('Kesinleşme kontrol et');
  await page.locator('[data-htr-not]').fill('Tebliğ mazbatası kontrol edilecek');
  await page.locator('[data-htr-kaydet]').click();

  await expect(page.locator('[data-htr-liste] .htr-kart')).toHaveCount(1);
  await expect(page.locator('[data-htr-liste]')).toContainText('2026/1');
  await expect(page.locator('[data-htr-liste]')).toContainText('Kesinleşme kontrol et');
  await expect(page.locator('[data-k-hatirlat-liste]')).toBeVisible();
  await expect(page.locator('[data-k-hatirlat-sayi]')).toHaveText('1');

  // Yenileyince yuzer pencere otomatik olarak listelemeli
  await page.reload();
  await expect(pencere).toBeVisible();
  await expect(page.locator('[data-htr-liste] .htr-kart')).toHaveCount(1);

  // Duzenle & guncelle
  await page.locator('[data-htr-duzenle]').first().click();
  await page.locator('[data-htr-not]').fill('Güncellenmiş kalem notu');
  await page.locator('[data-htr-kaydet]').click();
  await expect(page.locator('[data-htr-liste]')).toContainText('Güncellenmiş kalem notu');

  // Yapildi isaretle
  const onay = page.locator('[data-htr-tamamla]').first();
  await onay.check();
  await expect(page.locator('[data-htr-liste] .htr-kart').first()).toHaveClass(/htr-kart--tamam/);

  // 2 adimli guvenli silme
  const silBtn = page.locator('[data-htr-sil]').first();
  await silBtn.click();
  await expect(silBtn).toHaveText('Silmeyi onayla');
  await silBtn.click();
  await expect(page.locator('[data-htr-liste] .htr-kart')).toHaveCount(0);
});

test('yuzer pencere surukleme ve klavye ok tuslariyla viewport sinirlari icinde tasinabilir', async ({ page }) => {
  await page.addInitScript(() => {
    try { localStorage.setItem('657:cerez', 'ret'); } catch { /* yok */ }
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/kesinlesme/');
  await page.locator('[data-k-hatirlat-elle]').click();

  const pencere = page.locator('[data-htr-pencere]');
  const tutamac = page.locator('[data-htr-tutamac]');
  await expect(pencere).toBeVisible();

  const onceki = (await pencere.boundingBox())!;
  const tBox = (await tutamac.boundingBox())!;
  await page.mouse.move(tBox.x + tBox.width / 2, tBox.y + tBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(tBox.x - 160, tBox.y - 120, { steps: 6 });
  await page.mouse.up();

  const sonraki = (await pencere.boundingBox())!;
  expect(sonraki.x).toBeLessThan(onceki.x - 50);
  expect(sonraki.x).toBeGreaterThanOrEqual(8);
  expect(sonraki.y).toBeGreaterThanOrEqual(8);

  // Klavye ok tusu ile hareket
  await tutamac.focus();
  await page.keyboard.press('ArrowLeft');
  const klavyeSonra = (await pencere.boundingBox())!;
  expect(klavyeSonra.x).toBeLessThanOrEqual(sonraki.x);
});

test('elle hatirlatma, +22 gun ogrenen sebep chip/filtrelemesi ve dosya safahati notlari', async ({ page }) => {
  await page.addInitScript(() => {
    try { localStorage.setItem('657:cerez', 'ret'); } catch { /* yok */ }
  });
  const bugun = bugunIso();
  const hedef22 = tarihGunEkle(bugun, 22);

  await page.goto('/kesinlesme/');
  await page.locator('[data-k-hatirlat-elle]').click();

  // Ilk kayit: 22 gun sonraya "Kesinlesme kontrol et"
  await page.locator('[data-htr-dosya]').fill('2026/1');
  await page.locator('[data-htr-sebep]').fill('Kesinleşme kontrol et');
  await page.locator('[data-htr-gun-farki]').fill('22');
  await expect(page.locator('[data-htr-tarih]')).toHaveValue(hedef22);
  await page.locator('[data-htr-kaydet]').click();

  // Yeni elle kayitta chipler +22g gostermeli ve yazarken canli filtrelemeli
  await page.locator('[data-htr-yeni-btn]').click();
  const chip = page.locator('[data-htr-sebep-chip="Kesinleşme kontrol et"]');
  await expect(chip).toContainText('+22g');

  await page.locator('[data-htr-sebep]').fill('kesin');
  await expect(page.locator('[data-htr-oneriler]')).toBeVisible();
  await expect(page.locator('[data-htr-oneriler]')).toContainText('+22 gün');

  // Chipli sebebe tiklayinca tarih otomatik +22 gun olarak ayarlanmali
  await page.locator('[data-htr-sebep]').fill('');
  await chip.click();
  await expect(page.locator('[data-htr-tarih]')).toHaveValue(hedef22);
  await expect(page.locator('[data-htr-gun-farki]')).toHaveValue('22');
  await expect(page.locator('[data-htr-gun-oneri]')).toContainText(`+22 gün (${tarihNoktali(hedef22)})`);

  // Dosya safahati sekmesinde dosya bazli notlar ve zaman cizelgesi
  await page.locator('[data-htr-dosya]').fill('2026/1');
  await page.locator('[data-htr-kaydet]').click();
  await page.locator('[data-htr-dosya-git="2026/1"]').first().click();

  await expect(page.locator('[data-htr-panel="safahat"]')).toBeVisible();
  await page.locator('[data-htr-dosya-not-giris]').fill('Duruşma zaptı incelendi');
  await page.locator('[data-htr-dosya-not-ekle]').click();
  await expect(page.locator('[data-htr-safahat-detay]')).toContainText('Duruşma zaptı incelendi');
  await expect(page.locator('[data-htr-safahat-detay] .htr-zaman-oge')).toHaveCount(2);
});

test('gunu gelen hatirlatmada tarayici push bildirimi, sayfa ici tost ve site geneli FAB rozeti calisir', async ({ page }) => {
  const bugun = bugunIso();
  await page.addInitScript(() => {
    try { localStorage.setItem('657:cerez', 'ret'); } catch { /* yok */ }
    const gonderilen: { title: string; body?: string }[] = [];
    (window as unknown as { __gonderilenBildirimler: typeof gonderilen }).__gonderilenBildirimler = gonderilen;
    class MockNotification {
      static permission: NotificationPermission = 'granted';
      static async requestPermission(): Promise<NotificationPermission> {
        return 'granted';
      }
      title: string;
      body?: string;
      onclick: null | (() => void) = null;
      constructor(title: string, opts?: NotificationOptions) {
        this.title = title;
        this.body = opts?.body;
        gonderilen.push({ title, body: opts?.body });
      }
    }
    Object.defineProperty(window, 'Notification', {
      configurable: true,
      writable: true,
      value: MockNotification,
    });
  });

  await page.goto('/kesinlesme/');
  await page.locator('[data-k-hatirlat-elle]').click();
  await page.locator('[data-htr-dosya]').fill('2026/42');
  await page.locator('[data-htr-sebep]').fill('İnfaza ver');
  await page.locator('[data-htr-tarih]').fill(bugun);
  await page.locator('[data-htr-kaydet]').click();

  // Bildirim ve sayfa ici kalici tost tetiklenmis olmali
  const bildirimler = await page.evaluate(
    () => (window as unknown as { __gonderilenBildirimler: { title: string; body?: string }[] }).__gonderilenBildirimler,
  );
  expect(bildirimler.some(b => b.title.includes('2026/42') && (b.body ?? '').includes('İnfaza ver'))).toBeTruthy();
  await expect(page.locator('[data-htr-tost]')).toBeVisible();

  // Site genelinde (anasayfada) FAB uyari rozeti bugunku tamamlanmamis isi gostermeli
  await page.goto('/');
  const fab = page.locator('[data-htr-fab]');
  await expect(fab).toBeVisible();
  await expect(fab).toHaveClass(/htr-fab--uyari/);
  await expect(page.locator('[data-htr-fab-sayi]')).toHaveText('1');

  // FAB'a tiklayinca yuzer pencere acilmali ve yapildi isaretleyince rozet temizlenmeli
  await fab.click();
  await expect(page.locator('[data-htr-pencere]')).toBeVisible();
  await page.locator('[data-htr-tamamla]').first().check();
  await expect(fab).not.toHaveClass(/htr-fab--uyari/);
  await expect(page.locator('[data-htr-fab-sayi]')).toHaveText('0');
});

test('yuzer hatirlatma penceresi 375px mobilde acik/koyu temada yatay tasma yapmaz', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const tema of ['light', 'dark']) {
    await page.addInitScript(t => {
      try {
        localStorage.setItem('657:tema', t);
        localStorage.setItem('657:cerez', 'ret');
      } catch { /* yok */ }
    }, tema);
    await page.goto('/kesinlesme/');
    await page.locator('[data-k-hatirlat-elle]').click();
    await expect(page.locator('[data-htr-pencere]')).toBeVisible();
    const tasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(tasma, `375px ${tema} yatay taşma`).toBeLessThanOrEqual(1);
  }
});
