type Takip = 'on-uc'|'daire'|'dikey'|'yatay'|'dikey-serit'|'yatay-serit'|'kolon'|'kum'|'nesne-dikey'|'nesne-yatay';
type Sekil = 'altigen'|'daire'|'dikdortgen'|'elips'|'kare';
type Secim = 'benzer'|'harf'|'kelime'|'metin'|'parite';
type Calisma = 'blok'|'golge'|'grup'|'takistoskop';

type Ortak = { id:string; ad:string; aciklama:string };
export type Egzersiz = Ortak & (
  { tur:'takip'; kip:Takip } | { tur:'sekil'; kip:Sekil } | { tur:'secim'; kip:Secim }
);
export type OkumaCalismasi = Ortak & { tur:'okuma'; kip:Calisma };
export type OkumaAraci = Egzersiz | OkumaCalismasi;

export const egzersizGruplari: {baslik:string; araclar:Egzersiz[]}[] = [
  {baslik:'Nokta ve işaret takibi',araclar:[
    {id:'13-nokta',ad:'13 nokta',aciklama:'Merkez dahil 13 ayrı konumda beliren işareti sırayla izleyin.',tur:'takip',kip:'on-uc'},
    {id:'dairesel-goz-egzersizi',ad:'Dairesel takip',aciklama:'Çember üzerinde adım adım ilerleyen işareti takip edin.',tur:'takip',kip:'daire'},
    {id:'dikey-zikzak',ad:'Dikey zikzak',aciklama:'Yukarıdan aşağıya ilerleyen, sağa ve sola geçen tek işareti izleyin.',tur:'takip',kip:'dikey'},
    {id:'yatay-zikzak',ad:'Yatay zikzak',aciklama:'Soldan sağa ilerleyen, üst ve alt arasında değişen işareti izleyin.',tur:'takip',kip:'yatay'},
    {id:'dikey-zikzak-serit',ad:'Dikey zikzak dizisi',aciklama:'Ardışık iki işareti dikey şerit boyunca sırasıyla izleyin.',tur:'takip',kip:'dikey-serit'},
    {id:'yatay-zikzak-serit',ad:'Yatay zikzak dizisi',aciklama:'Ardışık iki işareti yatay şerit boyunca sırasıyla izleyin.',tur:'takip',kip:'yatay-serit'},
    {id:'kolonlar',ad:'Sütun takibi',aciklama:'Sütunlarda yukarıdan aşağıya ilerleyen işareti takip edin.',tur:'takip',kip:'kolon'},
    {id:'kum-saati',ad:'Kum saati',aciklama:'Merkezin çevresinde kum saati biçiminde açılıp daralan iki harfi gözleyin.',tur:'takip',kip:'kum'},
    {id:'acilan-nesneler-dikey',ad:'Açılan nesneler · dikey',aciklama:'Merkezden yukarı ve aşağı doğru uzaklaşan işaretleri izleyin.',tur:'takip',kip:'nesne-dikey'},
    {id:'acilan-nesneler-yatay',ad:'Açılan nesneler · yatay',aciklama:'Merkezden sağa ve sola doğru uzaklaşan işaretleri izleyin.',tur:'takip',kip:'nesne-yatay'},
  ]},
  {baslik:'Büyüyen şekiller',araclar:[
    ...([
      ['altigen','Altıgen'],['daire','Daire'],['dikdortgen','Dikdörtgen'],['elips','Elips'],['kare','Kare'],
    ] as const).map(([kip,ad]):Egzersiz=>({id:'buyuyen-'+kip,ad:'Büyüyen '+ad.toLocaleLowerCase('tr-TR'),aciklama:ad+' merkezde kalırken değişen dış sınırlarını gözleyin.',tur:'sekil',kip})),
  ]},
  {baslik:'Eşleştirme ve arama',araclar:[
    {id:'benzer-kelimeler',ad:'Benzer kelimeler',aciklama:'Birbirine benzeyen kelime çiftlerinden farklı olanları seçin.',tur:'secim',kip:'benzer'},
    {id:'kare-gorme-alani',ad:'Kare görme alanı',aciklama:'Karenin karşılıklı iki köşesindeki harfleri karşılaştırın.',tur:'secim',kip:'harf'},
    {id:'kelime-arama',ad:'Kelime arama',aciklama:'Hedef kelimeyi benzer yazımlara sahip seçenekler arasında bulun.',tur:'secim',kip:'kelime'},
    {id:'metin-arama',ad:'Metin arama',aciklama:'Hedef kelimeyi kısa bir paragrafta geçtiği her yerde seçin.',tur:'secim',kip:'metin'},
    {id:'tek-mi-cift-mi',ad:'Tek mi, çift mi?',aciklama:'Gösterilen tam sayının tek mi çift mi olduğunu belirleyin.',tur:'secim',kip:'parite'},
  ]},
];

export const okumaCalismalari:OkumaCalismasi[] = [
  {id:'blok-okuma',ad:'Blok okuma',aciklama:'Kelimeleri seçtiğiniz boyutta gruplara ayırın ve her grubu tek blokta okuyun.',tur:'okuma',kip:'blok'},
  {id:'golgeleme',ad:'Gölgeleme',aciklama:'Metnin tamamı görünürken ilerleyen vurguyu gruptan gruba takip edin.',tur:'okuma',kip:'golge'},
  {id:'gruplama',ad:'Gruplama',aciklama:'Metindeki kelime grupları sırayla açıldıkça okuyun.',tur:'okuma',kip:'grup'},
  {id:'takistoskop',ad:'Takistoskop',aciklama:'Kısa süre görünen ifadeyi hatırlayın ve yazarak kontrol edin.',tur:'okuma',kip:'takistoskop'},
];

export const egzersizler = egzersizGruplari.flatMap(g=>g.araclar);
export const okumaAraclari = [...egzersizler,...okumaCalismalari];
export const okumaKategori = (arac:OkumaAraci) => arac.tur==='okuma'?'calismalar':'egzersizler';
export const okumaYolu = (arac:OkumaAraci) => '/hizli-okuma/'+okumaKategori(arac)+'/'+arac.id+'/';
export const okumaSayacAnahtari = (arac:OkumaAraci) => 'okuma-'+arac.id;
