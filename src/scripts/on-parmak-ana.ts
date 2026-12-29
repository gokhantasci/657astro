import { tekrarYazisi } from '../lib/onparmak-tekrar';
import { yerindeListe } from './arama-konumu';
import type { KlavyeDuzeni } from '../lib/klavye-analiz';
import { tercihKaydet, tercihOku } from '../lib/onparmak-depo';
import { istanbulBugun, yerelKayitlariOku } from '../lib/onparmak-istatistik';
import { gunlukPlan, HEDEF_KEY, hedefMetni, hedefOku, varsayilanHedef } from '../lib/onparmak-gunluk-plan';
import { planAdimlariHtml } from '../lib/onparmak-plan-gorunum';
import { telemetriOku } from '../lib/onparmak-telemetri';
import { hataliKelimeDepoOku } from '../lib/klavye-hatali-kelimeler';

interface MetinOge {
  ad: string;
  k: number;
  t: number;
}
interface MetinGrup {
  id: string;
  baslik: string;
  ogeler: MetinOge[];
}
interface VeriPaketi {
  gruplar: MetinGrup[];
  metinler: string[];
}

const OZEL_METIN_SESSION_KEY = '657:onparmak:ozel-metin';

import { sinavAyari } from '../lib/onparmak-sinav-ayari';
import { siralamaSuresiniSec } from '../lib/onparmak-siralama';
const root = document.querySelector<HTMLElement>('[data-op-ana]');
if (root) {
  const elGrup = root.querySelector<HTMLSelectElement>('[data-ana-grup]')!;
  const elAra = root.querySelector<HTMLInputElement>('[data-ana-metin-ara]')!;
  const elListe = root.querySelector<HTMLUListElement>('[data-ana-metin-liste]')!;
  const listeyiAyarla = elAra && elListe ? yerindeListe(elAra, elListe) : null;
  const elOnceki = root.querySelector<HTMLButtonElement>('[data-ana-onceki]')!;
  const elSonraki = root.querySelector<HTMLButtonElement>('[data-ana-sonraki]')!;
  const elRastgele = root.querySelector<HTMLButtonElement>('[data-ana-rastgele]')!;
  const elSure = root.querySelector<HTMLSelectElement>('[data-ana-sure]')!;
  const elMod = root.querySelector<HTMLSelectElement>('[data-ana-mod]')!;
  const elKbBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-ana-kb]')];
  const elEkran = root.querySelector<HTMLSelectElement>('[data-ana-ekran]')!;
  const elYontem = root.querySelector<HTMLSelectElement>('[data-ana-yontem]')!;
  const elSinav = root.querySelector<HTMLInputElement>('[data-ana-sinav]')!;
  const elSanalKlavye = root.querySelector<HTMLInputElement>('[data-ana-sanal-klavye]');
  const elOzel = root.querySelector<HTMLTextAreaElement>('[data-ana-ozel]')!;
  const elOzet = root.querySelector<HTMLElement>('[data-ana-gelismis-ozet]')!;
  const elBaslat = root.querySelector<HTMLButtonElement>('[data-ana-baslat]')!;

  const kayitli = tercihOku();
  let veri: VeriPaketi | null = null;
  let aktifGrupId = kayitli.grupId || elGrup.value || 'pgm-2026';
  let aktifMetinIdx = kayitli.metinIdx || 0;
  let grupKullaniciSecti = false;
  let aktifKb: KlavyeDuzeni = kayitli.klavye;
  let secenekler: { idx: number; etiket: string; arama: string }[] = [];
  let vurgu = -1;

  if ([...elGrup.options].some((o) => o.value === aktifGrupId)) elGrup.value = aktifGrupId;
  if ([...elSure.options].some((o) => o.value === String(kayitli.sure))) elSure.value = String(kayitli.sure);
  if ([...elMod.options].some((o) => o.value === kayitli.imla)) elMod.value = kayitli.imla;
  if ([...elEkran.options].some((o) => o.value === kayitli.stil)) elEkran.value = kayitli.stil;
  if (elSanalKlavye) {
    elSanalKlavye.checked = kayitli.sanalKlavye;
    elSanalKlavye.addEventListener('change', () => {
      tercihKaydet({ sanalKlavye: elSanalKlavye.checked });
    });
  }
  elKbBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.anaKb === aktifKb)));

  function onizleme(ham: string): string {
    const temiz = ham.replace(/\s+/g, ' ').trim();
    if (!temiz) return '';
    const parca = temiz.split(' ').slice(0, 5).join(' ');
    return parca.length > 44 ? `${parca.slice(0, 43).trimEnd()}…` : `${parca}…`;
  }

  function etiketYap(o: MetinOge, i: number, ham: string): string {
    const num = i + 1;
    const ad = /^Metin\s+\d+$/i.test(o.ad.trim()) ? onizleme(ham) || o.ad : o.ad;
    return `${num} - ${ad} (${o.k} kelime)`;
  }

  const elTekrar = root.querySelector<HTMLElement>('[data-ana-tekrar]');
  const kalan = root.querySelector<HTMLTimeElement>('[data-sinav-kalan]');
  const tarih = sinavAyari(kalan?.dataset.sinavKalan || '')?.tarih;
  if (kalan && tarih) {
    kalan.dateTime=tarih;
    const yenile = () => {
      const ms = Date.parse(tarih) - Date.now();
      kalan.hidden = ms <= 0;
      const dk = Math.ceil(ms/60000);
      const saat = Math.floor(dk/60);
      kalan.textContent = ms <= 0 ? '' : 'Sınava ' + (saat>=24
        ? Math.floor(saat/24)+' gün '+(saat%24)+' saat'
        : (saat ? saat+' saat ' : '')+(dk%60)+' dk') + ' kaldı';
    };
    yenile();
    if (!kalan.hidden) window.setInterval(yenile,60000);
  }
  let sonSecim = '';
  function araSenkronla() {
    const secim = aktifGrupId+':'+aktifMetinIdx;
    const ayar = sinavAyari(aktifGrupId);
    if (ayar && secim.split(':')[0] !== sonSecim.split(':')[0]) {
      elSure.value = String(ayar.sure);
      elMod.value = ayar.imla;
    }
    sonSecim = secim;
    const s = secenekler.find((x) => x.idx === aktifMetinIdx);
    elAra.value = s ? s.etiket : '';
    if (elTekrar) {
      elTekrar.textContent = tekrarYazisi(aktifGrupId, aktifMetinIdx + 1);
      elTekrar.hidden = !elTekrar.textContent;
    }
    siralamaSuresiniSec(Number(elSure.value));
    const oge = veri?.gruplar.find(g => g.id === aktifGrupId)?.ogeler[aktifMetinIdx];
    if (oge) document.dispatchEvent(new CustomEvent('op:liderlik-onizleme', { detail: oge.t }));
  }

  elSure.addEventListener('change', () => siralamaSuresiniSec(Number(elSure.value)));
  root.querySelector('[data-op-liderlik-ac]')?.addEventListener('click', () => {
    const oge = veri?.gruplar.find(g => g.id === aktifGrupId)?.ogeler[aktifMetinIdx];
    document.dispatchEvent(new CustomEvent('op:metin-liderlik', {
      detail: { idx: oge?.t, ad: elAra.value, sadeceGor: false }
    }));
  });

  function listeKapat(senkronla = true) {
    elListe.hidden = true;
    elAra.setAttribute('aria-expanded', 'false');
    vurgu = -1;
    if (senkronla) araSenkronla();
  }

  function listeCiz(sorgu = '') {
    const q = sorgu.trim().toLocaleLowerCase('tr-TR');
    const eslesen = q ? secenekler.filter((x) => x.arama.includes(q)) : secenekler;
    elListe.innerHTML = '';
    if (!eslesen.length) {
      const li = document.createElement('li');
      li.className = 'op-metin-liste__bos';
      li.textContent = 'Eşleşen metin bulunamadı.';
      elListe.append(li);
      vurgu = -1;
    } else {
      eslesen.forEach((item, sira) => {
        const li = document.createElement('li');
        li.className = 'op-metin-liste__item';
        li.setAttribute('role', 'option');
        li.dataset.metinIdx = String(item.idx);
        li.setAttribute('aria-selected', String(item.idx === aktifMetinIdx));
        if (sira === vurgu) li.classList.add('is-vurgulu');
        li.textContent = item.etiket;
        li.addEventListener('mousedown', (ev) => {
          ev.preventDefault();
          aktifMetinIdx = item.idx;
          listeKapat(true);
        });
        elListe.append(li);
      });
    }
    elListe.hidden = false;
    listeyiAyarla?.();
    elAra.setAttribute('aria-expanded', 'true');
  }

  function grupDoldur() {
    if (!veri) return;
    const grup = veri.gruplar.find((g) => g.id === aktifGrupId) ?? veri.gruplar[0];
    if (!grup) return;
    aktifGrupId = grup.id;
    secenekler = grup.ogeler.map((o, i) => {
      const ham = veri!.metinler[o.t] ?? '';
      const etiket = etiketYap(o, i, ham);
      return {
        idx: i,
        etiket,
        arama: `${i + 1} ${etiket} ${ham.slice(0, 320)}`.toLocaleLowerCase('tr-TR'),
      };
    });
    if (aktifMetinIdx >= secenekler.length) aktifMetinIdx = 0;
    araSenkronla();
  }

  elGrup.addEventListener('change', () => {
    grupKullaniciSecti = true;
    aktifGrupId = elGrup.value;
    aktifMetinIdx = 0;
    tercihKaydet({ grupId: aktifGrupId, metinIdx: 0 });
    grupDoldur();
  });

  elAra.addEventListener('focus', () => {
    elAra.select();
    vurgu = -1;
    listeCiz('');
  });
  elAra.addEventListener('input', () => {
    vurgu = 0;
    listeCiz(elAra.value);
  });
  elAra.addEventListener('keydown', (e) => {
    const ogeler = [...elListe.querySelectorAll<HTMLLIElement>('.op-metin-liste__item')];
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (elListe.hidden) {
        listeCiz('');
        return;
      }
      if (!ogeler.length) return;
      vurgu = (vurgu + 1) % ogeler.length;
      ogeler.forEach((el, i) => el.classList.toggle('is-vurgulu', i === vurgu));
      ogeler[vurgu]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!ogeler.length) return;
      vurgu = (vurgu - 1 + ogeler.length) % ogeler.length;
      ogeler.forEach((el, i) => el.classList.toggle('is-vurgulu', i === vurgu));
      ogeler[vurgu]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      if (!elListe.hidden && ogeler.length) {
        e.preventDefault();
        const hedef = ogeler[Math.max(0, vurgu)] ?? ogeler[0];
        const secIdx = Number(hedef.dataset.metinIdx);
        if (!Number.isNaN(secIdx)) {
          aktifMetinIdx = secIdx;
          listeKapat(true);
        }
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      listeKapat(true);
      elAra.blur();
    }
  });
  elAra.addEventListener('blur', () => {
    window.setTimeout(() => {
      if (document.activeElement !== elAra) listeKapat(true);
    }, 120);
  });

  elOnceki.addEventListener('click', () => {
    if (!secenekler.length) return;
    aktifMetinIdx = (aktifMetinIdx - 1 + secenekler.length) % secenekler.length;
    araSenkronla();
  });
  elSonraki.addEventListener('click', () => {
    if (!secenekler.length) return;
    aktifMetinIdx = (aktifMetinIdx + 1) % secenekler.length;
    araSenkronla();
  });
  elRastgele.addEventListener('click', () => {
    if (secenekler.length < 2) return;
    let yeni = Math.floor(Math.random() * secenekler.length);
    if (yeni === aktifMetinIdx) yeni = (aktifMetinIdx + 1) % secenekler.length;
    aktifMetinIdx = yeni;
    araSenkronla();
  });

  const elPlan = root.querySelector<HTMLElement>('[data-op-plan]')!;
  const elPlanKb = [...elPlan.querySelectorAll<HTMLButtonElement>('[data-plan-kb]')];
  const elPlanTarih = elPlan.querySelector<HTMLInputElement>('[data-plan-tarih]')!;
  const elPlanNet = elPlan.querySelector<HTMLInputElement>('[data-plan-net]')!;

  function planCiz() {
    let gecmis = [];
    try {
      const ham = JSON.parse(localStorage.getItem('657:onparmak:gecmis') || '[]');
      if (Array.isArray(ham)) gecmis = ham;
    } catch { /* Yerel depolama kapalı ya da bozuk: ilk ölçüm önerilir. */ }
    const kayitli = hedefOku(localStorage), varsayilan = varsayilanHedef(gecmis);
    const hedef = { tarih: kayitli.tarih ?? varsayilan.tarih, net: kayitli.net ?? varsayilan.net };
    // Kişinin yazmadığı alanlarda güncel varsayılan görünür.
    if (document.activeElement !== elPlanTarih) elPlanTarih.value = hedef.tarih ?? '';
    if (document.activeElement !== elPlanNet) elPlanNet.value = hedef.net ? String(hedef.net) : '';
    const plan = gunlukPlan({
      gecmis,
      telemetri: telemetriOku(localStorage, aktifKb),
      duzen: aktifKb,
      gruplar: veri?.gruplar ?? [],
      hataliKelime: Object.keys(hataliKelimeDepoOku(localStorage).aktif).length,
      kok: window.location.pathname.startsWith('/on-parmak-app') ? '/on-parmak-app' : '',
    });
    elPlan.querySelector('[data-plan-adimlar]')!.innerHTML = planAdimlariHtml(plan);
    elPlan.querySelector('[data-plan-ozet]')!.textContent = plan.adimlar[0].durum === 'bitti'
      ? (plan.sirada ? plan.ozet : 'Tamamlandı')
      : '11 dakika · 3 adım';
    elPlan.querySelector('[data-plan-durum]')!.textContent = [
      plan.sirada ? '' : plan.ozet,
      plan.hafta.gun > 1 ? `Son 7 günde ${plan.hafta.gun} gün ölçüm, ortanca ${plan.hafta.ortancaNet} net.` : '',
      hedefMetni(hedef, plan.hafta.ortancaNet),
      aktifKb === 'e' ? 'E klavye genel çalışma içindir; resmî sınav F ya da Q klavyeyle yapılır.' : '',
    ].filter(Boolean).join(' ') || 'Ölçümler yalnız bu tarayıcıda saklanır.';
    elPlanKb.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.planKb === aktifKb)));
  }

  function klavyeSec(kb?: string) {
    aktifKb = (kb as KlavyeDuzeni) || 'f';
    elKbBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.anaKb === aktifKb)));
    tercihKaydet({ klavye: aktifKb });
    planCiz();
  }
  elKbBtns.forEach((btn) => btn.addEventListener('click', () => klavyeSec(btn.dataset.anaKb)));
  elPlanKb.forEach((btn) => btn.addEventListener('click', () => klavyeSec(btn.dataset.planKb)));

  for (const el of [elPlanTarih, elPlanNet]) el.addEventListener('change', () => {
    try {
      // Yalnız değiştirilen alan saklanır; boşaltılan alan varsayılana döner.
      const yeni = { ...hedefOku(localStorage) };
      if (el === elPlanTarih) yeni.tarih = elPlanTarih.value || undefined;
      else yeni.net = Number(elPlanNet.value) || undefined;
      localStorage.setItem(HEDEF_KEY, JSON.stringify(yeni));
    } catch { /* Yerel depolama kapalı. */ }
    planCiz();
  });
  planCiz();

  elSure.addEventListener('change', () => {
    tercihKaydet({ sure: Number(elSure.value) || 180 });
  });
  elMod.addEventListener('change', () => {
    tercihKaydet({ imla: (elMod.value as 'imlasiz' | 'imlasiz-ozel' | 'imlali') || 'imlasiz' });
  });

  function ozetGuncelle() {
    const stilAd = elEkran.selectedOptions[0]?.textContent || '657 Klasik';
    elOzet.textContent = `Gelişmiş seçenekler · ${stilAd}`;
  }
  elEkran.addEventListener('change', () => {
    ozetGuncelle();
    tercihKaydet({ stil: (elEkran.value as any) || 'klasik' });
  });
  ozetGuncelle();

  elBaslat.addEventListener('click', () => {
    const params = new URLSearchParams();
    params.set('grup', aktifGrupId);
    params.set('metin', String(aktifMetinIdx + 1));
    params.set('sure', elSure.value || '180');
    params.set('mod', elMod.value || 'imlasiz');
    params.set('klavye', aktifKb);
    params.set('baslat', '1');
    if (elEkran.value && elEkran.value !== 'klasik') params.set('ekran', elEkran.value);
    if (elYontem.value && elYontem.value !== 'standart') params.set('yontem', elYontem.value);
    if (elSinav.checked) params.set('oturum', 'sinav');

    const ozelMetin = elOzel.value.trim();
    if (ozelMetin.split(/\s+/).filter(Boolean).length >= 5) {
      try {
        sessionStorage.setItem(OZEL_METIN_SESSION_KEY, ozelMetin);
        params.set('ozel', '1');
      } catch {
        /* geç */
      }
    }

    const base = window.location.pathname.startsWith('/on-parmak-app')
      ? '/on-parmak-app/sinav/'
      : '/sinav/';
    window.location.href = `${base}?${params.toString()}`;
  });

  // Yerel ön doldurma (canlı sunucu yanıtı gelince platform-sayac.ts üzerine yazar)
  (function yerelSayacDoldur() {
    const kayitlar = yerelKayitlariOku();
    if (!kayitlar.length) return;
    const bugunStr = istanbulBugun();
    const bugunDate = new Date(`${bugunStr}T00:00:00Z`);
    const haftaGunu = (bugunDate.getUTCDay() + 6) % 7;
    const haftaBasi = new Date(bugunDate);
    haftaBasi.setUTCDate(bugunDate.getUTCDate() - haftaGunu);
    const haftaStr = haftaBasi.toISOString().slice(0, 10);
    const ayStr = bugunStr.slice(0, 8) + '01';
    const yilStr = bugunStr.slice(0, 5) + '01-01';
    const d = {
      bugun: kayitlar.filter((k) => k.gun === bugunStr).length,
      hafta: kayitlar.filter((k) => k.gun >= haftaStr).length,
      ay: kayitlar.filter((k) => k.gun >= ayStr).length,
      yil: kayitlar.filter((k) => k.gun >= yilStr).length,
      toplam: kayitlar.length,
    };
    (Object.entries(d) as [keyof typeof d, number][]).forEach(([k, v]) => {
      root.querySelectorAll<HTMLElement>(`[data-ps-${k}]`).forEach((el) => {
        if (el.textContent === '0' || el.textContent === '—') {
          el.textContent = v.toLocaleString('tr-TR');
        }
      });
    });
  })();

  elBaslat.disabled = true;
  fetch('/veri/klavye-metin-onizlemeleri.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((paket: VeriPaketi | null) => {
      if (!paket) return;
      veri = paket;
      planCiz();
      if (!grupKullaniciSecti) {
        const secilebilir = new Set([...elGrup.options].map(o => o.value));
        const gruplar = paket.gruplar.filter(g => g.ogeler.length > 0 && secilebilir.has(g.id));
        const params = new URLSearchParams(window.location.search);
        const dogrudan = gruplar.find(g => g.id === params.get('grup'));
        const metinNo = Number(params.get('metin'));
        const grup = dogrudan ?? gruplar[Math.floor(Math.random() * gruplar.length)];
        if (grup) {
          aktifGrupId = grup.id;
          aktifMetinIdx = dogrudan && Number.isInteger(metinNo) && metinNo > 0 && metinNo <= grup.ogeler.length
            ? metinNo - 1
            : Math.floor(Math.random() * grup.ogeler.length);
          elGrup.value = aktifGrupId;
        }
      }
      grupDoldur();
    })
    .catch(() => {
      /* metin paketi yüklenemezse varsayılan başlık kalır */
    })
    .finally(() => { elBaslat.disabled = false; });
}
