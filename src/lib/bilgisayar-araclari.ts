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

export { RASTGELE_ADET_SINIRI, rastgeleTamSayilar } from './rastgele.ts';
