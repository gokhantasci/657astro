import { aracSonucu } from './arac-kullanim';
import { kusDilineCevir, metinAnalizi, osmanliHarflerineAktar } from '../lib/dil-araclari';

const root = document.querySelector<HTMLFormElement>('[data-dil-araci]');
if (root) {
  const giris = root.querySelector<HTMLTextAreaElement>('[data-dil-girdi]')!;
  const cikti = root.querySelector<HTMLTextAreaElement>('[data-dil-cikti]');
  const durum = root.querySelector<HTMLElement>('[data-dil-durum]')!;
  const kopyala = root.querySelector<HTMLButtonElement>('[data-dil-kopyala]');
  const metrikler = [...root.querySelectorAll<HTMLElement>('[data-dil-metrik]')];
  const dagilimlar = [...root.querySelectorAll<HTMLDListElement>('[data-dil-dagilim]')];
  const toplamlar = [...root.querySelectorAll<HTMLElement>('[data-dil-toplam]')];
  const format = new Intl.NumberFormat('tr-TR', {maximumFractionDigits: 2});
  const cevir = root.dataset.dilAraci === 'kus-dili' ? kusDilineCevir : osmanliHarflerineAktar;

  function guncelle() {
    const metin = giris.value;
    if (cikti && kopyala) {
      cikti.value = cevir(metin);
      kopyala.disabled = !cikti.value.trim();
      durum.textContent = metin.trim() ? 'Aktarım tamamlandı.' : '';
    } else {
      const sonuc = metinAnalizi(metin);
      for (const [i, sayi] of [sonuc.kelime, sonuc.karakter, sonuc.bosluksuz, sonuc.besVurus, sonuc.cumle, sonuc.okumaSaniye].entries()) {
        metrikler[i].textContent = format.format(sayi);
      }
      for (const [i, grup] of sonuc.gruplar.entries()) {
        toplamlar[i].textContent = format.format(grup.toplam);
        const fragment = document.createDocumentFragment();
        const satirlar = [...grup.dagilim].sort(([a, n], [b, m]) => m - n || a.localeCompare(b, 'tr'));
        for (const [karakter, adet] of satirlar) {
          const satir = document.createElement('div');
          const dt = document.createElement('dt');
          const dd = document.createElement('dd');
          dt.textContent = karakter;
          dt.dir = 'auto';
          dd.textContent = format.format(adet);
          satir.append(dt, dd);
          fragment.append(satir);
        }
        dagilimlar[i].replaceChildren(fragment);
      }
    }
    if (metin.trim()) aracSonucu(root!, metin);
  }

  root.addEventListener('submit', event => {
    event.preventDefault();
    guncelle();
  });
  giris.addEventListener('input', () => {
    if (cikti && kopyala) {
      cikti.value = '';
      kopyala.disabled = true;
      durum.textContent = '';
    } else {
      guncelle();
    }
  });
  root.querySelector<HTMLButtonElement>('[data-dil-ornek]')!.addEventListener('click', buttonEvent => {
    giris.value = (buttonEvent.currentTarget as HTMLButtonElement).dataset.dilOrnek ?? '';
    guncelle();
    giris.focus();
  });
  root.querySelector('[data-dil-temizle]')!.addEventListener('click', () => {
    giris.value = '';
    guncelle();
    giris.focus();
  });
  kopyala?.addEventListener('click', async () => {
    if (!cikti?.value) return;
    try {
      await navigator.clipboard.writeText(cikti.value);
      durum.textContent = 'Sonuç kopyalandı.';
    } catch {
      cikti.focus();
      cikti.select();
      durum.textContent = 'Sonuç seçildi. Kopyalamak için klavye kısayolunu kullanın.';
    }
  });
  root.querySelector('fieldset')!.disabled = false;
}
