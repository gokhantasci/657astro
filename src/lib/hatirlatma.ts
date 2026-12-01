import { normalize } from './normalize';

export type HatirlatmaKaynak = 'kesinlesme' | 'elle';
export type HatirlatmaSureTuru = 'gun' | 'hafta' | 'ay';

export interface HatirlatmaHesapBilgisi {
  teblig: string;
  sure: number;
  tur: HatirlatmaSureTuru;
}

export interface Hatirlatma {
  id: string;
  dosyaNo: string;
  sebep: string;
  tarih: string;
  saat?: string;
  not: string;
  tamamlandi: boolean;
  tamamlanmaTarihi?: string;
  olusturmaTarihi: string;
  olusturmaGunu: string;
  guncellemeTarihi: string;
  gunOnerisi?: number;
  kaynak: HatirlatmaKaynak;
  hesapBilgisi?: HatirlatmaHesapBilgisi;
}

export interface DosyaNotu {
  id: string;
  metin: string;
  tarih: string;
}

export interface DosyaKaydi {
  dosyaNo: string;
  genelNot: string;
  notlar: DosyaNotu[];
  guncellemeTarihi: string;
}

export interface SebepIstatistigi {
  sebep: string;
  kullanimSayisi: number;
  sonGunOnerisi?: number;
  sonKullanim: string;
}

export interface HatirlatmaDepo {
  surum: 1;
  hatirlatmalar: Hatirlatma[];
  dosyalar: Record<string, DosyaKaydi>;
  sebepler: Record<string, SebepIstatistigi>;
}

export interface SebepOneri {
  sebep: string;
  kullanimSayisi: number;
  sonGunOnerisi?: number;
  kullaniciKaydi: boolean;
}

export interface DosyaSafahatOzeti {
  anahtar: string;
  dosyaNo: string;
  bekleyen: number;
  gecikmis: number;
  tamamlanan: number;
  notSayisi: number;
  genelNot: string;
  notlar: DosyaNotu[];
  hatirlatmalar: Hatirlatma[];
  sonIslem: string;
}

export interface BugunBekleyenOzeti {
  toplamAcil: number;
  bugunSayisi: number;
  gecikmisSayisi: number;
  ogeler: Hatirlatma[];
}

export interface HatirlatmaGirdisi {
  dosyaNo: string;
  sebep: string;
  tarih: string;
  saat?: string;
  not?: string;
  gunOnerisi?: number;
  kaynak?: HatirlatmaKaynak;
  hesapBilgisi?: HatirlatmaHesapBilgisi;
}

export const HATIRLATMA_DEPO_ANAHTARI = '657:hatirlatmalar:v1';
export const HATIRLATMA_BILDIRIM_ANAHTARI = '657:hatirlatma-bildirimler:v1';

export const VARSAYILAN_SEBEPLER: readonly string[] = [
  'Kesinleşme kontrol et',
  'İnfaza ver',
  'İstinaf süresi kontrol',
  'Tebligat akıbeti sor',
  'Gerekçeli karar kontrol',
  'Harç tahsil müzekkeresi',
];

const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const ISO_DESENI = /^(\d{4})-(\d{2})-(\d{2})$/;
const SAAT_DESENI = /^([01]\d|2[0-3]):([0-5]\d)$/;

interface TemporalPlainDateBenzeri {
  year: number;
  month: number;
  day: number;
  dayOfWeek: number;
  toString(): string;
  add(sure: { days: number }): TemporalPlainDateBenzeri;
  until(diger: TemporalPlainDateBenzeri, secenek: { largestUnit: 'days' }): { days: number };
}

interface TemporalApiBenzeri {
  Now?: { plainDateISO(): TemporalPlainDateBenzeri };
  PlainDate?: { from(deger: string): TemporalPlainDateBenzeri };
}

const temporalApi = (): TemporalApiBenzeri | null => {
  const aday = (globalThis as Record<string, unknown>).Temporal;
  if (!aday || typeof aday !== 'object') return null;
  return aday as TemporalApiBenzeri;
};

const iki = (n: number) => String(n).padStart(2, '0');

export function tarihGecerliMi(iso: string): boolean {
  const m = ISO_DESENI.exec(iso);
  if (!m) return false;
  const y = Number(m[1]);
  const a = Number(m[2]);
  const g = Number(m[3]);
  const t = temporalApi()?.PlainDate;
  if (t) {
    try {
      const p = t.from(iso);
      return p.year === y && p.month === a && p.day === g;
    } catch {
      return false;
    }
  }
  const d = new Date(Date.UTC(y, a - 1, g));
  return d.getUTCFullYear() === y && d.getUTCMonth() === a - 1 && d.getUTCDate() === g;
}

export function bugunIso(): string {
  const simdi = temporalApi()?.Now;
  if (simdi) {
    try {
      return simdi.plainDateISO().toString();
    } catch {
      // Yerel takvim yedeğine düşer.
    }
  }
  const d = new Date();
  return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
}

export function simdiSaatStr(): string {
  const d = new Date();
  return `${iki(d.getHours())}:${iki(d.getMinutes())}`;
}

const isoUtcMs = (iso: string): number => {
  const m = ISO_DESENI.exec(iso);
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
};

export function tarihGunEkle(iso: string, gun: number): string {
  const tamGun = Math.trunc(gun);
  if (!tarihGecerliMi(iso)) return iso;
  const t = temporalApi()?.PlainDate;
  if (t) {
    try {
      return t.from(iso).add({ days: tamGun }).toString();
    } catch {
      // UTC takvim yedeğine düşer.
    }
  }
  const d = new Date(isoUtcMs(iso) + tamGun * 86400000);
  return `${d.getUTCFullYear()}-${iki(d.getUTCMonth() + 1)}-${iki(d.getUTCDate())}`;
}

export function tarihGunFarki(hedefIso: string, bazIso: string = bugunIso()): number {
  if (!tarihGecerliMi(hedefIso) || !tarihGecerliMi(bazIso)) return 0;
  const t = temporalApi()?.PlainDate;
  if (t) {
    try {
      return t.from(bazIso).until(t.from(hedefIso), { largestUnit: 'days' }).days;
    } catch {
      // UTC takvim yedeğine düşer.
    }
  }
  return Math.round((isoUtcMs(hedefIso) - isoUtcMs(bazIso)) / 86400000);
}

export function tarihNoktali(iso: string): string {
  if (!tarihGecerliMi(iso)) return iso;
  const [y, a, g] = iso.split('-');
  return `${g}.${a}.${y}`;
}

export function tarihGunAdi(iso: string): string {
  if (!tarihGecerliMi(iso)) return '';
  const t = temporalApi()?.PlainDate;
  if (t) {
    try {
      const dow = t.from(iso).dayOfWeek; // 1=Pazartesi .. 7=Pazar
      return GUNLER[dow % 7] ?? '';
    } catch {
      // UTC takvim yedeğine düşer.
    }
  }
  return GUNLER[new Date(isoUtcMs(iso)).getUTCDay()] ?? '';
}

export const dosyaAnahtari = (dosyaNo: string): string =>
  normalize(dosyaNo).replace(/\s+/g, ' ').trim();

export const sebepAnahtari = (sebep: string): string =>
  normalize(sebep).replace(/\s+/g, ' ').trim();

const temizMetin = (s: string | undefined): string =>
  (s ?? '').replace(/\s+/g, ' ').trim();

const yeniKimlik = (onEk: string): string => {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return `${onEk}-${c.randomUUID().slice(0, 8)}`;
  return `${onEk}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
};

export function bosDepo(): HatirlatmaDepo {
  return { surum: 1, hatirlatmalar: [], dosyalar: {}, sebepler: {} };
}

function klonla(depo: HatirlatmaDepo): HatirlatmaDepo {
  return {
    surum: 1,
    hatirlatmalar: depo.hatirlatmalar.map(h => ({
      ...h,
      hesapBilgisi: h.hesapBilgisi ? { ...h.hesapBilgisi } : undefined,
    })),
    dosyalar: Object.fromEntries(
      Object.entries(depo.dosyalar).map(([k, v]) => [
        k,
        {
          ...v,
          notlar: v.notlar.map(n => ({ ...n })),
        },
      ]),
    ),
    sebepler: Object.fromEntries(
      Object.entries(depo.sebepler).map(([k, v]) => [k, { ...v }]),
    ),
  };
}

export function depoTemizle(ham: unknown): HatirlatmaDepo {
  const temiz = bosDepo();
  if (!ham || typeof ham !== 'object') return temiz;
  const veri = ham as Record<string, unknown>;

  if (Array.isArray(veri.hatirlatmalar)) {
    for (const oge of veri.hatirlatmalar) {
      if (!oge || typeof oge !== 'object') continue;
      const r = oge as Record<string, unknown>;
      const id = typeof r.id === 'string' && r.id ? r.id : '';
      const dosyaNo = typeof r.dosyaNo === 'string' ? temizMetin(r.dosyaNo) : '';
      const sebep = typeof r.sebep === 'string' ? temizMetin(r.sebep) : '';
      const tarih = typeof r.tarih === 'string' ? r.tarih : '';
      if (!id || !dosyaNo || !sebep || !tarihGecerliMi(tarih)) continue;
      const saat = typeof r.saat === 'string' && SAAT_DESENI.test(r.saat) ? r.saat : undefined;
      const olusturmaTarihi = typeof r.olusturmaTarihi === 'string' && r.olusturmaTarihi ? r.olusturmaTarihi : new Date().toISOString();
      const olusturmaGunu = typeof r.olusturmaGunu === 'string' && tarihGecerliMi(r.olusturmaGunu)
        ? r.olusturmaGunu
        : olusturmaTarihi.slice(0, 10);
      const guncellemeTarihi = typeof r.guncellemeTarihi === 'string' && r.guncellemeTarihi ? r.guncellemeTarihi : olusturmaTarihi;
      const gunOnerisi = typeof r.gunOnerisi === 'number' && Number.isFinite(r.gunOnerisi) && r.gunOnerisi > 0
        ? Math.round(r.gunOnerisi)
        : undefined;
      let hesapBilgisi: HatirlatmaHesapBilgisi | undefined;
      if (r.hesapBilgisi && typeof r.hesapBilgisi === 'object') {
        const hb = r.hesapBilgisi as Record<string, unknown>;
        if (
          typeof hb.teblig === 'string' &&
          tarihGecerliMi(hb.teblig) &&
          typeof hb.sure === 'number' &&
          Number.isFinite(hb.sure) &&
          (hb.tur === 'gun' || hb.tur === 'hafta' || hb.tur === 'ay')
        ) {
          hesapBilgisi = { teblig: hb.teblig, sure: Math.round(hb.sure), tur: hb.tur };
        }
      }
      temiz.hatirlatmalar.push({
        id,
        dosyaNo,
        sebep,
        tarih,
        saat,
        not: typeof r.not === 'string' ? r.not.trim() : '',
        tamamlandi: Boolean(r.tamamlandi),
        tamamlanmaTarihi: typeof r.tamamlanmaTarihi === 'string' ? r.tamamlanmaTarihi : undefined,
        olusturmaTarihi,
        olusturmaGunu,
        guncellemeTarihi,
        gunOnerisi,
        kaynak: r.kaynak === 'kesinlesme' ? 'kesinlesme' : 'elle',
        hesapBilgisi,
      });
    }
  }

  if (veri.dosyalar && typeof veri.dosyalar === 'object') {
    for (const [k, v] of Object.entries(veri.dosyalar as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const d = v as Record<string, unknown>;
      const dosyaNo = typeof d.dosyaNo === 'string' ? temizMetin(d.dosyaNo) : '';
      if (!dosyaNo) continue;
      const anahtar = dosyaAnahtari(dosyaNo) || k;
      const notlar: DosyaNotu[] = Array.isArray(d.notlar)
        ? d.notlar
            .filter((n): n is Record<string, unknown> => Boolean(n) && typeof n === 'object')
            .map(n => ({
              id: typeof n.id === 'string' && n.id ? n.id : yeniKimlik('not'),
              metin: typeof n.metin === 'string' ? n.metin.trim() : '',
              tarih: typeof n.tarih === 'string' && n.tarih ? n.tarih : new Date().toISOString(),
            }))
            .filter(n => n.metin.length > 0)
        : [];
      temiz.dosyalar[anahtar] = {
        dosyaNo,
        genelNot: typeof d.genelNot === 'string' ? d.genelNot.trim() : '',
        notlar,
        guncellemeTarihi: typeof d.guncellemeTarihi === 'string' && d.guncellemeTarihi ? d.guncellemeTarihi : new Date().toISOString(),
      };
    }
  }

  if (veri.sebepler && typeof veri.sebepler === 'object') {
    for (const [k, v] of Object.entries(veri.sebepler as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const s = v as Record<string, unknown>;
      const sebep = typeof s.sebep === 'string' ? temizMetin(s.sebep) : '';
      if (!sebep) continue;
      const anahtar = sebepAnahtari(sebep) || k;
      const kullanimSayisi = typeof s.kullanimSayisi === 'number' && s.kullanimSayisi > 0 ? Math.round(s.kullanimSayisi) : 1;
      const sonGunOnerisi = typeof s.sonGunOnerisi === 'number' && Number.isFinite(s.sonGunOnerisi) && s.sonGunOnerisi > 0
        ? Math.round(s.sonGunOnerisi)
        : undefined;
      temiz.sebepler[anahtar] = {
        sebep,
        kullanimSayisi,
        sonGunOnerisi,
        sonKullanim: typeof s.sonKullanim === 'string' && s.sonKullanim ? s.sonKullanim : new Date().toISOString(),
      };
    }
  }

  return temiz;
}

export function depoOku(): HatirlatmaDepo {
  try {
    const ham = localStorage.getItem(HATIRLATMA_DEPO_ANAHTARI);
    if (!ham) return bosDepo();
    return depoTemizle(JSON.parse(ham));
  } catch {
    return bosDepo();
  }
}

export function depoYaz(depo: HatirlatmaDepo): void {
  try {
    localStorage.setItem(HATIRLATMA_DEPO_ANAHTARI, JSON.stringify(depo));
  } catch {
    // Depolama erişimi kısıtlıysa yalnızca bellek içi çalışmaya devam edilir.
  }
}

export function bildirimKayitlariOku(): Record<string, string> {
  try {
    const ham = localStorage.getItem(HATIRLATMA_BILDIRIM_ANAHTARI);
    if (!ham) return {};
    const parsed = JSON.parse(ham);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const sonuc: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string' && tarihGecerliMi(v)) sonuc[k] = v;
    }
    return sonuc;
  } catch {
    return {};
  }
}

export function bildirimKayitlariYaz(kayitlar: Record<string, string>): void {
  try {
    localStorage.setItem(HATIRLATMA_BILDIRIM_ANAHTARI, JSON.stringify(kayitlar));
  } catch {
    // Sessiz geçilir.
  }
}

function dosyaKaydiSagla(depo: HatirlatmaDepo, dosyaNo: string, simdiIso: string): string {
  const temiz = temizMetin(dosyaNo);
  const anahtar = dosyaAnahtari(temiz);
  if (!depo.dosyalar[anahtar]) {
    depo.dosyalar[anahtar] = {
      dosyaNo: temiz,
      genelNot: '',
      notlar: [],
      guncellemeTarihi: simdiIso,
    };
  } else {
    depo.dosyalar[anahtar].dosyaNo = temiz;
    depo.dosyalar[anahtar].guncellemeTarihi = simdiIso;
  }
  return anahtar;
}

function sebepKaydiGuncelle(
  depo: HatirlatmaDepo,
  sebep: string,
  gunOnerisi: number | undefined,
  simdiIso: string,
  artir: boolean,
): void {
  const temiz = temizMetin(sebep);
  if (!temiz) return;
  const anahtar = sebepAnahtari(temiz);
  const mevcut = depo.sebepler[anahtar];
  if (mevcut) {
    mevcut.sebep = temiz;
    if (artir) mevcut.kullanimSayisi += 1;
    if (gunOnerisi && gunOnerisi > 0) mevcut.sonGunOnerisi = gunOnerisi;
    mevcut.sonKullanim = simdiIso;
  } else {
    depo.sebepler[anahtar] = {
      sebep: temiz,
      kullanimSayisi: 1,
      sonGunOnerisi: gunOnerisi && gunOnerisi > 0 ? gunOnerisi : undefined,
      sonKullanim: simdiIso,
    };
  }
}

export function hatirlatmaEkle(
  depo: HatirlatmaDepo,
  girdi: HatirlatmaGirdisi,
  bazBugun: string = bugunIso(),
): { depo: HatirlatmaDepo; kayit: Hatirlatma } {
  const dosyaNo = temizMetin(girdi.dosyaNo);
  const sebep = temizMetin(girdi.sebep);
  if (!dosyaNo) throw new Error('Dosya numarası boş olamaz.');
  if (!sebep) throw new Error('Hatırlatma sebebi boş olamaz.');
  if (!tarihGecerliMi(girdi.tarih)) throw new Error('Geçerli bir tarih seçin.');

  const yeni = klonla(depo);
  const simdi = new Date().toISOString();
  const hesaplananFark = tarihGunFarki(girdi.tarih, bazBugun);
  const gunOnerisi = girdi.gunOnerisi && girdi.gunOnerisi > 0
    ? Math.round(girdi.gunOnerisi)
    : hesaplananFark > 0
      ? hesaplananFark
      : undefined;

  const kayit: Hatirlatma = {
    id: yeniKimlik('htr'),
    dosyaNo,
    sebep,
    tarih: girdi.tarih,
    saat: girdi.saat && SAAT_DESENI.test(girdi.saat) ? girdi.saat : undefined,
    not: (girdi.not ?? '').trim(),
    tamamlandi: false,
    olusturmaTarihi: simdi,
    olusturmaGunu: bazBugun,
    guncellemeTarihi: simdi,
    gunOnerisi,
    kaynak: girdi.kaynak ?? 'elle',
    hesapBilgisi: girdi.hesapBilgisi ? { ...girdi.hesapBilgisi } : undefined,
  };

  yeni.hatirlatmalar.unshift(kayit);
  dosyaKaydiSagla(yeni, dosyaNo, simdi);
  sebepKaydiGuncelle(yeni, sebep, gunOnerisi, simdi, true);
  return { depo: yeni, kayit };
}

export function hatirlatmaGuncelle(
  depo: HatirlatmaDepo,
  id: string,
  guncelleme: Partial<HatirlatmaGirdisi> & { tamamlandi?: boolean },
  bazBugun: string = bugunIso(),
): { depo: HatirlatmaDepo; kayit: Hatirlatma | null } {
  const yeni = klonla(depo);
  const indeks = yeni.hatirlatmalar.findIndex(h => h.id === id);
  if (indeks === -1) return { depo: yeni, kayit: null };

  const mevcut = yeni.hatirlatmalar[indeks];
  const simdi = new Date().toISOString();
  const yeniDosya = guncelleme.dosyaNo !== undefined ? temizMetin(guncelleme.dosyaNo) : mevcut.dosyaNo;
  const yeniSebep = guncelleme.sebep !== undefined ? temizMetin(guncelleme.sebep) : mevcut.sebep;
  const yeniTarih = guncelleme.tarih !== undefined ? guncelleme.tarih : mevcut.tarih;
  if (!yeniDosya) throw new Error('Dosya numarası boş olamaz.');
  if (!yeniSebep) throw new Error('Hatırlatma sebebi boş olamaz.');
  if (!tarihGecerliMi(yeniTarih)) throw new Error('Geçerli bir tarih seçin.');

  const yeniSaat = guncelleme.saat !== undefined
    ? (SAAT_DESENI.test(guncelleme.saat) ? guncelleme.saat : undefined)
    : mevcut.saat;
  const fark = tarihGunFarki(yeniTarih, bazBugun);
  const gunOnerisi = guncelleme.gunOnerisi !== undefined
    ? (guncelleme.gunOnerisi > 0 ? Math.round(guncelleme.gunOnerisi) : undefined)
    : guncelleme.tarih !== undefined && guncelleme.tarih !== mevcut.tarih
      ? (fark > 0 ? fark : undefined)
      : mevcut.gunOnerisi;

  const sebepDegisti = sebepAnahtari(yeniSebep) !== sebepAnahtari(mevcut.sebep);
  const tamamlandi = guncelleme.tamamlandi ?? mevcut.tamamlandi;

  const guncel: Hatirlatma = {
    ...mevcut,
    dosyaNo: yeniDosya,
    sebep: yeniSebep,
    tarih: yeniTarih,
    saat: yeniSaat,
    not: guncelleme.not !== undefined ? guncelleme.not.trim() : mevcut.not,
    tamamlandi,
    tamamlanmaTarihi: tamamlandi ? (mevcut.tamamlanmaTarihi ?? simdi) : undefined,
    guncellemeTarihi: simdi,
    gunOnerisi,
  };

  yeni.hatirlatmalar[indeks] = guncel;
  dosyaKaydiSagla(yeni, yeniDosya, simdi);
  if (sebepDegisti || (gunOnerisi && gunOnerisi !== mevcut.gunOnerisi)) {
    sebepKaydiGuncelle(yeni, yeniSebep, gunOnerisi, simdi, sebepDegisti);
  }
  return { depo: yeni, kayit: guncel };
}

export function hatirlatmaTamamla(
  depo: HatirlatmaDepo,
  id: string,
  tamamlandi: boolean,
): HatirlatmaDepo {
  const yeni = klonla(depo);
  const hedef = yeni.hatirlatmalar.find(h => h.id === id);
  if (!hedef) return yeni;
  const simdi = new Date().toISOString();
  hedef.tamamlandi = tamamlandi;
  hedef.tamamlanmaTarihi = tamamlandi ? simdi : undefined;
  hedef.guncellemeTarihi = simdi;
  return yeni;
}

export function hatirlatmaSil(depo: HatirlatmaDepo, id: string): HatirlatmaDepo {
  const yeni = klonla(depo);
  yeni.hatirlatmalar = yeni.hatirlatmalar.filter(h => h.id !== id);
  return yeni;
}

export function dosyaGenelNotKaydet(depo: HatirlatmaDepo, dosyaNo: string, metin: string): HatirlatmaDepo {
  const temizNo = temizMetin(dosyaNo);
  if (!temizNo) return depo;
  const yeni = klonla(depo);
  const simdi = new Date().toISOString();
  const anahtar = dosyaKaydiSagla(yeni, temizNo, simdi);
  yeni.dosyalar[anahtar].genelNot = metin.trim();
  return yeni;
}

export function dosyaNotEkle(depo: HatirlatmaDepo, dosyaNo: string, metin: string): HatirlatmaDepo {
  const temizNo = temizMetin(dosyaNo);
  const temizMetinNot = metin.trim();
  if (!temizNo || !temizMetinNot) return depo;
  const yeni = klonla(depo);
  const simdi = new Date().toISOString();
  const anahtar = dosyaKaydiSagla(yeni, temizNo, simdi);
  yeni.dosyalar[anahtar].notlar.unshift({
    id: yeniKimlik('not'),
    metin: temizMetinNot,
    tarih: simdi,
  });
  return yeni;
}

export function dosyaNotGuncelle(
  depo: HatirlatmaDepo,
  dosyaNo: string,
  notId: string,
  metin: string,
): HatirlatmaDepo {
  const temizMetinNot = metin.trim();
  if (!temizMetinNot) return depo;
  const yeni = klonla(depo);
  const anahtar = dosyaAnahtari(dosyaNo);
  const kayit = yeni.dosyalar[anahtar];
  if (!kayit) return yeni;
  const hedef = kayit.notlar.find(n => n.id === notId);
  if (!hedef) return yeni;
  hedef.metin = temizMetinNot;
  kayit.guncellemeTarihi = new Date().toISOString();
  return yeni;
}

export function dosyaNotSil(depo: HatirlatmaDepo, dosyaNo: string, notId: string): HatirlatmaDepo {
  const yeni = klonla(depo);
  const anahtar = dosyaAnahtari(dosyaNo);
  const kayit = yeni.dosyalar[anahtar];
  if (!kayit) return yeni;
  kayit.notlar = kayit.notlar.filter(n => n.id !== notId);
  kayit.guncellemeTarihi = new Date().toISOString();
  return yeni;
}

export function sikSebepler(depo: HatirlatmaDepo, limit: number = 10): SebepOneri[] {
  const kullanici = Object.values(depo.sebepler)
    .sort((a, b) => {
      if (b.kullanimSayisi !== a.kullanimSayisi) return b.kullanimSayisi - a.kullanimSayisi;
      return b.sonKullanim.localeCompare(a.sonKullanim);
    })
    .map<SebepOneri>(s => ({
      sebep: s.sebep,
      kullanimSayisi: s.kullanimSayisi,
      sonGunOnerisi: s.sonGunOnerisi,
      kullaniciKaydi: true,
    }));

  const gorulen = new Set(kullanici.map(s => sebepAnahtari(s.sebep)));
  const birlesik = [...kullanici];
  for (const varsayilan of VARSAYILAN_SEBEPLER) {
    if (birlesik.length >= limit) break;
    const anahtar = sebepAnahtari(varsayilan);
    if (gorulen.has(anahtar)) continue;
    gorulen.add(anahtar);
    birlesik.push({
      sebep: varsayilan,
      kullanimSayisi: 0,
      sonGunOnerisi: undefined,
      kullaniciKaydi: false,
    });
  }
  return birlesik.slice(0, limit);
}

export function sebepFiltrele(
  depo: HatirlatmaDepo,
  sorgu: string,
  limit: number = 10,
): SebepOneri[] {
  const norm = sebepAnahtari(sorgu);
  const tumKullanici = Object.values(depo.sebepler).map<SebepOneri>(s => ({
    sebep: s.sebep,
    kullanimSayisi: s.kullanimSayisi,
    sonGunOnerisi: s.sonGunOnerisi,
    kullaniciKaydi: true,
  }));
  const gorulen = new Set(tumKullanici.map(s => sebepAnahtari(s.sebep)));
  const havuz: SebepOneri[] = [...tumKullanici];
  for (const varsayilan of VARSAYILAN_SEBEPLER) {
    const anahtar = sebepAnahtari(varsayilan);
    if (gorulen.has(anahtar)) continue;
    gorulen.add(anahtar);
    havuz.push({
      sebep: varsayilan,
      kullanimSayisi: 0,
      sonGunOnerisi: undefined,
      kullaniciKaydi: false,
    });
  }

  if (!norm) {
    return havuz
      .sort((a, b) => {
        if (a.kullaniciKaydi !== b.kullaniciKaydi) return a.kullaniciKaydi ? -1 : 1;
        return b.kullanimSayisi - a.kullanimSayisi;
      })
      .slice(0, limit);
  }

  const eslesenler = havuz
    .map(oge => {
      const n = sebepAnahtari(oge.sebep);
      const basinda = n.startsWith(norm);
      const icinde = !basinda && n.includes(norm);
      if (!basinda && !icinde) return null;
      return { oge, basinda };
    })
    .filter((x): x is { oge: SebepOneri; basinda: boolean } => x !== null);

  eslesenler.sort((a, b) => {
    if (a.oge.kullaniciKaydi !== b.oge.kullaniciKaydi) return a.oge.kullaniciKaydi ? -1 : 1;
    if (a.basinda !== b.basinda) return a.basinda ? -1 : 1;
    return b.oge.kullanimSayisi - a.oge.kullanimSayisi;
  });

  return eslesenler.slice(0, limit).map(x => x.oge);
}

export function dosyaSafahatiListesi(
  depo: HatirlatmaDepo,
  bazBugun: string = bugunIso(),
): DosyaSafahatOzeti[] {
  const gruplar = new Map<string, DosyaSafahatOzeti>();

  for (const [anahtar, d] of Object.entries(depo.dosyalar)) {
    gruplar.set(anahtar, {
      anahtar,
      dosyaNo: d.dosyaNo,
      bekleyen: 0,
      gecikmis: 0,
      tamamlanan: 0,
      notSayisi: d.notlar.length + (d.genelNot ? 1 : 0),
      genelNot: d.genelNot,
      notlar: [...d.notlar],
      hatirlatmalar: [],
      sonIslem: d.guncellemeTarihi,
    });
  }

  for (const h of depo.hatirlatmalar) {
    const anahtar = dosyaAnahtari(h.dosyaNo);
    let grup = gruplar.get(anahtar);
    if (!grup) {
      grup = {
        anahtar,
        dosyaNo: h.dosyaNo,
        bekleyen: 0,
        gecikmis: 0,
        tamamlanan: 0,
        notSayisi: 0,
        genelNot: '',
        notlar: [],
        hatirlatmalar: [],
        sonIslem: h.guncellemeTarihi,
      };
      gruplar.set(anahtar, grup);
    }
    grup.hatirlatmalar.push(h);
    if (h.tamamlandi) {
      grup.tamamlanan += 1;
    } else {
      grup.bekleyen += 1;
      if (h.tarih < bazBugun) grup.gecikmis += 1;
    }
    if (h.guncellemeTarihi > grup.sonIslem) {
      grup.sonIslem = h.guncellemeTarihi;
      grup.dosyaNo = h.dosyaNo;
    }
  }

  for (const grup of gruplar.values()) {
    grup.hatirlatmalar.sort((a, b) => {
      if (a.tarih !== b.tarih) return a.tarih.localeCompare(b.tarih);
      return a.olusturmaTarihi.localeCompare(b.olusturmaTarihi);
    });
  }

  return [...gruplar.values()].sort((a, b) => {
    if ((b.bekleyen > 0 ? 1 : 0) !== (a.bekleyen > 0 ? 1 : 0)) {
      return (b.bekleyen > 0 ? 1 : 0) - (a.bekleyen > 0 ? 1 : 0);
    }
    return b.sonIslem.localeCompare(a.sonIslem);
  });
}

export function bugunBekleyenOzeti(
  depo: HatirlatmaDepo,
  bazBugun: string = bugunIso(),
): BugunBekleyenOzeti {
  const ogeler = depo.hatirlatmalar
    .filter(h => !h.tamamlandi && h.tarih <= bazBugun)
    .sort((a, b) => a.tarih.localeCompare(b.tarih));

  let bugunSayisi = 0;
  let gecikmisSayisi = 0;
  for (const h of ogeler) {
    if (h.tarih === bazBugun) bugunSayisi += 1;
    else if (h.tarih < bazBugun) gecikmisSayisi += 1;
  }

  return {
    toplamAcil: ogeler.length,
    bugunSayisi,
    gecikmisSayisi,
    ogeler,
  };
}

export function bildirimGerekenler(
  depo: HatirlatmaDepo,
  gonderilen: Record<string, string>,
  bazBugun: string = bugunIso(),
  simdiSaat: string = simdiSaatStr(),
): Hatirlatma[] {
  return depo.hatirlatmalar
    .filter(h => {
      if (h.tamamlandi) return false;
      if (h.tarih > bazBugun) return false;
      if (gonderilen[h.id] === bazBugun) return false;
      if (h.tarih === bazBugun && h.saat && h.saat > simdiSaat) return false;
      return true;
    })
    .sort((a, b) => a.tarih.localeCompare(b.tarih));
}
