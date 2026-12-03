// Yasal (kanuni) faiz ve yeniden değerleme oranı (YDO) ile kümülatif tutar karşılaştırması.
// Saf hesap; bağımlılığı yalnızca ortak faiz motorudur (mali-hesap). Sayfa derleme anında ve tarayıcıda aynı fonksiyonu çağırır.
//
// Kurallar:
// - Yasal faiz: 3095 sayılı Kanun, basit faiz; oran değişen tarihlerde dilimlenir (faizHesap). Başlangıç dahil, bitiş hariç gün sayılır.
// - YDO: VUK mükerrer 298/B. Bir yılın Ekim ayı Yİ-ÜFE 12 aylık ortalaması, izleyen yılın 1 Ocak'ında tutara uygulanır
//   ve her yıl başında bileşik olarak işler (ör. 2024 YDO'su 01.01.2025'te). Yıl içinde kıst uygulanmaz.
//   Başlangıç tarihi 1 Ocak ise o gün uygulanan oran tutara işlenmez (tutar zaten o günün tutarıdır); bitiş günü dahildir.
import { faizHesap, para, type FaizVeri } from './mali-hesap';

export interface YdoOrani { yil: number; ekimOnIkiAyOrtalama: number }
export interface FaizYdoGirdi { tutar: number; baslangic: string; bitis: string }
export interface YdoAdimi { tarih: string; ydoYili: number; oran: number; once: number; sonra: number }
export interface KumulatifSatir { tarih: string; etiket: string; faiz: number | null; faizliTutar: number | null; ydoTutari: number; ydoOrani?: number }
export interface FaizYdoSonuc {
  tutar: number;
  baslangic: string;
  bitis: string;
  gun: number;
  faiz: { faiz: number; toplam: number; satirlar: { baslangic: string; bitis: string; gun: number; oran: number; faiz: number }[] } | null;
  faizHatasi: string | null;
  ydo: { adimlar: YdoAdimi[]; toplam: number; artis: number; artisOrani: number };
  eksikYdo: number[];
  fark: number | null;
  kumulatif: KumulatifSatir[];
}

const GUN = 86400000;
function tarih(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error('Tarih biçimi geçersiz.');
  const t = Date.parse(s + 'T00:00:00Z');
  if (!Number.isFinite(t) || new Date(t).toISOString().slice(0, 10) !== s) throw new Error('Takvim tarihi geçersiz.');
  return t;
}

export function faizYdoHesapla(g: FaizYdoGirdi, faizVeri: FaizVeri, ydoListe: readonly YdoOrani[]): FaizYdoSonuc {
  if (!Number.isFinite(g.tutar) || !(g.tutar > 0)) throw new Error('Tutar sıfırdan büyük olmalıdır.');
  const ilk = tarih(g.baslangic);
  const son = tarih(g.bitis);
  if (son <= ilk) throw new Error('Bitiş tarihi başlangıçtan sonra olmalıdır.');
  if ((son - ilk) / GUN > 36525) throw new Error('En fazla 100 yıllık aralık hesaplanabilir.');
  const oranlar = new Map(ydoListe.map((x) => [x.yil, x.ekimOnIkiAyOrtalama]));

  // Başlangıçtan sonraki ve bitiş dahil her 1 Ocak bir YDO uygulama tarihidir.
  const adimlar: YdoAdimi[] = [];
  const eksikYdo: number[] = [];
  let guncel = g.tutar;
  for (let y = Number(g.baslangic.slice(0, 4)) + 1; y <= Number(g.bitis.slice(0, 4)); y++) {
    const t = `${y}-01-01`;
    if (t <= g.baslangic || t > g.bitis) continue;
    const oran = oranlar.get(y - 1);
    if (oran === undefined) { eksikYdo.push(y - 1); continue; }
    const once = guncel;
    guncel = para(once * (1 + oran / 100));
    adimlar.push({ tarih: t, ydoYili: y - 1, oran, once, sonra: guncel });
  }

  let faiz: FaizYdoSonuc['faiz'] = null;
  let faizHatasi: string | null = null;
  try {
    const f = faizHesap({ anapara: g.tutar, baslangic: g.baslangic, bitis: g.bitis, tur: 'kanuni', oran: 0, yilEsasi: 365 }, faizVeri);
    faiz = { faiz: f.faiz, toplam: f.toplam, satirlar: f.satirlar };
  } catch (e) {
    faizHatasi = e instanceof Error ? e.message : String(e);
  }

  // Kümülatif tablo: başlangıç, her YDO uygulama tarihi ve bitiş. Faiz basit olduğundan her tarih başlangıçtan yeniden hesaplanır.
  const noktalar = [{ t: g.baslangic, etiket: 'Başlangıç' }, ...adimlar.map((a) => ({ t: a.tarih, etiket: `${a.ydoYili} YDO uygulandı` })), { t: g.bitis, etiket: 'Bitiş' }];
  const kumulatif: KumulatifSatir[] = noktalar.map((n, i) => {
    const ydoTutari = i === 0 ? g.tutar : i === noktalar.length - 1 ? guncel : adimlar[i - 1].sonra;
    let f: number | null = null;
    if (faiz && n.t > g.baslangic) f = faizHesap({ anapara: g.tutar, baslangic: g.baslangic, bitis: n.t, tur: 'kanuni', oran: 0, yilEsasi: 365 }, faizVeri).faiz;
    else if (faiz) f = 0;
    return { tarih: n.t, etiket: n.etiket, faiz: f, faizliTutar: f === null ? null : para(g.tutar + f), ydoTutari, ydoOrani: i > 0 && i < noktalar.length - 1 ? adimlar[i - 1].oran : undefined };
  });

  return {
    tutar: g.tutar,
    baslangic: g.baslangic,
    bitis: g.bitis,
    gun: (son - ilk) / GUN,
    faiz,
    faizHatasi,
    ydo: { adimlar, toplam: guncel, artis: para(guncel - g.tutar), artisOrani: para((guncel / g.tutar - 1) * 100) },
    eksikYdo,
    fark: faiz ? para(guncel - faiz.toplam) : null,
    kumulatif,
  };
}
