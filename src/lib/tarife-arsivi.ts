import {z} from 'zod';
import raw from '../data/tarife-arsivi.json' with {type:'json'};
import {hukukTarifeleri} from './hukuk-veri';
import {cmkDonemleri} from './cmk-tarifeleri';
import {gun} from './bicim';
import iflas from '../data/iflas-idaresi.json' with {type:'json'};
import thh from '../data/thh-bilirkisi.json' with {type:'json'};
import gecmis from '../data/katsayi-gecmisi.json' with {type:'json'};
import {ayarlar} from './settings';
import {kesif,kesifDonemleri} from './kesif-veri';
import {baslayanlar,bugunIstanbul} from './yargilama-gideri';
const kalem=z.object({ad:z.string().min(1),tutar:z.number().nonnegative(),birim:z.string()});
const kayit=z.object({baslangic:z.iso.date(),bitis:z.iso.date().nullable(),kaynak:z.url(),kaynakAd:z.string().min(1).optional(),kalemler:z.array(kalem),notu:z.string(),ekKaynak:z.object({ad:z.string(),url:z.url()}).nullable().optional()});
export const tarifeler=z.array(z.object({slug:z.string(),ad:z.string(),periyot:z.string(),aciklama:z.string(),kayitlar:z.array(kayit).min(1),arac:z.string().nullable()})).parse(raw);
// Yargılama gideri hesabındaki gibi: başlamamış KEP tarifesi gününden önce görünmez (bkz. tebligat-planli.json).
const pttkep=tarifeler.find(t=>t.slug==='pttkep')!;pttkep.kayitlar=baslayanlar(pttkep.kayitlar,bugunIstanbul());
// Hesap motorlarının ortak verileri arşive de doğrudan yansır.
tarifeler.find(t=>t.slug==='avukatlik-asgari-ucret')!.kayitlar=hukukTarifeleri.vekalet.map(v=>({baslangic:v.baslangic,bitis:v.bitis,kaynak:v.kaynak,notu:'Nispi dilimler kademeli uygulanır. Son dilim kalan tutarın tamamıdır. Hesaplama için vekâlet ücreti aracını açın.',kalemler:[...v.mahkemeler.map(m=>({ad:m.ad,tutar:m.maktu,birim:'TL'})),...v.basamaklar.flatMap((b,i)=>[...(b.miktar===null?[]:[{ad:`Nispi dilim ${i+1} · genişlik`,tutar:b.miktar,birim:'TL'}]),{ad:`Nispi dilim ${i+1} · oran`,tutar:b.oran,birim:'%'}])]}));
const cmkTarife=tarifeler.find(t=>t.slug==='cmk-mudafi')!;
cmkTarife.aciklama='1993’ten itibaren CMUK ve CMK görevlendirme ücretleri, yürürlük dönemleri ve resmî kaynakları.';
cmkTarife.periyot='Yürürlük ve geçiş hükümlerine göre';
cmkTarife.kayitlar=cmkDonemleri.map(d=>({
  ...d,
  notu:[d.ad,`Resmî Gazete ${gun(d.yayim)}, sayı ${d.sayi}.`,d.notu].filter(Boolean).join(' '),
  kalemler:d.kalemler.map(k=>k.birim==='eski TL'&&!k.ad.includes('grup')?{...k,ad:`${k.ad} (eski TL)`}:k),
}));
const katsayilar=[...gecmis.filter(d=>d.baslangic>='2024-01-01'&&!ayarlar.donemler.some(x=>x.baslangic===d.baslangic)),...ayarlar.donemler.map(d=>({...d,aylik:d.memur_maas_aylik_katsayi}))].sort((a,b)=>a.baslangic.localeCompare(b.baslangic));
tarifeler.find(t=>t.slug==='tuketici-hakem-heyeti-bilirkisi')!.kayitlar=katsayilar.map(d=>({baslangic:d.baslangic,bitis:d.bitis,kaynak:thh.kaynak,notu:`Aylık katsayı: ${d.aylik}. Katsayı kaynağı: ${d.kaynak}`,kalemler:thh.urunler.map(u=>({ad:u.ad,tutar:Math.round(u.gosterge*d.aylik*100)/100,birim:'TL'}))}));
tarifeler.find(t=>t.slug==='iflas-idaresi')!.kayitlar=iflas.tarifeler.map((r,i)=>({baslangic:r.baslangic,bitis:iflas.tarifeler[i+1]?new Date(Date.parse(iflas.tarifeler[i+1].baslangic+'T00:00:00Z')-86400000).toISOString().slice(0,10):null,kaynak:r.kaynak,notu:'Dilim genişlikleri sırasıyla '+r.dilimler.map(d=>d.miktar??'kalan kısım').join(', ')+' TL. Masraf avansı tahmini yazı ve normal tebligat masrafının üç katıdır. Rehinli alacak ek ücreti ve mahkeme takdiri için resmî metni inceleyin.',kalemler:r.dilimler.map((d,i)=>({ad:`Dilim ${i+1}`,tutar:d.oran,birim:'%'}))}));
// Keşif yol tazminatı kanundaki gösterge ve katsayı dönemlerinden üretilir; elle tutar girilmez.
tarifeler.push({slug:'kesif-yol-tazminati',ad:'Keşif Harcırahı (Yol Tazminatı)',periyot:'Ocak / Temmuz katsayısı',aciklama:'3717 sayılı Kanunun 2. maddesindeki gösterge rakamı × ilgili dönemin memur aylık katsayısı. Tutarlar her keşif ve icra işlemi için brüttür.',arac:'/kesif-harcirahi-hesaplama/',
  kayitlar:kesifDonemleri.map(d=>({baslangic:d.baslangic,bitis:d.bitis,kaynak:kesif.kaynak,notu:`Aylık katsayı: ${d.aylik}. Katsayı kaynağı: ${d.kaynak}`,kalemler:[['Hâkim, savcı, icra müdürü (275)',275],['Zabıt kâtibi, yazı işleri müdürü (200)',200],['Mübaşir, hizmetli (150)',150]].map(([ad,g])=>({ad:String(ad),tutar:Math.round(Number(g)*d.aylik*100)/100,birim:'TL'}))}))});
// Kuruşlu tutar iki haneyle yazılır (8,70); tam sayı ve oranlar olduğu gibi kalır.
export const tarifeTutar=(k:{tutar:number;birim:string})=>`${k.tutar.toLocaleString('tr-TR',{minimumFractionDigits:k.birim==='TL'&&!Number.isInteger(k.tutar)?2:0,maximumFractionDigits:2})} ${k.birim}`;
export type Tarife=typeof tarifeler[number];
export const tarifeYol=(slug:string)=>`/tarifeler/${slug}/`;
export function tarifeYillari(t:Tarife) {
  const buYil=Number(new Intl.DateTimeFormat('en',{timeZone:'Europe/Istanbul',year:'numeric'}).format(new Date()));
  const ilkYil=Math.min(2024,...t.kayitlar.map(r=>Number(r.baslangic.slice(0,4))));
  const sonYil=Math.max(buYil,...t.kayitlar.map(r=>Number(r.baslangic.slice(0,4))));
  return Array.from({length:sonYil-ilkYil+1},(_,i)=>ilkYil+i);
}
export function yilinKayitlari(t:Tarife,y:number){return t.kayitlar.filter(r=>r.baslangic<=`${y}-12-31`&&(!r.bitis||r.bitis>=`${y}-01-01`));}
