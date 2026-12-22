import { asgariUcretEtkileriHesapla, tl, tlSade, yuzde, yuvarla2 } from '../lib/asgari-ucret-etkileri.mjs';

function parseTrNumber(raw: string): number {
  const clean = String(raw || '').trim().replace(/\s+/g, '').replace(/\./g, '').replace(',', '.');
  const n = Number(clean);
  return Number.isFinite(n) ? n : NaN;
}

function init() {
  const veriEl = document.getElementById('asg-veri');
  const modEl = document.getElementById('asg-mod') as HTMLSelectElement | null;
  const degerEl = document.getElementById('asg-deger') as HTMLInputElement | null;
  const degerEtiketEl = document.getElementById('asg-deger-etiket');
  const primEl = document.getElementById('asg-prim') as HTMLInputElement | null;
  const tbody = document.getElementById('asg-tbody');
  const ozetEski = document.getElementById('asg-ozet-eski');
  const ozetYeni = document.getElementById('asg-ozet-yeni');
  const ozetArtis = document.getElementById('asg-ozet-artis');
  const hedefBaslik = document.getElementById('asg-hedef-baslik');
  if (!veriEl || !modEl || !degerEl || !primEl || !tbody) return;

  const { eski, yeni, oranlar } = JSON.parse(veriEl.textContent || '{}');
  const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-senaryo]')];

  const etiketGuncelle = () => {
    if (!degerEtiketEl) return;
    if (modEl.value === 'brut') degerEtiketEl.textContent = 'Yeni Brüt Asgari Ücret (TL)';
    else if (modEl.value === 'oran') degerEtiketEl.textContent = 'Zam Oranı (%)';
    else degerEtiketEl.textContent = 'Yeni Net Asgari Ücret (TL)';
  };

  const hesaplaVeCiz = (syncUrl = false) => {
    const mod = modEl.value;
    const girilen = parseTrNumber(degerEl.value);
    const prim = parseTrNumber(primEl.value);
    const isciPrimOrani = Number.isFinite(prim) && prim >= 0 && prim < 50 ? prim : 15;
    if (!Number.isFinite(girilen) || (mod !== 'oran' && girilen <= 0)) return;

    let hedefDonem: Record<string, unknown>;
    let baslikMetin = `${yeni.etiket} Senaryosu (TL)`;
    if (mod === 'brut') {
      hedefDonem = { etiket: 'Girilen Brüt', brut: girilen, isciPrimOrani };
    } else if (mod === 'oran') {
      const carpan = 1 + girilen / 100;
      if (carpan <= 0) return;
      hedefDonem = {
        etiket: `${yuzde(girilen)} Zam`,
        brut: yuvarla2(eski.brut * carpan),
        net: yuvarla2(eski.net * carpan),
        isciPrimOrani,
      };
      baslikMetin = `${yuzde(girilen)} Zamlı Tutar (TL)`;
    } else {
      hedefDonem = { etiket: 'Girilen Net', net: girilen, isciPrimOrani };
    }

    const r = asgariUcretEtkileriHesapla(eski, hedefDonem, { ...oranlar, isciPrimOrani });

    if (hedefBaslik) hedefBaslik.textContent = baslikMetin;
    if (ozetEski) ozetEski.textContent = `Net ${tl(r.eski.net)} · Brüt ${tl(r.eski.brut)}`;
    if (ozetYeni) ozetYeni.textContent = `Net ${tl(r.yeni.net)} · Brüt ${tl(r.yeni.brut)}`;
    if (ozetArtis) ozetArtis.textContent = `${r.netFark >= 0 ? '+' : ''}${tl(r.netFark)} (${yuzde(r.netArtisOrani)})`;

    for (const s of r.satirlar) {
      const tr = tbody.querySelector<HTMLTableRowElement>(`tr[data-kalem-id="${s.id}"]`);
      if (!tr) continue;
      const eCell = tr.querySelector('[data-col="eski"]');
      const fCell = tr.querySelector('[data-col="fark"]');
      const yCell = tr.querySelector('[data-col="yeni"]');
      if (eCell) eCell.textContent = tlSade(s.eskiTutar);
      if (fCell) fCell.innerHTML = `${s.fark >= 0 ? '+' : ''}${tlSade(s.fark)} <small>(${yuzde(s.oran)})</small>`;
      if (yCell) yCell.innerHTML = `<strong>${tlSade(s.tutar)}</strong>`;
    }

    if (syncUrl) {
      const url = new URL(location.href);
      url.searchParams.set('mod', mod);
      url.searchParams.set('deger', String(girilen));
      url.searchParams.set('prim', String(isciPrimOrani));
      history.replaceState(null, '', url.pathname + url.search);
    }
  };

  // URL parametreleriyle açılış (paylaşım desteği)
  const sp = new URLSearchParams(location.search);
  const urlMod = sp.get('mod');
  const urlDeger = sp.get('deger');
  const urlPrim = sp.get('prim');
  if (urlMod && ['net', 'brut', 'oran'].includes(urlMod)) modEl.value = urlMod;
  if (urlPrim && Number.isFinite(Number(urlPrim))) primEl.value = urlPrim;
  if (urlDeger && Number.isFinite(Number(urlDeger))) {
    degerEl.value = tlSade(Number(urlDeger));
    etiketGuncelle();
    hesaplaVeCiz(false);
  }

  chips.forEach((btn) => {
    btn.addEventListener('click', () => {
      chips.forEach((b) => b.classList.remove('is-aktif'));
      btn.classList.add('is-aktif');
      const s = btn.dataset.senaryo;
      if (s === 'guncel') {
        modEl.value = 'net';
        degerEl.value = tlSade(yeni.net);
      } else if (s === 'oran-30') {
        modEl.value = 'brut';
        degerEl.value = '42.939,00';
      } else if (s?.startsWith('oran-')) {
        modEl.value = 'oran';
        degerEl.value = s.slice(5);
      }
      etiketGuncelle();
      hesaplaVeCiz(true);
    });
  });

  modEl.addEventListener('change', () => {
    etiketGuncelle();
    if (modEl.value === 'oran') degerEl.value = '30';
    else if (modEl.value === 'brut') degerEl.value = tlSade(yeni.brut);
    else degerEl.value = tlSade(yeni.net);
    chips.forEach((b) => b.classList.remove('is-aktif'));
    hesaplaVeCiz(true);
  });

  degerEl.addEventListener('input', () => {
    chips.forEach((b) => b.classList.remove('is-aktif'));
    hesaplaVeCiz(true);
  });

  primEl.addEventListener('input', () => hesaplaVeCiz(true));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
