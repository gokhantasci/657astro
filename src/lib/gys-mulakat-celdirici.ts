// 657.com.tr | GYS — Mülakat soruları için semantik, uzunluk ve konu uyumlu çeldirici seçimi.
import { normalize } from './normalize';

export interface HamMulakat {
  id: string;
  s: string;
  c: string;
  /** Doğru şık(lar); yoksa `c` doğru şıktır. */
  k?: string[];
  m?: number;
  y?: string[];
}

export type MulakatKategori =
  | 'baskent'
  | 'para_birimi'
  | 'yil'
  | 'sure_sayi'
  | 'kisi'
  | 'eser'
  | 'cografya'
  | 'hukuk_kisa'
  | 'hukuk_orta'
  | 'hukuk_uzun'
  | 'genel_kisa'
  | 'genel_orta'
  | 'genel_uzun';

const DURAK_KELIMELER = new Set([
  'nedir', 'nelerdir', 'hangisidir', 'hangileridir', 'hangi', 'kactir', 'kac',
  'gore', 'nasil', 'kimdir', 'neydir', 'olan', 'olup', 'veya', 'yada',
  'icin', 'ile', 'gibi', 'dair', 'sayili', 'hakkinda', 'baslica', 'temel',
  'kanunu', 'kanununa', 'yonetmeligi', 'yonetmeligine', 'yilinda', 'zaman',
  'nerededir', 'kim', 'baskent', 'baskenti', 'turkiye', 'turkiyede',
]);

const YEDEK_PARA_BIRIMLERI = [
  'Euro',
  'ABD Doları',
  'İngiliz Sterlini',
  'Japon Yeni',
  'İsviçre Frangı',
  'Rus Rublesi',
  'Suudi Riyali',
  'Kanada Doları',
  'Çin Yuanı',
];

const temizle = (s: string) => s.replace(/\s+/g, ' ').trim();

function kelimeler(soru: string): string[] {
  const ham = normalize(soru)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/);
  return [...new Set(ham.filter((w) => w.length >= 4 && !DURAK_KELIMELER.has(w)))];
}

function temizAdayMi(cevap: string): boolean {
  return cevap.length >= 2 && !/:$/.test(cevap);
}

function uzunlukUyumluMu(hedefLen: number, adayLen: number): boolean {
  if (hedefLen <= 18) return adayLen <= 32;
  return adayLen >= hedefLen * 0.5 && adayLen <= hedefLen * 1.9;
}

function cakisiyorMu(normHedef: string, normAday: string): boolean {
  if (!normAday || normHedef === normAday) return true;
  if (Math.min(normHedef.length, normAday.length) <= 30) {
    return normHedef.includes(normAday) || normAday.includes(normHedef);
  }
  return false;
}

/** Mülakat sorusunu soru kökü ve cevap biçimine göre semantik kategoriye ayırır. */
export function mulakatKategorisi(item: HamMulakat): MulakatKategori {
  const s = temizle(item.s || '');
  const c = temizle((item.k && item.k.length ? item.k[0] : item.c) || '');
  const m = item.m === 1;

  if (/başkent|baskent/i.test(s) && c.length <= 45) return 'baskent';
  if (/para birimi/i.test(s) && c.length <= 45) return 'para_birimi';
  if (
    (/^(1\d{3}|20\d{2})\b/.test(c) ||
      (/\b(kaç yılında|hangi yıl|yılında|ne zaman)\b/i.test(s) && /\b(1\d{3}|20\d{2})\b/.test(c))) &&
    c.length <= 45
  ) {
    return 'yil';
  }
  if (
    /\b\d+\s*(gün|hafta|ay|yıl|saat|dakika|yaş|kişi|üye|milletvekili|derece|kademe|tl|%|yüzde|madde)\b/i.test(c) &&
    c.length <= 65
  ) {
    return 'sure_sayi';
  }
  if (
    /\b(kimdir|kim|yazarı|şairi|kurucusu|padişah|başbakan|cumhurbaşkanı|komutan|besteci|mimar|mucit|ressam)\b/i.test(s) &&
    c.length <= 60
  ) {
    return 'kisi';
  }
  if (/\b(eseri|kitabı|romanı|şiiri|marşı|destanı|yazmıştır|kaleme)\b/i.test(s) && c.length <= 75) return 'eser';
  if (
    /\b(hangi il|hangi şehir|hangi ülke|nerededir|bölge|dağ|göl|nehir|deniz|boğaz|ada|plato|akarsu|sınır)\b/i.test(s) &&
    c.length <= 60
  ) {
    return 'cografya';
  }
  if (m) return c.length <= 75 ? 'hukuk_kisa' : c.length <= 180 ? 'hukuk_orta' : 'hukuk_uzun';
  return c.length <= 45 ? 'genel_kisa' : c.length <= 140 ? 'genel_orta' : 'genel_uzun';
}

/**
 * Her mülakat sorusu için semantik kategori, konu anahtar kelimeleri ve uzunluk
 * uyumu gözeterek 3 kademeli gerçekçi yanlış şık havuzu üretir.
 */
export function mulakatCeldiricileriUret(
  liste: readonly HamMulakat[],
  adet = 8,
  rng: () => number = Math.random
): string[][] {
  const hazir = liste.map((x) => {
    const c = temizle((x.k && x.k.length ? x.k[0] : x.c) || '');
    const normC = normalize(c);
    return {
      kat: mulakatKategorisi(x),
      m: x.m === 1,
      c,
      normC,
      len: c.length,
      temiz: temizAdayMi(c),
      kelimeler: kelimeler(x.s || ''),
    };
  });

  const kategoriHavuzu = new Map<MulakatKategori, number[]>();
  const mevzuatHavuzu: Record<'1' | '0', number[]> = { '1': [], '0': [] };
  const kelimeIndeksi = new Map<string, number[]>();

  for (let i = 0; i < hazir.length; i++) {
    const h = hazir[i];
    if (!h.temiz) continue;
    const katList = kategoriHavuzu.get(h.kat) ?? [];
    katList.push(i);
    kategoriHavuzu.set(h.kat, katList);
    mevzuatHavuzu[h.m ? '1' : '0'].push(i);
    for (const w of h.kelimeler) {
      const kList = kelimeIndeksi.get(w) ?? [];
      kList.push(i);
      kelimeIndeksi.set(w, kList);
    }
  }

  const sonuc: string[][] = Array.from({ length: hazir.length }, () => []);

  for (let i = 0; i < hazir.length; i++) {
    const hedef = hazir[i];
    const secilen: string[] = [];
    const secilenNorm = new Set<string>();

    const ekle = (adayC: string, adayNorm: string) => {
      if (secilen.length >= adet || secilenNorm.has(adayNorm)) return;
      if (hedef.len <= 60 && adayC.length > 120) return;
      if (cakisiyorMu(hedef.normC, adayNorm)) return;
      secilenNorm.add(adayNorm);
      secilen.push(adayC);
    };

    // Soruya özgü önceden üretilmiş çeldiriciler varsa başka soru cevaplarını karıştırmadan doğrudan onları kullan.
    const ozgun = liste[i].y;
    if (Array.isArray(ozgun) && ozgun.length) {
      for (const aday of ozgun) {
        const temiz = String(aday ?? '')
          .replace(/\s*\(benzer dönem\/kapsamdan alternatif çeldirici varyasyonu\)\s*/gi, '')
          .replace(/\s+/g, ' ')
          .trim();
        if (!temiz || temiz.endsWith(':')) continue;
        ekle(temiz, normalize(temiz));
      }
      if (secilen.length >= 4) {
        sonuc[i] = secilen;
        continue;
      }
    }

    const katAdaylar = kategoriHavuzu.get(hedef.kat) ?? [];

    // Dar kategorilerde (örn. para birimi) sabit temiz yedeklerden başla.
    if (hedef.kat === 'para_birimi') {
      for (const p of YEDEK_PARA_BIRIMLERI) {
        ekle(p, normalize(p));
        if (secilen.length >= adet) break;
      }
    }

    // Ortak soru kelimesi sayacını aynı kategori içinde puanlama için hesapla.
    const ortakSayac = new Map<number, number>();
    for (const w of hedef.kelimeler) {
      const eslesenler = kelimeIndeksi.get(w);
      if (!eslesenler || eslesenler.length > 400) continue;
      for (const idx of eslesenler) {
        if (idx !== i) ortakSayac.set(idx, (ortakSayac.get(idx) ?? 0) + 1);
      }
    }

    const puanliSirala = (indeksler: readonly number[]) => {
      const adaylar: { idx: number; puan: number }[] = [];
      for (let k = 0; k < indeksler.length; k++) {
        const j = indeksler[k];
        if (j === i) continue;
        const aday = hazir[j];
        if (cakisiyorMu(hedef.normC, aday.normC)) continue;
        const ortak = ortakSayac.get(j) ?? 0;
        const uzunlukPuan = 2 / (1 + Math.abs(aday.len - hedef.len) / Math.max(12, hedef.len));
        adaylar.push({ idx: j, puan: ortak * 3 + uzunlukPuan + rng() * 0.9 });
      }
      adaylar.sort((a, b) => b.puan - a.puan);
      return adaylar;
    };

    // Kademe 1: Aynı semantik kategori + uyumlu cevap uzunluğu
    const kademe1Indeksler = katAdaylar.filter((j) => j !== i && uzunlukUyumluMu(hedef.len, hazir[j].len));
    for (const { idx } of puanliSirala(kademe1Indeksler)) {
      ekle(hazir[idx].c, hazir[idx].normC);
      if (secilen.length >= adet) break;
    }

    // Kademe 2: Aynı semantik kategori (uzunluğu en yakın olanlar)
    if (secilen.length < adet) {
      for (const { idx } of puanliSirala(katAdaylar)) {
        ekle(hazir[idx].c, hazir[idx].normC);
        if (secilen.length >= adet) break;
      }
    }

    // Kademe 3: Yalnızca aynı kategoride en az 4 temiz şık çıkmadıysa aynı mevzuat bayrağı içinden tamamla.
    if (secilen.length < Math.min(4, adet)) {
      const yedekPool = mevzuatHavuzu[hedef.m ? '1' : '0'];
      const yakinlar = yedekPool
        .filter((j) => j !== i && !secilenNorm.has(hazir[j].normC) && !cakisiyorMu(hedef.normC, hazir[j].normC))
        .sort((a, b) => Math.abs(hazir[a].len - hedef.len) - Math.abs(hazir[b].len - hedef.len))
        .slice(0, adet * 4);
      for (const idx of yakinlar) {
        ekle(hazir[idx].c, hazir[idx].normC);
        if (secilen.length >= Math.min(4, adet)) break;
      }
    }

    sonuc[i] = secilen;
  }

  return sonuc;
}
