// Kitapçık belgesini (lib/gys-belge-uretici.ts, body[data-kitap]) gerçek A4 sayfalara böler. Önizleme, yazdırma ve
// PDF aynı sayfaları kullanır; cevap anahtarının hangi sayfaya düştüğü ekranda da görülür.

export interface KitapOzeti {
  sayfa: number;
  /** Soruların son sayfası ve cevap anahtarının sayfası; denemede dolar. */
  anahtar?: number;
  aciklama?: number;
}

const bosluklar = (el: HTMLElement) => el.scrollHeight > el.clientHeight + 1;

/** Sütuna sığmayan tek bloğun son paragrafını sözcük sınırından böler; kalan kısım yeni blok olarak döner. */
function blokBol(blok: HTMLElement, sutun: HTMLElement): HTMLElement | undefined {
  const sinir = sutun.getBoundingClientRect().bottom;
  const paragraflar = [...blok.querySelectorAll<HTMLElement>('p')];
  const p = paragraflar.find((x) => x.getBoundingClientRect().bottom > sinir) ?? (blok.matches('p') ? blok : undefined);
  const metin = p?.textContent ?? '';
  const sozcukler = metin.split(' ');
  if (!p || sozcukler.length < 12) return undefined;
  let az = 0;
  let cok = sozcukler.length;
  while (az < cok) {
    const orta = (az + cok + 1) >> 1;
    p.textContent = sozcukler.slice(0, orta).join(' ');
    if (blok.getBoundingClientRect().bottom <= sinir) az = orta;
    else cok = orta - 1;
  }
  if (az < 6) {
    p.textContent = metin;
    return undefined;
  }
  p.textContent = sozcukler.slice(0, az).join(' ');
  const devam = blok.cloneNode(true) as HTMLElement;
  if (devam === blok || blok.matches('p')) {
    devam.textContent = sozcukler.slice(az).join(' ');
    return devam;
  }
  const kopya = [...devam.querySelectorAll<HTMLElement>('p')];
  kopya.forEach((x, i) => {
    if (i < paragraflar.indexOf(p)) x.remove();
  });
  kopya[paragraflar.indexOf(p)].textContent = sozcukler.slice(az).join(' ');
  devam.querySelectorAll('h3, .kart__no > *').forEach((x) => x.remove());
  paragraflar.slice(paragraflar.indexOf(p) + 1).forEach((x) => x.remove());
  return devam;
}

/**
 * [data-bolunur] paragrafı sütun sınırındaki satırdan böler; içindeki kalın yazı ve işaretler korunur.
 * Her iki parçada en az iki satır kalmıyorsa bölmez.
 */
function satirdanBol(p: HTMLElement, sinir: number): HTMLElement | undefined {
  const belge = p.ownerDocument;
  const dugumler: Text[] = [];
  const gezgin = belge.createTreeWalker(p, 4);
  while (gezgin.nextNode()) dugumler.push(gezgin.currentNode as Text);
  const baslar: number[] = [];
  let toplam = 0;
  for (const d of dugumler) {
    baslar.push(toplam);
    toplam += d.length;
  }
  const yer = (k: number) => {
    let i = baslar.length - 1;
    while (baslar[i] > k) i--;
    return { dugum: dugumler[i], sira: k - baslar[i] };
  };
  const aralik = belge.createRange();
  const bosluk = (k: number) => /\s/.test(yer(k).dugum.data[yer(k).sira]);
  const kutu = (k: number) => {
    while (k < toplam - 1 && bosluk(k)) k++;
    const { dugum, sira } = yer(k);
    aralik.setStart(dugum, sira);
    aralik.setEnd(dugum, sira + 1);
    return aralik.getBoundingClientRect();
  };
  const satir = parseFloat(belge.defaultView!.getComputedStyle(p).lineHeight) || 16;
  const r = p.getBoundingClientRect();
  const kesim = (alt: number) => {
    let az = 0;
    let cok = toplam;
    while (az < cok) {
      const orta = (az + cok) >> 1;
      if (kutu(orta).bottom > alt) cok = orta;
      else az = orta + 1;
    }
    // Satır sonunda tireyle bölünen sözcük bütün olarak sonraki sütuna geçer.
    while (az > 0 && az < toplam && !bosluk(az - 1)) az--;
    return az;
  };
  const metinAlti = kutu(toplam - 1).bottom;
  let k = kesim(sinir);
  if (k < toplam && metinAlti - kutu(k).top < satir * 1.6) k = kesim(sinir - satir);
  if (!toplam || k <= 0 || k >= toplam || kutu(k).top - r.top < satir * 1.6) return undefined;
  const { dugum, sira } = yer(k);
  aralik.setStart(dugum, sira);
  aralik.setEndAfter(p.lastChild!);
  const devam = p.cloneNode(false) as HTMLElement;
  devam.removeAttribute('id');
  devam.append(aralik.extractContents());
  p.style.paddingBottom = '0';
  if (belge.defaultView!.getComputedStyle(p).textAlign === 'justify') p.style.textAlignLast = 'justify';
  return devam;
}

export function kitapSayfala(belge: Document): KitapOzeti {
  const govde = belge.body;
  const bolumler = [...govde.querySelectorAll<HTMLElement>(':scope > [data-sayfa]')];
  const kutu = belge.createElement('div');
  kutu.className = 'sayfalar';
  govde.replaceChildren(kutu);
  const ozet: KitapOzeti = { sayfa: 0 };
  const bolumSayfasi = new Map<string, number>();
  const d = govde.dataset;
  const oge = (ad: string, sinif: string, html = '') => {
    const x = belge.createElement(ad);
    x.className = sinif;
    x.innerHTML = html;
    return x;
  };

  let sonBolum = '';
  function yeniSayfa(kapak = false) {
    ozet.sayfa++;
    const s = oge('div', `sayfa${kapak ? ' sayfa--kapak' : ''}${ozet.sayfa % 2 ? '' : ' is-cift'}`);
    s.dataset.no = String(ozet.sayfa);
    if (kapak) {
      kutu.append(s);
      return { s, ic: s };
    }
    const ust = oge('div', 'sayfa__ust', '<span></span><span></span><span></span>');
    ust.children[0].textContent = d.ustSol ?? '';
    ust.children[1].textContent = d.ustOrta ?? '';
    ust.children[2].textContent = d.ustSag ?? '';
    const ic = oge('div', 'sayfa__govde');
    const alt = oge('div', 'sayfa__alt', `<span><a href="https://gys.657.com.tr/">gys.657.com.tr</a></span><b>${ozet.sayfa}</b><span>657.com.tr | GYS</span>`);
    s.append(ust, ic, alt);
    kutu.append(s);
    return { s, ic };
  }

  for (const bolum of bolumler) {
    if (bolum.dataset.sayfa === 'tek') {
      const { ic } = yeniSayfa(bolum.hasAttribute('data-kapak'));
      ic.append(bolum);
      for (let sik = 1; sik <= 3 && bosluklar(ic); sik++) bolum.dataset.sik = String(sik);
      if (bolum.dataset.parca === 'anahtar') ozet.anahtar = ozet.sayfa;
      continue;
    }
    const sutunSayisi = Number(bolum.dataset.sutun) || 1;
    const bloklar = [...bolum.children] as HTMLElement[];
    bolum.replaceChildren();
    let sutunlar: HTMLElement[] = [];
    let sira = 0;
    let bolumAdiYazildi = false;
    const sayfaAc = () => {
      const { s, ic } = yeniSayfa();
      const sarma = bolum.cloneNode(false) as HTMLElement;
      sarma.removeAttribute('id');
      sarma.classList.add('sayfa__sutunlar');
      sarma.style.gridTemplateColumns = `repeat(${sutunSayisi}, minmax(0, 1fr))`;
      sutunlar = Array.from({ length: sutunSayisi }, () => oge('div', 'sayfa__sutun'));
      sarma.append(...sutunlar);
      if (sutunSayisi > 1) {
        const c = oge('i', 'sayfa__cizgi');
        sarma.style.position = 'relative';
        sarma.append(c);
      }
      ic.append(sarma);
      sira = 0;
      bolumAdiYazildi = false;
      if (bolum.dataset.parca === 'aciklama') ozet.aciklama ??= ozet.sayfa;
      return { s, ic, sarma };
    };
    let acik = sayfaAc();
    while (bloklar[0]?.hasAttribute('data-genis')) {
      const b = bloklar.shift()!;
      if (b.id) bolumSayfasi.set(b.id, ozet.sayfa);
      if (b.dataset.bolumAdi) sonBolum = b.dataset.bolumAdi;
      acik.ic.insertBefore(b, acik.sarma);
    }

    // Bütün bloklar önce sütun genişliğinde tek akışta ölçülür; sayfalar bu ölçüyle bölünür (yüzlerce soruda hızlı kalır).
    const olcu = oge('div', 'sayfa__sutun');
    olcu.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;width:${sutunlar[0].getBoundingClientRect().width}px;display:flow-root`;
    const olcuSarma = bolum.cloneNode(false) as HTMLElement;
    olcuSarma.append(olcu);
    acik.ic.append(olcuSarma);
    olcu.append(...bloklar);
    const boylar = bloklar.map((b) => b.getBoundingClientRect().height);
    olcuSarma.remove();

    const yukseklik = () => sutunlar[0].getBoundingClientRect().height;
    let kalan = yukseklik();
    let sinir = sutunlar[0].getBoundingClientRect().bottom;
    const ilerle = (sayfa = false) => {
      if (sayfa || ++sira >= sutunSayisi) acik = sayfaAc();
      kalan = yukseklik();
      sinir = sutunlar[0].getBoundingClientRect().bottom;
    };
    const olc = (b: HTMLElement) => {
      acik.ic.append(olcuSarma);
      olcu.replaceChildren(b);
      const boy = b.getBoundingClientRect().height;
      olcuSarma.remove();
      return boy;
    };
    const bosMu = () => !sutunlar[sira].childElementCount;
    for (let i = 0; i < bloklar.length; i++) {
      const b = bloklar[i];
      if (b.hasAttribute('data-yeni-sayfa') && !(sira === 0 && bosMu())) ilerle(true);
      // Başlıklar kendilerinden sonraki içerikle kalır; bölünebilen paragrafın ilk satırları yeter.
      let gerek = boylar[i];
      for (let j = i; bloklar[j]?.hasAttribute('data-birlikte') && bloklar[j + 1]; j++) gerek += bloklar[j + 1].hasAttribute('data-bolunur') ? Math.min(boylar[j + 1], 48) : boylar[j + 1];
      if (b.hasAttribute('data-bolunur') && gerek > kalan + 0.5) {
        do {
          const bos = bosMu();
          sutunlar[sira].append(b);
          const devam = satirdanBol(b, sinir);
          if (devam) {
            bloklar.splice(i + 1, 0, devam);
            boylar.splice(i + 1, 0, olc(devam));
            boylar[i] = kalan;
          } else if (!bos) {
            b.remove();
            ilerle();
            continue;
          }
          break;
        } while (gerek > kalan + 0.5);
      } else if (gerek > kalan + 0.5 && !bosMu()) ilerle();
      if (b.dataset.bolumAdi) sonBolum = b.dataset.bolumAdi;
      if (b.id) bolumSayfasi.set(b.id, ozet.sayfa);
      if (!bolumAdiYazildi && sonBolum) {
        acik.s.querySelector('.sayfa__ust')!.children[2].textContent = sonBolum;
        bolumAdiYazildi = true;
      }
      sutunlar[sira].append(b);
      kalan -= boylar[i];
      // Sütundan uzun tek blok: paragrafı bölünür, bölünemiyorsa yazısı küçülür.
      if (boylar[i] > yukseklik() + 0.5) {
        const devam = blokBol(b, sutunlar[sira]);
        if (devam) {
          bloklar.splice(i + 1, 0, devam);
          boylar.splice(i + 1, 0, olc(devam));
          kalan = 0;
        } else {
          for (let p = 92; p >= 60 && b.getBoundingClientRect().height > yukseklik(); p -= 8) b.style.fontSize = `${p}%`;
        }
      }
    }
  }

  kutu.querySelectorAll<HTMLElement>('[data-hedef]').forEach((satir) => {
    satir.querySelector('[data-no]')!.textContent = String(bolumSayfasi.get(satir.dataset.hedef!) ?? '');
  });
  return ozet;
}

/** Sayfaları çerçevenin genişliğine sığdırır; geniş ekranda kitap gibi iki sayfa yan yana durur. */
function olcekle(belge: Document) {
  const kutu = belge.querySelector<HTMLElement>('.sayfalar');
  const w = belge.defaultView?.innerWidth ?? 0;
  if (!kutu || !w) return;
  const iki = w >= 960;
  kutu.classList.toggle('is-iki', iki);
  const pay = w < 560 ? 8 : 20;
  const genislik = kutu.querySelector<HTMLElement>('.sayfa')!.offsetWidth * (iki ? 2 : 1) + (iki ? 23 : 0);
  const oran = Math.min(1.15, (w - pay * 2) / genislik);
  kutu.style.transform = `scale(${oran})`;
  kutu.style.margin = `${pay}px 0 0 ${Math.max(pay, (w - genislik * oran) / 2)}px`;
  kutu.style.width = `${genislik}px`;
  belge.body.style.height = `${kutu.offsetHeight * oran + pay * 2}px`;
}

const izlenen = new WeakSet<HTMLIFrameElement>();
/** Çerçevede açılan son belge; art arda istekte eskisi yarıda bırakılır. */
const sonIstek = new WeakMap<HTMLIFrameElement, symbol>();

/** Belgeyi çerçevede açar, yazı tipleri gelince sayfalara böler. */
export async function kitapOnizle(cerceve: HTMLIFrameElement, html: string): Promise<KitapOzeti | undefined> {
  const istek = Symbol();
  sonIstek.set(cerceve, istek);
  await new Promise<void>((bitti) => {
    cerceve.addEventListener('load', () => bitti(), { once: true });
    cerceve.srcdoc = html;
  });
  if (sonIstek.get(cerceve) !== istek) return undefined;
  const belge = cerceve.contentDocument!;
  await Promise.all(['400 10pt GysKitap', '700 10pt GysKitap'].map((f) => belge.fonts.load(f, 'Aağış'))).catch(() => {});
  if (sonIstek.get(cerceve) !== istek) return undefined;
  const ozet = kitapSayfala(belge);
  olcekle(belge);
  if (!izlenen.has(cerceve)) {
    izlenen.add(cerceve);
    new ResizeObserver(() => cerceve.contentDocument && olcekle(cerceve.contentDocument)).observe(cerceve);
  }
  return ozet;
}

/** Sayfalanmış belgenin yazdırma penceresine verilecek hâli. */
export const kitapHtml = (cerceve: HTMLIFrameElement) => `<!DOCTYPE html>${cerceve.contentDocument!.documentElement.outerHTML}`;

/** Önizlemeyi istenen sayfaya kaydırır. */
export function kitapSayfaAc(cerceve: HTMLIFrameElement, no: number) {
  const belge = cerceve.contentDocument;
  const s = belge?.querySelector(`.sayfa[data-no="${no}"]`);
  if (s && belge) belge.defaultView!.scrollTo({ top: s.getBoundingClientRect().top + belge.defaultView!.scrollY - 12 });
}

export const kitapMi = (html: string) => html.includes('<body data-kitap');
