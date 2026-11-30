export const kelimeler = (metin:string) => metin.trim().split(/\s+/u).filter(Boolean);

export function okumaSonucu(kelime:number,milisaniye:number,dogru:number,soru:number) {
  const saniye=Math.max(1,milisaniye/1000);
  const ham=kelime*60/saniye;
  return {
    saniye, hiz:Math.round(ham),
    anlama:Math.round(100*dogru/soru),
    etkin:Math.round(ham*dogru/soru),
  };
}

export function bloklar(metin:string,boyut:number) {
  const tum=kelimeler(metin);
  const gruplar:string[][]=[];
  for(let i=0;i<tum.length;i+=boyut)gruplar.push(tum.slice(i,i+boyut));
  return gruplar;
}

export const karsilastirmaMetni = (metin:string) =>
  metin.normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('tr-TR');
