export {};

import { aracSonucu } from './arac-kullanim';
import { seciliIlKaydet, seciliIlOku } from '../lib/secili-il';

import { tesisSatiri, type Tesis } from '../lib/misafirhane-satiri';

interface IlVeri {
  plaka: string;
  ad: string;
  slug: string;
  tesisSayisi: number;
  dogrulanmisSayisi: number;
  tesisler: Tesis[];
}

const root = document.querySelector<HTMLElement>('[data-km-app]');
if (root) {
  const hamEl = document.querySelector('#km-veri');
  const iller: IlVeri[] = hamEl ? JSON.parse(hamEl.textContent || '[]') : [];
  const ilByPlaka = new Map(iller.map((x) => [x.plaka, x]));
  const ilBySlug = new Map(iller.map((x) => [x.slug, x]));

  const elHarita = root.querySelector<HTMLElement>('[data-km-harita]')!;
  const elTooltip = root.querySelector<HTMLElement>('[data-km-tooltip]')!;
  const elBaslik = root.querySelector<HTMLElement>('[data-km-il-baslik]')!;
  const elLink = root.querySelector<HTMLAnchorElement>('[data-km-il-link]')!;
  const elKartlar = root.querySelector<HTMLElement>('[data-km-kartlar]')!;
  const elAra = root.querySelector<HTMLInputElement>('[data-km-ara]')!;
  const elKurumBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-km-kurum]')];

  let seciliPlaka = '54'; // Varsayılan: Sakarya (veya ?il= parametresi)
  let seciliKurum = '';

  const devam = root.querySelector<HTMLButtonElement>('[data-km-devam]')!;
  const haritaPanel = root.querySelector<HTMLElement>('.km-harita-panel')!;
  const sutunlar = root.querySelector<HTMLElement>('.km-sutunlar')!;
  const adim = 30;
  let sonuclar: { t: Tesis; il: IlVeri }[] = [];
  let gosterilen = 0;

  function sonrakiSayfa() {
    const satirlar = sonuclar.slice(gosterilen, gosterilen + adim);
    elKartlar.insertAdjacentHTML('beforeend', satirlar.map(({ t, il }) => tesisSatiri(t, il.ad)).join(''));
    gosterilen += satirlar.length;
    devam.hidden = gosterilen >= sonuclar.length;
    devam.textContent = `Daha fazla göster (${gosterilen} / ${sonuclar.length})`;
  }

  devam.addEventListener('click', () => {
    const ilk = gosterilen;
    sonrakiSayfa();
    const satir = elKartlar.children[ilk] as HTMLElement | undefined;
    if (satir) {
      satir.tabIndex = -1;
      satir.focus({ preventScroll: true });
    }
  });

  function guncelle() {
    const q = elAra.value.trim().toLocaleLowerCase('tr-TR');
    elHarita.querySelectorAll<SVGGElement>('g[id^="il-"]').forEach((g) => {
      g.classList.toggle('is-selected', g.dataset.plaka === seciliPlaka && !q);
    });

    haritaPanel.hidden = !!q;
    devam.hidden = true;
    if (q) {
      const bulunan: { t: Tesis; il: IlVeri }[] = [];
      for (const il of iller) {
        const ilUygun = il.ad.toLocaleLowerCase('tr-TR').includes(q) || il.plaka === q;
        for (const t of il.tesisler) {
          if (seciliKurum && t.kurum !== seciliKurum) continue;
          const metin = `${t.ad} ${t.kurum} ${t.ilce} ${t.adres}`.toLocaleLowerCase('tr-TR');
          if (ilUygun || metin.includes(q)) bulunan.push({ t, il });
        }
      }
      elBaslik.textContent = `Arama Sonuçları (${bulunan.length})`;
      elLink.hidden = true;
      sonuclar = bulunan;
      gosterilen = 0;
      sutunlar.hidden = !bulunan.length;
      elKartlar.innerHTML = bulunan.length ? '' : '<p class="km-meta">Aramanıza uygun kamu misafirhanesi bulunamadı.</p>';
      sonrakiSayfa();
      if (bulunan.length) aracSonucu(root!, [q, seciliKurum]);
      return;
    }

    const il = ilByPlaka.get(seciliPlaka) ?? iller[0];
    if (!il) return;
    const filtreli = seciliKurum ? il.tesisler.filter((t) => t.kurum === seciliKurum) : il.tesisler;
    elBaslik.textContent = `${il.ad} Kamu Misafirhaneleri (${filtreli.length})`;
    elLink.hidden = false;
    aracSonucu(root!, [il.plaka, seciliKurum]);
    elLink.href = `/kamu-misafirhaneleri/${il.slug}/`;
    sutunlar.hidden = !filtreli.length;
    elKartlar.innerHTML = filtreli.length
      ? filtreli.map((t) => tesisSatiri(t, il.ad)).join('')
      : `<p class="km-meta">${il.ad} için "${seciliKurum}" kategorisinde kayıt bulunamadı; "Tümü" seçeneğini deneyin.</p>`;
  }

  elHarita.querySelectorAll<SVGGElement>('g[id^="il-"]').forEach((g) => {
    const plaka = g.dataset.plaka || '';
    const il = ilByPlaka.get(plaka);
    if (!il) return;
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `${il.ad} kamu misafirhaneleri (${il.tesisSayisi} tesis)`);

    const sec = () => {
      seciliPlaka = plaka;
      seciliIlKaydet(plaka);
      elAra.value = '';
      guncelle();
    };
    g.addEventListener('click', sec);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        sec();
      }
    });
    g.addEventListener('mousemove', (e) => {
      const rect = elHarita.getBoundingClientRect();
      elTooltip.textContent = `${il.plaka} ${il.ad} · ${il.tesisSayisi} tesis`;
      elTooltip.style.left = `${Math.min(rect.width - 170, Math.max(8, e.clientX - rect.left + 12))}px`;
      elTooltip.style.top = `${Math.max(8, e.clientY - rect.top - 34)}px`;
      elTooltip.hidden = false;
    });
    g.addEventListener('mouseleave', () => {
      elTooltip.hidden = true;
    });
  });

  elAra.addEventListener('input', guncelle);
  elKurumBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      seciliKurum = btn.dataset.kmKurum || '';
      elKurumBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      guncelle();
    })
  );

  const qIl = new URLSearchParams(window.location.search).get('il')?.toLocaleLowerCase('tr-TR');
  if (qIl && ilBySlug.has(qIl)) {
    seciliPlaka = ilBySlug.get(qIl)!.plaka;
  } else {
    const kayitli = seciliIlOku();
    if (kayitli && ilByPlaka.has(kayitli.plaka)) seciliPlaka = kayitli.plaka;
  }
  guncelle();
}
