// Çapraz oturum (Dersler, Sınav, Hız Testi, Düello, Oyunlar) Keybr-tarzı tuş güveni,
// bigram geçiş gecikmesi, CV tutarlılık, patlama hızı ve Kâtiplik Sınava Hazırlık Koçu.

import {
  KLAVYE_E,
  KLAVYE_F,
  KLAVYE_Q,
  klavyeTusunuNormalizeEt,
  type KlavyeDuzeni,
  type TusVurusu,
} from './klavye-analiz.ts';

export const TELEMETRI_KEY = '657:onparmak:telemetri:v1';
const EMA_ALPHA = 0.25;
const MIN_DT = 20;
const MAX_DT = 1800;
const MAX_IKILI_KAYIT = 180;

export interface TusTelemetri {
  emaMs: number;
  dogru: number;
  hata: number;
  son: string;
}

export interface IkiliTelemetri {
  emaMs: number;
  adet: number;
  hata: number;
  ayniParmak: boolean;
}

export interface DuzenTelemetri {
  tuslar: Record<string, TusTelemetri>;
  ikililer: Record<string, IkiliTelemetri>;
  oturumSayisi: number;
  toplamVurus: number;
  backspace?: { adet: number; emaMs: number; olculen: number };
  guncelleme: string;
}

export type TumTelemetriDepo = Record<KlavyeDuzeni, DuzenTelemetri>;

export interface YavasIkiliOzet {
  ikili: string; // ör. "k→a"
  ham: string; // ör. "ka"
  emaMs: number;
  adet: number;
  hata: number;
  hataOrani: number;
  ayniParmak: boolean;
  darbogazSkoru: number;
}

export interface TusUstalikOzet {
  tus: string;
  emaMs: number;
  dogru: number;
  hata: number;
  dogruluk: number;
  guven: number; // 0..100 Keybr-tarzı ustalık
  parmak: number;
}

export interface GecmisOzetGirdi {
  tarih?: string;
  tur?: string;
  sure?: number;
  net?: number;
  dks?: number;
  dogruluk?: number;
  hatali?: number;
  atlanan?: number;
  basarili?: boolean;
  klavye?: string;
  tutarlilik?: number | null;
}

export interface GunlukKocAdimi {
  baslik: string;
  neden: string;
  sureDk: number;
  href: string;
  etiket: string;
}

export interface SinavHazirlikRaporu {
  puan: number; // 0..100
  seviye: string;
  aciklama: string;
  degerlendirilenOturum: number;
  ortNet: number;
  ortDks: number;
  ortDogruluk: number;
  barajGecisOrani: number; // 0..100
  hedefSonrakiNet: number;
  enZayifTuslar: TusUstalikOzet[];
  enYavasIkililer: YavasIkiliOzet[];
  plan: GunlukKocAdimi[];
}

function bosDuzen(): DuzenTelemetri {
  return { tuslar: {}, ikililer: {}, oturumSayisi: 0, toplamVurus: 0, guncelleme: '' };
}

function bosDepo(): TumTelemetriDepo {
  return { f: bosDuzen(), q: bosDuzen(), e: bosDuzen() };
}

function parmakHaritasi(duzen: KlavyeDuzeni): Map<string, number> {
  const satirlar = duzen === 'q' ? KLAVYE_Q : duzen === 'e' ? KLAVYE_E : KLAVYE_F;
  const m = new Map<string, number>();
  for (const s of satirlar) {
    for (const t of s) m.set(t.ch, t.parmak);
  }
  return m;
}

export function telemetriDepoOku(storage: Pick<Storage, 'getItem'> | null | undefined): TumTelemetriDepo {
  if (!storage) return bosDepo();
  try {
    const raw = JSON.parse(storage.getItem(TELEMETRI_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return bosDepo();
    const out = bosDepo();
    for (const kb of ['f', 'q', 'e'] as const) {
      const d = raw[kb];
      if (!d || typeof d !== 'object') continue;
      out[kb] = {
        tuslar: d.tuslar && typeof d.tuslar === 'object' ? d.tuslar : {},
        ikililer: d.ikililer && typeof d.ikililer === 'object' ? d.ikililer : {},
        oturumSayisi: Number(d.oturumSayisi) || 0,
        toplamVurus: Number(d.toplamVurus) || 0,
        ...(d.backspace && Number.isSafeInteger(d.backspace.adet) && d.backspace.adet >= 0 ? {
          backspace: { adet: d.backspace.adet, emaMs: Number(d.backspace.emaMs) || 0, olculen: Number(d.backspace.olculen) || 0 },
        } : {}),
        guncelleme: typeof d.guncelleme === 'string' ? d.guncelleme : '',
      };
    }
    return out;
  } catch {
    return bosDepo();
  }
}

export function telemetriOku(
  storage: Pick<Storage, 'getItem'> | null | undefined,
  duzen: KlavyeDuzeni,
): DuzenTelemetri {
  return telemetriDepoOku(storage)[duzen];
}

function telemetriDepoYaz(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  depo: TumTelemetriDepo,
): void {
  if (!storage) return;
  try {
    storage.setItem(TELEMETRI_KEY, JSON.stringify(depo));
  } catch {
    /* depolama kotası doluysa sessizce geç */
  }
}

/**
 * Bir çalışma/sınav/ders oturumundaki tuş vuruşlarını EMA gecikmesi ve bigram geçişleriyle kalıcı depoya işler.
 */
export function telemetriVuruslariKaydet(
  storage: Storage | null | undefined,
  duzen: KlavyeDuzeni,
  vuruslar: readonly TusVurusu[],
  tarihIso = new Date().toISOString(),
): DuzenTelemetri {
  const depo = telemetriDepoOku(storage);
  const hedef = depo[duzen];
  if (!vuruslar.length) return hedef;

  const parmakMap = parmakHaritasi(duzen);
  let oncekiTus = '';
  let oncekiParmak = -1;

  for (const v of vuruslar) {
    if (klavyeTusunuNormalizeEt(v.key) === 'backspace') {
      const duzeltme = hedef.backspace ??= { adet: 0, emaMs: 0, olculen: 0 };
      duzeltme.adet++;
      if (Number.isFinite(v.dtMs) && v.dtMs >= MIN_DT && v.dtMs <= MAX_DT) {
        duzeltme.emaMs = duzeltme.olculen ? Math.round(duzeltme.emaMs * (1 - EMA_ALPHA) + v.dtMs * EMA_ALPHA) : Math.round(v.dtMs);
        duzeltme.olculen++;
      }
      oncekiTus = '';
      oncekiParmak = -1;
      continue;
    }
    const ch = klavyeTusunuNormalizeEt(v.beklenen ?? v.key);
    const dogruMu = v.dogru !== false;
    if (!ch || !/^[a-zçğıöşü]$/.test(ch)) {
      oncekiTus = '';
      oncekiParmak = -1;
      continue;
    }

    const dt = Number.isFinite(v.dtMs) && v.dtMs >= MIN_DT && v.dtMs <= MAX_DT ? v.dtMs : 0;
    const mevcut = hedef.tuslar[ch];
    if (mevcut) {
      if (dt > 0) {
        mevcut.emaMs = mevcut.emaMs > 0
          ? Math.round(mevcut.emaMs * (1 - EMA_ALPHA) + dt * EMA_ALPHA)
          : Math.round(dt);
      }
      if (dogruMu) mevcut.dogru += 1;
      else mevcut.hata += 1;
      mevcut.son = tarihIso;
    } else {
      hedef.tuslar[ch] = {
        emaMs: dt > 0 ? Math.round(dt) : 260,
        dogru: dogruMu ? 1 : 0,
        hata: dogruMu ? 0 : 1,
        son: tarihIso,
      };
    }

    const parmak = parmakMap.get(ch) ?? -1;
    if (oncekiTus && dt > 0) {
      const ikili = `${oncekiTus}${ch}`;
      const ayniParmak = parmak >= 0 && parmak === oncekiParmak;
      const curIk = hedef.ikililer[ikili];
      if (curIk) {
        curIk.emaMs = Math.round(curIk.emaMs * (1 - EMA_ALPHA) + dt * EMA_ALPHA);
        curIk.adet += 1;
        if (!dogruMu) curIk.hata += 1;
        curIk.ayniParmak = ayniParmak;
      } else {
        hedef.ikililer[ikili] = {
          emaMs: Math.round(dt),
          adet: 1,
          hata: dogruMu ? 0 : 1,
          ayniParmak,
        };
      }
    }

    hedef.toplamVurus += 1;
    oncekiTus = ch;
    oncekiParmak = parmak;
  }

  // En yüksek öncelikli 180 ikiliyi koru (localStorage şişmesini önle)
  const ikEntries = Object.entries(hedef.ikililer);
  if (ikEntries.length > MAX_IKILI_KAYIT) {
    ikEntries.sort((a, b) => {
      const sa = a[1].emaMs * (1 + (a[1].hata / Math.max(1, a[1].adet)) * 2) + Math.min(a[1].adet, 20) * 4;
      const sb = b[1].emaMs * (1 + (b[1].hata / Math.max(1, b[1].adet)) * 2) + Math.min(b[1].adet, 20) * 4;
      return sb - sa;
    });
    hedef.ikililer = Object.fromEntries(ikEntries.slice(0, MAX_IKILI_KAYIT));
  }

  hedef.oturumSayisi += 1;
  hedef.guncelleme = tarihIso;
  telemetriDepoYaz(storage, depo);
  return hedef;
}

/**
 * Tuş gecikmesi olmayan modlardan (ör. Düello kelime karşılaştırması veya oyunlar) gelen hataları işler.
 */
export function telemetriHataOzetKaydet(
  storage: Storage | null | undefined,
  duzen: KlavyeDuzeni,
  hatalar: readonly { tus: string; hata: number }[],
  tarihIso = new Date().toISOString(),
): DuzenTelemetri {
  const depo = telemetriDepoOku(storage);
  const hedef = depo[duzen];
  if (!hatalar.length) return hedef;
  for (const h of hatalar) {
    const ch = klavyeTusunuNormalizeEt(h.tus);
    if (!ch || !/^[a-zçğıöşü]$/.test(ch) || h.hata <= 0) continue;
    const cur = hedef.tuslar[ch];
    if (cur) {
      cur.hata += h.hata;
      cur.son = tarihIso;
    } else {
      hedef.tuslar[ch] = { emaMs: 320, dogru: 0, hata: h.hata, son: tarihIso };
    }
    hedef.toplamVurus += h.hata;
  }
  hedef.guncelleme = tarihIso;
  telemetriDepoYaz(storage, depo);
  return hedef;
}

/**
 * Keybr-tarzı tekil harf ustalık/güven puanı (0..100).
 * Hedef tepki süresi 200 ms (~60 DKS), yüksek doğruluk ve yeterli örnek sayısı gerektirir.
 */
export function tusGuvenPuani(t: TusTelemetri, hedefMs = 200): number {
  const toplam = t.dogru + t.hata;
  if (toplam <= 0) return 0;
  const dogruluk = t.dogru / toplam;
  const hizOrani = Math.min(1, hedefMs / Math.max(80, t.emaMs || 350));
  const ornekFaktoru = Math.min(1, toplam / 15);
  return Math.max(0, Math.min(100, Math.round((hizOrani * 0.55 + dogruluk * 0.45) * (0.4 + 0.6 * ornekFaktoru) * 100)));
}

export function tusUstalikListesi(telemetri: DuzenTelemetri, duzen: KlavyeDuzeni): TusUstalikOzet[] {
  const parmakMap = parmakHaritasi(duzen);
  return Object.entries(telemetri.tuslar)
    .filter(([, v]) => v.dogru + v.hata > 0)
    .map(([tus, v]) => {
      const top = v.dogru + v.hata;
      return {
        tus,
        emaMs: Math.round(v.emaMs || 0),
        dogru: v.dogru,
        hata: v.hata,
        dogruluk: Math.round((v.dogru / top) * 1000) / 10,
        guven: tusGuvenPuani(v),
        parmak: parmakMap.get(tus) ?? -1,
      };
    })
    .sort((a, b) => a.guven - b.guven || b.hata - a.hata || b.emaMs - a.emaMs);
}

export function enYavasHarfler(telemetri: DuzenTelemetri, limit = 5): string[] {
  return Object.entries(telemetri.tuslar)
    .filter(([tus, v]) => /^[a-zçğıöşü]$/.test(tus) && v.emaMs > 0 && v.dogru + v.hata >= 3)
    .sort((a, b) => b[1].emaMs - a[1].emaMs || (b[1].dogru + b[1].hata) - (a[1].dogru + a[1].hata) || a[0].localeCompare(b[0], 'tr-TR'))
    .slice(0, limit).map(([tus]) => tus);
}

export function enYavasIkililer(telemetri: DuzenTelemetri, limit = 10): YavasIkiliOzet[] {
  return Object.entries(telemetri.ikililer)
    .filter(([k, v]) => k.length === 2 && v.adet >= 2)
    .map(([ham, v]) => {
      const hataOrani = v.hata / Math.max(1, v.adet);
      const darbogazSkoru = Math.round(v.emaMs * (1 + hataOrani * 2.2) * (v.ayniParmak ? 1.15 : 1));
      return {
        ikili: `${ham[0]}→${ham[1]}`,
        ham,
        emaMs: Math.round(v.emaMs),
        adet: v.adet,
        hata: v.hata,
        hataOrani: Math.round(hataOrani * 1000) / 10,
        ayniParmak: Boolean(v.ayniParmak),
        darbogazSkoru,
      };
    })
    .sort((a, b) => b.darbogazSkoru - a.darbogazSkoru)
    .slice(0, limit);
}

/**
 * Monkeytype standardı varyasyon katsayısı (CV) tabanlı tutarlılık (%0..100) ve patlama hızı (Peak Burst DKS).
 */
export function tutarlilikVePatlamaHesapla(hizSerisi: readonly number[]): {
  tutarlilik: number;
  patlamaDks: number;
} {
  const gecerli = hizSerisi.filter((n) => Number.isFinite(n) && n > 0);
  if (!gecerli.length) return { tutarlilik: 0, patlamaDks: 0 };
  const ort = gecerli.reduce((a, b) => a + b, 0) / gecerli.length;
  const varyans = gecerli.reduce((a, b) => a + (b - ort) * (b - ort), 0) / gecerli.length;
  const sd = Math.sqrt(varyans);
  const cv = ort > 0 ? sd / ort : 1;
  const tutarlilik = Math.max(0, Math.min(100, Math.round(100 * (1 - cv))));
  const patlamaDks = Math.round(Math.max(...gecerli));
  return { tutarlilik, patlamaDks };
}

/**
 * Resmî PGM / CTE / HSK kâtiplik barajı (3 dk'da >=90 net, <=%25 hata, <22 atlanan) ve
 * çapraz oturum telemetrisine göre Sınava Hazırlık Skoru (0..100) + Kişisel 15 Dakikalık Çalışma Planı.
 */
export function sinavHazirlikAnalizi(
  gecmis: readonly GecmisOzetGirdi[],
  telemetri: DuzenTelemetri,
  duzen: KlavyeDuzeni,
  aktifHataliKelimeSayisi: number,
  kokPrefix = '',
): SinavHazirlikRaporu {
  const ilgili = gecmis
    .filter((r) => (!r.klavye || r.klavye === duzen) && r.tur !== 'ders')
    .slice(0, 10);

  const sinavlar = ilgili.filter((r) => r.tur === 'sinav' || (Number(r.sure) || 0) >= 150);
  const baz = sinavlar.length >= 2 ? sinavlar.slice(0, 8) : ilgili.slice(0, 8);

  const ortDks = baz.length
    ? Math.round(baz.reduce((s, r) => s + (Number(r.dks) || 0), 0) / baz.length)
    : 0;
  // 3 dakikalık eşdeğer net kelime (süre 180 sn ise doğrudan net; değilse dks*3 tahmini)
  const ortNet = baz.length
    ? Math.round(
        baz.reduce((s, r) => {
          const sure = Number(r.sure) || 0;
          if (sure >= 170 && sure <= 190 && (Number(r.net) || 0) > 0) return s + Number(r.net);
          return s + (Number(r.dks) || 0) * 3;
        }, 0) / baz.length,
      )
    : 0;
  const ortDogruluk = baz.length
    ? Math.round((baz.reduce((s, r) => s + (Number(r.dogruluk) || 0), 0) / baz.length) * 10) / 10
    : 0;
  const barajGecen = baz.filter((r) => {
    const sure = Number(r.sure) || 0;
    const net3dk = sure >= 170 && sure <= 190 ? (Number(r.net) || 0) : (Number(r.dks) || 0) * 3;
    return net3dk >= 90 && (Number(r.atlanan) || 0) < 22 && (Number(r.dogruluk) || 100) >= 75;
  }).length;
  const barajGecisOrani = baz.length ? Math.round((barajGecen / baz.length) * 100) : 0;

  // Hazırlık puanı: %45 net hız (135 net = tam puan), %30 doğruluk (96% = tam puan), %25 baraj istikrarı
  const hizPuani = Math.min(45, Math.round((ortNet / 135) * 45));
  const dogrulukPuani = Math.min(30, Math.round((Math.max(0, ortDogruluk - 65) / 31) * 30));
  const istikrarPuani = Math.min(25, Math.round((barajGecisOrani / 100) * 25));
  const puan = baz.length ? Math.max(5, Math.min(100, hizPuani + dogrulukPuani + istikrarPuani)) : 0;

  let seviye = 'Ölçüm Bekleniyor';
  let aciklama = 'İlk 3 dakikalık resmî denemenizi tamamladığınızda hazırlık puanınız ve kişisel planınız oluşur.';
  let hedefSonrakiNet = 90;

  if (baz.length) {
    if (ortNet >= 170 && ortDogruluk >= 96) {
      seviye = 'Intersteno / Şampiyon (170+)';
      aciklama = 'Uluslararası yarışma temposundasınız. İmlalı ve uzun metinlerde tutarlılığı koruyun.';
      hedefSonrakiNet = 200;
    } else if (ortNet >= 140 && ortDogruluk >= 94) {
      seviye = 'Derece Seviyesi (140+)';
      aciklama = 'Türkiye geneli en yüksek komisyon sıralamaları için güçlü bir temponuz var.';
      hedefSonrakiNet = 170;
    } else if (ortNet >= 115 && barajGecisOrani >= 75) {
      seviye = 'Komisyon Rekabetçi (115+)';
      aciklama = '90 net barajının rahat üzerindesiniz; 140+ derece bandı için yavaş ikililere odaklanın.';
      hedefSonrakiNet = 140;
    } else if (ortNet >= 90 && barajGecisOrani >= 50) {
      seviye = 'Baraj Aşıldı (90+)';
      aciklama = 'Resmî 90 net barajını geçiyorsunuz; komisyon sıralamasında öne geçmek için 115+ hedefleyin.';
      hedefSonrakiNet = 115;
    } else if (ortNet >= 70) {
      seviye = 'Baraj Yakını (70–89)';
      aciklama = '90 net barajına çok yakınsınız. Doğruluğu %95+ tutup hatalı kelimeleri eritmek neti hızla yükseltir.';
      hedefSonrakiNet = 90;
    } else {
      seviye = 'Temel Gelişim (<70)';
      aciklama = 'Önce hız değil doğruluk: 10 parmak dersleri ve zayıf tuş tekrarıyla kas hafızasını oturtun.';
      hedefSonrakiNet = 90;
    }
  }

  const ustalik = tusUstalikListesi(telemetri, duzen);
  const enZayifTuslar = ustalik.slice(0, 6);
  const yavasIkililer = enYavasIkililer(telemetri, 8);

  const plan: GunlukKocAdimi[] = [];
  if (yavasIkililer.length >= 2) {
    const ilk3 = yavasIkililer.slice(0, 3).map((x) => `${x.ikili} (${x.emaMs} ms)`).join(', ');
    plan.push({
      baslik: '1. Darboğaz İkili (Bigram) Isınması',
      neden: `En yavaş harf geçişleriniz: ${ilk3}. Bu ikilileri blok hâlinde hızlandırın.`,
      sureDk: 4,
      href: `${kokPrefix}/sinav/?yontem=zayif-ikili&klavye=${duzen}&sure=180`,
      etiket: 'İkili Çalışmasını Başlat →',
    });
  } else if (enZayifTuslar.length >= 2) {
    const harfler = enZayifTuslar.slice(0, 4).map((x) => x.tus.toLocaleUpperCase('tr-TR')).join(', ');
    plan.push({
      baslik: '1. Zayıf Tuş & Adaptif Harf Isınması',
      neden: `Güven puanı en düşük tuşlarınız: ${harfler}.`,
      sureDk: 4,
      href: `${kokPrefix}/sinav/?yontem=adaptif-koc&klavye=${duzen}&sure=180`,
      etiket: 'Adaptif Koç Başlat →',
    });
  } else {
    plan.push({
      baslik: '1. Türkçe Hece & Ritim Isınması',
      neden: 'İki el arası dengeyi kurmak için yüksek frekanslı Türkçe hecelerle 3 dk ısının.',
      sureDk: 3,
      href: `${kokPrefix}/sinav/?yontem=hece&klavye=${duzen}&sure=180`,
      etiket: 'Hece Ritmi Başlat →',
    });
  }

  if (aktifHataliKelimeSayisi > 0) {
    plan.push({
      baslik: '2. Hatalı Kelime & Benzerleri Tekrarı',
      neden: `Tüm modlardan biriken ${aktifHataliKelimeSayisi} aktif hatalı kelimeniz var (%95 üstünde otomatik silinir).`,
      sureDk: 5,
      href: `${kokPrefix}/sinav/?yontem=hatali-kelimeler&klavye=${duzen}&sure=180`,
      etiket: 'Hatalı Kelimeleri Erit →',
    });
  } else {
    plan.push({
      baslik: '2. En Sık 200 Resmî Kâtiplik Kelimesi',
      neden: 'Resmî metinlerin bel kemiğini oluşturan en sık 200 kelimede refleks hızı kazanın.',
      sureDk: 5,
      href: `${kokPrefix}/sinav/?yontem=en-sik-200&klavye=${duzen}&sure=180`,
      etiket: 'Sık 200 Başlat →',
    });
  }

  plan.push({
    baslik: '3. Resmî 3 Dakika Sınav Provası',
    neden: `Güncel hedef: ${hedefSonrakiNet} net kelime, <%25 hata oranı ve <22 atlanan kelime.`,
    sureDk: 6,
    href: `${kokPrefix}/sinav/?sure=180&klavye=${duzen}&oturum=sinav`,
    etiket: '3 Dk Resmî Prova →',
  });

  return {
    puan,
    seviye,
    aciklama,
    degerlendirilenOturum: baz.length,
    ortNet,
    ortDks,
    ortDogruluk,
    barajGecisOrani,
    hedefSonrakiNet,
    enZayifTuslar,
    enYavasIkililer: yavasIkililer,
    plan,
  };
}
