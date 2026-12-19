import { test, expect } from '@playwright/test';
import {
  AYLIK_GOSTERGE_TABLOSU,
  hesaplaDereceKademe,
  hesaplaYukseltmeOnerileri,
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

test('/derece-kademe-hesaplama/ arayüzü standart/gelişmiş akışı, 4/B geçişi, emsal, öneriler ve mobil düzenle çalışır', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', err => errors.push(err.message));

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/derece-kademe-hesaplama/');

  // İlerleme takvimi maaş farkı panelinin hemen önünde yer almalı.
  const takvimVeMaas = page.locator('section[aria-labelledby="dk-takvim-baslik"] + section[data-dk-maas-panel]');
  await expect(takvimVeMaas).toBeVisible();

  // Açılışta sade standart profil: Bölüm 1 açık, Bölüm 2 ve 3 kapalı (6/1, gösterge 760)
  await expect(page.locator('[data-dk-bolum="1"]')).toHaveAttribute('open', '');
  await expect(page.locator('[data-dk-bolum="2"]')).not.toHaveAttribute('open', '');
  await expect(page.locator('[data-dk-bolum="3"]')).not.toHaveAttribute('open', '');
  await expect(page.locator('[data-dk-derece]')).toHaveText('6 / 1');
  await expect(page.locator('[data-dk-gosterge]')).toHaveText('760');
  await expect(page.locator('[data-dk-gecis-panel]')).toBeHidden();
  await expect(page.locator('[data-dk-cetvel-tbody] td.is-secili')).toHaveAttribute('data-dk-hucre', '6/1');

  // Kariyer & üst öğrenim önerileri paneli aylık ve yıllık TL katkılarıyla görünmeli
  await expect(page.locator('[data-dk-oneri-panel]')).toBeVisible();
  await expect(page.locator('[data-dk-oneri-tbody]')).toContainText('Doktora');
  await expect(page.locator('[data-dk-oneri-tbody]')).toContainText('/ay');
  await expect(page.locator('[data-dk-oneri-tbody]')).toContainText('/yıl');

  // 4/B → Kadro Örneği butonuna tıkla (7433 ön lisans Zabıt Kâtibi -> geçiş 8/3, güncel 6/1)
  await page.locator('[data-dk-ornek="sozlesmeli"]').click();
  await expect(page.locator('[data-dk-gecis-panel]')).toBeVisible();
  await expect(page.locator('[data-dk-gecis-derece]')).toHaveText('8 / 3');
  await expect(page.locator('[data-dk-gecis-sure]')).toContainText('6 yıl');
  await expect(page.locator('[data-dk-gecis-7537]')).toContainText('8 yıl kademesine sayıldı');
  await expect(page.locator('[data-dk-derece]')).toHaveText('6 / 1');
  await expect(page.locator('[data-dk-oneri-tbody]')).toContainText('Lisans');

  // Sıfırla ve Zabıt Katibi seçip maaş farkı kontrol et
  await page.locator('[data-dk-sifirla]').click();
  const zkOption = await page.locator('#dk-unvan option', { hasText: 'Zabıt Katibi' }).getAttribute('value');
  await page.locator('#dk-unvan').selectOption(zkOption!);
  await expect(page.locator('[data-dk-maas-baslik]')).toContainText('Zabıt Katibi');
  await expect(page.locator('[data-dk-maas-tbody] tr')).toHaveCount(5);
  await expect(page.locator('[data-dk-maas-panel]')).not.toContainText('NaN');

  // Emsale takılma örneğini yükle -> Bölüm 2 otomatik açılmalı
  await page.locator('[data-dk-ornek="emsal"]').click();
  await expect(page.locator('[data-dk-bolum="2"]')).toHaveAttribute('open', '');
  await expect(page.locator('[data-dk-emsal-panel]')).toBeVisible();
  await expect(page.locator('[data-dk-emsal-rozet]')).toContainText('Emsale takıldı');
  await expect(page.locator('[data-dk-emsal-askerlik]')).toBeVisible();
  await expect(page.locator('[data-dk-derece]')).toHaveText('4 / 2');

  // Gelecek terfi filtresi
  await page.locator('[data-dk-takvim-sekme="gelecek"]').click();
  await expect(page.locator('[data-dk-takvim-tbody] tr').first()).toContainText('Gelecek');

  // Masaüstü ve mobil (390px) taşma kontrolü
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

  expect(errors).toEqual([]);
});

test('4/B geçişi, ilave 1 derece tek seferlik şartı, 7537 Geçici m. 52 ve öneri motoru doğru çalışır', () => {
  // 1. İlave 1 derece mükerrer yasağı: 1990-01-01 başlayan yalnızca 458 KHK (1991-09-22) alır; once-aldi hiç almaz
  const eski = hesaplaDereceKademe({
    ogrenim: 'yuksek-4',
    baslamaTarihi: '1990-01-01',
    hesapTarihi: '2026-12-01',
    birDerece: 'otomatik',
  });
  expect(eski.birDereceTarihi).toBe('1991-09-22');
  expect(eski.ilaveDereceKanunu?.kod).toBe('458');

  const mukerrer = hesaplaDereceKademe({
    ogrenim: 'yuksek-4',
    baslamaTarihi: '1990-01-01',
    hesapTarihi: '2026-12-01',
    birDerece: 'once-aldi',
  });
  expect(mukerrer.birDereceTarihi).toBeNull();

  // 2. 2014 4/B -> 2023 7433 kadro: 15.01.2016 kapsam dışı, 7537 Geçici m. 52 (8 yıl) uygulanır
  const gecis7433 = hesaplaDereceKademe({
    calismaTuru: 'sozlesmeli-kadro',
    sozlesmeliBaslamaTarihi: '2014-06-01',
    baslamaTarihi: '2023-03-01',
    hesapTarihi: '2026-12-01',
    kadroyaGecisDayanagi: '7433',
    ogrenim: 'yuksek-4',
  });
  expect(gecis7433.hata).toBeNull();
  expect(gecis7433.birDereceTarihi).toBeNull();
  expect(gecis7433.kadroyaGecisOzeti?.ilaveDereceDurumu).toBe('sozlesmeli-kapsam-disi');
  expect(gecis7433.kadroyaGecisOzeti?.gecici52Uygulandi).toBe(true);
  expect(gecis7433.disiplinKademesi).toBe(1);

  // 3. 2012 4/B -> 2013 6495 kadro -> 15.01.2016 TİS ilave 1 derece alır
  const gecis6495 = hesaplaDereceKademe({
    calismaTuru: 'sozlesmeli-kadro',
    sozlesmeliBaslamaTarihi: '2012-06-01',
    baslamaTarihi: '2013-09-01',
    hesapTarihi: '2026-12-01',
    kadroyaGecisDayanagi: '6495',
    ogrenim: 'yuksek-4',
  });
  expect(gecis6495.birDereceTarihi).toBe('2016-01-15');
  expect(gecis6495.kadroyaGecisOzeti?.ilaveDereceDurumu).toBe('uygulandi');
  expect(gecis6495.derece).toBe(3);
  expect(gecis6495.kademe).toBe(1);

  // 4. Öneriler motoru: Lise mezunu ve Öğretmen önerileri aylık/yıllık katkıyla döner
  const k = maasKatsayilari(donem, 'maas');
  const zk = secenekler.unvanlar.find(u => u.ad === 'Zabıt Katibi')!;
  const ogretmenUnvan = secenekler.unvanlar.find(u => u.ad === 'Öğretmen')!;

  const liseGirdi = {
    calismaTuru: 'kadrolu' as const,
    ogrenim: 'lise',
    baslamaTarihi: '2016-09-01',
    hesapTarihi: '2026-12-01',
  };
  const liseSonuc = hesaplaDereceKademe(liseGirdi);
  const liseOneri = hesaplaYukseltmeOnerileri(liseGirdi, liseSonuc, {
    donemBaslangic: donem.baslangic,
    unvanKod: zk.kod,
    unvanAd: zk.ad,
    mezuniyet: 2,
    kanun: 5510,
    gorevYeri: 'buyuksehir',
    k,
    p: parametreler,
    dereceler,
  });
  const lisansAdim = liseOneri.find(o => o.id === 'lisans')!;
  expect(lisansAdim).toBeTruthy();
  expect(lisansAdim.yeniTavan).toBe(1);
  expect(lisansAdim.aylikKatki!).toBeGreaterThan(0);
  expect(lisansAdim.yillikKatki).toBe(Math.round(lisansAdim.aylikKatki! * 12 * 100) / 100);

  const ogrGirdi = {
    calismaTuru: 'kadrolu' as const,
    ogrenim: 'yuksek-4',
    meslek: 'ogretmen',
    ogretmenKariyer: 'yok' as const,
    baslamaTarihi: '2015-09-01',
    hesapTarihi: '2026-12-01',
  };
  const ogrSonuc = hesaplaDereceKademe(ogrGirdi);
  const ogrOneri = hesaplaYukseltmeOnerileri(ogrGirdi, ogrSonuc, {
    donemBaslangic: donem.baslangic,
    unvanKod: ogretmenUnvan.kod,
    unvanAd: ogretmenUnvan.ad,
    mezuniyet: 1,
    kanun: 5510,
    gorevYeri: 'buyuksehir',
    k,
    p: parametreler,
    dereceler,
  });
  expect(ogrOneri.some(o => o.id === 'uzman-ogretmen' && (o.aylikKatki ?? 0) > 0)).toBe(true);
  expect(ogrOneri.some(o => o.id === 'bas-ogretmen' && (o.aylikKatki ?? 0) > 0)).toBe(true);
});

test('derece-kademe tanıtım ve sözleşmeliden kadroya geçiş haberleri görselle ve hesap linkiyle açılır', async ({ page }) => {
  await page.goto('/derece-kademe-hesaplama-araci-emsale-takilma-ve-maas-farki-yayinda/');
  await expect(page.locator('article.article h1')).toContainText('Derece ve Kademe Hesaplama Aracı Yayında');
  const img = page.locator('article.article .article__gorsel img');
  await expect(img).toBeVisible();
  const w = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
  expect(w).toBeGreaterThan(0);
  await expect(page.locator('article.article a[href="/derece-kademe-hesaplama/"]').first()).toBeVisible();

  await page.goto('/sozlesmeliden-kadroya-gecis-derece-kademe-hesaplama-ornegi/');
  await expect(page.locator('article.article h1')).toContainText('Sözleşmeliden Kadroya Geçişte Derece ve Kademe Hesabı');
  const img2 = page.locator('article.article .article__gorsel img');
  await expect(img2).toBeVisible();
  expect(await img2.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('article.article a[href^="/derece-kademe-hesaplama/"]').first()).toBeVisible();
});
