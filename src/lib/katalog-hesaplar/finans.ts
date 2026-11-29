import { bicim, goster, sayi, secim, tl, type KatalogHesabi, type Sonuc } from './turler.ts';

const tutar = (id:string,ad:string,deger?:number,min=0)=>sayi(id,ad,min,1e10,deger);
const oran = (id:string,ad:string,deger?:number,max=100)=>sayi(id,ad,0,max,deger);
const gun = (id:string,ad:string,deger?:number,max=36500)=>sayi(id,ad,0,max,deger,1);
const ay = (id:string,ad:string,deger?:number)=>sayi(id,ad,1,600,deger,1);
const yuz = (v:number)=>v/100;
const para = (v:number)=>tl.format(v);
const tcmb='https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB%2BTR/Main%2BMenu/Istatistikler/Bankacilik%2BVerileri/Kredi_Karti_Islemlerinde_Uygulanacak_Azami_Faiz_Oranlari';

export function krediPlani(anapara:number, aylikOran:number, aylar:number, ekFaizYuku=0) {
  const oran=yuz(aylikOran)*(1+yuz(ekFaizYuku));
  const taksit=oran===0?anapara/aylar:anapara*oran/-Math.expm1(-aylar*Math.log1p(oran));
  let kalan=anapara;
  const plan=Array.from({length:aylar},(_,i)=>{
    const faiz=kalan*yuz(aylikOran), vergi=faiz*yuz(ekFaizYuku);
    const anaparaPayi=i===aylar-1?kalan:Math.min(kalan,Math.max(0,taksit-faiz-vergi));
    kalan=Math.max(0,kalan-anaparaPayi);
    return {ay:i+1,taksit:anaparaPayi+faiz+vergi,anapara:anaparaPayi,faiz,vergi,kalan};
  });
  return {taksit, toplam:plan.reduce((s,a)=>s+a.taksit,0), plan};
}

export function kartFaizi(borc:number,asgari:number,odeme:number,akdi:number,gecikme:number,akdiGun:number,gecikmeGun:number,ekYuk:number) {
  if(asgari>borc||odeme>borc)throw new RangeError('Ödeme ve asgari tutar dönem borcunu aşamaz.');
  const gecikmeMatrahi=Math.max(0,asgari-odeme);
  const kalan=borc-odeme;
  const akdiFaiz=(kalan-gecikmeMatrahi)*yuz(akdi)*akdiGun/30;
  const gecikmeFaizi=gecikmeMatrahi*yuz(gecikme)*gecikmeGun/30;
  const ek=(akdiFaiz+gecikmeFaizi)*yuz(ekYuk);
  return {kalan,akdiFaiz,gecikmeFaizi,gecikmeMatrahi,ek,toplam:akdiFaiz+gecikmeFaizi+ek};
}

function vadeGetirisi(id:'repo-getirisi'|'mevduat-faizi',ad:string):KatalogHesabi {
  return {id,baslik:ad+' hesaplama',aciklama:'Anapara, yıllık faiz ve vade gününden brüt ve net getiriyi bulun.',
    yontem:'Brüt getiri = anapara × (yıllık faiz ÷ 100) × vade günü ÷ seçilen yıl günü. Brüt getiriden girilen stopaj kesilir. Net tutar, anaparaya net getirinin eklenmesiyle bulunur.',
    ornek:'100.000 TL, %36,5 faiz, 30 gün, 365 gün esası ve örnek %10 stopajla brüt 3.000 TL, net 2.700 TL getirir.',
    sinir:'Sözleşmedeki gün esasını ve stopaj oranını girin. Oran ürün, vade ve işlem tarihine göre değişebilir.',
    kaynaklar:[['Gelir İdaresi Başkanlığı, Gelir Vergisi Kanunu','https://gib.gov.tr/mevzuat/kanun/433']],
    alanlar:[tutar('t','Anapara (TL)',100000),oran('o','Yıllık faiz (%)',36.5,1000),gun('g','Vade (gün)',30),oran('s','Stopaj (%)'),secim('y','Sözleşmedeki yıl gün esası',[['365','365 gün'],['366','366 gün'],['360','360 gün']])],
    hesapla:v=>{
      const brut=+v.t*yuz(+v.o)*+v.g/+v.y, kesinti=brut*yuz(+v.s);
      const net=brut-kesinti;
      return goster(para(net),' net getiri',[['Brüt getiri',para(brut)],['Stopaj',para(kesinti)],['Vade sonu',para(+v.t+net)]]);
    }};
}

export const finansAraclari: KatalogHesabi[]=[
  {id:'altin',baslik:'Altın değeri hesaplama',aciklama:'Gram veya troy ons fiyatıyla altının saflığa göre yaklaşık TL değerini hesaplayın.',
   yontem:'Saf altın gramı = brüt gram × ayar ÷ 24. Gram fiyatı girildiyse bu değerle çarpılır. Ons fiyatı girildiyse bir troy ons 31,1034768 gram kabul edilir ve dolar fiyatı girilen kurla TL’ye çevrilir.',
   ornek:'10 gram 22 ayar altın, 9,1667 gram saf altına karşılık gelir. Saf gram fiyatı 4.000 TL ise yaklaşık değer 36.666,67 TL’dir.',
   sinir:'Fiyatı ve gerekiyorsa kuru siz girersiniz. İşçilik, komisyon ve alım-satım farkı hesaba katılmaz.',
   kaynaklar:[['Borsa İstanbul metal fiyatları','https://www.borsaistanbul.com/veriler/kiymetli-madenler-ve-kiymetli-taslar-piyasasi/metal-fiyatlari'],['NIST birim dönüşüm tablosu','https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8']],
   alanlar:[sayi('g','Ağırlık (gram)',0,1e8,10),sayi('ayar','Ayar (24 üzerinden)',0,24,22),secim('tip','Fiyat birimi',[['gram','TL / saf gram'],['ons','USD / troy ons']]),tutar('f','Saf altın fiyatı'),{id:'kur',ad:'USD/TL kuru (ons fiyatı için)',tip:'number',istegeBagli:true,min:.00000001,max:1e8}],
   hesapla:v=>{
     if(v.tip==='ons'&&!v.kur)throw new RangeError('Ons fiyatı için USD/TL kurunu girin.');
     const saf=+v.g*+v.ayar/24;
     const fiyat=v.tip==='ons'?+v.f*+v.kur/31.1034768:+v.f;
     return goster(para(saf*fiyat),'',[['Saf altın miktarı',bicim.format(saf)+' g'],['Kullanılan saf gram fiyatı',para(fiyat)]]);
   }},
  {id:'basit-faiz',baslik:'Basit faiz hesaplama',aciklama:'Sabit oranla dönem faizini ve anapara dahil toplamı bulun.',
   yontem:'Faiz = anapara × yıllık faiz oranı ÷ 100 × gün ÷ yıl gün esası. Faiz anaparaya eklenmeden bir kez hesaplanır.',
   ornek:'10.000 TL, %20 ve 365 gün için faiz 2.000 TL, toplam 12.000 TL’dir.',
   alanlar:[tutar('t','Anapara (TL)',10000),oran('o','Yıllık faiz (%)',20,1000),gun('g','Süre (gün)',365),secim('y','Yıl gün esası',[['365','365 gün'],['360','360 gün'],['366','366 gün']])],
   hesapla:v=>{const f=+v.t*yuz(+v.o)*+v.g/+v.y;return goster(para(f),' faiz',[['Faiz dahil toplam',para(+v.t+f)]]);}},
  {id:'bilesik-faiz',baslik:'Bileşik faiz hesaplama',aciklama:'Faizin belirli sıklıkta anaparaya eklenmesi durumunda toplamı hesaplayın.',
   yontem:'Nominal yıllık oran dönem sayısına bölünür. T yıl ve yılda N anaparaya ekleme için toplam = anapara × (1 + yıllık oran ÷ N)^(N × T).',
   ornek:'10.000 TL, %10 nominal faiz, yılda bir ekleme ve iki yıl sonunda 12.100 TL olur.',
   sinir:'Vergi, kesinti veya dönem içinde ek yatırım hesaba katılmaz.',
   alanlar:[tutar('t','Anapara (TL)',10000),oran('o','Nominal yıllık faiz (%)',10,100),sayi('s','Süre (yıl)',0,50,2,1),secim('n','Faizin anaparaya eklenme sıklığı',[['1','Yıllık'],['2','Altı ayda bir'],['4','Üç ayda bir'],['12','Aylık'],['365','Günlük']])],
   hesapla:v=>{
    const artis=Math.expm1(+v.n*+v.s*Math.log1p(yuz(+v.o)/+v.n));
    return goster(para(+v.t*(1+artis)),'',[['Toplam faiz',para(+v.t*artis)],['Efektif yıllık oran','%'+bicim.format(100*Math.expm1(+v.n*Math.log1p(yuz(+v.o)/+v.n)))]]);
   }},
  {id:'doviz',baslik:'Döviz kuru hesaplama',aciklama:'Girilen TL birim kurlarıyla Türk lirası ve yabancı para birimleri arasında çevirin.',
   yontem:'Çıkış miktarı önce kaynak dövizin TL kuru ile çarpılır. Sonra hedef para biriminin TL kuruyla bölünür. TL için kur 1 girilir.',
   ornek:'USD/TL 40 ve EUR/TL 50 varsayıldığında 100 USD = 4.000 TL = 80 EUR olur.',
   sinir:'Banka veya döviz bürosunun ilgili alış ve satış kurlarını kullanın. TCMB kurları gösterge niteliğindedir.',
   kaynaklar:[['TCMB gösterge kurları','https://www.tcmb.gov.tr/kurlar/today.xml']],
   alanlar:[tutar('m','Çevrilecek miktar',100),secim('ilk','Kaynak para',[['TRY','TRY'],['USD','USD'],['EUR','EUR'],['GBP','GBP'],['CHF','CHF'],['JPY','JPY'],['DIGER','Diğer']]),secim('hedef','Hedef para',[['TRY','TRY'],['USD','USD'],['EUR','EUR'],['GBP','GBP'],['CHF','CHF'],['JPY','JPY'],['DIGER','Diğer']]),
     {id:'ilkKur',ad:'Kaynak paranın 1 birimi kaç TL?',tip:'number',istegeBagli:true,min:.00000001,max:1e8},
     {id:'hedefKur',ad:'Hedef paranın 1 birimi kaç TL?',tip:'number',istegeBagli:true,min:.00000001,max:1e8}],
   hesapla:v=>{
     if(v.ilk===v.hedef&&v.ilk!=='DIGER')return goster(+v.m,' '+v.hedef);
     const ilk=v.ilk==='TRY'?1:+v.ilkKur, hedef=v.hedef==='TRY'?1:+v.hedefKur;
     if(!ilk||!hedef)throw new RangeError('Yabancı para birimlerinin birim kurlarını girin.');
     const ara=+v.m*ilk;
     return goster(ara/hedef,v.hedef==='DIGER'?' hedef para birimi':' '+v.hedef,[['TL karşılığı',para(ara)]]);
   }},
  {id:'kredi-odeme-plani',baslik:'Kredi ve geri ödeme planı',aciklama:'Sabit faizli kredinin aylık taksitini ve anapara, faiz, vergi dökümünü hesaplayın.',
   yontem:'Eşit taksit, anapara ve toplam aylık maliyet oranından anüite formülüyle bulunur. Her ay kalan borca faiz uygulanır ve varsa faiz üzerinden girilen vergi eklenir. Kalan taksit tutarı anaparadan düşer.',
   ornek:'12.000 TL ve faizsiz 12 ay için taksit 1.000 TL’dir.',
   sinir:'Taksitler ara aşamalarda kuruşa yuvarlanmaz. Bankanın vade günleri, tahsis ve sigorta giderleri planı değiştirebilir.',
   alanlar:[tutar('t','Kredi tutarı (TL)',12000,.01),oran('o','Aylık faiz (%)',0),ay('n','Vade (ay)',12),oran('ek','Faiz üzerinden toplam vergi (%)',0),tutar('masraf','Peşin masraflar (TL)',0)],
   hesapla:v=>{
    const p=krediPlani(+v.t,+v.o,+v.n,+v.ek);
    const r: Sonuc=goster(para(p.taksit),' aylık taksit',[['Taksitler toplamı',para(p.toplam)],['Peşin masraf',para(+v.masraf)],['Masraflar dahil toplam',para(p.toplam+ +v.masraf)]]);
    r.tablo={baslik:'Aylık kredi ödeme planı',sutunlar:['Ay','Taksit','Anapara','Faiz','Vergi','Kalan borç'],
      satirlar:p.plan.map(a=>[String(a.ay),para(a.taksit),para(a.anapara),para(a.faiz),para(a.vergi),para(a.kalan)])};
    return r;
   }},
  {id:'kredi-karti-gecikme-faizi',baslik:'Kredi kartı gecikme faizi',aciklama:'Bir ekstrede ödenmeyen asgari tutar ile asgariyi aşan bakiyenin faizini ayrı hesaplayın.',
   yontem:'Eksik asgari tutara gecikme faizi, kalan bakiyenin diğer kısmına akdi faiz uygulanır. Her parça için tutar × aylık oran ÷ 100 × ilgili gün ÷ 30 kullanılır. Girilen vergi yükü faiz toplamına eklenir.',
   ornek:'10.000 TL borç, 2.000 TL asgari ve 1.500 TL ödeme varsa gecikme matrahı 500 TL, akdi faiz matrahı 8.000 TL’dir.',
   sinir:'Araç sabit bakiyeli tek alışveriş ekstresi içindir. Nakit avans, ara ödemeler, valör ve ayrıntılı ekstre hareketleri ayrıca değerlendirilir. Ekstrenizdeki oran ve gün sayılarını kullanın.',
   kaynaklar:[['BDDK asgari tutar ve gecikme açıklaması','https://www.bddk.org.tr/Duyuru/EkGetir/287?ekId=288'],['TCMB dönemlere göre azami oranlar',tcmb]],
   alanlar:[tutar('b','Dönem borcu (TL)',10000),tutar('a','Asgari ödeme tutarı (TL)',2000),tutar('p','Yapılan ödeme (TL)',1500),oran('akdi','Aylık akdi faiz (%)'),oran('gec','Aylık gecikme faizi (%)'),gun('g1','Akdi faiz gün sayısı',30,365),gun('g2','Gecikme faizi gün sayısı',30,365),oran('ek','Faiz üzerinden toplam vergi (%)',0)],
   hesapla:v=>{
     const r=kartFaizi(+v.b,+v.a,+v.p,+v.akdi,+v.gec,+v.g1,+v.g2,+v.ek);
     return goster(para(r.toplam),' faiz ve vergi',[['Gecikme faizi matrahı',para(r.gecikmeMatrahi)],['Akdi faiz',para(r.akdiFaiz)],['Gecikme faizi',para(r.gecikmeFaizi)],['Vergi',para(r.ek)],['Yeni borç tahmini',para(r.kalan+r.toplam)]]);
   }},
  {id:'kredi-refinansman',baslik:'Kredi refinansman karşılaştırması',aciklama:'Mevcut taksitler ile yeni kredinin toplam maliyetini masraflarla karşılaştırın.',
   yontem:'Kalan mevcut taksitler toplamı, bankanın kapama tutarını finanse eden yeni kredinin taksitleri ve peşin giderleriyle karşılaştırılır. Pozitif fark nominal tasarrufu gösterir.',
   ornek:'Kalan 12 taksit 1.200 TL, kapama 12.000 TL, yeni kredi faizsiz 12 ay ve gider 500 TL ise nominal tasarruf 1.900 TL’dir.',
   sinir:'Kapama tutarını bankadan alın. Banka tutarına dahil erken ödeme bedelini peşin giderlerde tekrar eklemeyin. Paranın zaman değeri hesaplanmaz.',
   alanlar:[tutar('eski','Mevcut aylık taksit (TL)',1200),ay('eskiAy','Kalan taksit sayısı',12),tutar('k','Bankanın kapama tutarı (TL)',12000,.01),oran('o','Yeni aylık faiz (%)',0),ay('n','Yeni vade (ay)',12),oran('ek','Faiz üzerinden toplam vergi (%)',0),tutar('m','Yeni ve ek peşin giderler (TL)',500)],
   hesapla:v=>{
     const eski=+v.eski*+v.eskiAy,p=krediPlani(+v.k,+v.o,+v.n,+v.ek),yeni=p.toplam+ +v.m;
     return goster(para(Math.abs(eski-yeni)),eski>=yeni?' nominal tasarruf':' nominal ek maliyet',[['Mevcut plan toplamı',para(eski)],['Yeni plan toplamı',para(yeni)],['Yeni aylık taksit',para(p.taksit)]]);
   }},
  vadeGetirisi('mevduat-faizi','Mevduat faiz getirisi'),
  vadeGetirisi('repo-getirisi','Repo getirisi'),
];
