import {test,expect} from '@playwright/test';
const pages = {
  'gys-sinav':'/gys-app/',
  'on-parmak':'/on-parmak-app/sinav/',
  'on-parmak-hiz-testi':'/on-parmak-app/hiz-testi/',
  'on-parmak-dersler':'/on-parmak-app/dersler/q-klavye/',
  'on-parmak-oyunlar':'/on-parmak-app/oyunlar/'
};
for(const [key,path] of Object.entries(pages)){
 test('Platform kullanım sayacı '+key,async({page})=>{
  test.setTimeout(50000);
  page.setDefaultTimeout(5000);
  const calls:string[]=[];
  await page.addInitScript(()=>{
   localStorage.setItem('657:cerez','ret');
   localStorage.setItem('657:gys:v2',JSON.stringify({surum:2,seciliDugumId:'yazi-isleri-muduru',secimOnayli:true,gunlukHedef:50,tercih:{adet:'20',mod:'klasik'},sinavlar:{}}));
  });
  await page.route('**/_657-servis/api/**',r=>{
    const req=r.request();
    if(new URL(req.url()).pathname.endsWith('/hesaplama') && req.method()==='POST') {
      const body=req.postDataJSON();calls.push(body.tur);
      expect(Object.keys(body).sort()).toEqual(['istekId','tur']);
    }
    return r.fulfill({json:{baslangic:'2026-01-01T00:00:00Z',sayaclar:{[key]:{bugun:1,buHafta:1,buYil:1,toplam:1}},toplam:1}});
  });
  await page.goto(path,{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForTimeout(500);
  expect(calls).toEqual([]);
  const click=async (q:string)=>page.locator(q).first().click();
  if(key==='gys-sinav'){
    await page.getByRole('button',{name:'20 karışık soru çöz'}).click();
    await click('[data-gys-sik]:visible');
    await click('[data-gys-bitir]:visible');
  }else if(key==='on-parmak'){
    await click('[data-op-baslat]');
    await expect(page.locator('[data-op-bitir]')).toBeEnabled({timeout:10000});
    await page.locator('[data-op-giris]').pressSequentially('test ');
    await click('[data-op-bitir]');
  }else if(key==='on-parmak-hiz-testi'){
    await click('[data-ht-start]');
    await page.locator('#htInput').pressSequentially('test ');
    await click('[data-ht-finish]');
  }else if(key==='on-parmak-dersler'){
    await page.locator('[data-d-giris]').pressSequentially('fj ');
  }else{
    await click('[data-oyun-baslat]');
    const word = await page.locator('.oyun-yagmur-kelime').first().innerText();
    await page.locator('[data-oyun-giris]').pressSequentially(word.trim());
    await page.keyboard.press('Enter');
    await click('[data-oyun-durdur]');
  }
  await expect.poll(()=>calls,{timeout:3000}).toEqual([key]);
  await page.waitForTimeout(500);
  expect(calls).toEqual([key]);
 });
}