// Sayfa paylaşım menüsü: canlı URL (paylasim-adresi.ts dahil), Web Share API ve pano kopyalama.
// Olay delegasyonu kullanılır; sonsuz kaydırmayla eklenen yazılardaki düğmeler de çalışır.

function canliVeri(kok: HTMLDetailsElement) {
  const anaUrl = kok.dataset.paylasUrl || location.href;
  let url = anaUrl;
  // Aktif sayfa aynı araç/içerik yoluysa canlı adresi (seçili maaş parametreleri vb.) kullan.
  try {
    const a = new URL(anaUrl, location.origin);
    if (location.origin === a.origin && (location.pathname === a.pathname || location.pathname.startsWith(a.pathname))) {
      url = location.href;
    }
  } catch {
    url = location.href;
  }
  const baslik = kok.dataset.paylasBaslik || document.title;
  const ozet = kok.dataset.paylasOzet || '';
  const metin = ozet ? `${baslik} — ${ozet}` : baslik;
  return { url, baslik, ozet, metin };
}

function baglantilariGuncelle(kok: HTMLDetailsElement) {
  const { url, baslik, metin } = canliVeri(kok);
  const eUrl = encodeURIComponent(url);
  const eBaslik = encodeURIComponent(baslik);
  const wa = kok.querySelector<HTMLAnchorElement>('[data-paylas-kanal="whatsapp"]');
  const x = kok.querySelector<HTMLAnchorElement>('[data-paylas-kanal="x"]');
  const tg = kok.querySelector<HTMLAnchorElement>('[data-paylas-kanal="telegram"]');
  const li = kok.querySelector<HTMLAnchorElement>('[data-paylas-kanal="linkedin"]');
  const mail = kok.querySelector<HTMLAnchorElement>('[data-paylas-kanal="mail"]');
  if (wa) wa.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${baslik} ${url}`)}`;
  if (x) x.href = `https://x.com/intent/tweet?text=${eBaslik}&url=${eUrl}`;
  if (tg) tg.href = `https://t.me/share/url?url=${eUrl}&text=${eBaslik}`;
  if (li) li.href = `https://www.linkedin.com/sharing/share-offsite/?url=${eUrl}`;
  if (mail) mail.href = `mailto:?subject=${eBaslik}&body=${encodeURIComponent(`${metin}\n\n${url}`)}`;

  const cihazBtn = kok.querySelector<HTMLButtonElement>('[data-paylas-cihaz]');
  if (cihazBtn) cihazBtn.hidden = typeof navigator.share !== 'function';
}

function kapat(haric?: Element | null) {
  document.querySelectorAll<HTMLDetailsElement>('details[data-paylas][open]').forEach(d => {
    if (d !== haric) d.open = false;
  });
}

if (!(window as unknown as { __paylasBaslatildi?: boolean }).__paylasBaslatildi) {
  (window as unknown as { __paylasBaslatildi?: boolean }).__paylasBaslatildi = true;

  document.addEventListener('toggle', e => {
    const hedef = e.target;
    if (!(hedef instanceof HTMLDetailsElement) || !hedef.matches('details[data-paylas]')) return;
    if (hedef.open) {
      kapat(hedef);
      baglantilariGuncelle(hedef);
    }
  }, true);

  document.addEventListener('click', async e => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const kopyaBtn = target.closest<HTMLButtonElement>('[data-paylas-kopyala]');
    if (kopyaBtn) {
      const kok = kopyaBtn.closest<HTMLDetailsElement>('details[data-paylas]');
      if (!kok) return;
      const { url } = canliVeri(kok);
      const etiket = kopyaBtn.querySelector<HTMLElement>('[data-paylas-kopya-etiket]');
      const durum = kok.querySelector<HTMLElement>('[data-paylas-durum]');
      let tamam = false;
      try {
        await navigator.clipboard.writeText(url);
        tamam = true;
      } catch {
        try {
          const ta = document.createElement('textarea');
          ta.value = url;
          ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          tamam = document.execCommand?.('copy') ?? false;
          ta.remove();
        } catch {
          tamam = false;
        }
      }
      if (etiket) etiket.textContent = tamam ? 'Bağlantı kopyalandı' : 'Kopyalanamadı';
      if (durum) durum.textContent = tamam ? 'Bağlantı panoya kopyalandı.' : 'Bağlantı kopyalanamadı.';
      window.setTimeout(() => {
        if (etiket) etiket.textContent = 'Bağlantıyı kopyala';
        if (durum) durum.textContent = '';
      }, 2200);
      return;
    }

    const cihazBtn = target.closest<HTMLButtonElement>('[data-paylas-cihaz]');
    if (cihazBtn) {
      const kok = cihazBtn.closest<HTMLDetailsElement>('details[data-paylas]');
      if (!kok || typeof navigator.share !== 'function') return;
      const { url, baslik, ozet } = canliVeri(kok);
      try {
        await navigator.share({ title: baslik, text: ozet || undefined, url });
        kok.open = false;
      } catch {
        // Kullanıcı paylaşımı iptal etti.
      }
      return;
    }

    if (target.closest('details[data-paylas] a[data-paylas-kanal]')) {
      const kok = target.closest<HTMLDetailsElement>('details[data-paylas]');
      if (kok) window.setTimeout(() => { kok.open = false; }, 120);
      return;
    }

    if (!target.closest('details[data-paylas]')) kapat();
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const acik = document.querySelector<HTMLDetailsElement>('details[data-paylas][open]');
    if (!acik) return;
    acik.open = false;
    acik.querySelector('summary')?.focus();
  });
}
