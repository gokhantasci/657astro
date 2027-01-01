import { mediaCandidates, xGorseli, xAvatar, xHesap, xSayi, xZaman, xTarihSaat, xParcalar } from '../lib/x-gorsel';
import { gun } from '../lib/bicim';
import type { KurumHaberi } from '../lib/kurum-haberleri';

// Canlı güncellemeler ve arama aynı sunucu kartını kullanır.
export function xKarti(h: Partial<KurumHaberi> & Pick<KurumHaberi,'url'|'date'|'title'|'source'>) {
  const a = document.querySelector('x-gonderi.x-kart')!.cloneNode(true) as HTMLElement;
  a.querySelector<HTMLAnchorElement>('.x-ac')!.href = h.url;
  a.querySelector<HTMLButtonElement>('.x-daha')!.hidden = true;
  const { isim, kullanici, harf } = xHesap(h.institution || h.source, h.url);
  const set = (sel: string, text: string) => { const node = a.querySelector(sel); if (node) node.textContent = text; };
  set('.x-avatar span', harf);
  set('.x-kimlik strong', isim);
  set('.x-kimlik span', kullanici);
  const timeEl = a.querySelector('time')!;
  timeEl.textContent = h.createdAt ? xTarihSaat(h.date, h.createdAt) : gun(h.date);
  timeEl.dateTime = h.createdAt || h.date;
  timeEl.title = h.createdAt ? xZaman(h.createdAt) : gun(h.date);
  a.querySelector('.x-metin')!.replaceChildren(...xParcalar(h).map(p => {
    if (typeof p === 'string') return p;
    if ('bayrak' in p) {
      const bayrak = document.createElement('span');
      bayrak.className = 'x-bayrak'; bayrak.textContent = p.bayrak;
      return bayrak;
    }
    const bag = document.createElement('a');
    bag.href = p.url; bag.target = '_blank'; bag.rel = 'noopener noreferrer'; bag.textContent = p.etiket;
    return bag;
  }));
  set('.x-alt small', xZaman(h.metricsAt));
  for (const [sel, n] of [['.x-yanit', h.replies], ['.x-rt', h.retweets], ['.x-begeni', h.likes], ['.x-gorunum', h.views]] as const) {
    const el = a.querySelector<HTMLElement>(sel);
    if (!el) continue;
    el.hidden = !xSayi(n);
    if (el.lastElementChild) el.lastElementChild.textContent = xSayi(n);
  }
  a.querySelectorAll('img').forEach(img => img.remove());
  const avatar = xAvatar(h.avatar);
  const src = xGorseli(h.media);
  function image(url: string) {
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.src = url;
    return img;
  }
  if (avatar) a.querySelector('.x-avatar')!.append(image(avatar));
  if (src) {
    const img = image(src);
    img.dataset.xGorsel = h.media;
    a.querySelector('.x-daha')!.after(img);
  }
  return a;
}

function yenidenDene(img: HTMLImageElement) {
  if (!img.dataset.xGorsel) { img.remove(); return; }
  const urls = mediaCandidates(img.dataset.xGorsel || '');
  const next = urls[urls.indexOf(img.src) + 1];
  if (next) img.src = next;
  else img.remove();
}
document.addEventListener('error', e => {
  if (e.target instanceof HTMLImageElement && e.target.closest('.x-kart')) yenidenDene(e.target);
}, true);
document.querySelectorAll<HTMLImageElement>('.x-kart img').forEach(img => {
  if (img.complete && !img.naturalWidth) yenidenDene(img);
});
