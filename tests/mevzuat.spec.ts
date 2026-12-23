import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { test, expect, type Page } from '@playwright/test';

async function metinVurgusuKaplandi(page: Page, maddeId: string, ifade: string) {
  return page.evaluate(
    ({ maddeId, ifade }) => {
      const kok = document.querySelector(maddeId);
      if (!kok) return { bulundu: false, eksik: [] as string[] };
      const yuruyucu = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
      let metin = '';
      const araliklar: Array<[number, number]> = [];
      let dugum: Node | null;
      while ((dugum = yuruyucu.nextNode())) {
        const parca = dugum.textContent ?? '';
        const bas = metin.length;
        metin += parca;
        let ust: Node | null = dugum.parentNode;
        while (ust && ust !== kok) {
          if (ust.nodeName === 'MARK') {
            araliklar.push([bas, bas + parca.length]);
            break;
          }
          ust = ust.parentNode;
        }
      }
      const baslangic = metin.indexOf(ifade);
      if (baslangic < 0) return { bulundu: false, eksik: [] as string[] };
      const eksik: string[] = [];
      for (let i = baslangic; i < baslangic + ifade.length; i++) {
        if (/\s/.test(metin[i])) continue;
        if (!araliklar.some(([a, b]) => i >= a && i < b)) eksik.push(metin[i]);
      }
      return { bulundu: true, eksik };
    },
    { maddeId, ifade },
  );
}

test('mini mevzuat okuyucu, pratik seçici, vurgular, hover kartı, favoriler, gerekçe/kıyaslama ve çevrimdışı sürüm çalışır', async ({ page }) => {
  await page.goto('/mevzuat/');
  await expect(page.locator('h1')).toContainText('Ceza Mevzuatı');
  await expect(page.locator('#mev-kanun-sec option')).toHaveCount(18);
  await expect(page.locator('.mev-kanun-tab')).toHaveCount(6);

  // Yatay scroll olmadan pratik kanun seçici ve dizin çalışır
  const selectBox = await page.getByRole('combobox', { name: 'Kanun:' }).boundingBox();
  expect(selectBox?.width ?? 0).toBeGreaterThan(150);

  // TCK m. 86: atlama, rozetler, vurgular, kalın numaralar, iki yana yaslı tam genişlik ve kıyaslama
  await page.locator('[data-mev-madde-input]').fill('86');
  await page.locator('[data-mev-atla-form] button[type="submit"]').click();
  const m86 = page.locator('#m86');
  await expect(m86).toBeVisible();
  await expect(m86).toContainText('Uzlaşma');
  await expect(m86).toContainText('Basit Yargılama');
  await expect(m86).toContainText('(2) numaralı fıkra');
  await expect(m86.locator('.mev-v--ceza').first()).toContainText('yıl');
  await expect(m86.locator('.mev-v--sikayet').first()).toContainText('şikâyeti üzerine');
  await expect(m86.locator('.mev-v--artirim').first()).toContainText('yarı oranında');
  await expect(m86.locator('.mev-numara').first()).toContainText('Madde 86');

  // Paragraflar max-width: 65ch sınırlamasına takılmadan iki yana yaslanır
  const pStyle = await m86.locator('.mev-p').first().evaluate((el) => {
    const cs = getComputedStyle(el);
    return { align: cs.textAlign, maxWidth: cs.maxWidth };
  });
  expect(pStyle.align).toBe('justify');
  expect(pStyle.maxWidth).toBe('none');

  // Kalıcı bağlantı (#) butonu hash günceller ve görsel onay verir
  await m86.locator('[data-mev-baglanti]').click();
  await expect(m86.locator('[data-mev-baglanti]')).toHaveText('# ✓');
  expect(page.url()).toContain('#m86');

  // Sık kullanılanlara ekleme ve filtreleme çalışır
  await m86.locator('[data-mev-favori]').click();
  await expect(m86.locator('[data-mev-favori]')).toHaveText('★');
  await page.locator('[data-mev-filtre="favori"]').click();
  await expect(page.locator('[data-mev-madde]:visible')).toHaveCount(1);
  await expect(m86).toBeVisible();

  // Usul süzgeci seçilince resmî tam listeye götüren bağlantı görünür
  const basitTamListe = page.locator('[data-mev-tam-liste="basit"]');
  await expect(basitTamListe).toBeHidden();
  await page.locator('[data-mev-filtre="basit"]').click();
  await expect(basitTamListe).toBeVisible();
  await expect(basitTamListe.locator('a')).toHaveAttribute('href', '/alternatif-cozum-suclari/?usul=basit');
  await expect(basitTamListe).toContainText('527 kayıt');
  await page.locator('[data-mev-filtre="uzlasma"]').click();
  await expect(basitTamListe).toBeHidden();
  await expect(page.locator('[data-mev-tam-liste="uzlasma"]')).toBeVisible();
  await page.locator('[data-mev-filtre="hepsi"]').click();
  await expect(page.locator('[data-mev-tam-liste]:visible')).toHaveCount(0);

  // Gerekçe ve eski metinle kelime kıyaslaması açılır
  const tarihceBtn = m86.locator('.mev-ek-detay summary');
  await expect(tarihceBtn).toBeVisible();
  await tarihceBtn.click();
  await expect(m86.locator('.mev-ek-detay')).toContainText('Gerekçe');
  await expect(m86.locator('.mev-kiyas-diff del').first()).toBeVisible();

  // Atıf üzerine gelince CMK m. 253 önizleme kartı (hovercard) açılır
  const atifLink = m86.locator('[data-mev-atif="5271:m253"]').first();
  await m86.locator('.mev-usul-rozet').filter({ has: page.locator('[data-mev-atif="5271:m253"]') }).first().locator('summary').hover();
  await atifLink.hover();
  const hoverKart = page.locator('#mev-atif-kart');
  await expect(hoverKart).toBeVisible();
  await expect(hoverKart).toContainText('Uzlaştırma');

  // Elle mevzuat yapıştırma ve Arabuluculuk rozeti düzenleme modalı çalışır
  await page.locator('[data-mev-ekle-ac]').click();
  const dialog = page.locator('[data-mev-ekle-dialog]');
  await expect(dialog).toBeVisible();
  await page.locator('[data-mev-cek-no]').fill('9991');
  await page.locator('[data-mev-cek-ad]').fill('Deneme Kanunu');
  await page.locator('.mev-yapistir-detay summary').click();
  await page.locator('[data-mev-yapistir-metin]').fill('Madde 1 – (1) Deneme metnidir.\n\nMadde 2 – (1) Arabuluculuk kapsamındadır.');
  await page.locator('[data-mev-yapistir-uygula]').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('#m1')).toBeVisible();

  await page.locator('#m1 [data-mev-duzenle]').click();
  await expect(dialog).toBeVisible();
  await page.locator('input[data-mev-duz-tur][value="arabuluculuk"]').check();
  await page.locator('[data-mev-duzenle-form] button[type="submit"]').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('#m1')).toContainText('Arabuluculuk');

  // Ana TCK görünümüne dönüp Seri Muhakeme filtresini (9 madde) doğrula
  await page.goto('/mevzuat/5237/');
  await page.locator('[data-mev-filtre="seri"]').click();
  await expect(page.locator('[data-mev-madde]:visible')).toHaveCount(9);
  await expect(page.locator('#m179')).toContainText('Seri Muhakeme');
  const seriTamListe = page.locator('[data-mev-tam-liste="seri"]');
  await expect(seriTamListe).toBeVisible();
  await expect(seriTamListe.locator('a')).toHaveAttribute('href', '/alternatif-cozum-suclari/?usul=seri');
  await expect(seriTamListe).toContainText('20 kayıt');

  // CMK 5271 sayfası ve surum.json uç noktası çalışır
  const surumYaniti = await page.request.get('/mevzuat/surum.json');
  expect(surumYaniti.status()).toBe(200);
  const surum = await surumYaniti.json();
  expect(surum.kanunlar).toHaveLength(18);
  expect(surum.indirmeUrl).toContain('657-ceza-mevzuati.html');

  // 5326 Kabahatler Kanunu dizininde yatay scroll olmaz, mobil 375px taşma olmaz
  await page.goto('/mevzuat/5326/#m1');
  const dizinTasma = await page.locator('.mev-agac-ic').evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(dizinTasma).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/mevzuat/5271/');
  await expect(page.locator('#m250')).toContainText('Seri muhakeme');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

  // Mobilde tam liste bağlantısı taşmadan görünür
  await page.goto('/mevzuat/5237/');
  await page.locator('[data-mev-filtre="basit"]').click();
  await expect(page.locator('[data-mev-tam-liste="basit"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

  // Çevrimdışı tek dosya HTML sürümü: dizin araması, filtreler, vurgu/hover, güncelleme durumu ve imza
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route('**/mevzuat/surum.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(surum),
  }));
  await page.goto('/dosyalar/657-ceza-mevzuati.html');
  await expect(page.locator('[data-mev-kanun-sec] option:not([value^="ozel:"])')).toHaveCount(18);
  await expect(page.locator('.mev-kanun-tab')).toHaveCount(6);
  await expect(page.locator('.offline-imza')).toContainText('657.com.tr');
  await expect(page.locator('.offline-imza')).toContainText('Gökhan TAŞÇI - Sakarya Yazı İşleri Müdürü');

  // Dizin içi arama ve Uzlaşma / Basit Yargılama filtreleri
  await page.locator('[data-mev-dizin-ara]').fill('yaralama');
  await expect(page.locator('[data-mev-dizin-id="m86"]')).toBeVisible();
  await page.locator('[data-mev-dizin-ara]').fill('');
  await page.locator('[data-mev-madde-input]').fill('268');
  await page.locator('[data-mev-madde-input]').press('Enter');
  await expect(page.locator('#m268')).toContainText('Seri Muhakeme');
  await page.locator('[data-mev-filtre="uzlasma"]').click();
  await expect(page.locator('#m86')).toBeVisible();
  await page.locator('[data-mev-filtre="hepsi"]').click();

  // Güncellemeleri Kontrol Et progress/banner bildirimini doğrula
  await page.locator('[data-mev-tek-guncelle]').click();
  await expect(page.locator('[data-mev-tek-durum]')).toContainText('Gömülü kanun metinleri güncel');
  await page.getByText('Paketteki tüm kanunlarda ara', { exact: true }).click();
  await page.locator('#mev-tek-sorgu').fill('uzlaştırma');
  await page.locator('#mev-tek-sorgu').press('Enter');
  await page.locator('[data-mev-tek-ara-sonuc] a[href="/mevzuat/5271/#m253"]').click();
  await expect(page.locator('[data-mevzuat]')).toHaveAttribute('data-kanun-no', '5271');
  await expect(page).toHaveURL(/#5271:m253$/);
});

test('vurgular varsayılan açık, anında kapanır; m.188 ceza ifadeleri işaretlenir', async ({ page }) => {
  await page.goto('/mevzuat/5237/#m188');
  const okuyucu = page.locator('[data-mevzuat]');
  const vurguBtn = page.locator('[data-mev-vurgular]');
  const m188 = page.locator('#m188');
  const ilkMark = m188.locator('mark').first();

  await expect(okuyucu).toHaveAttribute('data-vurgu', 'acik');
  await expect(vurguBtn).toContainText('Açık');
  await expect(m188.locator('.mev-madde__govde')).toContainText(
    'on yıldan az olmamak üzere hapis ve bin günden yirmibin güne kadar',
  );

  // İstenen üç uzun ifade, bağlaç ve noktalama dışında mark içinde kalır.
  for (const ifade of [
    'on yıldan az olmamak üzere hapis ve bin günden yirmibin güne kadar',
    'yarısına kadar indirilebilir.',
    'sekiz yıldan az olmamak üzere hapis ve bin günden yirmibin güne kadar',
  ]) {
    const kaplama = await metinVurgusuKaplandi(page, '#m188', ifade);
    expect(kaplama.bulundu).toBe(true);
    const eksik = kaplama.eksik.join('').replace(/[^\p{L}\p{N}]/gu, '');
    expect(eksik).toMatch(ifade.includes(' hapis ve ') ? /^(?:ve)?$/ : /^$/);
  }
  const markMetinleri = await m188.locator('mark').allTextContents();
  expect(markMetinleri.some((t) => t.includes('on yıldan az olmamak üzere hapis'))).toBe(true);
  expect(markMetinleri.some((t) => t.includes('bin günden yirmibin güne kadar'))).toBe(true);
  expect(markMetinleri.some((t) => t.includes('yarısına kadar indirilebilir'))).toBe(true);
  expect(markMetinleri.some((t) => t.includes('sekiz yıldan az olmamak üzere hapis'))).toBe(true);

  // Vurgu, sayfa yenilenmeden kapanır ve tercih kalıcıdır.
  const acikArka = await ilkMark.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(acikArka).not.toBe('rgba(0, 0, 0, 0)');
  await vurguBtn.click();
  await expect(okuyucu).toHaveAttribute('data-vurgu', 'kapali');
  await expect(vurguBtn).toContainText('Kapalı');
  await expect
    .poll(async () => ilkMark.evaluate((el) => getComputedStyle(el).backgroundColor))
    .toBe('rgba(0, 0, 0, 0)');
  await expect
    .poll(async () => ilkMark.evaluate((el) => getComputedStyle(el).borderBottomWidth))
    .toBe('0px');

  await page.reload();
  await expect(okuyucu).toHaveAttribute('data-vurgu', 'kapali');
  await expect(vurguBtn).toContainText('Kapalı');
  await vurguBtn.click();
  await expect(okuyucu).toHaveAttribute('data-vurgu', 'acik');
  await expect
    .poll(async () => ilkMark.evaluate((el) => getComputedStyle(el).backgroundColor))
    .not.toBe('rgba(0, 0, 0, 0)');
});

test('vurgu rengi, biçimi ve tür görünürlüğü webde ve tek dosyada kalıcıdır', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const cevrimdisi of [false, true]) {
    if (cevrimdisi) await page.context().setOffline(true);
    await page.goto(cevrimdisi
      ? pathToFileURL(`${process.cwd()}/public/dosyalar/657-ceza-mevzuati.html`).href + '#5237:m29'
      : '/mevzuat/5237/#m29');
    const kok = page.locator('[data-mevzuat]');
    const ayar = kok.locator('[data-mev-vurgu-ayar]');
    const ceza = kok.locator('#m29 mark.mev-v--ceza').first();
    const indirim = kok.locator('#m29 mark.mev-v--indirim').first();
    await expect(ceza).toHaveCSS('border-bottom-width', '0px');
    await ayar.locator('summary').click();
    await ayar.locator('[data-mev-vurgu-bicim-sec]').selectOption('cizgi');
    await ayar.locator('[data-mev-vurgu-renk="ceza"]').fill('#0055aa');
    await expect(kok).toHaveCSS('--mev-v-renk-ceza', '#0055aa');
    await expect(ceza).toHaveCSS('border-bottom-width', '1px');
    await ayar.locator('[data-mev-vurgu-etkin="ceza"]').uncheck();
    await expect(ceza).toHaveCSS('border-bottom-width', '0px');
    await expect(ceza).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(indirim).toHaveCSS('border-bottom-width', '1px');

    await page.reload();
    await expect(kok).toHaveAttribute('data-vurgu-bicim', 'cizgi');
    await expect(kok).toHaveAttribute('data-vurgu-devre-disi', 'ceza');
    await ayar.locator('summary').click();
    await expect(ayar.locator('[data-mev-vurgu-renk="ceza"]')).toHaveValue('#0055aa');
    await ayar.locator('[data-mev-vurgu-sifirla]').click();
    await expect(kok).toHaveAttribute('data-vurgu-bicim', 'dolgu');
    await expect(kok).toHaveAttribute('data-vurgu-devre-disi', '');
    await expect(ceza).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  }
});

test('süre, oran ve para ifadeleri otomatik vurgulanır; indirim eylemi tam boyanır', async ({ page }) => {
  await page.goto('/mevzuat/5237/#m191');

  const kaplama = async (maddeId: string, ifade: string) => {
    const sonuc = await metinVurgusuKaplandi(page, maddeId, ifade);
    expect(sonuc.bulundu, `${maddeId} içinde bulunamadı: ${ifade}`).toBe(true);
    // Kelimenin bir parçası (ör. "indirilir" içindeki "ir") mark dışında kalmamalı.
    expect(sonuc.eksik.join('')).not.toMatch(/[\p{L}\p{N}]/u);
  };

  // m.191: sıklık ve süre yazımları
  for (const ifade of ['altışar aylık sürelerle', 'en fazla iki yıl', 'yılda en az iki defa']) {
    await kaplama('#m191', ifade);
  }
  // m.62: süre + hapis cezası ve kesirli indirim
  for (const ifade of ['yirmibeş yıl hapis cezası', 'altıda birine kadarı']) {
    await kaplama('#m62', ifade);
  }
  // m.51: süre eşikleri ve dağıtım eki ("üçer aylık")
  for (const ifade of [
    'iki yıl',
    'üç yıldır',
    'üç aydan fazla hapis cezasına',
    'bir yıldan az, üç yıldan fazla',
    'üçer aylık sürelerle',
  ]) {
    await kaplama('#m51', ifade);
  }
  // m.93: kesir aralığı ve cezasızlık
  for (const ifade of ['dörtte birden yarısına kadarı indirilir', 'cezaya hükmolunmaz']) {
    await kaplama('#m93', ifade);
  }
  // m.211: "yarısı oranında indirilir" ifadesinin tamamı indirim renginde.
  await kaplama('#m211', 'yarısı oranında indirilir');

  // Yeni vurgu türleri gerçekten renkli ve efsanede görünür.
  const ilkSure = page.locator('#m191 .mev-v--sure').filter({ hasText: 'iki yıl' }).first();
  const ilkOran = page.locator('#m188 .mev-v--oran').filter({ hasText: 'yarı oranında' }).first();
  await expect(ilkSure).toBeVisible();
  await expect(ilkOran).toBeVisible();
  const sureArka = await ilkSure.evaluate((el) => getComputedStyle(el).backgroundColor);
  const oranArka = await ilkOran.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(sureArka).not.toBe('rgba(0, 0, 0, 0)');
  expect(oranArka).not.toBe('rgba(0, 0, 0, 0)');
  await expect(page.locator('.mev-v-ornek')).toHaveCount(7);
  await expect(page.locator('.mev-v-ornek.mev-v--sure')).toContainText('Süre');
  await expect(page.locator('.mev-v-ornek.mev-v--oran')).toContainText('Oran');
});

test('web ve çevrimdışı mevzuat, süre, para cezası ve oranları aynı biçimde vurgular', async ({ page }) => {
  const ornekler = [
    ['5237', 'm52', 'para', 'En az yüz ve en fazla beşyüz Türk Lirası'],
    ['5237', 'm52', 'para', 'bir gün karşılığı'],
    ['5237', 'm80', 'para', 'onbin güne kadar adlî para cezası'],
    ['5237', 'm188', 'para', 'bin günden yirmibin güne kadar adlî para cezası'],
    ['5237', 'm188', 'sure', 'iki yüz metreden yakın mesafe'],
    ['5237', 'm89', 'artirim', 'yarısı oranında artırılır'],
    ['5237', 'm211', 'indirim', 'yarısı oranında indirilir'],
    ['5271', 'm173', 'sure', 'iki hafta'],
    ['5275', 'm108', 'sure', 'otuzdokuz yılının'],
    ['5326', 'm17', 'indirim', 'cezadan %25 oranında indirim yapılır'],
    ['5651', 'm3', 'para', 'iki bin Türk lirasından elli bin Türk lirasına kadar idarî para cezası'],
    ['6284', 'm3', 'sure', 'ilk işgünü'],
  ];
  for (const kanun of new Set(ornekler.map(([no]) => no))) {
    const kanunOrnekleri = ornekler.filter(([no]) => no === kanun);
    for (const cevrimdisi of [false, true]) {
      await page.goto(cevrimdisi ? '/dosyalar/657-ceza-mevzuati.html' : `/mevzuat/${kanun}/`);
      if (cevrimdisi) {
        await page.locator('[data-mev-kanun-sec]').selectOption(kanun);
        await expect(page.locator('[data-mevzuat]')).toHaveAttribute('data-kanun-no', kanun);
      }
      for (const [, madde, tip, ifade] of kanunOrnekleri) {
        const vurgular = await page.locator(`#${madde} mark.mev-v--${tip}`).allTextContents();
        expect(vurgular, `${cevrimdisi ? 'Çevrimdışı' : 'Web'} ${kanun}/${madde}`).toContain(ifade);
      }
    }
  }
});

test('madde başlığı tam genişlikte, hızlı eylemler kanun sekmeleriyle aynı yükseklikte', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/mevzuat/5237/');

  const baslik = page.locator('#m188 h3');
  const baslikOlcu = await baslik.evaluate((el) => {
    const cs = getComputedStyle(el);
    const kutu = el.getBoundingClientRect();
    return { maxWidth: cs.maxWidth, yuksek: kutu.height, genislik: kutu.width };
  });
  expect(baslikOlcu.maxWidth).toBe('none');
  expect(baslikOlcu.yuksek).toBeLessThan(30);
  expect(baslikOlcu.genislik).toBeGreaterThan(700);
  await expect(baslik).toContainText('Uyuşturucu veya uyarıcı madde imal ve ticareti');

  const olcu = async (secici: string) => {
    const kutu = await page.locator(secici).first().boundingBox();
    return kutu?.height ?? 0;
  };
  const sekmeYuksekligi = await olcu('.mev-kanun-tab');
  expect(sekmeYuksekligi).toBeGreaterThan(20);
  expect(Math.abs((await olcu('[data-mev-ekle-ac]')) - sekmeYuksekligi)).toBeLessThanOrEqual(1);
  expect(Math.abs((await olcu('[data-mev-vurgular]')) - sekmeYuksekligi)).toBeLessThanOrEqual(1);
});

test('mevzuat.gov.tr HTML yapıştırması başlıkları, fıkraları ve bentleri doğru ayrıştırır', async ({ page }, testInfo) => {
  await page.goto('/mevzuat/');
  await page.locator('[data-mev-ekle-ac]').click();
  const dialog = page.locator('[data-mev-ekle-dialog]');
  await expect(dialog).toBeVisible();
  await page.locator('.mev-yapistir-detay summary').click();
  await page.locator('[data-mev-yapistir-metin]').fill(`
    <div id="section-to-print">
      <h1>HUKUK MUHAKEMELERİ KANUNU</h1>
      <table>
        <tr><td>Kanun Numarası</td><td>6100</td></tr>
        <tr><td>Kabul Tarihi</td><td>12/1/2011</td></tr>
        <tr><td>Yayımlandığı Resmî Gazete</td><td>Tarih: 4/2/2011</td><td>Sayı: 27836</td></tr>
      </table>
      <p><strong>BİRİNCİ BÖLÜM</strong></p>
      <p class="MsoNormal" align="center"><b><span>BİRİNCİ BÖLÜM</span></b></p>
      <p class="MsoNormal" align="center"><b><span>Görev, Yetki ve Yargı Yeri Belirlenmesi</span></b></p>
      <p class="MsoNormal"><b><span>Görevin belirlenmesi ve niteliği</span></b></p>
      <p class="MsoNormal"><b><span>MADDE 1- </span></b><span>(1) Mahkemelerin görevi, ancak kanunla düzenlenir. Göreve ilişkin kurallar, kamu düzenindendir.</span></p>
      <p class="MsoNormal"><span>(2) İkinci fıkra metni burada yer alır.</span></p>
      <p class="MsoNormal"><b><span>Asliye hukuk mahkemelerinin görevi</span></b></p>
      <p class="MsoNormal"><b><span>MADDE 2- </span></b><span>(1) Dava konusunun değer ve miktarına bakılmaksızın asliye hukuk mahkemesi görevlidir.</span></p>
    </div>
  `);
  await page.locator('[data-mev-yapistir-uygula]').click();
  await expect(dialog).toBeHidden();

  await expect(page.locator('.mev-kunye h2')).toHaveText('6100 sayılı Hukuk Muhakemeleri Kanunu');
  await expect(page.locator('.mev-kunye h2')).not.toContainText('6100 sayılı 6100 sayılı');
  await expect(page.locator('[data-mev-kunye-kabul]')).toHaveText('12/1/2011');
  await expect(page.locator('[data-mev-kunye-rg]')).toHaveText('4/2/2011 · Sayı 27836');
  await expect(page.locator('[data-mev-kunye-surum]')).toHaveText('İçe aktarılan metin');
  await expect(page.locator('#m1 .mev-madde__baslik')).toHaveCSS('display', 'flex');
  await expect(page.locator('#m1 .mev-madde__govde')).toHaveCSS('display', 'grid');
  await expect(page.locator('#m1 .mev-madde__kapsam')).toContainText('BİRİNCİ BÖLÜM');
  await expect(page.locator('#m1 h3')).toContainText('Madde 1 · Görevin belirlenmesi ve niteliği');
  await expect(page.locator('#m2 h3')).toContainText('Madde 2 · Asliye hukuk mahkemelerinin görevi');
  const m1Fikralar = await page.locator('#m1 .mev-madde__govde p').allTextContents();
  expect(m1Fikralar).toHaveLength(2);
  expect(m1Fikralar[0]).toContain('(1) Mahkemelerin görevi');
  expect(m1Fikralar[1]).toContain('(2) İkinci fıkra metni');
  await expect(page.locator('[data-mev-durum]')).toContainText('2 madde');

  // Tek dosya indirme, tarayıcıya eklenen kanunu da içerecek şekilde güncel paket üretir.
  const paketBekle = page.waitForEvent('download');
  await page.locator('[data-mev-offline-indir]').click();
  const paketIndirme = await paketBekle;
  expect(paketIndirme.suggestedFilename()).toBe('657-ceza-mevzuati.html');
  const paketYolu = testInfo.outputPath('657-ceza-mevzuati.html');
  await paketIndirme.saveAs(paketYolu);
  const paketHtml = readFileSync(paketYolu, 'utf8');
  expect(paketHtml).toContain('<!DOCTYPE html>');
  const veriEslesme = /<script[^>]*id="mev-data"[^>]*>([\s\S]*?)<\/script>/.exec(paketHtml);
  expect(veriEslesme).toBeTruthy();
  const paket = JSON.parse(veriEslesme![1]) as {
    kanunlar: Array<{ no: string }>;
    ozel: { kanunlar: Record<string, { maddeler: Array<{ id: string; baslik: string }> }> };
  };
  const eklenen = paket.ozel.kanunlar['6100'];
  expect(eklenen).toBeTruthy();
  expect(eklenen!.maddeler).toHaveLength(2);
  expect(eklenen!.maddeler[0].baslik).toContain('Görevin belirlenmesi');
  expect(paket.kanunlar.length).toBe(18);
  await expect(page.locator('[data-mev-toast]')).toContainText('tek dosya olarak indirildi');

  await page.context().setOffline(true);
  const yerel = await page.context().newPage();
  await yerel.goto(pathToFileURL(paketYolu).href);
  await yerel.locator('[data-mev-kanun-sec]').selectOption('ozel:6100');
  await expect(yerel.locator('#m2 h3')).toContainText('Asliye hukuk mahkemelerinin görevi');
  await yerel.locator('[data-mev-kanun-sec]').selectOption('5271');
  await expect(yerel.locator('[data-mevzuat]')).toHaveAttribute('data-kanun-no', '5271');
  const gorsel = yerel.waitForEvent('download');
  await yerel.locator('#m250 [data-mev-foto-indir]').click();
  expect((await gorsel).suggestedFilename()).toBe('657-mevzuat-5271-m250.png');
});

test('resmî çekim kısa kanun adını okur ve numara ile künyeyi korur', async ({ page }) => {
  await page.route('**/_657-servis/api/mevzuat/cek?no=4857&*', (route) => route.fulfill({
    json: { html: `
      <p>İŞ KANUNU</p>
      <p>Kanun Numarası : 4857</p>
      <p>Kabul Tarihi : 22/5/2003</p>
      <p>Yayımlandığı Resmî Gazete : Tarih: 10/6/2003 Sayı: 25134</p>
      <p>Amaç ve kapsam</p>
      <p>Madde 1 - Bu Kanunun amacı işverenler ile işçilerin çalışma şartlarını düzenlemektir.</p>` },
  }));
  await page.goto('/mevzuat/');
  await page.locator('[data-mev-ekle-ac]').click();
  await page.locator('[data-mev-cek-no]').fill('4857');
  await page.locator('[data-mev-cek-btn]').click();
  await expect(page.locator('.mev-kunye h2')).toHaveText('4857 sayılı İş Kanunu');
  await expect(page.locator('[data-mev-kunye-rg]')).toHaveText('10/6/2003 · Sayı 25134');
  await expect(page.locator('#m1 h3')).toContainText('Amaç ve kapsam');
  await expect(page.locator('[data-mev-durum]')).toContainText('Kaynak: mevzuat.gov.tr.');
});

test('resmî çekim başarısızsa mevcut mevzuat arşivi tarih ve kapsamıyla açılır', async ({ page }) => {
  await page.route('**/_657-servis/api/mevzuat/cek?*', (route) => route.fulfill({
    status: 404, contentType: 'text/html', body: '<h1>Not Found</h1>',
  }));
  await page.goto('/mevzuat/');
  await page.locator('[data-mev-ekle-ac]').click();
  await page.locator('[data-mev-cek-no]').fill('6100');
  await page.locator('[data-mev-cek-btn]').click();
  await expect(page.locator('.mev-kunye h2')).toContainText('Hukuk Muhakemeleri Kanunu (Ek-2/D kapsamındaki kısım/bölümler)');
  await expect(page.locator('[data-mev-kunye-surum]')).toContainText('Arşiv');
  await expect(page.locator('[data-mev-durum]')).toContainText('güncelliğini resmî metinden kontrol edin');
  await expect(page.locator('#m1 .mev-madde__govde')).toContainText('Mahkemelerin görevi');
});

test('yüzen panel küçültülür, taşınır; madde araması fıkra ve bendi hedefler; görsel indirme çalışır', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'ClipboardItem', { value: undefined, configurable: true });
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/mevzuat/5237/');

  // 188/3 fıkrasını, ardından 235/3-a bendini geçici olarak vurgulayıp kaydırır.
  const atlaInput = page.locator('[data-mev-madde-input]');
  await atlaInput.fill('188/3');
  await page.locator('[data-mev-atla-form] button[type="submit"]').click();
  const hedefFikra = page.locator('#m188 .mev-madde__govde p.mev-atla-hedef');
  await expect(hedefFikra).toHaveCount(1);
  await expect(hedefFikra).toContainText('(3) Uyuşturucu veya uyarıcı maddeleri');
  expect(page.url()).toContain('#m188');

  await atlaInput.fill('235/3-a');
  await page.locator('[data-mev-atla-form] button[type="submit"]').click();
  const hedefBent = page.locator('#m235 .mev-madde__govde p.mev-atla-hedef');
  await expect(hedefBent).toHaveCount(1);
  await expect(hedefBent).toContainText(/^a\) Cebir veya tehdit/);
  expect(page.url()).toContain('#m235');

  // Madde görseli PNG olarak iner (pano kapalıyken indirme yedeği).
  const m235 = page.locator('#m235');
  const fotoBtn = m235.locator('[data-mev-foto]');
  const indirmeBekle = page.waitForEvent('download');
  await fotoBtn.click();
  const indirme = await indirmeBekle;
  expect(indirme.suggestedFilename()).toBe('657-mevzuat-5237-m235.png');
  const dosyaYolu = await indirme.path();
  expect(dosyaYolu).toBeTruthy();
  const png = readFileSync(dosyaYolu!);
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect(png.readUInt32BE(16)).toBeGreaterThanOrEqual(1600);
  expect(png.length).toBeGreaterThan(20_000);
  await expect(page.locator('[data-mev-durum]')).toContainText('PNG olarak indirildi');
  await expect(page.locator('[data-mev-toast]')).toBeVisible();
  await expect(page.locator('[data-mev-toast]')).toContainText('PNG olarak indirildi');

  // Aşağı kaydırınca panel sağ kenarda yüzer; tutamaç görünür.
  await page.goto('/mevzuat/5237/');
  const ustKutu = page.locator('.mev-ust-kutu');
  await page.evaluate(() => window.scrollTo(0, 2400));
  await expect(ustKutu).toHaveClass(/mev-ust-kutu--yuzen/);
  const tutamac = page.locator('[data-mev-yuzen-tutamac]');
  await expect(tutamac).toBeVisible();
  const kucultBtn = page.locator('[data-mev-yuzen-kucult]');
  await expect(kucultBtn).toHaveText('−');
  const yuzenKutu = (await ustKutu.boundingBox())!;
  expect(yuzenKutu.x).toBeGreaterThan(900);
  expect(yuzenKutu.height).toBeGreaterThan(200);

  // Küçült / büyüt.
  await kucultBtn.click();
  await expect(ustKutu).toHaveClass(/mev-ust-kutu--kucuk/);
  await expect(kucultBtn).toHaveText('+');
  await expect(page.locator('.mev-arac-cubugu')).toBeHidden();
  const kucukKutu = (await ustKutu.boundingBox())!;
  expect(kucukKutu.height).toBeLessThan(60);
  await kucultBtn.click();
  await expect(ustKutu).not.toHaveClass(/mev-ust-kutu--kucuk/);
  await expect(kucultBtn).toHaveText('−');
  await expect(page.locator('.mev-arac-cubugu')).toBeVisible();
  expect((await ustKutu.boundingBox())!.height).toBeGreaterThan(200);

  // Tutamaçtan sürükle.
  const once = (await ustKutu.boundingBox())!;
  const tutamacKutu = (await tutamac.boundingBox())!;
  await page.mouse.move(tutamacKutu.x + tutamacKutu.width / 2, tutamacKutu.y + tutamacKutu.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    tutamacKutu.x + tutamacKutu.width / 2 - 260,
    tutamacKutu.y + tutamacKutu.height / 2 + 150,
    { steps: 6 },
  );
  await page.mouse.up();
  const sonra = (await ustKutu.boundingBox())!;
  expect(Math.abs(sonra.x - (once.x - 260))).toBeLessThanOrEqual(2);
  expect(Math.abs(sonra.y - (once.y + 150))).toBeLessThanOrEqual(2);
  const stil = await ustKutu.evaluate((el) => ({
    left: el.style.left,
    top: el.style.top,
    right: el.style.right,
    konum: getComputedStyle(el).position,
  }));
  expect(stil.konum).toBe('fixed');
  expect(stil.right).toBe('auto');

  // Yukarı dönünce panel yerine oturur, sürükleme konumu sıfırlanır.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(ustKutu).not.toHaveClass(/mev-ust-kutu--yuzen/);
  const sifir = await ustKutu.evaluate((el) => ({ left: el.style.left, top: el.style.top, right: el.style.right }));
  expect(sifir).toEqual({ left: '', top: '', right: '' });

  // Tekrar aşağı inince sürüklenen konum hatırlanır.
  await page.evaluate(() => window.scrollTo(0, 2600));
  await expect(ustKutu).toHaveClass(/mev-ust-kutu--yuzen/);
  await expect
    .poll(async () => {
      const b = await ustKutu.boundingBox();
      return { x: Math.round(b?.x ?? 0), y: Math.round(b?.y ?? 0) };
    })
    .toEqual({ x: Math.round(sonra.x), y: Math.round(sonra.y) });

  // Yenilemeden sonra da son konum korunur.
  await page.reload();
  await page.evaluate(() => window.scrollTo(0, 2600));
  await expect(ustKutu).toHaveClass(/mev-ust-kutu--yuzen/);
  await expect
    .poll(async () => {
      const b = await ustKutu.boundingBox();
      return { x: Math.round(b?.x ?? 0), y: Math.round(b?.y ?? 0) };
    })
    .toEqual({ x: Math.round(sonra.x), y: Math.round(sonra.y) });

  // Mobilde yüzen panel devreye girmez.
  await page.setViewportSize({ width: 375, height: 900 });
  await page.evaluate(() => window.scrollTo(0, 2400));
  await expect(ustKutu).not.toHaveClass(/mev-ust-kutu--yuzen/);
});

test('usul rozetleri geçici açılır ve PNG açık gerekçe ile rozet açıklamalarını içerir', async ({ page }) => {
  await page.goto('/mevzuat/5237/#m86');
  const madde = page.locator('#m86');
  const rozet = madde.locator('.mev-usul-rozet.mev-rozet--basit').first();
  const ozet = rozet.locator('summary');
  const not = rozet.locator('.mev-usul-rozet__not');
  await expect(ozet).toHaveText('Basit Yargılama');
  await expect(not).toBeHidden();
  await ozet.hover();
  await expect(not).toBeVisible();
  await not.hover();
  await expect(not).toBeVisible();
  await page.mouse.move(5, 5);
  await expect(not).toBeVisible();
  await expect(not).toBeHidden({ timeout: 2000 });
  await ozet.focus();
  await ozet.press('Enter');
  await expect(not).toBeVisible();
  await ozet.press('Escape');
  await expect(not).toBeHidden();

  const goruntuIndir = async (acikGerekce: boolean) => {
    await page.evaluate((acik) => {
      const gozlemci = new MutationObserver(() => {
        const sahne = document.querySelector('.mev-foto-sahne');
        if (!sahne) return;
        const acikRozetler = sahne.querySelectorAll('.mev-usul-rozet[open] .mev-usul-rozet__not');
        document.documentElement.dataset.mevPngTest = String(acikRozetler.length > 0
          && [...acikRozetler].every((el) => el.clientHeight > 0)
          && Boolean(sahne.querySelector('.mev-ek-detay[open] .mev-kiyas-diff')) === acik);
        gozlemci.disconnect();
      });
      gozlemci.observe(document.body, { childList: true });
    }, acikGerekce);
    const png = page.waitForEvent('download');
    await madde.locator('[data-mev-foto-indir]').click();
    const indirilen = await png;
    const dosya = await indirilen.path();
    await expect(page.locator('html')).toHaveAttribute('data-mev-png-test', 'true');
    return readFileSync(dosya!).readUInt32BE(20);
  };
  const kapaliYukseklik = await goruntuIndir(false);
  await madde.locator('.mev-ek-detay summary').click();
  await expect(madde.locator('.mev-kiyas-diff')).toBeVisible();
  expect(await goruntuIndir(true)).toBeGreaterThan(kapaliYukseklik);
  await expect(not).toBeHidden();
});

test('görsel kopyalanınca ve indirilince görünür bildirim çıkar', async ({ page }) => {
  await page.addInitScript(() => {
    class SahteClipboardItem {
      constructor(public parcalar: Record<string, Blob>) {}
    }
    Object.defineProperty(window, 'ClipboardItem', { value: SahteClipboardItem, configurable: true });
    Object.defineProperty(navigator, 'clipboard', {
      value: { write: async () => {}, writeText: async () => {} },
      configurable: true,
    });
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/mevzuat/5237/#m188');
  const m188 = page.locator('#m188');
  const toast = page.locator('[data-mev-toast]');

  await m188.locator('[data-mev-foto]').click();
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('panoya kopyalandı');
  await expect(toast).toContainText('↓');

  const indirmeBekle = page.waitForEvent('download');
  await m188.locator('[data-mev-foto-indir]').click();
  const indirme = await indirmeBekle;
  expect(indirme.suggestedFilename()).toBe('657-mevzuat-5237-m188.png');
  await expect(toast).toContainText('PNG olarak indirildi');
});
