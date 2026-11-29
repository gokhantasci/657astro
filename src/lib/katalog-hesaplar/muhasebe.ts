import vergi from '../../data/vergi-arsivleri/2026.json' with { type: 'json' };
import { birikimliVergi, yuvarla } from '../vergi.ts';
import { bicim, goster, sayi, secim, tl, type KatalogHesabi } from './turler.ts';

const tarife = (ucret:boolean) => ucret ? vergi : {
  ...vergi,
  dilimler: vergi.dilimler.map(d=>d.oran===27?{...d,sinir:1_000_000}:d),
};

export function issizlikOdenegi(kazanc:number,primGunu:number,asgariBrut:number) {
  if(primGunu===0) throw new RangeError('Son dört ay için en az bir prim günü girin.');
  const brut=yuvarla(Math.min(kazanc/primGunu*30*.40,asgariBrut*.80));
  const damga=yuvarla(brut*vergi.damgaOrani/1000);
  return {brut,damga,net:yuvarla(brut-damga)};
}

export const muhasebeAraclari: KatalogHesabi[]=[
  {id:'gelir-vergisi',baslik:'Gelir vergisi dilim hesabı',aciklama:'Ücret ve ücret dışı matraha 2026 gelir vergisi tarifesini uygulayın.',
   yontem:'Artan oranlı tarifede matrah her dilime ayrı ayrı dağıtılır. Girilen yeni dönemin vergisi, toplam matrahın vergisinden önceki birikimli matrahın vergisi çıkarılarak bulunur.',
   ornek:'Önceki matrah 180.000 TL ve yeni matrah 20.000 TL ise ilk 10.000 TL %15, kalan 10.000 TL %20 dilimine girer. Yeni dönemin tarife vergisi 3.500 TL’dir.',
   sinir:'Hesap 2026 tarifesi içindir. Asgari ücret istisnası, indirimler ve daha önce ödenen vergilerin mahsubu ayrıca uygulanır. Brüt kazanç yerine vergi matrahını girin.',
   kaynaklar:[['GİB, 2026 gelir vergisi tarifesi','https://gib.gov.tr/mevzuat/kanun/433/madde/6937'],['657 asgari ücret istisnası','/asgari-ucret-istisna-oranlari/']],
   alanlar:[secim('tur','Gelir türü',[['ucret','Ücret'],['diger','Ücret dışı']]),sayi('onceki','Önceki kümülatif matrah (TL)',0,1e10,0,.01),sayi('matrah','Yeni dönem matrahı (TL)',0,1e10,200000,.01)],
   hesapla:v=>{
     const t=tarife(v.tur==='ucret'); const onceki=+v.onceki, toplam=onceki+ +v.matrah;
     const vergiOnceki=birikimliVergi(onceki,t), vergiToplam=birikimliVergi(toplam,t);
     let alt=0;
     const satirlar:[string,string][]=[];
     for(const dilim of t.dilimler){
       const ust=dilim.sinir??Infinity;
       const parca=Math.max(0,Math.min(toplam,ust)-Math.max(onceki,alt));
       if(parca>0)satirlar.push([`%${dilim.oran} dilimindeki yeni matrah`,tl.format(parca)]);
       alt=ust;
     }
     return goster(tl.format(yuvarla(vergiToplam-vergiOnceki)),' tarife vergisi',[['Toplam kümülatif matrah',tl.format(toplam)],['Toplam tarife vergisi',tl.format(vergiToplam)],...satirlar]);
   }},
  {id:'issizlik-odenegi',baslik:'İşsizlik ödeneği hesaplama',aciklama:'Prime esas kazanç ve prim günleriyle ödenek tutarını, tavanı ve süreyi hesaplayın.',
   yontem:'Son dört ayın prime esas kazancı o dönemin prim günlerine bölünür. Günlük ortalamanın %40’ı 30 güne çevrilir ve brüt asgari ücretin %80’i tavan olarak uygulanır. Brüt ödenekten damga vergisi düşülür. Son üç yılda en az 600, 900 veya 1.080 prim günü için süre sırasıyla 180, 240 veya 300 gündür.',
   ornek:'120 prim günü ve toplam 120.000 TL prime esas kazançla 30 günlük brüt ödenek 12.000 TL’dir. Özellikle yüksek kazançlarda brüt asgari ücret tavanı sonucu sınırlar.',
   sinir:'Kendi istek ve kusuru dışında işsiz kalma, işten ayrılmadan önceki son 120 gün hizmet akdine tabi olma ve 30 gün içinde başvuru gibi koşullar ayrıca değerlendirilir. Kesin karar İŞKUR’a aittir.',
   kaynaklar:[['4447 sayılı İşsizlik Sigortası Kanunu, m. 50','https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4447.pdf'],['Çalışma ve Sosyal Güvenlik Bakanlığı asgari ücret verisi','https://www.csgb.gov.tr/poco-pages/asgari-ucret/']],
   alanlar:[sayi('kazanc','Son dört ay toplam prime esas kazanç (TL)',0,1e9,120000,.01),sayi('gun','Son dört ay prim günü',1,120,120,1),sayi('prim','Son üç yıl işsizlik sigortası prim günü',0,1080,900,1),sayi('asgari',`Ödeme dönemi brüt asgari ücreti (TL, ${vergi.yil} örneği)`,1,1e7,vergi.asgariBrut,.01)],
   hesapla:v=>{
     if(+v.prim<+v.gun)throw new RangeError('Üç yıllık prim günü son dört ayın prim gününden az olamaz.');
     if(+v.prim<600)return goster('600 günlük prim şartı karşılanmıyor');
     const r=issizlikOdenegi(+v.kazanc,+v.gun,+v.asgari);
     const sure=+v.prim>=1080?300:+v.prim>=900?240:180;
     return goster(tl.format(r.net),' / 30 gün',[['Brüt ödenek',tl.format(r.brut)],['Damga vergisi',tl.format(r.damga)],['Prim gününe göre süre',bicim.format(sure)+' gün'],['Brüt aylık üst sınır',tl.format(+v.asgari*.8)]]);
   }},
];
