import { bicim, goster, metin, sayi, secim, type KatalogHesabi } from './turler.ts';

const meb='https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=18812&MevzuatTur=7&MevzuatTertip=5';
const yks='https://www.osym.gov.tr/2026yuksekogretim-kurumlari-sinavi-yks-kilavuzu';
const not = (id:string,ad:string,deger?:number) => sayi(id,ad,0,100,deger);
const ondalik=/^\d+(?:[.,]\d+)?$/;

function puanListesi(girdi:string) {
  const parcalar=girdi.split(/[\s;]+/).filter(Boolean);
  if(!parcalar.length||parcalar.some(p=>!ondalik.test(p)||Number(p.replace(',','.'))>100)) throw new RangeError('Her not 0–100 arasında olmalı. Notları boşlukla ayırın.');
  return parcalar.map(p=>Number(p.replace(',','.')));
}

export function agirlikliOrtalama(girdi:string, ust:number) {
  const satirlar=girdi.trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  let toplam=0, agirlik=0;
  for(const satir of satirlar){
    const alanlar=satir.split(/[;\s]+/);
    const [a,b]=alanlar.map(v=>Number(v.replace(',','.')));
    if(alanlar.length!==2||!alanlar.every(v=>ondalik.test(v))||a>ust||b<=0||b>100) throw new RangeError(`Her satıra 0–${ust} arası not ve 0’dan büyük, en fazla 100 ağırlık yazın.`);
    toplam+=a*b;agirlik+=b;
  }
  if(!agirlik) throw new RangeError('En az bir not ve ağırlık girin.');
  return { ortalama:toplam/agirlik, agirlik };
}

export const egitimAraclari: KatalogHesabi[]=[
  {id:'ders-notu',baslik:'Ders notu hesaplama',aciklama:'Yazılı, performans ve proje puanlarından dersin ortalamasını bulun.',
   yontem:'Aynı ağırlıkta değerlendirilen puanlar toplanır ve girilen puan sayısına bölünür.',
   ornek:'70 80 90 notlarının aritmetik ortalaması 80’dir.',sinir:'Beceri sınavı veya kurumca belirlenmiş özel ağırlıklar olan derslerde ilgili kural ayrıca uygulanır.',
   kaynaklar:[['Ortaöğretim Kurumları Yönetmeliği, dönem puanı',meb]],
   alanlar:[metin('notlar','Dönem notları','Notları boşluk veya yeni satırla ayırın. Örnek 70 80 90.')],
   hesapla:v=>{const n=puanListesi(v.notlar);return goster(n.reduce((a,b)=>a+b,0)/n.length,'',[['Not sayısı',String(n.length)]]);}},
  {id:'lise-mezuniyet-puani',baslik:'Lise mezuniyet puanı hesaplama',aciklama:'9, 10, 11 ve 12. sınıf yıl sonu başarı puanlarının ortalamasını bulun.',
   yontem:'Dört yılın e-Okul yıl sonu başarı puanları toplanır ve dörde bölünür.',
   ornek:'70, 80, 90 ve 100 puanları 85 mezuniyet puanı verir.',sinir:'Araç dört yıllık standart öğrenim üzerinden hesaplar. Farklı okul sistemlerinde e-Okul kaydı esas alınır.',
   kaynaklar:[['Ortaöğretim Kurumları Yönetmeliği, mezuniyet puanı',meb]],
   alanlar:[9,10,11,12].map((sinif,i)=>not(String(sinif),sinif+'. sınıf yıl sonu puanı',70+i*10)),
   hesapla:v=>goster((+v[9]+ +v[10]+ +v[11]+ +v[12])/4,' puan')},
  {id:'obp',baslik:'Ortaöğretim başarı puanı (OBP)',aciklama:'Diploma notundan OBP’yi ve YKS yerleştirme puanına katkıyı bulun.',
   yontem:'50’nin altındaki diploma notu 50 kabul edilir ve not 5 ile çarpılır. Normal katkı OBP × 0,12’dir. Kılavuza göre katsayısı yarıya düşen adaylar için OBP × 0,06 gösterilir.',
   ornek:'85 diploma notu 425 OBP ve 51 normal katkı puanı verir.',
   sinir:'Mesleki ek puanlar ve özel durumlar bu genel hesaplamaya dahil değildir.',
   kaynaklar:[['2026 YKS kılavuzu',yks]],alanlar:[not('not','Diploma notu (100 üzerinden)',85)],
   hesapla:v=>{const obp=5*Math.max(50,+v.not);return goster(obp,' OBP',[['Normal yerleştirme katkısı',bicim.format(obp*.12)],['Katsayı yarıya düştüğünde',bicim.format(obp*.06)]]);}},
  {id:'takdir-tesekkur',baslik:'Lise takdir ve teşekkür hesaplama',aciklama:'Dönem ağırlıklı ortalaması ile lise takdir ve teşekkür koşullarını kontrol edin.',
   yontem:'Lise için tüm derslerden başarı ve 100 davranış puanı şartıyla 70,00–84,99 arası teşekkür, en az 85,00 takdir eşiğidir.',
   ornek:'85,00 ortalama, tüm derslerden başarı ve 100 davranış puanıyla takdir koşulunu karşılar.',
   sinir:'Ders başarı durumunu ve dönem ağırlıklı ortalamanızı e-Okul’dan alın. Son belge kararı okul kayıtlarına göre verilir.',
   kaynaklar:[['Ortaöğretim Kurumları Yönetmeliği, m. 160',meb]],
   alanlar:[sayi('ortalama','Dönem ağırlıklı ortalaması',0,100,85,.01),secim('basarili','Tüm derslerden başarılı mı?',[['evet','Evet'],['hayir','Hayır']]),sayi('davranis','Davranış puanı',0,100,100,1)],
   hesapla:v=>goster(v.basarili==='evet'&&+v.davranis===100?(+v.ortalama>=85?'Takdir':+v.ortalama>=70?'Teşekkür':'Ortalama eşiği karşılanmıyor'):'Başarı veya davranış koşulu karşılanmıyor')},
  {id:'universite-not-ortalamasi',baslik:'Üniversite not ortalaması',aciklama:'Ders notları ve kredilerle dönem ortalamanızı 4’lük veya 100’lük sistemde hesaplayın.',
   yontem:'Her ders notu krediyle çarpılır. Çarpımların toplamı toplam krediye bölünür. Üniversitenizin ortalamada kullandığı kredi türünü seçip bütün satırlarda aynı türü kullanın.',
   ornek:'4,00 notlu 3 kredi ve 2,00 notlu 2 kredi için ortalama (12 + 4) ÷ 5 = 3,20.',
   sinir:'Harf notu katsayıları, tekrar edilen dersler ve muafiyetler üniversitenizin kurallarına göre belirlenir.',
   alanlar:[secim('olcek','Not ölçeği',[['4','4 üzerinden'],['100','100 üzerinden']]),metin('dersler','Ders notları ve krediler','Her satıra not ve kredi yazın. Örnek 4,00 3, sonraki satırda 2,00 2.')],
   hesapla:v=>{const r=agirlikliOrtalama(v.dersler,+v.olcek);return goster(r.ortalama,' / '+v.olcek,[['Toplam kredi',bicim.format(r.agirlik)]]);}},
];
