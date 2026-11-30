import type { Egzersiz } from './rehber.ts';
type Nokta = [number,number,string?];
type Takip = Extract<Egzersiz,{tur:'takip'}>['kip'];
type Secim = Extract<Egzersiz,{tur:'secim'}>['kip'];
export type Secenek = { metin:string; dogru:boolean };
export type SoruTuru = { istem:string; secenekler:Secenek[]; harfler?:[string,string] };

export function takipNoktalari(kip:Takip, adim:number):Nokta[] {
  const t=adim%12;
  if(kip==='on-uc'){
    const konum:Nokta[]=[[50,50],[15,15],[50,15],[85,15],[85,50],[85,85],[50,85],[15,85],[15,50],[34,34],[66,34],[66,66],[34,66]];
    return [konum[adim%konum.length]];
  }
  if(kip==='daire'){
    const aci=t*Math.PI/6-Math.PI/2;
    return [[50+37*Math.cos(aci),50+37*Math.sin(aci)]];
  }
  if(kip==='nesne-dikey'||kip==='nesne-yatay'){
    const d=8+6*(t<=6?t:12-t);
    const x=kip==='nesne-yatay'?d:0, y=kip==='nesne-dikey'?d:0;
    return [[50-x,50-y],[50+x,50+y]];
  }
  if(kip==='kum'){
    const d=8+5*(t<=6?t:12-t),y=t<6?32:68;
    const harf='AKMRSTÇŞ';
    return [[50-d,y,harf[adim%harf.length]],[50+d,y,harf[(adim+3)%harf.length]]];
  }
  if(kip==='kolon')return [[20+30*Math.floor(t/4),14+24*(t%4)]];
  const dikey=kip==='dikey'||kip==='dikey-serit';
  const seri=kip.endsWith('-serit');
  const isaret=(i:number):Nokta=>{
    const asil=dikey?(i%2===0?24:76):15+14*i;
    const ikincil=dikey?15+14*i:(i%2===0?25:75);
    return [asil,ikincil];
  };
  const i=t<6?t:11-t;
  return seri?[isaret(i),isaret((i+1)%6)]:[isaret(i)];
}

export function sekilBoyutu(adim:number){
  const i=adim%12;
  return 22+8*(i<=6?i:12-i);
}

const ciftler=[['kavak','kabak'],['çanta','çatı'],['yazı','yazık'],['kalem','kadem'],['bölge','belge'],['akşam','aşam'],['tarla','taraf'],['kayıt','kanıt'],['orman','oradan'],['dönem','döner'],['fener','fenal'],['ören','öreni']];
const paragraflar=[
  { hedef:'defter', metin:'Görev değişiminde defter masanın üzerinde duruyordu. İki dosyanın numarası boş kâğıda yazıldı. Form doldurulunca defter yeniden açıldı ve son tarih kayda eklendi.' },
  { hedef:'gölge', metin:'Sabah gölge kaldırımı kaplıyordu. Öğleye gelindiğinde rüzgâr hafifledi ve gölge yolun öbür tarafına geçti. Akşam yeniden serinleyen sokakta gölge uzadı.' },
  { hedef:'saat', metin:'Eski saat bir dakika ileri gidiyordu. Duvardaki saat ile masadaki takvimi karşılaştıran görevli, ikinci saat için yeni pil istedi.' },
  { hedef:'sıra', metin:'Duvardaki sıra numarası değişince başvuru masası açıldı. Masanın önünde yeni bir sıra oluştu. Görevli sıra bekleyenleri iki gruba ayırdı.' },
];
const karistir = <T>(degerler:T[]) => {
  const sonuc=[...degerler];
  for(let i=sonuc.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[sonuc[i],sonuc[j]]=[sonuc[j],sonuc[i]];}
  return sonuc;
};

export function turSorusu(kip:Secim, tur:number):SoruTuru {
  if(kip==='parite'){
    const sayi=Math.floor(Math.random()*900)+100;
    return {istem:String(sayi),secenekler:[{metin:'Tek',dogru:sayi%2===1},{metin:'Çift',dogru:sayi%2===0}]};
  }
  if(kip==='harf'){
    const harf='AKMRSTÇŞÖĞÜB';
    const i=Math.floor(Math.random()*harf.length);
    const ayni=Math.random()<.5;
    return {istem:'İki harfi karşılaştırın.',harfler:[harf[i],harf[ayni?i:(i+1+tur%5)%harf.length]],secenekler:[{metin:'Aynı',dogru:ayni},{metin:'Farklı',dogru:!ayni}]};
  }
  if(kip==='metin'){
    const {hedef,metin}=paragraflar[tur%paragraflar.length];
    return {istem:'Metinde bulun: '+hedef,secenekler:metin.split(' ').map(metin=>({metin,dogru:metin.toLocaleLowerCase('tr-TR').replace(/[.,!?]/g,'')===hedef}))};
  }
  const secilen=Array.from({length:6},(_,i)=>ciftler[(tur+i)%ciftler.length]);
  if(kip==='benzer'){
    const dogrular=new Set(karistir([0,1,2,3,4,5]).slice(0,2));
    return {istem:'Birbirinden farklı iki çift seçin.',secenekler:secilen.map(([a,b],i)=>({metin:a+' · '+(dogrular.has(i)?b:a),dogru:dogrular.has(i)}))};
  }
  const hedef=secilen[0][0];
  return {istem:'Hedef kelime: '+hedef,secenekler:karistir([hedef,...secilen.map(([,b])=>b)]).map(metin=>({metin,dogru:metin===hedef}))};
}
