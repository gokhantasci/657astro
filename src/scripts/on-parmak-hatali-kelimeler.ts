import {
  benzerKelimeleriBul,
  hataliKelimeDepoOku,
  hataliKelimeDepoYaz,
  type HataliKelimeDepo,
} from '../lib/klavye-hatali-kelimeler';
import { zayifTuslarV2Oku } from '../lib/onparmak-depo';

const root = document.querySelector<HTMLElement>('[data-op-hk-root]');
if (root) {
  const elAra = root.querySelector<HTMLInputElement>('[data-hk-ara]')!;
  const elSira = root.querySelector<HTMLSelectElement>('[data-hk-sira]')!;
  const elCalis = root.querySelector<HTMLAnchorElement>('[data-hk-calis]');
  const elTemizle = root.querySelector<HTMLButtonElement>('[data-hk-temizle]');
  const elOzet = root.querySelector<HTMLElement>('[data-hk-ozet]')!;
  const elAktifAdet = root.querySelector<HTMLElement>('[data-hk-aktif-adet]')!;
  const elAktifListe = root.querySelector<HTMLElement>('[data-hk-aktif-liste]')!;
  const elUstaKart = root.querySelector<HTMLElement>('[data-hk-usta-kart]')!;
  const elUstaAdet = root.querySelector<HTMLElement>('[data-hk-usta-adet]')!;
  const elUstaListe = root.querySelector<HTMLElement>('[data-hk-usta-liste]')!;

  let sozluk: string[] = [];

  const esc = (v: unknown) =>
    String(v ?? '').replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c)
    );

  if (elCalis && window.location.pathname.startsWith('/on-parmak-app')) {
    elCalis.href = '/on-parmak-app/sinav/?yontem=hatali-kelimeler';
  }

  function ciz() {
    const depo: HataliKelimeDepo = hataliKelimeDepoOku(localStorage);
    const q = elAra.value.trim().toLocaleLowerCase('tr-TR');
    const sira = elSira.value;

    let aktifler = Object.values(depo.aktif);
    if (q) aktifler = aktifler.filter((k) => k.kelime.toLocaleLowerCase('tr-TR').includes(q));

    aktifler.sort((a, b) => {
      if (sira === 'alfabetik') return a.kelime.localeCompare(b.kelime, 'tr-TR');
      if (sira === 'oran') {
        const oa = a.tekrarToplam ? a.tekrarDogru / a.tekrarToplam : 0;
        const ob = b.tekrarToplam ? b.tekrarDogru / b.tekrarToplam : 0;
        return oa - ob || b.hataSayisi - a.hataSayisi;
      }
      return b.hataSayisi - a.hataSayisi || a.tekrarDogru - b.tekrarDogru;
    });

    const toplamAktif = Object.keys(depo.aktif).length;
    const toplamHata = Object.values(depo.aktif).reduce((s, k) => s + k.hataSayisi, 0);
    const zayifBirlesik: Record<string, number> = {};
    for (const kb of ['f', 'q', 'e'] as const) {
      for (const [tus, sayi] of Object.entries(zayifTuslarV2Oku(localStorage, kb))) {
        zayifBirlesik[tus] = (zayifBirlesik[tus] || 0) + sayi;
      }
    }
    const zayifTop = Object.entries(zayifBirlesik).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const zayifHtml = zayifTop.length
      ? `<div class="hk-stat" style="grid-column:1/-1"><small>En Çok Hata Yapılan Tuşlar (Tüm Modlar)</small><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${zayifTop.map(([t, n]) => `<span class="hk-usta-chip">${esc(t.toLocaleUpperCase('tr-TR'))} · ${n}</span>`).join('')}</div></div>`
      : '';
    elOzet.innerHTML = `
      <div class="hk-stat"><small>Aktif Hatalı Kelime</small><strong>${toplamAktif}</strong></div>
      <div class="hk-stat"><small>Toplam Hata Kaydı</small><strong>${toplamHata}</strong></div>
      <div class="hk-stat"><small>Ustalaşılan (%95+)</small><strong>${depo.ustalasilanlar.length}</strong></div>
      ${zayifHtml}`;

    elAktifAdet.textContent = `${aktifler.length} kelime`;
    if (elCalis) elCalis.hidden = toplamAktif === 0;

    if (!aktifler.length) {
      elAktifListe.innerHTML =
        '<p style="margin:0;color:var(--op-muted);font-size:13.5px">Aktif hatalı kelime bulunmuyor. Klavye sınavı veya çalışma yaptıkça yanlış yazdığınız kelimeler otomatik olarak burada toplanır.</p>';
    } else {
      elAktifListe.innerHTML = `<div class="hk-grid">${aktifler
        .map((k) => {
          const oran = k.tekrarToplam > 0 ? Math.round((k.tekrarDogru / k.tekrarToplam) * 100) : 0;
          const benzer = sozluk.length ? benzerKelimeleriBul(k.kelime, sozluk, 0.6, 8) : [];
          const tarih = k.sonHata
            ? new Date(k.sonHata).toLocaleDateString('en-GB', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric' })
            : '';
          return `<article class="hk-kart">
            <div class="hk-kart__ust">
              <strong>${esc(k.kelime)}</strong>
              <span class="hk-kart__meta"><span>${k.hataSayisi} hata</span><span>Tekrar: ${k.tekrarDogru}/${k.tekrarToplam} (%${oran})</span></span>
            </div>
            <div class="hk-kart__benzer">
              <span style="color:var(--op-muted)">Benzer (≥%60):</span>
              ${benzer.length ? esc(benzer.join(', ')) : '<span style="color:var(--op-muted)">Sözlük yükleniyor…</span>'}
            </div>
            <div class="hk-kart__alt">
              <span>${tarih ? `Son hata: ${esc(tarih)}` : ''}</span>
              <button type="button" class="btn btn--quiet btn--kucuk" data-hk-cikar="${esc(k.kelime)}">Listeden çıkar</button>
            </div>
          </article>`;
        })
        .join('')}</div>`;
    }

    if (depo.ustalasilanlar.length) {
      elUstaKart.hidden = false;
      elUstaAdet.textContent = `${depo.ustalasilanlar.length} kelime`;
      elUstaListe.innerHTML = `<div class="hk-usta-list">${depo.ustalasilanlar
        .map((u) => `<span class="hk-usta-chip">✓ ${esc(u.kelime)} (%${u.oran})</span>`)
        .join('')}</div>`;
    } else {
      elUstaKart.hidden = true;
    }
  }

  elAktifListe.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-hk-cikar]');
    if (!btn) return;
    const kelime = btn.dataset.hkCikar;
    if (!kelime) return;
    const depo = hataliKelimeDepoOku(localStorage);
    delete depo.aktif[kelime];
    hataliKelimeDepoYaz(localStorage, depo);
    ciz();
  });

  elTemizle?.addEventListener('click', () => {
    hataliKelimeDepoYaz(localStorage, { aktif: {}, ustalasilanlar: [] });
    ciz();
  });
  elAra.addEventListener('input', ciz);
  elSira.addEventListener('change', ciz);

  ciz();

  fetch('/veri/klavye-metinleri.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { metinler?: string[] } | null) => {
      if (!d?.metinler) return;
      const set = new Set<string>();
      for (const m of d.metinler.slice(0, 80)) {
        for (const w of m.toLocaleLowerCase('tr-TR').split(/[^a-zçğıöşü]+/)) {
          if (w.length >= 3) set.add(w);
        }
      }
      sozluk = [...set];
      ciz();
    })
    .catch(() => {});
}
