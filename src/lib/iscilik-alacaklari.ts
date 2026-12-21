// 4857 sayılı İş Kanunu ve 1475 sayılı Kanun m. 14 kapsamında kapsamlı işçilik alacakları
// (kıdem, ihbar, yıllık izin, fazla çalışma, UBGT, hafta tatili, hakkaniyet indirimi, netleştirme ve kalem bazlı faiz) motoru.
import vergi from '../data/vergi.json' with { type: 'json' };
import { ihbarHaftasi, sure, type Tavan } from './kidem-ihbar';
import { faizHesap, mevduatFaiziHesapla, type FaizVeri, type MevduatFaizVeri } from './mali-hesap';

export type FesihNedeniId =
  | 'isveren-haksiz'
  | 'isci-hakli'
  | 'emeklilik'
  | 'askerlik'
  | 'evlilik'
  | 'istifa'
  | 'isveren-hakli';

export interface FesihNedeniBilgi {
  id: FesihNedeniId;
  ad: string;
  kidem: boolean;
  ihbar: boolean;
}

export const FESIH_NEDENLERI: readonly FesihNedeniBilgi[] = [
  { id: 'isveren-haksiz', ad: 'İşveren tarafından haksız / geçersiz fesih', kidem: true, ihbar: true },
  { id: 'isci-hakli', ad: 'İşçi tarafından haklı nedenle fesih (4857 m. 24)', kidem: true, ihbar: false },
  { id: 'emeklilik', ad: 'Emeklilik / yaşlılık aylığı nedeniyle fesih', kidem: true, ihbar: false },
  { id: 'askerlik', ad: 'Muvazzaf askerlik hizmeti nedeniyle fesih', kidem: true, ihbar: false },
  { id: 'evlilik', ad: 'Kadın işçinin evlilik tarihinden itibaren 1 yıl içinde feshi', kidem: true, ihbar: false },
  { id: 'istifa', ad: 'İşçinin haklı neden olmaksızın istifası', kidem: false, ihbar: false },
  { id: 'isveren-hakli', ad: 'İşveren tarafından haklı nedenle derhal fesih (4857 m. 25/II)', kidem: false, ihbar: false },
];

export const SGK_ISCI_ORANI = 0.14;
export const ISSIZLIK_ISCI_ORANI = 0.01;
export const ILK_DILIM_GV_ORANI = vergi.dilimler[0].oran / 100;
export const DAMGA_ORANI = vergi.damgaOrani / 1000;

const para = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export interface IscilikGirdi {
  giris: string;
  cikis: string;
  fesihNedeni?: FesihNedeniId;
  ciplakBrut: number;
  yanHaklar?: number;
  normalSaat?: number;
  fiiliSaat?: number;
  hafta?: number;
  ubgtGun?: number;
  haftaTatilGun?: number;
  izinGun?: number;
  hakkaniyetIndirimOrani?: number;
  hakkaniyetUygula?: boolean;
  faizHesapla?: boolean;
  temerrutTarihi?: string;
  faizTarihi?: string;
  faizVade?: 'uzun' | 'kisa';
}

export interface KalemDeger {
  ad: string;
  brut: number;
  sgk: number;
  issizlik: number;
  gv: number;
  dv: number;
  kesintiToplam: number;
  net: number;
  hakkaniyetBrut?: number;
  hakkaniyetNet?: number;
  faiz?: number;
  faizTuru?: string;
}

export interface IscilikSonuc {
  sure: ReturnType<typeof sure>;
  fesih: FesihNedeniBilgi;
  giydirilmisBrut: number;
  tavan: number;
  tavanUygulandi: boolean;
  ihbarHafta: number;
  onerilenYillikIzin: number;
  kidem: KalemDeger & { hakKazandi: boolean; mesaj?: string };
  ihbar: KalemDeger & { hakKazandi: boolean; mesaj?: string };
  yillikIzin: KalemDeger;
  fazlaMesai: KalemDeger;
  ubgt: KalemDeger;
  haftaTatili: KalemDeger;
  ozet: {
    toplamBrut: number;
    toplamKesinti: number;
    toplamNet: number;
    hakkaniyetIndirimliBrut: number;
    hakkaniyetNet: number;
    toplamFaiz: number;
    genelToplamNetVeFaiz: number;
  };
  uyarilar: string[];
}

function ucretKesintisi(brut: number, { sgkVar = true, gvVar = true } = {}) {
  if (!(brut > 0)) return { sgk: 0, issizlik: 0, gv: 0, dv: 0, kesintiToplam: 0, net: 0 };
  const sgk = sgkVar ? para(brut * SGK_ISCI_ORANI) : 0;
  const issizlik = sgkVar ? para(brut * ISSIZLIK_ISCI_ORANI) : 0;
  const matrah = Math.max(0, brut - sgk - issizlik);
  const gv = gvVar ? para(matrah * ILK_DILIM_GV_ORANI) : 0;
  const dv = para(brut * DAMGA_ORANI);
  const kesintiToplam = para(sgk + issizlik + gv + dv);
  return { sgk, issizlik, gv, dv, kesintiToplam, net: para(brut - kesintiToplam) };
}

/** Tam yıl kıdeme göre 4857 m. 53 asgari yıllık ücretli izin gün sayısını döndürür. */
export function hakEdilenYillikIzinGunu(tamYil: number): number {
  let toplam = 0;
  for (let y = 1; y <= tamYil; y++) {
    toplam += y <= 5 ? 14 : y < 15 ? 20 : 26;
  }
  return toplam;
}

/** 4857 sayılı İş Kanunu ve 1475 m. 14 kapsamında tüm işçilik alacaklarını brüt/net ve isteğe bağlı faiziyle hesaplar. */
export function iscilikAlacaklariHesapla(
  g: IscilikGirdi,
  veri: { tavanlar: Tavan[]; faiz?: FaizVeri; mevduat?: MevduatFaizVeri },
): IscilikSonuc {
  if (!g.giris || !g.cikis) throw new Error('İşe giriş ve çıkış tarihlerini girin.');
  if (g.cikis <= g.giris) throw new Error('İşten çıkış tarihi işe giriş tarihinden sonra olmalıdır.');
  if (!(g.ciplakBrut > 0)) throw new Error('Çıplak aylık brüt ücreti girin.');

  const fesih = FESIH_NEDENLERI.find((f) => f.id === (g.fesihNedeni || 'isveren-haksiz')) || FESIH_NEDENLERI[0];
  const s = sure(g.giris, g.cikis);
  const yanHak = Math.max(0, Number(g.yanHaklar) || 0);
  const giydirilmisBrut = para(g.ciplakBrut + yanHak);

  const tavanKaydi =
    veri.tavanlar.find((t) => g.cikis >= t.baslangic && g.cikis <= t.bitis) ||
    (g.cikis < veri.tavanlar[0].baslangic ? veri.tavanlar[0] : veri.tavanlar[veri.tavanlar.length - 1]);
  const tavan = tavanKaydi.tutar;
  const tavanUygulandi = giydirilmisBrut > tavan;
  const uyarilar: string[] = [];

  if (g.cikis < veri.tavanlar[0].baslangic || g.cikis > veri.tavanlar[veri.tavanlar.length - 1].bitis) {
    uyarilar.push(`Çıkış tarihi (${g.cikis}) kayıtlı tavan aralığı dışında kaldığı için en yakın tavan (${tavan.toLocaleString('tr-TR')} TL) esas alındı.`);
  }

  // 1) Kıdem
  const birYilDoldu = s.yil >= 1;
  const kidemHak = fesih.kidem && birYilDoldu;
  const kidemEsas = Math.min(giydirilmisBrut, tavan);
  const kidemBrut = kidemHak ? para(kidemEsas * s.yil + (kidemEsas / 12) * s.ay + (kidemEsas / 365) * s.gun) : 0;
  const kidemKes = ucretKesintisi(kidemBrut, { sgkVar: false, gvVar: false });
  const kidemMesaj = !fesih.kidem
    ? 'Seçilen fesih nedeninde kıdem tazminatı hakkı doğmaz.'
    : !birYilDoldu
      ? '1 tam hizmet yılı dolmadığı için kıdem tazminatı hesaplanmadı.'
      : undefined;

  // 2) İhbar
  const ihbarHafta = fesih.ihbar ? ihbarHaftasi(s) : 0;
  const ihbarBrut = fesih.ihbar ? para((giydirilmisBrut / 30) * ihbarHafta * 7) : 0;
  const ihbarKes = ucretKesintisi(ihbarBrut, { sgkVar: false, gvVar: true });
  const ihbarMesaj = !fesih.ihbar ? 'Seçilen fesih nedeninde ihbar tazminatı hakkı doğmaz.' : undefined;

  // 3) Yıllık izin
  const izinGun = Math.max(0, Number(g.izinGun) || 0);
  const izinBrut = para((g.ciplakBrut / 30) * izinGun);
  const izinKes = ucretKesintisi(izinBrut, { sgkVar: true, gvVar: true });

  // 4) Fazla mesai, UBGT, Hafta tatili + hakkaniyet indirimi
  const indirimOrani = g.hakkaniyetUygula === false ? 0 : Math.min(100, Math.max(0, Number(g.hakkaniyetIndirimOrani ?? 30)));
  const carpan = 1 - indirimOrani / 100;

  const normalSaat = Math.min(45, Math.max(1, Number(g.normalSaat) || 45));
  const fiiliSaat = Math.max(0, Number(g.fiiliSaat) || 0);
  const hafta = Math.max(0, Math.floor(Number(g.hafta) || 0));
  const saatlik = g.ciplakBrut / (normalSaat * 5);
  const fmSaatlik = Math.max(0, Math.min(45, fiiliSaat) - normalSaat) * 1.25 + Math.max(0, fiiliSaat - 45) * 1.5;
  const fmBrut = para(fmSaatlik * hafta * saatlik);
  const fmKes = ucretKesintisi(fmBrut, { sgkVar: true, gvVar: true });
  const fmHakBrut = para(fmBrut * carpan);
  const fmHakKes = ucretKesintisi(fmHakBrut, { sgkVar: true, gvVar: true });

  const ubgtGun = Math.max(0, Number(g.ubgtGun) || 0);
  const ubgtBrut = para((g.ciplakBrut / 30) * ubgtGun);
  const ubgtKes = ucretKesintisi(ubgtBrut, { sgkVar: true, gvVar: true });
  const ubgtHakBrut = para(ubgtBrut * carpan);
  const ubgtHakKes = ucretKesintisi(ubgtHakBrut, { sgkVar: true, gvVar: true });

  const htGun = Math.max(0, Number(g.haftaTatilGun) || 0);
  const htBrut = para((g.ciplakBrut / 30) * 1.5 * htGun);
  const htKes = ucretKesintisi(htBrut, { sgkVar: true, gvVar: true });
  const htHakBrut = para(htBrut * carpan);
  const htHakKes = ucretKesintisi(htHakBrut, { sgkVar: true, gvVar: true });

  const kidem: IscilikSonuc['kidem'] = { ad: 'Kıdem tazminatı', brut: kidemBrut, ...kidemKes, hakKazandi: kidemHak, mesaj: kidemMesaj };
  const ihbar: IscilikSonuc['ihbar'] = { ad: 'İhbar tazminatı', brut: ihbarBrut, ...ihbarKes, hakKazandi: fesih.ihbar, mesaj: ihbarMesaj };
  const yillikIzin: KalemDeger = { ad: `Kullanılmayan yıllık izin (${izinGun} gün)`, brut: izinBrut, ...izinKes };
  const fazlaMesai: KalemDeger = {
    ad: 'Fazla çalışma alacağı',
    brut: fmBrut,
    ...fmKes,
    hakkaniyetBrut: fmHakBrut,
    hakkaniyetNet: fmHakKes.net,
  };
  const ubgt: KalemDeger = {
    ad: `UBGT çalışması (${ubgtGun} gün)`,
    brut: ubgtBrut,
    ...ubgtKes,
    hakkaniyetBrut: ubgtHakBrut,
    hakkaniyetNet: ubgtHakKes.net,
  };
  const haftaTatili: KalemDeger = {
    ad: `Hafta tatili çalışması (${htGun} gün)`,
    brut: htBrut,
    ...htKes,
    hakkaniyetBrut: htHakBrut,
    hakkaniyetNet: htHakKes.net,
  };

  // 5) Opsiyonel kalem bazlı faiz
  let toplamFaiz = 0;
  if (g.faizHesapla && veri.mevduat && veri.faiz) {
    const bitis = g.faizTarihi || g.cikis;
    const temerrut = g.temerrutTarihi || g.cikis;
    const vade = g.faizVade || 'uzun';

    const ekleMevduat = (k: KalemDeger, netTutar: number, bas: string) => {
      if (!(netTutar > 0) || bas >= bitis) return;
      const r = mevduatFaiziHesapla({ anapara: netTutar, baslangic: bas, bitis, vade }, veri.mevduat!);
      k.faiz = r.faiz;
      k.faizTuru = 'En yüksek mevduat faizi';
      toplamFaiz = para(toplamFaiz + r.faiz);
    };
    const ekleYasal = (k: KalemDeger, netTutar: number, bas: string) => {
      if (!(netTutar > 0) || bas >= bitis) return;
      try {
        const r = faizHesap({ anapara: netTutar, baslangic: bas, bitis, tur: 'kanuni', oran: 0, yilEsasi: 365 }, veri.faiz!);
        k.faiz = r.faiz;
        k.faizTuru = 'Kanuni (yasal) faiz';
        toplamFaiz = para(toplamFaiz + r.faiz);
      } catch {
        const r = faizHesap({ anapara: netTutar, baslangic: bas, bitis, tur: 'elle', oran: 31, yilEsasi: 365 }, veri.faiz!);
        k.faiz = r.faiz;
        k.faizTuru = 'Kanuni faiz (elle %31 tahmini)';
        toplamFaiz = para(toplamFaiz + r.faiz);
      }
    };

    const fmNetEsas = indirimOrani > 0 ? fmHakKes.net : fmKes.net;
    const ubgtNetEsas = indirimOrani > 0 ? ubgtHakKes.net : ubgtKes.net;
    const htNetEsas = indirimOrani > 0 ? htHakKes.net : htKes.net;

    ekleMevduat(kidem, kidem.net, g.cikis);
    ekleMevduat(fazlaMesai, fmNetEsas, temerrut);
    ekleMevduat(ubgt, ubgtNetEsas, temerrut);
    ekleMevduat(haftaTatili, htNetEsas, temerrut);
    ekleYasal(ihbar, ihbar.net, temerrut);
    ekleYasal(yillikIzin, yillikIzin.net, temerrut);
  }

  const toplamBrut = para(kidem.brut + ihbar.brut + yillikIzin.brut + fazlaMesai.brut + ubgt.brut + haftaTatili.brut);
  const toplamNet = para(kidem.net + ihbar.net + yillikIzin.net + fazlaMesai.net + ubgt.net + haftaTatili.net);
  const toplamKesinti = para(toplamBrut - toplamNet);
  const hakkaniyetIndirimliBrut = para(
    kidem.brut + ihbar.brut + yillikIzin.brut + (fazlaMesai.hakkaniyetBrut ?? 0) + (ubgt.hakkaniyetBrut ?? 0) + (haftaTatili.hakkaniyetBrut ?? 0),
  );
  const hakkaniyetNet = para(
    kidem.net + ihbar.net + yillikIzin.net + (fazlaMesai.hakkaniyetNet ?? 0) + (ubgt.hakkaniyetNet ?? 0) + (haftaTatili.hakkaniyetNet ?? 0),
  );

  return {
    sure: s,
    fesih,
    giydirilmisBrut,
    tavan,
    tavanUygulandi,
    ihbarHafta,
    onerilenYillikIzin: hakEdilenYillikIzinGunu(s.yil),
    kidem,
    ihbar,
    yillikIzin,
    fazlaMesai,
    ubgt,
    haftaTatili,
    ozet: {
      toplamBrut,
      toplamKesinti,
      toplamNet,
      hakkaniyetIndirimliBrut,
      hakkaniyetNet,
      toplamFaiz,
      genelToplamNetVeFaiz: para(hakkaniyetNet + toplamFaiz),
    },
    uyarilar,
  };
}
