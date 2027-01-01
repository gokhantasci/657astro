import {expect,test} from '@playwright/test';
import sonTarama from '../src/data/haber-akisi.json' with { type: 'json' };
const xler=Array.from({length:12},(_,i)=>({source:'X · TRT Haber',institution:'TRT Haber (@trthaber)',date:'2026-12-23',createdAt:`2026-12-23T0${i%9}:00:00.000Z`,title:`Deneme haberi ${i+1}`,url:`https://x.com/trthaber/status/10${i}`}));
for(const [ad,fark,beklenen] of [['X işi akışı daha sonra yenilemiş',6*60000,10],['akış özetten çok eski',-2*3600000,0]] as const)
 test(`ana sayfa X haberleri sekmesi: ${ad}`,async({page})=>{
  const ozetZamani=Date.now()-60000,haberler=(sonTarama as any).haberler.slice(0,30);
  await page.route('**/duyuru-ozeti.json*',r=>r.fulfill({json:{kontrolTarihi:new Date(ozetZamani).toISOString(),adet:297,toplam:297,uygun:true,haberler:haberler.slice(0,5)}}));
  await page.route('**/haber-akisi.json*',r=>r.fulfill({json:{kontrolTarihi:new Date(ozetZamani+fark).toISOString(),kaynaklar:[],haberler,xHaberleri:xler}}));
  await page.goto('/');
  const kart=page.locator('#x-haberleri [data-x-serit] a[href*="/trthaber/status/10"]');
  if(beklenen)await expect(kart).toHaveCount(beklenen);else{await page.waitForTimeout(2500);await expect(kart).toHaveCount(0);}
 });
