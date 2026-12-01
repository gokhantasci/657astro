import { aracSonucu, otomatikHesapla } from './arac-kullanim';
import { gun, ondalik, sayiOku, tl, yuzde } from '../lib/bicim';
import {
  asgariNetAylik,
  isKazasiTazminatHesapla,
  type AsgariUcretDonemi,
  type IsKazasiBolum,
  type IsKazasiGirdi,
  type IsKazasiSonuc,
} from '../lib/is-kazasi-tazminat';

const form = document.querySelector<HTMLFormElement>('#ik-form');
if (form) {
  const { asgari } = JSON.parse(document.querySelector('#ik-veri')!.textContent!) as { asgari: AsgariUcretDonemi[] };
  const field = (id: string) => form.elements.namedItem(id) as HTMLInputElement;
  const radioVal = (name: string) =>
    (form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? '') as string;

  const out = (k: string) => document.querySelector<HTMLElement>(`[data-ik="${k}"]`)!;
  const hata = document.querySelector<HTMLElement>('[data-ik-hata]')!;
  const asgariBilgi = document.querySelector<HTMLElement>('[data-ik-asgari-bilgi]')!;
  const ucretAlani = document.querySelector<HTMLElement>('[data-ik-ucret-alani]')!;
  const ucretEtiket = document.querySelector<HTMLElement>('[data-ik-ucret-etiket]')!;
  const psdAlani = document.querySelector<HTMLElement>('[data-ik-psd-alani]')!;
  const kopyaDurum = document.querySelector<HTMLElement>('[data-ik-kopya-durum]')!;

  let sonOzetMetin = '';

  const esle = () => {
    const tur = radioVal('ucretTuru');
    ucretAlani.hidden = tur === 'asgari';
    ucretEtiket.textContent =
      tur === 'kat'
        ? 'Asgari ücretin kaç katı? (örn. 2,5)'
        : tur === 'brut'
          ? 'Kaza tarihindeki aylık brüt ücret (TL)'
          : 'Kaza tarihindeki aylık net ücret (TL)';
    field('ucret').placeholder = tur === 'kat' ? 'Örn. 2' : 'Örn. 25.000';

    const malul = sayiOku(field('maluliyetOrani').value || '0');
    psdAlani.hidden = Number.isFinite(malul) && malul < 10;

    const kaza = field('kazaTarihi').value;
    const net = kaza ? asgariNetAylik(kaza, asgari) : null;
    asgariBilgi.textContent = net ? `Kaza tarihindeki net asgari ücret: ${tl(net)}` : '';
  };

  const tabloOlustur = (ad: string, b: IsKazasiBolum, iskontolu: boolean) => {
    const wrap = document.createElement('div');
    wrap.className = 'ik-bolum';
    const h3 = document.createElement('h3');
    h3.textContent = `${ad} (${b.gun.toLocaleString('tr-TR')} gün · ${tl(b.toplam)})`;
    const region = document.createElement('div');
    region.className = 'maas-tablo';
    region.setAttribute('role', 'region');
    region.setAttribute('tabindex', '0');
    region.setAttribute('aria-label', ad);

    const table = document.createElement('table');
    table.className = 'grid grid--sayi veri-tablo';
    const thead = document.createElement('thead');
    const htr = document.createElement('tr');
    for (const col of iskontolu ? ['Dönem', 'Gün', 'Günlük net', 'Artış × iskonto', 'Dönem geliri'] : ['Dönem', 'Gün', 'Günlük net', 'Dönem geliri']) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = col;
      htr.append(th);
    }
    thead.append(htr);

    const tbody = document.createElement('tbody');
    for (const s of b.satirlar) {
      const tr = document.createElement('tr');
      const hucre = (metin: string, etiket: string, sayiMi = true) => {
        const td = document.createElement('td');
        if (sayiMi) td.className = 'num';
        td.setAttribute('data-etiket', etiket);
        td.textContent = metin;
        return td;
      };
      tr.append(
        hucre(`${gun(s.bas)} – ${gun(s.bit)}`, 'Dönem', false),
        hucre(String(s.gun), 'Gün'),
        hucre(tl(s.gunluk), 'Günlük net'),
      );
      if (iskontolu) {
        tr.append(hucre(s.artis ? `${ondalik(s.artis)} × ${ondalik(s.iskonto!)}` : '—', 'Artış × iskonto'));
      }
      tr.append(hucre(tl(s.gelir), 'Dönem geliri'));
      tbody.append(tr);
    }

    table.append(thead, tbody);
    region.append(table);
    wrap.append(h3, region);
    return wrap;
  };

  const hesapla = () => {
    esle();
    try {
      const ucretTuru = radioVal('ucretTuru') as IsKazasiGirdi['ucretTuru'];
      const maluliyetOrani = sayiOku(field('maluliyetOrani').value);
      const kusurOrani = sayiOku(field('kusurOrani').value);
      const girilenUcret = field('ucret').value.trim() ? sayiOku(field('ucret').value) : 0;
      const girdi: IsKazasiGirdi = {
        dogumTarihi: field('dogumTarihi').value,
        kazaTarihi: field('kazaTarihi').value,
        cinsiyet: radioVal('cinsiyet') as 'erkek' | 'kadin',
        calisirTarihi: field('calisirTarihi').value || undefined,
        maluliyetOrani,
        kusurOrani,
        ucretTuru,
        ucret: ucretTuru === 'net' || ucretTuru === 'brut' ? girilenUcret : undefined,
        ucretKati: ucretTuru === 'kat' ? girilenUcret : undefined,
        geciciOdenek: field('geciciOdenek').value.trim() ? sayiOku(field('geciciOdenek').value) : 0,
        pesinSermayeDegeri: field('pesinSermayeDegeri').value.trim() ? sayiOku(field('pesinSermayeDegeri').value) : 0,
        asgariUcretler: asgari,
      };

      const r: IsKazasiSonuc = isKazasiTazminatHesapla(girdi);
      hata.hidden = true;
      out('toplam').textContent = tl(r.toplam);
      out('ozetNot').textContent = `Kaza yaşı ${r.yas} · TRH-2010 bakiye ömür ${ondalik(r.bakiyeOmur)} yıl · Aktif son ${gun(r.aktifSon)}`;

      const satirVeri: [string, string, boolean?][] = [
        ['Geçici iş göremezlik zararı (%100)', tl(r.gecici.gelir)],
        [`Geçici zarar × kusur (${yuzde(r.kusurOrani)})`, tl(r.gecici.kusurSonrasi)],
        ['SGK geçici ödenek tenzili (kusur payı)', tl(r.gecici.tenzil)],
        ['Net geçici iş göremezlik tazminatı', tl(r.gecici.net), true],
        ['Sürekli dönem toplam geliri (işlemiş+aktif+pasif)', tl(r.surekli.gelir)],
        [`Sürekli zarar × kusur × maluliyet (${yuzde(r.maluliyetOrani)})`, tl(r.surekli.maluliyetSonrasi)],
        ['SGK PSD tenzili (kusur payı)', tl(r.surekli.tenzil)],
        ['Net sürekli iş göremezlik tazminatı', tl(r.surekli.net), true],
        ['Bakiye ömür sonu / Pasif döneme geçiş', gun(r.omurSonu)],
      ];

      out('satirlar').replaceChildren(
        ...satirVeri.map(([k, v, bold]) => {
          const row = document.createElement('div');
          const dt = document.createElement('dt');
          dt.textContent = k;
          const dd = document.createElement('dd');
          dd.className = 'num';
          if (bold) {
            const strong = document.createElement('strong');
            strong.textContent = v;
            dd.append(strong);
          } else {
            dd.textContent = v;
          }
          row.append(dt, dd);
          return row;
        }),
      );

      const uyariListesi = [...r.uyarilar];
      if (r.pasifIstisna) {
        uyariListesi.push(
          `Pasif dönem (60 yaş sonrası) günlük ${tl(r.pasifIstisna.gunluk)} net asgari ücret üzerinden hesaplandı. Vergi istisnası düşülseydi (${tl(r.pasifIstisna.istisnasizGunluk)}/gün) tazminat ${tl(r.pasifIstisna.tazminatFarki)} daha düşük çıkardı.`,
        );
      }
      out('uyarilar').replaceChildren(
        ...uyariListesi.map((m) => {
          const p = document.createElement('p');
          p.className = 'maas-not';
          p.textContent = m;
          return p;
        }),
      );

      const bolumler = [
        { ad: 'Geçici iş göremezlik dönemi (%100)', b: r.bolumler.gecici, iskontolu: false },
        { ad: 'İşlemiş (bilinen) aktif dönem', b: r.bolumler.islemis, iskontolu: false },
        { ad: 'İşleyecek aktif dönem (60 yaşına kadar)', b: r.bolumler.aktif, iskontolu: true },
        { ad: 'Pasif dönem (60 yaş sonrası – bakiye ömür sonu)', b: r.bolumler.pasif, iskontolu: true },
      ].filter((x) => x.b.satirlar.length > 0);
      out('bolumler').replaceChildren(...bolumler.map((x) => tabloOlustur(x.ad, x.b, x.iskontolu)));

      sonOzetMetin = [
        `İş Kazası Tazminat Özeti: ${tl(r.toplam)}`,
        ...satirVeri.map(([k, v]) => `${k}: ${v}`),
        ...uyariListesi,
      ].join('\n');

      aracSonucu(form!);
    } catch (e) {
      hata.textContent = (e as Error).message;
      hata.hidden = false;
      out('toplam').textContent = '—';
      out('ozetNot').textContent = '';
      out('satirlar').replaceChildren();
      out('bolumler').replaceChildren();
    }
  };

  form.addEventListener('input', hesapla);
  form.addEventListener('change', hesapla);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    hesapla();
  });
  document.querySelector('[data-ik-sifirla]')!.addEventListener('click', () => {
    form.reset();
    setTimeout(hesapla);
  });
  document.querySelector('[data-ik-kopyala]')!.addEventListener('click', async () => {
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
