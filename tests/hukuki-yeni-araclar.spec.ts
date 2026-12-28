import {test,expect} from '@playwright/test';
import {hukukiAlanlar} from '../src/lib/hukuki-katalog';
import {hukukiHesap, type Girdiler} from '../src/lib/hukuki-hesap';
import {hukukiKurallar} from '../src/lib/hukuki-veri';

async function open(page:any,path:string,key:string){
 let count=0;
 await page.route('**/_657-servis/api/hesaplama',async(route:any)=>{if(route.request().method()==='POST')count++;await route.fulfill({json:{baslangic:'2026-11-11',toplam:count,sayaclar:{[key]:{bugun:count,buHafta:count,buYil:count,toplam:count}}}});});
 await page.goto(path);await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');
}

test('garameten dağıtımda kuruşların toplamı korunur',async({page})=>{
 await open(page,'/garameten-paylastirma-hesaplama/','garameten-paylastirma');
 await page.locator('#dagitilacak').fill('100.01');
 for(const id of ['alacak1','alacak2','alacak3'])await page.locator('#'+id).fill('100');
 await expect(page.locator('[data-hh-ana]')).toHaveText('100,01 TL');
 await expect(page.locator('[data-hh-satirlar] dd').nth(1)).toHaveText('33,34 TL');
 await expect(page.locator('[data-hh-satirlar] dd').nth(2)).toHaveText('33,34 TL');
 await expect(page.locator('[data-hh-satirlar] dd').nth(3)).toHaveText('33,33 TL');
});

test('aidat gecikmesinde 31 gün için aylık basit oran uygulanır',async({page})=>{
 await open(page,'/aidat-gecikme-tazminati-hesaplama/','aidat-gecikme');
 await page.locator('#anapara').fill('1000');
 await page.locator('#baslangic').fill('2026-01-01');
 await page.locator('#bitis').fill('2026-02-01');
 await expect(page.locator('[data-hh-ana]')).toHaveText('1.051,67 TL');
 await expect(page.locator('[data-hh-satirlar] dd').nth(1)).toHaveText('31 gün');
});

test('yeni hukuk araçları dar ekranda yatay taşmaz',async({page})=>{
 await page.route('**/_657-servis/api/hesaplama',async route=>route.fulfill({json:{baslangic:'2026-11-11',toplam:0,sayaclar:{}}}));
 await page.setViewportSize({width:320,height:800});
 for(const path of ['/iscilik-alacagi-hesaplama/','/brutten-nete-hesaplama/','/arabuluculuk-ucreti-hesaplama/','/icra-masrafi-hesaplama/','/infaz-yatar-hesaplama/','/garameten-paylastirma-hesaplama/','/aidat-gecikme-tazminati-hesaplama/']){
  await page.goto(path);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),path).toBe(false);
 }
});


const arabuluculukVarsayilan = Object.fromEntries(hukukiAlanlar('arabuluculuk').map(({id,deger})=>[id,deger]));
const arabulucu = (girdi:Girdiler) => hukukiHesap('arabuluculuk',{...arabuluculukVarsayilan,...girdi},hukukiKurallar);
const kalem = (r:ReturnType<typeof arabulucu>,ad:string) => r.satirlar.find(s=>s.ad===ad)?.deger;

test('arabuluculukta dava şartı anlaşmasının iki saatlik alt sınırı ve ihtiyari mahsup',()=>{
 const zorunlu=arabulucu({taraf:3,arabulucu:2,bedel:100000});
 expect(zorunlu.ana).toBe(9840);
 expect(kalem(zorunlu,'Yönetmelik m. 26/1 · İki saatlik alt sınır')).toBe(9840);
 expect(kalem(zorunlu,'Tarife İkinci Kısım · Nispi ücret')).toBe(9000);
 const ihtiyari=arabulucu({surec:'ihtiyari',taraf:3,arabulucu:2,bedel:100000,onOdeme:2000});
 expect(ihtiyari.ana).toBe(9000);
 expect(kalem(ihtiyari,'Tarafların kalan ücret borcu')).toBe(7000);
 expect(arabulucu({konu:'ticari',bedel:100000}).ana).toBe(13000);
 expect(arabulucu({bedel:700000}).ana).toBe(41000);
 expect(()=>arabulucu({tarih:'2028-01-01'})).toThrow(/doğrulanmış tarih aralığı/);
});

test('2027 arabuluculuk tarifesinde dilimler, alt sınırlar ve ulaşılan ek taraflar',()=>{
 const hesap=(g:Girdiler)=>arabulucu({tarih:'2027-01-01',...g});
 expect(hesap({bedel:1000000}).ana).toBe(69000);
 expect(hesap({bedel:1000000,arabulucu:2}).ana).toBe(103500);
 expect(hesap({bedel:11999}).ana).toBe(9000);
 expect(hesap({bedel:12000}).ana).toBe(12000);
 expect(hesap({seri:10}).ana).toBe(90000);
 const g={sonuc:'anlasmama',taraf:20,saat:2};
 expect(hesap({...g,ulasildi:2}).ana).toBe(6000);
 expect(hesap({...g,ulasildi:4}).ana).toBe(6600);
 const uzun=hesap({...g,ulasildi:19,saat:3});
 expect(uzun.ana).toBe(11000);
 expect(kalem(uzun,'Bakanlık bütçesinden karşılanacak')).toBe(9000);
 expect(()=>hesap({...g,ulasildi:21})).toThrow();
});

test('arabuluculuk anlaşmama, ücret alınmayan kapanış ve tüketici payı',()=>{
 const sonuc=arabulucu({sonuc:'anlasmama',saat:3});
 expect(sonuc.ana).toBe(6780);
 expect(kalem(sonuc,'Bakanlık bütçesinden karşılanacak')).toBe(4520);
 expect(kalem(sonuc,'Tarafların ödeyeceği toplam')).toBe(2260);
 expect(arabulucu({sonuc:'anlasmama',saat:0}).ana).toBe(4520);
 expect(arabulucu({sonuc:'anlasmama',saat:2,dakika:30}).ana).toBe(5650);
 expect(arabulucu({sonuc:'ucretsiz'}).ana).toBe(0);
 const tuketici=arabulucu({konu:'tuketici'});
 expect(tuketici.ana).toBe(9000);
 expect(kalem(tuketici,'6502 m. 73/A · Bakanlıkça karşılanan tüketici payı')).toBe(2000);
 expect(kalem(tuketici,'Tüketicinin kalan payı')).toBe(2500);
 expect(kalem(tuketici,'Diğer tarafın payı')).toBe(4500);
});

test('arabuluculuk kira, işe iade ve seri anlaşma matrahları',()=>{
 expect(kalem(arabulucu({konu:'kira',matrahTuru:'tahliye',aylikKira:20000}),
  'Tahliye matrahı · yıllık kiranın yarısı')).toBe(120000);
 expect(kalem(arabulucu({konu:'kira',matrahTuru:'kira-tespit',aylikKira:30000,yeniKira:20000}),
  'Kira tespiti matrahı · yıllık kira farkı')).toBe(120000);
 expect(kalem(arabulucu({matrahTuru:'ise-iade',iseBaslatmama:100000,bostaGecen:20000,digerHak:3000}),
  'İşe iade matrahı · tazminat, ücret ve diğer haklar')).toBe(123000);
 expect(arabulucu({sonuc:'parasiz',seri:10}).ana).toBe(60000);
 expect(arabulucu({konu:'ticari',seri:10}).ana).toBe(75000);
 expect(()=>arabulucu({seri:9})).toThrow(/en az 10/);
});

test('arabuluculuk formu dosya türüne uygun matrah seçeneklerini açar',async({page})=>{
 await open(page,'/arabuluculuk-ucreti-hesaplama/','arabuluculuk-ucreti');
 const matrah=page.locator('#matrahTuru');
 await expect(matrah.locator('option[value="tahliye"]')).toBeDisabled();
 await page.locator('#konu').selectOption('kira');
 await expect(matrah.locator('option[value="tahliye"]')).toBeEnabled();
 await matrah.selectOption('tahliye');
 await expect(page.locator('#aylikKira')).toBeVisible();
 await expect(page.locator('#bedel')).toBeHidden();
 await page.locator('#surec').selectOption('ihtiyari');
 await expect(page.locator('#onOdeme')).toBeVisible();
 await expect(page.locator('#sonuc option[value="ucretsiz"]')).toBeDisabled();
});
