import { test, expect } from '@playwright/test';
import {
  benzerKelimeleriBul,
  hataliKelimeCalismasiUret,
  hataliKelimeGuncelle,
  TURKCE_BENZERLIK_SOZLUGU,
  turkceKelimeBenzerligi,
} from '../src/lib/klavye-hatali-kelimeler';
import {
  dikteIlerleyebilirMi,
  dikteSonrakiParca,
  hesaplaDikteTempo,
} from '../src/lib/klavye-dikte';

async function mockOnParmakApi(page: any) {
  await page.route('**/_657-servis/api/**', (route: any) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        gys: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        onparmak: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        secili: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
      }),
    })
  );
}

test('hatalı kelime benzerlik ve %95 üzeri ustalaşma birimi doğru çalışır', () => {
  for (const aday of ['kar', 'karyola', 'sakar', 'yakar']) {
    expect(turkceKelimeBenzerligi('sakarya', aday)).toBeGreaterThanOrEqual(0.6);
  }
  const benzerler = benzerKelimeleriBul('sakarya', TURKCE_BENZERLIK_SOZLUGU, 0.6, 12);
  expect(benzerler).toContain('karyola');
  expect(benzerler).toContain('sakar');

  let depo = { aktif: {}, ustalasilanlar: [] as any[] };
  depo = hataliKelimeGuncelle(depo, [{ hedef: 'sakarya', yazilan: 'sakrya', durum: 'eksik-vurus' }]).depo;
  expect(Object.keys(depo.aktif)).toContain('sakarya');

  const tekrar = hataliKelimeCalismasiUret(Object.values(depo.aktif), TURKCE_BENZERLIK_SOZLUGU, 60);
  expect(tekrar.metin.split(' ').filter((w) => w === 'sakarya').length).toBeGreaterThanOrEqual(5);
  expect(tekrar.eslesmeler[0].benzerler.length).toBeGreaterThan(0);

  // 5 tekrarın 5'ini de doğru yazınca (%100 > %95) otomatik çıkarılır
  const sonuc = hataliKelimeGuncelle(
    depo,
    Array.from({ length: 5 }, () => ({ hedef: 'sakarya', yazilan: 'sakarya', durum: 'dogru' }))
  );
  expect(sonuc.yeniUstalasilanlar).toContain('sakarya');
  expect((sonuc.depo.aktif as Record<string, unknown>).sakarya).toBeUndefined();
});

test('onparmak tarayıcıda hatalı kelime paneli, En Sık 200 ve En Zor Karma modlarını çalıştırır', async ({ page }) => {
  await mockOnParmakApi(page);
  await page.addInitScript(() => {
    localStorage.setItem(
      '657:onparmak:hatali-kelimeler',
      JSON.stringify({
        aktif: {
          sakarya: {
            kelime: 'sakarya',
            hataSayisi: 2,
            tekrarDogru: 2,
            tekrarToplam: 4,
            sonHata: '2026-12-01T00:00:00Z',
          },
        },
        ustalasilanlar: [],
      })
    );
  });

  await page.goto('/on-parmak-app/sinav/');
  await expect(page.locator('[data-op-hatali-panel]')).toBeVisible();
  await expect(page.locator('[data-op-hatali-liste]')).toContainText('sakarya');
  await expect(page.locator('[data-op-ayar-modal]')).toBeHidden();

  await page.locator('[data-op-ayar-modal-ac]').click();
  await expect(page.locator('[data-op-yontem="hatali-kelimeler"]')).toBeVisible();
  await page.locator('[data-op-ayar-modal] button[value="kapat"]').click();

  await page.locator('[data-op-hatali-calis]').click();
  const onay = page.getByRole('dialog', { name: 'Nasıl başlamak istersiniz?' });
  if (await onay.isVisible()) {
    await onay.getByRole('button', { name: 'Çalışma Modunda Kal' }).click();
  }
  await expect(page.locator('[data-op-bilgi]')).toContainText('Hatalı Kelimelerim');
  await expect(page.locator('[data-op-hedef]')).toContainText('sakarya');

  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-yontem="en-sik-200"]').click();
  await page.locator('[data-op-ayar-modal] button[value="tamam"]').click();
  await expect(page.locator('[data-op-bilgi]')).toContainText('En Sık 200');
  await expect(page.locator('[data-op-hedef] .op-w')).toHaveCount(200);

  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-yontem="en-zor-karma"]').click();
  await page.locator('[data-op-ayar-modal] button[value="tamam"]').click();
  await expect(page.locator('[data-op-bilgi]')).toContainText('En Zor Karma');
  await expect(page.locator('[data-op-hedef] .op-w')).toHaveCount(300);
});

test('onparmak dersler: tamamlananlar ayrışır, başarı yazılır ve düzey önerilir', async ({ page }) => {
  await mockOnParmakApi(page);
  await page.addInitScript(() => {
    localStorage.setItem(
      '657:onparmak:ders-ilerleme',
      JSON.stringify({
        'f-1:s1': { yildiz: 3, enIyiDks: 42, dogruluk: 98 },
        'f-1:s2': { yildiz: 3, enIyiDks: 40, dogruluk: 97 },
        'f-1:s3': { yildiz: 3, enIyiDks: 39, dogruluk: 96 },
        'f-2:s1': { yildiz: 2, enIyiDks: 24, dogruluk: 91 },
        'f-2:s2': { yildiz: 2, enIyiDks: 22, dogruluk: 90 },
        'f-2:s3': { yildiz: 2, enIyiDks: 21, dogruluk: 89 },
      })
    );
  });

  await page.goto('/on-parmak-app/dersler/');
  await expect(page.locator('[data-d-tamam-ders]')).toHaveText('2 / 72');
  await expect(page.locator('[data-d-tamam-seviye]')).toHaveText('6 / 216');
  await expect(page.locator('[data-d-duzey-etiket]')).not.toHaveText('Başlangıç Düzeyi');
  await expect(page.locator('[data-d-liste] .dr-item.is-done')).toHaveCount(1);
  await expect(page.locator('[data-d-liste] .dr-item.is-weak')).toHaveCount(1);
  await expect(page.locator('[data-d-zayif-tekrar]')).toBeVisible();
  await page.locator('[data-d-zayif-tekrar]').click();
  await expect(page.locator('[data-d-baslik]')).toContainText('Ders 2');
});

test('onparmak zorluk sıralaması ve /arsiv/ Zen Odak tam genişlik', async ({ page }) => {
  await mockOnParmakApi(page);

  await page.goto('/on-parmak-app/zorluk-siralamasi/');
  await expect(page.locator('h1')).toContainText('Zorluk Sıralaması');
  await expect(page.locator('.zr-karma-kart')).toHaveCount(5);
  await expect(page.locator('[data-zr-satir]')).toHaveCount(246);

  const ilkPuan = Number(await page.locator('[data-zr-satir]').first().locator('td').nth(3).textContent());
  const sonPuan = Number(await page.locator('[data-zr-satir]').last().locator('td').nth(3).textContent());
  expect(ilkPuan).toBeGreaterThan(sonPuan);

  // /sinav/ Zen Odak modunda sayfa daralmamalı
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/on-parmak-app/sinav/');
  const normalWidth = await page.locator('[data-op-sahne]').evaluate((el) => el.getBoundingClientRect().width);
  await page.locator('[data-op-zen]').click();
  const zenWidth = await page.locator('[data-op-sahne]').evaluate((el) => el.getBoundingClientRect().width);
  expect(zenWidth).toBeGreaterThanOrEqual(normalWidth - 4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.setViewportSize({ width: 375, height: 850 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

test('dikte tempo birimi parça bölme ve kişiye uyarlı bekleme kurallarını uygular', () => {
  const kelimeler = ['mahkeme', 'kararı,', 'taraflara', 'usulüne', 'uygun', 'tebliğ', 'edildi'];
  const p1 = dikteSonrakiParca(kelimeler, 0, 28);
  expect(p1).toEqual({ metin: 'mahkeme kararı,', sonrakiIdx: 2, kelimeAdedi: 2 });

  const p2 = dikteSonrakiParca(kelimeler, p1.sonrakiIdx, 45);
  expect(p2).toEqual({ metin: 'taraflara usulüne uygun', sonrakiIdx: 5, kelimeAdedi: 3 });

  expect(dikteIlerleyebilirMi(0, 2, 'otomatik')).toBe(false);
  expect(dikteIlerleyebilirMi(1, 2, 'otomatik')).toBe(true);
  expect(dikteIlerleyebilirMi(0, 5, '30')).toBe(false);

  const yavas = hesaplaDikteTempo({ tempo: 'otomatik', sesHizi: 0.85 }, 20);
  const hizli = hesaplaDikteTempo({ tempo: 'otomatik', sesHizi: 0.85 }, 60);
  expect(hizli.hedefDbk).toBeGreaterThan(yavas.hedefDbk);
  expect(yavas.parcaArasiMs(2)).toBeGreaterThan(hizli.parcaArasiMs(2));
});

test('/arsiv/ dikte modu kişiye uyarlı parçalar halinde okur, kullanıcıyı bekler ve tempo ayarını korur', async ({ page }) => {
  await mockOnParmakApi(page);
  await page.addInitScript(() => {
    // Bu test cihaz sesini ölçer; hazır spiker kaydı seçili olmasın.
    localStorage.setItem('657:onparmak:dikte-ses', 'cihaz');
    const okunanlar: Array<{ text: string; rate: number }> = [];
    (window as any).__dikteOkunanlar = okunanlar;
    (window as any).SpeechSynthesisUtterance = function (this: any, text: string) {
      this.text = text;
      this.rate = 1;
      this.lang = 'tr-TR';
      this.onend = null;
      this.onerror = null;
    };
    const fakeSynth = {
      cancel: () => {},
      speak: (utt: any) => {
        okunanlar.push({ text: utt.text, rate: utt.rate });
        setTimeout(() => {
          if (typeof utt.onend === 'function') utt.onend();
        }, 20);
      },
    };
    Object.defineProperty(window, 'speechSynthesis', { value: fakeSynth, configurable: true });
  });

  await page.goto('/on-parmak-app/sinav/');
  await expect(page.locator('[data-op-yukleniyor]')).toBeHidden();
  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-yontem="dikte"]').click();
  await expect(page.locator('[data-op-dikte-kap]')).toBeVisible();
  await expect(page.locator('[data-op-dikte-hiz]')).toHaveValue('otomatik');
  await expect(page.locator('[data-op-dikte-ses-hiz]')).toHaveValue('0.85');

  const giris = page.locator('[data-op-giris]');
  const hedefKelimeler = await page.locator('[data-op-hedef] .op-w').allTextContents();
  expect(hedefKelimeler.length).toBeGreaterThan(10);

  await page.locator('[data-op-ayar-tab="diger"]').click();
  await page.locator('[data-op-gerisayim-chk]').uncheck();
  await page.locator('[data-op-ayar-modal] button[value="tamam"]').click();
  await page.locator('[data-op-baslat]').click();
  await page.waitForTimeout(150);

  // Tüm metni tek seferde okumaz; yalnızca ilk 2-3 kelimelik parçayı okur ve kullanıcıyı bekler
  const ilkOkunanlar = await page.evaluate(() => (window as any).__dikteOkunanlar);
  expect(ilkOkunanlar.length).toBe(1);
  expect(ilkOkunanlar[0].text.split(/\s+/).length).toBeLessThanOrEqual(3);

  // Kullanıcı ilk iki kelimeyi yazınca sonraki parçayı otomatik okur
  await giris.type(`${hedefKelimeler[0]} ${hedefKelimeler[1]} `);
  await page.waitForTimeout(400);
  const ikinciOkunanlar = await page.evaluate(() => (window as any).__dikteOkunanlar);
  expect(ikinciOkunanlar.length).toBeGreaterThanOrEqual(2);

  // Sabit yavaş tempo seçimi ve ses hızı yenilemeden sonra hatırlanır
  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-ayar-tab="calisma"]').click();
  await page.locator('[data-op-dikte-hiz]').selectOption('20');
  await page.locator('[data-op-dikte-ses-hiz]').selectOption('0.65');
  await page.reload();
  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-yontem="dikte"]').click();
  await expect(page.locator('[data-op-dikte-hiz]')).toHaveValue('20');
  await expect(page.locator('[data-op-dikte-ses-hiz]')).toHaveValue('0.65');
});

test('onparmak kompakt ayar çubuğu, 3 sekmeli M5 tarzı Ayarlar modalı ve sıfırlama eksiksiz çalışır', async ({ page }) => {
  await mockOnParmakApi(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/on-parmak-app/sinav/');
  await expect(page.locator('[data-op-yukleniyor]')).toBeHidden({ timeout: 10000 });

  // Varsayılan görünüm: kompakt özet çubuğu görünür, ayar modalı kapalıdır
  await expect(page.locator('[data-op-kompakt-bar]')).toBeVisible();
  await expect(page.locator('[data-op-ayar-modal]')).toBeHidden();
  await expect(page.locator('[data-op-ozet-yontem]')).toHaveText('Süreli Deneme');
  await expect(page.locator('[data-op-ozet-sure]')).toHaveText('3:00');
  await expect(page.locator('[data-op-ozet-klavye]')).toHaveText('Türkçe F');

  const fs = await import('node:fs');
  const path = await import('node:path');
  const shotDir = 'C:/Users/gokha/.gemini/antigravity/brain/473cb977-c0c2-4e2e-91fc-7b0e14124226/scratch/onparmak-screenshots';
  fs.mkdirSync(shotDir, { recursive: true });
  await page.screenshot({ path: path.join(shotDir, 'desk-compact-default.png') });

  // Özet çipinden doğrudan Görünüm & Diğer sekmesine açılış
  await page.locator('[data-op-ozet-klavye]').click();
  const modal = page.locator('[data-op-ayar-modal]');
  await expect(modal).toBeVisible();
  await expect(page.locator('[data-op-ayar-tab="diger"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-op-ayar-panel="diger"]')).toBeVisible();

  // Klavye ok tuşuyla sekmeler arası geçiş (ArrowLeft -> sinav)
  await page.locator('[data-op-ayar-tab="diger"]').press('ArrowLeft');
  await expect(page.locator('[data-op-ayar-tab="sinav"]')).toHaveAttribute('aria-selected', 'true');
  await page.screenshot({ path: path.join(shotDir, 'desk-modal-sinav-tab.png') });

  await page.locator('[data-op-ayar-tab="calisma"]').click();
  await page.locator('[data-op-sure="240"]').click();
  await page.locator('[data-op-mod="imlali"]').click();
  await page.locator('[data-op-tempo]').selectOption('40');
  await page.screenshot({ path: path.join(shotDir, 'desk-modal-calisma-tab.png') });
  await modal.locator('button[value="tamam"]').click();
  await expect(modal).toBeHidden();

  // Özet çipleri güncellenmiş olmalı
  await expect(page.locator('[data-op-ozet-sure]')).toHaveText('4:00');
  await expect(page.locator('[data-op-ozet-mod]')).toHaveText('İmlalı');
  await expect(page.locator('[data-op-ozet-ek]')).toContainText('120 Baraj');

  // Varsayılana Dön
  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-ayar-sifirla]').click();
  await modal.locator('button[value="tamam"]').click();
  await expect(page.locator('[data-op-ozet-sure]')).toHaveText('3:00');
  await expect(page.locator('[data-op-ozet-mod]')).toHaveText('İmlasız');
  await expect(page.locator('[data-op-ozet-ek]')).toBeHidden();

  // Mobil (390x844) taşma kontrolü ve ekran görüntüsü
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: path.join(shotDir, 'mob-compact-default.png') });
  await page.locator('[data-op-ayar-modal-ac]').click();
  await expect(modal).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: path.join(shotDir, 'mob-modal-calisma.png') });
});
