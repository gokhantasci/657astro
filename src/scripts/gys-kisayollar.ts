// 657.com.tr | GYS — Site geneli klavye kısayolları ve bildirim (toast)
(() => {
  if (typeof window === 'undefined') return;
  if (document.documentElement.dataset.subTema !== 'gys') return;

  const modal = document.getElementById('gys-kisayol-modal') as HTMLDialogElement | null;
  const openBtn = document.querySelector<HTMLButtonElement>('[data-gys-kisayol-btn], [data-op-kisayol-btn]');
  const closeBtn = modal?.querySelector<HTMLButtonElement>('[data-op-kisayol-kapat]');

  let toastEl: HTMLDivElement | null = null;
  let toastTimer = 0;

  function gosterToast(mesaj: string) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'op-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = mesaj;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl?.classList.remove('is-visible'), 2000);
  }

  function modalAcKapa() {
    if (!modal) return;
    if (modal.open) modal.close();
    else modal.showModal();
  }

  openBtn?.addEventListener('click', modalAcKapa);
  closeBtn?.addEventListener('click', () => modal?.close());
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });

  function metinAlanindaMi(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  function rotaGit(yol: string) {
    const prefix = window.location.pathname.startsWith('/gys-app') ? '/gys-app' : '';
    const hedef = `${prefix}${yol}`;
    if (window.location.pathname + window.location.hash !== hedef) window.location.href = hedef;
  }

  const SAYFALAR: Record<string, { yol: string; ad: string }> = {
    '1': { yol: '/', ad: 'Çalış' },
    '2': { yol: '/sinavlar/', ad: 'Sınavlar' },
    '3': { yol: '/konular/', ad: 'Konular' },
    '4': { yol: '/#kitapcik', ad: 'Kitapçık hazırla' },
    '5': { yol: '/performans/', ad: 'Performans' },
    '6': { yol: '/studyo/', ad: 'Stüdyo' },
  };

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.open) {
      modal.close();
      return;
    }

    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      const k = e.key.toLowerCase();
      if (k === 'h') {
        e.preventDefault();
        modalAcKapa();
        return;
      }
      if (k === 't') {
        e.preventDefault();
        const temaBtn = document.querySelector<HTMLButtonElement>('[data-sub-tema-btn]');
        temaBtn?.click();
        const yeni = document.documentElement.dataset.theme || 'light';
        gosterToast(`Tema: ${yeni === 'dark' ? 'Koyu' : yeni === 'nord' ? 'Nord' : 'Açık'}`);
        return;
      }
      if (SAYFALAR[k]) {
        e.preventDefault();
        gosterToast(`${SAYFALAR[k].ad} açılıyor…`);
        rotaGit(SAYFALAR[k].yol);
        return;
      }
    }

    if (!e.ctrlKey && !e.altKey && !e.metaKey && e.key === '?' && !metinAlanindaMi(e.target)) {
      e.preventDefault();
      modalAcKapa();
    }
  });
})();
