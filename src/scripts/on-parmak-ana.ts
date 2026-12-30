import type { KlavyeDuzeni } from '../lib/klavye-analiz';
import { tercihKaydet, tercihOku } from '../lib/onparmak-depo';
import { istanbulBugun, yerelKayitlariOku } from '../lib/onparmak-istatistik';
import { gunlukPlan, HEDEF_KEY, hedefMetni, hedefOku, varsayilanHedef } from '../lib/onparmak-gunluk-plan';
import { planAdimlariHtml } from '../lib/onparmak-plan-gorunum';
import { telemetriOku } from '../lib/onparmak-telemetri';
import { hataliKelimeDepoOku } from '../lib/klavye-hatali-kelimeler';
import './on-parmak-metin-liderlik';
import { sinavAyari } from '../lib/onparmak-sinav-ayari';

interface VeriPaketi {
  gruplar: { id: string; baslik: string; ogeler: { ad: string; k: number; t: number }[] }[];
}

const root = document.querySelector<HTMLElement>('[data-op-ana]');
if (root) {
  // Eski "/?grup=…&metin=…" bağlantıları metin seçiminin bulunduğu sınav sayfasına gider.
  if (new URLSearchParams(window.location.search).has('grup')) {
    const taban = window.location.pathname.startsWith('/on-parmak-app') ? '/on-parmak-app/sinav/' : '/sinav/';
    window.location.replace(taban + window.location.search);
  }
  let veri: VeriPaketi | null = null;
  let aktifKb: KlavyeDuzeni = tercihOku().klavye;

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
    tercihKaydet({ klavye: aktifKb });
    planCiz();
  }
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

  fetch('/veri/klavye-metin-onizlemeleri.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((paket: VeriPaketi | null) => {
      if (!paket) return;
      veri = paket;
      planCiz();
      // Liderlik tablosundaki "Sıralama adınız" satırı bu olayla doldurulur.
      const ilk = paket.gruplar.find((g) => g.ogeler.length)?.ogeler[0];
      if (ilk) document.dispatchEvent(new CustomEvent('op:liderlik-kimlik', { detail: ilk.t }));
    })
    .catch(() => { /* Metin paketi yüklenemezse plan metinsiz gösterilir. */ });
}
