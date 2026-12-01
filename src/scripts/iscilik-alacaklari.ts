import { aracSonucu, otomatikHesapla } from './arac-kullanim';
import { sayiOku, tl } from '../lib/bicim';
import type { Tavan } from '../lib/kidem-ihbar';
import type { FaizVeri, MevduatFaizVeri } from '../lib/mali-hesap';
import {
  iscilikAlacaklariHesapla,
  type FesihNedeniId,
  type KalemDeger,
} from '../lib/iscilik-alacaklari';

const form = document.querySelector<HTMLFormElement>('#ia-form');
if (form) {
  const veri = JSON.parse(document.querySelector('#ia-veri')!.textContent!) as {
    tavanlar: Tavan[];
    faiz: FaizVeri;
    mevduat: MevduatFaizVeri;
  };

  const field = (id: string) => form.elements.namedItem(id) as HTMLInputElement | HTMLSelectElement;
  const check = (id: string) => (form.elements.namedItem(id) as HTMLInputElement).checked;
  const out = (k: string) => document.querySelector<HTMLElement>(`[data-ia="${k}"]`)!;
  const hakAlani = document.querySelector<HTMLElement>('[data-ia-hak-alani]')!;
  const faizAlani = document.querySelector<HTMLElement>('[data-ia-faiz-alani]')!;
  const hata = document.querySelector<HTMLElement>('[data-ia-hata]')!;
  const kopyaDurum = document.querySelector<HTMLElement>('[data-ia-kopya-durum]')!;

  let sonOzetMetin = '';

  const esle = () => {
    hakAlani.hidden = !check('hakkaniyetUygula');
    faizAlani.hidden = !check('faizHesapla');
  };

  const hesapla = () => {
    esle();
    try {
      const r = iscilikAlacaklariHesapla(
        {
          giris: field('giris').value,
          cikis: field('cikis').value,
          fesihNedeni: field('fesihNedeni').value as FesihNedeniId,
          ciplakBrut: sayiOku(field('ciplakBrut').value),
          yanHaklar: field('yanHaklar').value.trim() ? sayiOku(field('yanHaklar').value) : 0,
          normalSaat: field('normalSaat').value.trim() ? sayiOku(field('normalSaat').value) : 45,
          fiiliSaat: field('fiiliSaat').value.trim() ? sayiOku(field('fiiliSaat').value) : 0,
          hafta: field('hafta').value.trim() ? sayiOku(field('hafta').value) : 0,
          ubgtGun: field('ubgtGun').value.trim() ? sayiOku(field('ubgtGun').value) : 0,
          haftaTatilGun: field('haftaTatilGun').value.trim() ? sayiOku(field('haftaTatilGun').value) : 0,
          izinGun: field('izinGun').value.trim() ? sayiOku(field('izinGun').value) : 0,
          hakkaniyetUygula: check('hakkaniyetUygula'),
          hakkaniyetIndirimOrani: field('hakkaniyetIndirimOrani').value.trim()
            ? sayiOku(field('hakkaniyetIndirimOrani').value)
            : 30,
          faizHesapla: check('faizHesapla'),
          temerrutTarihi: field('temerrutTarihi').value || undefined,
          faizTarihi: field('faizTarihi').value || undefined,
          faizVade: field('faizVade').value as 'uzun' | 'kisa',
        },
        veri,
      );

      hata.hidden = true;
      const anaNet = check('faizHesapla') ? r.ozet.genelToplamNetVeFaiz : r.ozet.hakkaniyetNet;
      out('net').textContent = tl(anaNet);
      out('aciklama').textContent = `Hizmet: ${r.sure.yil} yıl, ${r.sure.ay} ay, ${r.sure.gun} gün · İndirimsiz brüt ${tl(r.ozet.toplamBrut)}${check('faizHesapla') ? ` · Faiz ${tl(r.ozet.toplamFaiz)}` : ''}`;

      const satirVeri: [string, string][] = [
        ['Toplam brüt alacak (indirimsiz)', tl(r.ozet.toplamBrut)],
        ['Hakkaniyet indirimli brüt alacak', tl(r.ozet.hakkaniyetIndirimliBrut)],
        ['Toplam net alacak (indirimsiz)', tl(r.ozet.toplamNet)],
        ['Giydirilmiş brüt ücret', tl(r.giydirilmisBrut)],
        ['Fesih tarihindeki kıdem tavanı', tl(r.tavan)],
        ['İhbar süresi', `${r.ihbarHafta} hafta (${r.ihbarHafta * 7} gün)`],
        ['Hizmete göre kazanılan yıllık izin', `${r.onerilenYillikIzin} gün (toplam hak)`],
      ];
      if (check('faizHesapla')) {
        satirVeri.push(['Toplam işlenmiş faiz', tl(r.ozet.toplamFaiz)]);
      }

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

      const kalemler: KalemDeger[] = [r.kidem, r.ihbar, r.yillikIzin, r.fazlaMesai, r.ubgt, r.haftaTatili];
      out('tablo').replaceChildren(
        ...kalemler.map((k) => {
          const tr = document.createElement('tr');
          const cell = (m: string, et: string, numMi = false, bold = false) => {
            const td = document.createElement('td');
            if (numMi) td.className = 'num';
            td.setAttribute('data-etiket', et);
            if (bold) {
              const s = document.createElement('strong');
              s.textContent = m;
              td.append(s);
            } else {
              td.textContent = m;
            }
            return td;
          };
          const notlar: string[] = [];
          if (k.hakkaniyetNet !== undefined && k.hakkaniyetNet !== k.net) notlar.push(`İndirimli net: ${tl(k.hakkaniyetNet)}`);
          if (k.faiz !== undefined) notlar.push(`Faiz: ${tl(k.faiz)} (${k.faizTuru})`);

          tr.append(
            cell(k.ad, 'Kalem'),
            cell(tl(k.brut), 'Brüt', true),
            cell(tl(k.kesintiToplam), 'Kesinti', true),
            cell(tl(k.net), 'Net', true, true),
            cell(notlar.length ? notlar.join(' · ') : '—', 'İndirim / faiz', true),
          );
          return tr;
        }),
      );

      const mesajlar = [...r.uyarilar];
      if (r.kidem.mesaj) mesajlar.push(`Kıdem tazminatı: ${r.kidem.mesaj}`);
      if (r.ihbar.mesaj) mesajlar.push(`İhbar tazminatı: ${r.ihbar.mesaj}`);
      out('uyarilar').replaceChildren(
        ...mesajlar.map((m) => {
          const p = document.createElement('p');
          p.className = 'maas-not';
          p.textContent = m;
          return p;
        }),
      );

      sonOzetMetin = [
        `İşçilik Alacakları Özeti: Net ${tl(anaNet)}`,
        ...kalemler.map((k) => `${k.ad}: Brüt ${tl(k.brut)} | Net ${tl(k.net)}`),
      ].join('\n');

      aracSonucu(form!);
    } catch (e) {
      hata.textContent = (e as Error).message;
      hata.hidden = false;
      out('net').textContent = '—';
      out('aciklama').textContent = '';
      out('satirlar').replaceChildren();
      out('tablo').replaceChildren();
    }
  };

  form.addEventListener('input', hesapla);
  form.addEventListener('change', hesapla);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    hesapla();
  });
  document.querySelector('[data-ia-sifirla]')!.addEventListener('click', () => {
    form.reset();
    setTimeout(hesapla);
  });
  document.querySelector('[data-ia-kopyala]')!.addEventListener('click', async () => {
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
