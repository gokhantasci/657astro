import { aracSonucu, otomatikHesapla } from './arac-kullanim';
import { gun } from '../lib/bicim';
import {
  cezaGunSayisi,
  gunMetni,
  INFAZ_ESIK_TARIHLERI,
  INFAZ_SUC_TURLERI,
  infazYatarHesapla,
  type InfazOzelDurum,
  type InfazSucTuruId,
  type InfazTekerrur,
} from '../lib/infaz-yatar';

const form = document.querySelector<HTMLFormElement>('#inf-form');
if (form) {
  const field = (id: string) => form.elements.namedItem(id) as HTMLInputElement | HTMLSelectElement;
  const check = (id: string) => (form.elements.namedItem(id) as HTMLInputElement).checked;
  const radioVal = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? 'yok';
  const num = (id: string) => Math.max(0, parseInt((field(id) as HTMLInputElement).value || '0', 10) || 0);

  const taksirliAlani = document.querySelector<HTMLElement>('[data-inf-taksirli-alani]')!;
  const eseAlani = document.querySelector<HTMLElement>('[data-inf-ese-alani]')!;
  const g10Alani = document.querySelector<HTMLElement>('[data-inf-g10-alani]')!;
  const oncekiAlani = document.querySelector<HTMLElement>('[data-inf-onceki-alani]')!;
  const hata = document.querySelector<HTMLElement>('[data-inf-hata]')!;
  const out = (k: string) => document.querySelector<HTMLElement>(`[data-inf="${k}"]`)!;
  const kopyaDurum = document.querySelector<HTMLElement>('[data-inf-kopya-durum]')!;

  const esKapsami = new Set(INFAZ_SUC_TURLERI.filter((x) => x.acikEsYil).map((x) => x.id));
  let sonOzetMetin = '';

  const esle = () => {
    const sucTuru = field('sucTuru').value as InfazSucTuruId;
    const tekerrur = radioVal('tekerrur') as InfazTekerrur;
    const sucTarihi = field('sucTarihi').value;
    const sucObj = INFAZ_SUC_TURLERI.find((x) => x.id === sucTuru) || INFAZ_SUC_TURLERI[0];

    taksirliAlani.hidden = sucTuru !== 'genel';
    eseAlani.hidden = !esKapsami.has(sucTuru);
    oncekiAlani.hidden = tekerrur !== 'birinci';
    g10Alani.hidden = !(Boolean(sucTarihi) && sucTarihi <= INFAZ_ESIK_TARIHLERI.GECICI_10 && sucObj.gecici10);
  };

  const hesapla = () => {
    esle();
    try {
      const sucTuru = field('sucTuru').value as InfazSucTuruId;
      const tekerrur = radioVal('tekerrur') as InfazTekerrur;
      const r = infazYatarHesapla({
        ceza: { yil: num('yil'), ay: num('ay'), gun: num('gun') },
        sucTuru,
        sucTarihi: field('sucTarihi').value,
        tekerrur,
        tekerrureEsasGun:
          tekerrur === 'birinci' ? cezaGunSayisi({ yil: num('oncekiYil'), ay: num('oncekiAy'), gun: num('oncekiGun') }) : 0,
        ozelDurum: field('ozelDurum').value as InfazOzelDurum,
        mahsupGun: num('mahsupGun'),
        infazBaslangic: field('infazBaslangic').value || undefined,
        gecici10Uygula: check('gecici10Uygula'),
        taksirli: sucTuru === 'genel' && check('taksirli'),
        eseKarsi: esKapsami.has(sucTuru) && check('eseKarsi'),
      });

      hata.hidden = true;
      out('kalanKurum').textContent = `${gunMetni(r.kalanKurumGun)} (${r.kalanKurumGun} gün)`;
      out('ozetNot').textContent = `Oran: ${r.oran[0]}/${r.oran[1]} (${r.oranDayanak}) · Toplam ceza ${gunMetni(r.toplamGun)}`;

      const acikMetin =
        r.acik.durum === 'dogrudan'
          ? 'Doğrudan açık ceza infaz kurumu (5275 m. 14/2)'
          : r.acik.durum === 'istisna'
            ? 'Özel istisna / Kurul tespiti gerekli'
            : `Kapalıdan açığa geçiş (${gunMetni(r.acik.gun)})`;

      const satirVeri: [string, string][] = [
        ['Toplam hükmedilen ceza', `${gunMetni(r.toplamGun)} (${r.toplamGun} gün)`],
        ['Koşullu salıverilme süresi', `${gunMetni(r.kosulluGun)} (${r.kosulluGun} gün)`],
        ['Açık cezaevi statüsü', acikMetin],
        ['Kapalı kurum süresi (mahsup dâhil)', `${gunMetni(r.kapaliGun)} (${r.kapaliGun} gün)`],
        ['Açık kurum süresi', `${gunMetni(r.acikGun)} (${r.acikGun} gün)`],
        ['Denetimli serbestlik süresi', `${gunMetni(r.denetimliGun)} (${r.denetimliGun} gün)`],
        ['Şartla tahliye sonrası denetim', `${gunMetni(r.denetimSuresiGun)} (${r.denetimSuresiGun} gün)`],
      ];
      if (r.tarihler) {
        if (r.acik.durum === 'kapalidan') {
          satirVeri.push(['Açığa ayrılma tarihi', gun(r.tarihler.acigaAyrilma)]);
        }
        satirVeri.push(
          ['Denetimli serbestliğe ayrılma tarihi', gun(r.tarihler.denetimliSerbestlik)],
          ['Koşullu salıverilme tarihi', gun(r.tarihler.kosulluSaliverilme)],
          ['Hak ederek tahliye tarihi', gun(r.tarihler.hakederekTahliye)],
        );
      }

      out('satirlar').replaceChildren(
        ...satirVeri.map(([k, v]) => {
          const div = document.createElement('div');
          const dt = document.createElement('dt');
          dt.textContent = k;
          const dd = document.createElement('dd');
          dd.className = 'num';
          dd.textContent = v;
          div.append(dt, dd);
          return div;
        }),
      );

      const aciklamalar = [...r.acik.aciklamalar, ...r.ds.aciklamalar, ...r.notlar];
      out('aciklamalar').replaceChildren(
        ...aciklamalar.map((m) => {
          const p = document.createElement('p');
          p.className = 'maas-not';
          p.textContent = m;
          return p;
        }),
      );

      const asamaSatirlari: [string, number, string][] = [
        ['Kapalı ceza infaz kurumu', r.kapaliGun, 'Açığa ayrılma veya mahsup süresi sınırı'],
        ['Açık ceza infaz kurumu', r.acikGun, 'Denetimli serbestliğe kadar açık kurum'],
        ['Denetimli serbestlik', r.denetimliGun, 'Koşullu salıverilmeye kadar kurum dışı infaz'],
        ['Koşullu salıverilme sonrası denetim', r.denetimSuresiGun, 'Hak ederek tahliyeye kadar kalan süre'],
      ];
      out('tablo').replaceChildren(
        ...asamaSatirlari.map(([ad, g, acik]) => {
          const tr = document.createElement('tr');
          const c = (m: string, et: string, numMi = false) => {
            const td = document.createElement('td');
            if (numMi) td.className = 'num';
            td.setAttribute('data-etiket', et);
            td.textContent = m;
            return td;
          };
          tr.append(c(ad, 'Aşama'), c(gunMetni(g), 'Süre', true), c(String(g), 'Gün', true), c(acik, 'Açıklama'));
          return tr;
        }),
      );

      sonOzetMetin = [
        `Cezaevinde Kalacak Kalan Süre: ${gunMetni(r.kalanKurumGun)} (${r.kalanKurumGun} gün)`,
        ...satirVeri.map(([k, v]) => `${k}: ${v}`),
        ...aciklamalar,
      ].join('\n');

      aracSonucu(form!);
    } catch (e) {
      hata.textContent = (e as Error).message;
      hata.hidden = false;
      out('kalanKurum').textContent = '—';
      out('ozetNot').textContent = '';
      out('satirlar').replaceChildren();
    }
  };

  form.addEventListener('input', hesapla);
  form.addEventListener('change', hesapla);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    hesapla();
  });
  document.querySelector('[data-inf-sifirla]')!.addEventListener('click', () => {
    form.reset();
    setTimeout(hesapla);
  });
  document.querySelector('[data-inf-kopyala]')!.addEventListener('click', async () => {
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
