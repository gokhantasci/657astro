export function listeyiKonumla(giris: HTMLInputElement, liste: HTMLElement, minWidth = 0) {
    const r = giris.getBoundingClientRect();
    const en = Math.min(innerWidth - 16, Math.max(r.width, minWidth));
    // Sabit çerez şeridi alttaki seçeneklerin tıklanmasını engellemesin.
    const cerez = document.querySelector<HTMLElement>('[data-cerez]')?.getBoundingClientRect();
    const gorunenAlt=visualViewport?visualViewport.height+visualViewport.offsetTop:innerHeight;
    const altSinir = cerez && cerez.height > 0 && cerez.top > 0 ? Math.min(gorunenAlt, cerez.top) : gorunenAlt;
    const ust = r.top - (visualViewport?.offsetTop ?? 0);
    const alt = altSinir - r.bottom, yukari = alt < 220 && ust > alt;
    liste.style.left = `${Math.max(8, Math.min(r.left, innerWidth - en - 8))}px`;
    liste.style.width = `${en}px`;
    liste.style.maxHeight = `${Math.max(44, Math.min(320, (yukari ? ust : alt) - 16))}px`;
    liste.style.top = yukari ? '' : `${r.bottom + 4}px`;
    liste.style.bottom = yukari ? `${innerHeight - r.top + 4}px` : '';
}

// Liste formun içinde kalır. Dar ekranda klavye açıldığında da üstte yer bulabilir.
export function yerindeListe(alan: HTMLInputElement, liste: HTMLElement) {
  const yer = () => {
    if (liste.hidden) return;
    const r = alan.getBoundingClientRect();
    const ust = r.top - (visualViewport?.offsetTop ?? 0);
    const alt = (visualViewport ? visualViewport.height + visualViewport.offsetTop : innerHeight) - r.bottom;
    const yukari = alt < 200 && ust > alt;
    liste.style.top = yukari ? 'auto' : 'calc(100% + 4px)';
    liste.style.bottom = yukari ? 'calc(100% + 4px)' : 'auto';
    liste.style.maxHeight = Math.min(260, Math.max(48, (yukari ? ust : alt)-12)) + 'px';
  };
  addEventListener('resize', yer, {passive:true});
  visualViewport?.addEventListener('resize', yer, {passive:true});
  return yer;
}
