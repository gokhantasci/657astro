import { tercihKaydet, tercihOku, zayifTuslarV2Oku } from '../lib/onparmak-depo';
import { hataliKelimeDepoOku } from '../lib/klavye-hatali-kelimeler';
import { enYavasIkililer, telemetriOku } from '../lib/onparmak-telemetri';
import type { KlavyeDuzeni } from '../lib/klavye-analiz';

const root = document.querySelector<HTMLElement>('[data-op-egzersiz-root]');
if (root) {
  let duzen: KlavyeDuzeni = tercihOku().klavye;
  const elDuzenBtns = [...document.querySelectorAll<HTMLButtonElement>('[data-ex-kb]')];
  const elAnalizPanel = root.querySelector<HTMLElement>('[data-ex-analiz-panel]');
  const elAnaliz = root.querySelector<HTMLElement>('[data-ex-analiz]');
  const elLinks = [...root.querySelectorAll<HTMLAnchorElement>('[data-ex-link]')];

  function guncelle() {
    elDuzenBtns.forEach((b) => {
      const aktif = b.dataset.exKb === duzen;
      b.setAttribute('aria-pressed', String(aktif));
    });

    const zayifMap = typeof localStorage !== 'undefined' ? zayifTuslarV2Oku(localStorage, duzen) : {};
    const zayifListe = Object.entries(zayifMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const hataliDepo = typeof localStorage !== 'undefined' ? hataliKelimeDepoOku(localStorage) : { aktif: {}, ustalasilanlar: [] };
    const hataliAdet = Object.keys(hataliDepo.aktif).length;
    const yavasIkililer = typeof localStorage !== 'undefined'
      ? enYavasIkililer(telemetriOku(localStorage, duzen), 5)
      : [];

    const veriVar = zayifListe.length > 0 || hataliAdet > 0 || yavasIkililer.length > 0;
    if (elAnalizPanel) elAnalizPanel.hidden = !veriVar;
    if (elAnaliz && veriVar) {
      elAnaliz.innerHTML = `<div style="display:grid;gap:8px">
        ${zayifListe.length || hataliAdet ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <span style="font-size:13px;color:var(--op-muted)">Öncelikli zayıf tuşlar (${duzen.toUpperCase()}):</span>
          ${zayifListe.map(([t, s]) => `<span class="op-egz-rozet">${t.toLocaleUpperCase('tr-TR')} · ${s} hata</span>`).join('')}
          ${hataliAdet ? `<span class="op-egz-rozet">${hataliAdet} aktif hatalı kelime</span>` : ''}
        </div>` : ''}
        ${yavasIkililer.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <span style="font-size:13px;color:var(--op-muted)">En yavaş ikililer (Bigram):</span>
          ${yavasIkililer.map((ik) => `<span class="op-egz-rozet">${ik.ikili.toLocaleUpperCase('tr-TR')} · ${ik.emaMs} ms</span>`).join('')}
        </div>` : ''}
      </div>`;
    }

    const prefix = window.location.pathname.startsWith('/on-parmak-app') ? '/on-parmak-app' : '';
    elLinks.forEach((a) => {
      const base = a.dataset.exBase || '/sinav/';
      const url = new URL(prefix + base, location.origin);
      url.searchParams.set('klavye', duzen);
      if (base.startsWith('/sinav/')) {
        url.searchParams.set('egzersiz', '1');
        url.searchParams.set('oturum', 'calisma');
      }
      a.href = url.href;
    });
  }

  elDuzenBtns.forEach((b) =>
    b.addEventListener('click', () => {
      duzen = (b.dataset.exKb as KlavyeDuzeni) || 'f';
      tercihKaydet({ klavye: duzen });
      guncelle();
    })
  );

  guncelle();
}
