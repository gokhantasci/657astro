import {test,expect} from '@playwright/test';
import {memurMaas,type MaasGirdi} from '../src/lib/memur-maas';
import {baslangicGirdi,maasKatsayilari,donem,parametreler,dereceler} from '../src/lib/maas-veri';
import {yuvarla} from '../src/lib/vergi';
import kural from '../src/data/teknik-hizmet-bes-yil.json' with {type:'json'};
import standart from '../src/data/standart-kadro-kurallari.json' with {type:'json'};

// Zam ve Tazminat Kararı I sayılı cetvel (B) Teknik Hizmetler (HMB güncel metin 2026/07), elle:
// sıra 2 mühendis 800 + 975 (5 yıla kadar) / 800 + 1400 (5 yıl ve fazlası); sıra 3 bölge plancısı 775 + 975 / 775 + 1400;
// sıra 6 lise üzeri mesleki teknik kurs 600 + 525 / 600 + 850; sıra 7 meslek lisesi 525 + 425 / 525 + 525.
const kat=maasKatsayilari(donem,'maas');
const yanOdeme=(g:Partial<MaasGirdi>)=>{
 const r=memurMaas({...baslangicGirdi,mezuniyet:1,bes:false,ay:12,...g} as MaasGirdi,kat,parametreler,dereceler);
 if(r.eksik)throw new Error(r.eksikNedeni);
 return r.gelirler.find(x=>x.ad==='Yan ödeme aylığı')!;
};
const kod=(id:string)=>standart.unvanlar.find(u=>u.id===id)!.kod;

test('Mühendis: 5. yılda temininde güçlük 975 → 1400 puan',()=>{
 expect(yanOdeme({unvan:1001,derece:'5/3',hizmetYili:4})).toMatchObject({oran:'1775',tutar:yuvarla(1775*kat.yanOdeme)});
 expect(yanOdeme({unvan:1001,derece:'5/3',hizmetYili:5})).toMatchObject({oran:'2200',tutar:yuvarla(2200*kat.yanOdeme)});
 // Teknik hizmetler sınıfındaki süre ayrıca seçilirse toplam hizmet yılı esas alınmaz (NOT 1).
 expect(yanOdeme({unvan:1001,derece:'5/3',hizmetYili:12,teknikBesYil:false}).oran).toBe('1775');
 expect(yanOdeme({unvan:1001,derece:'8/1',hizmetYili:1,teknikBesYil:true}).oran).toBe('2200');
});

test('Bölge plancısı yan ödemede sıra 3, ek gösterge ve tazminatta mühendis grubunda',()=>{
 expect(yanOdeme({unvan:1005,derece:'8/1',hizmetYili:0}).oran).toBe('1750');
 expect(yanOdeme({unvan:1005,derece:'5/3',hizmetYili:12}).oran).toBe('2175');
 const b=parametreler.unvanKurallari[1005].dereceler['1'],m=parametreler.unvanKurallari[1001].dereceler['1'];
 expect([b.ekGosterge,b.ozelHizmet,b.ekOdeme]).toEqual([m.ekGosterge,m.ozelHizmet,m.ekOdeme]);
});

test('Lise ve kurs sıraları: 325 ve 100 puan artış',()=>{
 const kontrol=kod('mahep-2671'),teknisyen=kod('mahep-321');
 expect(yanOdeme({unvan:kontrol,unvanKosulu:'k267118',derece:'10/1',mezuniyet:2,hizmetYili:2}).oran).toBe('1125');
 expect(yanOdeme({unvan:kontrol,unvanKosulu:'k267118',derece:'10/1',mezuniyet:2,hizmetYili:8}).oran).toBe('1450');
 expect(yanOdeme({unvan:teknisyen,unvanKosulu:'k32119',derece:'10/1',mezuniyet:2,hizmetYili:8}).oran).toBe('1050');
});

test('kural listesi: her ailenin 5 yıl altı tek taban puanı ve kararnamedeki artışı var',()=>{
 const sira:Record<number,number>={1775:425,1750:425,1675:425,1625:425,1125:325,950:100,925:100};
 const aileler=Object.values(parametreler.unvanKurallari).flatMap(u=>[u,...Object.values(u.varyantlar??{})]).filter(a=>a.teknikBesYilArtis);
 expect(aileler.length).toBeGreaterThan(80);
 for(const a of aileler){const yo=new Set(Object.values(a.dereceler).map(d=>d.yanOdeme));expect(yo.size).toBe(1);expect(sira[[...yo][0]]).toBe(a.teknikBesYilArtis);}
 expect(Object.keys(kural.artislar)).toContain('teknik-lisans');
 // Yazı İşleri Müdürü teknik hizmetler sınıfında değildir.
 expect(parametreler.unvanKurallari[1]?.teknikBesYilArtis).toBeUndefined();
});

test('formda teknik süre seçimi yalnız teknik unvanlarda görünür ve sonucu değiştirir',async({page})=>{
 await page.goto('/memur-maas-hesaplama/');
 await expect(page.locator('[data-m-teknik]')).toBeHidden();
 const data=JSON.parse(await page.locator('#maas-veri').textContent()??'{}');
 const index=data.secenekler.unvanlar.findIndex((u:{kod:number})=>u.kod===1001);
 await page.locator('#unvan').selectOption(String(index));
 await expect(page.locator('[data-m-teknik]')).toBeVisible();
 await page.locator('#derece').selectOption('5/3');
 await page.locator('#hizmetYili').fill('12');
 await page.locator('#hizmetYili').dispatchEvent('input');
 const satir=page.locator('[data-m-gelir-kalemleri] tr').filter({has:page.locator('th',{hasText:/^Yan ödeme/})});
 await expect(satir).toContainText('2200');
 await page.locator('#teknikBesYil').selectOption('0');
 await expect(satir).toContainText('1775');
});
