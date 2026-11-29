import { tarihOku } from '../diger-araclar.ts';
import { goster, tarih, type KatalogHesabi } from './turler.ts';

const eski = [[120,'Kova'],[219,'Balık'],[321,'Koç'],[420,'Boğa'],[521,'İkizler'],[621,'Yengeç'],[723,'Aslan'],[823,'Başak'],[923,'Terazi'],[1023,'Akrep'],[1122,'Yay'],[1222,'Oğlak']] as const;
const doga = [[120,'Su samuru'],[219,'Kurt'],[321,'Şahin'],[420,'Kunduz'],[521,'Geyik'],[621,'Ağaçkakan'],[722,'Somon'],[822,'Ayı'],[922,'Kuzgun'],[1023,'Yılan'],[1123,'Baykuş'],[1222,'Kaz']] as const;
const hayvanlar = ['Fare','Öküz','Kaplan','Tavşan','Ejderha','Yılan','At','Keçi','Maymun','Horoz','Köpek','Domuz'];
const ayTakvimi = new Intl.DateTimeFormat('en-u-ca-chinese-nu-latn',{year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'});
const dogum = tarih('dogum','Doğum tarihi');
function cizelge(dogum: string, tarihler: readonly (readonly [number, string])[]) {
  const d=tarihOku(dogum);
  const gun=(d.getUTCMonth()+1)*100+d.getUTCDate();
  return tarihler.findLast(([ilk])=>ilk<=gun)?.[1] ?? tarihler[tarihler.length-1][1];
}

export const astrolojiAraclari: KatalogHesabi[] = [
  {id:'burc',baslik:'Burç hesaplama',aciklama:'Doğum tarihinden yaygın Batı astrolojisi tablosundaki güneş burcunu bulun.',
   yontem:'Takvimdeki ay ve gün, 12 burç için yaygın kullanılan sabit başlangıç tarihlerine göre eşleştirilir.',
   ornek:'15 Temmuz, bu tabloda Yengeç aralığındadır.',sinir:'Eğlence amaçlıdır. Geçiş günlerinde kesin doğum haritası için astronomik konum hesabı gerekir.',
   alanlar:[dogum],hesapla:v=>goster(cizelge(v.dogum,eski))},
  {id:'cin-burcu',baslik:'Çin burcu hesaplama',aciklama:'Doğum gününü Çin ay takvimine çevirip 12 hayvanlı döngüdeki karşılığını bulun.',
   yontem:'Önce doğum gününün Çin ay takvimi yılı bulunur. Fare ile başlayan 12 yıllık döngü için 2020 referans alınır. Yıl sınırı Ay Yeni Yılıdır.',
   ornek:'9 Şubat 2024 Tavşan, 10 Şubat 2024 Ejderha olarak gösterilir.',sinir:'Geleneksel takvim yorumu eğlence amaçlıdır.',
   kaynaklar:[['Hong Kong Gözlemevi takvim dönüşüm tabloları','https://www.hko.gov.hk/en/gts/time/conversion1_text.htm']],
   alanlar:[dogum],hesapla:v=>{
     const yil=Number(ayTakvimi.formatToParts(tarihOku(v.dogum)).find(p=>p.type as string==='relatedYear')?.value);
     if(!Number.isInteger(yil)) throw new RangeError('Bu tarayıcı Çin ay takvimi yılını okuyamıyor.');
     return goster(hayvanlar[((yil-2020)%12+12)%12],'',[['Çin takvimi için kullanılan yıl',String(yil)]]);
   }},
  {id:'doga-burcu',baslik:'Doğa burcu hesaplama',aciklama:'Doğum gününün, “Kızılderili burcu” adıyla da yayımlanan popüler hayvan çizelgesindeki karşılığını görün.',
   yontem:'Ay ve gün, 12 aralıklı popüler doğa burcu çizelgesinde bir hayvanla eşleştirilir.',
   ornek:'1 Ocak için çizelge Kaz sonucunu verir.',sinir:'Bu, eğlence amaçlı modern bir çizelgedir. Amerika’nın yerli halklarına ortak bir takvim ya da inanç atfetmez.',
   alanlar:[dogum],hesapla:v=>goster(cizelge(v.dogum,doga))},
];
