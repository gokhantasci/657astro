import { aracKullanildi, aracSonucu } from './arac-kullanim';
import { cekilisYap, cinTakvimiYorumu, klimaKapasitesi, parolaUret, romaDonustur, rusTakvimiYorumu } from '../lib/diger-araclar';

const root = document.querySelector<HTMLElement>('[data-diger-arac]');
if (root) {
  const form = root.querySelector<HTMLFormElement>('[data-diger-form]')!;
  const cikti = root.querySelector<HTMLElement>('[data-diger-sonuc]')!;
  const durum = root.querySelector<HTMLElement>('[data-diger-durum]')!;
  const kopyala = root.querySelector<HTMLButtonElement>('[data-diger-kopyala]');
  const format = new Intl.NumberFormat('tr-TR', {maximumFractionDigits: 2});
  const id = root.dataset.digerArac;
  let sonuc = '';

  function temizle() {
    sonuc = '';
    cikti.replaceChildren();
    durum.textContent = '';
    if (kopyala) kopyala.disabled = true;
  }

  function satir(metin: string, sinif?: string) {
    const p = document.createElement('p');
    p.textContent = metin;
    if (sinif) p.className = sinif;
    cikti.append(p);
  }

  function degerGoster(metin: string, ayrinti?: string) {
    sonuc = metin;
    satir(metin, 'diger-deger');
    if (ayrinti) satir(ayrinti);
  }

  function kazananlariGoster(baslik: string, kisiler: {sira: number; ad: string}[]) {
    if (!kisiler.length) return [];
    const h3 = document.createElement('h3');
    h3.textContent = baslik;
    const liste = document.createElement('ol');
    const satirlar = kisiler.map(kisi => `${kisi.ad} (liste sırası ${kisi.sira})`);
    for (const metin of satirlar) {
      const li = document.createElement('li');
      li.textContent = metin;
      liste.append(li);
    }
    cikti.append(h3, liste);
    return [baslik, ...satirlar];
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    temizle();
    const veri = new FormData(form);
    const metin = (ad: string) => String(veri.get(ad) ?? '');
    const sayi = (ad: string) => Number(metin(ad));
    try {
      switch (id) {
        case 'cin-takvimi': {
          const r = cinTakvimiYorumu(metin('anne'), metin('referans'));
          degerGoster(r.yorum, `Geleneksel yaş ${r.yas} · ${r.ay}. ay${r.artikAy ? ' (artık ay)' : ''}`);
          break;
        }
        case 'rus-takvimi': {
          const r = rusTakvimiYorumu(metin('anne'), metin('baba'), metin('referans'));
          degerGoster(r.yorum, `Varsayımsal döngüde anne ${format.format(r.anneGun)} gün · baba ${format.format(r.babaGun)} gün`);
          break;
        }
        case 'klima-btu': {
          const r = klimaKapasitesi(metin('bolge') as Parameters<typeof klimaKapasitesi>[0], sayi('alan'), sayi('kisi'));
          degerGoster(`${format.format(r.alanYuku + r.kisiYuku)} BTU/h`,
            `Alan yükü ${format.format(r.alanYuku)} BTU/h · Kişi yükü ${format.format(r.kisiYuku)} BTU/h`);
          break;
        }
        case 'roma-rakamlari':
          degerGoster(romaDonustur(metin('metin')));
          break;
        case 'cekilis': {
          const r = cekilisYap(metin('metin'), sayi('asil'), sayi('yedek'));
          sonuc = [...kazananlariGoster('Asıl kazananlar', r.asil), ...kazananlariGoster('Yedek kazananlar', r.yedek)].join('\n');
          satir(`${format.format(r.toplam)} katılımcı arasından seçildi.`);
          break;
        }
        case 'parola-olusturma':
          degerGoster(parolaUret(sayi('uzunluk'), veri.getAll('grup').map(String)));
          break;
      }
      durum.textContent = 'Sonuç hazır.';
      if (kopyala) kopyala.disabled = !sonuc;
      if (id === 'cekilis' || id === 'parola-olusturma') void aracKullanildi(id);
      else aracSonucu(root!, [...veri.values()]);
    } catch (hata) {
      durum.textContent = hata instanceof RangeError ? hata.message : 'İşlem tamamlanamadı.';
    }
  });
  form.addEventListener('input', temizle);
  form.addEventListener('reset', temizle);
  kopyala?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(sonuc);
      durum.textContent = 'Sonuç kopyalandı.';
    } catch {
      const secim = window.getSelection();
      const aralik = document.createRange();
      aralik.selectNodeContents(cikti);
      secim?.removeAllRanges();
      secim?.addRange(aralik);
      durum.textContent = 'Sonuç seçildi. Klavye kısayoluyla kopyalayabilirsiniz.';
    }
  });
  form.querySelector('fieldset')!.disabled = false;
}
