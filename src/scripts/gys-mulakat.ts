import { karistir } from '../lib/gys-motor';
import { mulakatSoruKimligi } from '../lib/gys-calisma';
import { mulakatBolumle, mulakatKonusu } from '../lib/gys-mulakat-konu';
import { kartDestesiKur, type DesteKarti } from './gys-kart-destesi';

export type MulakatKaydi = { id: string; s: string; c: string; m: number; u?: string[]; k?: string[]; y?: string[] };

let mulakatIstegi: Promise<MulakatKaydi[]> | undefined;
export function mulakatKayitlariniAl(): Promise<MulakatKaydi[]> {
  return mulakatIstegi ??= fetch('/veri/gys-mulakat.json', { signal: AbortSignal.timeout(10000) }).then((r) => {
    if (!r.ok) throw Error(`HTTP ${r.status}`);
    return r.json() as Promise<MulakatKaydi[]>;
  }).catch((hata) => {
    mulakatIstegi = undefined;
    throw hata;
  });
}

const STORE_KEY = '657:gys-mulakat-durum:v1';

function durumOku(): { bildim: string[]; tekrar: string[]; sayilan: string[] } {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return {
      bildim: Array.isArray(raw.bildim) ? raw.bildim : [],
      tekrar: Array.isArray(raw.tekrar) ? raw.tekrar : [],
      sayilan: Array.isArray(raw.sayilan) ? raw.sayilan : [],
    };
  } catch {
    return { bildim: [], tekrar: [], sayilan: [] };
  }
}

function durumKaydet(d: { bildim: string[]; tekrar: string[]; sayilan: string[] }) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(d));
  } catch { /* geç */ }
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
}

function dosyaIndir(blob: Blob, ad: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = ad;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function mulakatPaneliniBagla(
  root: HTMLElement,
  secenek: {
    degerlendir?: (soruId: string, bildim: boolean) => void;
    testBaslat?: (secim: { ids: string[]; adet: number; unvanId: string; unvanAd: string }) => void | Promise<void>;
  } = {},
) {
  const panel = root.querySelector<HTMLElement>('[data-gys-panel="mulakat"]');
  if (!panel) return { yukle: () => {} };

  const aktifUnvanId = root.dataset.mulUnvan || '';
  const aktifUnvanAd = root.dataset.mulUnvanAd || '';

  const elAra = panel.querySelector<HTMLInputElement>('[data-mul-ara]');
  const elListe = panel.querySelector<HTMLElement>('[data-mul-liste]');
  const elSayi = panel.querySelector<HTMLElement>('[data-mul-sayi]');
  const elDaha = panel.querySelector<HTMLButtonElement>('[data-mul-daha]');
  const elCekBtn = panel.querySelector<HTMLButtonElement>('[data-mul-cek]');
  const elDesteBtn = panel.querySelector<HTMLButtonElement>('[data-mul-deste]');
  const elTestBtn = panel.querySelector<HTMLButtonElement>('[data-mul-test]');
  const elKitapBtn = panel.querySelector<HTMLButtonElement>('[data-mul-kitap]');
  const elKonu = panel.querySelector<HTMLSelectElement>('[data-mul-konu]');
  const elAdet = panel.querySelector<HTMLSelectElement>('[data-mul-adet]');
  const elUreticiDurum = panel.querySelector<HTMLElement>('[data-mul-uretici-durum]');
  const elKartAlan = panel.querySelector<HTMLElement>('[data-mul-kart-alan]');
  const elBildimSayi = panel.querySelector<HTMLElement>('[data-mul-bildim-sayi]');
  const elTekrarSayi = panel.querySelector<HTMLElement>('[data-mul-tekrar-sayi]');
  const filtreler = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-mul-filtre]'));

  let veriler: MulakatKaydi[] | null = null;
  let yukleme: Promise<void> | null = null;
  let filtre: 'tumu' | 'mulakat' | 'tekrar' | 'bildim' = 'tumu';
  let limit = 25;
  let aktifDeste: { yokEt: () => void } | null = null;
  const durum = durumOku();
  const bildimSet = new Set(durum.bildim);
  const tekrarSet = new Set(durum.tekrar);
  // Çözülen soru olarak sayılmış kartlar: geri alıp yeniden değerlendirmek aynı kartı ikinci kez saymaz.
  const sayilanSet = new Set(durum.sayilan.length ? durum.sayilan : [...durum.bildim, ...durum.tekrar]);

  function unvanHavuzu(): MulakatKaydi[] {
    if (!veriler) return [];
    if (!aktifUnvanId) return veriler;
    return veriler.filter((x) => !Array.isArray(x.u) || x.u.includes(aktifUnvanId));
  }

  function eslesenKayitlar(): MulakatKaydi[] {
    const temel = unvanHavuzu();
    const q = (elAra?.value || '').trim().toLocaleLowerCase('tr-TR');
    return temel.filter((x) => {
      if (elKonu?.value && mulakatKonusu(x.s).id !== elKonu.value) return false;
      if (filtre === 'mulakat' && x.m !== 1) return false;
      if (filtre === 'tekrar' && !tekrarSet.has(x.id)) return false;
      if (filtre === 'bildim' && !bildimSet.has(x.id)) return false;
      if (q && !(x.s + ' ' + x.c).toLocaleLowerCase('tr-TR').includes(q)) return false;
      return true;
    });
  }

  /** Kartın ilk değerlendirmesi çözülen soru sayılır; sonradan fikir değiştirmek sayıyı artırmaz. */
  function degerlendir(id: string, bildim: boolean) {
    const ilk = !sayilanSet.has(id);
    sayilanSet.add(id);
    if (bildim) {
      bildimSet.add(id);
      tekrarSet.delete(id);
    } else {
      tekrarSet.add(id);
      bildimSet.delete(id);
    }
    if (ilk) secenek.degerlendir?.(mulakatSoruKimligi(id), bildim);
  }

  function kaydet() {
    durumKaydet({ bildim: [...bildimSet], tekrar: [...tekrarSet], sayilan: [...sayilanSet] });
    if (elBildimSayi) elBildimSayi.textContent = String(bildimSet.size);
    if (elTekrarSayi) elTekrarSayi.textContent = String(tekrarSet.size);
  }

  function bosDurumGuncelle() {
    const bos = unvanHavuzu().length === 0;
    for (const btn of [elTestBtn, elKitapBtn, elCekBtn, elDesteBtn]) {
      if (btn) btn.disabled = bos;
    }
    if (bos && elUreticiDurum) {
      elUreticiDurum.textContent = 'Bu unvan için mülakat sorusu bulunamadı.';
    }
  }

  // Yükleme sürerken düğmeye basan da aynı isteğin bitmesini bekler.
  const yukle = (): Promise<void> => (veriler ? Promise.resolve() : (yukleme ??= veriyiAl()));
  async function veriyiAl() {
    if (elListe) elListe.innerHTML = '<p class="gys-ipucu">Mülakat soruları yükleniyor…</p>';
    try {
      veriler = await mulakatKayitlariniAl();
      kaydet();
      bosDurumGuncelle();
      ciz();
    } catch {
      if (elListe) elListe.innerHTML = '<p class="gys-ipucu">Mülakat soruları yüklenemedi. Sayfayı yenileyip tekrar deneyin.</p>';
      if (elUreticiDurum) elUreticiDurum.textContent = 'Mülakat veri kaynağı yüklenemedi.';
    } finally {
      yukleme = null;
    }
  }

  function desteBaslat() {
    if (!veriler || !elKartAlan) return;
    aktifDeste?.yokEt();
    aktifDeste = null;

    const eslesen = eslesenKayitlar();
    if (!eslesen.length) {
      if (elUreticiDurum) elUreticiDurum.textContent = 'Bu seçimde soru yok. Konuyu ya da listedeki süzgeci değiştirin.';
      return;
    }

    const kartlar: DesteKarti[] = karistir(eslesen).slice(0, 40).map((x) => ({
      id: `mul:${x.id}`,
      etiket: mulakatKonusu(x.s).ad,
      on: x.s,
      arka: x.c,
    }));

    elKartAlan.hidden = false;
    aktifDeste = kartDestesiKur({
      kapsayici: elKartAlan,
      kartlar,
      baslik: `${aktifUnvanAd ? `${aktifUnvanAd}, ` : ''}mülakat kartları. Bildiğinizi sağa, tekrar edeceğinizi sola kaydırın.`,
      onKarar: (kart, bildim) => {
        const hamId = kart.id.replace(/^mul:/, '');
        degerlendir(hamId, bildim);
        kaydet();
        ciz();
      },
      onGeriAl: (kart, oncekiBildim) => {
        const hamId = kart.id.replace(/^mul:/, '');
        if (oncekiBildim) bildimSet.delete(hamId);
        else tekrarSet.delete(hamId);
        kaydet();
        ciz();
      },
      onKapat: () => {
        aktifDeste?.yokEt();
        aktifDeste = null;
        elKartAlan.hidden = true;
      },
    });
  }

  function komisyonCek() {
    if (!veriler || !elKartAlan) return;
    aktifDeste?.yokEt();
    aktifDeste = null;
    const temel = unvanHavuzu();
    if (!temel.length) return;
    const havuz = temel.filter((x) => x.m === 1);
    const secim = karistir(havuz.length >= 3 ? havuz : temel).slice(0, 3);

    elKartAlan.hidden = false;
    elKartAlan.innerHTML = `<div class="mul-komisyon">
      <div class="mul-komisyon__ust">
        <h2>Komisyon soruyor</h2>
        <button type="button" class="btn btn--quiet btn--kucuk" data-mul-kapat>Kapat</button>
      </div>
      ${secim
        .map(
          (q, i) => `<article class="mul-kart" data-mul-id="${esc(q.id)}">
            <div class="mul-kart__no">Soru ${i + 1} / ${secim.length}</div>
            <h3>${esc(q.s)}</h3>
            <details class="mul-kart__cevap">
              <summary class="btn btn--quiet btn--kucuk">Cevabı göster</summary>
              <p>${esc(q.c)}</p>
              <div class="mul-kart__eylem">
                <button type="button" class="btn btn--kucuk" data-mul-isaret="bildim" data-id="${esc(q.id)}">Bildim</button>
                <button type="button" class="btn btn--quiet btn--kucuk" data-mul-isaret="tekrar" data-id="${esc(q.id)}">Tekrar et</button>
              </div>
            </details>
          </article>`,
        )
        .join('')}
    </div>`;

    elKartAlan.querySelector('[data-mul-kapat]')?.addEventListener('click', () => {
      elKartAlan.hidden = true;
    });
    elKartAlan.querySelectorAll<HTMLButtonElement>('[data-mul-isaret]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id || '';
        const bildim = btn.dataset.mulIsaret === 'bildim';
        degerlendir(id, bildim);
        btn.textContent = bildim ? 'Bildiklerinize eklendi' : 'Tekrar listenize eklendi';
        kaydet();
      });
    });
  }

  /** Kitap aynı sayfada açılır: A4 sayfaları, yazdırma ve PDF kitapçık ekranıyla ortaktır. */
  async function kitapOlustur() {
    if (!veriler || !elKartAlan) return;
    aktifDeste?.yokEt();
    aktifDeste = null;
    const eslesen = eslesenKayitlar();
    if (!eslesen.length) {
      if (elUreticiDurum) elUreticiDurum.textContent = 'Bu seçimde soru yok. Konuyu ya da listedeki süzgeci değiştirin.';
      return;
    }
    if (elUreticiDurum) elUreticiDurum.textContent = 'Kitap hazırlanıyor…';
    const secilenAdet = Number(elAdet?.value ?? '20');
    const secim = secilenAdet > 0 ? karistir(eslesen).slice(0, secilenAdet) : eslesen;
    const [{ soruCevapKitapcigiHtml }, { bugunTarih, htmlYazdir, qrSvgUret }, { kitapHtml, kitapOnizle }] = await Promise.all([
      import('../lib/gys-belge-uretici'), import('./gys-belge-ortak'), import('./gys-kitap-sayfa'),
    ]);
    const testUrl = `https://gys.657.com.tr/mulakat/${aktifUnvanId ? `${aktifUnvanId}/` : ''}`;
    const tarih = bugunTarih();
    const html = soruCevapKitapcigiHtml(
      mulakatBolumle(secim, (x) => x.s).map(({ kayit, grup }) => ({ grup: elKonu?.value ? mulakatKonusu(kayit.s).ad : grup, soru: kayit.s, cevap: kayit.c })),
      { baslik: aktifUnvanAd || 'Adalet Bakanlığı', tur: 'Sözlü Mülakat Kitabı', tarih, qrSvg: await qrSvgUret(testUrl), testUrl },
    );

    elKartAlan.hidden = false;
    elKartAlan.innerHTML = `<section class="gys-kagit mul-kitap" data-mul-kitap-gorunum aria-labelledby="mul-kitap-baslik">
      <div class="gys-kitapcik__bas">
        <div><h2 id="mul-kitap-baslik" tabindex="-1">Mülakat kitabınız hazır</h2><p data-mul-kitap-bilgi></p></div>
        <div class="gys-kitapcik__eylem">
          <button type="button" class="btn" data-mul-kitap-yazdir>Yazdır</button>
          <button type="button" class="btn btn--quiet" data-mul-pdf-indir>PDF indir</button>
          <button type="button" class="btn btn--quiet" data-mul-kapat>Kapat</button>
        </div>
      </div>
      <iframe title="Mülakat kitabı önizlemesi"></iframe>
    </section>`;
    const cerceve = elKartAlan.querySelector('iframe')!;
    const ozet = await kitapOnizle(cerceve, html);
    // Bu sırada yeni bir önizleme istendiyse eski sonuç yazılmaz.
    if (!ozet) return;
    elKartAlan.querySelector('[data-mul-kitap-bilgi]')!.textContent = `${aktifUnvanAd || 'Bütün unvanlar'}, ${secim.length.toLocaleString('tr-TR')} soru ve cevabı, ${ozet.sayfa.toLocaleString('tr-TR')} sayfa.`;
    if (elUreticiDurum) elUreticiDurum.textContent = '';
    const baslik = elKartAlan.querySelector<HTMLElement>('#mul-kitap-baslik')!;
    baslik.focus({ preventScroll: true });
    baslik.scrollIntoView({ block: 'start' });

    elKartAlan.querySelector('[data-mul-kapat]')!.addEventListener('click', () => {
      elKartAlan.hidden = true;
      elKartAlan.innerHTML = '';
    });
    elKartAlan.querySelector('[data-mul-kitap-yazdir]')!.addEventListener('click', () => {
      if (!htmlYazdir(kitapHtml(cerceve)) && elUreticiDurum) elUreticiDurum.textContent = 'Yazdırma penceresi açılamadı. PDF indirmeyi deneyin.';
    });
    const pdfBtn = elKartAlan.querySelector<HTMLButtonElement>('[data-mul-pdf-indir]')!;
    pdfBtn.addEventListener('click', async () => {
      pdfBtn.disabled = true;
      pdfBtn.textContent = 'PDF hazırlanıyor…';
      try {
        const { kitapPdfOlustur } = await import('./gys-kitap-pdf');
        dosyaIndir(await kitapPdfOlustur(cerceve.contentDocument!), `657-gys-mulakat-${aktifUnvanId || 'tumu'}-${tarih}.pdf`);
      } catch {
        if (elUreticiDurum) elUreticiDurum.textContent = 'PDF hazırlanamadı. Yeniden deneyin ya da Yazdır düğmesini kullanın.';
      } finally {
        pdfBtn.disabled = false;
        pdfBtn.textContent = 'PDF indir';
      }
    });
  }

  function ciz() {
    if (!veriler || !elListe) return;
    const eslesen = eslesenKayitlar();
    if (elSayi) elSayi.textContent = `${eslesen.length.toLocaleString('tr-TR')} soru`;
    if (!eslesen.length) {
      elListe.innerHTML = '<p class="gys-ipucu">Bu seçime uyan soru yok. Aramayı temizleyin ya da başka bir süzgeç seçin.</p>';
      if (elDaha) elDaha.hidden = true;
      return;
    }
    const parca = eslesen.slice(0, limit);
    elListe.innerHTML = parca
      .map((x) => {
        const b = bildimSet.has(x.id);
        const t = tekrarSet.has(x.id);
        return `<details class="mul-satir${b ? ' is-bildim' : t ? ' is-tekrar' : ''}">
          <summary>
            <span>${esc(x.s)}</span>
          </summary>
          <div class="mul-satir__ic">
            <p>${esc(x.c)}</p>
            <div class="mul-kart__eylem">
              <button type="button" class="btn btn--kucuk" data-mul-l-isaret="bildim" data-id="${esc(x.id)}">${b ? 'Bildiklerinizde' : 'Bildim'}</button>
              <button type="button" class="btn btn--quiet btn--kucuk" data-mul-l-isaret="tekrar" data-id="${esc(x.id)}">${t ? 'Tekrar listenizde' : 'Tekrar et'}</button>
            </div>
          </div>
        </details>`;
      })
      .join('');

    elListe.querySelectorAll<HTMLButtonElement>('[data-mul-l-isaret]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id || '';
        degerlendir(id, btn.dataset.mulLIsaret === 'bildim');
        kaydet();
        ciz();
      });
    });

    if (elDaha) {
      elDaha.hidden = eslesen.length <= limit;
      elDaha.textContent = `Sonraki sorular (${Math.min(limit, eslesen.length)} / ${eslesen.length})`;
    }
  }

  elAra?.addEventListener('input', () => {
    limit = 25;
    ciz();
  });
  elKonu?.addEventListener('change', () => {
    limit = 25;
    ciz();
  });
  const elUnvanSec = panel.querySelector<HTMLSelectElement>('[data-mul-unvan-sec]');
  elUnvanSec?.addEventListener('change', () => location.assign(elUnvanSec.value));
  panel.querySelector('[data-mul-uretici]')?.addEventListener('submit', (e) => e.preventDefault());
  elDaha?.addEventListener('click', () => {
    limit += 30;
    ciz();
  });
  elCekBtn?.addEventListener('click', async () => {
    await yukle();
    komisyonCek();
  });
  elDesteBtn?.addEventListener('click', async () => {
    await yukle();
    desteBaslat();
  });
  elTestBtn?.addEventListener('click', async () => {
    await yukle();
    const eslesen = eslesenKayitlar();
    if (!eslesen.length) {
      if (elUreticiDurum) elUreticiDurum.textContent = 'Bu seçimde soru yok. Konuyu ya da listedeki süzgeci değiştirin.';
      return;
    }
    const adet = Number(elAdet?.value ?? '20');
    if (elUreticiDurum) {
      const hedef = adet > 0 ? Math.min(adet, eslesen.length) : eslesen.length;
      elUreticiDurum.textContent = `${hedef.toLocaleString('tr-TR')} soruluk test hazırlanıyor…`;
    }
    await secenek.testBaslat?.({
      ids: eslesen.map((x) => x.id),
      adet: adet > 0 ? adet : eslesen.length,
      unvanId: aktifUnvanId,
      unvanAd: aktifUnvanAd,
    });
  });
  elKitapBtn?.addEventListener('click', async () => {
    await yukle();
    elKitapBtn.disabled = true;
    try {
      await kitapOlustur();
    } catch {
      if (elUreticiDurum) elUreticiDurum.textContent = 'Kitap hazırlanamadı. Bağlantınızı kontrol edip yeniden deneyin.';
    } finally {
      elKitapBtn.disabled = false;
    }
  });
  filtreler.forEach((b) => {
    b.addEventListener('click', () => {
      filtre = (b.dataset.mulFiltre as typeof filtre) || 'tumu';
      limit = 25;
      filtreler.forEach((x) => {
        const a = x === b;
        x.classList.toggle('btn--quiet', !a);
        x.setAttribute('aria-pressed', String(a));
      });
      ciz();
    });
  });

  kaydet();
  return { yukle };
}
