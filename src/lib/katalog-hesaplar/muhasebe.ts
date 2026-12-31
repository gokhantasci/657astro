import vergi from '../../data/vergi.json' with { type: 'json' };
import vergi2026 from '../../data/vergi-arsivleri/2026.json' with { type: 'json' };
import asgari2027 from '../../data/asgari-ucret-2027.json' with { type: 'json' };
import { birikimliVergi, yuvarla } from '../vergi.ts';
import { bicim, goster, sayi, secim, tl, type KatalogHesabi } from './turler.ts';

const tarife = (ucret:boolean,yil:number) => {
  const t = yil===2026 ? vergi2026 : vergi;
  const ucretDisiUcuncuSinir = yil===2026 ? 1_000_000 : 1_270_000;
  return ucret ? t : {...t, dilimler: t.dilimler.map(d=>d.oran===27?{...d,sinir:ucretDisiUcuncuSinir}:d)};
};

export function issizlikOdenegi(kazanc:number,primGunu:number,asgariBrut:number) {
  if(primGunu===0) throw new RangeError('Son dört ay için en az bir prim günü girin.');
  const brut=yuvarla(Math.min(kazanc/primGunu*30*.40,asgariBrut*.80));
  const damga=yuvarla(brut*vergi.damgaOrani/1000);
  return {brut,damga,net:yuvarla(brut-damga)};
}

export const muhasebeAraclari: KatalogHesabi[]=[
  {id:'gelir-vergisi',baslik:'Gelir vergisi dilim hesabı',aciklama:'Ücret ve ücret dışı matraha 2027 veya 2026 gelir vergisi tarifesini uygulayın.',
   yontem:'Artan oranlı tarifede matrah her dilime ayrı ayrı dağıtılır. Girilen yeni dönemin vergisi, toplam matrahın vergisinden önceki birikimli matrahın vergisi çıkarılarak bulunur.',
   ornek:'2027’de önceki matrah 230.000 TL ve yeni matrah 20.000 TL ise ilk 10.000 TL %15, kalan 10.000 TL %20 dilimine girer. Yeni dönemin tarife vergisi 3.500 TL’dir.',
   sinir:'Gelirin elde edildiği yılın tarifesini seçin. Asgari ücret istisnası, indirimler ve daha önce ödenen vergilerin mahsubu ayrıca uygulanır. Brüt kazanç yerine vergi matrahını girin.',
   kaynaklar:[['Gelir Vergisi Genel Tebliği 337 (2027 tarifesi)','https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-20.pdf'],['GİB, 2026 gelir vergisi tarifesi','https://gib.gov.tr/mevzuat/kanun/433/madde/6937'],['657 asgari ücret istisnası','/asgari-ucret-istisna-oranlari/']],
   alanlar:[secim('yil','Tarife yılı',[['2027','2027'],['2026','2026']]),secim('tur','Gelir türü',[['ucret','Ücret'],['diger','Ücret dışı']]),sayi('onceki','Önceki kümülatif matrah (TL)',0,1e10,0,.01),sayi('matrah','Yeni dönem matrahı (TL)',0,1e10,200000,.01)],
   hesapla:v=>{
     const t=tarife(v.tur==='ucret',+v.yil); const onceki=+v.onceki, toplam=onceki+ +v.matrah;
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
  {id:'issizlik-odenegi',baslik:'İşsizlik ödeneği hesaplama',aciklama:'İŞKUR kuralına göre son 4 aylık prime esas kazanç, asgari ücret tavanı (%80) ve prim günleriyle günlük/aylık ödenek ve süreyi hesaplayın.',
   yontem:'Son dört ayın prime esas kazancı o dönemin prim günlerine bölünür. Günlük ortalamanın %40’ı günlük işsizlik ödeneğidir; 30 günlük tutara brüt asgari ücretin %80’i üst sınır (tavan) olarak uygulanır. Brüt ödenekten yalnız binde 7,59 damga vergisi kesilir. Son üç yılda en az 600, 900 veya 1.080 prim günü için ödenek süresi sırasıyla 180, 240 veya 300 gündür.',
   ornek:`Asgari ücret örneği (${vergi.yil} brüt ${tl.format(vergi.asgariBrut)}): 4 ay toplam ${tl.format(vergi.asgariBrut*4)} / 120 gün → günlük ort. ${tl.format(vergi.asgariBrut/30)}, günlük %40 ${tl.format(vergi.asgariBrut/30*.4)}, aylık brüt 13.212,00 TL, damga vergisi 100,28 TL, net 13.111,72 TL (tavan brüt 26.424,00 TL / net 26.223,44 TL). 2027 hesaplanan brüt ${tl.format(asgari2027.brut)}* için: alt sınır brüt 17.186,35 TL / net 17.055,91 TL; tavan brüt 34.372,70 TL / net 34.111,81 TL (*%15 işçi primiyle hesaplanmıştır).`,
   sinir:'Kendi istek ve kusuru dışında işsiz kalma, işten ayrılmadan önceki son 120 gün hizmet akdine tabi olma ve 30 gün içinde başvuru gibi koşullar ayrıca değerlendirilir. Kesin karar İŞKUR’a aittir.',
   kaynaklar:[['İŞKUR, işsizlik ödeneği miktarı nasıl hesaplanmaktadır? (SSS)','https://www.iskur.gov.tr/sikca-sorulan-sorular/issizlik-sigortasi/issizlik-odenegi-miktari-nasil-hesaplanmaktadir/'],['4447 sayılı İşsizlik Sigortası Kanunu, m. 50','https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4447.pdf'],['Çalışma ve Sosyal Güvenlik Bakanlığı asgari ücret verisi','https://www.csgb.gov.tr/poco-pages/asgari-ucret/']],
   alanlar:[sayi('kazanc','Son dört ay toplam prime esas kazanç (TL)',0,1e9,vergi.asgariBrut*4,.01),sayi('gun','Son dört ay prim günü',1,120,120,1),sayi('prim','Son üç yıl işsizlik sigortası prim günü',0,1080,900,1),sayi('asgari',`Ödeme dönemi brüt asgari ücreti (TL, ${vergi.yil} örneği; 2027* için ${asgari2027.brut.toLocaleString('tr-TR')})`,1,1e7,vergi.asgariBrut,.01)],
   hesapla:v=>{
     if(+v.prim<+v.gun)throw new RangeError('Üç yıllık prim günü son dört ayın prim gününden az olamaz.');
     if(+v.prim<600)return goster('600 günlük prim şartı karşılanmıyor');
     const gunlukOrt=yuvarla(+v.kazanc/+v.gun);
     const gunlukHam=yuvarla(gunlukOrt*.40);
     const tavanBrut=yuvarla(+v.asgari*.80);
     const tavanDamga=yuvarla(tavanBrut*vergi.damgaOrani/1000);
     const tavanAsildi=+v.kazanc/+v.gun*30*.40>tavanBrut;
     const r=issizlikOdenegi(+v.kazanc,+v.gun,+v.asgari);
     const sure=+v.prim>=1080?300:+v.prim>=900?240:180;
     return goster(tl.format(r.net),' / 30 gün',[['Günlük ortalama brüt kazanç',tl.format(gunlukOrt)],['Günlük brüt ödenek (%40)',tl.format(tavanAsildi?yuvarla(tavanBrut/30):gunlukHam)],['Brüt ödenek (30 gün)',tl.format(r.brut)],['Damga vergisi (binde 7,59)',tl.format(r.damga)],['Tavan uygulandı mı?',tavanAsildi?'Evet (%80 üst sınırı uygulandı)':'Hayır'],['Brüt aylık üst sınır (%80)',tl.format(tavanBrut)],['Net aylık üst sınır',tl.format(yuvarla(tavanBrut-tavanDamga))],['Prim gününe göre süre',bicim.format(sure)+' gün']]);
   }},
];
