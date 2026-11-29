import { aracSonucu } from './arac-kullanim';
import { gebelikHesapla, kaloriHesapla, kanHacmi, kanTipiYaz, olasiKanTipleri, sigaraMaliyeti, suReferansi, type Cinsiyet, type KanTipi } from '../lib/saglik-hesaplama';

const root = document.querySelector<HTMLElement>('[data-saglik-araci]');
if (root) {
  const form = root.querySelector<HTMLFormElement>('form')!;
  const deger = root.querySelector<HTMLElement>('[data-saglik-deger]')!;
  const dokum = root.querySelector<HTMLDListElement>('[data-saglik-dokum]')!;
  const durum = root.querySelector<HTMLElement>('[data-saglik-durum]')!;
  const tarih = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeZone: 'UTC' });
  const para = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });
  const tam = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
  let girdiSurumu = 0;
  const litre = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 2 });

  if (root.dataset.saglikAraci === 'gebelik-haftasi') {
    const bugun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format();
    const sonAdet = form.elements.namedItem('son-adet') as HTMLInputElement;
    const referans = form.elements.namedItem('referans') as HTMLInputElement;
    sonAdet.max = bugun;
    referans.max = bugun;
    referans.defaultValue = bugun;
  }

  function temizle() {
    deger.textContent = '';
    dokum.replaceChildren();
    durum.textContent = '';
  }

  function goster(ana: string, satirlar: [string, string][] = []) {
    deger.textContent = ana;
    dokum.replaceChildren(...satirlar.map(([etiket, deger]) => {
      const satir = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = etiket;
      dd.textContent = deger;
      satir.append(dt, dd);
      return satir;
    }));
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    temizle();
    const veri = new FormData(form);
    const metin = (ad: string) => String(veri.get(ad) ?? '');
    const sayi = (ad: string) => Number(metin(ad));
    const cinsiyet = metin('cinsiyet') as Cinsiyet;
    try {
      switch (root.dataset.saglikAraci) {
        case 'gebelik-haftasi': {
          const r = gebelikHesapla(metin('son-adet'), metin('referans'));
          const kalan = r.kalanGun < 0 ? `Tahmini tarih ${-r.kalanGun} gün önceydi` : `${r.kalanGun} gün`;
          goster(`${r.hafta} hafta ${r.gun} gün`, [['Tahmini doğum tarihi', tarih.format(r.dogum)], ['Tahmini doğum tarihine kalan süre', kalan]]);
          break;
        }
        case 'gunluk-kalori-ihtiyaci': {
          const r = kaloriHesapla(cinsiyet, sayi('kilo'), sayi('boy'), sayi('yas'), sayi('hareket'));
          goster(`Yaklaşık ${tam.format(r.toplam)} kcal/gün`, [['Dinlenme enerjisi', `${tam.format(r.dinlenme)} kcal/gün`], ['Hareket çarpanı', litre.format(sayi('hareket'))]]);
          break;
        }
        case 'gunluk-su-ihtiyaci':
          goster(`${litre.format(suReferansi(cinsiyet))} litre/gün`, [['Kapsam', 'Yiyeceklerdeki su ve tüm içecekler']]);
          break;
        case 'kan-grubu':
          goster(olasiKanTipleri(metin('anne') as KanTipi, metin('baba') as KanTipi).map(kanTipiYaz).join(', '));
          break;
        case 'sigara-maliyeti': {
          const r = sigaraMaliyeti(sayi('gunluk'), sayi('paket'), sayi('fiyat'), sayi('yil'), sayi('ay'), sayi('gun'));
          const satirlar: [string, string][] = [['Günlük', para.format(r.gunluk)], ['Haftalık (7 gün)', para.format(r.haftalik)], ['Aylık (30 gün)', para.format(r.aylik)], ['Yıllık (365 gün)', para.format(r.yillik)]];
          if (r.gecmisGun) satirlar.push([`Geçmiş dönem (${tam.format(r.gecmisGun)} gün)`, para.format(r.gecmis)]);
          goster(`${para.format(r.yillik)} / yıl`, satirlar);
          break;
        }
        case 'vucut-kan-hacmi': {
          const r = kanHacmi(cinsiyet, sayi('boy'), sayi('kilo'));
          goster(`Yaklaşık ${litre.format(r)} litre`, [['Mililitre karşılığı', `${tam.format(r * 1000)} mL`]]);
          break;
        }
      }
      // Kullanım servisine yalnız sayfa anahtarı gider. Form verileri imzaya alınmaz.
      aracSonucu(root, girdiSurumu);
    } catch (error) {
      durum.textContent = error instanceof RangeError ? error.message : 'Hesaplama tamamlanamadı.';
    }
  });
  function girdiDegisti() {
    girdiSurumu++;
    temizle();
  }
  form.addEventListener('input', girdiDegisti);
  form.addEventListener('change', girdiDegisti);
  form.addEventListener('reset', girdiDegisti);
  form.querySelector('fieldset')!.disabled = false;
}
