import { md5, sha1 } from '@noble/hashes/legacy.js';
import { sha256, sha512 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';

export const ozetAlgoritmalari = { MD5: md5, 'SHA-1': sha1, 'SHA-256': sha256, 'SHA-512': sha512 };

export function metinOzetleri(metin: string) {
  const baytlar = new TextEncoder().encode(metin);
  return Object.entries(ozetAlgoritmalari).map(([ad, hesapla]) => ({ad, ozet: bytesToHex(hesapla(baytlar))}));
}

export function baglantiAdresiniOku(metin: string) {
  const adres = /^ip=([^\r\n]+)$/m.exec(metin)?.[1].trim();
  if (!adres || !/^[0-9a-f:.]+$/i.test(adres)) return null;
  try {
    if (adres.includes(':')) {
      new URL(`https://[${adres}]`);
      return {adres, surum: 'IPv6' as const};
    }
    if (!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(adres) || adres.split('.').some(n => Number(n) > 255)) return null;
    return {adres, surum: 'IPv4' as const};
  } catch {
    return null;
  }
}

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
