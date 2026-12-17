import geo from '../data/yargi-haritasi.json' with {type:'json'};
import {adliKayitlar,adliSlug,adliyeFaaliyetiBekleniyor} from './adlicevre';
import degisiklikler from '../data/adli-teskilat-degisiklikleri.json' with {type:'json'};
import {idariIlBilgisi} from './idari-yargi';
import {gun} from './bicim';
// Geometri bir kez hazırlanır; teşkilat bilgisi adli çevre sayfalarıyla aynı,
// tarihli HSK düzeltmelerini uygulayan kayıtlardan her derlemede yenilenir.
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
   const row=kayitlar.find(k=>adliSlug(k.mahal)===adliSlug(d.ad))??kayitlar.find(k=>k.mahal===d.bagli_adliye);
   if(!row)continue;
   const active=row.durum==='Faal';d.has_adliye=active;d.teskilat=active?row.teskilat:null;
   (d as typeof d & {durum?:string}).durum=row.durum;
   const bekleyen = row.mahal === d.ad ? adliyeFaaliyetiBekleniyor(row) : undefined;
   if (bekleyen) Object.assign(d, { faaliyetTarihi: gun(bekleyen.faaliyetTarihi) });
   d.bagli_acm=row.bagli_acm;d.bagli_adliye=active?row.mahal:row.bagli_adliye;d.cbs_var=row.cbs_var==='1';
  }
 }
 data.bamlar={};
 const palette=['var(--color-banner-rule)','var(--color-muted)','var(--color-ink-2)','var(--color-banner-2)','var(--color-lead)','var(--color-green)'];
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
 return {...data,kaynaklar:[...new Set(degisiklikler.map(d=>d.kaynak))]};
}
