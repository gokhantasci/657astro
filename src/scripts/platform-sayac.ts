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
  onparmakGunluk?: Record<string, number>;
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

let onparmakGunlukMap: Record<string, number> = {};
let duelloGunlukMap: Record<string, number> = {};

function yerelOnparmakGunlukMap(): Record<string, number> {
  const map: Record<string, number> = {};
  try {
    const raw = JSON.parse(localStorage.getItem(ONPARMAK_YEREL_KEY) || '[]');
    if (Array.isArray(raw)) {
      for (const k of raw) {
        const g = typeof k?.gun === 'string' ? k.gun.slice(0, 10) : '';
        if (g) map[g] = (map[g] || 0) + 1;
      }
    }
  } catch {
    /* geç */
  }
  return map;
}

function tarihEkle(iso: string, deltaGun: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaGun);
  return d.toISOString().slice(0, 10);
}

function seviyeHesapla(val: number, max: number): number {
  if (val <= 0 || max <= 0) return 0;
  const r = val / max;
  if (r <= 0.25) return 1;
  if (r <= 0.5) return 2;
  if (r <= 0.75) return 3;
  return 4;
}

function seriHesapla(map: Record<string, number>, bugun: string): number {
  let streak = 0;
  let cur = (map[bugun] || 0) > 0 ? bugun : tarihEkle(bugun, -1);
  while ((map[cur] || 0) > 0) {
    streak++;
    cur = tarihEkle(cur, -1);
  }
  return streak;
}

const AYLAR_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

function formatTrTarih(iso: string): string {
  const [y, m, d] = iso.split('-');
  return d && m && y ? `${d}/${m}/${y}` : iso;
}

function renderHeatmap(scope: string) {
  const host = document.getElementById('opSayacHeatmap');
  if (!host) return;
  const isDuello = scope === 'duello';
  const source = isDuello
    ? duelloGunlukMap
    : (Object.keys(onparmakGunlukMap).length ? onparmakGunlukMap : yerelOnparmakGunlukMap());
  const birim = isDuello ? 'düello' : 'yazılan metin';
  const bugun = istanbulBugun();

  let startIso = bugun;
  let endIso = bugun;
  let baslik = 'Yazım takvimi';
  let stripMode = false;

  if (scope === 'bugun') {
    baslik = 'Son 14 gün · Bugün';
    startIso = tarihEkle(bugun, -13);
    stripMode = true;
  } else if (scope === 'hafta') {
    baslik = 'Bu hafta (Pzt–Paz)';
    const wd = (new Date(`${bugun}T00:00:00Z`).getUTCDay() + 6) % 7;
    startIso = tarihEkle(bugun, -wd);
    endIso = tarihEkle(startIso, 6);
    stripMode = true;
  } else if (scope === 'ay') {
    baslik = `${AYLAR_KISA[Number(bugun.slice(5, 7)) - 1]} ${bugun.slice(0, 4)} · Bu ay`;
    startIso = `${bugun.slice(0, 8)}01`;
    const nextMonth = new Date(`${startIso}T00:00:00Z`);
    nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
    nextMonth.setUTCDate(0);
    endIso = nextMonth.toISOString().slice(0, 10);
  } else if (scope === 'duello') {
    baslik = 'Düello takvimi (son 90 gün)';
    startIso = tarihEkle(bugun, -89);
  } else if (scope === 'yil') {
    baslik = `${bugun.slice(0, 4)} yılı yazım takvimi`;
    startIso = `${bugun.slice(0, 4)}-01-01`;
  } else {
    baslik = 'Yıllık yazım takvimi (son 52 hafta)';
    startIso = tarihEkle(bugun, -364);
  }

  const days: string[] = [];
  for (let d = startIso; d <= endIso; d = tarihEkle(d, 1)) days.push(d);
  const vals = days.map((d) => source[d] || 0);
  const max = Math.max(0, ...vals);
  const activeDays = vals.filter((v) => v > 0).length;
  const totalCount = vals.reduce((a, b) => a + b, 0);
  const streak = seriHesapla(source, bugun);

  if (stripMode) {
    const cells = days.map((d) => {
      const v = source[d] || 0;
      const lvl = seviyeHesapla(v, max);
      const gunNo = d.slice(8, 10);
      return `<div class="op-hm-cell" data-lvl="${lvl}" data-date="${d}" data-val="${v}" title="${formatTrTarih(d)}: ${fmt(v)} ${birim}">${gunNo}</div>`;
    }).join('');
    host.innerHTML = `
      <div class="op-hm-head">
        <span class="op-hm-title">${baslik}</span>
        <span class="op-hm-summary"><strong>${activeDays}</strong> aktif gün · <strong>${fmt(totalCount)}</strong> ${birim} · <strong>${streak}</strong> gün seri</span>
      </div>
      <div class="op-hm-grid op-hm-grid--strip">${cells}</div>
      <div class="op-hm-foot">
        <span class="op-hm-hoverinfo" data-hm-info>Detay için karelerin üzerine gelin</span>
        <span class="op-hm-legend">Az <span class="op-hm-cell" data-lvl="0"></span><span class="op-hm-cell" data-lvl="1"></span><span class="op-hm-cell" data-lvl="2"></span><span class="op-hm-cell" data-lvl="3"></span><span class="op-hm-cell" data-lvl="4"></span> Çok · İstanbul (GMT+3)</span>
      </div>`;
  } else {
    const firstWd = (new Date(`${startIso}T00:00:00Z`).getUTCDay() + 6) % 7;
    const padded: Array<string | null> = [...Array(firstWd).fill(null), ...days];
    const colCount = Math.ceil(padded.length / 7);
    const monthLabels: string[] = [];
    let lastM = -1;
    let lastLabelCol = -4;
    for (let c = 0; c < colCount; c++) {
      const firstDay = padded.slice(c * 7, c * 7 + 7).find(Boolean);
      const m = firstDay ? Number(firstDay.slice(5, 7)) - 1 : -1;
      if (m >= 0 && m !== lastM) {
        if (c - lastLabelCol >= 3) {
          monthLabels.push(`<span>${AYLAR_KISA[m]}</span>`);
          lastLabelCol = c;
        } else {
          monthLabels.push('<span></span>');
        }
        lastM = m;
      } else {
        monthLabels.push('<span></span>');
      }
    }
    const cells = padded.map((d) => {
      if (!d) return '<div class="op-hm-cell" data-empty="1"></div>';
      const v = source[d] || 0;
      const lvl = seviyeHesapla(v, max);
      return `<div class="op-hm-cell" data-lvl="${lvl}" data-date="${d}" data-val="${v}" title="${formatTrTarih(d)}: ${fmt(v)} ${birim}"></div>`;
    }).join('');
    host.innerHTML = `
      <div class="op-hm-head">
        <span class="op-hm-title">${baslik}</span>
        <span class="op-hm-summary"><strong>${activeDays}</strong> aktif gün · <strong>${fmt(totalCount)}</strong> ${birim} · <strong>${streak}</strong> gün seri</span>
      </div>
      <div class="op-hm-scroll">
        <div class="op-hm-months" style="grid-template-columns:repeat(${colCount},12px)">${monthLabels.join('')}</div>
        <div class="op-hm-body">
          <div class="op-hm-days" aria-hidden="true"><span>Pzt</span><span></span><span>Çar</span><span></span><span>Cum</span><span></span><span>Paz</span></div>
          <div class="op-hm-grid">${cells}</div>
        </div>
      </div>
      <div class="op-hm-foot">
        <span class="op-hm-hoverinfo" data-hm-info>Detay için karelerin üzerine gelin</span>
        <span class="op-hm-legend">Az <span class="op-hm-cell" data-lvl="0"></span><span class="op-hm-cell" data-lvl="1"></span><span class="op-hm-cell" data-lvl="2"></span><span class="op-hm-cell" data-lvl="3"></span><span class="op-hm-cell" data-lvl="4"></span> Çok · İstanbul (GMT+3)</span>
      </div>`;
  }
  const infoEl = host.querySelector<HTMLElement>('[data-hm-info]');
  host.querySelectorAll<HTMLElement>('.op-hm-cell[data-date]').forEach((cell) => {
    cell.addEventListener('mouseenter', () => {
      if (infoEl) infoEl.textContent = `${formatTrTarih(cell.dataset.date || '')}: ${fmt(Number(cell.dataset.val || 0))} ${birim}`;
    });
  });
}

function initHeatmapHover() {
  const wrap = document.getElementById('opSayacWrap');
  const pop = document.getElementById('opSayacHeatmap');
  if (!wrap || !pop) return;
  let hideTimer = 0;
  let activeScope = '';

  const show = (scope: string) => {
    clearTimeout(hideTimer);
    activeScope = scope;
    wrap.querySelectorAll<HTMLElement>('[data-heatmap-scope]').forEach((el) => {
      el.dataset.hmActive = el.dataset.heatmapScope === scope ? '1' : '0';
    });
    renderHeatmap(scope);
    pop.hidden = false;
  };
  const scheduleHide = () => {
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      pop.hidden = true;
      activeScope = '';
      wrap.querySelectorAll<HTMLElement>('[data-heatmap-scope]').forEach((el) => { el.dataset.hmActive = '0'; });
    }, 140);
  };

  wrap.querySelectorAll<HTMLElement>('[data-heatmap-scope]').forEach((card) => {
    const scope = card.dataset.heatmapScope || 'toplam';
    card.addEventListener('mouseenter', () => show(scope));
    card.addEventListener('focusin', () => show(scope));
    card.addEventListener('click', () => {
      if (!pop.hidden && activeScope === scope) scheduleHide();
      else show(scope);
    });
  });
  wrap.addEventListener('mouseleave', scheduleHide);
  wrap.addEventListener('focusout', (e) => {
    if (!wrap.contains(e.relatedTarget as Node | null)) scheduleHide();
  });
  pop.addEventListener('mouseenter', () => clearTimeout(hideTimer));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !pop.hidden) { pop.hidden = true; activeScope = ''; }
  });
  window.addEventListener('657:duello-stats', (ev: Event) => {
    const detail = (ev as CustomEvent<{ gunluk?: Record<string, number> }>).detail;
    if (detail?.gunluk && typeof detail.gunluk === 'object') {
      duelloGunlukMap = detail.gunluk;
      if (!pop.hidden && activeScope === 'duello') renderHeatmap('duello');
    }
  });
}

function uygula(veri: PlatformSayacYaniti) {
  if (veri.onparmakGunluk && typeof veri.onparmakGunluk === 'object') {
    onparmakGunlukMap = veri.onparmakGunluk;
  }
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
    const yerel = yerelGysDonem();
    if (yerel.toplam > 0) {
      turUygula('gys', yerel);
    } else {
      document.querySelectorAll<HTMLElement>('[data-platform-sayac="gys"] [data-ps-bugun], [data-platform-sayac="gys"] [data-ps-hafta], [data-platform-sayac="gys"] [data-ps-ay], [data-platform-sayac="gys"] [data-ps-yil], [data-platform-sayac="gys"] [data-ps-toplam]')
        .forEach((el) => {
          el.textContent = 'Bilinmiyor';
        });
    }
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
  initHeatmapHover();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => void platformSayacYenile(), { once: true });
  } else {
    void platformSayacYenile();
  }
  setInterval(() => {
    if (!document.hidden) void platformSayacYenile();
  }, 60000);
}
