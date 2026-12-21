/** Formlarda yalnızca katsayı döneminin kapsadığı ödeme ayları sunulur. */
export function donemAylari(d:{baslangic:string;bitis:string}){
 const yil=Number(d.baslangic.slice(0,4)),sonYil=Number(d.bitis.slice(0,4));
 if(yil!==sonYil)throw new Error('Maaş katsayı dönemi aynı takvim yılı içinde olmalıdır.');
 const ilk=Number(d.baslangic.slice(5,7)),son=Number(d.bitis.slice(5,7));
 return Array.from({length:son-ilk+1},(_,i)=>({value:ilk+i,label:new Intl.DateTimeFormat('tr-TR',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(yil,ilk+i-1,1)))}));
}

/** 15–17 Haziran/Aralık önizleme aralığıdır. Fark izleyen ayın 1–14'üne aittir. */
function istanbulTarihi(simdi: Date) {
 const [yil, ay, gun] = new Intl.DateTimeFormat('sv-SE', {
  timeZone:'Europe/Istanbul', year:'numeric', month:'2-digit', day:'2-digit'
 }).format(simdi).split('-').map(Number);
 return {yil, ay, gun};
}

export function odemeDonemi(simdi = new Date()) {
 const {yil,ay} = istanbulTarihi(simdi);
 return {baslangic: yil + (ay<=6 ? '-01-01' : '-07-01'), ay};
}

export function farkDonemi(simdi = new Date()) {
 const {yil, ay, gun} = istanbulTarihi(simdi);
 if (gun < 15 || gun > 17) return;
 if (ay === 6) return { baslangic: yil + '-07-01', ay:7 };
 if (ay === 12) return { baslangic: (yil+1) + '-01-01', ay:1 };
}

export function farkPaydasi(ay?: number) { return ay === 1 ? 31 : 30; }
