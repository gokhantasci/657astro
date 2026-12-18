const api = import.meta.env.PUBLIC_INDIRME_API ?? 'https://657.com.tr/_657-servis/api/indirme';

for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-indirme-id]')) {
  const id = link.dataset.indirmeId!;
  const out = document.querySelector<HTMLElement>(`[data-indirme-sayi="${CSS.escape(id)}"]`);
  let aktarim: boolean | undefined;
  let yenileme: number[] = [];

  async function sayaciOku(method: 'GET' | 'POST' = 'GET') {
    const r = await fetch(method === 'GET' ? `${api}?id=${encodeURIComponent(id)}` : api, {
      method,
      ...(method === 'POST' ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }), keepalive: true } : {}),
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) throw new Error('İndirme sayacı alınamadı.');
    const d = await r.json();
    if (!Number.isSafeInteger(d.sayi) || d.sayi < 0) throw new Error('Geçersiz indirme sayısı.');
    aktarim = d.aktarim === true;
    if (out) out.textContent = `${d.sayi.toLocaleString('tr-TR')} indirme`;
  }

  void sayaciOku().catch(() => { if (out) out.textContent = 'İndirme sayacına ulaşılamıyor'; });
  link.addEventListener('click', () => {
    if (aktarim === false) {
      void sayaciOku('POST').catch(() => {});
      return;
    }
    yenileme.forEach((timer) => window.clearTimeout(timer));
    yenileme = [1500, 5000, 15000].map((ms) => window.setTimeout(() => void sayaciOku().catch(() => {}), ms));
  });
}
