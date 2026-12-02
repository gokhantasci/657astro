// 657.com.tr | GYS — SM-2 Aralıklı Tekrar (Spaced Repetition) Motoru (tarayıcı içi, 0 sunucu maliyeti)

export interface SrsKaydi {
  id: string;
  aralikGun: number;
  kolaylik: number;
  tekrar: number;
  dogru: number;
  yanlis: number;
  sonrakiGun: string; // YYYY-MM-DD (Europe/Istanbul)
  sonGun: string;
}

const SRS_KEY = '657:gys:srs:v1';

export function istanbulGun(ekGun = 0): string {
  const simdi = new Date(Date.now() + ekGun * 86400000);
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(simdi);
  } catch {
    return simdi.toISOString().slice(0, 10);
  }
}

export function srsDepoOku(): Record<string, SrsKaydi> {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = JSON.parse(localStorage.getItem(SRS_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

function srsDepoYaz(depo: Record<string, SrsKaydi>) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SRS_KEY, JSON.stringify(depo));
  } catch {
    /* depolama doluysa geç */
  }
}

/**
 * Sağa atma (bildim=true) -> SM-2 aralığını büyütür (1g -> 3g -> 7g -> 15g -> 30g+).
 * Sola atma (bildim=false) -> aralığı 0 güne sıfırlar (hemen tekrar kuyruğu).
 */
export function srsSonucKaydet(id: string, bildim: boolean): SrsKaydi {
  const depo = srsDepoOku();
  const bugun = istanbulGun(0);
  const mevcut = depo[id];

  let kolaylik = mevcut?.kolaylik ?? 2.3;
  let tekrar = mevcut?.tekrar ?? 0;
  let aralikGun = mevcut?.aralikGun ?? 0;
  let dogru = mevcut?.dogru ?? 0;
  let yanlis = mevcut?.yanlis ?? 0;

  if (bildim) {
    dogru += 1;
    tekrar += 1;
    if (tekrar === 1) aralikGun = 1;
    else if (tekrar === 2) aralikGun = 3;
    else aralikGun = Math.min(60, Math.round(aralikGun * kolaylik));
    kolaylik = Math.min(2.8, Number((kolaylik + 0.1).toFixed(2)));
  } else {
    yanlis += 1;
    tekrar = 0;
    aralikGun = 0;
    kolaylik = Math.max(1.3, Number((kolaylik - 0.2).toFixed(2)));
  }

  const guncel: SrsKaydi = {
    id,
    aralikGun,
    kolaylik,
    tekrar,
    dogru,
    yanlis,
    sonrakiGun: istanbulGun(aralikGun),
    sonGun: bugun,
  };
  depo[id] = guncel;
  srsDepoYaz(depo);
  return guncel;
}

export function srsGeriAl(id: string, onceki?: SrsKaydi) {
  const depo = srsDepoOku();
  if (onceki) depo[id] = onceki;
  else delete depo[id];
  srsDepoYaz(depo);
}

export function srsOzet(idler: string[]) {
  const depo = srsDepoOku();
  const bugun = istanbulGun(0);
  let bugunVadesi = 0;
  let ustalasildi = 0;
  let bugunYapilan = 0;
  let toplamKayit = 0;

  for (const id of idler) {
    const k = depo[id];
    if (!k) continue;
    toplamKayit += 1;
    if (k.sonGun === bugun) bugunYapilan += 1;
    if (k.sonrakiGun <= bugun) bugunVadesi += 1;
    if (k.tekrar >= 2 && k.aralikGun >= 3) ustalasildi += 1;
  }

  return { bugunVadesi, ustalasildi, bugunYapilan, toplamKayit };
}

/** Vadesi gelen tekrar kartlarını öne, görülmemişleri ortaya, ustalaşılanları sona alır. */
export function srsSirala<T>(liste: T[], idAl: (item: T) => string): T[] {
  const depo = srsDepoOku();
  const bugun = istanbulGun(0);
  return [...liste].sort((a, b) => {
    const ka = depo[idAl(a)];
    const kb = depo[idAl(b)];
    const pa = ka ? (ka.sonrakiGun <= bugun ? 0 : 2) : 1;
    const pb = kb ? (kb.sonrakiGun <= bugun ? 0 : 2) : 1;
    if (pa !== pb) return pa - pb;
    if (ka && kb) return ka.sonrakiGun.localeCompare(kb.sonrakiGun);
    return 0;
  });
}
