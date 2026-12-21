import {
  gunesAyHesapla,
  gunesGunHesapla,
  ilKoordinatlari,
  yazSaatiVerisi,
  type IlKoordinat,
} from '../lib/gunes-saatleri';
import { aracKullanildi, aracSorgulandi } from './arac-kullanim';
import { ilSlug, seciliIlKaydet, seciliIlOku } from '../lib/secili-il';

const AYLAR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

const root = document.querySelector<HTMLElement>('[data-gunes]');
if (root) {
  const ilSec = root.querySelector<HTMLSelectElement>('#gb-il')!;
  const ilceSec = root.querySelector<HTMLSelectElement>('#gb-ilce')!;
  const tarihGiris = root.querySelector<HTMLInputElement>('#gb-tarih')!;
  const aySec = root.querySelector<HTMLSelectElement>('#gb-ay')!;
  const yilSec = root.querySelector<HTMLSelectElement>('#gb-yil')!;
  const sifirlaBtn = root.querySelector<HTMLButtonElement>('[data-gb-sifirla]')!;
  const hataEl = root.querySelector<HTMLElement>('[data-gb-hata]')!;
  const konumBaslikEl = root.querySelector<HTMLElement>('[data-gb-konum-baslik]')!;
  const dogusEl = root.querySelector<HTMLElement>('[data-gb-dogus]')!;
  const batisEl = root.querySelector<HTMLElement>('[data-gb-batis]')!;
  const dogusUsnoEl = root.querySelector<HTMLElement>('[data-gb-dogus-usno]');
  const batisUsnoEl = root.querySelector<HTMLElement>('[data-gb-batis-usno]');
  const saatDilimiEl = root.querySelector<HTMLElement>('[data-gb-saat-dilimi]')!;
  const gunSuresiEl = root.querySelector<HTMLElement>('[data-gb-gun-suresi]')!;
  const geceEl = root.querySelector<HTMLElement>('[data-gb-gece]')!;
  const koortEl = root.querySelector<HTMLElement>('[data-gb-koordinat]')!;
  const dstNotEl = root.querySelector<HTMLElement>('[data-gb-dst-not]')!;
  const tabloBaslikEl = root.querySelector<HTMLElement>('[data-gb-tablo-baslik]')!;
  const gunSayisiEl = root.querySelector<HTMLElement>('[data-gb-gun-sayisi]');
  const tabloGovdeEl = root.querySelector<HTMLElement>('[data-gb-tablo]')!;
  const csvAyBtn = root.querySelector<HTMLButtonElement>('[data-gb-csv-ay]')!;
  const csvIlBtn = root.querySelector<HTMLButtonElement>('[data-gb-csv-il]')!;
  const dstDialog = root.querySelector<HTMLDialogElement>('[data-gb-dst-dialog]')!;
  const dstAcBtns = document.querySelectorAll<HTMLButtonElement>('[data-gb-dst-ac]');
  const dstKapatBtns = root.querySelectorAll<HTMLButtonElement>('[data-gb-dst-kapat]');

  const ilBySlug = new Map(ilKoordinatlari.map((il) => [il.slug, il]));
  const dstBaslangiclar = new Map(yazSaatiVerisi.donemler.map((d) => [d.baslangic, d]));
  const dstBitisler = new Map(yazSaatiVerisi.donemler.map((d) => [d.bitis, d]));

  function bugunIso(): string {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Istanbul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
    return `${get('year')}-${get('month')}-${get('day')}`;
  }

  function ilceleriDoldur(il: IlKoordinat, seciliIlceSlug = '') {
    const opts = ['<option value="">İl merkezi</option>'].concat(
      il.towns.map((t) => `<option value="${t.slug}">${t.name}</option>`),
    );
    ilceSec.innerHTML = opts.join('');
    if (seciliIlceSlug && il.towns.some((t) => t.slug === seciliIlceSlug)) {
      ilceSec.value = seciliIlceSlug;
    } else {
      ilceSec.value = '';
    }
  }

  function aktifKoordinat() {
    const il = ilBySlug.get(ilSec.value) ?? ilKoordinatlari.find((x) => x.slug === 'ankara') ?? ilKoordinatlari[0];
    const ilce = ilceSec.value ? il.towns.find((t) => t.slug === ilceSec.value) : undefined;
    return {
      il,
      ilce,
      ad: ilce ? `${il.name} / ${ilce.name}` : `${il.name} (İl merkezi)`,
      kisaAd: ilce ? `${ilce.name} (${il.name})` : il.name,
      lat: ilce ? ilce.latitude : il.latitude,
      lon: ilce ? ilce.longitude : il.longitude,
    };
  }

  function ayTarihineUyarla(yil: number, ay: number, mevcutGun: number): string {
    const maxGun = new Date(Date.UTC(yil, ay, 0)).getUTCDate();
    const g = Math.min(Math.max(1, mevcutGun), maxGun);
    return `${String(yil).padStart(4, '0')}-${String(ay).padStart(2, '0')}-${String(g).padStart(2, '0')}`;
  }

  function gecerliParcala(iso: string): { yil: number; ay: number; gun: number } | null {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return null;
    const yil = Number(m[1]);
    const ay = Number(m[2]);
    const gun = Number(m[3]);
    if (yil < 1900 || yil > 2099 || ay < 1 || ay > 12) return null;
    const maxGun = new Date(Date.UTC(yil, ay, 0)).getUTCDate();
    if (gun < 1 || gun > maxGun) return null;
    return { yil, ay, gun };
  }

  function guncelle(adresYaz = true, kullanici = false) {
    const parca = gecerliParcala(tarihGiris.value);
    if (!parca) {
      hataEl.textContent = 'Geçerli bir tarih seçin (1900–2099 arası).';
      hataEl.hidden = false;
      return;
    }
    hataEl.hidden = true;
    const { yil, ay, gun } = parca;
    if (Number(aySec.value) !== ay) aySec.value = String(ay);
    if (Number(yilSec.value) !== yil) {
      if (![...yilSec.options].some((o) => o.value === String(yil))) {
        const opt = document.createElement('option');
        opt.value = String(yil);
        opt.textContent = String(yil);
        yilSec.append(opt);
      }
      yilSec.value = String(yil);
    }

    const konum = aktifKoordinat();
    const gunSonuc = gunesGunHesapla(konum.lat, konum.lon, yil, ay, gun);
    const aySonuclari = gunesAyHesapla(konum.lat, konum.lon, yil, ay);

    konumBaslikEl.textContent = `${konum.ad} · ${gunSonuc.tarihTr}`;
    dogusEl.textContent = gunSonuc.dogus;
    batisEl.textContent = gunSonuc.batis;
    if (dogusUsnoEl) {
      dogusUsnoEl.textContent = `USNO/NOAA: ${gunSonuc.dogusUsno}`;
      dogusUsnoEl.hidden = !gunSonuc.dogusUsnoFarkli;
    }
    if (batisUsnoEl) {
      batisUsnoEl.textContent = `USNO/NOAA: ${gunSonuc.batisUsno}`;
      batisUsnoEl.hidden = !gunSonuc.batisUsnoFarkli;
    }
    saatDilimiEl.textContent = gunSonuc.yazSaati.etiket;
    gunSuresiEl.textContent = gunSonuc.gunSuresi;
    geceEl.textContent = `${gunSonuc.geceBaslangic} – ${gunSonuc.geceBitis}`;
    koortEl.textContent = `${konum.lat.toFixed(4)}° K, ${konum.lon.toFixed(4)}° D`;

    if (gunSonuc.yazSaati.donem) {
      const d = gunSonuc.yazSaati.donem;
      const bTr = d.baslangic.split('-').reverse().join('.');
      const sTr = d.bitis.split('-').reverse().join('.');
      dstNotEl.textContent = `${yil} yaz saati dönemi: ${bTr} (03:00 ileri) – ${sTr} (04:00 geri).`;
    } else if (gunSonuc.yazSaati.surekliUtc3) {
      dstNotEl.textContent = '27.03.2016 tarihinden itibaren Türkiye genelinde sürekli UTC+3 saat dilimi uygulanır (2016/9154 BKK).';
    } else if (yil === 2016) {
      dstNotEl.textContent = '01.01.2016 – 26.03.2016 arasında kış saati (UTC+2) uygulanmış; 27.03.2016 itibarıyla sürekli UTC+3 dilimine geçilmiştir.';
    } else {
      dstNotEl.textContent = '1990 öncesi için standart UTC+2 saat dilimi esas alınmıştır.';
    }

    tabloBaslikEl.textContent = `${konum.kisaAd} · ${AYLAR[ay - 1]} ${yil} Güneş Doğuş ve Batış Saatleri`;
    if (gunSayisiEl) gunSayisiEl.textContent = `${aySonuclari.length} gün`;
    tabloGovdeEl.innerHTML = aySonuclari
      .map((r) => {
        const secili = r.iso === gunSonuc.iso;
        const gecisNotu = dstBaslangiclar.has(r.iso) || r.iso === '2016-03-27'
          ? ' <span class="gb-gecis-etiket">Yaz saati (+1 sa)</span>'
          : dstBitisler.has(r.iso)
            ? ' <span class="gb-gecis-etiket">Kış saati (-1 sa)</span>'
            : '';
        const dogusUsnoNot = r.dogusUsnoFarkli ? `<small class="gb-usno-satir">USNO ${r.dogusUsno}</small>` : '';
        const batisUsnoNot = r.batisUsnoFarkli ? `<small class="gb-usno-satir">USNO ${r.batisUsno}</small>` : '';
        return `<tr class="${secili ? 'gb-satir-secili' : ''}"${secili ? ' aria-current="date"' : ''}>
          <th scope="row" class="num">${r.tarihTr}${gecisNotu}</th>
          <td class="num" data-etiket="Güneş Doğuş"><span class="gb-saat-hucre"><strong>${r.dogus}</strong>${dogusUsnoNot}</span></td>
          <td class="num" data-etiket="Güneş Batış"><span class="gb-saat-hucre"><strong>${r.batis}</strong>${batisUsnoNot}</span></td>
          <td class="num" data-etiket="Gece Vakti (TCK m. 6)">${r.geceBaslangic} – ${r.geceBitis}</td>
          <td class="num" data-etiket="Gün Süresi">${r.gunSuresi}</td>
          <td class="num" data-etiket="Saat Dilimi">${r.yazSaati.saatDilimi}</td>
        </tr>`;
      })
      .join('');

    if (adresYaz) {
      const url = new URL(location.href);
      url.searchParams.set('il', konum.il.slug);
      if (konum.ilce) url.searchParams.set('ilce', konum.ilce.slug);
      else url.searchParams.delete('ilce');
      url.searchParams.set('tarih', gunSonuc.iso);
      history.replaceState(null, '', url);
    }
    if (kullanici) {
      aracSorgulandi([konum.il.slug, konum.ilce?.slug ?? '', gunSonuc.iso]);
    }
  }

  function csvIndir(ad: string, satirlar: string[][]) {
    const kacis = (h: string) => `"${h.replace(/"/g, '""')}"`;
    const icerik = '\uFEFF' + satirlar.map((s) => s.map(kacis).join(';')).join('\r\n');
    const blob = new Blob([icerik], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = ad;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  ilSec.addEventListener('change', () => {
    const il = ilBySlug.get(ilSec.value) ?? ilKoordinatlari[0];
    seciliIlKaydet(il.name);
    ilceleriDoldur(il);
    guncelle(true, true);
  });

  ilceSec.addEventListener('change', () => guncelle(true, true));
  tarihGiris.addEventListener('change', () => guncelle(true, true));
  tarihGiris.addEventListener('input', () => {
    if (gecerliParcala(tarihGiris.value)) guncelle(true, true);
  });

  const ayYilDegisti = () => {
    const parca = gecerliParcala(tarihGiris.value);
    const eskiGun = parca?.gun ?? 1;
    tarihGiris.value = ayTarihineUyarla(Number(yilSec.value), Number(aySec.value), eskiGun);
    guncelle(true, true);
  };
  aySec.addEventListener('change', ayYilDegisti);
  yilSec.addEventListener('change', ayYilDegisti);

  sifirlaBtn.addEventListener('click', () => {
    const ankara = ilBySlug.get('ankara') ?? ilKoordinatlari[0];
    ilSec.value = ankara.slug;
    ilceleriDoldur(ankara);
    tarihGiris.value = bugunIso();
    guncelle(true, true);
  });

  csvAyBtn.addEventListener('click', () => {
    const parca = gecerliParcala(tarihGiris.value);
    if (!parca) return;
    const konum = aktifKoordinat();
    const list = gunesAyHesapla(konum.lat, konum.lon, parca.yil, parca.ay);
    const baslik = [
      'İl',
      'İlçe',
      'Tarih',
      'Güneş Doğuş',
      'Güneş Doğuş (USNO farkı)',
      'Güneş Batış',
      'Güneş Batış (USNO farkı)',
      'Gece Başlangıcı (TCK m.6)',
      'Gece Bitişi (TCK m.6)',
      'Gün Süresi',
      'Saat Dilimi',
    ];
    const satirlar = list.map((r) => [
      konum.il.name,
      konum.ilce?.name ?? 'İl merkezi',
      r.tarihTr,
      r.dogus,
      r.dogusUsnoFarkli ? r.dogusUsno : '',
      r.batis,
      r.batisUsnoFarkli ? r.batisUsno : '',
      r.geceBaslangic,
      r.geceBitis,
      r.gunSuresi,
      r.yazSaati.etiket,
    ]);
    csvIndir(`gunes-saatleri-${konum.il.slug}-${konum.ilce?.slug ?? 'merkez'}-${parca.yil}-${String(parca.ay).padStart(2, '0')}.csv`, [baslik, ...satirlar]);
    void aracKullanildi('gunes-dogus-batis');
  });

  csvIlBtn.addEventListener('click', () => {
    const parca = gecerliParcala(tarihGiris.value);
    if (!parca) return;
    const konum = aktifKoordinat();
    const baslik = ['İl', 'İlçe', 'Tarih', 'Güneş Doğuş', 'Güneş Batış', 'Gece Başlangıcı (TCK m.6)', 'Gece Bitişi (TCK m.6)', 'Saat Dilimi'];
    const yerler = [
      { ad: 'İl merkezi', lat: konum.il.latitude, lon: konum.il.longitude },
      ...konum.il.towns.map((t) => ({ ad: t.name, lat: t.latitude, lon: t.longitude })),
    ];
    const satirlar: string[][] = [];
    for (const yer of yerler) {
      for (const r of gunesAyHesapla(yer.lat, yer.lon, parca.yil, parca.ay)) {
        satirlar.push([konum.il.name, yer.ad, r.tarihTr, r.dogus, r.batis, r.geceBaslangic, r.geceBitis, r.yazSaati.saatDilimi]);
      }
    }
    csvIndir(`gunes-saatleri-${konum.il.slug}-tum-ilceler-${parca.yil}-${String(parca.ay).padStart(2, '0')}.csv`, [baslik, ...satirlar]);
    void aracKullanildi('gunes-dogus-batis');
  });

  dstAcBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      if (typeof dstDialog.showModal === 'function') dstDialog.showModal();
      else dstDialog.setAttribute('open', '');
    }),
  );
  dstKapatBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      if (typeof dstDialog.close === 'function') dstDialog.close();
      else dstDialog.removeAttribute('open');
    }),
  );
  dstDialog.addEventListener('click', (e) => {
    if (e.target === dstDialog && typeof dstDialog.close === 'function') dstDialog.close();
  });

  // Başlangıç durumu: URL parametrelerini veya bugünü uygula
  const params = new URLSearchParams(location.search);
  const pIl = params.get('il') ?? '';
  const pIlce = params.get('ilce') ?? '';
  const pTarih = params.get('tarih') ?? '';
  const kayitliIl = !pIl ? seciliIlOku() : null;
  const basIl =
    ilBySlug.get(pIl) ??
    (kayitliIl ? ilBySlug.get(ilSlug(kayitliIl.ad)) : undefined) ??
    ilBySlug.get('ankara') ??
    ilKoordinatlari[0];
  ilSec.value = basIl.slug;
  ilceleriDoldur(basIl, pIlce);
  tarihGiris.value = gecerliParcala(pTarih) ? pTarih : bugunIso();
  const urlIleAcildi = Boolean(pIl || pIlce || pTarih);
  guncelle(urlIleAcildi, urlIleAcildi);
}
