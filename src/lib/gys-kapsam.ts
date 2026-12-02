// 657.com.tr | GYS — Merkezi Kapsam Motoru (Single Source of Truth)
// Kullanıcının bulunduğu sınırsız derinlikteki kategori düğümüne göre:
// sorular, alt kategoriler, genel/mesleki gruplar, kişisel istatistik ve belge kapsamını tek noktadan hesaplar.

import {
  dugumBolumleri,
  dugumBul,
  dugumSorulari,
  dugumYolu,
  havuzMuhtemelSoruSayisi,
  type GysAgacDugum,
  type GysSoru,
  type SoruKisiselIstatistik,
} from './gys-motor';

export interface AltKategoriOzet {
  dugum: GysAgacDugum;
  soruSayisi: number;
  cozulen: number;
  dogru: number;
  isabet: number | null;
  altSayisi: number;
}

export interface KapsamSonucu {
  dugum: GysAgacDugum;
  yol: GysAgacDugum[];
  unvanDugum: GysAgacDugum | null;
  ustDugum: GysAgacDugum | null;
  bolumler: string[];
  sorular: GysSoru[];
  genelDersler: AltKategoriOzet[];
  meslekiDersler: AltKategoriOzet[];
  altKategoriler: AltKategoriOzet[];
  istatistik: {
    toplamSoru: number;
    cozulen: number;
    dogru: number;
    yanlis: number;
    isabet: number | null;
  };
}

export function dugumIstatistikHesapla(
  sorular: readonly GysSoru[],
  gecmis: Record<string, SoruKisiselIstatistik>,
) {
  let cozulen = 0;
  let dogru = 0;
  let yanlis = 0;
  for (const s of sorular) {
    const k = gecmis[s.id];
    if (!k || !k.cozum) continue;
    cozulen += 1;
    dogru += k.dogru;
    yanlis += k.yanlis;
  }
  const toplamCevap = dogru + yanlis;
  return {
    toplamSoru: havuzMuhtemelSoruSayisi(sorular, 'klasik'),
    cozulen,
    dogru,
    yanlis,
    isabet: toplamCevap > 0 ? Math.round((dogru / toplamCevap) * 100) : null,
  };
}

function altOzetUret(
  dugum: GysAgacDugum,
  tumSorular: readonly GysSoru[],
  gecmis: Record<string, SoruKisiselIstatistik>,
): AltKategoriOzet {
  const sorular = dugumSorulari(dugum, tumSorular);
  const st = dugumIstatistikHesapla(sorular, gecmis);
  return {
    dugum,
    soruSayisi: havuzMuhtemelSoruSayisi(sorular, 'klasik'),
    cozulen: st.cozulen,
    dogru: st.dogru,
    isabet: st.isabet,
    altSayisi: dugum.cocuklar?.length ?? 0,
  };
}

/**
 * Herhangi bir derinlikteki düğüm için kapsamı hesaplar.
 * Ünvan düzeyindeyken (ör. Yazı İşleri Müdürü) doğrudan 'Genel Dersler' ve 'Mesleğe Özel Dersler'
 * gruplarını çıkarır; daha derin bir kategorideyken doğrudan alt kategorileri listeler.
 */
export function kapsamHesapla(
  agacKok: GysAgacDugum,
  aktifDugumId: string,
  tumSorular: readonly GysSoru[],
  gecmis: Record<string, SoruKisiselIstatistik> = {},
): KapsamSonucu {
  const dugum = dugumBul(agacKok, aktifDugumId) ?? agacKok;
  const yol = dugumYolu(agacKok, dugum.id);
  const unvanDugum = yol.find((d) => d.tur === 'unvan') ?? null;
  const ustDugum = yol.length >= 2 ? yol[yol.length - 2] : null;
  const bolumler = [...dugumBolumleri(dugum)];
  const sorular = dugumSorulari(dugum, tumSorular);
  const istatistik = dugumIstatistikHesapla(sorular, gecmis);

  let genelDersler: AltKategoriOzet[] = [];
  let meslekiDersler: AltKategoriOzet[] = [];
  let altKategoriler: AltKategoriOzet[] = [];

  if (dugum.tur === 'unvan' && dugum.cocuklar?.length) {
    const ortakGrup = dugum.cocuklar.find((c) => /ortak/i.test(c.id) || /ortak/i.test(c.ad));
    const alanGrup = dugum.cocuklar.find((c) => c !== ortakGrup);
    if (ortakGrup?.cocuklar?.length) {
      genelDersler = ortakGrup.cocuklar.map((c) => altOzetUret(c, tumSorular, gecmis));
    }
    if (alanGrup?.cocuklar?.length) {
      meslekiDersler = alanGrup.cocuklar.map((c) => altOzetUret(c, tumSorular, gecmis));
    } else if (alanGrup) {
      meslekiDersler = [altOzetUret(alanGrup, tumSorular, gecmis)];
    }
    if (!genelDersler.length && !meslekiDersler.length) {
      altKategoriler = dugum.cocuklar.map((c) => altOzetUret(c, tumSorular, gecmis));
    }
  } else if (dugum.cocuklar?.length) {
    altKategoriler = dugum.cocuklar.map((c) => altOzetUret(c, tumSorular, gecmis));
  }

  return {
    dugum,
    yol,
    unvanDugum,
    ustDugum,
    bolumler,
    sorular,
    genelDersler,
    meslekiDersler,
    altKategoriler,
    istatistik,
  };
}

/** Aktif kapsama göre belge kayıtlarını (süreler, cezalar, kartlar, mevzuat) filtreler. */
export function kapsamKayitSuz<T extends { bolumler?: string[] }>(
  liste: readonly T[],
  bolumler: readonly string[],
): T[] {
  if (!bolumler.length) return [...liste];
  const set = new Set(bolumler);
  return liste.filter((x) => !x.bolumler?.length || x.bolumler.some((b) => set.has(b)));
}
