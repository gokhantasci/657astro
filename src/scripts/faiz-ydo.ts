import { faizYdoHesapla, type YdoOrani } from '../lib/faiz-ydo';
import type { FaizVeri } from '../lib/mali-hesap';
import { tl, yuzde, gun, sayiOku } from '../lib/bicim';
import { aracSonucu, otomatikHesapla } from './arac-kullanim';

const kok = document.querySelector<HTMLElement>('[data-fy]');
const veriEl = document.getElementById('fy-veri');
if (kok && veriEl) {
  const veri: { faizVeri: FaizVeri; ydoTarihsel: YdoOrani[] } = JSON.parse(veriEl.textContent!);
  const tutarInp = kok.querySelector<HTMLInputElement>('#fyTutar')!;
  const basInp = kok.querySelector<HTMLInputElement>('#fyBaslangic')!;
  const bitInp = kok.querySelector<HTMLInputElement>('#fyBitis')!;
  const hataEl = kok.querySelector<HTMLElement>('[data-fy-hata]')!;
  const tablo = kok.querySelector<HTMLElement>('[data-fy-tablo]')!;
  const yaz = (k: string, v: string) => { const el = kok.querySelector(`[data-fy-cikti="${k}"]`); if (el) el.textContent = v; };
  const varsayilan = { tutar: tutarInp.value, bas: basInp.value, bit: bitInp.value };

  const hucre = (etiket: string | null, metin: string, num: boolean, baslik = false) => {
    const el = document.createElement(baslik ? 'th' : 'td');
    if (baslik) el.scope = 'row';
    if (etiket) el.dataset.etiket = etiket;
    if (num) el.className = 'num';
    el.textContent = metin;
    return el;
  };

  const hesapla = () => {
    try {
      const tutar = sayiOku(tutarInp.value);
      if (!basInp.value || !bitInp.value) throw new Error('Başlangıç ve bitiş tarihini girin.');
      const r = faizYdoHesapla({ tutar, baslangic: basInp.value, bitis: bitInp.value }, veri.faizVeri, veri.ydoTarihsel);
      hataEl.hidden = true;
      yaz('ydoToplam', tl(r.ydo.toplam));
      yaz('aciklama', `${r.gun} gün · ${r.ydo.adimlar.length} yıl başında YDO uygulandı${r.eksikYdo.length ? ` · ${r.eksikYdo.join(', ')} YDO'su henüz açıklanmadı, uygulanmadı` : ''}${r.faizHatasi ? ` · Yasal faiz: ${r.faizHatasi}` : ''}`);
      yaz('faiz', r.faiz ? tl(r.faiz.faiz) : '—');
      yaz('faizToplam', r.faiz ? tl(r.faiz.toplam) : '—');
      yaz('ydoArtis', tl(r.ydo.artis));
      yaz('ydoOran', yuzde(r.ydo.artisOrani));
      yaz('fark', r.fark !== null ? tl(r.fark) : '—');
      tablo.replaceChildren(...r.kumulatif.map((s) => {
        const tr = document.createElement('tr');
        tr.append(hucre(null, gun(s.tarih), false, true), hucre('Olay', s.etiket, false), hucre('Yasal faiz birikimi', s.faiz !== null ? tl(s.faiz) : '—', true), hucre('Anapara + faiz', s.faizliTutar !== null ? tl(s.faizliTutar) : '—', true), hucre('YDO oranı', s.ydoOrani !== undefined ? yuzde(s.ydoOrani) : '—', true), hucre('YDO ile tutar', tl(s.ydoTutari), true));
        return tr;
      }));
      aracSonucu(kok, [tutarInp.value, basInp.value, bitInp.value]);
    } catch (e) {
      hataEl.hidden = false;
      hataEl.textContent = e instanceof Error ? e.message : 'Hesaplanamadı.';
    }
  };

  kok.querySelector('[data-fy-form]')?.addEventListener('submit', (e) => { e.preventDefault(); hesapla(); });
  [tutarInp, basInp, bitInp].forEach((i) => i.addEventListener('input', hesapla));
  kok.querySelector('[data-fy-sifirla]')?.addEventListener('click', () => {
    tutarInp.value = varsayilan.tutar; basInp.value = varsayilan.bas; bitInp.value = varsayilan.bit;
    hesapla();
  });
  otomatikHesapla(kok, hesapla);
}
