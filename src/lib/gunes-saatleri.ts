import illerRaw from '../data/il-ilce-koordinat.json' with { type: 'json' };
import yazSaatiRaw from '../data/yaz-saati.json' with { type: 'json' };

export interface IlceKoordinat {
  name: string;
  slug: string;
  latitude: number;
  longitude: number;
}

export interface IlKoordinat {
  id: number;
  name: string;
  slug: string;
  latitude: number;
  longitude: number;
  towns: IlceKoordinat[];
}

export interface YazSaatiDonemi {
  yil: number;
  baslangic: string;
  bitis: string;
}

export const ilKoordinatlari = illerRaw as IlKoordinat[];
export const yazSaatiVerisi = yazSaatiRaw as {
  kaynak: string;
  aciklama: string;
  kurallar: string[];
  donemler: YazSaatiDonemi[];
};

const { PI, sin, cos, asin, atan2, acos, abs, round } = Math;
const RAD = PI / 180;
const DAY_MS = 86_400_000;
const J1970 = 2_440_588;
const J2000 = 2_451_545;

const yazSaatiHarita = new Map(yazSaatiVerisi.donemler.map((d) => [d.yil, d]));

function julianToDate(j: number): Date {
  return new Date((j + 0.5 - J1970) * DAY_MS);
}

function deltaT(j2000Days: number): number {
  const t = 2000 + j2000Days / 365.2425;
  let sec: number;
  if (t < 1920) {
    const u = t - 1900;
    sec = u * (1.494119 + u * (u * (0.0061966 - 197e-6 * u) - 0.0598939)) - 2.79;
  } else if (t < 1941) {
    const u = t - 1920;
    sec = 21.2 + u * (0.84493 + u * (0.0020936 * u - 0.0761));
  } else if (t < 1961) {
    const u = t - 1950;
    sec = 29.07 + u * (0.407 + u * (-1 / 233 + u / 2547));
  } else if (t < 1986) {
    const u = t - 1975;
    sec = 45.45 + u * (1.067 + u * (-1 / 260 - u / 718));
  } else if (t < 2005) {
    const u = t - 2000;
    sec = 63.86 + u * (0.3345 + u * (u * (0.0017275 + u * (651814e-9 + 2373599e-11 * u)) - 0.060374));
  } else if (t < 2050) {
    const u = t - 2000;
    sec = 62.92 + u * (0.32217 + 0.005589 * u);
  } else {
    const u = (t - 1820) / 100;
    sec = 32 * u * u - 20 - 0.5628 * (2150 - t);
  }
  return j2000Days + sec / 86400;
}

function siderealTime(d: number, lw: number): number {
  return RAD * (280.46061837 + 360.98564736629 * d) - lw;
}

function sunCoords(d: number) {
  const t = d / 36525;
  const l0 = RAD * (280.46646 + t * (36000.76983 + 0.0003032 * t));
  const m = RAD * (357.52911 + t * (35999.05029 - 0.0001537 * t));
  const sinM = sin(m);
  const cosM = cos(m);
  const omega = RAD * (125.04 - 1934.136 * t);
  const c =
    RAD *
    ((1.914602 - t * (0.004817 + 14e-6 * t)) * sinM +
      2 * (0.019993 - 101e-6 * t) * sinM * cosM +
      289e-6 * sinM * (3 - 4 * sinM * sinM));
  const lam = l0 + c - RAD * (0.00569 + 0.00478 * sin(omega));
  const obliq = RAD * (23.439291 - t * (0.0130042 + t * (16e-8 - 504e-9 * t))) + 0.00256 * RAD * cos(omega);
  return {
    ra: atan2(cos(obliq) * sin(lam), cos(lam)),
    dec: asin(sin(obliq) * sin(lam)),
  };
}

function wrap2Pi(x: number): number {
  return x - 2 * PI * round(x / (2 * PI));
}

function altitude(h: number, phi: number, dec: number): number {
  return asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(h));
}

function solarNoon(date: Date, lw: number): number {
  const r = 9e-4 + lw / (2 * PI);
  let j = round(date.valueOf() / DAY_MS - 0.5 + J1970 - J2000 - r) + r;
  for (let i = 0; i < 3; i++) {
    j -= wrap2Pi(siderealTime(j, lw) - sunCoords(deltaT(j)).ra) / (2 * PI);
  }
  return j;
}

function solveSunEvent(h0: number, noon: number, sign: -1 | 1, lw: number, phi: number, dec: number): number {
  const cosH = (sin(h0) - sin(phi) * sin(dec)) / (cos(phi) * cos(dec));
  if (cosH < -1 || cosH > 1) return NaN;
  let j = noon + (sign * acos(cosH)) / (2 * PI);
  for (let i = 0; i < 2; i++) {
    const s = sunCoords(deltaT(j));
    const h = wrap2Pi(siderealTime(j, lw) - s.ra);
    const alt = altitude(h, phi, s.dec);
    const denom = cos(phi) * cos(s.dec) * sin(h);
    if (abs(denom) < 1e-6) break;
    j += (alt - h0) / (2 * PI * denom);
  }
  return j;
}

export interface YazSaatiBilgisi {
  saatDilimiFarki: 2 | 3;
  saatDilimi: 'UTC+2' | 'UTC+3';
  yazSaati: boolean;
  surekliUtc3: boolean;
  etiket: string;
  donem?: YazSaatiDonemi;
}

export const SUREKLI_UTC3_BASLANGIC = '2016-03-27';

/** UYAP Zaman ve Bakanlar Kurulu Kararlarına göre tarihin Türkiye saat dilimini ve yaz saati durumunu belirler. */
export function yazSaatiDurumu(yil: number, ay: number, gun: number): YazSaatiBilgisi {
  const iso = `${String(yil).padStart(4, '0')}-${String(ay).padStart(2, '0')}-${String(gun).padStart(2, '0')}`;
  if (iso >= SUREKLI_UTC3_BASLANGIC) {
    return {
      saatDilimiFarki: 3,
      saatDilimi: 'UTC+3',
      yazSaati: true,
      surekliUtc3: true,
      etiket: 'Sürekli UTC+3 (27.03.2016+)',
    };
  }
  if (yil === 2016) {
    return {
      saatDilimiFarki: 2,
      saatDilimi: 'UTC+2',
      yazSaati: false,
      surekliUtc3: false,
      etiket: 'Kış saati (UTC+2)',
    };
  }
  const donem = yazSaatiHarita.get(yil);
  if (donem) {
    const yaz = iso >= donem.baslangic && iso < donem.bitis;
    return {
      saatDilimiFarki: yaz ? 3 : 2,
      saatDilimi: yaz ? 'UTC+3' : 'UTC+2',
      yazSaati: yaz,
      surekliUtc3: false,
      etiket: yaz ? 'Yaz saati (UTC+3)' : 'Kış saati (UTC+2)',
      donem,
    };
  }
  return {
    saatDilimiFarki: 2,
    saatDilimi: 'UTC+2',
    yazSaati: false,
    surekliUtc3: false,
    etiket: 'Standart saat (UTC+2)',
  };
}

function dakikaBicim(toplamDakika: number): string {
  const norm = ((toplamDakika % 1440) + 1440) % 1440;
  const ss = Math.floor(norm / 60);
  const dd = norm % 60;
  return `${String(ss).padStart(2, '0')}:${String(dd).padStart(2, '0')}`;
}

function turkiyeDakika(utcDate: Date, saatFarki: 2 | 3): number {
  const shiftedMs = utcDate.getTime() + saatFarki * 3_600_000;
  // Intl.DateTimeFormat gibi saniyeyi aşağı keserek UYAP dakikalık çıktısıyla birebir eşleşir
  const d = new Date(Math.floor(shiftedMs / 60_000) * 60_000);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

function turkiyeDakikaUsno(utcDate: Date, saatFarki: 2 | 3): number {
  const shiftedMs = utcDate.getTime() + saatFarki * 3_600_000;
  // USNO/NOAA gibi saniyeyi en yakın dakikaya yuvarlar
  const d = new Date(Math.round(shiftedMs / 60_000) * 60_000);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

export interface GunesGunSonucu {
  iso: string;
  tarihTr: string;
  dogus: string;
  batis: string;
  dogusUsno: string;
  batisUsno: string;
  dogusUsnoFarkli: boolean;
  batisUsnoFarkli: boolean;
  geceBaslangic: string;
  geceBitis: string;
  gunSuresi: string;
  yazSaati: YazSaatiBilgisi;
}

/** Verilen koordinat ve takvim günü için güneş doğuş/batış ve TCK m.6/1-e gece vakti saatlerini hesaplar. */
export function gunesGunHesapla(latitude: number, longitude: number, yil: number, ay: number, gun: number): GunesGunSonucu {
  const ref = new Date(Date.UTC(yil, ay - 1, gun, 12, 0, 0));
  const lw = RAD * -longitude;
  const phi = RAD * latitude;
  const noon = solarNoon(ref, lw);
  const dec = sunCoords(deltaT(noon)).dec;
  const h0 = -0.833 * RAD;
  const sunriseDate = julianToDate(solveSunEvent(h0, noon, -1, lw, phi, dec) + J2000);
  const sunsetDate = julianToDate(solveSunEvent(h0, noon, 1, lw, phi, dec) + J2000);
  const dst = yazSaatiDurumu(yil, ay, gun);

  const dogusDk = turkiyeDakika(sunriseDate, dst.saatDilimiFarki);
  const batisDk = turkiyeDakika(sunsetDate, dst.saatDilimiFarki);
  const dogus = dakikaBicim(dogusDk);
  const batis = dakikaBicim(batisDk);
  const dogusUsno = dakikaBicim(turkiyeDakikaUsno(sunriseDate, dst.saatDilimiFarki));
  const batisUsno = dakikaBicim(turkiyeDakikaUsno(sunsetDate, dst.saatDilimiFarki));
  const farkDk = ((batisDk - dogusDk) % 1440 + 1440) % 1440;

  return {
    iso: `${String(yil).padStart(4, '0')}-${String(ay).padStart(2, '0')}-${String(gun).padStart(2, '0')}`,
    tarihTr: `${String(gun).padStart(2, '0')}.${String(ay).padStart(2, '0')}.${yil}`,
    dogus,
    batis,
    dogusUsno,
    batisUsno,
    dogusUsnoFarkli: dogusUsno !== dogus,
    batisUsnoFarkli: batisUsno !== batis,
    geceBaslangic: dakikaBicim(batisDk + 60),
    geceBitis: dakikaBicim(dogusDk - 60),
    gunSuresi: `${Math.floor(farkDk / 60)} sa ${String(farkDk % 60).padStart(2, '0')} dk`,
    yazSaati: dst,
  };
}

/** Seçili ayın tüm günleri için güneş doğuş ve batış tablosunu üretir. */
export function gunesAyHesapla(latitude: number, longitude: number, yil: number, ay: number): GunesGunSonucu[] {
  const gunSayisi = new Date(Date.UTC(yil, ay, 0)).getUTCDate();
  return Array.from({ length: gunSayisi }, (_, i) => gunesGunHesapla(latitude, longitude, yil, ay, i + 1));
}
