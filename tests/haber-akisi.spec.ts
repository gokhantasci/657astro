import {test,expect} from '@playwright/test';
import haberlerVeri from '../src/data/haberler.json' with { type: 'json' };
import sonTarama from '../src/data/haber-akisi.json' with { type: 'json' };

type Haber={source:string;date:string;title:string;url:string;institution?:string};
const akis=(sira=0)=>({kontrolTarihi:new Date(Date.now()+60000+sira*1000).toISOString(),kaynaklar:[{basarili:true}],haberler:Array.from({length:8},(_,i):Haber=>({source:i<5?'Bakanlık':'PGM',date:'2026-11-05',title:`Güncel kurum haberi ${sira}-${i}`,url:`https://adalet.gov.tr/haber-${sira}-${i}`}))});

test('güncel akış sayfaya gelir, kaynak filtresi ve sayfalama korunur',async({page})=>{
 await page.route('https://raw.githubusercontent.com/**/haber-akisi.json*',r=>r.fulfill({json:akis()}));
 await page.goto('/');
 await expect(page.locator('.news')).toContainText('Güncel kurum haberi 0-0');
 await expect(page.locator('[data-news-status]')).toHaveText('1 / 2 · 8 haber');
 await page.locator('[data-news-next]').click();await expect(page.locator('[data-news-status]')).toHaveText('2 / 2 · 8 haber');
 await page.locator('label[for="kaynak-pgm"]').click();
 await expect(page.locator('.news li:visible')).toHaveCount(3);
 await expect(page.locator('.news li:visible').first()).toContainText('PGM');
 await expect(page.locator('span[data-news-kontrol]')).toContainText('Son kaynak kontrolü:');
});

test('yenile düğmesi yeni haberleri alır ve güvenilmeyen bağlantıları göstermez',async({page})=>{
 let sira=0;
 await page.route('https://raw.githubusercontent.com/**/haber-akisi.json*',r=>{
  const data=akis(sira++);data.haberler.push({source:'Bakanlık',date:'2026-11-05',title:'Güvenilmeyen haber',url:'javascript:alert(1)'});return r.fulfill({json:data});
 });
 await page.goto('/');await expect(page.locator('.news')).toContainText('Güncel kurum haberi 0-0');
 await page.locator('[data-news-yenile]').click();
 await expect(page.locator('.news')).toContainText('Güncel kurum haberi 1-0');
 await expect(page.locator('.news')).not.toContainText('Güvenilmeyen haber');
});

test('kurum haberlerinde eski tarama uyarısı iki saat eşiğinde açılır', async ({ page }) => {
  const zaman = Date.parse(sonTarama.kontrolTarihi);
  await page.clock.install({ time: new Date(zaman + 119 * 60_000) });
  await page.goto('/kurum-haberleri/');
  const gecikme = page.locator('[data-haber-tarama-gecikme]');
  await expect(gecikme).toBeAttached();
  await expect(gecikme).toBeHidden();
  await page.clock.fastForward(121_000);
  await expect(gecikme).toBeVisible();
  await expect(page.locator('.haber-liste').first()).toBeVisible();
});

test('statik kurum haberleri taramanın gerçek kaynak sayısını gösterir', async ({ request }) => {
  const response = await request.get('/kurum-haberleri/');
  expect(response.ok()).toBe(true);
  const basarili = sonTarama.kaynaklar.filter(kaynak => kaynak.basarili).length;
  const html = await response.text();
  expect(html).toContain(`${sonTarama.kaynaklar.length} kaynağın ${basarili} tanesi başarıyla tarandı.`);
  if (basarili < sonTarama.kaynaklar.length) {
    expect(html).toContain('Başarısız taranan kaynakların önceki kayıtları gösteriliyor.');
  }
});

test('akışa erişilemezse mevcut haberler silinmez',async({page})=>{
 await page.route('https://raw.githubusercontent.com/**/haber-akisi.json*',r=>r.fulfill({status:503,body:''}));
 await page.route('**/haber-akisi.json?*',r=>r.fulfill({status:503,body:''}));
 await page.goto('/');
 await expect(page.locator('span[data-news-kontrol]')).toContainText('son kaydedilen haberler');
 expect(await page.locator('.news li').count()).toBe(5);
 await page.locator('[data-news-next]').click();await expect(page.locator('[data-news-status]')).toContainText('2 /');
});

test('açık sayfa beş dakika sonra haberleri kendiliğinden yeniler',async({page})=>{
 await page.clock.install();let sira=0;
 await page.route('https://raw.githubusercontent.com/**/haber-akisi.json*',r=>r.fulfill({json:akis(sira++)}));
 await page.goto('/');await expect(page.locator('.news')).toContainText('Güncel kurum haberi 0-0');
 await page.clock.fastForward(300001);
 await expect(page.locator('.news')).toContainText('Güncel kurum haberi 1-0');
});

test('tek Personel filtresi farklı kurumların aynı başlıklı duyurularını ayrı gösterir',async({page})=>{
 const data=akis();data.haberler.push(...['gebze','sakarya','sakaryabam'].map(host=>({source:'Personel',institution:host==='sakaryabam'?'Sakarya Bölge Adliye Mahkemesi':`${host} Adliyesi`,date:'2026-11-07',title:'Sözlü sınav sonuçları',url:`https://${host}.adalet.gov.tr/sinav-sonuclari`})),{source:'Personel',institution:'Gebze Adliyesi',date:'2026-11-07',title:'Atama sonuçları ve aday duyurusu',url:'https://gebze.adalet.gov.tr/atama-sonuclari'});
 await page.route('https://raw.githubusercontent.com/**/haber-akisi.json*',r=>r.fulfill({json:data}));
 await page.goto('/');await expect(page.locator('[data-news-personel-bilgi]')).toBeHidden();await page.locator('label[for="kaynak-personel"]').click();
 await expect(page.locator('[data-news-personel-bilgi]')).toBeVisible();
 await expect(page.locator('.news li:visible')).toHaveCount(4);
 await expect(page.locator('.news li:visible')).toContainText(['gebze Adliyesi','sakarya Adliyesi','Sakarya Bölge Adliye Mahkemesi','Gebze Adliyesi']);
 await expect(page.locator('[data-news-status]')).toHaveText('1 / 1 · 4 haber');
 await expect(page.locator('[data-news-filter] label').filter({hasText:/^Personel$/})).toHaveCount(1);
 await page.locator('label[for="kaynak-pgm"]').click();await expect(page.locator('[data-news-personel-bilgi]')).toBeHidden();
});

test('haber arama kutusu başlığa ve kuruma göre anlık süzer',async({page})=>{
 const data=akis();
 data.haberler.push(
  {source:'Personel',institution:'Gebze Adliyesi',date:'2026-11-07',title:'Zabıt kâtibi uygulama sınavı',url:'https://gebze.adalet.gov.tr/katip-sinavi'},
  {source:'Personel',institution:'Sakarya BAM',date:'2026-11-07',title:'Mübaşir mülakat duyurusu',url:'https://sakaryabam.adalet.gov.tr/mubasir'}
 );
 await page.route('https://raw.githubusercontent.com/**/haber-akisi.json*',r=>r.fulfill({json:data}));
 await page.goto('/');
 const search=page.locator('[data-news-search]');
 await expect(search).toBeVisible();
 await search.fill('kâtibi');
 await expect(page.locator('.news li')).toHaveCount(1);
 await expect(page.locator('.news li')).toContainText('Gebze Adliyesi');
 await search.fill('sakarya');
 await expect(page.locator('.news li')).toHaveCount(1);
 await expect(page.locator('.news li')).toContainText('Mübaşir mülakat duyurusu');
 await search.fill('olmayan kelime xyz');
 await expect(page.locator('.news li')).toHaveCount(1);
 await expect(page.locator('.news li')).toContainText('Aramanıza uygun haber bulunamadı');
 await search.fill('');
 await expect(page.locator('.news li')).toHaveCount(5);
});

test('adalet.gov.tr/birimler kaynakları ve personel etiketleri birlikte çalışır',async({page})=>{
 const kaynaklar = new Set(haberlerVeri.map((h) => h.source));
 for (const zorunlu of ['Teftiş', 'CİGM', 'HİGM', 'SGB', 'ADB', 'ATK', 'TAA', 'Basın', 'İYDB', 'Alternatif Çözümler']) {
  expect(kaynaklar.has(zorunlu), zorunlu).toBe(true);
 }

 const data = akis();
 data.haberler.push(
  { source: 'ATK', date: '2026-11-20', title: 'Adli Tıp Kurumu 2026-2 Sözleşmeli Personel Alım İlanı', url: 'https://www.atk.gov.tr/haber20.11.26.html' },
  { source: 'TAA', date: '2026-11-10', title: '28. Dönem Adli Yargı Hâkim Adayları sözlü sınav sonuçları', url: 'https://www.taa.gov.tr/duyuru/28-donem-sonuc' },
 );
 await page.route('https://raw.githubusercontent.com/**/haber-akisi.json*', r => r.fulfill({ json: data }));
 await page.goto('/');

 const tagBtn = page.locator('[data-news-tag="Personel Alımı"]');
 await expect(tagBtn).toBeVisible();
 await tagBtn.click();
 await expect(tagBtn).toHaveAttribute('aria-pressed', 'true');
 await expect(page.locator('.news li')).toHaveCount(1);
 await expect(page.locator('.news li')).toContainText('Adli Tıp Kurumu 2026-2 Sözleşmeli Personel Alım İlanı');
 await expect(page.locator('.news li .news-tag').first()).toHaveText('Personel Alımı');

 await page.locator('[data-news-tag="Sonuç & İlan"]').click();
 await expect(page.locator('.news li')).toContainText('Hâkim Adayları sözlü sınav sonuçları');
 await page.locator('[data-news-tag="Sonuç & İlan"]').click();
 await expect(tagBtn).toHaveAttribute('aria-pressed', 'false');
});
