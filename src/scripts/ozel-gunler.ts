import {gunHatirlatmalari} from '../lib/ozel-gunler';
import {yerelYol} from '../lib/site-yolu';
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
const items=gunHatirlatmalari(today);
if (items.length) {
  const aside = document.createElement('aside');
  aside.className = 'ozel-gunler';
  aside.setAttribute('aria-label', 'Günün hatırlatmaları');
  const inner = document.createElement('div');
  inner.className = 'container ozel-gunler__ic';
  for (const g of items) {
    const p = document.createElement('p');
    p.className = 'ozel-gunler__satir';
    const dot = document.createElement('span');
    dot.className = 'ozel-gunler__nokta';
    dot.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.className = 'ozel-gunler__metin';
    text.textContent = g.metin;
    const a = document.createElement('a');
    a.className = 'ozel-gunler__link';
    a.href = yerelYol('/ozel-gunler/');
    a.textContent = 'Takvimi incele →';
    p.append(dot, text, a);
    inner.append(p);
  }
  aside.append(inner);
  document.querySelector('main')?.prepend(aside);
}
