// GYS sürüm 2 depo: localStorage okuma/yazma ve sürüm 1 göçü. Eski anahtarlar silinmez (geri dönüş).
import { bosSinavVerisi, depoTemizle, v1denGoc, type Depo, type SinavVerisi } from '../lib/gys-calisma';

export const DEPO_KEY = '657:gys:v2';
export const V1_KEYLER = {
  durum: '657:gys:durum',
  kayitli: '657:gys-kayitli:v1',
  bugun: '657:gys-bugun:v1',
  otomatik: '657:gys-otomatik:v1',
} as const;

export function bugunIstanbul(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function jsonOku(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
}

export function depoYukle(kokId: string, gecerliDugum: (id: string) => boolean, anahtarBul: (id: string) => string): Depo {
  const v2 = jsonOku(DEPO_KEY);
  if (v2) return depoTemizle(v2, kokId, gecerliDugum);
  let otomatik: string | null = null;
  try {
    otomatik = localStorage.getItem(V1_KEYLER.otomatik);
  } catch {
    /* geç */
  }
  const depo = v1denGoc(
    { durum: jsonOku(V1_KEYLER.durum), kayitli: jsonOku(V1_KEYLER.kayitli), bugun: jsonOku(V1_KEYLER.bugun), otomatik },
    kokId,
    gecerliDugum,
    anahtarBul,
    bugunIstanbul()
  );
  depoKaydet(depo);
  return depo;
}

export function depoKaydet(depo: Depo): void {
  try {
    localStorage.setItem(DEPO_KEY, JSON.stringify(depo));
  } catch {
    /* özel gezinti ya da kota: oturum içinde sürer */
  }
}

export function sinavVerisi(depo: Depo, anahtar: string): SinavVerisi {
  return (depo.sinavlar[anahtar] ??= bosSinavVerisi());
}
