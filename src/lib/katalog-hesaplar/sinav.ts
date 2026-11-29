import { bicim, goster, metin, sayi, secim, type KatalogHesabi } from './turler.ts';

const osys='https://en.osym.gov.tr/osys-about';
const puan = (id:string,ad:string,deger?:number) => sayi(id,ad,0,100,deger);

export function sinavOlcegi(ap:number,ortalama:number,sapma:number,enYuksek:number) {
  const tavan=2*(enYuksek-ortalama)-sapma;
  if(tavan<=0||ap>enYuksek) throw new RangeError('Ortalama, standart sapma ve en yüksek ağırlıklı puanı kontrol edin.');
  return 70+30*(2*(ap-ortalama)-sapma)/tavan;
}

function yuzlukSinav(id:string,ad:string,ilk:string,ikinci:string,turler:[string,number][],kaynak:string):KatalogHesabi {
  return {id,baslik:ad+' puanı hesaplama',aciklama:'Test standart puanları ve oturum istatistikleriyle '+ad+' puanını hesaplayın.',
    yontem:'Net, doğru sayısından yanlışın dörtte biri çıkarılarak bulunur. Test standart puanı SP = 50 + 10 × (net − test ortalaması) ÷ test standart sapmasıdır. Seçilen türde SP’ler tabloda belirtilen ağırlıklarla toplanır. AP ağırlıklı puan, X ortalaması, S standart sapması ve B en yüksek AP olmak üzere sonuç 70 + 30 × [2(AP − X) − S] ÷ [2(B − X) − S] formülüyle bulunur.',
    ornek:'Ağırlıklı aday puanı 54, ortalama 50, sapma 8 ve en yüksek ağırlıklı puan 78 ise sonuç 70’tir.',
    sinir:'X, S ve B değerleri seçilen puan türünün aynı oturumdaki dağılımına ait olmalıdır. Bu veriler olmadan yalnız ağırlıklı ara puan gösterilir. ÖSYM’nin oturum koşulları ve sonuç belgesi esas alınır.',
    kaynaklar:[['ÖSYM '+ad+' kılavuzu',kaynak]],
    alanlar:[secim('tur','Puan türü',turler.map(([t])=>[t,t])),sayi('ilk',ilk+' standart puanı',-100,200),sayi('ikinci',ikinci+' standart puanı',-100,200),
      ...[['x','Ağırlıklı puan ortalaması (X)'],['s','Ağırlıklı puan standart sapması (S)'],['b','En yüksek ağırlıklı puan (B)']].map(([id,ad])=>({id,ad,tip:'number' as const,istegeBagli:true,min:id==='s'?0.00000001:-100,max:200}))],
    hesapla:v=>{
      const oran=turler.find(([t])=>t===v.tur)![1];
      const ap=+v.ilk*oran + +v.ikinci*(1-oran);
      const satirlar:[string,string][]=[[ilk+' ağırlığı','%'+bicim.format(oran*100)],[ikinci+' ağırlığı','%'+bicim.format((1-oran)*100)]];
      const istatistik=[v.x,v.s,v.b].filter(Boolean);
      if(istatistik.length===0)return goster(ap,' ağırlıklı ara puan',satirlar);
      if(istatistik.length!==3)throw new RangeError('Nihai puan için X, S ve B alanlarının üçünü de doldurun.');
      return goster(sinavOlcegi(ap,+v.x,+v.s,+v.b),' puan',[['Ağırlıklı ara puan',bicim.format(ap)],...satirlar]);
    }};
}

const ygsTurleri:Record<string,number[]> = {'YGS-1':[20,10,40,30],'YGS-2':[20,10,30,40],'YGS-3':[40,30,20,10],'YGS-4':[30,40,20,10],'YGS-5':[37,20,33,10],'YGS-6':[33,10,37,20]};

const lysTurleri:Record<string,number[]> = {
  'MF-1':[11,5,16,8,26,13,10,6,5], 'MF-2':[11,5,11,13,16,7,13,12,12],
  'MF-3':[11,7,11,11,13,5,13,14,15], 'MF-4':[11,6,14,9,22,11,13,9,5],
  'TM-1':[14,5,16,5,25,8,20,7], 'TM-2':[14,7,14,5,22,6,24,8], 'TM-3':[15,10,10,5,18,5,28,9],
  'TS-1':[13,12,10,5,15,8,15,7,15], 'TS-2':[18,11,6,5,25,5,15,5,10],
  'DİL-1':[15,9,6,5,65], 'DİL-2':[25,13,7,5,50], 'DİL-3':[48,20,7,5,20],
};

function osysArac(ad:string,turler:Record<string,number[]>):KatalogHesabi {
  const lys=ad==='LYS';
  return {id:ad.toLowerCase()+'-puani',baslik:ad+' puanı hesaplama (arşiv)',aciklama:'Arşivdeki '+ad+' test ağırlıklarını kullanarak ağırlıklı puanı hesaplayın.',
    yontem:'Test standart puanları ÖSYM’nin arşiv tablosundaki katsayılarla çarpılır ve toplanır. Standart puan için SP = 50 + 10 × (net − test ortalaması) ÷ test standart sapması kullanılır. En düşük ve en yüksek ağırlıklı puan girildiğinde araç 100–500 arasında doğrusal ölçek örneği gösterir.',
    ornek:'Bütün test standart puanları 50 ise ağırlıklı puan 50 olur. Alt ve üst sınır 20 ve 80 seçilirse doğrusal ölçek sonucu 300’dür.',
    sinir:'Bu sınav yürürlükte değildir. Form, ÖSYM’nin bağlantıdaki arşiv tablosunu kullanır. Ölçek örneği, dönem dağılımı ve özel kuralları içeren resmî sonuç belgesinin yerine geçmez.',
    kaynaklar:[['ÖSYM arşivindeki '+ad+' ağırlıkları',osys]],
    alanlar:[secim('tur','Puan türü',Object.keys(turler).map(t=>[t,t])),metin('puanlar','Test standart puanları',lys?
      'Önce YGS Türkçe, Sosyal, Temel Matematik, Fen. Ardından MF için Matematik, Geometri, Fizik, Kimya, Biyoloji. TM için Matematik, Geometri, Edebiyat, Coğrafya-1. TS için Edebiyat, Coğrafya-1, Tarih, Coğrafya-2, Felsefe/Din. DİL için Yabancı Dil. Puanları boşlukla ayırın.':
      'Türkçe, Sosyal Bilimler, Temel Matematik ve Fen Bilimleri sırasıyla girin. Örnek 50 45 60 55.'),
      {id:'alt',ad:'Ölçek için en düşük ağırlıklı puan',tip:'number',istegeBagli:true,min:-100,max:200},
      {id:'ust',ad:'Ölçek için en yüksek ağırlıklı puan',tip:'number',istegeBagli:true,min:-100,max:200}],
    hesapla:v=>{
      const katsayilar=turler[v.tur];
      const parcalar=v.puanlar.trim().split(/\s+/);
      const puanlar=parcalar.map(x=>Number(x.replace(',','.')));
      if(puanlar.length!==katsayilar.length||!parcalar.every(p=>/^-?\d+(?:[.,]\d+)?$/.test(p))||puanlar.some(p=>p< -100||p>200))throw new RangeError(`Bu puan türü için ${katsayilar.length} geçerli standart puan girin.`);
      const ap=puanlar.reduce((t,p,i)=>t+p*katsayilar[i]/100,0);
      if(v.alt===''&&v.ust==='')return goster(ap,' ağırlıklı puan');
      if(v.alt===''||v.ust===''||+v.alt>=+v.ust||ap<+v.alt-1e-8||ap>+v.ust+1e-8)throw new RangeError('İki ölçek sınırı girin ve ağırlıklı puanın bu aralıkta olduğunu kontrol edin.');
      return goster(100+400*(ap-+v.alt)/(+v.ust-+v.alt),' ölçek puanı',[['Ağırlıklı puan',bicim.format(ap)]]);
    }};
}

export const sinavAraclari: KatalogHesabi[]=[
  yuzlukSinav('ales-puani','ALES','Sayısal','Sözel',[['ALES-SAY',.75],['ALES-SÖZ',.25],['ALES-EA',.5]],'https://osym.gov.tr/2026-ales3-kilavuz-ve-basvuru-bilgileri'),
  {id:'dgs-puani',baslik:'DGS puanı hesaplama',aciklama:'2026 DGS kılavuzuna göre sayısal, sözel ve eşit ağırlık puanlarını bulun.',
   yontem:'100’lük diploma notu en az 50 kabul edilip 0,8 ile çarpılır. 2026’da ÖBP normalde 0,6 ile, bir önceki DGS’de yerleşenlerde 0,45 ile çarpılır. SAY için standart puan ağırlıkları 3 ve 0,6, SÖZ için 0,6 ve 3, EA için 1,8 ve 1,8’dir. İki testte de en az 1 ham puan gerekir.',
   ornek:'Her iki standart puan 50 ve diploma notu 80 ise normal katsayıyla üç türün sonucu 218,4’tür.',
   sinir:'Test standart puanları oturuma bağlıdır. Ham netler standart puan alanına yazılmaz.',
   kaynaklar:[['2026 DGS kılavuzu §4.1–4.3 ve Tablo A','https://www.osym.gov.tr/2026dgs-kilavuz-ve-basvuru-bilgileri']],
   alanlar:[sayi('sayNet','Sayısal ham net',-12.5,50,undefined,.25),sayi('sozNet','Sözel ham net',-12.5,50,undefined,.25),sayi('say','Sayısal standart puan',-100,200),sayi('soz','Sözel standart puan',-100,200),puan('not','Ön lisans diploma notu',80),secim('obp','2025-DGS’de yerleşme durumu',[['.6','Yerleşmedim'],['.45','Yerleştim']])],
   hesapla:v=>{
    if(+v.sayNet<1||+v.sozNet<1)throw new RangeError('Puan için her iki testten en az 1 ham net gerekir.');
    const obp=.8*Math.max(50,+v.not), katkisi=obp*+v.obp;
    return goster(1.8*(+v.say + +v.soz)+katkisi,' DGS-EA',[['DGS-SAY',bicim.format(3*+v.say+.6*+v.soz+katkisi)],['DGS-SÖZ',bicim.format(.6*+v.say+3*+v.soz+katkisi)],['Ön lisans başarı puanı',bicim.format(obp)]]);
   }},
  yuzlukSinav('kpss-puani','KPSS Lisans','Genel Yetenek','Genel Kültür',[['KPSSP1',.7],['KPSSP2',.6],['KPSSP3',.5]],'https://www.osym.gov.tr/2026kpss-lisans-kilavuz-ve-basvuru-bilgileri'),
  osysArac('LYS',lysTurleri),
  {id:'teog-puani',baslik:'TEOG yerleştirme puanı (arşiv)',aciklama:'Ağırlıklandırılmış ortak sınav puanı ve okul puanlarından eski TEOG yerleştirme puanını hesaplayın.',
   yontem:'700 üzerinden ağırlıklandırılmış ortak sınav puanı ile 6, 7 ve 8. sınıf yıl sonu puanları toplanıp ikiye bölünür.',
   ornek:'600 ortak sınav puanı ile 80, 90 ve 100 yıl sonu puanları toplam 435 YEP verir.',
   sinir:'TEOG yürürlükte değildir. Bu araç ağırlıklandırılmış ortak sınav puanını girdi olarak kullanır.',
   kaynaklar:[['MEB TEOG puanlama açıklaması','https://buyukorhan.meb.gov.tr/meb_iys_dosyalar/2015_11/12083037_teogtemelbilgiler%2Ctemeleitimdenortaretimegeisnavklavuzu.pdf']],
   alanlar:[sayi('ortak','Ağırlıklandırılmış ortak sınav puanı (700 üzerinden)',0,700,600),puan('altinci','6. sınıf yıl sonu puanı',80),puan('yedinci','7. sınıf yıl sonu puanı',90),puan('sekizinci','8. sınıf yıl sonu puanı',100)],
   hesapla:v=>goster((+v.ortak + +v.altinci + +v.yedinci + +v.sekizinci)/2,' YEP')},
  {id:'yds-puani',baslik:'YDS puanı hesaplama',aciklama:'80 sorulu YDS’de doğru sayısından yüzlük puanı bulun.',
   yontem:'Her doğru cevap 100 ÷ 80 = 1,25 puan getirir. Yanlışlar doğruları götürmez.',
   ornek:'64 doğru cevap 80 puan verir.',
   sinir:'Hesap 80 çoktan seçmeli sorunun tamamının geçerli olduğu oturum içindir. İptal edilen sorularda ÖSYM’nin puanlaması uygulanır.',
   kaynaklar:[['ÖSYM 2026 YDS kılavuzu','https://www.osym.gov.tr/2026yds1-kilavuz-ve-basvuru-bilgileri']],
   alanlar:[sayi('dogru','Doğru cevap sayısı',0,80,64,1)],hesapla:v=>goster(1.25*+v.dogru,' puan')},
  osysArac('YGS',ygsTurleri),
];
