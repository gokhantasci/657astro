export {};

type SayacOzet = {
  toplam?: number;
  sayaclar?: Record<string, { toplam?: number }>;
};

type PlatformOzet = {
  gys?: { toplam?: number };
  onparmak?: { toplam?: number };
};

const root = document.querySelector<HTMLElement>('[data-sade-sayaclar]');
if (root) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n: number) => Math.round(n).toLocaleString('tr-TR');

  const animate = (el: HTMLElement, target: number) => {
    if (!Number.isSafeInteger(target) || target < 0) return false;
    if (reduced || target === 0) {
      el.textContent = fmt(target);
      return true;
    }
    const duration = 1400;
    const start = performance.now();
    el.textContent = '0';
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(target * eased);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target);
    };
    requestAnimationFrame(step);
    return true;
  };

  void Promise.allSettled([
    fetch('/_657-servis/api/hesaplama').then((r) => (r.ok ? (r.json() as Promise<SayacOzet>) : null)),
    fetch('/_657-servis/api/platform-sayac').then((r) => (r.ok ? (r.json() as Promise<PlatformOzet>) : null)),
  ]).then(([hRes, pRes]) => {
    const hData = hRes.status === 'fulfilled' ? hRes.value : null;
    const pData = pRes.status === 'fulfilled' ? pRes.value : null;
    const s = hData?.sayaclar ?? {};

    const entries: Array<[string, number | undefined]> = [
      ['islem', hData?.toplam],
      ['gys', pData?.gys?.toplam],
      ['onparmak', pData?.onparmak?.toplam],
      ['enflasyon', s.enflasyon?.toplam],
      ['maas', s.maas?.toplam],
      ['kesinlesme', s.kesinlesme?.toplam],
      ['hukuki-sure', s['hukuki-sure']?.toplam],
      ['yargilama', s.yargilama?.toplam],
      ['udf', s.udf?.toplam ?? s['udf-editor']?.toplam],
    ];

    let shown = 0;
    for (const [key, val] of entries) {
      const numEl = document.querySelector<HTMLElement>(`[data-sayac-deger="${key}"]`);
      const wrapEl = document.querySelector<HTMLElement>(`[data-sayac-oge="${key}"]`);
      if (!numEl || !wrapEl || typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
        if (wrapEl) wrapEl.hidden = true;
        continue;
      }
      wrapEl.hidden = false;
      animate(numEl, val);
      if (key !== 'islem') shown++;
    }

    if (shown > 0) root.hidden = false;
  });
}
