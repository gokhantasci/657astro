import { ydoProjeksiyon, ydoTutarGuncelle, type TuikAylikVeri, type YdoKaydi } from '../lib/tuik-endeksler';
import { tl, yuzde, ondalik, sayiOku } from '../lib/bicim';
import { aracSonucu, otomatikHesapla } from './arac-kullanim';

const kok = document.querySelector<HTMLElement>('[data-ydo]');
const veriEl = document.getElementById('ydo-veri');
if (kok && veriEl) {
  const veri: {
    ydoTarihsel: YdoKaydi[];
    yufeAylar: TuikAylikVeri[];
    gelecekYil: number;
  } = JSON.parse(veriEl.textContent!);

  const tutarInp = kok.querySelector<HTMLInputElement>('#ydoTutar')!;
  const yilSel = kok.querySelector<HTMLSelectElement>('#ydoYil')!;
  const projKutu = kok.querySelector<HTMLElement>('[data-ydo-proj-kutu]')!;
  const projGirisler = [...kok.querySelectorAll<HTMLInputElement>('[data-ydo-ay]')];
  const hataEl = kok.querySelector<HTMLElement>('[data-ydo-hata]')!;
  const yaz = (k: string, v: string) => {
    const el = kok.querySelector(`[data-ydo-cikti="${k}"]`);
    if (el) el.textContent = v;
  };

  const hesapla = () => {
    const tutar = sayiOku(tutarInp.value);
    if (!Number.isFinite(tutar) || tutar < 0) {
      hataEl.hidden = false;
      hataEl.textContent = 'Geçerli bir tutar (0 TL veya üzeri) girin.';
      return;
    }

    const secim = yilSel.value;
    const projModu = secim === 'projeksiyon';
    projKutu.hidden = !projModu;

    let oran = 0;
    let yillikBilgi = '—';
    let aciklama = '';

    if (projModu) {
      const tahminler: Record<string, number> = {};
      for (const inp of projGirisler) {
        const ham = inp.value.trim();
        const v = ham === '' ? 0 : sayiOku(ham);
        if (!Number.isFinite(v) || v <= -100) {
          inp.setAttribute('aria-invalid', 'true');
          hataEl.hidden = false;
          hataEl.textContent = 'Aylık Yİ-ÜFE tahmin oranı −%100’den büyük olmalıdır.';
          return;
        }
        inp.removeAttribute('aria-invalid');
        tahminler[inp.dataset.ydoAy!] = v;
      }
      const p = ydoProjeksiyon(veri.yufeAylar, veri.gelecekYil, tahminler);
      oran = p.ydoOrani;
      yillikBilgi = yuzde(p.yillikEkimOrani);
      aciklama = `Ekim ${veri.gelecekYil} muhtemel YDO (VUK 298/B 12 ay ortalama tahmini)`;
      p.son12.forEach((a, i) => {
        const span = kok.querySelector(`[data-ydo-endeks="${i}"]`);
        if (span) span.textContent = ondalik(a.endeks);
      });
    } else {
      const kayit = veri.ydoTarihsel.find((x) => String(x.yil) === secim) ?? veri.ydoTarihsel[veri.ydoTarihsel.length - 1];
      oran = kayit.ekimOnIkiAyOrtalama;
      yillikBilgi = kayit.ekimYillik !== null ? yuzde(kayit.ekimYillik) : '—';
      aciklama = `${kayit.yil} yılı resmî Ekim Yİ-ÜFE 12 aylık ortalaması`;
    }

    hataEl.hidden = true;
    const r = ydoTutarGuncelle(tutar, oran);
    yaz('yeniTutar', tl(r.yeniTutar));
    yaz('aciklama', aciklama);
    yaz('oran', yuzde(r.oran));
    yaz('artis', tl(r.artisTutari));
    yaz('yillik', yillikBilgi);

    aracSonucu(kok, [tutarInp.value, secim, ...(projModu ? projGirisler.map((i) => i.value) : [])]);
  };

  // Tahminler bu tarayıcıda hatırlanır; resmî aylar her zaman veri dosyasından gelir.
  const KAYIT = `657:ydo-tahmin:${veri.gelecekYil}`;
  const tahminler = () => projGirisler.filter((i) => !i.readOnly);
  try {
    const kayit = JSON.parse(localStorage.getItem(KAYIT) ?? '{}');
    tahminler().forEach((i) => { const k = kayit[i.dataset.ydoAy!]; if (typeof k === 'string') i.value = k.trim() === '' ? '0' : k; });
  } catch { /* kayıt okunamadı */ }
  const kaydet = () => {
    try { localStorage.setItem(KAYIT, JSON.stringify(Object.fromEntries(tahminler().map((i) => [i.dataset.ydoAy!, i.value])))); } catch { /* gizli pencere */ }
  };
  tahminler().forEach((i) => i.addEventListener('change', () => { if (i.value.trim() === '') { i.value = '0'; hesapla(); kaydet(); } }));

  tutarInp.addEventListener('input', hesapla);
  yilSel.addEventListener('change', hesapla);
  projGirisler.forEach((i) => i.addEventListener('input', () => { hesapla(); kaydet(); }));
  kok.querySelector('[data-ydo-form]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    hesapla();
  });
  kok.querySelector('[data-ydo-sifirla]')?.addEventListener('click', () => {
    tutarInp.value = '10.000';
    yilSel.value = 'projeksiyon';
    projGirisler.filter((i) => !i.readOnly).forEach((i) => { i.value = '0'; });
    kaydet();
    hesapla();
  });
  otomatikHesapla(kok, hesapla);
}
