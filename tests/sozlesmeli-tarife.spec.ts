import {test,expect} from '@playwright/test';
import raw from '../src/data/sozlesmeli-unvanlar.json' with {type:'json'};
import fixtures from './fixtures/sozlesmeli-maas.json' with {type:'json'};
import {sozlesmeliTarife,sozlesmeliArsivReferansi,sozlesmeliUcretiDonemeTasi} from '../src/lib/sozlesmeli-tarife';
import {sozlesmeliKurumVaryantlari} from '../src/lib/sozlesmeli-kaynak';
import {sozlesmeliArsivSatirlari} from '../src/lib/sozlesmeli-ucret-arsivi';
import {sozlesmeliMaas,sozlesmeliOncekiMatrah} from '../src/lib/diger-maas';
import {donem,maasKatsayilari,parametreler} from '../src/lib/maas-veri';
const k=maasKatsayilari(donem,'maas');
const bos={esCalismiyor:false,sendika:false,kucuk:0,buyuk:0,engelliKucuk:0,engelliBuyuk:0,ay:10};
for(const f of fixtures.ornekler)test(`Memurlar.net 4/B: ${f.unvan}, ${f.hizmetYili} yıl`,()=>{
 const u=raw.unvanlar.find(u=>u.kaynakUnvan===f.unvan)!;
 const t=sozlesmeliTarife(u,f.varyant,f.hizmetYili,k.aylik,raw.aylikKatsayi);
 expect(t.ucret).toBe(f.ucret);expect(t.ekOdemeOran).toBe(f.ekOdemeOran);
 const r=sozlesmeliMaas({...bos,...t,istisnaBaslangicAyi:f.istisnaBaslangicAyi,oncekiMatrah:f.oncekiMatrah},k,parametreler);
 expect(Math.abs(r.vergiMatrahi-f.matrah)).toBeLessThanOrEqual(.011);
 expect(Math.abs(r.gelir-f.gelir)).toBeLessThanOrEqual(.011);
 // Kaynaktaki GV/DV istisnası yerine ortak resmî 2026 istisnasıyla hesaplanan net.
 expect(Math.abs(r.net-f.resmiNet)).toBeLessThanOrEqual(.021);
});
test('bütün sözleşmeli unvan ve alt koşullarının başlangıç cetveli var; bilinmeyen yıl tahmin edilmez',()=>{
 expect(raw.unvanlar).toHaveLength(60);
 expect(new Set(raw.unvanlar.map(u=>u.kaynakUnvan)).size).toBe(58);
 for(const u of raw.unvanlar)for(const v of u.varyantlar){
  expect(v.yillar).toHaveLength(26);
  if((u as {otomatikEngel?:string}).otomatikEngel)expect(()=>sozlesmeliTarife(u,v.id,0,k.aylik,raw.aylikKatsayi)).toThrow();
  else expect(sozlesmeliTarife(u,v.id,0,k.aylik,raw.aylikKatsayi).ucret).toBeGreaterThan(0);
 }
 const u=raw.unvanlar.find(u=>u.id==='2')!;
 expect(()=>sozlesmeliTarife(u,u.varyantlar[0].id,10,k.aylik,raw.aylikKatsayi)).toThrow('kaynakta ücret bulunamadı');
 expect(()=>sozlesmeliTarife(u,u.varyantlar[0].id,1.5,k.aylik,raw.aylikKatsayi)).toThrow('tam sayı');
 const v=raw.unvanlar.find(u=>u.id==='4')!;
 const eski=sozlesmeliTarife(v,'0',0,k.aylik,raw.aylikKatsayi);
 const yeni=sozlesmeliTarife(v,'0',0,k.aylik*1.1,raw.aylikKatsayi);
 expect(yeni.ucret).toBe(Number((eski.ucret*1.1).toFixed(2)));expect(yeni.ekOdemeOran).toBe(eski.ekOdemeOran);
});
test('önceki matrah ortak ay katsayılarıyla birikir; eksik dönemi ve ters sözleşme ayını reddeder',()=>{
 const g={...bos,ucret:50000,ekOdemeOran:65,ay:3};
 const ayliklar=[{ay:1,k:{...k,aylik:k.aylik/2}},{ay:2,k}];
 expect(sozlesmeliOncekiMatrah(g,1,k,ayliklar,parametreler)).toBe(64500);
 expect(sozlesmeliOncekiMatrah(g,3,k,ayliklar,parametreler)).toBe(0);
 expect(()=>sozlesmeliOncekiMatrah(g,4,k,ayliklar,parametreler)).toThrow('sonra olamaz');
 expect(()=>sozlesmeliOncekiMatrah(g,1,k,[],parametreler)).toThrow('katsayıları eksik');
});
// 15 Aralık sonrasında sayfa gelecek dönemi seçer; tarife beklentileri yürürlükteki döneme göredir.
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-12-01T09:00:00Z'));});
test('unvan, öğrenim, hizmet yılı, elle ücret ve sıfırlama',async({page})=>{
 await page.goto('/sozlesmeli-memur-maas-hesaplama/');await page.evaluate(()=>document.querySelectorAll('details.maas-bolum').forEach(d=>{d.open=true;}));
 await expect(page.locator('#unvan')).toHaveValue('58');
 await expect(page.locator('#varyant')).toHaveValue('1');await expect(page.locator('#ucret')).toHaveValue('34718,6');
 await expect(page.locator('[data-d-ucret-kaynak-kutu]')).toBeHidden();
 await page.locator('#varyant').selectOption('0');await expect(page.locator('[data-d-ucret-kaynak-kutu]')).toBeVisible();await expect(page.locator('#ucret')).toHaveValue('27155,2');
 await page.locator('#unvan').selectOption('4');const ilk=await page.locator('#ucret').inputValue();
 await page.locator('#hizmetYili').fill('15');await expect(page.locator('#ucret')).not.toHaveValue(ilk);
 await expect(page.locator('#ekOdemeOran')).toHaveValue('140');
 await page.locator('#ucretYontemi').selectOption('elle');await page.locator('#ucret').fill('50.000,50');await page.locator('#ekOdemeOran').fill('65');
 await page.locator('#matrahYontemi').selectOption('elle');await page.locator('#oncekiMatrah').fill('0');
 await expect(page.locator('[data-d-hata]')).toBeHidden();
 await page.locator('#kucuk').selectOption('1');await expect(page.locator('#ucret')).toHaveValue('50.000,50');
 await page.locator('#ucret').fill('');await expect(page.locator('[data-d-net]')).toHaveText('—');
 await page.locator('#ucretYontemi').selectOption('otomatik');await expect(page.locator('[data-d-hata]')).toBeHidden();
 await page.getByRole('button',{name:'Sıfırla',exact:true}).click();
 await expect(page.locator('#unvan')).toHaveValue('58');await expect(page.locator('#varyant')).toHaveValue('1');await expect(page.locator('#ucret')).toHaveValue('34718,6');
 for(const u of raw.unvanlar){await page.locator('#unvan').selectOption(u.id);if((u as {otomatikEngel?:string}).otomatikEngel){await expect(page.locator('[data-d-hata]')).toBeVisible();await expect(page.locator('[data-d-net]')).toHaveText('—');}else await expect(page.locator('[data-d-hata]')).toBeHidden();}
 await page.locator('#unvan').selectOption('2');await page.locator('#hizmetYili').fill('10');await expect(page.locator('[data-d-net]')).toHaveText('—');
 await expect(page.locator('#ucret')).toHaveValue('');
 await page.locator('#ucretYontemi').selectOption('elle');await page.locator('#ucret').fill('50000');await page.locator('#ekOdemeOran').fill('20');await expect(page.locator('[data-d-hata]')).toBeHidden();
});

test('HMB oranları ve resmî İçişleri Ek-3 kaynakları',()=>{
 expect(sozlesmeliUcretiDonemeTasi(30000,1.170211,1.575512)).toBe(40390.42);
 const unvanlar=sozlesmeliKurumVaryantlari(raw.unvanlar);
 expect(unvanlar.flatMap(u=>u.varyantlar.filter(v=>v.id.startsWith('icisleri-')))).toHaveLength(15);
 const guvenlik=unvanlar.find(u=>u.id==='60')!;
 expect(sozlesmeliTarife(guvenlik,'0',0,k.aylik,raw.aylikKatsayi).ekOdemeOran).toBe(91);
 expect(sozlesmeliTarife(guvenlik,'1',0,k.aylik,raw.aylikKatsayi).ekOdemeOran).toBe(83);
 const katip=unvanlar.find(u=>u.id==='58')!;
 expect(sozlesmeliTarife(katip,'1',0,k.aylik,raw.aylikKatsayi).ucret).toBe(34718.60);
 expect(sozlesmeliTarife(katip,'memurlar-lisans',0,k.aylik,raw.aylikKatsayi).ucret).toBe(30697.90);
 expect(sozlesmeliTarife(katip,'danistay-onlisans',0,k.aylik,raw.aylikKatsayi).ucret).toBe(35395.64);
 expect(sozlesmeliTarife(katip,'danistay-lise',0,k.aylik,raw.aylikKatsayi).ucret).toBe(34718.73);
 const m=unvanlar.find(u=>u.id==='36')!;
 expect(sozlesmeliTarife(m,'icisleri-standart',0,k.aylik,raw.aylikKatsayi).ucret).toBeCloseTo(59286.98,2);
 expect(sozlesmeliTarife(m,'icisleri-standart',20,k.aylik,raw.aylikKatsayi).ucret).toBeLessThan(sozlesmeliTarife(m,'icisleri-standart',21,k.aylik,raw.aylikKatsayi).ucret);
});
test('kurum seçimi, kaynak linki, 721 ödeme ve tavan',async({page})=>{
 await page.goto('/sozlesmeli-memur-maas-hesaplama/');await page.evaluate(()=>document.querySelectorAll('details.maas-bolum').forEach(d=>{d.open=true;}));
 await page.locator('#unvan').selectOption('36');await page.locator('#varyant').selectOption('icisleri-standart');
 await expect(page.locator('[data-d-ucret-kaynagi]')).toContainText('İçişleri Ek-3');
 await expect(page.locator('[data-d-ucret-kaynak-link]')).toHaveAttribute('href',/icisleri.gov.tr/);
 await expect(page.locator('[data-d-satirlar]')).toContainText('721 gösterge');
 await page.locator('#unvan').selectOption('58');await page.locator('#varyant').selectOption('danistay-lise');
 await expect(page.locator('#ucret')).toHaveValue('34718,73');await expect(page.locator('[data-d-adalet]')).toBeHidden();
 await expect(page.locator('[data-d-satirlar]')).toContainText('%100');
 await page.locator('#unvan').selectOption('22');await expect(page.locator('[data-d-net]')).toHaveText('—');
 await page.locator('#ucretYontemi').selectOption('elle');await page.locator('#ucret').fill('80000');await page.locator('#ekOdemeOran').fill('70');await expect(page.locator('[data-d-hata]')).toContainText('tavanını aşmamalıdır');
 await page.locator('#ucret').fill('40000');await expect(page.locator('[data-d-hata]')).toBeHidden();
});

test('4/B arşivi belge tutarını ve resmî artış referansını ayırır',()=>{
 const rows=sozlesmeliArsivSatirlari(new Map(raw.unvanlar.map(u=>[u.id,u.ad])));
 expect(rows).toHaveLength(188);
 expect(rows.every(r=>r.brut>0&&r.kaynak.startsWith('https://'))).toBe(true);
 const asdep=rows.find(r=>r.unvanIds.includes('1')&&r.brut===5344.20);
 expect(asdep).toMatchObject({tarih:'2021-01-01',referans:50786.29,hizmet:'5 yıldan az'});
 expect(rows.find(r=>r.brut===39635.88)).toMatchObject({tarih:'2026-07-01',referans:null});
 expect(rows.find(r=>r.brut===2620)).toMatchObject({tarih:'2019-07-01',referans:null});
 expect(sozlesmeliArsivReferansi(5344.20,.165786,1.6)).toBeNull();
 expect(sozlesmeliArsivReferansi(5344.20,null,1.575512)).toBeNull();
});

test('4/B arşivi mobilde filtrelenir, eski bordro notu gösterilmez',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/sozlesmeli-memur-maas-hesaplama/');
 const archive=page.locator('#sozlesme-ucreti-arsivi');
 await expect(page.locator('#ucret')).toHaveValue('34718,6');
 await expect(page.locator('[data-d-ucret-kaynak-kutu]')).toBeHidden();
 await page.getByRole('link',{name:'Kurumların yayımladığı brüt ücretlere bak'}).click();
 await expect(archive.locator('[data-arsiv-sayi]')).toHaveText('4 ücret kaydı');
 await archive.locator('[data-arsiv-unvan]').selectOption('1');
 await expect(archive.locator('[data-arsiv-sayi]')).toHaveText('5 ücret kaydı');
 const row=archive.getByRole('row').filter({hasText:'50.786,29 TL'});
 await expect(row).toContainText('5.344,20 TL');
 await expect(row.getByRole('link')).toHaveAttribute('href',/aile\.gov\.tr/);
 await archive.locator('[data-arsiv-yil]').selectOption('2026');
 await expect(archive.locator('[data-arsiv-sayi]')).toHaveText('Bu unvan ve yıl için arşivde ücret kaydı bulunamadı.');
 await archive.locator('[data-arsiv-unvan]').selectOption('31');
 await expect(archive.getByRole('cell',{name:'39.635,88 TL',exact:true}).first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
