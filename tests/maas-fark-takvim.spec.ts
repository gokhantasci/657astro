import { test, expect } from '@playwright/test';
import { farkDonemi, farkPaydasi } from '../src/lib/maas-donemi';
import { vergiSenaryosu } from '../src/lib/maas-tahmini';
import { guncelVergi } from '../src/lib/vergi-veri';

test('Türkiye saatiyle iki pencere, yıl devri ve ödeme günleri', () => {
 for(const ay of ['06','12']){
  for(const [zaman,aktif] of [['14T20:59:59',false],['14T21:00:00',true],['16T08:00:00',true],['17T20:59:59',true],['17T21:00:00',false]] as const){
   const secim=farkDonemi(new Date('2026-'+ay+'-'+zaman+'Z'));
   expect(secim?.baslangic).toBe(aktif ? (ay==='06'?'2026-07-01':'2027-01-01') : undefined);
  }
 }
 expect(farkDonemi(new Date('2026-11-15T12:00Z'))).toBeUndefined();
 expect(farkPaydasi(1)).toBe(31);
 expect(farkPaydasi(7)).toBe(30);
});

test('Kayıtlı hedef yıl tarifesi senaryoyla değiştirilemez',()=>{
 const k={aylik:1,taban:1,yanOdeme:1,gelirVergisiIstisna:0,damgaVergisiIstisna:0,vergi:guncelVergi};
 expect(vergiSenaryosu(k,guncelVergi.yil,'40000')).toBe(k);
 expect(()=>vergiSenaryosu(k,guncelVergi.yil+1,'-20')).toThrow();
});

for(const soz of [false,true]){
 const yol=soz?'/sozlesmeli-memur-maas-hesaplama/':'/memur-maas-hesaplama/';
 const donem=soz?'#butceDonemi':'#donem';
 const fark=soz?'[data-d-fark]':'[data-m-fark-satir]';
 const gv=soz?'[data-d-gvist]':'[data-m-gvKullanilanIstisna]';
 for(const [gun,id,ay] of [['06-15','2026-07-01','7'],['12-17','2027-01-01','1'],['06-18','2026-01-01','6'],['12-14','2026-07-01','12']]){
  test(yol+' '+gun,async({page})=>{
   await page.clock.setFixedTime(new Date('2026-'+gun+'T12:00:00Z'));
   await page.goto(yol);
   await expect(page.locator(donem)).toHaveValue(id);
   await expect(page.locator('#ay')).toHaveValue(ay);
   const aktif=ay==='1'||ay==='7';
   await expect(page.locator('#kip')).toHaveValue(aktif?'maas+fark14':'maas');
   await expect(page.locator(fark)).toBeVisible({visible:aktif});
   if(!aktif)return;
   await expect(page.locator(fark)).toContainText('TL');
   await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
   if(ay==='1'){
    await page.locator('#asgariSenaryo').fill('20000');
    await expect(page.locator(gv)).toContainText('2.550,00');
    await expect(page.locator('#oncekiMatrah')).toHaveValue('0');
   }
   await page.locator('#kip').selectOption('maas');
   await expect(page.locator(fark)).toBeHidden();
   await page.locator('#sendika').selectOption('1');
   await expect(page.locator('#kip')).toHaveValue('maas');
  });
 }
 test(yol+' paylaşılan dönem tercihi önceliklidir',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
  await page.goto(yol+'?'+donem.slice(1)+'=2026-07-01&ay=10&kip=maas');
  await expect(page.locator('#ay')).toHaveValue('10');
  await expect(page.locator('#kip')).toHaveValue('maas');
 });
}

import { tahminKatsayilari, tahminVergiGirdisi } from '../src/lib/maas-tahmini';
import { varsayilanMaasTahmini } from '../src/lib/maas-tahmini-veri';
import { formGirdisi, maasKatsayilari, donem, parametreler, dereceler } from '../src/lib/maas-veri';
import { memurMaas } from '../src/lib/memur-maas';
import { sozlesmeliMaas } from '../src/lib/diger-maas';

test('Yıl değiştiğinde yeni tarife kullanılır, matrah ve kullanılmış istisna taşınmaz',()=>{
 const yil=guncelVergi.yil;
 // Sadece testte kullanılan ayırt edici değerler. Gerçek yıl tarifesi değildir.
 const hedefVergi={...guncelVergi, yil:yil+1, asgariBrut:20000, isciPrimOrani:15, dilimler:[{sinir:null,oran:16}]};
 const hedef={...varsayilanMaasTahmini,hedefAy:1,hedefYil:yil+1,hedefVergi,vergiYili:yil+1};
 const eski=maasKatsayilari(donem,'maas');
 const k=tahminKatsayilari(eski,hedef);
 expect(k.vergi).toEqual(hedefVergi);
 const devreden={ay:12,oncekiMatrah:800000,kullanilanGvIstisna:400,kullanilanDvIstisna:110,kullanilanGv:460,kullanilanDv:112};
 const yeni=tahminVergiGirdisi(devreden,hedef,yil);
 expect(yeni).toMatchObject({ay:1,oncekiMatrah:0,kullanilanGvIstisna:0,kullanilanDvIstisna:0,kullanilanGv:0,kullanilanDv:0});
 const g={...formGirdisi,...yeni};
 const aylik=memurMaas({...g,kip:'maas'},k,parametreler,dereceler);
 const fark=memurMaas({...g,kip:'fark14'},k,parametreler,dereceler);
 if(aylik.eksik||fark.eksik)throw Error('Bordro eksik.');
 expect(aylik.gvKullanilanIstisna).toBe(2720);
 expect(fark.gvKullanilanIstisna).toBe(0);
 const soz=sozlesmeliMaas({...yeni,ucret:40000,ekOdemeOran:70,esCalismiyor:false,sendika:false,kucuk:0,buyuk:0,engelliKucuk:0,engelliBuyuk:0},k,parametreler);
 expect(soz.gvKullanilanIstisna).toBe(2720);
});

for(const soz of [false,true]){
 test((soz?'4/B':'Memur')+' aralıkta kullanılan GV, ocak seçimine taşınmaz',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-12-10T10:00:00Z'));
  await page.goto(soz?'/sozlesmeli-memur-maas-hesaplama/':'/memur-maas-hesaplama/');
  await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
  const gv=page.locator(soz?'#kullanilanGv':'#kullanilanGvIstisna');
  await gv.fill('400');
  await page.locator(soz?'#butceDonemi':'#donem').selectOption('2027-01-01');
  await expect(gv).toHaveValue('0');
  await expect(page.locator('#ay')).toHaveValue('1');
  await page.locator('#asgariSenaryo').fill('20000');
  await expect(page.locator(soz?'[data-d-gvist]':'[data-m-gvKullanilanIstisna]')).toContainText('2.550,00');
 });
}

