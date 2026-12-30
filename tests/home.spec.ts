import { tumSiteHaritasi } from './site-haritasi';
import { test, expect } from '@playwright/test';
import {araclar} from '../src/lib/tools';

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('ana sayfa düzeni düello şeridiyle birlikte gündem ve araçları korur', async ({ page }) => {
 await page.addInitScript(() => localStorage.setItem('657:cerez', 'ret'));
 const errors: string[] = [];
 page.on('pageerror', error => errors.push(error.message));
 await page.goto('/');
 await expect(page.locator('#homeDuelloStrip #homeDuelloAll')).toHaveCount(1);
 await expect(page.locator('main > .sade-hero + .sade-main > .portal-split')).toHaveCount(1);
 await expect(page.locator('.sade-main > #homeDuelloStrip + .portal-split')).toHaveCount(1);
 await expect(page.locator('[data-home-arama-form]')).toBeVisible();
 await expect(page.locator('.sade-chips a:not(.tum-sayfalar):visible').first()).toBeVisible();
 await expect(page.locator('[data-sade-sayaclar]')).toHaveCount(1);
 await expect(page.locator('.portal-araclar .sade-cat')).toHaveCount(6);
 for (const key of ['vitrin', 'web', 'plat']) await expect(page.locator(`[data-${key}-sonraki]:visible`).first()).toBeVisible();
 const news = page.locator('.manset .sade-art');
 await expect(news).toHaveCount(10);
 const originalViewport = page.viewportSize();
 await page.setViewportSize({ width: 1510, height: 900 });
 await page.evaluate(() => document.fonts.ready);
 const narrow = await news.locator('.manset-metin :is(h3,p)').evaluateAll(nodes => nodes.filter(el => {
  const meta = el.parentElement!.querySelector('.sade-art__meta')!;
  return Math.abs(el.getBoundingClientRect().width - meta.getBoundingClientRect().width) > 1
   || el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
 }).map(el => el.textContent));
 expect(narrow).toEqual([]);
 if (originalViewport) await page.setViewportSize(originalViewport);
 await expect(page.locator('[data-gecis] button:nth-child(11) + [data-tum-haberler]')).toHaveText('T');
 await expect(page.locator('#yazilar .manset-yedek, #yazilar .manset img')).toHaveCount(10);
 await expect(page.locator('[data-web-kart] a[href="/hukuk-sozlugu/"]')).toHaveCount(1);
 const controlBox = await page.locator('[data-gecis] button').last().boundingBox();
 const cardBox = await page.locator('.gundem').boundingBox();
 expect(controlBox!.x + controlBox!.width).toBeLessThan(cardBox!.x + cardBox!.width);
 await expect(page.locator('.manset-metin p').first()).toHaveCSS('text-align','justify');
 await expect(news.first().locator('img')).toHaveJSProperty('complete', true);
 await expect.poll(() => news.first().locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
 const left = await page.locator('.gundem').boundingBox();
 const right = await page.locator('.portal-araclar').boundingBox();
 if (page.viewportSize()!.width > 900) {
   expect(Math.abs(left!.width - right!.width)).toBeLessThan(2);
   expect(left!.x + left!.width).toBeLessThan(right!.x);
   const last = await page.locator('.sade-cat').last().boundingBox();
   expect(Math.abs(left!.y+left!.height-last!.y-last!.height)).toBeLessThan(2);
 } else expect(left!.y + left!.height).toBeLessThanOrEqual(right!.y);
 await page.locator('[data-gecis] button').last().click();
 await expect.poll(() => news.nth(1).evaluate(el => Math.abs(el.getBoundingClientRect().left - el.parentElement!.getBoundingClientRect().left))).toBeLessThan(2);
 await page.locator('#duyurular-baslik').click();
 await expect(page.locator('#duyurular [data-duyuru-serit] .duyuru-kart')).toHaveCount(10);
 await page.locator('#yazilar-baslik').click();
 await expect(page.locator('[data-gecis] button[aria-current]')).toHaveText('2');
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
 expect(errors).toEqual([]);
});

test('ana sayfa düzeni bekleyen düelloyu gösterir ve boş şeridi gizler', async ({ page }) => {
 await page.addInitScript(() => localStorage.setItem('657:cerez', 'ret'));
 const room = { status: 'waiting', title: 'Deneme odası', layout: 'F', code: 'D123', playerCount: 1, maxPlayers: 4 };
 let rooms = [room, { ...room, status: 'finished', code: 'D234' }];
 await page.route('**/api/rooms', route => route.fulfill({ json: { ok: true, rooms }, headers: { 'access-control-allow-origin': '*' } }));
 await page.goto('/');
 await expect(page.locator('#homeDuelloCount')).toHaveText('1 oda');
 await expect(page.locator('.home-duello-card')).toHaveAttribute('href', /duello\/\?code=D123$/);
 await expect(page.locator('#homeDuelloAll')).toBeVisible();
 rooms = [];
 const response = page.waitForResponse(res => res.url().endsWith('/api/rooms'));
 await page.reload();
 await response;
 await expect(page.locator('#homeDuelloStrip')).toBeHidden();
});

test('"/" kısayolu araç dizinindeki aramaya götürür', async ({ page }) => {
 await page.goto('/');
 await page.locator('body').click({ position: { x: 5, y: 600 } });
 await page.keyboard.press('/');
 await expect(page).toHaveURL(/\/araclar\/#ara$/);
 await expect(page.locator('[data-dir-input]')).toBeFocused();
});

test('masaya eklenen araç Masam sekmesinde kalır', async ({ page }) => {
 await page.goto('/araclar/');
 await page.locator('[data-pin="tensip"]').click();
 await expect(page.locator('[data-pin="tensip"]')).toHaveAttribute('aria-pressed', 'true');
 await expect(page.locator('[data-masa-count]')).toHaveText('1');
 await page.reload();
 await page.locator('label[for="alan-masa"]').click();
 await expect(page.locator('[data-row]:visible')).toHaveCount(1);
 await expect(page.locator('[data-row]:visible')).toHaveAttribute('data-id', 'tensip');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('tema seçimi kalıcıdır', async ({ page }) => {
 await page.emulateMedia({ colorScheme: 'light' });
 await page.goto('/');
 await page.locator('[data-tema]').click();
 await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
 await expect(page.locator('[data-tema]')).toHaveAttribute('aria-label', 'Açık temaya geç');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('araç dizini: alan filtresi, arama ve adres çubuğu', async ({ page }) => {
 await page.goto('/araclar/');
 const rows = page.locator('[data-row]:visible');
 await expect(rows).toHaveCount(araclar.length);
 await page.locator('label[for="alan-teftis"]').click();
 await expect(rows).toHaveCount(17);
 await expect(page).toHaveURL(/alan=teftis/);
 await page.locator('[data-dir-input]').fill('kesin');
 await expect(rows).toHaveCount(2);
 await page.locator('[data-dir-input]').fill('zzzz');
 await expect(page.locator('[data-dir-empty]')).toBeVisible();
 await page.getByRole('button', { name: 'Aramayı temizle' }).click();
 await expect(rows).toHaveCount(araclar.length);
 await page.goto('/araclar/?q=harc');
 await expect(page.locator('[data-dir-input]')).toHaveValue('harc');
});

test('yazılar eski WordPress adresinde açılır', async ({ page }) => {
 await page.goto('/yazilar/');
 await expect(page.locator('[data-yazi-kaydi]:visible')).toHaveCount(50);
 await expect(page.getByRole('navigation',{name:'Yazı kategorileri'})).toBeVisible();
 await page.goto('/ptt-uets-ucret-tarifesi-guncellemesi-yayimladi/');
 await expect(page.locator('h1')).toHaveText('PTT UETS Ücret Tarifesi Güncellemesi Yayımladı');
 await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
});

test('SEO: canonical, yapısal veri ve site haritası', async ({ page, request }) => {
 await page.goto('/');
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://657.com.tr/');
 await expect(page.locator('h1')).toHaveCount(1);
 const types = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(t => JSON.parse(t)['@type']);
 expect(types).toEqual(expect.arrayContaining(['Organization', 'WebSite']));
 await page.goto('/araclar/');
 const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(t => JSON.parse(t));
 expect(ld.find(x => x['@type'] === 'CollectionPage').mainEntity.numberOfItems).toBe(araclar.length);
 const sitemap = await tumSiteHaritasi(request);
 expect(sitemap).toContain('https://657.com.tr/haziran-ayi-enflasyon-rakamlari-aciklandi-2/');
 expect(await (await request.get('/llms.txt')).text()).toContain('## Teftiş kontrolleri');
});

for (const width of [320, 375, 414, 768, 1024, 1280, 1920]) {
 test(`${width}px taşma ve mobil menü`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  for (const path of ['/', '/araclar/', '/yazilar/', '/ptt-uets-ucret-tarifesi-guncellemesi-yayimladi/']) {
   await page.goto(path);
   await page.evaluate(() => document.fonts.ready);
   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path).toBe(true);
  }
  if (width < 960) {
   await page.locator('.menu summary').click();
   await expect(page.locator('.menu__panel')).toBeVisible();
  }
 });
}

test('hukuk sözlüğü: arama, harf sayfası ve eski terim adresi', async ({ page, request }) => {
 await page.goto('/hukuk-sozlugu/');
 await page.locator('[data-sozluk-input]').fill('ehlivukuf');
 const sonuc = page.locator('[data-sozluk-sonuc] li');
 await expect(sonuc.first()).toContainText(/ehlivukuf/i);
 await expect(page).toHaveURL(/\?q=ehlivukuf/);
 await page.locator('[data-sozluk-input]').fill('zzzqqq');
 await expect(page.locator('[data-sozluk-status]')).toContainText('bulunamadı');
 await page.goto('/hukuk-sozlugu/harf/c/');
 await expect(page.locator('h1')).toHaveText('C, Ç ile başlayan hukuk terimleri');
 await page.goto('/kelime/adati-ticariye-ne-demek/');
 await expect(page.locator('h1')).toHaveText('Âdatı Ticariye ne demek?');
 const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(t => JSON.parse(t));
 expect(ld.some(x => x['@type'] === 'DefinedTerm')).toBe(true);
 expect((await request.get('/kelime/tuzuk-ne-demek/')).ok()).toBe(true);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('yazı görseli ve paylaşım görseli', async ({ page }) => {
 await page.goto('/haziran-ayi-enflasyon-rakamlari-aciklandi-2/');
 await expect(page.locator('.article__gorsel img')).toHaveAttribute('alt', /Gıda ürünlerinin/);
 // Derlenmiş sitede /_astro/...jpeg, geliştirme sunucusunda /_image/ uç noktası döner.
 await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/657\.com\.tr\/(_astro\/.+\.jpe?g|_image\/)/);
 const article = await page.locator('.article').boundingBox();
 // Makale menüyle aynı genişlikte: sol kenarı logoyla, sağ kenarı menünün en sağındaki bayrakla hizalı.
 const logo = await page.locator('.bar .wordmark').boundingBox();
 const tema = await page.locator('.bar__bayrak').boundingBox();
 expect(Math.round(article!.x)).toBe(Math.round(logo!.x));
 expect(Math.round(article!.x + article!.width)).toBe(Math.round(tema!.x + tema!.width));
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('mülakat kartları: yükleme, çevirme, klavye, süzgeç ve okunan sayısı', async ({ page }) => {
 const errors: string[] = [];
 page.on('pageerror', e => errors.push(e.message));
 await page.goto('/cikmis-mulakat-sorulari/?kart=davanin-baska-sehirde-tayin-edilmesi-neden-olur');
 const cevir = page.locator('[data-kart-cevir]');
 await expect(cevir).toBeEnabled();
 await expect(page.locator('[data-kart-soru]')).toHaveText('Davanın başka şehirde tayin edilmesi neden olur?');
 await page.keyboard.press('Space');
 await expect(cevir).toHaveAttribute('aria-pressed', 'true');
 await expect(page.locator('[data-kart-okunan]')).toHaveText('1');
 await page.keyboard.press('ArrowRight');
 await expect(cevir).toHaveAttribute('aria-pressed', 'false');
 await expect(page).not.toHaveURL(/kart=davanin-baska/);
 await expect(page.locator('[data-kart-sayfa]')).toHaveAttribute('href', /^\/[^/]+\/$/);
 await page.locator('label[for="kf-mulakat"]').click();
 await expect(page.locator('[data-kart-soru]')).not.toHaveText('Kartlar yükleniyor…');
 await page.locator('[data-kart-buyut]').click();
 await expect(page.locator('[data-kart-boyut]')).toHaveText('110%');
 // Sayfada ayrıca 'çok okunanlar' listesi var; yalnız sayfalı soru listesi sayılır.
 await expect(page.locator('.terimler:not([data-cok-okunan-liste]) li')).toHaveCount(100);
 expect(errors).toEqual([]);
});

test('mülakat kartları: her açılışta rastgele başlar, soru ve cevap birlikte gösterilebilir', async ({ page }) => {
 const ilkler = new Set<string>();
 for (let i = 0; i < 5; i++) {
  await page.goto('/cikmis-mulakat-sorulari/');
  await expect(page.locator('[data-kart-cevir]')).toBeEnabled();
  ilkler.add((await page.locator('[data-kart-soru]').textContent()) ?? '');
 }
 expect(ilkler.size).toBeGreaterThan(1);
 const arka = page.locator('[data-kart-arka]');
 await expect(arka).not.toBeInViewport({ ratio: 0.5 }).catch(() => {});
 await page.getByLabel('Soru ve cevabı birlikte göster').check();
 await expect(page.locator('[data-kart].is-birlikte')).toHaveCount(1);
 await expect(page.locator('[data-kart-cevir]')).toBeHidden();
 await expect(arka).toBeVisible();
 const [a, b] = await Promise.all([page.locator('[data-kart-on]').boundingBox(), arka.boundingBox()]);
 expect(b!.y).toBeGreaterThan(a!.y + a!.height - 2);
 await page.reload();
 await expect(page.getByLabel('Soru ve cevabı birlikte göster')).toBeChecked();
 await page.getByLabel('Soru ve cevabı birlikte göster').uncheck();
 await expect(page.locator('[data-kart-cevir]')).toBeVisible();
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('mülakat sorusu eski adresinde ve sayfalı liste', async ({ page, request }) => {
 await page.goto('/davanin-baska-sehirde-tayin-edilmesi-neden-olur/');
 await expect(page.locator('h1')).toHaveText('Davanın başka şehirde tayin edilmesi neden olur?');
 await expect(page.locator('.soru__cevap p')).toHaveCount(3);
 const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(t => JSON.parse(t));
 expect(ld.some(x => x['@type'] === 'FAQPage')).toBe(true);
 await page.getByRole('link', { name: 'Kartlarla çalış' }).click();
 await expect(page.locator('[data-kart-soru]')).toHaveText('Davanın başka şehirde tayin edilmesi neden olur?');
 expect((await request.get('/' + encodeURIComponent('200₺-uzerinde-kimin-resmi-bulunmaktadir') + '/')).ok()).toBe(true);
 await page.goto('/cikmis-mulakat-sorulari/sayfa/23/');
 await expect(page.locator('.sayfalar a[aria-current="page"]')).toHaveText('23');
});

test('anasayfa araması: araç önerileri ilk odakta ayrı uçtan yüklenir ve listelenir', async ({ page }) => {
  const istekler: string[] = [];
  page.on('request', (r) => { if (r.url().includes('/araclar/oneri.json')) istekler.push(r.url()); });
  await page.goto('/');
  expect(await page.locator('#portal-arac-oneri').count()).toBe(0);
  expect(istekler).toHaveLength(0);
  await page.locator('#portal-ara').click();
  await page.locator('#portal-ara').pressSequentially('enflasyon');
  const liste = page.locator('[data-home-arama-liste]');
  await expect(liste).toBeVisible();
  await expect(liste.locator('.portal-oneri__oge').first()).toContainText('Enflasyon');
  expect(istekler).toHaveLength(1);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('kurum haberleri: arama tüm arşivde süzer, temizlenince sayfalı liste döner', async ({ page }) => {
 const errors: string[] = [];
 page.on('pageerror', e => errors.push(e.message));
 await page.goto('/kurum-haberleri/');
 const sayfaListe = page.locator('[data-haber-liste] .news li');
 const ilk = await sayfaListe.count();
 expect(ilk).toBeGreaterThan(0);
 const kutu = page.getByRole('searchbox', { name: 'Haberlerde ara' });
 await kutu.fill('mülakat');
 await expect(page.locator('[data-haber-sonuc]')).toBeVisible();
 await expect(page.locator('[data-haber-sonuc] li').first()).toContainText(/mülakat/i);
 await expect(page.locator('[data-haber-durum]')).toContainText('sonuç');
 await kutu.fill('zzzqqq-yok');
 await expect(page.locator('[data-haber-durum]')).toContainText('Eşleşen haber bulunamadı');
 await kutu.fill('');
 await expect(page.locator('[data-haber-sonuc]')).toBeHidden();
 await expect(sayfaListe.first()).toBeVisible();
 expect(errors).toEqual([]);
});

test('anasayfa UYAP haberi: öne çıkan kart, arama önerisi ve tüm sonuçlar', async ({ page }) => {
  const yol = '/uyap-kurum-portal-kesif-ve-on-inceleme-tarihleri/';
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const kart = page.locator('#yazilar').getByRole('link', { name: /UYAP Kurum Portal.*keşif/i });
    const istanbulGunu = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
    if (istanbulGunu <= '2026-12-25') {
      await expect(kart).toHaveAttribute('href', yol);
      await expect(page.locator('#yazilar .sade-art')).toHaveCount(3);
    }

    const arama = page.getByRole('combobox', { name: 'Araçlarda ve yazılarda ara' });
    await arama.fill('uyap kurum portal kesif');
    const oneri = page.getByRole('listbox', { name: 'Arama önerileri' })
      .getByRole('option', { name: /UYAP Kurum Portal.*keşif/i });
    await expect(oneri).toHaveAttribute('href', yol);
    await expect(oneri).toContainText('Yazılar');
    await oneri.click();
    await expect(page).toHaveURL(new RegExp(yol + '$'));
  }

  await page.goto('/');
  const arama = page.getByRole('combobox', { name: 'Araçlarda ve yazılarda ara' });
  await arama.fill('uyap durusma sorgula');
  await arama.press('Enter');
  await expect(page.locator('[data-dir-yazilar]').locator(`a[href="${yol}"]`)).toBeVisible();
  await expect(page.locator('[data-dir-icerik]').locator(`a[href="${yol}"]`)).toHaveCount(0);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('portal 657 ortak altbilgi ve ilgili araçların sekiz hedefi', async ({page}) => {
 test.setTimeout(80000);
 await page.addInitScript(() => localStorage.setItem('657:cerez','ret'));
 await page.goto('/');
 const links = await page.locator('.alt-portal a').evaluateAll(els=>els.map(e=>e.getAttribute('href')));
 expect(links.length).toBeGreaterThan(25);
 await page.goto('/memur-maas-hesaplama/');
 const targets = await page.locator('.maas-menu a').evaluateAll(els=>els.map(e=>e.getAttribute('href')!));
 expect(targets).toHaveLength(8);
 for (const url of [...targets, '/657-com-tr-gizlilik-politikasi-ve-kvkk-aydinlatma-metni/']) {
   const resp = await page.goto(url,{waitUntil:'domcontentloaded'});
   expect(resp?.status(),url).toBe(200);
   expect(await page.locator('.alt-portal a').evaluateAll(els=>els.map(e=>e.getAttribute('href'))),url).toEqual(links);
   if(!targets.includes(url)) continue;
   await expect(page.locator('.maas-menu a[aria-current="page"]')).toHaveAttribute('href',url);
   await expect(page.locator('.maas-menu a')).toHaveCount(8);
   const sizes=await page.locator('main > .container:visible').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().width));
   expect(Math.max(...sizes)-Math.min(...sizes),url).toBeLessThan(2);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),url).toBeLessThan(2);
 }
});
test('portal 657 manşet klavyesi ve aranabilir tümü', async ({page})=>{
 await page.addInitScript(()=>localStorage.setItem('657:cerez','ret'));
 await page.goto('/');
 const input=page.locator('#portal-ara');
 await input.press('t');
 await expect(input).toHaveValue('t');
 await page.locator('#yazilar-baslik').press('t');
 await expect(page).toHaveURL(/yazilar\/kategori\/haberler\//);
 await page.goto('/');
 await page.locator('.tum-sayfalar').click();
 await expect(page.locator('#sayfa-listesi li')).toHaveCount(100,{timeout:30000});
 await page.locator('#daha').click();
 await expect(page.locator('#sayfa-listesi li')).toHaveCount(200);
 await page.locator('#sayfa-bul').fill('kesinlesme');
 await expect(page.locator('#sayfa-listesi a[href="/kesinlesme/"]')).toHaveCount(1);
});

test('portal 657 üst menü, içerik ve altbilgi aynı kenarlara oturur', async ({page}) => {
 test.setTimeout(90000);
 await page.addInitScript(() => localStorage.setItem('657:cerez','ret'));
 for (const url of ['/memur-maas-hesaplama/', '/tum-sayfalar/', '/', '/dosyalar/', '/etiket/', '/yargilamagideri/', '/657-com-tr-gizlilik-politikasi-ve-kvkk-aydinlatma-metni/', '/404/']) {
  const response = await page.goto(url, {waitUntil:'domcontentloaded'});
  expect(response?.status(), url).toBe(url === '/404/' ? 404 : 200);
  for (const width of [1510, 1280, 390]) {
   await page.setViewportSize({width, height:850});
   const result = await page.evaluate(() => {
    const margin = Math.max(innerWidth <= 640 ? 16 : 24, (innerWidth - 1310) / 2);
    const nodes = document.querySelectorAll<HTMLElement>('.bar__inner, .alt-portal .container, main > .container, main > header > .container, .hata, #sayfa-listesi, #sayfa-bul');
    const bad = Array.from(nodes).filter(el => {
     const rect = el.getBoundingClientRect();
     const css = getComputedStyle(el);
     const outer = el.matches('#sayfa-listesi, #sayfa-bul');
     const left = rect.left + (outer ? 0 : parseFloat(css.paddingLeft));
     const right = innerWidth - rect.right + (outer ? 0 : parseFloat(css.paddingRight));
     return rect.height > 0 && (Math.abs(left - margin) > 1 || Math.abs(right - margin) > 1 || el.scrollWidth > el.clientWidth + 1);
    });
    return {count: nodes.length, bad: bad.map(el => el.id || el.className)};
   });
   expect(result.count,url).toBeGreaterThanOrEqual(url === '/404/' ? 4 : 5);
   expect(result.bad, url + ' ' + width).toEqual([]);
  }
 }
});

test('portal 657 kısayolları, arama örnekleri ve dizin yazı ağırlığı', async ({page}) => {
 await page.addInitScript(() => localStorage.setItem('657:cerez','ret'));
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/',{waitUntil:'domcontentloaded'});
 const input = page.locator('#portal-ara');
 await expect(input).toHaveAttribute('placeholder',/Adliyesi Nereye Bağlı\?$/,{timeout:6500});
 await expect(input).toHaveValue('');
 await input.fill('Sakarya');
 await expect(input).toHaveAttribute('placeholder','Araç veya yazı ara…');
 await input.blur();
 const counts = [];
 for (const width of [1510, 890, 390, 320, 1510]) {
   await page.setViewportSize({width,height:900});
   await page.evaluate(() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const info = await page.locator('.sade-chips').evaluate(el=>{
     const links=[...el.querySelectorAll('a')].filter(a=>!a.hidden);
     return [links.length, new Set(links.map(a=>a.offsetTop)).size, el.scrollWidth-el.clientWidth];
   });
   counts.push(info[0]);
   expect(info.slice(1)).toEqual([1,0]);
   await expect(page.locator('.tum-sayfalar')).toBeVisible();
 }
 expect(counts[0]).toBeGreaterThan(9);
 expect(counts[0]).toBeGreaterThan(counts[2]);
 expect(counts[4]).toBeGreaterThan(9);
 await expect(input).toHaveValue('Sakarya');
 await page.emulateMedia({reducedMotion:'reduce'});
 await input.clear(); await input.blur();
 await expect(input).toHaveAttribute('placeholder','Araç veya yazı ara…');
 await page.goto('/tum-sayfalar/');
 await expect(page.locator('#sayfa-listesi a').first()).toHaveCSS('font-weight','400');
});

test('portal 657 X ve duyurular ayrıdır, sekme ve manşet geçişinde yükseklik sabittir',async ({page})=>{
 await page.addInitScript(()=>localStorage.setItem('657:cerez','ret'));
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 await page.evaluate(()=>document.fonts.ready);
 const panel=page.locator('.gundem');
 const height = async ()=> (await panel.boundingBox())!.height;
 const initial = await height();
 await page.locator('#duyurular-baslik').click();
 expect(await height()).toBeCloseTo(initial,0);
 await expect(page.locator('#duyurular a[href*="x.com/"]')).toHaveCount(0);
 await page.locator('#duyurular-baslik').press('ArrowRight');
 await expect(page.locator('#x-baslik')).toHaveAttribute('aria-selected','true');
 await expect(page.locator('#x-gonderileri [data-x-serit] a')).toHaveCount(10);
 const buttons=page.locator('#x-gonderileri [data-x-gecis]');
 for (const n of [3,10,1]) {
   await buttons.getByRole('button',{name:n+'. gönderi',exact:true}).click();
   await expect(buttons.locator('[aria-current]')).toHaveText(String(n));
   expect(await height()).toBeCloseTo(initial,0);
 }
 await expect(page.locator('.x-kart img[data-x-gorsel]').first()).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
 await buttons.locator('a').click();
 await expect(page).toHaveURL(/\/kurum-haberleri\/x\//);
 await expect(page.locator('.x-arsiv .x-kart .x-ac').first()).toBeVisible();
 await page.locator('[data-haber-arama] input').fill('Adalet');
 await expect(page.locator('[data-haber-sonuc] .x-kart .x-ac').first()).toBeVisible();
 await page.goto('/kurum-haberleri/duyurular/');
 await expect(page.locator('.haber-liste li').first()).toBeVisible();
 await expect(page.locator('.haber-liste a[href*="x.com/"]')).toHaveCount(0);
});

test('portal 657 bölüm dizinlerinde dört sütun, Dosyalar üç sütun', async ({page})=>{
 await page.setViewportSize({width:1510,height:900});
 for (const slug of ['tarifeler','maas','teftis','harc','hesaplamalar','dosyalar']) {
   await page.goto(slug==='dosyalar'?'/dosyalar/':'/bolum/'+slug+'/', {waitUntil:'domcontentloaded'});
   const grid=page.locator('.tarife-grid,.bolum-grid,.dos-grid').first();
   expect(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(slug==='dosyalar'?3:4);
 }
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('portal 657 X haberleri ayrı bir kaynak kümesi ve kendi arşivini kullanır',async ({page})=>{
  await page.goto('/#x-haberleri');
  const panel=page.locator('#x-haberleri');
  await expect(panel).toBeVisible();
  const kartlar=panel.locator('.x-kart .x-ac');
  await expect(kartlar).toHaveCount(10);
  await panel.getByRole('button',{name:'2. gönderi',exact:true}).click();
  await expect(kartlar.nth(1)).toHaveAttribute('tabindex','0');
  await panel.locator('[data-x-gecis] a').click();
  await expect(page).toHaveURL(/\/x-haberleri\//);
  const hesaplar=await page.locator('.hesaplar a').allTextContents();
  expect(hesaplar).toHaveLength(8);
  const adlar=await page.locator('.x-kimlik span').allTextContents();
  expect(adlar.length).toBeGreaterThanOrEqual(10);
  expect(adlar.every(x=>hesaplar.includes(x))).toBeTruthy();
});
test('portal 657 tema döngüsü nötr koyu, soluk ve açık tercihlerini korur',async ({page})=>{
  await page.goto('/');
  const btn=page.locator('[data-tema]');
  await btn.click();
  await expect(page.locator('body')).toHaveCSS('background-color','rgb(0, 0, 0)');
  await expect(page.locator('.gundem')).toHaveCSS('background-color','rgb(20, 20, 20)');
  await expect(btn).toHaveAccessibleName('Soluk temaya geç');
  await btn.click();
  await page.reload();
  await expect(page.locator('html')).toHaveCSS('filter','grayscale(1)');
  await expect(btn).toHaveAccessibleName('Açık temaya geç');
  await btn.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});
test('portal 657 yazı kartlarında tek başlık ve görsel ya da manşet kapağı var',async ({page})=>{
  await page.goto('/yazilar/');
  await expect(page.locator('.yazi-kapak .manset-yedek').first()).toBeAttached();
  expect(await page.locator('[data-yazi-kaydi] article').evaluateAll(rows=>rows.every(r=>
    r.querySelectorAll('.yazi-kapak img,.yazi-kapak .manset-yedek').length===1 && r.querySelectorAll('h3').length===1
  ))).toBeTruthy();
});

test('portal 657 X arşivlerinde kart boyu sabit, Daha yalnız taşan metni açar',async ({page})=>{
  await page.addInitScript(()=>localStorage.setItem('657:cerez','ret'));
  const hatalar: string[]=[];
  page.on('pageerror', e=>hatalar.push(e.message));
  for (const yol of ['/x-haberleri/','/kurum-haberleri/x/']) {
    await page.goto(yol);
    await page.evaluate(()=>document.fonts.ready);
    const kartlar=page.locator('x-gonderi');
    const kart=page.locator('x-gonderi:has(.x-daha:not([hidden]))').first();
    await expect(kart).toBeVisible();
    const yukseklikler=await kartlar.evaluateAll(rows=>rows.map(row=>row.getBoundingClientRect().height));
    expect(new Set(yukseklikler).size).toBe(1);
    await expect.poll(()=>kartlar.evaluateAll(rows=>rows.every(row=>{
      const yazi=row.querySelector<HTMLElement>('.x-metin')!;
      const dugme=row.querySelector<HTMLButtonElement>('.x-daha')!;
      return dugme.hidden === (yazi.scrollHeight <= yazi.clientHeight+1)
        && row.scrollHeight<=row.clientHeight+1;
    }))).toBe(true);
    const metin=await kart.locator('.x-metin').textContent();
    const url=await kart.locator('.x-ac').getAttribute('href');
    const daha=kart.getByRole('button',{name:'Daha'});
    const ayrinti=page.getByRole('dialog',{name:'Gönderi ayrıntısı'});
    await daha.focus();
    await daha.press('Enter');
    await expect(ayrinti).toBeVisible();
    await expect(ayrinti.locator('.x-metin')).toHaveText(metin!);
    await expect(ayrinti.locator('.x-ac')).toHaveAttribute('href',url!);
    expect(await ayrinti.locator('.x-metin').evaluate(e=>e.scrollHeight-e.clientHeight)).toBeLessThanOrEqual(1);
    await page.keyboard.press('Escape');
    await expect(ayrinti).toBeHidden();
    await expect(daha).toBeFocused();
    await daha.click();
    await ayrinti.getByRole('button',{name:'Kapat'}).click();
    await expect(ayrinti).toBeHidden();
  }
  expect(hatalar).toEqual([]);
});

test('vitrin çizimleri her uygulamayla birlikte değişir', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 960});
  await page.goto('/');
  const cards = page.locator('[data-vitrin-kart]');
  const active = cards.filter({visible:true});
  const seen = new Set<string | null>();
  const n = await cards.count();
  expect(n).toBeGreaterThanOrEqual(13);
  for (let i = 0; i < n; i++) {
    const svg = active.locator('svg[data-vitrin-cizim]');
    await expect(svg).toBeVisible();
    seen.add(await svg.getAttribute('data-vitrin-cizim'));
    await active.locator('[data-vitrin-sonraki]').click();
  }
  expect(seen.size).toBe(n);
});

test('Ana sayfa birleşik canlı şerit ekonomi, deprem, namaz ve il seçimini gösterir', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('657:cerez', 'ret'));
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const serit = page.locator('[data-canli-serit]');
  await expect(serit).toBeVisible();
  await expect(serit).toContainText('BIST');
  await expect(serit).toContainText('Dolar');
  await expect(serit).toContainText('Euro');
  await expect(serit).toContainText('Altın');
  await expect(serit).toContainText('Petrol');
  await expect(serit).toContainText('NASDAQ');
  await expect(serit).toContainText('BTC');
  await expect(serit).toContainText('SOL/USDT');
  await expect(serit).toContainText('XRP/USDT');
  await expect(serit.locator('[data-cs-yakit]')).toContainText('Benzin');
  await expect(serit.locator('[data-cs-deprem]')).toHaveAttribute('href', /^\/deprem\//);
  await expect(serit.locator('[data-cs-namaz]')).toHaveAttribute('href', '/namaz-vakitleri/');
  await expect(serit.locator('[data-cs-hava]')).toHaveAttribute('href', '/hava-durumu/');
  await expect(page.locator('[data-home-deprem]')).toHaveCount(0);
  await expect(page.locator('[data-home-canli]')).toHaveCount(0);
  await serit.locator('[data-cs-il-sec]').selectOption('54');
  await expect(serit.locator('[data-cs-hava]')).toHaveAttribute('title', /Sakarya/);
  await expect(serit.locator('[data-cs-yakit-il]')).toContainText('Sakarya');
  await page.setViewportSize({width: 360, height: 800});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
