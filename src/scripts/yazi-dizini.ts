import { normalize } from '../lib/normalize';

type DonemId = 'bugun' | 'hafta' | 'ay' | 'yil' | 'toplam';
interface KatalogOgesi { yol: string; ad: string; dk: number; taban: number }
interface SiralamaYaniti {
  donem: DonemId;
  ilkGun?: string;
  sonGun?: string;
  okunmalar: { path: string; sayi: number }[];
}

const root = document.querySelector<HTMLElement>('[data-yazi-dizini]');
if (root) {
  const input = root.querySelector<HTMLInputElement>('#yazi-ara')!;
  const type = root.querySelector<HTMLSelectElement>('#yazi-tur')!;
  const sortSel = root.querySelector<HTMLSelectElement>('#yazi-sirala');
  const listeUl = root.querySelector<HTMLElement>('[data-yazi-liste]');
  const rows = [...root.querySelectorAll<HTMLElement>('[data-yazi-kaydi]')];
  const prev = root.querySelector<HTMLButtonElement>('[data-yazi-onceki]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-yazi-sonraki]')!;
  const size = Number(root.dataset.yaziBoyu) || 50;
  let page = 0;

  const donemHaritalari: Record<DonemId, Map<string, number>> = {
    bugun: new Map(),
    hafta: new Map(),
    ay: new Map(),
    yil: new Map(),
    toplam: new Map(),
  };

  const skorGetir = (row: HTMLElement, tur: string): number => {
    const yol = row.dataset.yol ?? '';
    const taban = Number(row.dataset.taban) || 0;
    if (tur === 'toplam') return taban + (donemHaritalari.toplam.get(yol) ?? 0);
    if (tur === 'bugun' || tur === 'hafta' || tur === 'ay' || tur === 'yil') {
      return donemHaritalari[tur].get(yol) ?? 0;
    }
    if (tur === 'kisa' || tur === 'uzun') return Number(row.dataset.okuma) || 0;
    return Number(row.dataset.sira) || 0;
  };

  const siralaVeRender = () => {
    if (listeUl && sortSel) {
      const mod = sortSel.value;
      const kopya = [...rows];
      kopya.sort((a, b) => {
        if (mod === 'varsayilan') return (Number(a.dataset.sira) || 0) - (Number(b.dataset.sira) || 0);
        if (mod === 'kisa') {
          const da = skorGetir(a, 'kisa') || 9999;
          const db = skorGetir(b, 'kisa') || 9999;
          return da - db || (Number(a.dataset.sira) || 0) - (Number(b.dataset.sira) || 0);
        }
        return skorGetir(b, mod) - skorGetir(a, mod) || (Number(a.dataset.sira) || 0) - (Number(b.dataset.sira) || 0);
      });
      const frag = document.createDocumentFragment();
      for (const item of kopya) frag.append(item);
      listeUl.replaceChildren(frag);
      rows.splice(0, rows.length, ...kopya);
    }
    render();
  };

  const render = () => {
    const q = normalize(input.value);
    const matches = rows.filter(
      (r) => (!type.value || r.dataset.tur === type.value) && normalize(r.dataset.metin ?? '').includes(q)
    );
    const pages = Math.max(1, Math.ceil(matches.length / size));
    page = Math.min(page, pages - 1);
    const visible = new Set(matches.slice(page * size, (page + 1) * size));
    rows.forEach((r) => {
      r.hidden = !visible.has(r);
    });
    root.querySelector('[data-yazi-sayi]')!.textContent = matches.length + ' sonuç';
    root.querySelector('[data-yazi-sayfa]')!.textContent = `${page + 1} / ${pages}`;
    root.querySelector<HTMLElement>('[data-yazi-bos]')!.hidden = matches.length > 0;
    prev.disabled = page === 0;
    next.disabled = page >= pages - 1;
  };

  for (const el of [input, type]) {
    el.addEventListener('input', () => {
      page = 0;
      render();
    });
  }
  sortSel?.addEventListener('change', () => {
    page = 0;
    siralaVeRender();
  });
  prev.addEventListener('click', () => {
    page--;
    render();
  });
  next.addEventListener('click', () => {
    page++;
    render();
  });
  root.querySelector('[data-yazi-form]')!.addEventListener('submit', (e) => {
    e.preventDefault();
    page = 0;
    render();
  });
  const q = new URLSearchParams(location.search).get('q');
  if (q) input.value = q;
  render();

  // Bugün / Bu Hafta / Bu Ay / Bu Yıl / Tüm Zamanlar canlı okunma sıralamaları
  const katalogEl = root.querySelector<HTMLScriptElement>('[data-yazi-katalog]');
  const katalog: KatalogOgesi[] = katalogEl ? JSON.parse(katalogEl.textContent || '[]') : [];
  const katalogHaritasi = new Map(katalog.map((k) => [k.yol, k]));
  const durumEl = root.querySelector<HTMLElement>('[data-yazi-siralama-durum]');
  const toplamOkunmaEl = root.querySelector<HTMLElement>('[data-yazi-toplam-okunma]');

  const donemListesiCiz = (donem: DonemId) => {
    const listeEl = root.querySelector<HTMLElement>(`[data-yazi-donem-liste="${donem}"]`);
    if (!listeEl) return;
    const harita = donemHaritalari[donem];

    const adaylar =
      donem === 'toplam'
        ? katalog.map((k) => ({ ...k, sayi: k.taban + (harita.get(k.yol) ?? 0) }))
        : katalog
            .map((k) => ({ ...k, sayi: harita.get(k.yol) ?? 0 }))
            .filter((k) => k.sayi > 0);

    const sirali = adaylar.sort((a, b) => b.sayi - a.sayi || b.taban - a.taban).slice(0, 6);
    if (!sirali.length) {
      listeEl.innerHTML = '<li class="donem-liste__bos">Bu dönem için henüz okuma kaydı yok.</li>';
      return;
    }

    const frag = document.createDocumentFragment();
    for (const item of sirali) {
      const li = document.createElement('li');
      const adSpan = document.createElement('span');
      adSpan.className = 'donem-liste__ad';
      const link = document.createElement('a');
      link.href = item.yol;
      link.textContent = item.ad;
      link.title = item.ad;
      const meta = document.createElement('small');
      meta.textContent = `${item.dk} dk okuma`;
      adSpan.append(link, meta);

      const sayiSpan = document.createElement('span');
      sayiSpan.className = 'donem-liste__sayi num';
      sayiSpan.textContent = item.sayi.toLocaleString('tr-TR');

      li.append(adSpan, sayiSpan);
      frag.append(li);
    }
    listeEl.replaceChildren(frag);
  };

  void (async () => {
    const donemler: DonemId[] = ['bugun', 'hafta', 'ay', 'yil', 'toplam'];
    const sonuclar = await Promise.allSettled(
      donemler.map(async (donem) => {
        const r = await fetch(`/_657-servis/api/okunma/siralama?donem=${donem}`, {
          signal: AbortSignal.timeout(8000),
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return (await r.json()) as SiralamaYaniti;
      })
    );

    let basariliSayisi = 0;
    sonuclar.forEach((res, i) => {
      const donem = donemler[i];
      if (res.status === 'fulfilled' && Array.isArray(res.value.okunmalar)) {
        basariliSayisi++;
        const harita = donemHaritalari[donem];
        harita.clear();
        for (const entry of res.value.okunmalar) {
          harita.set(entry.path, Number(entry.sayi) || 0);
        }
        donemListesiCiz(donem);
      } else if (donem !== 'toplam') {
        const listeEl = root.querySelector<HTMLElement>(`[data-yazi-donem-liste="${donem}"]`);
        if (listeEl) listeEl.innerHTML = '<li class="donem-liste__bos">Canlı sayaç alınamadı.</li>';
      }
    });

    // Tüm içerik kartlarındaki okunma sayılarını ve ikincil listeleri güncelle
    const toplamHarita = donemHaritalari.toplam;
    let canliToplam = 0;
    for (const el of root.querySelectorAll<HTMLElement>('[data-yazi-okunma]')) {
      const yol = el.dataset.yaziOkunma ?? '';
      const taban = Number(el.dataset.taban) || 0;
      const yeni = toplamHarita.get(yol) ?? 0;
      const guncel = taban + yeni;
      canliToplam += guncel;
      el.textContent = guncel > 0 ? `${guncel.toLocaleString('tr-TR')} okunma` : '— okunma';
    }
    for (const el of root.querySelectorAll<HTMLElement>('[data-siralama-okunma]')) {
      const yol = el.dataset.siralamaOkunma ?? '';
      const taban = Number(el.dataset.taban) || 0;
      const yeni = toplamHarita.get(yol) ?? 0;
      el.textContent = (taban + yeni).toLocaleString('tr-TR');
    }
    if (toplamOkunmaEl && canliToplam > 0) {
      toplamOkunmaEl.textContent = `Toplam ${canliToplam.toLocaleString('tr-TR')} okunma`;
    }
    if (durumEl) {
      durumEl.textContent =
        basariliSayisi > 0 && katalogHaritasi.size >= 0
          ? 'Bugün, bu hafta, bu ay, bu yıl ve tüm zamanlar ayrı ayrı güncellendi.'
          : 'Canlı sayaç alınamadı; Tüm Zamanlar için arşiv verileri gösteriliyor.';
    }
    if (sortSel && sortSel.value !== 'varsayilan') {
      siralaVeRender();
    }
  })();
}
