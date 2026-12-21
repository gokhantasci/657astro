import { seciliIlOku, seciliIlKaydet, SECILI_IL_OLAY, type SeciliIl } from '../lib/secili-il';
import namazVeri from '../data/namaz-vakitleri.json';
import havaVeri81 from '../data/hava-durumu-81.json';

type GunVakit = {
  iso?: string;
  miladi: string;
  hicri: string;
  imsak: string;
  gunes: string;
  ogle: string;
  ikindi: string;
  aksam: string;
  yatsi: string;
};

type NamazPaketi = {
  il: string;
  gunler: GunVakit[];
};

const wmo = (c: number) =>
  c === 0 ? 'Açık' : c <= 2 ? 'Parçalı bulutlu' : c === 3 ? 'Kapalı' : c === 45 || c === 48 ? 'Sisli' :
  [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(c) ? 'Yağışlı' :
  [71, 73, 75, 77, 85, 86].includes(c) ? 'Karlı' :
  [95, 96, 99].includes(c) ? 'Sağanak' : 'Değişken';

const strip = document.querySelector<HTMLElement>('[data-home-canli]');
if (strip) {
  const ilSel = strip.querySelector<HTMLSelectElement>('[data-home-il-sec]');
  const namazMeta = strip.querySelector<HTMLElement>('[data-home-namaz-meta]');
  const namazRow = strip.querySelector<HTMLElement>('[data-home-namaz-row]');
  const havaRow = strip.querySelector<HTMLElement>('[data-home-hava-row]');
  const namazHarita = namazVeri.vakitler as Record<string, NamazPaketi>;
  const bugunIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

  const guncelle = (ilObj: SeciliIl | null) => {
    const plaka = ilObj?.plaka || '06';
    if (ilSel && ilSel.value !== plaka) ilSel.value = plaka;

    // Namaz Vakitleri kartını seçili ile göre güncelle
    const pkt = namazHarita[plaka] ?? namazHarita['06'];
    const gun = pkt?.gunler?.find((g) => g.iso === bugunIso) ?? pkt?.gunler?.[0];
    if (gun && namazMeta && namazRow) {
      namazMeta.textContent = gun.hicri;
      const degerler = [gun.imsak, gun.gunes, gun.ogle, gun.ikindi, gun.aksam, gun.yatsi];
      const kartlar = [...namazRow.querySelectorAll<HTMLElement>('.home-namaz-oge')];
      degerler.forEach((saat, i) => {
        const sEl = kartlar[i]?.querySelector<HTMLElement>('.num');
        if (sEl) sEl.textContent = saat;
      });
    }

    // Hava Durumu kartında seçili ili ilk sıraya al (tekrar etmeden 4 il)
    if (havaRow) {
      const sira = [plaka, '54', '34', '06', '35'].filter((p, i, arr) => arr.indexOf(p) === i).slice(0, 4);
      const secilenler = sira
        .map((p) => havaVeri81.iller.find((x) => x.plaka === p))
        .filter((x): x is (typeof havaVeri81.iller)[number] => Boolean(x));
      const sablon = havaRow.querySelector<HTMLAnchorElement>('.home-hava-oge');
      if (sablon && secilenler.length) {
        const dugumler = secilenler.map((il, i) => {
          const a = sablon.cloneNode(true) as HTMLAnchorElement;
          a.href = `/hava-durumu/`;
          if (i === 0 && il.plaka === plaka && ilObj) a.dataset.secili = '1';
          else delete a.dataset.secili;
          const h3 = a.querySelector('h3');
          if (h3) h3.textContent = il.ad;
          const deg = a.querySelector<HTMLElement>('.home-hava-deg');
          if (deg) deg.textContent = `${Math.round(il.anlik.temperature_2m)}°`;
          const dur = a.querySelector<HTMLElement>('.home-hava-dur');
          if (dur) dur.textContent = wmo(il.anlik.weather_code);
          return a;
        });
        havaRow.replaceChildren(...dugumler);
      }
    }
  };

  ilSel?.addEventListener('change', () => {
    const kayit = seciliIlKaydet(ilSel.value);
    if (kayit) guncelle(kayit);
  });
  window.addEventListener(SECILI_IL_OLAY, (e) => {
    guncelle((e as CustomEvent<SeciliIl>).detail);
  });

  guncelle(seciliIlOku());
}
