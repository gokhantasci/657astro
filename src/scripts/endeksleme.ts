import { endekslemeHesapla, ayEtiketi, ayAnahtari, type TuikAylikVeri } from '../lib/tuik-endeksler';
import { tl, yuzde, ondalik, sayiOku } from '../lib/bicim';
import { aracSonucu, otomatikHesapla } from './arac-kullanim';

const kok = document.querySelector<HTMLElement>('[data-endeksleme]');
const veriEl = document.getElementById('endeks-veri');
if (kok && veriEl) {
  const veri: { tufe: TuikAylikVeri[]; yufe: TuikAylikVeri[] } = JSON.parse(veriEl.textContent!);
  const haritaTufe = new Map(veri.tufe.map((x) => [ayAnahtari(x.yil, x.ay), x]));
  const haritaYufe = new Map(veri.yufe.map((x) => [ayAnahtari(x.yil, x.ay), x]));

  const tutarInp = kok.querySelector<HTMLInputElement>('#enTutar')!;
  const basSel = kok.querySelector<HTMLSelectElement>('#enBas')!;
  const bitSel = kok.querySelector<HTMLSelectElement>('#enBit')!;
  const sablonSel = kok.querySelector<HTMLSelectElement>('#enSablon')!;
  const agirlikInp = kok.querySelector<HTMLInputElement>('#enTufeAgirlik')!;
  const yufeAgirlikEl = kok.querySelector<HTMLElement>('[data-en-yufe-agirlik]')!;
  const hataEl = kok.querySelector<HTMLElement>('[data-en-hata]')!;
  const yaz = (k: string, v: string) => {
    const el = kok.querySelector(`[data-en-cikti="${k}"]`);
    if (el) el.textContent = v;
  };

  const sablonUygula = () => {
    if (sablonSel.value === 'karma') agirlikInp.value = '50';
    else if (sablonSel.value === 'yufe') agirlikInp.value = '0';
    else if (sablonSel.value === 'tufe') agirlikInp.value = '100';
  };

  const hesapla = () => {
    const tutar = sayiOku(tutarInp.value);
    const agirlik = Number(agirlikInp.value);
    yufeAgirlikEl.textContent = Number.isFinite(agirlik) && agirlik >= 0 && agirlik <= 100 ? `%${100 - agirlik}` : '—';

    if (!Number.isFinite(tutar) || tutar <= 0) {
      hataEl.hidden = false;
      hataEl.textContent = 'Sıfırdan büyük bir sözleşme tutarı girin.';
      return;
    }
    if (!Number.isFinite(agirlik) || agirlik < 0 || agirlik > 100) {
      hataEl.hidden = false;
      hataEl.textContent = 'TÜFE ağırlığı %0 ile %100 arasında olmalıdır.';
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
      hataEl.textContent = 'Seçilen aylar için endeks kaydı bulunamadı.';
      return;
    }
    hataEl.hidden = true;

    const r = endekslemeHesapla(tutar, tBas.endeks, tBit.endeks, yBas.endeks, yBit.endeks, agirlik);
    yaz('yeniTutar', tl(r.yeniTutar));
    yaz('aciklama', `${ayEtiketi(tBas.yil, tBas.ay)} → ${ayEtiketi(tBit.yil, tBit.ay)} (%${r.tufeAgirlik} TÜFE + %${r.yufeAgirlik} Yİ-ÜFE)`);
    yaz('karmaOran', yuzde(r.karmaOran));
    yaz('artis', tl(r.artisTutari));
    yaz('tufeOran', `${yuzde(r.tufeOran)} (${ondalik(tBas.endeks)} → ${ondalik(tBit.endeks)})`);
    yaz('yufeOran', `${yuzde(r.yufeOran)} (${ondalik(yBas.endeks)} → ${ondalik(yBit.endeks)})`);

    aracSonucu(kok, [tutarInp.value, basSel.value, bitSel.value, agirlikInp.value]);
  };

  tutarInp.addEventListener('input', hesapla);
  agirlikInp.addEventListener('input', () => {
    const v = agirlikInp.value.trim();
    sablonSel.value = v === '50' ? 'karma' : v === '0' ? 'yufe' : v === '100' ? 'tufe' : 'ozel';
    hesapla();
  });
  sablonSel.addEventListener('change', () => {
    sablonUygula();
    hesapla();
  });
  [basSel, bitSel].forEach((el) => el.addEventListener('change', hesapla));
  kok.querySelector('[data-en-form]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    hesapla();
  });
  kok.querySelector('[data-en-sifirla]')?.addEventListener('click', () => {
    tutarInp.value = '100.000';
    sablonSel.value = 'karma';
    agirlikInp.value = '50';
    const son = veri.tufe[veri.tufe.length - 1];
    bitSel.value = ayAnahtari(son.yil, son.ay);
    basSel.value = ayAnahtari(son.yil - 1, son.ay);
    hesapla();
  });
  otomatikHesapla(kok, hesapla);
}
