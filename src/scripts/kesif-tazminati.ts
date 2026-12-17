import {aracSonucu,otomatikHesapla} from './arac-kullanim';
import { kesifTazminati } from '../lib/kesif-tazminati';
import { tl, katsayi } from '../lib/bicim';

const form = document.querySelector<HTMLFormElement>('#kesif-form');
if (form) {
  const veri = JSON.parse(document.querySelector('#kesif-veri')!.textContent!) as {
    gorevler: { id: string; ad: string; gosterge: number }[];
    donemler: { baslangic: string; aylik: number; damga: number | null }[];
    enYuksek: number;
  };
  const alan = (ad: string) => form.elements.namedItem(ad) as HTMLInputElement | HTMLSelectElement;
  const out = (k: string) => document.querySelector<HTMLElement>(`[data-kesif-cikti="${k}"]`)!;
  const hata = document.querySelector<HTMLElement>('[data-kesif-hata]')!;
  const hesapla = () => {
    const g = veri.gorevler.find(x => x.id === alan('gorev').value)!;
    const d = veri.donemler.find(x => x.baslangic === alan('donem').value)!;
    const adet = Number(alan('adet').value);
    const gecerli = Number.isInteger(adet) && adet >= 1 && adet <= 500;
    hata.hidden = gecerli;
    hata.textContent = gecerli ? '' : 'Keşif sayısı 1 ile 500 arasında tam sayı olmalı.';
    if (!gecerli) {
      for (const k of ['brut', 'birim', 'damga', 'net']) out(k).textContent = '—';
      return;
    }
    const r = kesifTazminati(g.gosterge, d.aylik, adet, veri.enYuksek, d.damga);
    out('brut').textContent = tl(r.brut);
    out('aciklama').textContent = `${g.ad} · ${g.gosterge} gösterge · ${adet} keşif`;
    out('formul').textContent = `${g.gosterge} × ${katsayi(d.aylik)}${adet > 1 ? ` × ${adet}` : ''}`;
    out('birim').textContent = tl(r.birim);
    out('damga').textContent = r.damga === null ? '—' : tl(r.damga);
    out('net').textContent = r.net === null ? '—' : tl(r.net);
    out('tavan').textContent = tl(r.tavan);
    out('uyari').hidden = !r.tavanAsildi;
    out('uyari').textContent = r.tavanAsildi ? `Hesaplanan ${tl(r.toplam)} aylık üst sınırı aşıyor; ${tl(r.tavan)} ödenir.` : '';
    aracSonucu(form!);
  };
  form.addEventListener('input', hesapla);
  form.addEventListener('change', hesapla);
  form.addEventListener('submit', e => { e.preventDefault(); hesapla(); });
  document.querySelector('[data-kesif-sifirla]')!.addEventListener('click', () => { form.reset(); form.dispatchEvent(new Event('change')); });
  otomatikHesapla(form,hesapla);
}
