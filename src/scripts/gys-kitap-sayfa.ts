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
    while (bloklar[0]?.hasAttribute('data-genis')) acik.ic.insertBefore(bloklar.shift()!, acik.sarma);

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
    const ilerle = (sayfa = false) => {
      if (sayfa || ++sira >= sutunSayisi) acik = sayfaAc();
      kalan = yukseklik();
    };
    const bosMu = () => !sutunlar[sira].childElementCount;
    for (let i = 0; i < bloklar.length; i++) {
      const b = bloklar[i];
      if (b.hasAttribute('data-yeni-sayfa') && !(sira === 0 && bosMu())) ilerle(true);
      const gerek = boylar[i] + (b.hasAttribute('data-birlikte') ? boylar[i + 1] ?? 0 : 0);
      if (gerek > kalan + 0.5 && !bosMu()) ilerle();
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
          acik.ic.append(olcuSarma);
          olcu.replaceChildren(devam);
          boylar.splice(i + 1, 0, devam.getBoundingClientRect().height);
          olcuSarma.remove();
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

/** Belgeyi çerçevede açar, yazı tipleri gelince sayfalara böler. */
export async function kitapOnizle(cerceve: HTMLIFrameElement, html: string): Promise<KitapOzeti> {
  await new Promise<void>((bitti) => {
    cerceve.addEventListener('load', () => bitti(), { once: true });
    cerceve.srcdoc = html;
  });
  const belge = cerceve.contentDocument!;
  await Promise.all(['400 10pt GysKitap', '700 10pt GysKitap'].map((f) => belge.fonts.load(f, 'Aağış'))).catch(() => {});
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
