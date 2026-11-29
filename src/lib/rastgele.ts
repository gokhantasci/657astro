export const RASTGELE_ADET_SINIRI = 1000;

function rastgeleIndeks(aralik: bigint, tampon: Uint32Array<ArrayBuffer>) {
  const olasilik = 1n << 64n;
  const esik = olasilik - olasilik % aralik;
  let deger: bigint;
  do {
    crypto.getRandomValues(tampon);
    deger = (BigInt(tampon[0]) << 32n) | BigInt(tampon[1]);
  } while (deger >= esik);
  return deger % aralik;
}

export function rastgeleTamSayilar(alt: number, ust: number, adet: number, benzersiz: boolean) {
  if (!Number.isSafeInteger(alt) || !Number.isSafeInteger(ust) || ust < alt) {
    throw new RangeError('Alt sınır üst sınırı aşmamalı. İki sınır da güvenli birer tam sayı olmalı.');
  }
  if (!Number.isInteger(adet) || adet < 1 || adet > RASTGELE_ADET_SINIRI) {
    throw new RangeError(`Adet 1 ile ${RASTGELE_ADET_SINIRI} arasında olmalı.`);
  }
  const baslangic = BigInt(alt);
  const aralik = BigInt(ust) - baslangic + 1n;
  if (benzersiz && BigInt(adet) > aralik) {
    throw new RangeError('Tekrarsız üretim için adet, aralıktaki tam sayı sayısını aşamaz.');
  }
  const tampon = new Uint32Array(2);
  const yerDegisimi = new Map<bigint, bigint>();
  const sayilar: number[] = [];
  for (let i = 0; i < adet; i++) {
    const kalan = benzersiz ? aralik - BigInt(i) : aralik;
    const secim = rastgeleIndeks(kalan, tampon);
    const deger = yerDegisimi.get(secim) ?? secim;
    sayilar.push(Number(baslangic + deger));
    if (benzersiz) {
      const son = kalan - 1n;
      yerDegisimi.set(secim, yerDegisimi.get(son) ?? son);
    }
  }
  return sayilar;
}
