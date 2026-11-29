import { bicim, goster, sayi, secim, type KatalogHesabi } from './turler.ts';

const yuzde = (id: string, ad: string, deger: number) => sayi(id, ad, 0, 100, deger);
const uzunluk = (id: string, ad: string, deger: number) => sayi(id, ad, 0.000001, 1e9, deger);
const tam = (id: string, ad: string, deger: number, min = 0, max = 1000) => sayi(id, ad, min, max, deger, 1);

export function ortakBolen(a: bigint, b: bigint): bigint {
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

export function siraliSecim(n: number, r: number): bigint {
  if (r > n) throw new RangeError('Seçilecek öğe sayısı toplamı aşamaz.');
  let sonuc = 1n;
  for (let i = 0; i < r; i++) sonuc *= BigInt(n - i);
  return sonuc;
}

export const matematikAraclari: KatalogHesabi[] = [
  { id:'altin-oran', baslik:'Altın oran hesaplama', aciklama:'Toplam uzunluğu altın orana göre iki parçaya bölün.',
    yontem:'Altın oran φ = (1 + √5) ÷ 2 değeridir. Toplam uzunluk φ’ye bölündüğünde uzun parça bulunur. Kısa parça toplamdan uzun parça çıkarılarak elde edilir.',
    ornek:'100 birim yaklaşık 61,8034 ve 38,1966 birime ayrılır.', alanlar:[uzunluk('a','Toplam uzunluk',100)],
    hesapla:({a})=>{const uzun=+a/((1+Math.sqrt(5))/2);return goster(uzun,' birim',[['Kısa parça',bicim.format(+a-uzun)+' birim']]);} },
  { id:'desi', baslik:'Kargo desi hesaplama', aciklama:'Paket ölçülerinden hacimsel ağırlığı ve ücretlendirme ağırlığını bulun.',
    yontem:'Santimetre cinsinden en, boy ve yükseklik çarpılır. Hacim, seçilen bölenle bölünür. Kargo tarifesinde genellikle hacimsel ağırlık ve gerçek ağırlıktan büyük olan esas alınır.',
    ornek:'30 × 40 × 50 cm ve 3.000 bölen için sonuç 20 desidir.', sinir:'Bölen ve yuvarlama taşıyıcıya göre değişebilir.',
    alanlar:[uzunluk('a','En (cm)',30),uzunluk('b','Boy (cm)',40),uzunluk('c','Yükseklik (cm)',50),tam('bolen','Hacim böleni',3000,1,100000),sayi('kg','Gerçek ağırlık (kg)',0,1e9,0)],
    hesapla:({a,b,c,bolen,kg})=>{const desi=+a*+b*+c/+bolen;return goster(desi,' desi',[['Karşılaştırmada yüksek değer',bicim.format(Math.max(desi,+kg))]]);} },
  { id:'faktoriyel', baslik:'Faktöriyel hesaplama', aciklama:'0 ile 1.000 arasındaki tam sayılar için faktöriyeli bulun.',
    yontem:'n! 1’den n’ye kadar tam sayıların çarpımıdır. 0! tanım gereği 1’dir. Sonuç büyük tam sayı olarak hesaplanır.',
    ornek:'5! = 5 × 4 × 3 × 2 × 1 = 120.',alanlar:[tam('a','Tam sayı (n)',5)],hesapla:({a})=>goster(siraliSecim(+a,+a)) },
  { id:'inc', baslik:'İnç ve santimetre çevirici', aciklama:'İnç ile santimetre arasında iki yönlü dönüşüm yapın.',
    yontem:'Bir uluslararası inç tam olarak 2,54 santimetredir. İnçten santimetreye geçerken 2,54 ile çarpılır, ters yönde bölünür.',
    ornek:'10 inç = 25,4 cm.',alanlar:[sayi('a','Uzunluk',0,1e12,10),secim('yon','Dönüşüm yönü',[['inc','İnç → santimetre'],['cm','Santimetre → inç']])],
    hesapla:({a,yon})=>yon==='inc'?goster(+a*2.54,' cm'):goster(+a/2.54,' inç') },
  { id:'indirim', baslik:'İndirim hesaplama', aciklama:'İndirimli fiyatı ve indirim tutarını hesaplayın.',
    yontem:'Liste fiyatı indirim oranıyla çarpılıp 100’e bölünür. İndirim tutarı liste fiyatından çıkarılır.',
    ornek:'1.000 TL ve %20 indirim için indirim 200 TL, ödenecek tutar 800 TL olur.',
    alanlar:[sayi('a','Liste fiyatı (TL)',0,1e12,1000),yuzde('b','İndirim (%)',20)],hesapla:({a,b})=>goster(bicim.format(+a*(1-+b/100)),' TL',[['İndirim',bicim.format(+a*+b/100)+' TL']]) },
  { id:'karekok', baslik:'Karekök hesaplama', aciklama:'Negatif olmayan bir sayının reel karekökünü bulun.',
    yontem:'Ana karekök, karesi verilen sayıya eşit olan negatif olmayan sayıdır.',
    ornek:'√144 = 12 ve √2 ≈ 1,41421356.',alanlar:[sayi('a','Kökü alınacak sayı',0,1e15,144)],hesapla:({a})=>goster(Math.sqrt(+a)) },
  { id:'kombinasyon', baslik:'Kombinasyon hesaplama', aciklama:'n öğeden sıra önemsizken r öğe seçmenin yollarını sayın.',
    yontem:'C(n,r) = n! ÷ (r! × (n−r)!). Aynı öğeler farklı sırayla dizildiğinde tek seçim sayılır.',
    ornek:'5 öğeden 2 öğe seçmenin 10 yolu vardır.',alanlar:[tam('n','Toplam öğe (n)',5),tam('r','Seçilen öğe (r)',2)],
    hesapla:({n,r})=>goster(siraliSecim(+n,+r)/siraliSecim(+r,+r)) },
  { id:'logaritma', baslik:'Logaritma hesaplama', aciklama:'Bir sayının seçtiğiniz pozitif tabandaki logaritmasını bulun.',
    yontem:'x > 0 ve b > 0, b ≠ 1 için logᵦ(x) = ln(x) ÷ ln(b). Sonuç b’nin hangi kuvvetinin x olduğunu gösterir.',
    ornek:'log₁₀(1.000) = 3.',alanlar:[uzunluk('a','Sayı (x)',1000),uzunluk('b','Taban (b)',10)],hesapla:({a,b})=>{
      if (+b===1) throw new RangeError('Logaritmanın tabanı 1 olamaz.');
      return goster(Math.log(+a)/Math.log(+b));
    } },
  { id:'mil', baslik:'Mil ve kilometre çevirici', aciklama:'Kara mili ile kilometre arasında iki yönlü dönüşüm yapın.',
    yontem:'Bir uluslararası kara mili 1,609344 kilometredir. Kara milini kilometreye çevirmek için bu sayıyla çarpılır.',
    ornek:'10 kara mili = 16,09344 km.',alanlar:[sayi('a','Mesafe',0,1e12,10),secim('yon','Dönüşüm yönü',[['mil','Mil → kilometre'],['km','Kilometre → mil']])],
    hesapla:({a,yon})=>yon==='mil'?goster(+a*1.609344,' km'):goster(+a/1.609344,' mil') },
  ...(['obeb','okek'] as const).map((id):KatalogHesabi=>{
    const bolen=id==='obeb';
    return {id,baslik:bolen?'OBEB (EBOB) hesaplama':'OKEK (EKOK) hesaplama',
      aciklama:bolen?'İki pozitif tam sayının en büyük ortak bölenini bulun.':'İki pozitif tam sayının en küçük ortak katını bulun.',
      yontem:bolen?'Öklid algoritmasında büyük sayı bölene, bölen ise bölmenin kalanına dönüşür. Kalan sıfır olduğunda son bölen sonuçtur.':'İki sayının çarpımı en büyük ortak bölenlerine bölünür. Bu işlem her ikisine de bölünebilen en küçük pozitif sayıyı verir.',
      ornek:bolen?'48 ve 18’in en büyük ortak böleni 6’dır.':'12 ve 18’in en küçük ortak katı 36’dır.',
      alanlar:[tam('a','Birinci tam sayı',bolen?48:12,1,1e12),tam('b','İkinci tam sayı',18,1,1e12)],
      hesapla:({a,b})=>{const x=BigInt(Number(a)),y=BigInt(Number(b)),ebob=ortakBolen(x,y);return goster(bolen?ebob:(x/ebob)*y);}
    };
  }),
  { id:'permutasyon', baslik:'Permütasyon hesaplama', aciklama:'n öğeden sıra önemliyken r öğe dizmenin yollarını sayın.',
    yontem:'P(n,r) = n! ÷ (n−r)!. Aynı öğeler farklı sırayla dizilirse ayrı sonuç sayılır.',
    ornek:'P(5,2) = 5 × 4 = 20.',alanlar:[tam('n','Toplam öğe (n)',5),tam('r','Seçilen öğe (r)',2)],hesapla:({n,r})=>goster(siraliSecim(+n,+r)) },
];

export const geometriAraclari: KatalogHesabi[] = [
  { id:'kare-cevre-alan',baslik:'Karenin çevresi ve alanı',aciklama:'Bir kenar uzunluğundan karenin çevresini ve alanını hesaplayın.',
    yontem:'Dört kenar eşit olduğundan çevre 4a, alan a² olur.',ornek:'Kenar 5 birimse çevre 20, alan 25 birim² olur.',
    alanlar:[uzunluk('a','Kenar uzunluğu',5)],hesapla:({a})=>goster((+a)**2,' birim²',[['Çevre',bicim.format(4*+a)+' birim']]) },
  { id:'dikdortgen-cevre-alan',baslik:'Dikdörtgenin çevresi ve alanı',aciklama:'İki kenardan dikdörtgenin çevresini, alanını ve köşegenini bulun.',
    yontem:'Çevre 2(a+b), alan a×b, köşegen √(a²+b²) ile bulunur. Kenarları aynı birimde girin.',ornek:'3 ve 4 birimlik kenarlarda alan 12, çevre 14, köşegen 5’tir.',
    alanlar:[uzunluk('a','Birinci kenar',3),uzunluk('b','İkinci kenar',4)],hesapla:({a,b})=>goster(+a*+b,' birim²',[['Çevre',bicim.format(2*(+a + +b))+' birim'],['Köşegen',bicim.format(Math.hypot(+a,+b))+' birim']]) },
  { id:'daire-cevre-alan',baslik:'Dairenin çevresi ve alanı',aciklama:'Yarıçap veya çaptan dairenin alanını ve çemberin uzunluğunu bulun.',
    yontem:'Yarıçap r için alan πr², çember uzunluğu 2πr’dir. Çap girildiğinde ikiye bölünerek yarıçap elde edilir.',
    ornek:'Yarıçap 5 birimse alan 25π, çevre 10π olur.',
    alanlar:[uzunluk('a','Ölçü',5),secim('tur','Ölçü türü',[['r','Yarıçap'],['d','Çap']])],
    hesapla:({a,tur})=>{const r=tur==='r'?+a:+a/2;return goster(Math.PI*r*r,' birim²',[['Çevre',bicim.format(2*Math.PI*r)+' birim']]);} },
];
