import { GUN_MS, tarihOku } from './diger-araclar.ts';

export type Cinsiyet = 'kadin' | 'erkek';

export const hareketDuzeyleri = [
  { deger: 1.55, ad: 'Hareketsiz veya hafif hareketli' },
  { deger: 1.85, ad: 'Hareketli veya orta derecede hareketli' },
  { deger: 2.2, ad: 'Çok hareketli' },
] as const;

export function gebelikHesapla(sonAdet: string, referans: string) {
  const baslangic = +tarihOku(sonAdet);
  const gecen = (+tarihOku(referans) - baslangic) / GUN_MS;
  if (gecen < 0) throw new RangeError('Hesap tarihi, son adet başlangıcından önce olamaz.');
  return {
    hafta: Math.floor(gecen / 7),
    gun: gecen % 7,
    kalanGun: 280 - gecen,
    dogum: new Date(baslangic + 280 * GUN_MS),
  };
}

export function kaloriHesapla(cinsiyet: Cinsiyet, kilo: number, boy: number, yas: number, hareket: number) {
  const dinlenme = 10 * kilo + 6.25 * boy - 5 * yas + (cinsiyet === 'erkek' ? 5 : -161);
  return { dinlenme, toplam: dinlenme * hareket };
}

export function suReferansi(cinsiyet: Cinsiyet) {
  return cinsiyet === 'erkek' ? 2.5 : 2;
}

const aboAlelleri = { A: 'AO', B: 'BO', AB: 'AB', O: 'O' } as const;
type ABO = keyof typeof aboAlelleri;
type Rh = '+' | '-';
export type KanTipi = `${ABO}${Rh}`;
export const kanTipleri: KanTipi[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
export const kanTipiYaz = (tip: KanTipi) => tip.replace('O', '0').replace('-', '−');

export function olasiKanTipleri(anne: KanTipi, baba: KanTipi) {
  const anneABO = anne.slice(0, -1) as ABO;
  const babaABO = baba.slice(0, -1) as ABO;
  const olasiABO = new Set<string>();
  for (const a of aboAlelleri[anneABO]) {
    for (const b of aboAlelleri[babaABO]) {
      olasiABO.add(([a, b].filter(alel => alel !== 'O').sort().join('').replace(/^([AB])\1$/, '$1')) || 'O');
    }
  }
  // Rh pozitif fenotip DD veya Dd olabilir. Negatif fenotip dd kabul edilir.
  const rhPozitifOlabilir = anne.endsWith('+') || baba.endsWith('+');
  return kanTipleri.filter(tip => olasiABO.has(tip.slice(0, -1)) && (tip.endsWith('-') || rhPozitifOlabilir));
}

export function sigaraMaliyeti(gunlukAdet: number, paketAdet: number, fiyat: number, yil: number, ay: number, gun: number) {
  const birim = fiyat / paketAdet;
  const gunluk = gunlukAdet * birim;
  const gecmisGun = yil * 365 + ay * 30 + gun;
  return { gunluk, haftalik: gunluk * 7, aylik: gunluk * 30, yillik: gunluk * 365, gecmisGun, gecmis: gunluk * gecmisGun };
}

export function kanHacmi(cinsiyet: Cinsiyet, boy: number, kilo: number) {
  const [a, b, c] = cinsiyet === 'erkek' ? [0.3669, 0.03219, 0.6041] : [0.3561, 0.03308, 0.1833];
  return a * (boy / 100) ** 3 + b * kilo + c;
}
