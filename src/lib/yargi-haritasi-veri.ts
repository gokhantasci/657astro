import geo from '../data/yargi-haritasi.json' with {type:'json'};
import {adliKayitlar,adliSlug,adliyeFaaliyetiBekleniyor} from './adlicevre';
import degisiklikler from '../data/adli-teskilat-degisiklikleri.json' with {type:'json'};
import {idariIlBilgisi} from './idari-yargi';
import merkezler from '../data/turkiye-iller.json' with {type:'json'};
import cizim from '../data/tr-iller-harita.json' with {type:'json'};
import {gun} from './bicim';
// Geometri bir kez hazırlanır; teşkilat bilgisi adli çevre sayfalarıyla aynı,
// tarihli HSK düzeltmelerini uygulayan kayıtlardan her derlemede yenilenir.
// Aynı adlı yerler kayıtta parantezle ayrılır ("Altınyayla (Sivas)"); il içinde parantezsiz eşlenir.
const yalin=(ad:string)=>adliSlug(ad.replace(/\s*\([^)]*\)$/,''));
// Harita adı kayıttan farklı olan ilçeler. Sincan, merkezi Etimesgut'taki Ankara Batı Adliyesinin ilçesidir
// (ankarabati.adalet.gov.tr "İlçeler"); kaydı Etimesgut ile aynı bağlılığı taşır.
const KAYIT_ADI:Record<string,string>={'19mayıs':'Ondokuzmayıs',Sincan:'Etimesgut'};
// Adı ilçe olmayan adliyelerin yalnız haritadaki yeri (bağlılık değil).
const ACM_YERI:Record<string,string>={'İstanbul':'34-kağıthane','İstanbul Anadolu':'34-kartal','Ankara Batı':'06-etimesgut'};
// Koyu temada da okunan, mavi içermeyen bölge renkleri (tokens.css).
const palette=Array.from({length:18},(_,i)=>`var(--color-yargi-${i+1})`);
export function yargiHaritasiVerisi(){
 const data=structuredClone(geo) as Omit<typeof geo,'bamlar'|'bimler'> & {bamlar:Record<string,{ad:string;renk:string;iller:{plaka:string;ad:string}[]}>;bimler:Record<string,{ad:string;renk:string;iller:{plaka:string;ad:string}[]}>};
 const rows=adliKayitlar.flatMap(k=>k.kaynak?[{...k.kaynak,slug:k.slug}]:[]);
 for(const il of Object.values(data.iller)){
  const idari=idariIlBilgisi(il.ad);
  if(idari){il.idare_mahkemesi=idari.idareMahkemesi;il.vergi_mahkemesi=idari.vergiMahkemesi;il.bim=idari.bimKisa;}
  const kayitlar=rows.filter(k=>adliSlug(k.il)===adliSlug(il.ad));
  const faal=kayitlar.filter(k=>k.durum==='Faal');
  il.adliyeler=faal.map(k=>({mahal:k.mahal,teskilat:k.teskilat,bagli_acm:k.bagli_acm,cbs_var:k.cbs_var==='1'}));
  il.adliye_sayisi=faal.length;
  il.acmler=faal.filter(k=>k.teskilat==='ACM').map(k=>k.mahal);il.acm_sayisi=il.acmler.length;
  il.cbsler=faal.filter(k=>k.cbs_var==='1').map(k=>k.mahal);il.cbs_sayisi=il.cbsler.length;
  const merkez=kayitlar.find(k=>adliSlug(k.mahal)===adliSlug(il.ad))??faal[0];
  if(merkez)il.bam=merkez.bagli_bam.replace(/\s*BAM$/,'')+' BAM';
  // Merkez ilçeler, geometri aktarımında eşlenen adliye üzerinden çözülür.
  for(const d of il.ilceler){
   const ad=KAYIT_ADI[d.ad]??d.ad;
   const row=kayitlar.find(k=>yalin(k.mahal)===adliSlug(ad))??kayitlar.find(k=>k.mahal===d.bagli_adliye);
   if(!row)continue;
   // Sincan'ın kendi adliyesi yoktur; eşlenen kaydın adliyesi ilçeye ait sayılmaz.
   const active=row.durum==='Faal'&&yalin(row.mahal)===adliSlug(ad);d.has_adliye=active;d.teskilat=active?row.teskilat:null;
   (d as typeof d & {durum?:string}).durum=row.durum;
   const bekleyen = yalin(row.mahal) === adliSlug(d.ad) ? adliyeFaaliyetiBekleniyor(row) : undefined;
   if (bekleyen) Object.assign(d, { faaliyetTarihi: gun(bekleyen.faaliyetTarihi) });
   d.bagli_acm=row.bagli_acm;d.bagli_adliye=active?row.mahal:row.bagli_adliye;d.cbs_var=row.cbs_var==='1';
  }
 }
 data.bamlar={};
 for(const il of Object.values(data.iller)){
  let b=data.bamlar[il.bam as keyof typeof data.bamlar];
  if(!b){b={ad:il.bam,renk:palette[Object.keys(data.bamlar).length%palette.length],iller:[]};Object.assign(data.bamlar,{[il.bam]:b});}
  b.iller.push({plaka:il.plaka,ad:il.ad});il.bamColor=b.renk;
 }
 data.bimler={};
 for(const il of Object.values(data.iller)){
  const b=data.bimler[il.bim]??(data.bimler[il.bim]={ad:il.bim,renk:palette[Object.keys(data.bimler).length%palette.length],iller:[]});
  b.iller.push({plaka:il.plaka,ad:il.ad});il.bimColor=b.renk;
 }
 const nokta=(ad:string):[number,number]=>{const m=merkezler.find(x=>x.ad===ad);if(!m)throw new Error(`${ad}: il merkezi koordinatı yok.`);
  return [Math.round((m.lon*cizim.proj.ax+cizim.proj.bx)*10)/10,Math.round((m.lat*cizim.proj.ay+cizim.proj.by)*10)/10];};
 for(const il of Object.values(data.iller))Object.assign(il,{merkez:nokta(il.ad)});
 const acmMerkezleri=Object.values(data.iller).flatMap(il=>il.acmler.map(ad=>{
  const kayit=rows.find(k=>k.mahal===ad&&k.teskilat==='ACM')!;
  const ilce=ACM_YERI[ad]??il.ilceler.find(d=>adliSlug(d.ad)===yalin(ad))?.id;
  return {ad,plaka:il.plaka,bam:kayit.bagli_bam.replace(/\s*BAM$/,'')+' BAM',ilce,nokta:nokta(il.ad)};
 }));
 return {...data,acmMerkezleri,kaynaklar:[...new Set(degisiklikler.map(d=>d.kaynak))]};
}
