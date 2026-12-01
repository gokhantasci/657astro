import { aracKullanildi, aracSorgulandi } from './arac-kullanim';
const mevzuatKok = document.querySelector<HTMLElement>('[data-mevzuat]');
if (mevzuatKok) {
  const root = mevzuatKok;
  const arama = root.querySelector<HTMLInputElement>('[data-mev-ara]')!;
  const atlaForm = root.querySelector<HTMLFormElement>('[data-mev-atla-form]')!;
  const atlaInput = root.querySelector<HTMLInputElement>('[data-mev-madde-input]')!;
  const filtreler = [...root.querySelectorAll<HTMLButtonElement>('[data-mev-filtre]')];
  const maddeler = [...root.querySelectorAll<HTMLElement>('[data-mev-madde]')];
  const dizinSatirlari = [...root.querySelectorAll<HTMLElement>('[data-mev-dizin-id]')];
  const durum = root.querySelector<HTMLElement>('[data-mev-durum]')!;
  const bosEl = root.querySelector<HTMLElement>('[data-mev-bos]')!;
  const agacKutu = root.querySelector<HTMLDetailsElement>('[data-mev-agac-kutu]');

  if (agacKutu && window.innerWidth < 960) agacKutu.open = false;

  const dizinHarita = new Map(dizinSatirlari.map((el) => [el.dataset.mevDizinId!, el]));
  let aktifFiltre = 'hepsi';

  function uygula() {
    const q = arama.value.trim().toLocaleLowerCase('tr-TR');
    let gosterilen = 0;

    for (const el of maddeler) {
      const turUygun =
        aktifFiltre === 'hepsi' ||
        (el.dataset.mevIsaretler ?? '').split(',').includes(aktifFiltre);
      const metinUygun = !q || (el.dataset.mevArama ?? '').includes(q);
      const gorunur = turUygun && metinUygun;
      el.hidden = !gorunur;
      const d = dizinHarita.get(el.dataset.mevId!);
      if (d) d.hidden = !gorunur;
      if (gorunur) gosterilen++;
    }

    bosEl.hidden = gosterilen > 0;
    const etiket = aktifFiltre === 'hepsi' ? 'Tüm maddeler' : filtreler.find((b) => b.dataset.mevFiltre === aktifFiltre)?.textContent?.trim() ?? aktifFiltre;
    durum.textContent = `${gosterilen} / ${maddeler.length} madde gösteriliyor${q ? ` · Arama: "${arama.value.trim()}"` : ''} · Süzgeç: ${etiket}`;
  }

  let timer = 0;
  arama.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      uygula();
      const q = arama.value.trim();
      if (q) aracSorgulandi(['ara', q]);
    }, 120);
  });

  filtreler.forEach((btn) =>
    btn.addEventListener('click', () => {
      aktifFiltre = btn.dataset.mevFiltre ?? 'hepsi';
      filtreler.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      uygula();
      aracSorgulandi(['filtre', aktifFiltre]);
    }),
  );

  atlaForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const hedef = atlaInput.value.trim().toLocaleLowerCase('tr-TR').replace(/^madde\s+/i, '').replace(/^m/, '');
    if (!hedef) return;
    const bulunan =
      maddeler.find((el) => el.dataset.mevNo === hedef) ??
      maddeler.find((el) => el.dataset.mevId === `m${hedef}` || el.dataset.mevId === hedef || el.dataset.mevNo?.includes(hedef));
    if (bulunan) {
      if (bulunan.hidden) {
        arama.value = '';
        aktifFiltre = 'hepsi';
        filtreler.forEach((b) => {
          const on = b.dataset.mevFiltre === 'hepsi';
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        uygula();
      }
      history.replaceState(null, '', `#${bulunan.id}`);
      bulunan.scrollIntoView({ behavior: 'smooth', block: 'start' });
      aracSorgulandi(['madde', bulunan.id]);
    }
  });

  root.addEventListener('click', async (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('[data-mev-kopyala]');
    if (!btn) return;
    const card = root.querySelector<HTMLElement>(`#${CSS.escape(btn.dataset.mevKopyala!)}`);
    if (!card) return;
    const baslik = card.querySelector('h3')?.textContent?.trim() ?? '';
    const govde = [...card.querySelectorAll('.mev-madde__govde p')].map((p) => p.textContent?.trim()).join('\n');
    try {
      await navigator.clipboard.writeText(`${baslik}\n${govde}`);
      void aracKullanildi('mini-mevzuat');
      const eski = btn.textContent;
      btn.textContent = 'Kopyalandı';
      setTimeout(() => { btn.textContent = eski; }, 1400);
    } catch {
      /* pano erişimi kapalı */
    }
  });
}
