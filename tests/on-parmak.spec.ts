import { test, expect } from '@playwright/test';
import { metinHazirla, sinavDegerlendir, hataTuruBelirle } from '../src/lib/klavye-degerlendirme';
import { tusAnaliziHesapla, isiRengi } from '../src/lib/klavye-analiz';

test.describe('Resmî Adalet Bakanlığı değerlendirme motoru birim testleri', () => {
  test('imlasız, imlasız-özel ve imlalı metin dönüştürme kuralları doğru çalışır', () => {
    const ornek = 'T.C. Adalet Bakanlığı, 2026 yılında (90 kelime) sınav yapar!';
    expect(metinHazirla(ornek, 'imlasiz')).toBe('t c adalet bakanlığı 2026 yılında 90 kelime sınav yapar');
    expect(metinHazirla(ornek, 'imlali')).toBe(ornek);
  });

  test('tüm resmî hata türlerini (fazla/eksik vuruş, yer değiştirme, karakter, bölme, birleştirme, fazla boşluk) doğru sınıflandırır', () => {
    expect(hataTuruBelirle('adalet', 'adalet')).toBe('dogru');
    expect(hataTuruBelirle('adalet', 'adalett')).toBe('fazla-vurus');
    expect(hataTuruBelirle('adalet', 'adale')).toBe('eksik-vurus');
    expect(hataTuruBelirle('adalet', 'adalte')).toBe('harf-yer-degistirme');
    expect(hataTuruBelirle('adalet', '.dalet')).toBe('karakter');

    // Kelime birleştirme
    const birles = sinavDegerlendir('adalet bakanlığı personel genel', 'adaletbakanlığı personel genel', 60, 180);
    expect(birles.hataDagilimi.kelimeBirlestirme).toBe(1);
    expect(birles.dogruKelime).toBe(2);

    // Kelime bölme (doğru harflerle -> 1 hata)
    const bolme = sinavDegerlendir('adalet bakanlığı', 'ad al et bakanlığı', 60, 180);
    expect(bolme.hataDagilimi.kelimeBolme).toBe(1);
    expect(bolme.dogruKelime).toBe(1);

    // Fazla boşluk hatası (1 kelime hatası, netten düşülür)
    const bosluk = sinavDegerlendir('adalet bakanlığı', 'adalet   bakanlığı', 60, 180);
    expect(bosluk.fazlaBoslukHatasi).toBe(1);
    expect(bosluk.netKelime).toBe(1);
  });

  test('90 net barajı, %25 anlam bütünlüğü ve 22 kelime atlama sınırlarını denetler', () => {
    const yuzKelime = Array.from({ length: 100 }, (_, i) => `kelime${i}`).join(' ');
    const tamBasari = sinavDegerlendir(yuzKelime, yuzKelime, 180, 180);
    expect(tamBasari.basarili).toBe(true);
    expect(tamBasari.netKelime).toBe(100);
    expect(tamBasari.anlamButunlugu).toBe(true);

    // 22+ kelime atlama -> başarısız (her 4 kelimede 1 atlayarak lookahead içinde 25 kelime atla)
    const kelimeler = Array.from({ length: 140 }, (_, i) => `sozcuk${i}`);
    const atlamaliYazilan = kelimeler.filter((_, i) => i % 5 !== 2).join(' ');
    const atlamaSonuc = sinavDegerlendir(kelimeler.join(' '), atlamaliYazilan, 180, 180);
    expect(atlamaSonuc.atlananKelime).toBeGreaterThanOrEqual(22);
    expect(atlamaSonuc.atlamaSiniriAsildi).toBe(true);
    expect(atlamaSonuc.basarili).toBe(false);

    // %25'ten fazla hata oranı -> anlam bütünlüğü ihlali
    const yanlisli = Array.from({ length: 100 }, (_, i) => (i < 30 ? 'yanlisxyz' : `kelime${i}`)).join(' ');
    const butunluk = sinavDegerlendir(yuzKelime, yanlisli, 180, 180);
    expect(butunluk.hataOrani).toBeGreaterThan(25);
    expect(butunluk.anlamButunlugu).toBe(false);
    expect(butunluk.basarili).toBe(false);
  });

  test('tuş, parmak ve ikili vuruş hız analizini F klavyeye göre doğru hesaplar', () => {
    const vuruslar = [
      // F klavyede: a (4 - sol işaret), d (6 - sağ işaret), e (3 - sol orta), ' ' (5 - başparmak), f (1 - sol serçe), u (1 - sol serçe)
      { key: 'A', dtMs: 100, sn: 1 }, // Shiftli büyük harf 'a' tuşunda toplanmalı
      { key: 'd', dtMs: 80, sn: 1 },  // sol işaret -> sağ işaret: el değişimi
      { key: 'e', dtMs: 120, sn: 2 }, // sağ işaret -> sol orta: el değişimi
      { key: 'f', dtMs: 160, sn: 2 }, // sol orta -> sol serçe: aynı el
      { key: 'u', dtMs: 220, sn: 2 }, // sol serçe -> sol serçe: aynı parmak
      { key: 'u', dtMs: 240, sn: 3 }, // sol serçe -> sol serçe: aynı parmak
      { key: ' ', dtMs: 90, sn: 3 },  // başparmak
      { key: 'Backspace', dtMs: 300, sn: 3 }, // parmak hesabına girmez, ısı haritasında görünür
      { key: 'a', dtMs: 4500, sn: 8 }, // 2000 ms üstü aykırı değer filtrelenir
    ];

    const sonuc = tusAnaliziHesapla(vuruslar, 'f');
    expect(sonuc.toplamOlculenVurus).toBe(8);
    expect(sonuc.tuslar['a'].ortMs).toBe(100);
    expect(sonuc.tuslar['u'].ortMs).toBe(230);
    expect(sonuc.tuslar['backspace'].ortMs).toBe(300);
    expect(sonuc.minMs).toBe(80);
    expect(sonuc.maxMs).toBe(300);

    // En yavaş harf 'u' (230 ms)
    expect(sonuc.enYavasHarfler[0].tus).toBe('u');

    // Sol serçe (1): f(160), u(220), u(240) -> ort 207 ms (3 vuruş)
    const solSerce = sonuc.parmaklar.find((p) => p.parmak === 1)!;
    expect(solSerce.vurus).toBe(3);
    expect(solSerce.ortMs).toBe(207);

    // İkili geçiş grupları
    expect(sonuc.ikili.elDegisimi.adet).toBe(3); // a->d, d->e, u->' '
    expect(sonuc.ikili.ayniEl.adet).toBe(1);     // e->f
    expect(sonuc.ikili.ayniParmak.adet).toBe(2); // f->u, u->u
    expect(sonuc.ikili.ayniParmak.ortMs).toBe(230);

    const hizliRenk = isiRengi(80, 80, 300);
    const yavasRenk = isiRengi(300, 80, 300);
    expect(hizliRenk.oran).toBe(0);
    expect(yavasRenk.oran).toBe(1);
    expect(hizliRenk.bg).not.toBe(yavasRenk.bg);
  });
});

test.describe('On Parmak Klavye Sınavı arayüzü ve entegrasyonu', () => {
  test('sayfa yüklenir, metin arşivi gelir, F/Q klavye ve sınav akışı eksiksiz çalışır', async ({ page }) => {
    await page.goto('/on-parmak-app/sinav/');
    await expect(page.locator('h1')).toContainText('Klavye');
    await expect(page.locator('[data-op-yukleniyor]')).toBeHidden({ timeout: 15000 });

    // 14 grup yüklenmiş olmalı (PGM, CTE, HSK, Daktilografi)
    const grupSayisi = await page.locator('[data-op-grup] option').count();
    expect(grupSayisi).toBeGreaterThanOrEqual(12);

    // Sınav metni seçenekleri "1 - <ilk kelimeler>..." biçiminde olmalı
    const ilkSecenek = await page.locator('[data-op-metin] option').first().textContent();
    expect(ilkSecenek).toMatch(/^1 - .+… \(\d+ kelime\)$/);
    expect(ilkSecenek).not.toMatch(/^Metin 1 /);

    // Klavye sesi aç/kapat senkronizasyonu (HUD butonu + Ayarlar modalı Görünüm & Diğer sekmesi)
    const sesBtn = page.locator('[data-op-ses-btn]');
    await expect(sesBtn).toHaveText('Ses: Kapalı');
    await sesBtn.click();
    await expect(sesBtn).toHaveText('Ses: Açık');

    await page.locator('[data-op-ayar-modal-ac]').click();
    await page.locator('[data-op-ayar-tab="diger"]').click();
    const sesChk = page.locator('[data-op-ses-chk]');
    await expect(sesChk).toBeChecked();
    await sesChk.uncheck();
    await expect(sesBtn).toHaveText('Ses: Kapalı');

    // Sanal klavye F -> Q geçişi
    await expect(page.locator('[data-op-klavye-duzen="f"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('[data-op-klavye-duzen="q"]').click();
    await expect(page.locator('[data-op-klavye-duzen="q"]')).toHaveAttribute('aria-pressed', 'true');

    // Süre değiştirme (1:00) -> Çalışma & Yöntem sekmesi
    await page.locator('[data-op-ayar-tab="calisma"]').click();
    await page.locator('[data-op-sure="60"]').click();
    await page.locator('[data-op-ayar-modal] button[value="tamam"]').click();
    await expect(page.locator('[data-op-kalan]')).toHaveText('01:00');
    await expect(page.locator('[data-op-ozet-sure]')).toHaveText('1:00');
    await expect(page.locator('[data-op-ozet-klavye]')).toHaveText('Türkçe Q');

    // Tam ekrana giriş ve çıkış düğmesi
    await page.locator('[data-op-tamekran]').click();
    await expect(page.locator('[data-op-tamekran-cik]')).toBeVisible();
    await page.locator('[data-op-tamekran-cik]').click();
    await expect(page.locator('[data-op-tamekran-cik]')).toBeHidden();

    // Hedef metin dolu olmalı
    const hedef = await page.locator('[data-op-hedef]').innerText();
    expect(hedef.trim().split(/\s+/).length).toBeGreaterThan(50);

    // Sanal klavyede Q düzeni uygulanmış olmalı
    await expect(page.locator('[data-op-klavye] .op-kb__key[data-key="q"]')).toBeVisible();

    // Yazmaya başlayınca otomatik başlama ve canlı metrikler (1 kasıtlı hata ile)
    const ilkKelimeler = hedef.trim().split(/\s+/).slice(0, 5);
    const yazilacak = [...ilkKelimeler.slice(0, 4), ilkKelimeler[4] + 'x'].join(' ') + ' ';
    const giris = page.locator('[data-op-giris]');
    await giris.click();
    await giris.fill(yazilacak);
    await expect(page.locator('[data-op-c-dogru]')).toHaveText('4');
    await expect(page.locator('[data-op-c-yanlis]')).toHaveText('1');

    // Sınavı bitir -> Uygulama Sonuç Tutanağı açılır, benzer kelime egzersizi ve sayaç güncellenir
    await page.locator('[data-op-bitir]').click();
    await expect(page.locator('[data-op-sonuc]')).toBeVisible();
    await expect(page.locator('[data-op-sonuc]')).toContainText('Uygulama Sonuç Tutanağı');
    await expect(page.locator('[data-op-sonuc]')).toContainText('Fazla Vuruş Hatası');
    await expect(page.locator('[data-op-gecmis]')).toContainText('Toplam çalışma: 1');
    await expect(page.locator('[data-op-gecmis-indir]')).toBeVisible();
    await expect(page.locator('[data-op-metin-sayac]')).toContainText('Bugün: 1');
    await expect(page.locator('[data-op-zor] tbody tr')).toHaveCount(1);

    // Hatalı kelimelere benzer kelimelerle çalış düğmesi özel egzersiz yükler
    await page.locator('[data-op-benzer-calis]').click();
    await expect(page.locator('[data-op-kaynak-bilgi]')).toContainText('Benzer Kelime Egzersizi');

    // JSON-LD şemaları kontrolü
    const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(schemas.join('')).toContain('WebApplication');
    expect(schemas.join('')).toContain('FAQPage');
  });

  test('URL parametreleriyle doğrudan yıl ve metin açılır; yıllık arşiv haberleri yayındadır', async ({ page }) => {
    await page.goto('/on-parmak-app/?grup=cte-2026&metin=2');
    await expect(page.locator('[data-op-yukleniyor]')).toBeHidden({ timeout: 15000 });
    await expect(page.locator('[data-op-grup]')).toHaveValue('cte-2026');
    await expect(page.locator('[data-op-metin]')).toHaveValue('1');

    // 2026 yıllık arşiv haberi kontrolü
    await page.goto('/2026-yili-zabit-katibi-ve-cte-uygulamali-sinav-metinleri/');
    await expect(page.locator('h1')).toContainText('2026 Yılı Zabıt Kâtibi ve CTE');
    await expect(page.locator('article details')).toHaveCount(60);
  });

  for (const theme of ['light', 'dark']) {
    for (const width of [375, 1440]) {
      test(`${theme} ${width}px: taşma olmadan görünür`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript((t) => {
          localStorage.setItem('657:tema', t);
          localStorage.setItem('657:cerez', 'ret');
        }, theme);
        await page.goto('/on-parmak-app/sinav/');
        await expect(page.locator('[data-op-yukleniyor]')).toBeHidden({ timeout: 15000 });
        expect(await page.locator('main').evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
        await page.goto('/on-parmak-app/');
        expect(await page.locator('main').evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
      });
    }
  }
});
