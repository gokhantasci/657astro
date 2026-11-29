import { aracKullanildi, aracSonucu } from './arac-kullanim';
import { baglantiAdresiniOku, metinOzetleri, rastgeleTamSayilar } from '../lib/bilgisayar-araclari';

const root = document.querySelector<HTMLElement>('[data-bilgisayar]');
if (root) {
  const sonuc = root.querySelector<HTMLElement>('[data-bilg-sonuc]')!;
  const durum = root.querySelector<HTMLElement>('[data-bilg-durum]')!;
  const kopyala = root.querySelector<HTMLButtonElement>('[data-bilg-kopyala]')!;
  const sorgula = root.querySelector<HTMLButtonElement>('[data-ip-goster]');
  const form = root.querySelector<HTMLFormElement>('[data-bilg-form]');
  let sonucMetni = '';

  function sonucGoster(icerik: Node | null, metin = '', bildirim = '') {
    sonuc.replaceChildren(...(icerik ? [icerik] : []));
    sonucMetni = metin;
    durum.textContent = bildirim;
    kopyala.disabled = !metin;
  }

  kopyala.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(sonucMetni);
      durum.textContent = 'Sonuç kopyalandı.';
    } catch {
      const secim = window.getSelection();
      const aralik = document.createRange();
      aralik.selectNodeContents(sonuc);
      secim?.removeAllRanges();
      secim?.addRange(aralik);
      durum.textContent = 'Sonuç seçildi. Klavye kısayoluyla kopyalayabilirsiniz.';
    }
  });

  if (sorgula) {
    sorgula.addEventListener('click', async () => {
      sorgula.disabled = true;
      sonucGoster(null, '', 'Bağlantı bilgisi alınıyor…');
      try {
        const yanit = await fetch('/cdn-cgi/trace', {
          cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(8000),
        });
        const ip = yanit.ok ? baglantiAdresiniOku(await yanit.text()) : null;
        if (!ip) throw new Error('IP alanı yok');
        const deger = document.createElement('p');
        const kod = document.createElement('code');
        kod.textContent = ip.adres;
        deger.append(kod);
        sonucGoster(deger, ip.adres, ip.surum + ' adresi alındı.');
        void aracKullanildi('ip-adresim');
      } catch {
        sonucGoster(null, '', 'IP adresi alınamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.');
      } finally {
        sorgula.disabled = false;
      }
    });
    sorgula.disabled = false;
  }

  if (form) {
    form.addEventListener('input', () => sonucGoster(null));
    form.addEventListener('reset', () => sonucGoster(null));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const metin = form.querySelector<HTMLTextAreaElement>('textarea')?.value;
      if (metin !== undefined) {
        const ozetler = metinOzetleri(metin);
        const liste = document.createElement('dl');
        for (const {ad, ozet} of ozetler) {
          const satir = document.createElement('div');
          const dt = document.createElement('dt');
          const dd = document.createElement('dd');
          const kod = document.createElement('code');
          dt.textContent = ad;
          kod.textContent = ozet;
          dd.append(kod);
          satir.append(dt, dd);
          liste.append(satir);
        }
        sonucGoster(liste, ozetler.map(({ad, ozet}) => `${ad} ${ozet}`).join('\n'), 'Dört özet hesaplandı.');
        aracSonucu(root!, metin);
        return;
      }
      const sayi = (ad: string) => (form.elements.namedItem(ad) as HTMLInputElement).valueAsNumber;
      const benzersiz = (form.elements.namedItem('tekil') as HTMLInputElement).checked;
      try {
        const liste = rastgeleTamSayilar(sayi('alt'), sayi('ust'), sayi('adet'), benzersiz);
        const deger = document.createElement('p');
        deger.textContent = liste.join(', ');
        sonucGoster(deger, deger.textContent, `${liste.length} sayı üretildi.`);
        void aracKullanildi('rastgele-sayi');
      } catch (hata) {
        sonucGoster(null, '', hata instanceof RangeError ? hata.message : 'Sayı üretilemedi.');
      }
    });
    form.querySelector('fieldset')!.disabled = false;
  }
}
