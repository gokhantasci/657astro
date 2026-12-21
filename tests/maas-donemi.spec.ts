import {test,expect} from '@playwright/test';
import {donemAylari,farkDonemi} from '../src/lib/maas-donemi';
import {vergiTarifesi,vergiSchema} from '../src/lib/vergi-veri';
import {donem} from '../src/lib/maas-veri';
test('ay listesi yıl ve yarıyıla göre üretilir; tarifesi olmayan yıl tahmin edilmez',()=>{
 expect(donemAylari({baslangic:'2027-01-01',bitis:'2027-06-30'}).map(a=>a.value)).toEqual([1,2,3,4,5,6]);
 expect(donemAylari({baslangic:'2027-07-01',bitis:'2027-12-31'})[0]).toEqual({value:7,label:'Temmuz'});
 expect(farkDonemi(new Date('2026-06-14T12:00:00+03:00'))).toBeUndefined();
 expect(farkDonemi(new Date('2026-06-15T12:00:00+03:00'))).toEqual({baslangic:'2026-07-01',ay:7});
 expect(farkDonemi(new Date('2026-06-25T12:00:00+03:00'))).toEqual({baslangic:'2026-07-01',ay:7});
 expect(farkDonemi(new Date('2026-12-14T12:00:00+03:00'))).toBeUndefined();
 expect(farkDonemi(new Date('2026-12-15T12:00:00+03:00'))).toEqual({baslangic:'2027-01-01',ay:1});
 expect(farkDonemi(new Date('2026-12-22T12:00:00+03:00'))).toEqual({baslangic:'2027-01-01',ay:1});
 expect(farkDonemi(new Date('2026-12-31T12:00:00+03:00'))).toEqual({baslangic:'2027-01-01',ay:1});
 expect(vergiTarifesi(2026).asgariBrut).toBe(33030);
 expect(()=>vergiTarifesi(2099)).toThrow('2099 yılı');
 expect(vergiSchema.safeParse({...vergiTarifesi(2026),dilimler:[{sinir:200,oran:15},{sinir:100,oran:20},{sinir:null,oran:40}]}).success).toBe(false);
});
test('maaş ve 4/B ödeme ayları dönemi izler ve 15–31 Haziran/Aralıkta maaş+fark14 seçili gelir',async({page})=>{
 const hedef=farkDonemi();
 const beklenen=hedef?(hedef.ay===1?['1','2','3','4','5','6']:['7','8','9','10','11','12']):donemAylari(donem).map(a=>String(a.value));
 for(const path of ['/memur-maas-hesaplama/','/sozlesmeli-memur-maas-hesaplama/']){
  await page.goto(path);
  if(hedef){
   await expect(page.locator('#kip')).toHaveValue('maas+fark14');
   if(path.includes('memur-maas')) await expect(page.locator('#ay option').evaluateAll(els=>els.map(e=>(e as HTMLOptionElement).value))).toEqual(beklenen);
  } else {
   await expect(page.locator('#ay option').evaluateAll(els=>els.map(e=>(e as HTMLOptionElement).value))).toEqual(beklenen);
  }
 }
 await page.goto('/ogretmen-ek-ders-hesaplama/');
 expect(await page.locator('#ay option').evaluateAll(els=>els.map(e=>(e as HTMLOptionElement).value))).toEqual(donemAylari(donem).map(a=>String(a.value)));
});
