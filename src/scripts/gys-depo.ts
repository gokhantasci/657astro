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

function depoKaydet(depo: Depo): boolean {
  try {
    localStorage.setItem(DEPO_KEY, JSON.stringify(depo));
    return true;
  } catch {
    return false;
  }
}

/** Sekmeler birbirinin daha yeni oturumunu veya istatistiklerini sessizce ezemez. */
export function depoYazicisi(durum: (sonuc: 'kayit' | 'depolama' | 'cakisma') => void) {
  let son: string | null = null;
  try { son = localStorage.getItem(DEPO_KEY); } catch { durum('depolama'); }
  let nesil = 0;
  let engelli = false;
  let bekleyen = 0;

  function disKaydiAl(yeni: string | null) {
    if (yeni === son) return true;
    if (bekleyen || engelli) {
      engelli = true;
      durum('cakisma');
      return false;
    }
    nesil++;
    son = yeni;
    return true;
  }

  async function kaydet(depo: Depo) {
    if (engelli) return;
    const metin = JSON.stringify(depo);
    const mevcutNesil = nesil;
    function yaz() {
      try {
        if (engelli || mevcutNesil !== nesil) return;
        if (localStorage.getItem(DEPO_KEY) !== son) {
          engelli = true;
          durum('cakisma');
          return;
        }
        localStorage.setItem(DEPO_KEY, metin);
        son = metin;
        durum('kayit');
      } catch {
        durum('depolama');
      } finally {
        bekleyen--;
      }
    }
    bekleyen++;
    if (navigator.locks) await navigator.locks.request(DEPO_KEY, yaz).catch(() => { bekleyen--; durum('depolama'); });
    else yaz();
  }
  return { kaydet, disKaydiAl };
}

export function sinavVerisi(depo: Depo, anahtar: string): SinavVerisi {
  return (depo.sinavlar[anahtar] ??= bosSinavVerisi());
}
