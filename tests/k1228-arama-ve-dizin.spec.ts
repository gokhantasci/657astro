import {test,expect} from '@playwright/test';

test('Hava durumu önerileri çerez bildirimi ve hava kartının arkasında kalmaz', async ({page}) => {
  await page.route('https://geocoding-api.open-meteo.com/**', route => route.fulfill({json:{
    results:Array.from({length:6},(_,i)=>({name:i?'Adapazarı '+i:'Adapazarı',admin1:'Sakarya',latitude:40.78,longitude:30.4}))
  }}));
  for (const width of [375,768,1440]) {
    await page.setViewportSize({width,height:850});
    await page.goto('/hava-durumu/', {waitUntil:'domcontentloaded'});
    const input=page.locator('#hv-ara-input');
    await input.fill('adapazar');
    const options=page.locator('#hv-sonuclar [role=option]');
    await expect(options).toHaveCount(6);
    await options.first().click({trial:true});
    await options.last().click({trial:true});
    await input.press('ArrowDown');
    await input.press('Enter');
    await expect(input).toHaveValue('Adapazarı');
    await expect(input).toHaveAttribute('aria-expanded','false');
    await input.fill('adapazar');
    await options.first().click();
    await expect(input).toHaveValue('Adapazarı');
  }
});
test('Dizin dönem ve yön değişiminde aramayı ve ölçümsüzleri korur',async({page})=>{
  await page.route('**/tum-sayfalar/dizin.json',r=>r.fulfill({json:[['/bir/','Bir araç'],['/iki/','İki araç'],['/uc/','Üç araç']]}));
  const keys=['toplam','bugun','hafta','ay'];
  await page.route('**/api/okunma/siralama?*',r=>{
    const n=keys.indexOf(new URL(r.request().url()).searchParams.get('donem')!);
    return r.fulfill({json:{okunmalar:[{path:'/bir/',sayi:9+n},{path:'/iki/',sayi:2+n}]}});
  });
  await page.goto('/tum-sayfalar/',{waitUntil:'domcontentloaded'});
  const numbers=page.locator('#sayfa-listesi span');
  for(const [n,key] of keys.entries()){
    await page.locator('.donem [data-donem='+key+']').click();
    await expect(numbers).toHaveText([(9+n)+' görüntüleme',(2+n)+' görüntüleme','—']);
    await page.locator('#yon').click();
    await expect(numbers).toHaveText([(2+n)+' görüntüleme',(9+n)+' görüntüleme','—']);
    await page.locator('#yon').click();
  }
  await page.fill('#sayfa-bul','İki');
  await expect(numbers).toHaveText(['5 görüntüleme']);
});
test('DPB metinleri kartı doldurur, enflasyon değerleri ve kartları hizalanır',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/dpb-gorusleri/dpb_mutalaa_ozel/aday-memur-olarak-calismakta-olan-personelin-kpss-sureci-sonunda-baska-kurumun-memur-8e235bc9bb/',{waitUntil:'domcontentloaded'});
  const blocks=page.locator('.gorus .panel > .prose');
  await expect(blocks).toHaveCount(3);
  expect(await blocks.evaluateAll(nodes=>nodes.every(n=>Math.abs(n.clientWidth-n.parentElement!.clientWidth)<2))).toBeTruthy();
  await page.goto('/enflasyon-farki-hesaplama-robotu/',{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  for (const selector of ['.arac > :is(.panel,.maas-menu)', '.arac .olgular dd']) {
    const ys=await page.locator('[data-enflasyon] '+selector).evaluateAll(es=>es.map(e=>e.getBoundingClientRect().bottom));
    expect(ys).toHaveLength(3);
    expect(Math.max(...ys)-Math.min(...ys)).toBeLessThan(2);
  }
});