import {adliKayitlar,adliHref} from '../src/lib/adlicevre';
import { test, expect } from '@playwright/test';
test('adli çevre dizini Türkçe arar ve eski adres açılır',async({page})=>{
 await page.goto('/adlicevre/');await page.locator('#adli-ara').fill('adana');
 await expect(page.locator('[data-a-aranan]:visible')).toHaveCount(1);
 await page.getByRole('link',{name:'Adana Adliyesi Yargı Çevresi',exact:true}).click();
 await expect(page).toHaveURL(/\/adlicevre\/adana-adliyesi-yargi-cevresi\/$/);
 await expect(page.locator('article')).toContainText('Tarsus');
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://657.com.tr/adlicevre/adana-adliyesi-yargi-cevresi/');
});
test('unvan maaşı canlı hesap motorundan üretilir ve varsayımlar açıklanır',async({page})=>{
 await page.goto('/orman-muhafaza-memuru-maasi-2026/');
 await expect(page.locator('h1')).toHaveText('Orman Muhafaza Memuru Maaşı 2026');
 await expect(page.locator('article')).toContainText('biri 72 ay altında iki çocuk');
 await expect(page.locator('[data-unvan-donem="2026-07-01"]')).toContainText('Temmuz–Aralık 2026');
 await page.goto('/cezaevi-muduru-maasi-2026/');await expect(page.locator('[data-unvan-dusuk="ana"]')).toContainText('TL');
});
test('adli çevre ve maaş yazıları mobil temalarda taşmaz',async({page})=>{
 for(const path of ['/adlicevre/','/adlicevre/adana-adliyesi-yargi-cevresi/','/orman-muhafaza-memuru-maasi-2026/']){
  await page.goto(path);
  for(const theme of ['light','dark'])for(const width of [320,375,414,768]){
   await page.setViewportSize({width,height:900});await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth),`${path} ${theme} ${width}`).toBeLessThanOrEqual(0);
  }
 }
});

test('adliye sayfası ilin idare mahkemesini ve bölge idare mahkemesini gösterir',async({page})=>{
 // Ağrı'nın kendi idare mahkemesi var; Artvin Rize İdare Mahkemesi yargı çevresinde, bölge idare mahkemesi Samsun.
 await page.goto('/adlicevre/agri-adliyesi-yargi-cevresi/');
 const agri=page.locator('.adli-olgular');
 await expect(agri.locator('div',{hasText:'İldeki idare mahkemesinin durumu'}).first()).toContainText('Ağrı İdare Mahkemesi — faal');
 await expect(agri).toContainText('Ağrı İdare Mahkemesi');
 await expect(agri).toContainText('Erzurum Bölge İdare Mahkemesi');
 await page.goto('/adlicevre/artvin-adliyesi-yargi-cevresi/');
 const artvin=page.locator('.adli-olgular');
 await expect(artvin.locator('div',{hasText:'İldeki idare mahkemesinin durumu'}).first()).toContainText('İlde kurulu idare mahkemesi rehberde yer almıyor');
 await expect(artvin).toContainText('Rize İdare Mahkemesi yargı çevresinde');
 await expect(artvin).toContainText('Samsun Bölge İdare Mahkemesi');
 const ld=await page.locator('script[type="application/ld+json"]').allTextContents();
 expect(ld.join(' ')).toContain('Artvin ilinde idare mahkemesi var mı?');
});


test('Adliye dizini arşiv ve canlı görüntülenmeleri birlikte sıralar', async ({page}) => {
 const adana = '/adlicevre/adana-adliyesi-yargi-cevresi/';
 const agri = '/adlicevre/agri-adliyesi-yargi-cevresi/';
 await page.route(url => url.pathname.endsWith('/okunma/siralama'), route => {
  expect(new URL(route.request().url()).searchParams.get('kapsam')).toBe('adlicevre');
  return route.fulfill({json:{okunmalar:[{path:adana,sayi:5000},{path:agri,sayi:3000}]}});
 });
 await page.goto('/adlicevre/');
 await expect(page.locator('[data-a-siralama]')).toContainText('En çok görüntülenen');
 const rows = page.locator('#adli-liste li');
 await expect(rows.first()).toHaveAttribute('data-a-yol', adana);
 await expect(rows.nth(1)).toHaveAttribute('data-a-yol', agri);
 const taban = Number(await rows.first().getAttribute('data-a-okunma'));
 await expect(rows.first().locator('[data-a-okunma-metin]')).toHaveText((taban+5000).toLocaleString('tr-TR')+' görüntülenme');
 await page.locator('#adli-ara').fill('ağrı');
 await expect(page.locator('#adli-liste li:visible').first()).toHaveAttribute('data-a-yol', agri);
});

// Başlık veriden gelir: bir yer faaliyete geçince ya da kapanınca elle düzenleme gerekmez.
test('yazı başlığı adliyenin güncel durumunu izler, adresi değişmez', async () => {
  for (const k of adliKayitlar) {
    if (!k.kaynak) continue;
    const faal = k.kaynak.durum === 'Faal';
    expect(k.baslik).toBe(faal ? k.kaynak.mahal + " Adliyesi Yargı Çevresi" : k.kaynak.mahal + " Hangi Adliyeye Bağlı?");
    expect(adliHref(k)).toContain("adliyesi-yargi-cevresi");
    if (!faal) expect(k.icerik).not.toContain('Adliyesi nereye bağlı');
  }
});

// HSK Adli Yargı Rehberi (17.12.2026) ile karşılaştırmada düzeltilen kayıtlar.
test('adliyesiz yerde bölge yazılmaz; Özvatan ve Suşehri kayıtları HSK rehberiyle uyumlu', async () => {
  const bul = (mahal: string) => adliKayitlar.find(k => k.kaynak?.mahal === mahal)!;
  expect(bul('Özvatan').kaynak!.bagli_adliye).toBe('Kayseri');
  expect(bul('Suşehri').kaynak!.bolge).toBe('3');
  for (const k of adliKayitlar) if (k.kaynak && k.kaynak.durum !== 'Faal') expect(k.icerik).not.toMatch(/\d\. bölge/);
});
