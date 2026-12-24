import { digerSinavlar, tekrarYazisi } from '../lib/onparmak-tekrar';

interface MetinOge {
  ad: string;
  k: number;
  t: number;
}
interface MetinGrup {
  id: string;
  baslik: string;
  ogeler: MetinOge[];
}
interface VeriPaketi {
  gruplar: MetinGrup[];
  metinler: string[];
}

const root = document.querySelector<HTMLElement>('[data-op-arsiv-root]');
if (root) {
  const elAra = document.querySelector<HTMLInputElement>('[data-ar-ara]');
  const elSonucPanel = root.querySelector<HTMLElement>('[data-ar-sonuc-panel]');
  const elSonucSayac = root.querySelector<HTMLElement>('[data-ar-sonuc-sayac]');
  const elSonucListe = root.querySelector<HTMLElement>('[data-ar-sonuc-liste]');
  const grupEls = [...root.querySelectorAll<HTMLElement>('[data-ar-grup-id]')];

  let veri: VeriPaketi | null = null;
  let veriIstegi: Promise<VeriPaketi | null> | null = null;
  let kucukMetinler: string[] = [];

  function sinavBase(): string {
    return window.location.pathname.startsWith('/on-parmak-app') ? '/on-parmak-app/sinav/' : '/sinav/';
  }

  if (window.location.pathname.startsWith('/on-parmak-app')) {
    root.querySelectorAll<HTMLAnchorElement>('a[href^="/sinav/"], a[href^="/metin-yazdir/"]').forEach((a) => {
      const href = a.getAttribute('href')!;
      a.href = `/on-parmak-app${href}`;
    });
  }

  function veriGetir(): Promise<VeriPaketi | null> {
    if (veri) return Promise.resolve(veri);
    if (!veriIstegi) {
      veriIstegi = fetch('/veri/klavye-metinleri.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((p: VeriPaketi | null) => {
          veri = p;
          if (p) kucukMetinler = p.metinler.map((m) => m.toLocaleLowerCase('tr-TR'));
          return p;
        })
        .catch(() => null);
    }
    return veriIstegi;
  }

  function onizleme(ham: string): string {
    const t = ham.replace(/\s+/g, ' ').trim().split(' ').slice(0, 5).join(' ');
    return t.length > 42 ? `${t.slice(0, 41).trimEnd()}…` : `${t}…`;
  }

  function esc(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
  }

  function kesitOlustur(ham: string, hamKucuk: string, kelimeler: string[]): string {
    const temiz = ham.replace(/\s+/g, ' ').trim();
    const temizKucuk = hamKucuk.replace(/\s+/g, ' ').trim();
    let ilkPos = -1;
    for (const w of kelimeler) {
      const p = temizKucuk.indexOf(w);
      if (p !== -1 && (ilkPos === -1 || p < ilkPos)) ilkPos = p;
    }
    const bas = Math.max(0, ilkPos === -1 ? 0 : ilkPos - 55);
    const son = Math.min(temiz.length, bas + 180);
    let parca = esc(temiz.slice(bas, son));
    for (const w of kelimeler) {
      if (w.length < 2) continue;
      const re = new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
      parca = parca.replace(re, '<mark>$1</mark>');
    }
    return `${bas > 0 ? '…' : ''}${parca}${son < temiz.length ? '…' : ''}`;
  }

  function grupIcerikCiz(grupId: string, kap: HTMLElement, sorgu = '') {
    if (!veri) return;
    const g = veri.gruplar.find((x) => x.id === grupId);
    if (!g) return;
    const kelimeler = sorgu.trim().toLocaleLowerCase('tr-TR').split(/\s+/).filter(Boolean);
    const base = sinavBase();
    const satirlar = g.ogeler
      .map((o, i) => {
        const ham = veri!.metinler[o.t] ?? '';
        const hamKucuk = kucukMetinler[o.t] ?? ham.toLocaleLowerCase('tr-TR');
        const ad = /^Metin\s+\d+$/i.test(o.ad.trim()) ? `${i + 1} - ${onizleme(ham)}` : `${i + 1} - ${o.ad}`;
        const adKucuk = ad.toLocaleLowerCase('tr-TR');
        const eslesir = !kelimeler.length || kelimeler.every((w) => adKucuk.includes(w) || hamKucuk.includes(w));
        return { i, ad, k: o.k, eslesir };
      })
      .filter((x) => x.eslesir);

    kap.innerHTML = `
      <div class="ar-metin-grid">
        ${satirlar
          .map(
            (m) =>
              `<a class="ar-metin-link" href="${base}?grup=${encodeURIComponent(g.id)}&metin=${m.i + 1}"><span>${esc(m.ad)}</span><small title="${tekrarYazisi(g.id, m.i + 1)}">${digerSinavlar(g.id, m.i + 1).length ? `${digerSinavlar(g.id, m.i + 1).length + 1} sınavda · ` : ''}${m.k} kel.</small></a>`
          )
          .join('')}
      </div>
      <div class="ar-indir-satir">
        <button type="button" class="op-kb-btn ar-btn-kucuk" data-ar-indir="${esc(g.id)}">Grubu .txt indir</button>
      </div>
    `;

    kap.querySelector<HTMLButtonElement>('[data-ar-indir]')?.addEventListener('click', () => {
      const metinler = g.ogeler.map((o, i) => `--- METİN ${i + 1} (${o.k} kelime) ---\n${veri!.metinler[o.t] ?? ''}`);
      const icerik = [`657.com.tr — On Parmak Resmî Sınav Metinleri`, `Grup: ${g.baslik}`, '='.repeat(60), '', ...metinler].join('\n\n');
      const blob = new Blob([icerik], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `657-onparmak-${g.id}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  async function tamMetinAra(hamSorgu: string) {
    const q = hamSorgu.trim().toLocaleLowerCase('tr-TR');
    const kelimeler = q.split(/\s+/).filter(Boolean);
    if (!kelimeler.length) {
      if (elSonucPanel) elSonucPanel.hidden = true;
      grupEls.forEach((el) => {
        el.hidden = false;
      });
      return;
    }

    await veriGetir();
    if (!veri) return;

    const base = sinavBase();
    const eslesenGruplar = new Set<string>();
    const sonuclar: { grupId: string; grupAd: string; idx: number; ad: string; k: number; kesit: string }[] = [];

    for (const g of veri.gruplar) {
      const grupAdKucuk = g.baslik.toLocaleLowerCase('tr-TR');
      if (kelimeler.every((w) => grupAdKucuk.includes(w))) {
        eslesenGruplar.add(g.id);
      }
      g.ogeler.forEach((o, i) => {
        const ham = veri!.metinler[o.t] ?? '';
        const hamKucuk = kucukMetinler[o.t] ?? '';
        const baslikKucuk = `${i + 1} ${o.ad}`.toLocaleLowerCase('tr-TR');
        if (kelimeler.every((w) => hamKucuk.includes(w) || baslikKucuk.includes(w))) {
          eslesenGruplar.add(g.id);
          const ad = /^Metin\s+\d+$/i.test(o.ad.trim()) ? `${i + 1} - ${onizleme(ham)}` : `${i + 1} - ${o.ad}`;
          sonuclar.push({
            grupId: g.id,
            grupAd: g.baslik,
            idx: i,
            ad,
            k: o.k,
            kesit: kesitOlustur(ham, hamKucuk, kelimeler),
          });
        }
      });
    }

    grupEls.forEach((el) => {
      const gid = el.dataset.arGrupId || '';
      el.hidden = !eslesenGruplar.has(gid);
    });

    if (elSonucPanel && elSonucListe && elSonucSayac) {
      elSonucPanel.hidden = false;
      elSonucSayac.textContent =
        sonuclar.length > 40 ? `${sonuclar.length} metin bulundu (ilk 40)` : `${sonuclar.length} metin bulundu`;
      elSonucListe.innerHTML = sonuclar.length
        ? sonuclar
            .slice(0, 40)
            .map(
              (s) => `
              <a class="ar-sonuc-item" href="${base}?grup=${encodeURIComponent(s.grupId)}&metin=${s.idx + 1}">
                <div class="ar-sonuc-ust">
                  <strong>${esc(s.ad)}</strong>
                  <small>${esc(s.grupAd)} · ${s.k} kelime${tekrarYazisi(s.grupId, s.idx + 1) && ` · ${tekrarYazisi(s.grupId, s.idx + 1)}`} →</small>
                </div>
                <div class="ar-sonuc-ozet">${s.kesit}</div>
              </a>`
            )
            .join('')
        : '<p style="padding:14px 16px;margin:0;font-size:13.5px;color:var(--op-muted)">Aradığınız kelimeyi içeren metin bulunamadı.</p>';
    }
  }

  root.querySelectorAll<HTMLButtonElement>('[data-ar-ac]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const gid = btn.dataset.arAc || '';
      const kap = root.querySelector<HTMLElement>(`[data-ar-ic="${CSS.escape(gid)}"]`);
      if (!kap) return;
      const acilacak = kap.hidden;
      btn.setAttribute('aria-expanded', String(acilacak));
      btn.textContent = acilacak ? 'Gizle' : 'Metinleri gör';
      if (!acilacak) {
        kap.hidden = true;
        return;
      }
      kap.hidden = false;
      if (!kap.dataset.dolu) {
        kap.textContent = 'Metinler yükleniyor…';
        await veriGetir();
        grupIcerikCiz(gid, kap, elAra?.value || '');
        kap.dataset.dolu = '1';
      }
    });
  });

  let araTimer: number | null = null;
  elAra?.addEventListener('input', () => {
    if (araTimer) window.clearTimeout(araTimer);
    araTimer = window.setTimeout(() => {
      void tamMetinAra(elAra.value);
    }, 120);
  });
}
