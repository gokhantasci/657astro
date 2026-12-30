import {test,expect} from '@playwright/test';
import {hukukiHesap} from '../src/lib/hukuki-hesap';
import {hukukiKurallar} from '../src/lib/hukuki-veri';

const hesap=(g:Record<string,string|number>)=>hukukiHesap('hakem',{donem:'2027-01-01',deger:1000000,hakem:1,asama:'tam',...g},hukukiKurallar);

test('HMK hakem ücreti dilimli hesaplanır ve başkan payı %10 fazladır',()=>{
 expect(hesap({}).ana).toBe(45000);
 expect(hesap({deger:20000000}).ana).toBe(195000);
 expect(hesap({asama:'yarim'}).ana).toBe(22500);
 const kurul=hesap({hakem:3,donem:'2017-10-01'});
 expect(kurul.ana).toBe(75000);
 expect(kurul.satirlar.find(s=>s.ad.startsWith('Üye'))!.deger).toBe(24193.55);
 expect(kurul.satirlar.find(s=>s.ad.startsWith('Başkan'))!.deger).toBe(26612.9);
 expect(()=>hesap({hakem:2})).toThrow();
});

test('hesaplama sayfası dönem seçimiyle sonucu günceller',async({page})=>{
 await page.goto('/hmk-hakem-ucreti-hesaplama/');
 await expect(page.locator('[data-hh-ana]')).toContainText('75.000');
 await page.locator('#donem').selectOption('2023-10-24');
 await page.locator('#hakem').selectOption('1');
 await page.locator('#hukuki-form button[type=submit]').click();
 await expect(page.locator('[data-hh-ana]')).toContainText('45.000');
});
