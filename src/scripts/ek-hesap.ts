import { aracSonucu, aracSonucuIptal, otomatikHesapla } from './arac-kullanim';
import { ekHesapBul } from '../lib/ek-hesaplar/index';

const form = document.querySelector<HTMLFormElement>('#ek-hesap-form');
if (form) {
  const id = form.dataset.ehId ?? '';
  const tanim = ekHesapBul(id);
  const anaEl = document.querySelector<HTMLElement>('[data-eh-ana]');
  const etiketEl = document.querySelector<HTMLElement>('[data-eh-etiket]');
  const notEl = document.querySelector<HTMLElement>('[data-eh-not]');
  const dokumEl = document.querySelector<HTMLElement>('[data-eh-dokum]');
  const hataEl = document.querySelector<HTMLElement>('[data-eh-hata]');
  const sifirlaBtn = document.querySelector<HTMLButtonElement>('[data-eh-sifirla]');

  const degerleriOku = (): Record<string, string> => {
    const out: Record<string, string> = {};
    const fd = new FormData(form);
    for (const [k, v] of fd.entries()) out[k] = String(v);
    return out;
  };

  const hesapla = () => {
    if (!tanim || !anaEl || !notEl || !dokumEl || !hataEl) return;
    try {
      hataEl.hidden = true;
      const r = tanim.hesapla(degerleriOku());
      anaEl.textContent = r.ana;
      if (etiketEl) etiketEl.textContent = r.etiket ?? tanim.kisa;
      notEl.textContent = r.not ?? '';
      dokumEl.replaceChildren();
      for (const [k, v] of r.satirlar ?? []) {
        const tr = document.createElement('tr');
        const th = document.createElement('th');
        th.scope = 'row';
        th.textContent = k;
        const td = document.createElement('td');
        td.className = 'num';
        td.textContent = v;
        tr.append(th, td);
        dokumEl.append(tr);
      }
      aracSonucu(form);
    } catch (err) {
      aracSonucuIptal();
      hataEl.textContent = err instanceof Error ? err.message : 'Hesaplama sırasında bir hata oluştu.';
      hataEl.hidden = false;
    }
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    hesapla();
  });
  form.addEventListener('input', hesapla);
  form.addEventListener('change', hesapla);
  sifirlaBtn?.addEventListener('click', () => {
    form.reset();
    hesapla();
  });
  otomatikHesapla(form, hesapla);
}
