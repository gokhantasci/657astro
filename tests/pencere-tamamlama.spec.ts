import {test,expect} from '@playwright/test';
import {enflasyonDonemleri,enflasyonSchema} from '../src/lib/enflasyon-veri';
import {enflasyonFarki} from '../src/lib/enflasyon';
import {ayarlar} from '../src/lib/settings';

test('enflasyon önceki yarıyıl ve muhtar netinde damga vergisi',()=>{
 const d=enflasyonDonemleri[0],k=ayarlar.donemler[0];
 const r=enflasyonFarki({bazEndeks:d.baz_endeks.deger,topluSozlesmeZam:d.toplu_sozlesme.zam,sonrakiZam:d.sonraki_zam.zam,aylar:d.aylar.map(a=>({degisim:a.degisim??0,endeks:a.endeks}))},k,ayarlar.sabitler);
 expect(r.fark).toBe(6.09);expect(r.kumulatifZam).toBe(13.52);
 expect(enflasyonSchema.safeParse({...d,aylar:[d.aylar[0],d.aylar[0],...d.aylar.slice(2)]}).success).toBe(false);
 const n=enflasyonFarki({bazEndeks:100,topluSozlesmeZam:0,sonrakiZam:0,aylar:[]},{...k,memur_maas_aylik_katsayi:3,asgari_ucret:1,damga_orani_binde:7.59},ayarlar.sabitler);
 expect(n.mevcut.muhtar).toBe(43914.14);
});

test('sözleşmeli ve emekli hesapları seçili bütçe dönemini kullanır',async({page})=>{
 for(const path of ['/sozlesmeli-memur-maas-hesaplama/','/emekli-memur-maas-hesaplama/']){
  await page.goto(path);const first=await page.locator('[data-d-net]').textContent();
  await page.locator('#butceDonemi').evaluate((el:HTMLSelectElement)=>{el.value='2026-01-01';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));});
  await expect(page.locator('[data-d-hata]')).toBeHidden();await expect(page.locator('[data-d-net]')).not.toHaveText(first!);
  await expect(page.locator('[data-d-katsayi]')).toHaveText('1,387871');
  if(path.includes('sozlesmeli'))await expect(page.locator('#ay option').first()).toHaveAttribute('value','1');
 }
});

test('yolluk H cetveli otomatik derece/ek gösterge ve elle üst görev seçimi',async({page})=>{
 await page.goto('/surekli-gorev-yollugu/');
 await page.locator('#yollukDerece').selectOption('5');await page.locator('#yollukKadroDerece').selectOption('5');
 await page.locator('#yollukEkGosterge').fill('0');await expect(page.locator('#gundelik')).toHaveValue('850');
 await page.locator('#yollukEkGosterge').fill('3600');await expect(page.locator('#gundelik')).toHaveValue('870');
 await page.locator('#gundelik').selectOption('925');await expect(page.locator('#yollukYontemi')).toHaveValue('0');
 await page.locator('#yollukEkGosterge').fill('');await expect(page.locator('#gundelik')).toHaveValue('925');
});

test('yazılar kategorileri, 50 kayıt sayfalama ve tür filtresi',async({page})=>{
 await page.goto('/yazilar/');await expect(page.locator('[data-yazi-kaydi]:visible')).toHaveCount(50);
 const first=await page.locator('[data-yazi-kaydi]:visible').first().textContent();
 await page.locator('[data-yazi-sonraki]').click();expect(await page.locator('[data-yazi-kaydi]:visible').first().textContent()).not.toBe(first);
 await page.locator('#yazi-ara').fill('Yazı işleri müdürü');await expect(page.locator('[data-yazi-kaydi]:visible')).not.toHaveCount(0);
 await page.goto('/yazilar/kategori/ekonomi/');await expect(page.locator('h1')).toHaveText('Ekonomi yazıları');
 await expect(page.locator('[data-yazi-kaydi]:visible')).not.toHaveCount(0);
});

test('yazılar: bugün, bu hafta, bu ay, bu yıl, tüm zamanlar ayrı ayrı; tahmini okuma süresi ve okunma sayıları',async({page})=>{
 const ornekYol='/ptt-uets-ucret-tarifesi-guncellemesi-yayimladi/';
 const donemSayilari:Record<string,number>={bugun:17,hafta:84,ay:230,yil:640,toplam:5000};
 await page.route('**/_657-servis/api/okunma/siralama*',async(route)=>{
  const donem=new URL(route.request().url()).searchParams.get('donem')||'bugun';
  await route.fulfill({json:{donem,okunmalar:[{path:ornekYol,sayi:donemSayilari[donem]??0}]}});
 });
 await page.route('**/_657-servis/api/okunma',async(route)=>{
  await route.fulfill({json:{sayi:50,bugun:5,baslangic:'2026-11-05T00:00:00Z'}});
 });
 await page.goto('/yazilar/');
 for(const donem of ['bugun','hafta','ay','yil','toplam']){
  const kart=page.locator(`[data-yazi-donem="${donem}"]`);
  await expect(kart).toBeVisible();
  await expect(kart).toContainText('PTT UETS Ücret Tarifesi');
 }
 await expect(page.locator('[data-yazi-donem="bugun"]')).toContainText('17');
 await expect(page.locator('[data-yazi-donem="hafta"]')).toContainText('84');
 await expect(page.locator('[data-yazi-donem="ay"]')).toContainText('230');
 await expect(page.locator('[data-yazi-donem="yil"]')).toContainText('640');
 await expect(page.locator('[data-yazi-toplam-okunma]')).toContainText('okunma');
 await expect(page.locator('[data-yazi-kaydi][data-tur="Haber"] .yazi-okuma-sure').first()).toContainText(/\d+ dk okuma/);
 await expect(page.locator(`[data-yazi-okunma="${ornekYol}"]`)).toContainText('okunma');
 for(const width of [1280,900]){
  await page.setViewportSize({width,height:900});
  await page.evaluate(()=>document.fonts.ready);
  const satirlar=await page.evaluate(()=>{
   const kartlar=Array.from(document.querySelectorAll<HTMLElement>('[data-yazi-kaydi]:not([hidden])')).slice(0,12);
   const gruplar:Array<{kartTop:number;altlar:Array<{top:number;bottom:number}>}>=[];
   for(const kart of kartlar){
    const meta=kart.querySelector<HTMLElement>('.yazi-alt-meta');
    if(!meta) continue;
    const kr=kart.getBoundingClientRect();
    const mr=meta.getBoundingClientRect();
    let grup=gruplar.find(g=>Math.abs(g.kartTop-kr.top)<=2);
    if(!grup){grup={kartTop:kr.top,altlar:[]};gruplar.push(grup);}
    grup.altlar.push({top:mr.top,bottom:mr.bottom});
   }
   return gruplar.filter(g=>g.altlar.length>=2);
  });
  expect(satirlar.length,`width=${width} coklu satir`).toBeGreaterThanOrEqual(2);
  for(const satir of satirlar){
   const tops=satir.altlar.map(a=>a.top);
   const bottoms=satir.altlar.map(a=>a.bottom);
   expect(Math.max(...bottoms)-Math.min(...bottoms),`width=${width} bottom hizasi`).toBeLessThanOrEqual(1.5);
   expect(Math.max(...tops)-Math.min(...tops),`width=${width} top cizgi hizasi`).toBeLessThanOrEqual(1.5);
  }
 }
 await page.setViewportSize({width:1280,height:900});
 await page.evaluate(()=>document.fonts.ready);
 const donemHiza=await page.evaluate(()=>{
  const kartRect=(id:string)=>{
   const kart=document.querySelector<HTMLElement>(`[data-yazi-donem="${id}"]`);
   if(!kart) return null;
   const ust=kart.querySelector<HTMLElement>('.donem-kart__ust');
   const ilk=kart.querySelector<HTMLElement>('.donem-liste li:first-child');
   const kr=kart.getBoundingClientRect();
   const ur=ust?.getBoundingClientRect();
   const ir=ilk?.getBoundingClientRect();
   return {
    top:kr.top,
    right:kr.right,
    ustBottom:ur?.bottom??0,
    ilkTop:ir?.top??0,
    ilkBottom:ir?.bottom??0,
   };
  };
  const baslikAsimi=Array.from(document.querySelectorAll<HTMLElement>('.donem-liste li a')).filter(a=>{
   const lh=parseFloat(getComputedStyle(a).lineHeight)||20;
   return a.getBoundingClientRect().height>lh*2+4;
  }).length;
  return {
   ust:[kartRect('bugun'),kartRect('hafta'),kartRect('ay')],
   alt:[kartRect('yil'),kartRect('toplam')],
   baslikAsimi,
  };
 });
 expect(donemHiza.baslikAsimi,'donem liste basliklari en fazla 2 satir').toBe(0);
 const [bugunR,haftaR,ayR]=donemHiza.ust;
 const [yilR,toplamR]=donemHiza.alt;
 expect(bugunR&&haftaR&&ayR&&yilR&&toplamR).toBeTruthy();
 expect(Math.max(bugunR!.top,haftaR!.top,ayR!.top)-Math.min(bugunR!.top,haftaR!.top,ayR!.top)).toBeLessThanOrEqual(1.5);
 expect(Math.max(bugunR!.ustBottom,haftaR!.ustBottom,ayR!.ustBottom)-Math.min(bugunR!.ustBottom,haftaR!.ustBottom,ayR!.ustBottom)).toBeLessThanOrEqual(1.5);
 expect(Math.max(bugunR!.ilkTop,haftaR!.ilkTop,ayR!.ilkTop)-Math.min(bugunR!.ilkTop,haftaR!.ilkTop,ayR!.ilkTop)).toBeLessThanOrEqual(1.5);
 expect(Math.max(bugunR!.ilkBottom,haftaR!.ilkBottom,ayR!.ilkBottom)-Math.min(bugunR!.ilkBottom,haftaR!.ilkBottom,ayR!.ilkBottom)).toBeLessThanOrEqual(1.5);
 expect(Math.abs(yilR!.top-toplamR!.top)).toBeLessThanOrEqual(1.5);
 expect(Math.abs(yilR!.ustBottom-toplamR!.ustBottom)).toBeLessThanOrEqual(1.5);
 expect(Math.abs(yilR!.ilkTop-toplamR!.ilkTop)).toBeLessThanOrEqual(1.5);
 expect(Math.abs(yilR!.ilkBottom-toplamR!.ilkBottom)).toBeLessThanOrEqual(1.5);
 expect(Math.abs(toplamR!.right-ayR!.right)).toBeLessThanOrEqual(2);
 await page.locator('#yazi-sirala').selectOption('bugun');
 await expect(page.locator('[data-yazi-kaydi]').first()).toHaveAttribute('data-yol',ornekYol);
 await page.setViewportSize({width:320,height:800});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

test('enflasyon açıklaması tahminle yenilenir, aylık haber ve önceki altı ay erişilir',async({page})=>{
 await page.goto('/enflasyon-farki-hesaplama-robotu/');
 await expect(page.locator('[data-e-anlatim]')).toContainText('bölme yoluyla');
 await page.locator('#ay-5').fill('4');await expect(page.locator('[data-e-anlatim]')).toContainText('pozitif enflasyon farkı');
 await page.getByRole('link',{name:'2026 Ocak - Haziran Dönemi'}).click();
 await expect(page.locator('h1')).toHaveText('2026 Ocak-Haziran enflasyon özeti');
 await page.getByRole('link',{name:'Haziran 2026 hesabı'}).click();await expect(page.locator('main')).toContainText('%13,52');
 await expect(page.locator('main')).toContainText('dosyadaki resmî değerlerdir');
});
