import { klavyeKimligi, KLAVYE_SERVIS } from '../lib/klavye-kimlik';

/** Sıralama adı şablondan seçilir: sıfat + isim + en çok 6 rakam. Serbest metin yoktur. */
type AdYaniti = { ad: string; sifatlar: string[]; isimler: string[]; unvanlar: string[]; hata?: string };

const pencere = document.querySelector<HTMLDialogElement>('[data-ml-ad-pencere]');
if (pencere) {
  const form = pencere.querySelector<HTMLFormElement>('[data-ml-ad-form]')!;
  const sifat = form.elements.namedItem('sifat') as HTMLSelectElement;
  const isim = form.elements.namedItem('isim') as HTMLSelectElement;
  const numara = form.elements.namedItem('numara') as HTMLInputElement;
  const kaydet = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const onizleme = pencere.querySelector<HTMLElement>('[data-ml-ad-onizleme]')!;
  const hata = pencere.querySelector<HTMLElement>('[data-ml-ad-hata]')!;

  async function iste(ek: object = {}): Promise<AdYaniti> {
    const yanit = await fetch(`${KLAVYE_SERVIS}/ad`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kimlik: klavyeKimligi(), ...ek }),
    });
    const sonuc = await yanit.json().catch(() => ({}));
    if (!yanit.ok) throw new Error(yanit.status === 409 && sonuc.hata ? sonuc.hata : yanit.status === 429 ? 'Çok sık denediniz. Birkaç dakika sonra yeniden deneyin.' : 'Ad kaydedilemedi. Bağlantınızı kontrol edip yeniden deneyin.');
    return sonuc;
  }

  function ciz() {
    onizleme.textContent = [sifat.value, isim.value, numara.value].filter(Boolean).join(' ');
    hata.textContent = '';
  }

  const secenekler = (liste: string[]) =>
    [...liste].sort((a, b) => a.localeCompare(b, 'tr')).map((x) => new Option(x, x));
  function grup(baslik: string, liste: string[]) {
    const el = document.createElement('optgroup');
    el.label = baslik;
    el.append(...secenekler(liste));
    return el;
  }

  async function ac(oneri?: AdYaniti) {
    if (pencere!.open) return;
    pencere!.querySelector('[data-ml-ad-vazgec]')!.textContent = oneri ? 'Şimdilik geç' : 'Vazgeç';
    hata.textContent = '';
    onizleme.textContent = 'Yükleniyor…';
    kaydet.disabled = true;
    pencere!.showModal();
    try {
      const veri = oneri ?? await iste();
      if (!pencere!.open) return;
      sifat.replaceChildren(...secenekler(veri.sifatlar));
      isim.replaceChildren(grup('Kamu görevleri', veri.unvanlar ?? []), grup('Hayvanlar', veri.isimler));
      // "Usta Uğur Böceği 82": ilk sözcük sıfat, sondaki rakamlar numara, kalanı isim.
      const parca = /^(\S+) (.+?)(?: ([0-9]{1,6}))?$/.exec(veri.ad);
      if (parca) [sifat.value, isim.value, numara.value] = [parca[1], parca[2], parca[3] ?? ''];
      kaydet.disabled = false;
      ciz();
      sifat.focus();
    } catch {
      onizleme.textContent = '';
      hata.textContent = 'Seçenekler alınamadı. Pencereyi kapatıp yeniden deneyin.';
    }
  }

  document.addEventListener('op:ilk-ad', e => void ac((e as CustomEvent<AdYaniti>).detail), { once: true });
  document.addEventListener('click', (e) => {
    if ((e.target as Element).closest?.('[data-ml-ad-ac]')) void ac();
  });
  numara.addEventListener('input', () => {
    numara.value = numara.value.replace(/[^0-9]/g, '').slice(0, 6);
  });
  form.addEventListener('input', ciz);
  pencere.querySelector('[data-ml-ad-vazgec]')!.addEventListener('click', () => pencere.close());
  pencere.querySelector('[data-ml-ad-rastgele]')!.addEventListener('click', () => {
    if (!sifat.options.length) return;
    sifat.selectedIndex = Math.floor(Math.random() * sifat.options.length);
    isim.selectedIndex = Math.floor(Math.random() * isim.options.length);
    numara.value = String(Math.floor(Math.random() * 990) + 10);
    ciz();
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    kaydet.disabled = true;
    hata.textContent = '';
    try {
      const cevap = await iste({ sifat: sifat.value, isim: isim.value, numara: numara.value });
      const { ad } = cevap;
      pencere.close();
      document.dispatchEvent(new CustomEvent('op:ad-kaydedildi', { detail: cevap }));
      document.dispatchEvent(new CustomEvent('op:siralama-adi', { detail: ad }));
    } catch (err) {
      hata.textContent = err instanceof TypeError ? 'Bağlantı kurulamadı. Yeniden deneyin.' : (err as Error).message;
    } finally {
      kaydet.disabled = false;
    }
  });
}
