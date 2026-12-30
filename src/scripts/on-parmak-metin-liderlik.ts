import { klavyeKimligi, KLAVYE_SERVIS } from '../lib/klavye-kimlik';
import { siralamaTekrariAc } from '../lib/onparmak-siralama-tekrar';

const dialog = document.querySelector<HTMLDialogElement>('[data-op-liderlik]');
const donemAdlari = { gun: 'Son 24 saat', hafta: 'Bu hafta', ay: 'Bu ay', tum: 'Tüm zamanlar' } as const;
type Donem = keyof typeof donemAdlari;
type Lider = { ad: string; dogru: number; tekrar?: string; klavye?: string };
type KisiselSiralama = { ad: string; adSecilir?: boolean; siralar: Record<Donem, { sira: number; dogru: number } | null> };

if (dialog) {
  const modal = dialog;
  const bul = <T extends HTMLElement>(secici: string) => modal.querySelector<T>(secici)!;
  const metin = bul('[data-ml-metin]');
  const durum = bul('[data-ml-durum]');
  const kisisel = bul('[data-ml-kisisel]');
  const rumuz = bul('[data-ml-rumuz]');
  let bilinenAd = '';
  let kimlikIstek: Promise<void> | undefined;
  let idx: number | undefined;
  let nesil = 0;
  let seciliDonem: Donem = 'tum';
  let kisiselSonuc: KisiselSiralama | undefined;
  const onizleme = document.querySelector<HTMLElement>('[data-ml-onizleme]');
  let onizlemeIdx: number | undefined;
  let onizlemeIstek: AbortController | undefined;

  // Her süre ayrı kategori: sayfadaki seçim izlenir, pencereden de değiştirilebilir.
  let sure = Number(document.documentElement.dataset.siralamaSure) || 180;
  const sureSec = bul<HTMLSelectElement>('[data-ml-sure]');
  sureSec.value = String(sure);
  const hizi = (dogru: number) => Math.round(dogru / (sure / 60));
  const puanYazisi = (dogru: number) => `${hizi(dogru)} DBK · ${dogru} doğru kelime`;

  function kartlariCiz(donemler?: Partial<Record<Donem, Lider[]>>, mesaj = 'Henüz sonuç yok.', hedef: HTMLElement = modal) {
    for (const donem of Object.keys(donemAdlari) as Donem[]) {
      const liste = hedef.querySelector<HTMLOListElement>(`[data-ml-donem="${donem}"]`)!;
      const bos = hedef.querySelector<HTMLElement>(`[data-ml-bos="${donem}"]`)!;
      const kayitlar = donemler?.[donem] ?? [];
      liste.replaceChildren(...kayitlar.slice(0, hedef === modal ? 10 : 3).map(lider => {
        const satir = document.createElement('li');
        const ad = document.createElement('span');
        const kelime = document.createElement('strong');
        const hiz = document.createElement('span');
        ad.className = 'ml-ad';
        kelime.className = 'ml-kelime';
        hiz.className = 'ml-hiz';
        ad.textContent = lider.ad;
        kelime.textContent = `${lider.dogru} doğru kelime`;
        hiz.textContent = `${lider.klavye ? `${lider.klavye.toUpperCase()} klavye · ` : ''}${hizi(lider.dogru)} DBK`;
        hiz.title = 'Dakika başına doğru kelime';
        satir.append(ad, kelime, hiz);
        if (lider.tekrar) {
          const izle = document.createElement('button');
          izle.type = 'button';
          izle.className = 'ml-izle';
          izle.textContent = '▶ İzle';
          izle.addEventListener('click', () => void siralamaTekrariAc(lider.tekrar!, lider.ad, sure));
          satir.append(izle);
        }
        return satir;
      }));
      liste.hidden = !kayitlar.length;
      bos.hidden = !!kayitlar.length;
      bos.textContent = mesaj;
    }
    if (hedef === modal) kendiSatiriniIsaretle();
  }

  // Pencerede bir dönem görünür; liste her açılışta tüm zamanlarla başlar.
  function donemSec(secilen: string) {
    if (!(secilen in donemAdlari)) return;
    seciliDonem = secilen as Donem;
    for (const d of modal.querySelectorAll<HTMLButtonElement>('[data-ml-sekme]')) d.setAttribute('aria-pressed', String(d.dataset.mlSekme === secilen));
    for (const p of modal.querySelectorAll<HTMLElement>('[data-ml-panel]')) p.hidden = p.dataset.mlPanel !== secilen;
    kisiselCiz();
  }
  for (const d of modal.querySelectorAll<HTMLButtonElement>('[data-ml-sekme]')) d.addEventListener('click', () => donemSec(d.dataset.mlSekme!));

  // Ana sayfa önizlemesi tek ince liste olarak açılır; varsayılan Bugün.
  function onizlemeDonemSec(secilen: string) {
    if (!onizleme || !(secilen in donemAdlari)) return;
    for (const d of onizleme.querySelectorAll<HTMLButtonElement>('[data-ml-onizleme-sekme]')) {
      d.setAttribute('aria-pressed', String(d.dataset.mlOnizlemeSekme === secilen));
    }
    for (const p of onizleme.querySelectorAll<HTMLElement>('[data-ml-onizleme-panel]')) {
      p.hidden = p.dataset.mlOnizlemePanel !== secilen;
    }
  }
  if (onizleme) {
    for (const d of onizleme.querySelectorAll<HTMLButtonElement>('[data-ml-onizleme-sekme]')) {
      d.addEventListener('click', () => onizlemeDonemSec(d.dataset.mlOnizlemeSekme!));
    }
  }

  function kisiselCiz() {
    if (!kisiselSonuc) return;
    const kayit = kisiselSonuc.siralar[seciliDonem];
    kimlikCiz(kisiselSonuc.ad, kisiselSonuc.adSecilir);
    kisisel.textContent = kayit
      ? `Sizin sıranız: ${kayit.sira}. · ${puanYazisi(kayit.dogru)}`
      : 'Bu dönemde sıralama kaydınız yok.';
    kendiSatiriniIsaretle();
  }

  function kimlikCiz(ad: string, secilir = false) {
    bilinenAd = ad;
    rumuz.textContent = ad;
    bul('[data-ml-ad-ac]').hidden = !secilir;
    document.querySelectorAll<HTMLElement>('[data-ml-kimlik]').forEach(el => {
      el.hidden = false;
      el.textContent = `Sıralama adınız: ${ad}`;
      if (!secilir) return;
      const degistir = document.createElement('button');
      degistir.type = 'button';
      degistir.className = 'ml-ad-degistir';
      degistir.dataset.mlAdAc = '';
      degistir.textContent = 'Değiştir';
      el.append(degistir);
    });
  }

  function kendiSatiriniIsaretle() {
    const kayit = kisiselSonuc?.siralar[seciliDonem];
    modal.querySelectorAll('[data-ml-kendi]').forEach(el => { el.removeAttribute('data-ml-kendi'); el.removeAttribute('aria-label'); });
    if (!kayit || !kisiselSonuc) return;
    const satir = modal.querySelector(`[data-ml-donem="${seciliDonem}"] li:nth-child(${kayit.sira})`);
    if (satir?.querySelector('.ml-ad')?.textContent === kisiselSonuc.ad &&
        satir.querySelector('.ml-kelime')?.textContent === `${kayit.dogru} doğru kelime`) {
      satir.setAttribute('data-ml-kendi', '');
      satir.setAttribute('aria-label', `${kayit.sira}. sıra, ${kisiselSonuc.ad}, sizin sonucunuz, ${puanYazisi(kayit.dogru)}`);
    }
  }

  async function kisiselVeri(metinIdx: number): Promise<KisiselSiralama> {
    const yanit = await fetch(`${KLAVYE_SERVIS}/metin-liderlik/ben`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kimlik: klavyeKimligi(), metinIdx, sure }),
    });
    if (!yanit.ok) throw new Error();
    const sonuc: KisiselSiralama = await yanit.json();
    if (typeof sonuc.ad !== 'string' || !sonuc.siralar) throw new Error();
    return sonuc;
  }

  function kimlikYukle(metinIdx: number) {
    if (bilinenAd || kimlikIstek) return;
    kimlikIstek = kisiselVeri(metinIdx).then(sonuc => kimlikCiz(sonuc.ad, sonuc.adSecilir)).catch(() => {}).finally(() => { kimlikIstek = undefined; });
  }
  document.addEventListener('op:liderlik-kimlik', event => kimlikYukle((event as CustomEvent<number>).detail));

  async function kisiselSiraYukle(oAn: number) {
    if (idx === undefined) return;
    try {
      const sonuc = await kisiselVeri(idx);
      if (oAn !== nesil || !modal.open) return;
      kisiselSonuc = sonuc;
      kisiselCiz();
    } catch {
      if (oAn === nesil && modal.open) kisisel.textContent = 'Kişisel sıranız şu anda alınamıyor.';
    }
  }

  document.addEventListener('op:liderlik-onizleme', async event => {
    const yeni = (event as CustomEvent<number>).detail;
    kimlikYukle(yeni);
    if (!onizleme) return;
    if (yeni === onizlemeIdx) return;
    onizlemeIdx = yeni;
    onizlemeIstek?.abort();
    const istek = new AbortController();
    onizlemeIstek = istek;
    kartlariCiz(undefined, 'Yükleniyor…', onizleme);
    try {
      const yanit = await fetch(`${KLAVYE_SERVIS}/metin-liderlik?metinIdx=${yeni}&sure=${sure}`, { signal: istek.signal });
      if (!yanit.ok) throw new Error();
      const sonuc = await yanit.json();
      if (onizlemeIstek === istek) kartlariCiz(sonuc.donemler, undefined, onizleme);
    } catch {
      if (onizlemeIstek === istek) {
        onizlemeIdx = undefined;
        kartlariCiz(undefined, 'Sıralama alınamadı.', onizleme);
      }
    }
  });

  async function yenile(oAn: number) {
    if (idx === undefined) return;
    try {
      const yanit = await fetch(`${KLAVYE_SERVIS}/metin-liderlik?metinIdx=${idx}&sure=${sure}`);
      if (!yanit.ok) throw new Error();
      const sonuc = await yanit.json();
      if (oAn === nesil && modal.open) {
        kartlariCiz(sonuc.donemler);
        if (onizleme && onizlemeIdx === idx) kartlariCiz(sonuc.donemler, undefined, onizleme);
      }
    } catch {
      if (oAn === nesil && modal.open) kartlariCiz(undefined, 'Sıralama alınamadı.');
    }
  }

  function konfeti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const renkler = ['#65c7e9', '#f6c05a', '#63c898', '#f78dae'];
    for (let i = 0; i < 28; i++) {
      const parca = document.createElement('span');
      parca.setAttribute('aria-hidden', 'true');
      Object.assign(parca.style, { position: 'fixed', top: '20%', left: `${24 + Math.random() * 52}%`,
        pointerEvents: 'none', width: '7px', height: '11px', background: renkler[i % renkler.length] });
      document.body.append(parca);
      const animasyon = parca.animate([
        { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${Math.random() * 180 - 90}px, 55vh) rotate(520deg)`, opacity: 0 }
      ], { duration: 950 + Math.random() * 450 });
      void animasyon.finished.then(() => parca.remove(), () => parca.remove());
    }
  }

  document.addEventListener('op:metin-liderlik', event => {
    if (modal.open) return;
    const secim = (event as CustomEvent<{ idx?: number; ad: string; sadeceGor: boolean }>).detail;
    idx = secim.idx;
    kisiselSonuc = undefined;
    rumuz.textContent = bilinenAd || 'Yükleniyor…';
    kisisel.textContent = idx === undefined ? '' : 'Kişisel sıra yükleniyor…';
    metin.textContent = secim.ad || 'Sıralama resmî arşiv metinleri için kullanılabilir.';
    durum.textContent = secim.sadeceGor && idx !== undefined ? 'Çalışma süreniz işlemeye devam eder.' : '';
    kartlariCiz(undefined, idx === undefined ? 'Metin seçilmedi.' : 'Yükleniyor…');
    donemSec('tum');
    modal.showModal();
    const oAn = ++nesil;
    void yenile(oAn);
    void kisiselSiraYukle(oAn);
  });

  function sureDegisti(yeni: number) {
    if (yeni === sure) return;
    sure = yeni;
    sureSec.value = String(yeni);
    kisiselSonuc = undefined;
    if (onizleme && onizlemeIdx !== undefined) {
      const acik = onizlemeIdx;
      onizlemeIdx = undefined;
      document.dispatchEvent(new CustomEvent('op:liderlik-onizleme', { detail: acik }));
    }
    if (modal.open) {
      const oAn = ++nesil;
      kartlariCiz(undefined, 'Yükleniyor…');
      kisisel.textContent = idx === undefined ? '' : 'Kişisel sıra yükleniyor…';
      void yenile(oAn);
      void kisiselSiraYukle(oAn);
    }
  }
  sureSec.addEventListener('change', () => sureDegisti(Number(sureSec.value)));
  document.addEventListener('op:siralama-sure', event => sureDegisti((event as CustomEvent<number>).detail));

  bul('[data-ml-kapat]').addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => {
    nesil++;
  });

  // Ad değişince listelerdeki eski adlar da yenilenir.
  document.addEventListener('op:siralama-adi', event => {
    kimlikCiz((event as CustomEvent<string>).detail, true);
    if (onizleme && onizlemeIdx !== undefined) {
      const acik = onizlemeIdx;
      onizlemeIdx = undefined;
      document.dispatchEvent(new CustomEvent('op:liderlik-onizleme', { detail: acik }));
    }
    if (modal.open) {
      void yenile(nesil);
      void kisiselSiraYukle(nesil);
    }
  });

  // Normal çalışma sıralamaya işlendiğinde sayfadaki ve penceredeki listeler yenilenir.
  document.addEventListener('op:siralama-sonucu', event => {
    const { idx: islenen, ilk10 } = (event as CustomEvent<{ idx: number; ilk10: boolean }>).detail;
    if (ilk10) konfeti();
    if (onizleme && onizlemeIdx === islenen) {
      onizlemeIdx = undefined;
      document.dispatchEvent(new CustomEvent('op:liderlik-onizleme', { detail: islenen }));
    }
    if (modal.open && idx === islenen) {
      void yenile(nesil);
      void kisiselSiraYukle(nesil);
    }
  });
}
