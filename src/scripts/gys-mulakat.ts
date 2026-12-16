import { karistir } from '../lib/gys-motor';
import { mulakatSoruKimligi } from '../lib/gys-calisma';
import { gysPdfOlustur } from '../lib/gys-belge-pdf';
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

function bugunGgAaYyyy(): string {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(new Date());
    const d = parts.find((p) => p.type === 'day')?.value ?? '01';
    const m = parts.find((p) => p.type === 'month')?.value ?? '01';
    const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
    return `${d}/${m}/${y}`;
  } catch {
    const now = new Date();
    return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
  }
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
  const elAdet = panel.querySelector<HTMLSelectElement>('[data-mul-adet]');
  const elUreticiDurum = panel.querySelector<HTMLElement>('[data-mul-uretici-durum]');
  const elKartAlan = panel.querySelector<HTMLElement>('[data-mul-kart-alan]');
  const elBildimSayi = panel.querySelector<HTMLElement>('[data-mul-bildim-sayi]');
  const elTekrarSayi = panel.querySelector<HTMLElement>('[data-mul-tekrar-sayi]');
  const filtreler = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-mul-filtre]'));

  let veriler: MulakatKaydi[] | null = null;
  let yukleniyor = false;
  let filtre: 'tumu' | 'mevzuat' | 'mulakat' | 'tekrar' | 'bildim' = 'tumu';
  let limit = 25;
  let aktifDeste: { yokEt: () => void } | null = null;
  const MEVZUAT_RE = /kanun|madde|anayasa|hsk|cmk|hmk|tck|tebligat|icra|iflas|657|mahkeme|savcı|hâkim|hakim|adalet|bakanlı|yönetmelik|disiplin|memur|uyap|kalem|infaz|ceza|dava|itiraz|temyiz|istinaf|harç|vesayet|miras|velayet|kamu|idare|danıştay|yargıtay|sayıştay|türkiye büyük millet/i;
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
      if (filtre === 'mevzuat' && !MEVZUAT_RE.test(x.s + ' ' + x.c)) return false;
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
      elUreticiDurum.textContent = 'Bu ünvana tanımlı doğrulanmış mülakat sorusu bulunamadı.';
    }
  }

  async function yukle() {
    if (veriler || yukleniyor) return;
    yukleniyor = true;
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
      yukleniyor = false;
    }
  }

  function desteBaslat() {
    if (!veriler || !elKartAlan) return;
    aktifDeste?.yokEt();
    aktifDeste = null;

    const eslesen = eslesenKayitlar();
    if (!eslesen.length) {
      if (elUreticiDurum) elUreticiDurum.textContent = 'Kart destesi oluşturmak için seçili filtrede soru bulunamadı.';
      return;
    }

    const kartlar: DesteKarti[] = karistir(eslesen).slice(0, 40).map((x) => ({
      id: `mul:${x.id}`,
      etiket: aktifUnvanAd ? `${aktifUnvanAd} · ${x.m === 1 ? 'Mülakatta Çıkan' : 'Sözlü'}` : x.m === 1 ? 'Mülakatta Çıkan Soru' : 'Sözlü Mülakat',
      on: x.s,
      arka: x.c,
    }));

    elKartAlan.hidden = false;
    aktifDeste = kartDestesiKur({
      kapsayici: elKartAlan,
      kartlar,
      baslik: `${aktifUnvanAd ? `${aktifUnvanAd} · ` : ''}Mülakat Kart Destesi (Sağa: Bildim · Sola: Tekrar)`,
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
        <strong>3 Soruluk Sözlü Mülakat Komisyonu Simülasyonu${aktifUnvanAd ? ` · ${esc(aktifUnvanAd)}` : ''}</strong>
        <button type="button" class="btn btn--quiet btn--kucuk" data-mul-kapat>Kapat</button>
      </div>
      ${secim
        .map(
          (q, i) => `<article class="mul-kart" data-mul-id="${esc(q.id)}">
            <div class="mul-kart__no">Soru ${i + 1} / ${secim.length}</div>
            <h3>${esc(q.s)}</h3>
            <details class="mul-kart__cevap">
              <summary class="btn btn--quiet btn--kucuk">Cevabı Göster</summary>
              <p>${esc(q.c)}</p>
              <div class="mul-kart__eylem">
                <button type="button" class="btn btn--kucuk" data-mul-isaret="bildim" data-id="${esc(q.id)}">✓ Bildim</button>
                <button type="button" class="btn btn--quiet btn--kucuk" data-mul-isaret="tekrar" data-id="${esc(q.id)}">↻ Tekrar Et</button>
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
        btn.textContent = bildim ? '✓ Kaydedildi' : '↻ Tekrar Listesinde';
        kaydet();
      });
    });
  }

  function kitapBelgesiHtml(secim: MulakatKaydi[], tarih: string): string {
    const baslik = aktifUnvanAd ? `${aktifUnvanAd} Sözlü Mülakat Kitabı` : 'Sözlü Mülakat Soru-Cevap Kitabı';
    return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${esc(baslik)}</title></head><body>
      <h1>${esc(baslik)}</h1>
      <p>${secim.length.toLocaleString('tr-TR')} soru · Hazırlanma tarihi: ${esc(tarih)} · Kaynak: gys.657.com.tr</p>
      ${secim
        .map(
          (q, i) => `<article class="kart">
            <h3>${i + 1}. ${esc(q.s)}</h3>
            <p><strong>Cevap:</strong> ${esc(q.c)}</p>
          </article>`,
        )
        .join('')}
    </body></html>`;
  }

  function kitapOlustur() {
    if (!veriler || !elKartAlan) return;
    aktifDeste?.yokEt();
    aktifDeste = null;
    const eslesen = eslesenKayitlar();
    if (!eslesen.length) {
      if (elUreticiDurum) elUreticiDurum.textContent = 'Kitap oluşturmak için seçili filtrede soru bulunamadı.';
      return;
    }
    const secilenAdet = Number(elAdet?.value ?? '20');
    const secim = secilenAdet > 0 ? eslesen.slice(0, secilenAdet) : eslesen;
    const tarih = bugunGgAaYyyy();
    const baslik = aktifUnvanAd ? `${aktifUnvanAd} Yazdırılabilir Mülakat Kitabı` : 'Yazdırılabilir Mülakat Kitabı';
    const html = kitapBelgesiHtml(secim, tarih);

    elKartAlan.hidden = false;
    elKartAlan.innerHTML = `<div class="mul-komisyon mul-kitap" data-mul-kitap-gorunum>
      <div class="mul-komisyon__ust">
        <strong>${esc(baslik)} (${secim.length.toLocaleString('tr-TR')} soru · ${esc(tarih)})</strong>
        <div class="gys-satir">
          <button type="button" class="btn btn--kucuk" data-mul-pdf-indir>PDF indir</button>
          <button type="button" class="btn btn--quiet btn--kucuk" data-mul-kapat>Kapat</button>
        </div>
      </div>
      <ol class="mul-kitap__liste">
        ${secim
          .slice(0, 50)
          .map(
            (q, i) => `<li class="mul-kart">
              <div class="mul-kart__no">Soru ${i + 1} / ${secim.length}</div>
              <h3>${esc(q.s)}</h3>
              <p>${esc(q.c)}</p>
            </li>`,
          )
          .join('')}
      </ol>
      ${secim.length > 50 ? `<p class="gys-ipucu">Önizlemede ilk 50 soru gösteriliyor; PDF dosyasında ${secim.length.toLocaleString('tr-TR')} sorunun tamamı yer alır.</p>` : ''}
    </div>`;

    if (elUreticiDurum) {
      elUreticiDurum.textContent = `${secim.length.toLocaleString('tr-TR')} soruluk kitap görünümü hazır (${tarih}).`;
    }

    elKartAlan.querySelector('[data-mul-kapat]')?.addEventListener('click', () => {
      elKartAlan.hidden = true;
    });
    const pdfBtn = elKartAlan.querySelector<HTMLButtonElement>('[data-mul-pdf-indir]');
    pdfBtn?.addEventListener('click', async () => {
      pdfBtn.disabled = true;
      pdfBtn.textContent = 'PDF hazırlanıyor…';
      try {
        const blob = await gysPdfOlustur(html, tarih, 9.5);
        const slugTarih = tarih.split('/').reverse().join('-');
        dosyaIndir(blob, `657-gys-mulakat-${aktifUnvanId || 'tumu'}-${slugTarih}.pdf`);
        if (elUreticiDurum) elUreticiDurum.textContent = `A4 PDF indirildi (${secim.length.toLocaleString('tr-TR')} soru).`;
      } catch {
        if (elUreticiDurum) elUreticiDurum.textContent = 'PDF oluşturulamadı; tekrar deneyin.';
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
      elListe.innerHTML = '<p class="gys-ipucu">Seçili filtre veya aramaya uyan mülakat sorusu bulunamadı.</p>';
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
            ${x.m ? '<em class="mul-rozet">Mülakat</em>' : ''}
          </summary>
          <div class="mul-satir__ic">
            <p>${esc(x.c)}</p>
            <div class="mul-kart__eylem">
              <button type="button" class="btn btn--kucuk" data-mul-l-isaret="bildim" data-id="${esc(x.id)}">${b ? '✓ Bildim' : 'Bildim'}</button>
              <button type="button" class="btn btn--quiet btn--kucuk" data-mul-l-isaret="tekrar" data-id="${esc(x.id)}">${t ? '↻ Tekrar Listesinde' : 'Tekrar Et'}</button>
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
      elDaha.textContent = `Daha fazla göster (${Math.min(limit, eslesen.length)} / ${eslesen.length})`;
    }
  }

  elAra?.addEventListener('input', () => {
    limit = 25;
    ciz();
  });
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
      if (elUreticiDurum) elUreticiDurum.textContent = '5 şıklı test oluşturmak için seçili filtrede soru bulunamadı.';
      return;
    }
    const adet = Number(elAdet?.value ?? '20');
    if (elUreticiDurum) {
      const hedef = adet > 0 ? Math.min(adet, eslesen.length) : eslesen.length;
      elUreticiDurum.textContent = `${hedef.toLocaleString('tr-TR')} soruluk 5 şıklı test başlatılıyor…`;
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
    kitapOlustur();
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
