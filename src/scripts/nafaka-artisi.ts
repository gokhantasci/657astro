import { aracSonucu, otomatikHesapla } from './arac-kullanim';
import { gun, sayiOku, tl, yuzde } from '../lib/bicim';
import {
  ayAdi,
  nafakaArtisHesapla,
  tedbirNafakasiHesapla,
  type NafakaArtisZamani,
  type NafakaDonem,
  type NafakaEsasAy,
  type NafakaOlcut,
  type NafakaOranTuru,
  type NafakaSonuc,
  type TuikOranHaritasi,
} from '../lib/nafaka-artisi';

const form = document.querySelector<HTMLFormElement>('#nf-form');
if (form) {
  const { oranlar } = JSON.parse(document.querySelector('#nf-veri')!.textContent!) as { oranlar: TuikOranHaritasi };
  const field = (id: string) => form.elements.namedItem(id) as HTMLInputElement | HTMLSelectElement;
  const radioVal = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? '';

  const tekliAlan = document.querySelector<HTMLElement>('[data-nf-tekli]')!;
  const tedbirAlan = document.querySelector<HTMLElement>('[data-nf-tedbir]')!;
  const kademeKapsayici = document.querySelector<HTMLElement>('[data-nf-kademeler]')!;
  const tuikSecenekler = document.querySelector<HTMLElement>('[data-nf-tuik-secenekler]')!;
  const elleAlani = document.querySelector<HTMLElement>('[data-nf-elle-alani]')!;
  const zamanGrup = document.querySelector<HTMLElement>('[data-nf-zaman-grup]')!;
  const ozelAlani = document.querySelector<HTMLElement>('[data-nf-ozel-alani]')!;
  const hata = document.querySelector<HTMLElement>('[data-nf-hata]')!;
  const out = (k: string) => document.querySelector<HTMLElement>(`[data-nf="${k}"]`)!;
  const kopyaDurum = document.querySelector<HTMLElement>('[data-nf-kopya-durum]')!;

  let sonOzetMetin = '';

  const durumMetni = (d: NafakaDonem) => {
    if (d.durum === 'ilk') return 'Başlangıç';
    if (d.durum === 'kademe') return 'Ara karar değişikliği';
    if (d.durum === 'eksiOran') return `Eksi oran (${yuzde(d.oran ?? 0)}) → düşürülmedi`;
    return d.oranAyi ? `${ayAdi(d.oranAyi)} (${yuzde(d.uygulananOran ?? 0)})` : yuzde(d.uygulananOran ?? 0);
  };

  const kademeEkle = (tarih = '', tutar = '') => {
    const row = document.createElement('div');
    row.className = 'nf-kademe-satir';
    row.innerHTML = `
      <div class="maas-alan"><label>Tarih</label><input type="date" data-nf-k-tarih value="${tarih}" /></div>
      <div class="maas-alan"><label>Aylık tutar (TL)</label><input type="text" inputmode="decimal" data-nf-k-tutar value="${tutar}" /></div>
      <button type="button" class="btn btn--quiet btn--kucuk" data-nf-k-sil aria-label="Kademeyi kaldır">Sil</button>
    `;
    kademeKapsayici.append(row);
  };

  const esle = () => {
    const tur = radioVal('tur');
    const olcut = radioVal('olcut') as NafakaOlcut;
    const tedbirMi = tur === 'tedbir';
    tekliAlan.hidden = tedbirMi;
    tedbirAlan.hidden = !tedbirMi;

    const tuikMi = olcut === 'ufe' || olcut === 'tufe' || olcut === 'ortalama';
    tuikSecenekler.hidden = !tuikMi;
    elleAlani.hidden = olcut !== 'elle';
    zamanGrup.hidden = olcut === 'yok';
    ozelAlani.hidden = field('artisZamani').value !== 'ozel';
  };

  const hesapla = () => {
    esle();
    try {
      const tur = radioVal('tur');
      const olcut = radioVal('olcut') as NafakaOlcut;
      const hesapTarihi = field('hesapTarihi').value;
      const ortakArtis = {
        olcut,
        oranTuru: field('oranTuru').value as NafakaOranTuru,
        esasAy: field('esasAy').value as NafakaEsasAy,
        artisZamani: field('artisZamani').value as NafakaArtisZamani,
        ilkArtisTarihi: field('ilkArtisTarihi').value || undefined,
        elleOran: olcut === 'elle' ? sayiOku(field('elleOran').value || '0') : undefined,
      };

      let r: NafakaSonuc;
      if (tur === 'tedbir') {
        const kademeler = [...kademeKapsayici.querySelectorAll<HTMLElement>('.nf-kademe-satir')].map((row) => ({
          tarih: row.querySelector<HTMLInputElement>('[data-nf-k-tarih]')!.value,
          tutar: sayiOku(row.querySelector<HTMLInputElement>('[data-nf-k-tutar]')!.value || '0'),
        }));
        r = tedbirNafakasiHesapla({
          kademeler,
          hesapTarihi,
          bitisTarihi: field('bitisTarihi').value || undefined,
          artis: ortakArtis,
          oranlar,
        });
      } else {
        r = nafakaArtisHesapla({
          ...ortakArtis,
          baslangicTarihi: field('baslangicTarihi').value,
          tutar: sayiOku(field('tutar').value || '0'),
          hesapTarihi,
          oranlar,
        });
      }

      hata.hidden = true;
      const ilkTutar = r.donemler[0]?.tutar ?? 0;
      const artisAdet = r.donemler.filter((d) => d.durum === 'artis' || d.durum === 'eksiOran').length;
      out('guncel').textContent = tl(r.guncelTutar);
      out('aciklama').textContent = `İlk tutar ${tl(ilkTutar)} · ${artisAdet} yıllık artış uygulandı`;

      const satirVeri: [string, string][] = [
        ['Başlangıç tutarı', tl(ilkTutar)],
        ['Toplam artış tutarı', tl(r.guncelTutar - ilkTutar)],
        ['İlk artış tarihi', r.ilkArtis ? gun(r.ilkArtis) : '—'],
      ];
      out('satirlar').replaceChildren(
        ...satirVeri.map(([k, v]) => {
          const row = document.createElement('div');
          const dt = document.createElement('dt');
          dt.textContent = k;
          const dd = document.createElement('dd');
          dd.className = 'num';
          dd.textContent = v;
          row.append(dt, dd);
          return row;
        }),
      );

      out('tablo').replaceChildren(
        ...r.donemler.map((d) => {
          const tr = document.createElement('tr');
          const td1 = document.createElement('td');
          td1.setAttribute('data-etiket', 'Dönem');
          td1.textContent = `${gun(d.baslangic)} – ${d.bitis ? gun(d.bitis) : 'Güncel'}`;
          const td2 = document.createElement('td');
          td2.setAttribute('data-etiket', 'Dayanak / oran');
          td2.textContent = durumMetni(d);
          const td3 = document.createElement('td');
          td3.className = 'num';
          td3.setAttribute('data-etiket', 'Önceki tutar');
          td3.textContent = d.oncekiTutar !== undefined ? tl(d.oncekiTutar) : '—';
          const td4 = document.createElement('td');
          td4.className = 'num';
          td4.setAttribute('data-etiket', 'Yeni aylık nafaka');
          const s = document.createElement('strong');
          s.textContent = tl(d.tutar);
          td4.append(s);
          tr.append(td1, td2, td3, td4);
          return tr;
        }),
      );

      const uyarilar: string[] = [];
      if (r.bekleyen) {
        uyarilar.push(
          `${gun(r.bekleyen.tarih)} artışı eklenemedi: ${ayAdi(r.bekleyen.oranAyi)} (${r.bekleyen.eksik.join(', ').toUpperCase()}) verisi ${r.bekleyen.neden === 'kapsamDisi' ? '2005 öncesi kapsam dışında' : 'henüz açıklanmadı'}.`,
        );
      }
      if (r.eksiOranVar) {
        uyarilar.push('Oranın eksi çıktığı dönemde nafaka tutarı düşürülmedi, bir önceki tutar korundu.');
      }
      out('uyarilar').replaceChildren(
        ...uyarilar.map((m) => {
          const p = document.createElement('p');
          p.className = 'maas-not';
          p.textContent = m;
          return p;
        }),
      );

      sonOzetMetin = [
        `Güncel Aylık Nafaka: ${tl(r.guncelTutar)}`,
        ...r.donemler.map((d) => `${gun(d.baslangic)} – ${d.bitis ? gun(d.bitis) : 'Güncel'}: ${tl(d.tutar)} (${durumMetni(d)})`),
      ].join('\n');

      aracSonucu(form!);
    } catch (e) {
      hata.textContent = (e as Error).message;
      hata.hidden = false;
      out('guncel').textContent = '—';
      out('aciklama').textContent = '';
      out('satirlar').replaceChildren();
      out('tablo').replaceChildren();
    }
  };

  form.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.matches('[data-nf-k-ekle]')) {
      kademeEkle();
    } else if (target.matches('[data-nf-k-sil]')) {
      const rows = kademeKapsayici.querySelectorAll('.nf-kademe-satir');
      if (rows.length > 1) {
        target.closest('.nf-kademe-satir')?.remove();
        hesapla();
      }
    }
  });

  form.addEventListener('input', hesapla);
  form.addEventListener('change', hesapla);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    hesapla();
  });
  document.querySelector('[data-nf-sifirla]')!.addEventListener('click', () => {
    form.reset();
    kademeKapsayici.innerHTML = '';
    kademeEkle('2023-06-01', '4.000');
    setTimeout(hesapla);
  });
  document.querySelector('[data-nf-kopyala]')!.addEventListener('click', async () => {
    if (!sonOzetMetin) hesapla();
    try {
      await navigator.clipboard.writeText(sonOzetMetin);
      kopyaDurum.textContent = 'Özet metin panoya kopyalandı.';
    } catch {
      kopyaDurum.textContent = 'Kopyalama tarayıcı izni gerektirir.';
    }
  });

  otomatikHesapla(form, hesapla);
}
