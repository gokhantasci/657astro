import {test,expect} from '@playwright/test';
import {tarifeler,yilinKayitlari} from '../src/lib/tarife-arsivi';
import {tamTablolar as ucretler} from '../src/lib/tebligat-veri';
import {baslayanlar} from '../src/lib/yargilama-gideri';
import arsiv from '../src/data/tarife-arsivi.json' with {type:'json'};
import {kontrolListesi} from '../src/lib/veri-kontrol';
import {yargiHaritasiVerisi} from '../src/lib/yargi-haritasi-veri';
import {adliKayitlar} from '../src/lib/adlicevre';

test('resmî cetvellerin yılları, tutarları ve aynı mevzuat adları ayrılır',()=>{
 expect(tarifeler).toHaveLength(18);
 const kep=arsiv.find(t=>t.slug==='pttkep')!.kayitlar;
 expect(baslayanlar(kep,'2027-01-03').map(r=>[r.baslangic,r.bitis])).toEqual([['2024-02-01','2024-10-31'],['2024-11-01','2025-12-14'],['2025-12-15',null]]);
 expect(baslayanlar(kep,'2027-01-04')).toEqual(kep);
 expect(kep.map(r=>[r.baslangic,r.bitis])).toEqual([['2024-02-01','2024-10-31'],['2024-11-01','2025-12-14'],['2025-12-15','2027-01-03'],['2027-01-04',null]]);
 expect(kep.at(-1)!.kalemler.map(k=>k.tutar)).toEqual([11,11,3.6,3.6,265,0,240,370,630,630,.7,.4]);
 // Arşivdeki iletim ücretleri yargılama gideri hesabındakilerle aynı kalır.
 for(const [ad,satirlar] of [['KEP iletimi · 0–5 MB',ucretler.kep],['e-Yazışma iletimi · 0–5 MB',ucretler.eyazisma]] as const)for(const r of kep)expect(r.kalemler.find(k=>k.ad===ad)!.tutar,ad+r.baslangic).toBe(satirlar.find(s=>s.baslangic===r.baslangic)!.tutar);
 for(const t of tarifeler){for(const year of [2024,2025,2026])expect(yilinKayitlari(t,year).length,t.slug+' '+year).toBeGreaterThan(0);for(const r of t.kayitlar)expect(r.kalemler.length,t.slug+' '+r.baslangic).toBeGreaterThan(0);}
 const bil=tarifeler.find(t=>t.slug==='bilirkisilik-asgari')!;
 expect(bil.kayitlar.map(r=>r.kalemler.find(k=>k.ad==='Ağır ceza')!.tutar)).toEqual([2200,3200,4100,5300]);
 expect(tarifeler.find(t=>t.slug==='satis-giderleri')!.kayitlar.map(r=>r.kalemler[0].tutar)).toEqual([25000,36000,40000,52000]);
 expect(tarifeler.find(t=>t.slug==='taniklik')!.kayitlar).toEqual(tarifeler.find(t=>t.slug==='cmk-taniklik')!.kayitlar);
 const iflas=tarifeler.find(t=>t.slug==='iflas-idaresi')!;expect(yilinKayitlari(iflas,2025)[0].baslangic).toBe('2024-01-01');
 expect(kontrolListesi(2027,1).filter(k=>k.id.startsWith('maas-')).every(k=>!k.girildi)).toBe(true);
});
test('CMK arşivi geçiş tarihlerini, baro gruplarını ve kesintisiz kapsamı korur',()=>{
 const cmk=tarifeler.find(t=>t.slug==='cmk-mudafi')!;
 expect(cmk.kayitlar[0].baslangic).toBe('1993-03-31');
 for(const [i,kayit] of cmk.kayitlar.slice(1).entries()){
  expect(Date.parse(kayit.baslangic)-Date.parse(cmk.kayitlar[i].bitis!)).toBe(86_400_000);
 }
 expect(yilinKayitlari(cmk,2006).map(k=>k.baslangic)).toEqual(['2005-12-04','2006-01-24','2006-11-28','2006-12-19']);
 const artis=cmk.kayitlar.find(k=>k.baslangic==='1998-03-31')!;
 expect(artis.kalemler.find(k=>k.ad==='Ağır ceza mahkemesi · 2. grup')).toMatchObject({tutar:13_500_000,birim:'eski TL'});
 expect(yilinKayitlari(cmk,2007)[0].kalemler.find(k=>k.ad==='Soruşturma evresi')).toMatchObject({tutar:130,birim:'YTL'});
 expect(yilinKayitlari(cmk,2019)[0].kalemler.some(k=>k.ad==='Seri muhakeme')).toBe(false);
 expect(yilinKayitlari(cmk,2020)[0].kalemler.find(k=>k.ad==='Seri muhakeme')?.tutar).toBe(298);
});

test('harita adli teşkilatın faal kayıtları ve HSK düzeltmeleriyle aynıdır',()=>{
 const d=yargiHaritasiVerisi();expect(Object.keys(d.iller)).toHaveLength(81);
 expect(d.iller['44'].bam).toBe('Malatya BAM');
 expect(d.iller['74'].bam).toBe('Ankara BAM');expect(d.iller['67'].bam).toBe('Ankara BAM');
 expect(d.iller['18'].ilceler.find(i=>i.ad==='Çerkeş')!.bagli_acm).toBe('Çankırı');
 const faal=adliKayitlar.filter(k=>k.kaynak?.durum==='Faal');
 expect(Object.values(d.iller).reduce((n,il)=>n+il.adliye_sayisi,0)).toBe(faal.length);
 for(const il of Object.values(d.iller)){expect(il.adliyeler.length).toBe(il.adliye_sayisi);for(const a of il.adliyeler){const k=faal.find(k=>k.kaynak?.il===il.ad&&k.kaynak.mahal===a.mahal);expect(k?.kaynak?.bagli_acm).toBe(a.bagli_acm);}}
});
test('tarife arama, geçmiş yıl ve grafik kalemi birlikte çalışır',async({page})=>{
 await page.goto('/bolum/tarifeler/');await page.locator('#tarife-ara').fill('HMK');await expect(page.locator('[data-tarife-ad]:visible')).toHaveCount(3);
 await page.goto('/tarifeler/satis-giderleri/');await page.locator('[data-tarife-yil]').selectOption('2025');await expect(page.locator('[data-tarife-kayit]:visible')).toHaveCount(1);await expect(page.locator('[data-tarife-karsilastirma]')).toContainText('36.000');await expect(page.locator('[data-tarife-karsilastirma]')).toContainText('+44%');
 await page.locator('[data-tarife-kalem]').selectOption('Taşınır mallar');await expect(page.locator('[data-tarife-karsilastirma]')).toContainText('3.000');
});
test('harita renkleri ortak portal tokenlarından gelir ve klavye seçimi çalışır',async({page})=>{
 await page.goto('/yargi-haritasi/');const il=page.locator('#il-01');await expect(il).toHaveAttribute('role','button');
 expect(await il.evaluate(el=>el.getAttribute('style'))).toContain('var(--color-');
 // Bölge rengi tokens.css'teki harita paletinden çözülür.
 expect(await il.evaluate(el=>{const ad=el.getAttribute('style')!.match(/--color-yargi-\d+/)![0];const o=document.createElement('i');o.style.color=getComputedStyle(document.documentElement).getPropertyValue(ad);document.body.append(o);const renk=getComputedStyle(o).color;o.remove();return getComputedStyle(el.querySelector('path')!).fill===renk;})).toBe(true);
 await il.focus();await page.keyboard.press('Enter');await expect(page.locator('#yargi-detay-paneli h2')).toHaveText('Adana');
});
test('dönem onayları ayrı saklanır, eski rehber ve sayaç açıklaması korunur',async({page})=>{
 await page.goto('/veri-guncelleme/');await page.locator('[data-kontrol-yil]').selectOption('2027');
 const check=page.locator('[data-kontrol-id="maas-memur_maas_aylik_katsayi"]');await check.check();await page.reload();await expect(check).toBeChecked();
 await page.locator('[data-kontrol-yari]').selectOption('2');await expect(check).not.toBeChecked();
 await page.locator('[data-kontrol-yil]').selectOption('2026');await page.locator('[data-kontrol-yari]').selectOption('1');
 const row=page.locator('tr').filter({has:page.locator('[data-kontrol-id="maas-memur_maas_aylik_katsayi"]')});await expect(row.locator('input:disabled')).toBeChecked();
 await expect(page.getByRole('heading',{name:'Enflasyon girişi ve TÜİK Excel'})).toBeVisible();await expect(page.getByRole('heading',{name:'Geri sayım sayacına tarih ve kaynak girme'})).toBeVisible();
});
test('portal sayfaları mobil genişliklerde taşmaz ve iki temada okunur',async({page})=>{
 for(const path of ['/bolum/tarifeler/','/tarifeler/lisansli-yediemin/','/veri-guncelleme/','/yargi-haritasi/']){
  for(const w of [320,375,414,768]){await page.setViewportSize({width:w,height:900});await page.goto(path);await expect(page.locator('main h1')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' '+w).toBe(true);}
  await page.setViewportSize({width:1440,height:1000});await page.goto(path);await page.screenshot({path:'artifacts/tarife-qa/'+path.split('/').filter(Boolean).join('-')+'-light.png',fullPage:false});await page.evaluate(()=>document.documentElement.dataset.theme='dark');await page.screenshot({path:'artifacts/tarife-qa/'+path.split('/').filter(Boolean).join('-')+'-dark.png',fullPage:false});
 }
});
test('tarife sayfaları başlık içinde, diğer portal sayfaları üst rozette okunma sayısını gösterir',async({page})=>{
 await page.route('**/_657-servis/api/okunma',r=>r.fulfill({json:{sayi:68,bugun:2,baslangic:'2026-11-05T22:34:49Z'}}));
 await page.route('**/_657-servis/api/okunma/siralama?donem=toplam',r=>r.fulfill({json:{okunmalar:[{path:'/tarifeler/avukatlik-asgari-ucret/',sayi:68},{path:'/tarifeler/cmk-mudafi/',sayi:19}]}}));
 for(const w of [375,1440]){
  await page.setViewportSize({width:w,height:900});
  await page.goto('/tarifeler/avukatlik-asgari-ucret/?yil=hepsi');
  const rozet=page.locator('.portal-sayfa-basligi [data-sayfa-okunma] .sayfa-okunma__rozet');
  await expect(rozet).toBeVisible();
  await expect(rozet).toContainText('Bugün: 2');
  await expect(rozet).toContainText('Toplam: 68 kez okundu');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
 }
 await page.goto('/bolum/tarifeler/');
 await expect(page.locator('.tarife-alt [data-sayfa-okunma]')).toBeVisible();
 await expect(page.locator('[data-belge-sayac-yol="/tarifeler/avukatlik-asgari-ucret/"]')).toHaveText('68');
 await page.goto('/kesinlesme/');
 await expect(page.locator('.sayfa-okunma-bandi [data-sayfa-okunma] .sayfa-okunma__rozet')).toBeVisible();
});

test('33469 sayılı Resmî Gazete tarifeleri 2027 döneminde başlar',()=>{
 const veriler = (slug:string,yil:number) => {
  const kayitlar = yilinKayitlari(tarifeler.find(t=>t.slug===slug)!,yil);
  expect(kayitlar).toHaveLength(1);
  return kayitlar[0].kalemler.map(k=>k.tutar);
 };
 expect(veriler('cmk-taniklik',2026)).toEqual([130,200]);
 expect(veriler('cmk-taniklik',2027)).toEqual([170,260]);
 expect(veriler('satis-giderleri',2027)).toEqual([52000,36400,39000,45500,50700,5200]);
 const depo=veriler('lisansli-yediemin',2027);
 expect(depo).toHaveLength(51);
 expect(depo.slice(3,6)).toEqual([160,145,95]);
 expect(depo.slice(-9)).toEqual([1,2,15,800,1600,1270,4770,1440,4770]);
});

test('noterlik arşivi 2023–2027 resmî ilanlarını ve 2027 kontrol işaretini taşır',()=>{
 const n=tarifeler.find(t=>t.slug==='noterlik')!;
 expect(n.kayitlar.map(r=>r.baslangic)).toEqual(['2023-03-08','2024-04-06','2025-01-01','2026-01-01','2026-08-26','2027-01-01']);
 for(const [i,k] of n.kayitlar.slice(1).entries())expect(Date.parse(k.baslangic)-Date.parse(n.kayitlar[i].bitis!)).toBe(86_400_000);
 const tutar=(r:(typeof n.kayitlar)[number],ad:string)=>r.kalemler.find(k=>k.ad===ad)?.tutar;
 expect(n.kayitlar.map(r=>tutar(r,'Asgari noter ücreti · işlem başına'))).toEqual([17.32,30.31,44.56,58.82,58.82,77.64]);
 expect(n.kayitlar.map(r=>tutar(r,'Yazı · sayfa'))).toEqual([23.76,41.58,61.12,80.68,80.68,106.5]);
 expect(n.kayitlar.map(r=>tutar(r,'Çevirme · sayfa'))).toEqual([196.62,344.09,505.81,667.67,667.67,881.32]);
 expect(tutar(n.kayitlar[0],'Elektronik tespit · ilk 1 MB')).toBeUndefined();
 expect(tutar(n.kayitlar[3],'Evrak aslı teslimi · yol masrafı üst sınırı')).toBeUndefined();
 expect(tutar(n.kayitlar[4],'Evrak aslı teslimi · yol masrafı üst sınırı')).toBe(750);
 expect(yilinKayitlari(n,2024).map(r=>r.baslangic)).toEqual(['2023-03-08','2024-04-06']);
 expect(tutar(yilinKayitlari(n,2027)[0],'Evrak aslı teslimi · yol masrafı üst sınırı')).toBe(1000);
 const k27=Object.fromEntries(kontrolListesi(2027,1).map(k=>[k.id,k.girildi]));
 for(const slug of ['noterlik','taniklik','cmk-taniklik','satis-giderleri','lisansli-yediemin','bilirkisilik-asgari','hmk-gider-avansi','hmk-tanik'])expect(k27['tarife-'+slug],slug).toBe(true);
 for(const slug of ['cmk-mudafi','uzlastirmaci'])expect(k27['tarife-'+slug],slug).toBe(false);
 expect(kontrolListesi(2028,1).filter(k=>k.id.startsWith('tarife-')).some(k=>k.girildi)).toBe(false);
});
test('noterlik sayfası dönemleri gösterir ve 2027 haberinden bağlanır',async({page})=>{
 await page.goto('/tarifeler/noterlik/');await expect(page.locator('main h1')).toHaveText('Noterlik Ücret Tarifesi');
 await expect(page.locator('[data-tarife-ozet]')).toContainText('106,5');
 await page.locator('[data-tarife-yil]').selectOption('2024');await expect(page.locator('[data-tarife-kayit]:visible')).toHaveCount(2);
 for(const w of [320,375]){await page.setViewportSize({width:w,height:900});await page.goto('/tarifeler/noterlik/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'noterlik '+w).toBe(true);}
 await page.goto('/2027-noterlik-ucret-tarifesi/');await expect(page.locator('main a[href="/tarifeler/noterlik/"]')).toBeVisible();
 await page.goto('/bolum/tarifeler/');await expect(page.locator('main a[href="/tarifeler/noterlik/"]:visible').first()).toBeVisible();
});

test('33472 sayılı Resmî Gazete · üç cetvel 1 Ocak 2027’de değişir',()=>{
 for (const [slug,no,eski,yeni] of [
  ['bilirkisilik-asgari',6,[2200,2200,2200,3600,2800,4100,3600,2200,2200,3600,4100,4200,5100,5900],[3000,3000,3000,4600,3600,5300,4600,3000,3000,4600,5300,5400,6600,9000]],
  ['hmk-gider-avansi',7,[530,5],[700,5]],
  ['hmk-tanik',8,[130,200],[170,260]],
 ] as const){
  const t=tarifeler.find(t=>t.slug===slug)!;
  for(const [gun,tutarlar] of [['2026-12-31',eski],['2027-01-01',yeni]] as const){
   const kayit=t.kayitlar.filter(r=>r.baslangic<=gun&&(!r.bitis||r.bitis>=gun));
   expect(kayit,slug).toHaveLength(1);
   expect(kayit[0].kalemler.map(k=>k.tutar)).toEqual(tutarlar);
   if(gun==='2027-01-01')expect(kayit[0].kaynak).toBe(`https://www.resmigazete.gov.tr/eskiler/2026/12/20261226-${no}.htm`);
  }
 }
});
