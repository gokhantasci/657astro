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

  const benzersizKelimeler = Array.from({ length: 1_000 }, (_, i) =>
    'kel' + String.fromCharCode(97 + Math.floor(i / 676), 97 + Math.floor(i / 26) % 26, 97 + i % 26)
  );
  const puanla = (yazilan: string[], hedef = benzersizKelimeler.slice(0, 145)) =>
    sinavDegerlendir(hedef.join(' '), yazilan.join(' '), 180);

  for (const atlama of [10, 11, 21, 22]) {
    test('ardışık atlamalar sonrasındaki doğru kelimeler sayılır (' + atlama + ')', () => {
      const yazilan = benzersizKelimeler.slice(0, 20).concat(benzersizKelimeler.slice(20 + atlama, 90 + atlama));
      expect(puanla(yazilan)).toMatchObject({
        dogruKelime: 90, hataliKelime: 0, atlananKelime: atlama, basarili: atlama < 22,
      });
    });
  }
  test('ayrı ayrı toplam 22 atlama sınırı tetikler', () => {
    const yazilan = benzersizKelimeler.slice(0, 112).filter((_, i) => i % 5 !== 2);
    expect(puanla(yazilan)).toMatchObject({ dogruKelime: 90, hataliKelime: 0, atlananKelime: 22, basarili: false });
  });
  test('fazladan yazılan kelime ve tekil hata sonraki eşleşmeleri kaydırmaz', () => {
    const tekHata = benzersizKelimeler.slice(0, 91);
    tekHata[20] += 'x';
    expect(puanla(tekHata)).toMatchObject({ dogruKelime: 90, hataliKelime: 1, atlananKelime: 0, basarili: true });
    const tekrar = benzersizKelimeler.slice(0, 90);
    tekrar.splice(20, 0, tekrar[19]);
    expect(puanla(tekrar)).toMatchObject({ dogruKelime: 90, hataliKelime: 1, atlananKelime: 0, basarili: true });
    expect(puanla(['ve', 've', 'adalet'], ['ve', 've', 'adalet'])).toMatchObject({ dogruKelime: 3, hataliKelime: 0 });
  });
  test('çok uzun metinlerde tekrar ve atlamadan sonra hizalama korunur', () => {
    const yazilan = benzersizKelimeler.slice(0, 750).flatMap((kelime, i) =>
      i === 10 ? [kelime, kelime, 'fazladan'] : i >= 100 && i < 122 ? [] : [kelime]
    );
    expect(puanla(yazilan, benzersizKelimeler)).toMatchObject({
      dogruKelime: 728, hataliKelime: 2, atlananKelime: 22, basarili: false,
    });
  });
  test('89/90 net ve %25 hata eşiklerinde karar doğru verilir', () => {
    const ilk90 = benzersizKelimeler.slice(0, 90);
    expect(puanla(ilk90.slice(0, 89)).basarili).toBe(false);
    expect(puanla(ilk90).basarili).toBe(true);
    const sinirdaki = benzersizKelimeler.slice(0, 120).map((kelime, i) => i % 4 === 1 ? kelime + 'x' : kelime);
    expect(puanla(sinirdaki)).toMatchObject({ hataOrani: 25, basarili: true });
    expect(puanla([...sinirdaki, 'ters'])).toMatchObject({ hataliKelime: 31, anlamButunlugu: false, basarili: false });
  });
  test('yalnız süre dolunca açık kalan son kelime hata dışında bırakılır', () => {
    const hedef = benzersizKelimeler.slice(0, 145).join(' ');
    const sinirdaki = benzersizKelimeler.slice(0, 120).map((kelime, i) => i % 4 === 1 ? kelime + 'x' : kelime);
    const girdi = [...sinirdaki, benzersizKelimeler[120].slice(0, -1)].join(' ');
    const sureDoldu = sinavDegerlendir(hedef, girdi, 180, 180, true);
    expect(sureDoldu).toMatchObject({ dogruKelime: 90, hataliKelime: 30, basarili: true });
    expect(sureDoldu.detay.at(-1)).toMatchObject({ durum: 'eksik-son-kelime', hataSayisi: 0 });
    expect(sinavDegerlendir(hedef, girdi, 180, 180, false)).toMatchObject({ hataliKelime: 31, basarili: false });
    expect(sinavDegerlendir(hedef, girdi + ' ', 180)).toMatchObject({ hataliKelime: 31, basarili: false });
    expect(puanla([...sinirdaki, 'ters']).detay.at(-1)?.hataSayisi).toBe(1);
  });
  test('yanlış bölünen kelimenin parçaları ayrı hata sayılır', () => {
    const sonuc = puanla(['ada', 'al', 'et', 'bakanlığı'], ['adalet', 'bakanlığı']);
    expect(sonuc).toMatchObject({ dogruKelime: 1, hataliKelime: 3 });
    expect(sonuc.hataDagilimi.kelimeBolme).toBe(3);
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
    await expect(page.locator('[data-op-klavye] canvas')).toBeVisible();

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
    await expect(page.locator('article details').filter({ hasText: /Metin \d+/ })).toHaveCount(60);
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

test('Yardım "Bekleyince" seçilince ipucu önce gizlenir, duraksayınca gelir', async ({ page }) => {
  await page.goto('/on-parmak-app/sinav/?id=hsk-2027-7&sure=60&mod=imlasiz&klavye=q');
  await page.locator('[data-op-giris]').focus();
  const kal = page.locator('[data-op-modal-calisma-btn]');
  if (await kal.isVisible()) await kal.click();
  const ipucu = page.locator('[data-op-parmak-ipucu]');
  await page.locator('[data-op-alt-yardim]').selectOption('bekleyince');
  await expect(ipucu).toHaveText('Duraksarsanız tuş ve parmak gösterilir.');
  await expect(ipucu).toContainText('Parmak:', { timeout: 5000 });
  await page.locator('[data-op-alt-yardim]').selectOption('kapali');
  await expect(ipucu).toHaveText('Yardım kapalı.');
});

test('Klavye paneli taşınır, küçülür ve yeri yenilemede korunur', async ({ page }) => {
  await page.goto('/on-parmak-app/sinav/?id=hsk-2027-7&sure=60&mod=imlasiz&klavye=q');
  await page.locator('[data-op-giris]').focus();
  const kal = page.locator('[data-op-modal-calisma-btn]');
  if (await kal.isVisible()) await kal.click();
  const klavye = page.locator('[data-op-klavye]');
  await klavye.getByRole('button', { name: 'Klavyeyi küçült' }).click();
  const tutamac = (await klavye.getByRole('button', { name: /sürükleyip taşıyın/ }).boundingBox())!;
  await page.mouse.move(tutamac.x + 10, tutamac.y + 10);
  await page.mouse.down();
  await page.mouse.move(60, 120, { steps: 4 });
  await page.mouse.up();
  await expect(klavye).toHaveCSS('position', 'fixed');
  const once = await klavye.boundingBox();
  await page.reload();
  await expect(klavye).toHaveCSS('position', 'fixed');
  expect(await klavye.boundingBox()).toEqual(once);
  await klavye.getByRole('button', { name: /yerine ve eski/ }).click();
  await expect(klavye).toHaveCSS('position', 'static');
});

test('Klavye görünümü yalnız klavye seçilince kısalır ve hatırlanır', async ({ page }) => {
  await page.goto('/on-parmak-app/sinav/?id=hsk-2027-7&sure=60&mod=imlasiz&klavye=q');
  await page.locator('[data-op-giris]').focus();
  const kal = page.locator('[data-op-modal-calisma-btn]');
  if (await kal.isVisible()) await kal.click();
  const tuval = page.locator('[data-op-klavye] canvas');
  const elli = (await tuval.boundingBox())!.height;
  const secim = page.getByRole('combobox', { name: 'Klavye görünümü' });
  await secim.selectOption({ label: 'Yalnız klavye' });
  await expect.poll(async () => (await tuval.boundingBox())!.height).toBeLessThan(elli * 0.75);
  await page.reload();
  await expect(secim).toHaveValue('0');
  await secim.selectOption({ label: 'Klavye + eller' });
  await expect.poll(async () => (await tuval.boundingBox())!.height).toBeGreaterThan(elli * 0.95);
});

test('geçmişteki özet kartı karekodla telefona taşınır', async ({ page }) => {
  await page.goto('/on-parmak-app/gecmis/');
  await page.evaluate(() => localStorage.setItem('657:onparmak:gecmis', JSON.stringify([
    { tarih: new Date().toISOString(), grup: 'g', metin: 'm', sure: 180, net: 90, dogru: 95, hatali: 2, atlanan: 0, dks: 31, dogruluk: 98, basarili: true, klavye: 'f' },
  ])));
  await page.reload();
  await page.locator('[data-recap-telefon]').click();
  await expect(page.locator('[data-recap-karekod] canvas')).toBeVisible();
  const paket = await page.evaluate(async () => {
    const yol = '/src/lib/onparmak-kart.ts';
    const { kartPaketle } = await import(/* @vite-ignore */ yol);
    return kartPaketle({ net: false, filtre: 'F Klavye', kb: { k: 'f', ad: 'Klavye tercihim' }, toplam: 97, uc: [97, 97, 97], ortHiz: 31, adet: 1, aktif: 1, ilk: Date.now(), son: Date.now(), seri: [31] }, 'gonderi');
  });
  await page.goto('/on-parmak-app/paylas/#k=' + paket);
  await expect(page.locator('[data-paylas] canvas')).toHaveAttribute('aria-label', /toplam 97 kelime/);
  await expect(page.getByRole('link', { name: 'Görseli indir' })).toBeVisible();
});

test('hemen dene: ses, imla ve klavye seçimi; bitince sıra, ortalama ve öneriler', async ({ page }) => {
  await page.route('**/_657-servis/api/**', route => route.fulfill({ json: route.request().url().endsWith('yaris/basla')
    ? { id: 'x' }
    : { ad: 'Sakin Kumru 41', genel: { sira: 3, toplam: 12, ortalama: 24 } } }));
  await page.goto('/on-parmak-app/');
  const kutu = page.locator('[data-hd]');
  await expect(kutu.locator('[data-hd-kb="f"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(kutu.locator('[data-hd-kb="e"]')).toBeVisible();
  await expect(kutu.getByLabel('Tuş sesi')).toBeChecked();
  await expect(kutu.getByLabel('Sayaç sesi')).toBeChecked();
  await kutu.locator('[data-hd-mod="imlasiz"]').click();
  const hedef = await kutu.locator('[data-hd-hedef]').textContent();
  expect(hedef).toBe(hedef!.toLocaleLowerCase('tr-TR'));
  await kutu.locator('[data-hd-giris]').fill(hedef!);
  await expect(kutu.locator('[data-hd-sira]')).toContainText('12 kişi içinde 3. sıradasınız', { timeout: 70_000 });
  await expect(kutu.locator('[data-hd-sira]')).toContainText('dakikada 24 doğru kelime');
  await expect(kutu.getByRole('heading', { name: 'Sizin için çalışma önerileri' })).toBeVisible();
  const kayit = await page.evaluate(() => JSON.parse(localStorage.getItem('657:onparmak:gecmis')!)[0]);
  expect(kayit).toMatchObject({ grup: 'Hemen Dene', klavye: 'f', tur: 'hiz' });
  expect(kayit.dogru).toBeGreaterThan(0);
});

test('ek ve adli kalıp çalışmaları; sıradaki harfin altında parmak rengi', async ({ page }) => {
  await page.goto('/on-parmak-app/sinav/?grup=pgm-2026&metin=1&sure=30&mod=imlasiz&klavye=f&baslat=1');
  await page.locator('[data-op-tamekran-onay] [data-op-modal-calisma-btn]').click();
  const cizgi = page.locator('[data-op-hedef] [data-parmak-cizgisi]');
  await expect(cizgi).toHaveCount(1);
  await expect(page.locator('[data-op-yontem="turkce-ekler"]')).toHaveText('Türkçe Ekler');
  await expect(page.locator('[data-op-yontem="adli-kaliplar"]')).toHaveText('Adli Yazı Kalıpları');
});

test('hemen dene sonucu net kelimeyi öne alır, 5 vuruş standardını parantezde verir', async ({ page }) => {
  await page.route('**/_657-servis/api/**', route => route.fulfill({ json: { id: 'x' } }));
  await page.clock.install();
  await page.goto('/on-parmak-app/');
  const kutu = page.locator('[data-hd]');
  const hedef = (await kutu.locator('[data-hd-hedef]').textContent())!;
  await kutu.locator('[data-hd-giris]').fill(hedef);
  await page.clock.runFor(61_000);
  await expect(kutu.locator('[data-hd-durum]')).toContainText(/net kelime \(5 vuruş = 1 kelime standardına göre \d+\)/);
});

test('sesli dikte hazır kaydı parça parça ister ve imlasız modda aynı dosyayı bulur', async ({ page }) => {
  const istek: string[] = [];
  await page.route('**/_dikte-ses/**', (r) => { istek.push(r.request().url().split('/').pop()!); return r.fulfill({ status: 404 }); });
  for (const mod of ['imlali', 'imlasiz']) {
    await page.goto(`/on-parmak-app/sinav/?yontem=dikte&mod=${mod}`);
    await expect(page.locator('[data-op-hedef]')).not.toBeEmpty();
    const once = istek.length;
    await page.locator('[data-op-giris]').pressSequentially('a');
    await expect.poll(() => istek.length).toBeGreaterThan(once);
  }
  expect(istek[0]).toMatch(/^[0-9a-f]{16}\.mp3$/);
  expect(istek.at(-1)).toBe(istek[0]);
});

test('ikinci ziyarette deneme düğmeyle geri gelir; tema sistem tercihini izler', async ({ page }) => {
  await page.route('**/_657-servis/api/**', route => route.fulfill({ json: {} }));
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('657:onparmak:hemen-dene-bitti', '1'));
  await page.goto('/on-parmak-app/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('[data-hd]')).toBeHidden();
  await page.getByRole('button', { name: 'Denemeyi başlat' }).click();
  await expect(page.locator('[data-hd-giris]')).toBeFocused();
});

test('yazdırma sayfasında seçilen metin bağlantıyla paylaşılır ve aynı metin açılır', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/on-parmak-app/metin-yazdir/');
  await page.locator('[data-my-sonraki]').click();
  await page.getByRole('button', { name: 'Bağlantıyı paylaş' }).click();
  await expect(page.locator('[data-my-durum]')).toHaveText('Metin bağlantısı kopyalandı.');
  const bag = await page.evaluate(() => navigator.clipboard.readText());
  expect(bag).toContain('?grup=pgm-2026&metin=2');
  const baslik = await page.locator('[data-my-kagit-baslik]').textContent();
  await page.goto(bag);
  await expect(page.locator('[data-my-kagit-baslik]')).toHaveText(baslik!);
});

test('kendinle yarış: en iyi denemeler rakip olur, sonuç geçmişe yazılır', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('657:onparmak:gecmis')) localStorage.setItem('657:onparmak:gecmis', JSON.stringify([
      { tarih: '2026-12-01T10:00:00.000Z', sure: 60, dogru: 3, tur: 'hiz' },
      { tarih: '2026-12-02T10:00:00.000Z', sure: 60, dogru: 5, tur: 'sinav' },
      { tarih: '2026-12-03T10:00:00.000Z', sure: 60, dogru: 90, tur: 'ders' },
    ]));
  });
  await page.clock.install();
  await page.goto('/on-parmak-app/duello/');
  await page.getByRole('link', { name: 'Kendinle yarış' }).click();
  const secim = page.getByLabel('Rakip');
  await expect(secim.locator('option')).toHaveCount(3);
  await expect(secim.locator('option').first()).toContainText('dakikada 4 kelime');
  const spanlar = page.locator('[data-ky-hedef] span');
  await expect(spanlar.first()).toBeVisible();
  const yazi = (await page.locator('[data-ky-hedef]').textContent())!.split(' ').slice(0, 8).join(' ') + ' ';
  await page.locator('[data-ky-giris]').fill(yazi);
  await page.clock.runFor(61_000);
  await expect(page.locator('[data-ky-durum]')).toContainText('Kazandın! Hayaletini 4 kelime geçtin. Yeni rekor');
  const kayit = await page.evaluate(() => JSON.parse(localStorage.getItem('657:onparmak:gecmis')!)[0]);
  expect(kayit).toMatchObject({ grup: 'Kendinle Yarış', dogru: 8, sure: 60 });
});

test('mentör: azalan çalışma ve düşen hız için öneri, ders bağlantısıyla', async ({ page }) => {
  await page.addInitScript(() => {
    const gun = (n: number, dogru: number) => ({ tarih: new Date(Date.now() - n * 86_400_000).toISOString(), sure: 60, dogru, tur: 'hiz', klavye: 'f', grup: 'Hız Testi', metin: 'x', net: dogru, hatali: 0, atlanan: 0, dks: dogru, dogruluk: 100, basarili: true });
    localStorage.setItem('657:onparmak:gecmis', JSON.stringify([gun(1, 20), ...[8, 8, 9, 9].map((n) => gun(n, 20)), ...[10, 10, 11, 11, 12].map((n) => gun(n, 40))]));
  });
  await page.goto('/on-parmak-app/gecmis/');
  const mentor = page.locator('[data-g-mentor]');
  await expect(mentor).toContainText('Çalışman azaldı: bu hafta 1, geçen hafta 9');
  await expect(mentor).toContainText('40’den 20’e indi');
  await expect(mentor.getByRole('link', { name: 'F klavye dersleri →' })).toHaveAttribute('href', '/dersler/f-klavye/');
});

test('yarım bırakılan deneme hedefi değiştirmez; HSK planı imlalı açılır', async () => {
  const { gunlukPlan, varsayilanHedef } = await import('../src/lib/onparmak-gunluk-plan.ts');
  const k = { tarih: new Date().toISOString(), tur: 'sinav', sure: 180, yazilanKelime: 23, net: 23, klavye: 'f' } as const;
  expect(varsayilanHedef([{ ...k, gecenSn: 22 }])).toEqual(varsayilanHedef([]));
  const plan = gunlukPlan({ gecmis: [], telemetri: { tuslar: {}, ikililer: {} }, gruplar: [{ id: 'hsk-2027', ogeler: [{ t: 1, k: 100 }] }], duzen: 'f', hataliKelime: 0 } as never);
  expect(plan.adimlar[0].href).toContain('mod=imlali');
});

test('süreli testlerde yazılacak metin bitmez', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (r) => r.fulfill({ json: { donemler: {}, siralar: {} } }));
  for (const [yol, hedefSec, girisSec] of [['/on-parmak-app/', '[data-hd-hedef]', '[data-hd-giris]'], ['/on-parmak-app/kendinle-yaris/', '[data-ky-hedef]', '[data-ky-giris]']]) {
    await page.goto(yol);
    const hedef = page.locator(hedefSec);
    await expect(hedef).not.toBeEmpty();
    for (let tur = 0; tur < 2; tur++) {
      const metin = (await hedef.textContent())!;
      await page.locator(girisSec).fill(metin);
      await expect.poll(async () => (await hedef.textContent())!.length).toBeGreaterThan(metin.length);
      await expect(page.locator(girisSec)).toBeEnabled();
    }
  }
});

test('imleç atlanan ya da fazladan harfte yazanın gerisinde kalmaz', async () => {
  const { hizala } = await import('../src/lib/onparmak-tekrar-video');
  expect(hizala('kalem masa', 'klem').imlec).toBe(5);
  expect(hizala('kalem masa', 'kaalem').imlec).toBe(5);
  expect(hizala('kalem masa', 'kqlem').imlec).toBe(5);
  expect(hizala('kalem masa', 'kale').imlec).toBe(4);
});

test('yarım bırakılan deneme geçmişe ve bugünkü metin sayacına işlenir', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (r) => r.fulfill({ status: 503 }));
  await page.goto('/on-parmak-app/kendinle-yaris/');
  const giris = page.locator('[data-ky-giris]');
  await expect(page.locator('[data-ky-hedef]')).toContainText(/\S \S/);
  const metin = (await page.locator('[data-ky-hedef]').textContent())!.split(' ').slice(0, 4).join(' ') + ' ';
  await giris.pressSequentially(metin);
  await page.goto('/on-parmak-app/gecmis/');
  const depo = await page.evaluate(() => ({
    gecmis: JSON.parse(localStorage.getItem('657:onparmak:gecmis') || '[]'),
    sayac: JSON.parse(localStorage.getItem('657:onparmak:metin-istatistik') || '[]'),
  }));
  expect(depo.gecmis[0]).toMatchObject({ tur: 'deneme', grup: 'Kendinle Yarış', yazilanKelime: 4 });
  expect(depo.sayac.map((k: { metinId: string }) => k.metinId)).toEqual(['kendinle-yaris:1']);
});

test('başa ya da kelime arasına kaçan fazladan boşluk doğru kelimeleri hatalı yapmaz', async ({ page }) => {
  for (const [yol, hedefSec, girisSec] of [['/on-parmak-app/', '[data-hd-hedef]', '[data-hd-giris]'], ['/on-parmak-app/kendinle-yaris/', '[data-ky-hedef]', '[data-ky-giris]']]) {
    await page.goto(yol);
    await expect(page.locator(hedefSec)).toContainText(/\S \S/);
    const kelimeler = (await page.locator(hedefSec).textContent())!.split(' ').slice(0, 3);
    await page.locator(girisSec).focus();
    await page.keyboard.type(` ${kelimeler[0]}  ${kelimeler[1]} ${kelimeler[2]} `);
    await expect(page.locator(girisSec)).toHaveValue(`${kelimeler.join(' ')} `);
    await expect(page.locator(`${hedefSec} .hata, ${hedefSec} .yanlis`)).toHaveCount(0);
  }
});

test('hatalı yazarken imleç yerinde saymaz ve geri gitmez', async () => {
  const { hizala } = await import('../src/lib/onparmak-tekrar-video');
  for (const y of ['kanxnilik ', 'kannnilik ', 'kanxunilik ', 'kannunilik ', 'kannilik ', 'kaunnilik ', 'xxxxxxxxx ', 'kanunilikkk ']) {
    const adimlar = [...y].map((_, i) => hizala('kanunilik ilkesi', y.slice(0, i + 1)).imlec);
    adimlar.slice(1).forEach((a, i) => expect(a, `${y} ${adimlar}`).toBeGreaterThanOrEqual(adimlar[i] + (adimlar[i] < 9 ? 1 : 0)));
  }
});

test('bilgisayar başka klavye düzeninde kalmışsa uyarır', async ({ page }) => {
  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-hd-hedef]')).toContainText(/\S \S/);
  await page.locator('[data-hd-giris]').focus();
  await page.keyboard.type('qwert qwert qwert');
  const uyari = page.locator('[data-op-duzen-uyarisi]');
  await expect(uyari).toContainText('Q klavye düzeninde');
  await uyari.getByRole('button', { name: 'Sayfayı Q yap' }).click();
  await expect(page.locator('[data-hd-kb="q"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(uyari).toHaveCount(0);
  await page.locator('[data-hd-giris]').focus();
  await page.keyboard.type('qwert qwert qwert');
  await expect(page.getByText('klavye düzeninde yazıyor')).toHaveCount(0);
  await page.keyboard.type('xxx xxx xxx xxx xxx xxx '); // metinde bulunmayan harf, boşluklu: seri kesin dolar
  await expect(uyari).toContainText('Art arda hatalı');
});
test('klavye uyarısı sayfadaki seçime bakar ve seçim değişince kapanır', async ({ page }) => {
  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-hd-hedef]')).toContainText(/\S \S/);
  const uyari = page.locator('[data-op-duzen-uyarisi]');
  const giris = page.locator('[data-hd-giris]');
  // Sayfa Q seçiliyken kayıtlı tercih başka yerden F yapılsa da uyarı çıkmaz.
  await page.locator('[data-hd-kb="q"]').click();
  await page.locator('[data-plan-kb="f"]').click();
  await giris.focus();
  await page.keyboard.type('qwert qwert qwert');
  await expect(page.getByText('klavye düzeninde yazıyor')).toHaveCount(0);
  // Gerçek uyuşmazlık uyarır; sayfanın düğmesiyle düzeltilince kutu kapanır.
  await page.locator('[data-hd-kb="f"]').click();
  await giris.focus();
  await page.keyboard.type('qwert qwert qwert');
  await expect(uyari).toContainText('sayfada F seçili');
  await page.locator('[data-hd-kb="q"]').click();
  await expect(uyari).toHaveCount(0);
});
test('klavye uyarısı hata oranı %30 altındayken çıkmaz', async ({ page }) => {
  await page.goto('/on-parmak-app/');
  const hedef = page.locator('[data-hd-hedef]');
  await expect(hedef).toContainText(/\S \S/);
  await page.locator('[data-hd-giris]').focus();
  // Sayfa F seçili, tuşlar Q düzeninden geliyor ama metin doğru yazılıyor.
  await page.keyboard.type((await hedef.textContent())!.slice(0, 60));
  await expect(page.locator('[data-op-duzen-uyarisi]')).toHaveCount(0);
});
test('liderlik tablosu varsayılanda tüm süreleri birleştirir', async ({ page }) => {
  await page.route('**/_657-servis/api/klavye/genel-liderlik*', (route) => {
    const sure = Number(new URL(route.request().url()).searchParams.get('sure'));
    const gun = sure === 60 ? [{ ad: 'Hızlı Martı', dogru: 50, klavye: 'f' }]
      : sure === 180 ? [{ ad: 'Hızlı Martı', dogru: 90, klavye: 'f' }, { ad: 'Sakin Kumru', dogru: 180, klavye: 'q' }] : [];
    return route.fulfill({ json: { sure, klavye: { f: 0, q: 0, e: 0 }, donemler: { gun, hafta: [], ay: [], tum: [] } } });
  });
  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-gl-sure="tumu"]')).toHaveAttribute('aria-pressed', 'true');
  const satirlar = page.locator('[data-gl-tablo] tbody tr');
  await expect(satirlar).toHaveText([/^1\s*Sakin Kumru\s*Q\s*3 dk\s*60 kelime\/dk$/, /^2\s*Hızlı Martı\s*F\s*1 dk\s*50 kelime\/dk$/]);
  await page.locator('[data-gl-sure="180"]').click();
  await expect(satirlar).toHaveText([/Hızlı Martı\s*F\s*90 kelime$/, /Sakin Kumru\s*Q\s*180 kelime$/]);
  await expect(page.locator('[data-gl-deger-baslik]')).toHaveText('3 dk içinde kelime');
  await expect(page.locator('[data-gl-sure-baslik]')).toBeHidden();
});
test('hemen dene süre dolmadan baştan başlatılabilir', async ({ page }) => {
  await page.goto('/on-parmak-app/');
  const hedef = page.locator('[data-hd-hedef]');
  await expect(hedef).toContainText(/\S \S/);
  const metin = await hedef.textContent();
  const giris = page.locator('[data-hd-giris]');
  await giris.focus();
  await page.keyboard.type('abc');
  await expect(page.locator('[data-hd-sure]')).not.toHaveText('60 sn');
  await page.getByRole('button', { name: 'Baştan başla' }).click();
  await expect(giris).toHaveValue('');
  await expect(giris).toBeFocused();
  await expect(page.locator('[data-hd-sure]')).toHaveText('60 sn');
  await expect(hedef).toHaveText(metin!);
});

test('karekodla telefona giden deneme bilgisayardaki temayla açılır', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/on-parmak-app/paylas/');
  const paket = await page.evaluate(async () => {
    document.documentElement.dataset.theme = 'dark';
    const yol = '/src/lib/onparmak-aktarim.ts';
    const { paketle } = await import(/* @vite-ignore */ yol);
    return paketle({ kayit: [{ t: 0, v: 'a' }, { t: 500, v: 'ab' }], hedef: 'ab cd', duzen: 'q', wpm: 10, dogruluk: 100 });
  });
  await page.goto(`/on-parmak-app/paylas/#${paket}`);
  await page.reload();
  await expect(page.locator('[data-tk="video"]')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
