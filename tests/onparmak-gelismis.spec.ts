import { test, expect } from '@playwright/test';
import {
  benzerKelimeleriBul,
  hataliKelimeCalismasiUret,
  hataliKelimeGuncelle,
  TURKCE_BENZERLIK_SOZLUGU,
  turkceKelimeBenzerligi,
} from '../src/lib/klavye-hatali-kelimeler';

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

  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-op-hatali-panel]')).toBeVisible();
  await expect(page.locator('[data-op-hatali-liste]')).toContainText('sakarya');
  await expect(page.locator('[data-op-yontem="hatali-kelimeler"]')).toBeVisible();

  await page.locator('[data-op-hatali-calis]').click();
  const onay = page.getByRole('dialog', { name: 'Nasıl başlamak istersiniz?' });
  if (await onay.isVisible()) {
    await onay.getByRole('button', { name: 'Çalışma Modunda Kal' }).click();
  }
  await expect(page.locator('[data-op-bilgi]')).toContainText('Hatalı Kelimelerim');
  await expect(page.locator('[data-op-hedef]')).toContainText('sakarya');

  await page.locator('[data-op-yontem="en-sik-200"]').click();
  await expect(page.locator('[data-op-bilgi]')).toContainText('En Sık 200');
  await expect(page.locator('[data-op-hedef] .op-w')).toHaveCount(200);

  await page.locator('[data-op-yontem="en-zor-karma"]').click();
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
  await expect(page.locator('[data-d-tamam-ders]')).toHaveText('2 / 30');
  await expect(page.locator('[data-d-tamam-seviye]')).toHaveText('6 / 90');
  await expect(page.locator('[data-d-duzey-etiket]')).not.toHaveText('Başlangıç Düzeyi');
  await expect(page.locator('[data-d-liste] .dr-item.is-done')).toHaveCount(1);
  await expect(page.locator('[data-d-liste] .dr-item.is-weak')).toHaveCount(1);
  await expect(page.locator('[data-d-zayif-tekrar]')).toBeVisible();

  await page.locator('[data-d-filtre="tamam"]').click();
  await expect(page.locator('[data-d-liste] .dr-item')).toHaveCount(2);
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

  // /arsiv/ Zen Odak modunda sayfa daralmamalı
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/on-parmak-app/arsiv/');
  const normalWidth = await page.locator('[data-op-sahne]').evaluate((el) => el.getBoundingClientRect().width);
  await page.locator('[data-op-zen]').click();
  const zenWidth = await page.locator('[data-op-sahne]').evaluate((el) => el.getBoundingClientRect().width);
  expect(zenWidth).toBeGreaterThanOrEqual(normalWidth - 4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

  await page.setViewportSize({ width: 375, height: 850 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});
