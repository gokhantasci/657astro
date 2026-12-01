import { test, expect } from '@playwright/test';
import {
  AYLIK_GOSTERGE_TABLOSU,
  hesaplaDereceKademe,
  unvanAsamaMaasFarklari,
} from '../src/lib/derece-kademe';
import { dereceler, donem, maasKatsayilari, parametreler, secenekler } from '../src/lib/maas-veri';

test('657 DMK derece-kademe motoru kullanıcı örneği, emsale takılma, m.37 ve 11/7 göstergesini doğru hesaplar', () => {
  // 1. 657 m.43 11/7 resmi göstergesi = 620
  expect(AYLIK_GOSTERGE_TABLOSU[11][6]).toBe(620);
  expect(dereceler.find(d => d.derece === '11/7')?.gosterge).toBe(620);

  // 2. Kullanıcının ekran görüntüsü senaryosu
  const r1 = hesaplaDereceKademe({
    ogrenim: 'yuksek-2',
    ustOgrenimMemuriyette: true,
    ilkOgrenim: 'lise',
    ustBitirmeTarihi: '2016-01-01',
    altMezuniyetYili: 2003,
    meslek: 'yok',
    baslamaTarihi: '2011-05-03',
    hesapTarihi: '2026-12-01',
    askerlik: { ay: 15, gun: 0 },
  });
  expect(r1.hata).toBeNull();
  expect(r1.derece).toBe(3);
  expect(r1.kademe).toBe(1);
  expect(r1.gosterge).toBe(1020);
  expect(r1.birDereceTarihi).toBe('2016-01-15');
  expect(r1.disiplinKademesi).toBe(1);
  expect(r1.emsalAnalizi?.durum).toBe('emsale-takilmadi');
  expect(r1.emsalAnalizi?.emsalTarihi).toBe('2005-07-31');

  // 3. Emsale takılma senaryosu (lise 2010, başlama 2012-09-01, askerlik 12 ay -> kendi esas 2011-09-01, emsal 2014-07-31)
  const r2 = hesaplaDereceKademe({
    ogrenim: 'yuksek-4',
    ustOgrenimMemuriyette: true,
    ilkOgrenim: 'lise',
    ustBitirmeTarihi: '2020-08-01',
    altMezuniyetYili: 2010,
    meslek: 'yok',
    baslamaTarihi: '2012-09-01',
    hesapTarihi: '2026-12-01',
    askerlik: { ay: 12, gun: 0 },
  });
  expect(r2.emsalAnalizi?.durum).toBe('emsale-takildi');
  expect(r2.emsalAnalizi?.emsalTarihi).toBe('2014-07-31');
  expect(r2.emsalAnalizi?.kayipKademe).toBeGreaterThanOrEqual(2);
  expect(r2.emsalAnalizi?.askerlikEmsalNotu).toBe(true);
  expect(r2.derece).toBe(4);
  expect(r2.kademe).toBe(2);

  // 4. Eski öğrenim koruma senaryosu (ilkokul -> çok geç biten lise)
  const r3 = hesaplaDereceKademe({
    ogrenim: 'lise',
    ustOgrenimMemuriyette: true,
    ilkOgrenim: 'ilkokul',
    ustBitirmeTarihi: '2025-06-30',
    altMezuniyetYili: 2022,
    meslek: 'yok',
    baslamaTarihi: '2000-01-01',
    hesapTarihi: '2026-12-01',
  });
  expect(r3.emsalAnalizi?.durum).toBe('eski-ogrenim-korundu');
  expect(r3.derece).toBeLessThanOrEqual(7);

  // 5. Mühendis (+1 derece -> 8/1 giriş)
  const r4 = hesaplaDereceKademe({
    ogrenim: 'yuksek-4',
    ustOgrenimMemuriyette: false,
    meslek: 'muhendis',
    baslamaTarihi: '2020-09-01',
    hesapTarihi: '2026-12-01',
  });
  expect(r4.giris).toEqual({ derece: 8, kademe: 1 });
  expect(r4.derece).toBe(6);
  expect(r4.kademe).toBe(1);

  // 6. Zabıt Kâtibi önceki/sonraki derece maaş farkları
  const zk = secenekler.unvanlar.find(u => u.ad === 'Zabıt Katibi')!;
  const farklar = unvanAsamaMaasFarklari({
    donemBaslangic: donem.baslangic,
    unvanKod: zk.kod,
    mezuniyet: 1,
    kanun: 5510,
    gorevYeri: 'buyuksehir',
    hizmetYili: r1.sayilanYil,
    derece: r1.derece,
    kademe: r1.kademe,
    tavanDerece: r1.tavan.derece,
    k: maasKatsayilari(donem, 'maas'),
    p: parametreler,
    dereceler,
  });
  const mevcut = farklar.find(f => f.anahtar === 'mevcut')!;
  const sonrakiDer = farklar.find(f => f.anahtar === 'sonrakiDerece')!;
  expect(mevcut.ekGosterge).toBe(1700);
  expect(sonrakiDer.ekGosterge).toBe(2200);
  expect(sonrakiDer.netMaas!).toBeGreaterThan(mevcut.netMaas!);
  expect(sonrakiDer.aylikFark!).toBeGreaterThan(0);
});

test('/derece-kademe-hesaplama/ arayüzü emsale takılma, ünvan maaş farkı ve mobil düzenle çalışır', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', err => errors.push(err.message));

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/derece-kademe-hesaplama/');

  // Açılışta kullanıcının varsayılan senaryosu dolu ve 3/1 + 1020 göstermeli
  await expect(page.locator('[data-dk-derece]')).toHaveText('3 / 1');
  await expect(page.locator('[data-dk-gosterge]')).toHaveText('1020');
  await expect(page.locator('[data-dk-emsal-rozet]')).toContainText('Emsale takılmadınız');
  await expect(page.locator('[data-dk-cetvel-tbody] td.is-secili')).toHaveAttribute('data-dk-hucre', '3/1');

  // Ünvan değiştir: Mühendis (+ ek gösterge & farklı maaş tablosu) -> önce Zabıt Katibi seç
  const zkOption = await page.locator('#dk-unvan option', { hasText: 'Zabıt Katibi' }).getAttribute('value');
  await page.locator('#dk-unvan').selectOption(zkOption!);
  await expect(page.locator('[data-dk-maas-baslik]')).toContainText('Zabıt Katibi');
  await expect(page.locator('[data-dk-ek-gosterge]')).toHaveText('1700');
  await expect(page.locator('[data-dk-maas-tbody] tr')).toHaveCount(5);
  await expect(page.locator('[data-dk-maas-panel]')).not.toContainText('NaN');

  // Emsale takılma örneğini yükle
  await page.locator('[data-dk-ornek="emsal"]').click();
  await expect(page.locator('[data-dk-emsal-panel]')).toBeVisible();
  await expect(page.locator('[data-dk-emsal-rozet]')).toContainText('Emsale takıldı');
  await expect(page.locator('[data-dk-emsal-askerlik]')).toBeVisible();
  await expect(page.locator('[data-dk-derece]')).toHaveText('4 / 2');

  // Gelecek terfi filtresi ve CSV butonu çalışmalı
  await page.locator('[data-dk-takvim-sekme="gelecek"]').click();
  await expect(page.locator('[data-dk-takvim-tbody] tr').first()).toContainText('Gelecek');

  // Masaüstü ve mobil (390px) taşma kontrolü
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

  expect(errors).toEqual([]);
});

test('derece-kademe tanıtım haberi görselle açılır ve /derece-kademe-hesaplama/ bağlantısını taşır', async ({ page }) => {
  await page.goto('/derece-kademe-hesaplama-araci-emsale-takilma-ve-maas-farki-yayinda/');
  await expect(page.locator('article.article h1')).toContainText('Derece ve Kademe Hesaplama Aracı Yayında');
  const img = page.locator('article.article .article__gorsel img');
  await expect(img).toBeVisible();
  const w = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
  expect(w).toBeGreaterThan(0);
  await expect(page.locator('article.article a[href="/derece-kademe-hesaplama/"]').first()).toBeVisible();
});
