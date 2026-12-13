type Donem = {
  bugun: number;
  buHafta: number;
  buAy: number;
  buYil: number;
  toplam: number;
};

type PlatformSayacYaniti = {
  gys: Donem;
  onparmak: Donem;
  saatDilimi?: string;
};

const API = '/_657-servis/api/platform-sayac';
const ONPARMAK_YEREL_KEY = '657:onparmak:metin-istatistik';
const ONPARMAK_GECMIS_KEY = '657:onparmak:gecmis';
const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString('tr-TR') : '0');

function istanbulBugun(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function yerelOnparmakDonem(): Donem {
  const bugunStr = istanbulBugun();
  const bugunDate = new Date(`${bugunStr}T00:00:00Z`);
  const haftaGunu = (bugunDate.getUTCDay() + 6) % 7;
  const haftaBasi = new Date(bugunDate);
  haftaBasi.setUTCDate(bugunDate.getUTCDate() - haftaGunu);
  const haftaStr = haftaBasi.toISOString().slice(0, 10);
  const ayStr = bugunStr.slice(0, 8) + '01';
  const yilStr = bugunStr.slice(0, 5) + '01-01';

  let gunler: string[] = [];
  try {
    const raw = JSON.parse(localStorage.getItem(ONPARMAK_YEREL_KEY) || '[]');
    if (Array.isArray(raw) && raw.length > 0) {
      gunler = raw
        .map((k: { gun?: string }) => (typeof k?.gun === 'string' ? k.gun.slice(0, 10) : ''))
        .filter(Boolean);
    }
  } catch {
    /* geç */
  }
  if (!gunler.length) {
    try {
      const gecmis = JSON.parse(localStorage.getItem(ONPARMAK_GECMIS_KEY) || '[]');
      if (Array.isArray(gecmis)) {
        gunler = gecmis
          .map((g: { tarih?: string; t?: string }) => {
            const iso = g?.tarih || g?.t;
            if (!iso) return '';
            try {
              return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date(iso));
            } catch {
              return String(iso).slice(0, 10);
            }
          })
          .filter(Boolean);
      }
    } catch {
      /* geç */
    }
  }

  return {
    bugun: gunler.filter((g) => g === bugunStr).length,
    buHafta: gunler.filter((g) => g >= haftaStr).length,
    buAy: gunler.filter((g) => g >= ayStr).length,
    buYil: gunler.filter((g) => g >= yilStr).length,
    toplam: gunler.length,
  };
}

const sayacAnimMap = new WeakMap<HTMLElement, number>();

function animasyonluSay(el: HTMLElement, hedef: number) {
  const target = Math.max(0, Math.round(Number(hedef) || 0));
  const onceki = sayacAnimMap.get(el);
  if (onceki) cancelAnimationFrame(onceki);

  const azalt = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (azalt || target === 0) {
    el.textContent = fmt(target);
    return;
  }

  const sure = target <= 10 ? 450 : 750;
  const bas = performance.now();
  el.textContent = '0';

  const adim = (simdi: number) => {
    const p = Math.min(1, (simdi - bas) / sure);
    const eased = 1 - Math.pow(1 - p, 3);
    const deger = p >= 1 ? target : Math.round(target * eased);
    el.textContent = fmt(deger);
    if (p < 1) {
      sayacAnimMap.set(el, requestAnimationFrame(adim));
    } else {
      sayacAnimMap.delete(el);
    }
  };
  sayacAnimMap.set(el, requestAnimationFrame(adim));
}

function turUygula(tur: 'gys' | 'onparmak', d: Donem) {
  document.querySelectorAll<HTMLElement>(`[data-platform-sayac="${tur}"]`).forEach((kok) => {
    const esles: Array<[keyof Donem, string]> = [
      ['bugun', 'bugun'],
      ['buHafta', 'hafta'],
      ['buAy', 'ay'],
      ['buYil', 'yil'],
      ['toplam', 'toplam'],
    ];
    for (const [alan, attr] of esles) {
      kok.querySelectorAll<HTMLElement>(`[data-ps-${attr}]`).forEach((el) => {
        animasyonluSay(el, d[alan]);
      });
    }
  });
}

function uygula(veri: PlatformSayacYaniti) {
  for (const tur of ['gys', 'onparmak'] as const) {
    const d = veri[tur];
    if (!d) continue;
    turUygula(tur, d);
  }
}

function yerelGysDonem(): Donem {
  const bugunStr = istanbulBugun();
  const bugunDate = new Date(`${bugunStr}T00:00:00Z`);
  const haftaGunu = (bugunDate.getUTCDay() + 6) % 7;
  const haftaBasi = new Date(bugunDate);
  haftaBasi.setUTCDate(bugunDate.getUTCDate() - haftaGunu);
  const haftaStr = haftaBasi.toISOString().slice(0, 10);
  const ayStr = bugunStr.slice(0, 8) + '01';
  const yilStr = bugunStr.slice(0, 5) + '01-01';

  let bugun = 0;
  let buHafta = 0;
  let buAy = 0;
  let buYil = 0;
  let toplam = 0;

  try {
    const gunluk = JSON.parse(localStorage.getItem('657:gys:gunluk') || '{}') as Record<string, number>;
    for (const [gun, adet] of Object.entries(gunluk)) {
      const n = Number(adet) || 0;
      if (n <= 0) continue;
      toplam += n;
      if (gun === bugunStr) bugun += n;
      if (gun >= haftaStr) buHafta += n;
      if (gun >= ayStr) buAy += n;
      if (gun >= yilStr) buYil += n;
    }
  } catch {
    /* geç */
  }
  if (toplam === 0) {
    try {
      const durum = JSON.parse(localStorage.getItem('657:gys:durum') || '{}') as { toplamCozulen?: number };
      toplam = Number(durum?.toplamCozulen) || 0;
      if (toplam > 0 && bugun === 0) {
        const ux = JSON.parse(localStorage.getItem('657:gys-ux:v1') || '{}') as { gun?: string; bugun?: number };
        if (ux?.gun === bugunStr && Number(ux?.bugun) > 0) {
          bugun = Number(ux.bugun);
          buHafta = Math.max(buHafta, bugun);
          buAy = Math.max(buAy, bugun);
          buYil = Math.max(buYil, bugun);
        } else {
          buHafta = Math.max(buHafta, toplam);
          buAy = Math.max(buAy, toplam);
          buYil = Math.max(buYil, toplam);
        }
      }
    } catch {
      /* geç */
    }
  }
  return { bugun, buHafta, buAy, buYil, toplam };
}

function yerelYedekUygula() {
  if (document.querySelector('[data-platform-sayac="onparmak"]')) {
    turUygula('onparmak', yerelOnparmakDonem());
  }
  if (document.querySelector('[data-platform-sayac="gys"]')) {
    turUygula('gys', yerelGysDonem());
  }
}

export async function platformSayacYenile(): Promise<void> {
  if (typeof document === 'undefined' || !document.querySelector('[data-platform-sayac]')) return;
  try {
    const r = await fetch(API, { cache: 'no-store', priority: 'low', signal: AbortSignal.timeout(8000) });
    if (!r.ok) {
      yerelYedekUygula();
      return;
    }
    const veri = (await r.json()) as PlatformSayacYaniti;
    uygula(veri);
  } catch {
    yerelYedekUygula();
  }
}

if (typeof window !== 'undefined' && document.querySelector('[data-platform-sayac]')) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => void platformSayacYenile(), { once: true });
  } else {
    void platformSayacYenile();
  }
  setInterval(() => {
    if (!document.hidden) void platformSayacYenile();
  }, 60000);
}
