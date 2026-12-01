import { aracSonucu, otomatikHesapla } from './arac-kullanim';
import { kiraArtisi, kiraArtisiYillaraGore, type KiraTuru } from '../lib/kira-artisi';
import { gun, sayiOku, tl, yuzde } from '../lib/bicim';

const form = document.querySelector<HTMLFormElement>('#ka-form');
const veriEl = document.querySelector('#ka-veri');
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const ayAdi = (ym: string) => `${AY[Number(ym.slice(5)) - 1]} ${ym.slice(0, 4)}`;

if (form && veriEl) {
  const { tufe, ufe } = JSON.parse(veriEl.textContent!) as { tufe: Record<string, number>; ufe: Record<string, number> };
  const alan = (ad: string) => form.elements.namedItem(ad) as HTMLInputElement;
  const radioVal = (f: HTMLFormElement, name: string) =>
    (f.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? 'konut') as KiraTuru;
  const out = (k: string) => document.querySelector<HTMLElement>(`[data-ka="${k}"]`)!;
  const hata = document.querySelector<HTMLElement>('[data-ka-hata]')!;

  const hesapla = () => {
    try {
      const so = alan('sozlesmeOrani').value.trim();
      const tur = radioVal(form, 'tur');
      const r = kiraArtisi(
        {
          kira: sayiOku(alan('kira').value),
          yenileme: alan('yenileme').value,
          sozlesmeOrani: so === '' ? null : sayiOku(so),
          tur,
        },
        tufe,
      );
      hata.hidden = true;
      out('yeniKira').textContent = tl(r.yeniKira);
      const ekNot = r.sinir25
        ? ` · Konut %25 sınırı uygulandı (TÜFE ${yuzde(r.tufe)})`
        : r.sinirlandi
          ? ' · sözleşme oranı yasal sınıra indirildi'
          : '';
      out('aciklama').textContent = `${ayAdi(r.donem)} TÜFE on iki aylık ortalaması${ekNot}`;
      out('oran').textContent = yuzde(r.oran);
      out('artis').textContent = tl(r.artis);
      out('tufe').textContent = yuzde(r.yasalSinir);
      aracSonucu(form);
    } catch (e) {
      hata.textContent = (e as Error).message;
      hata.hidden = false;
      out('yeniKira').textContent = '—';
    }
  };

  form.addEventListener('input', hesapla);
  form.addEventListener('change', hesapla);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    hesapla();
  });
  document.querySelector('[data-ka-sifirla]')!.addEventListener('click', () => {
    form.reset();
    hesapla();
  });
  otomatikHesapla(form, hesapla);

  const yilForm = document.querySelector<HTMLFormElement>('#ka-yil-form');
  if (yilForm) {
    const yilAlan = (ad: string) => yilForm.elements.namedItem(ad) as HTMLInputElement;
    const yilOut = (k: string) => document.querySelector<HTMLElement>(`[data-ka-yil="${k}"]`)!;
    const yilHata = document.querySelector<HTMLElement>('[data-ka-yil-hata]')!;

    const yilHesapla = () => {
      try {
        const res = kiraArtisiYillaraGore(
          {
            ilkKira: sayiOku(yilAlan('ilkKira').value),
            baslangicTarihi: yilAlan('baslangicTarihi').value,
            hesapTarihi: yilAlan('hesapTarihi').value,
            tur: radioVal(yilForm, 'yilTur'),
          },
          { tufe, ufe },
        );
        yilHata.hidden = true;
        yilOut('sonKira').textContent = tl(res.sonKira);
        yilOut('aciklama').textContent = `Toplam kümülatif artış: ${yuzde(res.toplamArtisOrani)}`;
        yilOut('tablo').replaceChildren(
          ...res.donemler.map((d) => {
            const tr = document.createElement('tr');
            const td1 = document.createElement('td');
            td1.setAttribute('data-etiket', 'Tarih');
            td1.textContent = gun(d.tarih);
            const td2 = document.createElement('td');
            td2.setAttribute('data-etiket', 'Oran');
            td2.textContent =
              d.durum === 'ilk'
                ? 'Başlangıç'
                : `${yuzde(d.oran!)} (${d.sinir25 ? `%25 sınırı · TÜFE ${yuzde(d.endeksOrani!)}` : `${ayAdi(d.esasAy!)} ${d.seri === 'ufe' ? 'ÜFE' : 'TÜFE'}`})${d.tespit ? ' · 5. yıl kira tespiti (TBK 344/3)' : ''}`;
            const td3 = document.createElement('td');
            td3.className = 'num';
            td3.setAttribute('data-etiket', 'Aylık kira');
            const s = document.createElement('strong');
            s.textContent = tl(d.kira);
            td3.append(s);
            tr.append(td1, td2, td3);
            return tr;
          }),
        );
      } catch (e) {
        yilHata.textContent = (e as Error).message;
        yilHata.hidden = false;
        yilOut('sonKira').textContent = '—';
        yilOut('tablo').replaceChildren();
      }
    };

    yilForm.addEventListener('input', yilHesapla);
    yilForm.addEventListener('change', yilHesapla);
    yilForm.addEventListener('submit', (e) => {
      e.preventDefault();
      yilHesapla();
    });
  }
}
