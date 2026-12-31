// İş kazası ve meslek hastalığı maddi tazminat hesaplama motoru
// Dayanak: TBK m. 54–55, 5510 sayılı Kanun m. 19–21, TRH 2010 Ulusal Mortalite Tablosu,
// Yargıtay 4. HD 27.01.2025 (2023/2514 E., 2025/1018 K.) ve 10. HD 06.04.2026 (2025/13802 E., 2026/3872 K.).

import vergi from '../data/vergi.json' with { type: 'json' };
import asgari2027 from '../data/asgari-ucret-2027.json' with { type: 'json' };

export interface AsgariUcretDonemi {
  bas: string;
  brut: number;
}

/** TRH 2010 Ulusal Mortalite Tablosu (0–99 yaş kalan bakiye ömür yılları). */
export const TRH_2010: Record<'erkek' | 'kadin', readonly number[]> = {
  erkek: [
    71.93, 72.35, 71.42, 70.47, 69.52, 68.57, 67.6, 66.63, 65.66, 64.68,
    63.7, 62.72, 61.74, 60.76, 59.78, 58.8, 57.84, 56.87, 55.91, 54.95,
    53.99, 53.04, 52.09, 51.14, 50.19, 49.24, 48.28, 47.33, 46.37, 45.41,
    44.45, 43.5, 42.54, 41.58, 40.62, 39.67, 38.72, 37.77, 36.81, 35.87,
    34.93, 33.99, 33.05, 32.12, 31.19, 30.27, 29.36, 28.46, 27.56, 26.67,
    25.79, 24.93, 24.06, 23.21, 22.37, 21.54, 20.74, 19.94, 19.15, 18.38,
    17.62, 16.88, 16.14, 15.42, 14.72, 14.04, 13.37, 12.72, 12.08, 11.47,
    10.87, 10.29, 9.73, 9.2, 8.68, 8.17, 7.69, 7.24, 6.81, 6.4,
    5.99, 5.59, 5.23, 4.9, 4.57, 4.25, 3.93, 3.64, 3.37, 3.12,
    2.9, 2.66, 2.39, 2.1, 1.8, 1.55, 1.4, 1.23, 0.96, 0.5,
  ],
  kadin: [
    78.02, 77.66, 76.68, 75.7, 74.72, 73.73, 72.74, 71.75, 70.76, 69.76,
    68.77, 67.78, 66.78, 65.79, 64.79, 63.8, 62.81, 61.82, 60.83, 59.84,
    58.85, 57.86, 56.88, 55.89, 54.9, 53.92, 52.93, 51.95, 50.97, 49.98,
    49, 48.02, 47.04, 46.06, 45.08, 44.1, 43.12, 42.15, 41.17, 40.2,
    39.23, 38.26, 37.3, 36.34, 35.38, 34.43, 33.48, 32.54, 31.6, 30.67,
    29.74, 28.82, 27.9, 26.98, 26.08, 25.18, 24.29, 23.4, 22.52, 21.65,
    20.79, 19.94, 19.09, 18.26, 17.43, 16.63, 15.85, 15.08, 14.32, 13.58,
    12.87, 12.18, 11.51, 10.85, 10.22, 9.62, 9.05, 8.51, 8, 7.5,
    7.01, 6.55, 6.12, 5.71, 5.32, 4.93, 4.54, 4.2, 3.88, 3.59,
    3.29, 2.97, 2.64, 2.32, 1.99, 1.67, 1.36, 1.05, 0.75, 0.5,
  ],
};

/** 2014'ten günümüze yürürlükteki brüt aylık asgari ücret dönemleri (güncel yıl vergi.json'dan otomatik eklenir/güncellenir). */
const GECMIS_ASGARI_UCRET: AsgariUcretDonemi[] = [
  { bas: '2014-01-01', brut: 1071 },
  { bas: '2014-07-01', brut: 1134 },
  { bas: '2015-01-01', brut: 1201.5 },
  { bas: '2015-07-01', brut: 1273.5 },
  { bas: '2016-01-01', brut: 1647 },
  { bas: '2017-01-01', brut: 1777.5 },
  { bas: '2018-01-01', brut: 2029.5 },
  { bas: '2019-01-01', brut: 2558.4 },
  { bas: '2020-01-01', brut: 2943 },
  { bas: '2021-01-01', brut: 3577.5 },
  { bas: '2022-01-01', brut: 5004 },
  { bas: '2022-07-01', brut: 6471 },
  { bas: '2023-01-01', brut: 10008 },
  { bas: '2023-07-01', brut: 13414.5 },
  { bas: '2024-01-01', brut: 20002.5 },
  { bas: '2025-01-01', brut: 26005.5 },
  { bas: '2026-01-01', brut: 33030 },
];
const guncelAsgariBas = `${vergi.yil}-01-01`;
const guncelAsgariIdx = GECMIS_ASGARI_UCRET.findIndex((d) => d.bas === guncelAsgariBas);
if (guncelAsgariIdx >= 0) GECMIS_ASGARI_UCRET[guncelAsgariIdx] = { bas: guncelAsgariBas, brut: vergi.asgariBrut };
else GECMIS_ASGARI_UCRET.push({ bas: guncelAsgariBas, brut: vergi.asgariBrut });
if (!GECMIS_ASGARI_UCRET.some((d) => d.bas === asgari2027.yururluk)) {
  GECMIS_ASGARI_UCRET.push({ bas: asgari2027.yururluk, brut: asgari2027.brut });
}
// Açıklanmış ama yürürlüğe girmemiş ücret, tarihi gelene kadar hesaba girmez.
const bugun = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
export const ASGARI_UCRET_TARIHCE: readonly AsgariUcretDonemi[] = GECMIS_ASGARI_UCRET.filter((d) => d.bas <= bugun).sort((a, b) => a.bas.localeCompare(b.bas));

export const NET_ORANI_VERGILI = 0.71491;
export const VERGI_ISTISNASI_ORANI = 0.13509;
export const ISTISNA_BASLANGICI = '2022-01-01';
export const AGI_BEKAR = 0.5;

const yuvarla = (n: number) => Math.round((n + Number.EPSILON) * 100 + 1e-7) / 100;

function parcala(s: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const y = +m[1];
  const a = +m[2];
  const g = +m[3];
  const d = new Date(Date.UTC(y, a - 1, g));
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== a - 1 || d.getUTCDate() !== g) return null;
  return { y, a, g };
}

const gunSayisi = (iso: string) => {
  const p = parcala(iso)!;
  return Math.round(Date.UTC(p.y, p.a - 1, p.g) / 86400000);
};
const gunIso = (g: number) => new Date(86400000 * g).toISOString().slice(0, 10);
const gunEkle = (iso: string, fark: number) => gunIso(gunSayisi(iso) + fark);
function yilEkle(iso: string, yilFark: number) {
  const p = parcala(iso)!;
  const hedefYil = p.y + yilFark;
  const sonGun = new Date(Date.UTC(hedefYil, p.a, 0)).getUTCDate();
  return `${hedefYil}-${String(p.a).padStart(2, '0')}-${String(Math.min(p.g, sonGun)).padStart(2, '0')}`;
}

export function donemAsgariUcretBul(tarih: string, liste = ASGARI_UCRET_TARIHCE): AsgariUcretDonemi | null {
  let secilen: AsgariUcretDonemi | null = null;
  for (const d of liste) {
    if (d.bas <= tarih) secilen = d;
    else break;
  }
  return secilen;
}

function gunlukBilesenler(donem: AsgariUcretDonemi, liste = ASGARI_UCRET_TARIHCE, agiOrani = AGI_BEKAR) {
  const haric = (donem.brut * NET_ORANI_VERGILI) / 30;
  if (donem.bas >= ISTISNA_BASLANGICI) {
    const ek = (donem.brut * VERGI_ISTISNASI_ORANI) / 30;
    return { haric, ek, pasifEk: ek, ekTuru: 'istisna' as const };
  }
  const yil = donem.bas.slice(0, 4);
  const yilBasi = liste.find(x => x.bas.slice(0, 4) === yil) || donem;
  return { haric, ek: (yilBasi.brut * agiOrani * 0.15) / 30, pasifEk: 0, ekTuru: 'agi' as const };
}

function yuvarliGunlukBilesenler(donem: AsgariUcretDonemi, liste = ASGARI_UCRET_TARIHCE, agiOrani = AGI_BEKAR) {
  const r = gunlukBilesenler(donem, liste, agiOrani);
  return {
    haric: yuvarla(r.haric),
    ek: yuvarla(r.ek),
    pasifEk: yuvarla(r.pasifEk),
    ekTuru: r.ekTuru,
  };
}

/** Seçilen kaza tarihindeki net asgari ücreti (TL/ay) döndürür. */
export function asgariNetAylik(tarih: string, liste = ASGARI_UCRET_TARIHCE): number | null {
  const d = donemAsgariUcretBul(tarih, liste);
  if (!d) return null;
  if (d.bas >= ISTISNA_BASLANGICI) {
    return yuvarla(d.brut * (NET_ORANI_VERGILI + VERGI_ISTISNASI_ORANI));
  }
  const yil = d.bas.slice(0, 4);
  const yilBasi = liste.find(x => x.bas.slice(0, 4) === yil) || d;
  return yuvarla(d.brut * NET_ORANI_VERGILI + yilBasi.brut * AGI_BEKAR * 0.15);
}

export interface IsKazasiGirdi {
  dogumTarihi: string;
  kazaTarihi: string;
  cinsiyet: 'erkek' | 'kadin';
  calisirTarihi?: string;
  maluliyetOrani: number;
  kusurOrani: number;
  ucretTuru: 'asgari' | 'net' | 'brut' | 'kat';
  ucret?: number;
  ucretKati?: number;
  geciciOdenek?: number;
  pesinSermayeDegeri?: number;
  bilinenSon?: string;
  asgariUcretler?: readonly AsgariUcretDonemi[];
  agiOrani?: number;
}

export interface IsKazasiSatir {
  bas: string;
  bit: string;
  gun: number;
  gunluk: number;
  gelir: number;
  bilinen: boolean;
  artis?: number;
  iskonto?: number;
}

export interface IsKazasiBolum {
  satirlar: IsKazasiSatir[];
  gun: number;
  toplam: number;
}

export interface IsKazasiSonuc {
  uyarilar: string[];
  yas: number;
  bakiyeOmur: number;
  omurSonu: string;
  aktifSon: string;
  calisirTarihi: string;
  bilinenSon: string;
  ucretKati: number;
  asgariyeCekildi: boolean;
  kusurOrani: number;
  maluliyetOrani: number;
  bolumler: {
    gecici: IsKazasiBolum;
    islemis: IsKazasiBolum;
    aktif: IsKazasiBolum;
    pasif: IsKazasiBolum;
  };
  gecici: { gelir: number; kusurSonrasi: number; odenek: number; tenzil: number; net: number };
  surekli: { gelir: number; kusurSonrasi: number; maluliyetSonrasi: number; psd: number; tenzil: number; net: number };
  pasifIstisna: { gunluk: number; istisnasizGunluk: number; tazminatFarki: number } | null;
  toplam: number;
}

function tamYas(dogum: string, kaza: string) {
  const d = parcala(dogum)!;
  const k = parcala(kaza)!;
  let yas = k.y - d.y;
  if (k.a < d.a || (k.a === d.a && k.g < d.g)) yas -= 1;
  return yas;
}

/**
 * İş kazası / meslek hastalığı nedeniyle geçici ve sürekli iş göremezlik
 * maddi tazminatını TRH-2010 yaşam tablosu ve progresif rant yöntemiyle hesaplar.
 */
export function isKazasiTazminatHesapla(g: IsKazasiGirdi): IsKazasiSonuc {
  const liste = g.asgariUcretler || ASGARI_UCRET_TARIHCE;
  const agi = g.agiOrani ?? AGI_BEKAR;
  const ilkTarih = liste[0].bas;
  const sonBilinen = g.bilinenSon || `${parcala(liste[liste.length - 1].bas)!.y}-12-31`;

  if (!parcala(g.dogumTarihi)) throw new Error('Doğum tarihini girin.');
  if (!parcala(g.kazaTarihi)) throw new Error('Kaza tarihini girin.');
  if (g.kazaTarihi <= g.dogumTarihi) throw new Error('Kaza tarihi doğum tarihinden sonra olmalıdır.');
  if (g.kazaTarihi < ilkTarih) throw new Error(`Bu araç ${ilkTarih.split('-').reverse().join('.')} ve sonrasındaki kazalar için hesap yapar.`);
  if (g.kazaTarihi > sonBilinen) throw new Error('Kaza tarihi ileri bir tarih olamaz.');
  if (g.cinsiyet !== 'erkek' && g.cinsiyet !== 'kadin') throw new Error('Cinsiyeti seçin.');

  const maluliyetOrani = Number(g.maluliyetOrani);
  const kusurOrani = Number(g.kusurOrani);
  if (!Number.isFinite(maluliyetOrani) || maluliyetOrani < 0 || maluliyetOrani > 100) {
    throw new Error('Maluliyet oranı 0 ile 100 arasında olmalıdır.');
  }
  if (!Number.isFinite(kusurOrani) || kusurOrani <= 0 || kusurOrani > 100) {
    throw new Error('İşverenin kusur oranı 0 ile 100 arasında olmalıdır.');
  }

  const calisirTarihi = g.calisirTarihi || g.kazaTarihi;
  if (!parcala(calisirTarihi)) throw new Error('Çalışır tarihini kontrol edin.');
  if (calisirTarihi < g.kazaTarihi) throw new Error('Çalışır tarihi kaza tarihinden önce olamaz.');
  if (maluliyetOrani === 0 && calisirTarihi === g.kazaTarihi) {
    throw new Error('Maluliyet oranı %0 ise yalnızca geçici iş göremezlik dönemi hesaplanır; bunun için çalışır tarihini girin.');
  }
  if ((g.ucretTuru === 'net' || g.ucretTuru === 'brut') && !(Number(g.ucret) > 0)) {
    throw new Error('Kaza tarihindeki ücreti girin.');
  }
  if (g.ucretTuru === 'kat' && !(Number(g.ucretKati) > 0)) {
    throw new Error('Ücret katını girin.');
  }
  if (!['asgari', 'net', 'brut', 'kat'].includes(g.ucretTuru)) {
    throw new Error('Ücret bilgisini seçin.');
  }

  const yas = tamYas(g.dogumTarihi, g.kazaTarihi);
  if (yas < 14) throw new Error('Kaza tarihinde işçinin yaşı 14’ten küçük olamaz.');
  if (yas > 99) throw new Error('Yaşam tablosu 99 yaşa kadar değer içerir.');

  const uyarilar: string[] = [];
  const bakiyeOmur = TRH_2010[g.cinsiyet][yas];
  const tamYil = Math.floor(bakiyeOmur);
  const artikGun = Math.round((bakiyeOmur - tamYil) * 365);
  const omurSonu = gunEkle(yilEkle(g.kazaTarihi, tamYil), artikGun);
  const aktifSon = yilEkle(g.dogumTarihi, 60);

  if (calisirTarihi > omurSonu) {
    throw new Error('Çalışır tarihi, hesaplanan bakiye ömrün sonundan sonra olamaz.');
  }

  let ucretKati = 1;
  let asgariyeCekildi = false;
  if (g.ucretTuru === 'kat') {
    ucretKati = Number(g.ucretKati);
  } else if (g.ucretTuru === 'brut' || g.ucretTuru === 'net') {
    const donem = donemAsgariUcretBul(g.kazaTarihi, liste)!;
    const hamKat =
      g.ucretTuru === 'brut'
        ? Number(g.ucret) / donem.brut
        : (() => {
            const b = yuvarliGunlukBilesenler(donem, liste, agi);
            return (Number(g.ucret) - 30 * b.ek) / (30 * b.haric);
          })();
    if (hamKat < 1) {
      ucretKati = 1;
      asgariyeCekildi = true;
      uyarilar.push('Girdiğiniz ücret kaza tarihindeki asgari ücretin altında kaldığı için hesap asgari ücret üzerinden yapıldı.');
    } else {
      ucretKati = hamKat;
    }
  }

  if (yas >= 60) {
    uyarilar.push('İşçi kaza tarihinde 60 yaşını doldurmuş olduğundan tüm dönem pasif dönem sayıldı ve asgari ücret üzerinden hesaplandı.');
  }

  const basGun = gunSayisi(g.kazaTarihi);
  const bitGun = gunSayisi(omurSonu);
  const kesimler = new Set<number>([basGun, bitGun + 1]);
  const ekleKesim = (iso: string) => {
    const t = gunSayisi(iso);
    if (t > basGun && t <= bitGun) kesimler.add(t);
  };
  for (const d of liste) ekleKesim(d.bas);
  const sonYil = parcala(omurSonu)!.y;
  for (let y = parcala(sonBilinen)!.y + 1; y <= sonYil; y++) ekleKesim(`${y}-01-01`);
  ekleKesim(gunEkle(sonBilinen, 1));
  ekleKesim(calisirTarihi);
  ekleKesim(gunEkle(aktifSon, 1));

  const sirali = [...kesimler].sort((a, b) => a - b);
  const bolumler: IsKazasiSonuc['bolumler'] = {
    gecici: { satirlar: [], gun: 0, toplam: 0 },
    islemis: { satirlar: [], gun: 0, toplam: 0 },
    aktif: { satirlar: [], gun: 0, toplam: 0 },
    pasif: { satirlar: [], gun: 0, toplam: 0 },
  };
  const bilinenYil = parcala(sonBilinen)!.y;
  const sonDonem = donemAsgariUcretBul(sonBilinen, liste)!;
  const pasifIzleme = { gun: 0, gunluk: 0, istisnasizGunluk: 0, toplam: 0, istisnasizToplam: 0 };

  for (let i = 0; i < sirali.length - 1; i++) {
    const bas = gunIso(sirali[i]);
    const bit = gunIso(sirali[i + 1] - 1);
    const gunAdet = sirali[i + 1] - sirali[i];
    const bilinen = bas <= sonBilinen;
    const aktif = bas <= aktifSon;
    const geciciMi = bas < calisirTarihi;
    const donem = bilinen ? donemAsgariUcretBul(bas, liste)! : sonDonem;
    const bilesen = gunlukBilesenler(donem, liste, agi);

    let gunluk: number;
    if (aktif) {
      if (ucretKati === 1) {
        gunluk = yuvarla(bilesen.haric + bilesen.ek);
      } else {
        const yuv = yuvarliGunlukBilesenler(donem, liste, agi);
        gunluk = yuv.haric * ucretKati + yuv.ek;
      }
    } else {
      gunluk = yuvarla(bilesen.haric + bilesen.pasifEk);
    }

    const gelir = yuvarla(gunAdet * gunluk);
    if (!aktif && bilesen.ekTuru === 'istisna') {
      pasifIzleme.gun += gunAdet;
      pasifIzleme.gunluk = gunluk;
      pasifIzleme.istisnasizGunluk = yuvarla(bilesen.haric);
      pasifIzleme.istisnasizToplam = yuvarla(pasifIzleme.istisnasizToplam + gunAdet * yuvarla(bilesen.haric));
      pasifIzleme.toplam = yuvarla(pasifIzleme.toplam + gelir);
    }

    const bolumAdi: keyof typeof bolumler = geciciMi ? 'gecici' : aktif ? (bilinen ? 'islemis' : 'aktif') : 'pasif';
    const satir: IsKazasiSatir = { bas, bit, gun: gunAdet, gunluk: yuvarla(gunluk), gelir, bilinen };
    if (!bilinen) {
      const yilFark = parcala(bas)!.y - bilinenYil;
      const carpan = 1.05 ** yilFark;
      satir.artis = carpan;
      satir.iskonto = 1 / carpan;
    }
    bolumler[bolumAdi].satirlar.push(satir);
    bolumler[bolumAdi].gun += gunAdet;
    bolumler[bolumAdi].toplam = yuvarla(bolumler[bolumAdi].toplam + gelir);
  }

  const k = kusurOrani / 100;
  const m = maluliyetOrani / 100;
  const odenek = Number(g.geciciOdenek) > 0 ? Number(g.geciciOdenek) : 0;
  const psd = maluliyetOrani >= 10 && Number(g.pesinSermayeDegeri) > 0 ? Number(g.pesinSermayeDegeri) : 0;

  const geciciGelir = bolumler.gecici.toplam;
  const geciciKusurSonrasi = yuvarla(geciciGelir * k);
  const geciciTenzil = yuvarla(odenek * k);
  const geciciNet = Math.max(0, yuvarla(geciciKusurSonrasi - geciciTenzil));

  const surekliGelir = yuvarla(bolumler.islemis.toplam + bolumler.aktif.toplam + bolumler.pasif.toplam);
  const surekliKusurSonrasi = yuvarla(surekliGelir * k);
  const maluliyetSonrasi = yuvarla(surekliKusurSonrasi * m);
  const surekliTenzil = yuvarla(psd * k);
  const surekliNet = Math.max(0, yuvarla(maluliyetSonrasi - surekliTenzil));

  if (geciciKusurSonrasi - geciciTenzil < 0) {
    uyarilar.push('SGK’nın ödediği geçici iş göremezlik ödeneği bu dönemin zararını karşıladığı için geçici dönemden alacak çıkmadı.');
  }
  if (maluliyetSonrasi - surekliTenzil < 0) {
    uyarilar.push('SGK’nın bağladığı gelirin peşin sermaye değeri hesaplanan zararı karşıladığı için sürekli iş göremezlik tazminatı çıkmadı.');
  }

  const pasifIstisna =
    pasifIzleme.gun > 0
      ? {
          gunluk: pasifIzleme.gunluk,
          istisnasizGunluk: pasifIzleme.istisnasizGunluk,
          tazminatFarki: yuvarla((pasifIzleme.toplam - pasifIzleme.istisnasizToplam) * k * m),
        }
      : null;

  return {
    uyarilar,
    yas,
    bakiyeOmur,
    omurSonu,
    aktifSon,
    calisirTarihi,
    bilinenSon: sonBilinen,
    ucretKati,
    asgariyeCekildi,
    kusurOrani,
    maluliyetOrani,
    bolumler,
    gecici: { gelir: geciciGelir, kusurSonrasi: geciciKusurSonrasi, odenek, tenzil: geciciTenzil, net: geciciNet },
    surekli: { gelir: surekliGelir, kusurSonrasi: surekliKusurSonrasi, maluliyetSonrasi, psd, tenzil: surekliTenzil, net: surekliNet },
    pasifIstisna,
    toplam: yuvarla(geciciNet + surekliNet),
  };
}
