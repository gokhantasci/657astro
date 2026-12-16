import { klavyeKimligi, KLAVYE_SERVIS } from '../lib/klavye-kimlik';

const dialog = document.querySelector<HTMLDialogElement>('[data-op-liderlik]');
const donemAdlari = { gun: 'Bugün', hafta: 'Bu hafta', ay: 'Bu ay', tum: 'Tüm zamanlar' } as const;
type Donem = keyof typeof donemAdlari;
type Lider = { ad: string; dogru: number };

if (dialog) {
  const modal = dialog;
  const bul = <T extends HTMLElement>(secici: string) => modal.querySelector<T>(secici)!;
  const metin = bul('[data-ml-metin]');
  const durum = bul('[data-ml-durum]');
  const basla = bul<HTMLButtonElement>('[data-ml-basla]');
  const alan = bul('[data-ml-alan]');
  const giris = bul<HTMLTextAreaElement>('[data-ml-yazi]');
  let idx: number | undefined;
  let nesil = 0;
  let tik: number | undefined;
  let gonderiliyor = false;
  const onizleme = document.querySelector<HTMLElement>('[data-ml-onizleme]');
  let onizlemeIdx: number | undefined;
  let onizlemeIstek: AbortController | undefined;

  const gonder = async (yol: string, veri: object, signal?: AbortSignal) => {
    const yanit = await fetch(`${KLAVYE_SERVIS}/yaris/${yol}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
      body: JSON.stringify({ kimlik: klavyeKimligi(), ...veri }),
    });
    if (!yanit.ok) throw new Error('Sıralama servisi yanıt vermedi.');
    return yanit.json();
  };

  function kartlariCiz(donemler?: Partial<Record<Donem, Lider[]>>, mesaj = 'Henüz sonuç yok.', hedef: HTMLElement = modal) {
    for (const donem of Object.keys(donemAdlari) as Donem[]) {
      const liste = hedef.querySelector<HTMLOListElement>(`[data-ml-donem="${donem}"]`)!;
      const bos = hedef.querySelector<HTMLElement>(`[data-ml-bos="${donem}"]`)!;
      const kayitlar = donemler?.[donem] ?? [];
      liste.replaceChildren(...kayitlar.slice(0, 3).map(lider => {
        const satir = document.createElement('li');
        const ad = document.createElement('span');
        const kelime = document.createElement('strong');
        ad.textContent = lider.ad;
        kelime.textContent = `${lider.dogru} doğru kelime`;
        satir.append(ad, ' · ', kelime);
        return satir;
      }));
      liste.hidden = !kayitlar.length;
      bos.hidden = !!kayitlar.length;
      bos.textContent = mesaj;
    }
  }

  document.addEventListener('op:liderlik-onizleme', async event => {
    if (!onizleme) return;
    const yeni = (event as CustomEvent<number>).detail;
    if (yeni === onizlemeIdx) return;
    onizlemeIdx = yeni;
    onizlemeIstek?.abort();
    const istek = new AbortController();
    onizlemeIstek = istek;
    kartlariCiz(undefined, 'Yükleniyor…', onizleme);
    try {
      const yanit = await fetch(`${KLAVYE_SERVIS}/metin-liderlik?metinIdx=${yeni}`, { signal: istek.signal });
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
      const yanit = await fetch(`${KLAVYE_SERVIS}/metin-liderlik?metinIdx=${idx}`);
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
      modal.append(parca);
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
    metin.textContent = secim.ad || 'Sıralama resmî arşiv metinleri için kullanılabilir.';
    durum.textContent = secim.sadeceGor && idx !== undefined ? 'Çalışma süreniz işlemeye devam eder.' : '';
    basla.hidden = idx === undefined || secim.sadeceGor;
    basla.disabled = false;
    alan.hidden = true;
    kartlariCiz(undefined, idx === undefined ? 'Metin seçilmedi.' : 'Yükleniyor…');
    modal.showModal();
    void yenile(++nesil);
  });

  bul('[data-ml-kapat]').addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => {
    nesil++;
    clearInterval(tik);
    gonderiliyor = false;
  });
  for (const olay of ['paste', 'drop'] as const) giris.addEventListener(olay, e => e.preventDefault());

  basla.addEventListener('click', async () => {
    if (idx === undefined) return;
    const oAn = nesil;
    basla.disabled = true;
    durum.textContent = 'Sıralama denemesi hazırlanıyor…';
    try {
      const yaris = await gonder('basla', { metinIdx: idx });
      if (!modal.open || oAn !== nesil) return;
      bul('[data-ml-hedef]').textContent = yaris.metin;
      alan.hidden = false;
      giris.disabled = false;
      giris.value = '';
      giris.focus();
      durum.textContent = `Takma adınız: ${yaris.ad}`;
      const bitis = performance.now() + yaris.sure * 1000;
      const sayac = bul('[data-ml-sure]');
      sayac.textContent = '3:00';
      tik = window.setInterval(async () => {
        const kalan = Math.max(0, Math.ceil((bitis - performance.now()) / 1000));
        sayac.textContent = `${Math.floor(kalan / 60)}:${String(kalan % 60).padStart(2, '0')}`;
        if (kalan || gonderiliyor) return;
        clearInterval(tik);
        gonderiliyor = true;
        giris.disabled = true;
        try {
          const s = await gonder('bitir', { id: yaris.id, yazilan: giris.value });
          if (!modal.open || oAn !== nesil) return;
          const siralar = (s.ilk10 as { donem: Donem; sira: number }[]).map(x => `${donemAdlari[x.donem]} ${x.sira}. sıra`);
          durum.textContent = `${s.dogru} doğru, ${s.yanlis} yanlış kelime.` +
            (siralar.length ? ` İlk 10’a girdiniz! ${siralar.join(', ')}.` : s.listede ? '' : ' Sonuç sıralamaya alınmadı.');
          if (siralar.length) konfeti();
          void yenile(oAn);
        } catch {
          if (oAn === nesil) durum.textContent = 'Sonuç gönderilemedi.';
        } finally {
          if (oAn === nesil) {
            basla.disabled = false;
            gonderiliyor = false;
          }
        }
      }, 200);
    } catch {
      if (oAn === nesil) {
        durum.textContent = 'Deneme başlatılamadı.';
        basla.disabled = false;
      }
    }
  });
}
