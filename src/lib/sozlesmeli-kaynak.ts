import resmi from '../data/sozlesmeli-icisleri-ek3-2023.json' with {type:'json'};
import type {SozlesmeliUnvan,SozlesmeliVaryant} from './sozlesmeli-tarife';
const yuksek=(y:number)=>y>=23?110:y>=17?100:y>=8?90:85;
const diger=(y:number)=>y>=25?100:y>=16?90:85;
const destek=(y:number)=>y>=25?90:y>=16?80:70;
// 2012/2665 cetveli ile 2026-27 dönemindeki ilgili koşullara bağlı artışlar.
const oranlar:Record<string,(y:number)=>number>={
 yuksek,diger,destek,muhendis:y=>y>=18?150:y>=12?140:130,
 avukat:y=>(y>=19?150:y>=13?140:130)+25,
 uzman:y=>y>=25?115:y>=16?110:100,
 guvenlik:y=>destek(y)+21,
 cagriYuksek:y=>yuksek(y)+15,cagriDiger:y=>diger(y)+15,
};
// Danıştay 20.12.2022 ilanı, bölüm V. Kaynak yalnız öğrenime göre tutar verir.
const danistayKatipleri:SozlesmeliVaryant[]=[{id:'danistay-onlisans',ad:'Danıştay Başkanlığı · En az önlisans',ucret:7494.79,oran:yuksek},{id:'danistay-lise',ad:'Danıştay Başkanlığı · Lise ve dengi',ucret:7351.46,oran:diger}].map(r=>({
 id:r.id,ad:r.ad,kaynakAylik:0.333603,kaynakUrl:'https://www.danistay.gov.tr/assets/pdf/upload/2022-12-20-03-40-0002226.pdf#page=5',
 kaynakNotu:'Danıştay 20.12.2022 ilanı, bölüm V: Temmuz 2022 brüt ücretinin HMB artışlarıyla seçili döneme taşınmış örneği. İlanda hizmet basamağı ayrılmamıştır. Ankara görev yeri için 15 puan ek ödeme artışı ayrıca uygulanır.',
 gorevYeriArtis:15,yillar:Array.from({length:26},(_,y)=>({ucret:r.ucret,ekOdemeOran:r.oran(y)}))
}));
function bant(y:number,adet:number):number{
 if(adet===4)return y>5?3:y>=3?2:y>=1?1:0;
 return y>20?4:y>=15?3:y>=10?2:y>=5?1:0;
}
export function sozlesmeliKurumVaryantlari<T extends SozlesmeliUnvan>(unvanlar:T[],yil=2026):(Omit<T,'varyantlar'>&SozlesmeliUnvan)[]{
 return unvanlar.map(u=>({...u,varyantlar:[...u.varyantlar.map(v=>{
  if(u.id==='58'&&v.id==='1')return {...v,ad:'Önlisans veya lisans · Adalet Bakanlığı (KBS bordro örneği)',kaynakNotu:'Ekim 2026 Sakarya Adliyesi KBS bordrosunda gözlenen 34.718,60 TL. Hizmet yılı tablosu doğrulanmadığı için aynı sözleşme tutarıyla örnek hesaplanır.'};
  if(yil<2026||!['31','32','60'].includes(u.id))return v;
  const silahli=v.id==='0',yeniArtis=silahli?21:13;
  return {...v,kaynakNotu:'Brüt ücret Memurlar.net karşılaştırma örneğidir. Ek ödeme 2025/1 Hakem Kurulu kararı m.29 uyarınca güncellendi.',kaynakUrl:'https://www.csgb.gov.tr/Media/azfbgoou/2025-1-say%C4%B1l%C4%B1-kamu-g%C3%B6revlileri-hakem-kurulu-karar%C4%B1.pdf',yillar:v.yillar.map((s,y)=>s&&({...s,ekOdemeOran:(y>=17?90:y>=8?80:70)+yeniArtis}))};
 }),...u.varyantlar.filter(v=>u.id==='58'&&v.id==='1').map(v=>({...v,id:'memurlar-lisans',ad:'Önlisans veya lisans · Adalet Bakanlığı (Memurlar.net örneği)',kaynakUrl:'https://www.memurlar.net/maas/sozlesmeli/zabit-katibi/',kaynakNotu:'Memurlar.net 18 Aralık 2026 karşılaştırması. 0–25 yıl ücret örneği 30.697,90 TL, kurum bordrosuyla farklı olabilir.',yillar:v.yillar.map(s=>s&&({...s,ucret:30697.90}))})),...(yil>=2026&&u.id==='58'?danistayKatipleri:[]),...resmi.satirlar.filter(r=>yil>=2026&&r.unvanId===u.id).map(r=>({
  id:r.id,ad:`İçişleri Bakanlığı${r.kosul?' · '+r.kosul:''}`,
  kaynakAylik:resmi.aylikKatsayi,kaynakUrl:resmi.kaynak,
  kaynakNotu:'Resmî İçişleri Ek-3, Temmuz 2023 brüt ücretinin HMB artışlarıyla seçili döneme taşınmış örneği. Ek ödeme, 2012/2665 ve 2026-27 koşullarına göre örnektir.',
  yillar:Array.from({length:26},(_,y)=>({ucret:r.ucretler[bant(y,r.ucretler.length)],ekOdemeOran:oranlar[r.ekOdemeGrubu](y)}))
 }))]}));
}
