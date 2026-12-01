import { alimGucuHesapla, ayEtiketi, ayAnahtari, type TuikAylikVeri } from '../lib/tuik-endeksler';
import { tl, yuzde, ondalik, sayiOku } from '../lib/bicim';
import { aracSonucu, otomatikHesapla } from './arac-kullanim';

interface DetaySeri {
  anahtar: string;
  ad: string;
  endeksler: number[];
}

const kok = document.querySelector<HTMLElement>('[data-alim-gucu]');
const veriEl = document.getElementById('ag-veri');
if (kok && veriEl) {
  const veri: {
    tufe: TuikAylikVeri[];
    yufe: TuikAylikVeri[];
    detayAylar?: string[];
    seriler?: DetaySeri[];
  } = JSON.parse(veriEl.textContent!);
  const haritaTufe = new Map(veri.tufe.map((x) => [ayAnahtari(x.yil, x.ay), x]));
  const haritaYufe = new Map(veri.yufe.map((x) => [ayAnahtari(x.yil, x.ay), x]));
  const detayAyIndeks = new Map((veri.detayAylar ?? []).map((k, i) => [k, i]));
  const seriHarita = new Map((veri.seriler ?? []).map((s) => [s.anahtar, s]));

  const tutarInp = kok.querySelector<HTMLInputElement>('#agTutar')!;
  const turSel = kok.querySelector<HTMLSelectElement>('#agTur')!;
  const basSel = kok.querySelector<HTMLSelectElement>('#agBas')!;
  const bitSel = kok.querySelector<HTMLSelectElement>('#agBit')!;
  const hataEl = kok.querySelector<HTMLElement>('[data-ag-hata]')!;
  const yaz = (k: string, v: string) => {
    const el = kok.querySelector(`[data-ag-cikti="${k}"]`);
    if (el) el.textContent = v;
  };

  const hesapla = () => {
    const tutar = sayiOku(tutarInp.value);
    if (!Number.isFinite(tutar) || tutar <= 0) {
      hataEl.hidden = false;
      hataEl.textContent = 'Sıfırdan büyük geçerli bir TL tutarı girin.';
      return;
    }
    if (basSel.value >= bitSel.value) {
      hataEl.hidden = false;
      hataEl.textContent = 'Bitiş ayı başlangıç ayından sonra olmalıdır.';
      return;
    }

    const tBas = haritaTufe.get(basSel.value);
    const tBit = haritaTufe.get(bitSel.value);
    const yBas = haritaYufe.get(basSel.value);
    const yBit = haritaYufe.get(bitSel.value);
    if (!tBas || !tBit || !yBas || !yBit) {
      hataEl.hidden = false;
      hataEl.textContent = 'Seçilen tarih aralığı için TÜİK verisi bulunamadı.';
      return;
    }
    hataEl.hidden = true;

    const rTufe = alimGucuHesapla(tutar, tBas.endeks, tBit.endeks);
    const rYufe = alimGucuHesapla(tutar, yBas.endeks, yBit.endeks);
    const basIdx = detayAyIndeks.get(basSel.value) ?? -1;
    const bitIdx = detayAyIndeks.get(bitSel.value) ?? -1;

    let ana = turSel.value === 'yufe' ? rYufe : rTufe;
    let etiket = turSel.value === 'yufe' ? 'Yİ-ÜFE (2003=100)' : 'TÜFE (2025=100)';
    const ozelSeri = seriHarita.get(turSel.value);
    if (ozelSeri && basIdx >= 0 && bitIdx >= 0) {
      const bVal = ozelSeri.endeksler[basIdx];
      const sVal = ozelSeri.endeksler[bitIdx];
      if (bVal > 0 && sVal > 0) {
        ana = alimGucuHesapla(tutar, bVal, sVal);
        etiket = `${ozelSeri.ad} (2025=100)`;
      }
    }
    const basAd = ayEtiketi(tBas.yil, tBas.ay);
    const bitAd = ayEtiketi(tBit.yil, tBit.ay);

    yaz('yeniTutar', tl(ana.yeniTutar));
    yaz('aciklama', `${basAd} → ${bitAd} (${etiket})`);
    yaz('enflasyon', yuzde(ana.enflasyonOrani));
    yaz('fark', tl(ana.farkTutari));
    yaz('carpan', `${ondalik(ana.carpan)} kat`);
    yaz('kayip', `%${ondalik(ana.alimGucuKaybi)} (reel karşılığı ${tl(ana.reelDeger)})`);

    yaz('tufeSonuc', tl(rTufe.yeniTutar));
    yaz('tufeOran', yuzde(rTufe.enflasyonOrani));
    yaz('yufeSonuc', tl(rYufe.yeniTutar));
    yaz('yufeOran', yuzde(rYufe.enflasyonOrani));

    if (basIdx >= 0 && bitIdx >= 0) {
      kok.querySelectorAll<HTMLTableRowElement>('[data-ag-grup-satir]').forEach((satir) => {
        const s = seriHarita.get(satir.dataset.agGrupSatir ?? '');
        if (!s) return;
        const bVal = s.endeksler[basIdx];
        const sVal = s.endeksler[bitIdx];
        if (!(bVal > 0) || !(sVal > 0)) return;
        const rGrup = alimGucuHesapla(tutar, bVal, sVal);
        const oranEl = satir.querySelector('[data-ag-g-oran]');
        const sonucEl = satir.querySelector('[data-ag-g-sonuc]');
        if (oranEl) oranEl.textContent = yuzde(rGrup.enflasyonOrani);
        if (sonucEl) {
          const strong = document.createElement('strong');
          strong.textContent = tl(rGrup.yeniTutar);
          sonucEl.replaceChildren(strong);
        }
      });
    }

    aracSonucu(kok, [tutarInp.value, turSel.value, basSel.value, bitSel.value]);
  };

  [tutarInp].forEach((el) => el.addEventListener('input', hesapla));
  [turSel, basSel, bitSel].forEach((el) => el.addEventListener('change', hesapla));
  kok.querySelector('[data-ag-form]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    hesapla();
  });
  kok.querySelector('[data-ag-sifirla]')?.addEventListener('click', () => {
    tutarInp.value = '100.000';
    turSel.value = 'tufe';
    basSel.value = '2020-01';
    bitSel.value = basSel.options[0]?.value && veri.tufe.length ? ayAnahtari(veri.tufe[veri.tufe.length - 1].yil, veri.tufe[veri.tufe.length - 1].ay) : bitSel.value;
    hesapla();
  });
  otomatikHesapla(kok, hesapla);
}
