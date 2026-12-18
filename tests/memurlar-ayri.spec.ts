import {test,expect} from '@playwright/test';
import fixtures from './fixtures/memurlar-ayri-bordrolar.json' with {type:'json'};
import {memurMaas} from '../src/lib/memur-maas';
import {baslangicGirdi,donem,maasKatsayilari,parametreler,dereceler} from '../src/lib/maas-veri';
import {guncelYayin,unvanlar} from '../src/lib/maas-yazilari';
import {emekliOrnekleri} from '../src/lib/maas-statu-yayin';
import {yuvarla} from '../src/lib/vergi';
import ayri from '../src/data/ayri-rejim.json' with {type:'json'};

// K-975: memurlar.net listesinde olup motorda bulunmayan unvanlar. Kaynak bordro Ekim 2026, Ankara, bekâr, 0 yıl, 5510.
test('Memurlar.net ayrı kalemli unvanlar: gelir, iki prim ve net uzlaşması',()=>{
 const errors:unknown[]=[];const kat=maasKatsayilari(donem,'maas');
 expect(fixtures.length).toBeGreaterThan(10);
 for(const f of fixtures){
  const v=parametreler.unvanKurallari[f.kod].varyantlar![f.kosul];
  const r=memurMaas({...baslangicGirdi,unvan:f.kod,unvanKosulu:f.kosul,derece:f.derece,mezuniyet:v.mezuniyet,hizmetYili:0,ay:10,bes:false,kanun:5510},kat,parametreler,dereceler);
  if(r.eksik){errors.push({key:f.key,neden:r.eksikNedeni});continue;}
  const prim=r.kesintiler.find(x=>x.ad==='Emekli keseneği')?.tutar??0,gss=r.kesintiler.find(x=>x.ad==='GSS primi')?.tutar??0;
  // Gelir vergisi kaynakta kümülatif ve önceki aylara bağlıdır; damga ve GV farkı net uzlaşmasında ayrıştırılır.
  const checks={gelir:Math.abs(r.gelir-f.gelir),myo:Math.abs(f.emKes-prim),gss:Math.abs(f.gss-gss),netUzlasma:Math.abs(r.net-(f.net+f.damga-r.damga+f.emKes-prim+f.gss-gss+f.gv-r.gelirVergisi))};
  // Kaynağın "Gelir Vergisi Matrahı" satırı: vergiye tabi kalem ayrımını (ücret göstergesi vergili, tazminat göstergesi değil) sağlar.
  if('gvMatrahi' in f)Object.assign(checks,{gvMatrahi:Math.abs(r.vergiMatrahi-(f as {gvMatrahi:number}).gvMatrahi)});
  for(const [k,d]of Object.entries(checks))if(d>(k==='gelir'||k==='netUzlasma'||k==='gvMatrahi'?.031:.011))errors.push({key:f.key,kalem:k,fark:yuvarla(d)});
 }
 expect(errors).toEqual([]);
});

test('Hâkim ve Savcı Yardımcısı: 2802 m.106 elle türetilmiş Temmuz 2026 örneği',()=>{
 // Aylık katsayı 1,575512; taban 25,794915; kıstas göstergesi 129.625 (ayri-rejim.json).
 // Gösterge 620 × 1,575512 = 976,82 · taban 1000 × 25,794915 = 25.794,92
 // Ek ödeme 129.625 × 1,575512 × %25 = 51.056,44 · seyyanen 15.965 × 1,575512 = 25.153,05 → brüt 102.981,23
 // 5510 matrahı yalnız gösterge + taban = 26.771,74 (m.106/7: ek ödeme kesintiye girmez) → MYÖ %9 2.409,46, GSS %5 1.338,59
 // GV matrahı 26.771,74 − 2.409,46 − 1.338,59 = 23.023,69 (ek ödeme yalnız damga vergisine tabidir).
 const u=ayri.unvanlar[0],kat=maasKatsayilari(donem,'maas');
 expect(donem.baslangic).toBe('2026-07-01');
 const r=memurMaas({...baslangicGirdi,unvan:u.kod,derece:'9/1',mezuniyet:1,hizmetYili:0,kanun:5510,bes:false,sendika:false,esCalismiyor:false,cocuk:{kucuk:0,buyuk:0,engelliKucuk:0,engelliBuyuk:0},ay:7,oncekiMatrah:0},kat,parametreler,dereceler);
 if(r.eksik)throw new Error(r.eksikNedeni);
 expect(r.gelir).toBeCloseTo(102981.23,2);
 expect(r.gelirler.find(s=>s.ad.startsWith('Ek ödeme (2802'))?.tutar).toBe(51056.44);
 expect(r.gelirler.some(s=>/Yan ödeme|Özel hizmet/.test(s.ad))).toBe(false);
 expect(r.kesintiler.find(s=>s.ad==='Emekli keseneği')?.tutar).toBe(2409.46);
 expect(r.kesintiler.find(s=>s.ad==='GSS primi')?.tutar).toBe(1338.59);
 expect(r.vergiMatrahi).toBe(23023.69);
 // 5434 matrahı doğrulanmadı: hesap bildirimle durur, emekli örneği üretilmez.
 const r5434=memurMaas({...baslangicGirdi,unvan:u.kod,derece:'9/1',mezuniyet:1,hizmetYili:0,kanun:5434},kat,parametreler,dereceler);
 expect(r5434.eksik).toBe(true);
 const profil=unvanlar.find(x=>x.kod===u.kod)!;
 expect(emekliOrnekleri(profil.id)).toEqual([]);
 const kayit=guncelYayin.kayitlar.find(k=>k.unvanId===profil.id)!;
 expect(kayit.dusuk).not.toBeNull();expect(kayit.yuksek).not.toBeNull();
});

test('Kıstas göstergesi yılı yoksa hâkim yardımcısı hesaplanmaz',()=>{
 const u=ayri.unvanlar[0],kat=maasKatsayilari(donem,'maas');
 const r=memurMaas({...baslangicGirdi,unvan:u.kod,derece:'9/1',mezuniyet:1,hizmetYili:0,kanun:5510},{...kat,vergi:{...kat.vergi!,yil:2099}},parametreler,dereceler);
 expect(r.eksik).toBe(true);
});

test('Memurlar.net listesindeki her unvan motorda ya da gerekçeli bekleyen listesinde',async()=>{
 const liste=(await import('../src/data/memurlar-unvan-listesi.json',{with:{type:'json'}})).default;
 const bekleyen=(await import('../src/data/unvan-eksikleri.json',{with:{type:'json'}})).default;
 const n=(s:string)=>s.replace(/\([^)]*\)/g,' ').replace(/I/g,'ı').replace(/İ/g,'i').toLocaleLowerCase('tr-TR').replace(/[â]/g,'a').replace(/[î]/g,'i').replace(/[û]/g,'u').replace(/[^a-z0-9çğıöşü]+/g,' ').trim();
 const bizde=new Set(unvanlar.map(u=>n(u.ad)));
 const es=Object.fromEntries(Object.entries(liste.esAdlar).map(([k,v])=>[n(k),n(v)]));
 const acik=new Set(bekleyen.unvanlar.map(b=>n(b.ad)));
 const kayip=liste.unvanlar.filter(u=>!bizde.has(n(u.ad))&&!bizde.has(es[n(u.ad)]??'')&&!acik.has(n(u.ad))).map(u=>u.ad);
 expect(kayip).toEqual([]);
});
