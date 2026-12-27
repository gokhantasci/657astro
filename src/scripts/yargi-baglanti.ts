// Yargı haritasının üstündeki bağlantı katmanı. Yakınlığa göre üç düzey çizer:
// 0 ağır ceza merkezi → BAM, 1 ağır ceza yargı çevreleri, 2 ilçe → adliye → ağır ceza.
// İdari katmanda il → idare/vergi mahkemesi → BİM.
export type Nokta = [number, number];
export interface BaglantiIlce {
  id: string; ad: string; has_adliye: boolean; durum?: string | null; teskilat?: string | null;
  bagli_acm?: string | null; bagli_adliye?: string | null;
}
export interface BaglantiVerisi {
  acmMerkezleri: { ad: string; plaka: string; bam: string; ilce?: string; nokta: Nokta }[];
  iller: Record<string, { ad: string; bam: string; bamColor: string; bim: string; bimColor: string; merkez: Nokta; idare_mahkemesi: string; vergi_mahkemesi: string; ilceler: BaglantiIlce[] }>;
}
export interface Durum {
  viewBox: number[]; katman: 'bam' | 'bim'; plaka: string | null; ilce: string | null;
  bolge: Set<string> | null; duzey: number | null;
}

const NS = 'http://www.w3.org/2000/svg';
export const RENK_SAYISI = 18;
const tr = (s: string) => s.toLocaleLowerCase('tr-TR').replace(/\s*\([^)]*\)$/, '').replace(/â/g, 'a').replace(/î/g, 'i');

/** En büyük parçanın alan ağırlık merkezi. */
function merkez(d: string): Nokta {
  let sonuc: Nokta = [0, 0], enBuyuk = -1;
  for (const parca of d.split(/(?=M)/)) {
    const n = (parca.match(/-?[\d.]+[ ,]-?[\d.]+/g) ?? []).map(s => s.split(/[ ,]/).map(Number));
    if (!n.length) continue;
    let alan = 0, x = 0, y = 0;
    for (let k = 0; k < n.length; k++) {
      const a = n[k], b = n[(k + 1) % n.length], c = a[0] * b[1] - b[0] * a[1];
      alan += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c;
    }
    if (Math.abs(alan) > enBuyuk) { enBuyuk = Math.abs(alan); sonuc = alan ? [x / (3 * alan), y / (3 * alan)] : [n[0][0], n[0][1]]; }
  }
  return sonuc;
}

export function baglantiKatmani(svg: SVGSVGElement, data: BaglantiVerisi) {
  const g = document.createElementNS(NS, 'g');
  g.id = 'yargi-baglanti';
  svg.appendChild(g);

  const yollar = new Map<string, SVGElement>();
  const noktalar = new Map<string, Nokta>();
  svg.querySelectorAll<SVGElement>('.yargi-ilce').forEach(el => {
    const id = el.id.replace(/^ilce-/, '');
    yollar.set(id, el);
    noktalar.set(id, merkez([...el.querySelectorAll('path')].map(p => p.getAttribute('d')).join(' ')));
  });
  const acmNokta = (a: BaglantiVerisi['acmMerkezleri'][number]) => (a.ilce && noktalar.get(a.ilce)) || a.nokta;
  const acmler = new Map(data.acmMerkezleri.map((a, i) => [a.ad, { ...a, p: acmNokta(a), renk: `var(--color-yargi-${(i * 7) % RENK_SAYISI + 1})` }]));
  const bamlar = new Map<string, Nokta>();
  for (const a of acmler.values()) if (!bamlar.has(a.bam)) bamlar.set(a.bam, acmler.get(a.bam.replace(/ BAM$/, ''))?.p ?? a.p);
  const ilceler = Object.entries(data.iller).flatMap(([plaka, il]) => il.ilceler.map(d => ({ ...d, plaka, il: il.ad, p: noktalar.get(d.id) ?? il.merkez })));
  const idareIli = (ad: string) => Object.values(data.iller).find(i => ad === `${i.ad} İdare Mahkemesi` || ad === `${i.ad} Vergi Mahkemesi`);

  return function ciz(s: Durum) {
    const [vx, vy, vw, vh] = s.viewBox;
    const kutu = svg.getBoundingClientRect();
    const u = Math.max(vw / (kutu.width || 1), vh / (kutu.height || 1));
    const k = 1436 / vw;
    const z = s.duzey ?? (s.plaka ? 2 : k < 1.8 ? 0 : k < 3.6 ? 1 : 2);
    // Kutunun oranı görünüm kutusundan farklıysa çizimin daha geniş bir alanı görünür.
    const gw = Math.max(vw, kutu.width * u), gh = Math.max(vh, kutu.height * u), gx = vx - (gw - vw) / 2, gy = vy - (gh - vh) / 2;
    const gorunur = (p: Nokta) => p[0] > gx - gw * .1 && p[0] < gx + gw * 1.1 && p[1] > gy - gh * .1 && p[1] < gy + gh * 1.1;
    g.textContent = '';
    g.dataset.duzey = String(z);
    const el = (tag: string, ozellik: Record<string, string | number>) => {
      const e = document.createElementNS(NS, tag);
      for (const [a, v] of Object.entries(ozellik)) e.setAttribute(a, String(v));
      g.appendChild(e);
      return e;
    };
    const egri = (a: Nokta, b: Nokta, tur: string, renk: string, kalinlik: number, ek: Record<string, string | number> = {}, bukum = .15) => {
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < .5) return;
      const dx = b[0] - a[0], dy = b[1] - a[1];
      el('path', { d: `M${a[0]},${a[1]}Q${(a[0] + b[0]) / 2 - dy * bukum},${(a[1] + b[1]) / 2 + dx * bukum} ${b[0]},${b[1]}`, 'data-tur': tur, class: 'yargi-bag', stroke: renk, 'stroke-width': kalinlik, ...ek });
    };
    const etiket: { p: Nokta; t: string; px: number; onem: number; dy: number }[] = [];
    const nokta = (tag: string, p: Nokta, boy: number, ozellik: Record<string, string | number>) => tag === 'rect'
      ? el('rect', { x: p[0] - boy * u, y: p[1] - boy * u, width: 2 * boy * u, height: 2 * boy * u, class: 'yargi-dugum', ...ozellik })
      : el('circle', { cx: p[0], cy: p[1], r: boy * u, class: 'yargi-dugum', ...ozellik });

    // İlçe boyaları: orta ve yakın düzeyde ağır ceza çevresine göre.
    for (const d of ilceler) {
      const yol = yollar.get(d.id);
      if (!yol) continue;
      const acm = acmler.get(d.bagli_acm ?? '');
      const acik = s.katman === 'bam' && z > 0 && !!acm;
      yol.classList.toggle('yargi-ilce--cevre', acik);
      if (acik) {
        yol.style.setProperty('--cevre', acm.renk);
        yol.style.setProperty('--cevre-guc', !s.plaka || d.plaka === s.plaka || acm.plaka === s.plaka ? '38%' : '10%');
      }
    }

    if (s.katman === 'bim') {
      const bimMerkez = (ad: string) => Object.values(data.iller).find(i => ad === `${i.ad} BİM`)?.merkez;
      const cizilenBim = new Set<string>();
      for (const [plaka, il] of Object.entries(data.iller)) {
        const b = bimMerkez(il.bim);
        if (!b) continue;
        const secili = s.plaka === plaka;
        const sonuk = (s.plaka && !secili) || (s.bolge && !s.bolge.has(plaka));
        egri(il.merkez, b, 'il-bim', il.bimColor, secili ? 3 : 1.2, { 'stroke-opacity': sonuk ? .12 : .85 });
        for (const [mahkeme, kesik] of [[il.idare_mahkemesi, ''], [il.vergi_mahkemesi, '2 3']] as const) {
          const m = idareIli(mahkeme);
          if (m && m !== il && !(kesik && mahkeme.replace('Vergi', 'İdare') === il.idare_mahkemesi)) egri(il.merkez, m.merkez, 'il-idare', 'var(--color-accent)', secili ? 3 : 1.6, { 'stroke-opacity': sonuk ? .15 : 1, ...(kesik ? { 'stroke-dasharray': kesik } : {}) }, .14);
        }
        if (z > 0 && gorunur(il.merkez)) { nokta('circle', il.merkez, 3.5, { fill: 'var(--color-ink)' }); etiket.push({ p: il.merkez, t: il.ad, px: 12, onem: secili ? 6 : 2, dy: 15 }); }
        if (!cizilenBim.has(il.bim)) {
          cizilenBim.add(il.bim);
          nokta('circle', b, 7, { fill: 'none', stroke: il.bimColor, 'stroke-width': 3 });
          etiket.push({ p: b, t: il.bim, px: 13, onem: 5, dy: -12 });
        }
      }
    } else {
      if (z < 2) {
        for (const a of acmler.values()) {
          const b = bamlar.get(a.bam)!;
          const secili = s.plaka === a.plaka;
          const sonuk = (s.plaka && !secili) || (s.bolge && !s.bolge.has(a.plaka));
          egri(a.p, b, 'acm-bam', data.iller[a.plaka].bamColor, secili ? 2.6 : z ? .8 : 1.2, { 'stroke-opacity': sonuk ? .12 : z ? .45 : .9 });
        }
        // İl dışındaki ağır cezaya bağlı ilçeler
        for (const d of ilceler) {
          const a = acmler.get(d.bagli_acm ?? '');
          if (a && a.plaka !== d.plaka) egri(d.p, a.p, 'il-disi', 'var(--color-accent)', 2.2, { 'stroke-dasharray': '6 4' }, .3);
        }
      } else {
        for (const d of ilceler) {
          const a = acmler.get(d.bagli_acm ?? '');
          if (!a || (!gorunur(d.p) && !gorunur(a.p))) continue;
          const odak = s.ilce === d.id;
          const ilgili = !s.plaka || d.plaka === s.plaka || a.plaka === s.plaka;
          const guc = s.ilce ? (odak ? 1 : .15) : ilgili ? .95 : .25;
          const renk = a.plaka !== d.plaka ? 'var(--color-accent)' : 'var(--color-ink)';
          const ozet = { 'data-ilce': d.id, 'data-acm': a.ad, 'stroke-opacity': guc };
          let bas = d.p;
          if (!d.has_adliye) {
            const ust = ilceler.find(x => x.has_adliye && x.plaka === d.plaka && tr(x.ad) === tr(d.bagli_adliye ?? ''))
              ?? ilceler.find(x => x.has_adliye && tr(x.ad) === tr(d.bagli_adliye ?? ''));
            if (ust) {
              egri(d.p, ust.p, 'ilce-adliye', renk, odak ? 3 : 1.1, { ...ozet, 'stroke-dasharray': '2 3' }, .12);
              if (!odak) continue;
              bas = ust.p;
            }
          }
          egri(bas, a.p, 'ilce-acm', renk, odak ? 3.4 : a.plaka !== d.plaka ? 2.2 : 1.3, ozet, .1);
        }
        if (s.plaka) for (const a of acmler.values()) if (a.plaka === s.plaka) egri(a.p, bamlar.get(a.bam)!, 'acm-bam', data.iller[a.plaka].bamColor, 4, { 'stroke-opacity': .8 }, .08);
        for (const d of ilceler) {
          if (!gorunur(d.p) || (d.has_adliye && d.teskilat === 'ACM')) continue;
          nokta('circle', d.p, d.has_adliye ? 4 : 2.6, { fill: d.has_adliye ? 'var(--color-ink)' : 'var(--color-paper-2)', stroke: d.has_adliye ? 'var(--color-paper-2)' : 'var(--color-muted)', 'stroke-width': 1.2 });
          if (!s.plaka || d.plaka === s.plaka || acmler.get(d.bagli_acm ?? '')?.plaka === s.plaka) etiket.push({ p: d.p, t: d.ad, px: d.has_adliye ? 12 : 11, onem: (d.has_adliye ? 3 : 1) + (d.plaka === s.plaka ? .5 : 0), dy: 15 });
        }
      }
      for (const a of acmler.values()) {
        if (!gorunur(a.p)) continue;
        nokta('rect', a.p, z === 0 ? 3 : z === 1 ? 4.5 : 7, { fill: a.renk, stroke: 'var(--color-ink)', 'stroke-width': z ? 1.5 : .8 });
        if (z && (!s.plaka || a.plaka === s.plaka || data.iller[s.plaka].ilceler.some(d => d.bagli_acm === a.ad))) etiket.push({ p: a.p, t: z === 2 ? `${a.ad} ACM` : a.ad, px: z === 2 ? 13 : 12, onem: a.plaka === s.plaka ? 4.5 : 4, dy: 20 });
      }
      for (const [ad, p] of bamlar) {
        const a = [...acmler.values()].find(x => x.bam === ad)!;
        nokta('circle', p, z === 0 ? 8 : 6, { fill: 'none', stroke: data.iller[a.plaka].bamColor, 'stroke-width': 3 });
        if (z < 2) etiket.push({ p, t: `${ad.replace(/ BAM$/, '')} BAM`, px: 13, onem: 5, dy: -12 });
      }
    }

    // Çakışan etiketler önem sırasına göre elenir.
    const dolu: number[][] = [];
    for (const e of etiket.filter(e => gorunur(e.p)).sort((a, b) => b.onem - a.onem)) {
      const w = e.t.length * e.px * .57 * u, h = e.px * u, x = e.p[0] - w / 2, y = e.p[1] + e.dy * u - h;
      if (dolu.some(q => x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + h > q[1])) continue;
      dolu.push([x, y, w, h]);
      el('text', { x: e.p[0], y: e.p[1] + e.dy * u, 'font-size': e.px * u, 'stroke-width': 3 * u, class: 'yargi-etiket' }).textContent = e.t;
    }
  };
}
