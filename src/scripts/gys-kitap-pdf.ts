// Sayfalanmış kitapçıktan (gys-kitap-sayfa.ts) PDF: her satır, çizgi ve kutu ekrandaki yerine çizilir. Böylece indirilen
// dosya önizleme ve yazdırma ile aynıdır, metni seçilebilir ve aranabilir kalır.
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import { yerelYol } from '../lib/site-yolu';
import { kitapOnizle } from './gys-kitap-sayfa';

const YAZILAR = ['LiberationSans-Regular.ttf', 'LiberationSans-Bold.ttf'];
const A4 = { w: 595.28, h: 841.89 };
let yaziIstegi: Promise<Record<string, string>> | undefined;

function yazilar() {
  yaziIstegi ??= Promise.all(YAZILAR.map(async (ad) => {
    const r = await fetch(yerelYol(`/fonts/liberation/${ad}`));
    if (!r.ok) throw new Error('PDF yazı tipi yüklenemedi.');
    const bayt = new Uint8Array(await r.arrayBuffer());
    let metin = '';
    for (let i = 0; i < bayt.length; i += 8192) metin += String.fromCharCode(...bayt.subarray(i, i + 8192));
    return [ad, btoa(metin)];
  })).then(Object.fromEntries).catch((hata: unknown) => {
    yaziIstegi = undefined;
    throw hata;
  });
  return yaziIstegi!;
}

/** "rgb(29, 143, 209)" → "#1d8fd1"; saydam renk için tanımsız. */
function renk(css: string): string | undefined {
  const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(css);
  if (!m || m[4] === '0') return undefined;
  return `#${[m[1], m[2], m[3]].map((x) => Number(x).toString(16).padStart(2, '0')).join('')}`;
}

function sayfaCiz(sayfa: HTMLElement, pencere: Window & typeof globalThis): Content[] {
  const taban = sayfa.getBoundingClientRect();
  const oran = A4.w / taban.width; // ekran pikseli → punto (önizleme ölçeği dahil)
  const yazi = A4.w / sayfa.offsetWidth; // ölçeksiz CSS pikseli → punto
  const x = (v: number) => (v - taban.left) * oran;
  const y = (v: number) => (v - taban.top) * oran;
  const cikti: Content[] = [];

  for (const el of sayfa.querySelectorAll<HTMLElement | SVGSVGElement>('*')) {
    if (el instanceof pencere.SVGElement) {
      if (el.tagName.toLowerCase() !== 'svg') continue;
      const r = el.getBoundingClientRect();
      if (r.width) cikti.push({ svg: el.outerHTML, width: r.width * oran, absolutePosition: { x: x(r.left), y: y(r.top) } });
      continue;
    }
    const st = pencere.getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (st.display === 'none' || !r.width || !r.height) continue;
    const zemin = renk(st.backgroundColor);
    const kalin = (k: string) => parseFloat(k) * yazi;
    const [ust, sag, alt, sol] = [st.borderTopWidth, st.borderRightWidth, st.borderBottomWidth, st.borderLeftWidth].map(kalin);
    // Satıra bölünen satır içi işaret (mark) her satırda kendi kutusuyla çizilir.
    for (const kutu of st.display === 'inline' ? el.getClientRects() : [r]) {
    const w = kutu.width * oran;
    const h = kutu.height * oran;
    const konum = { x: x(kutu.left), y: y(kutu.top) };
    if (st.borderTopLeftRadius === '50%') {
      cikti.push({ canvas: [{ type: 'ellipse', x: w / 2, y: h / 2, r1: (w - ust) / 2, r2: (h - ust) / 2, lineWidth: ust || 0, ...(ust ? { lineColor: renk(st.borderTopColor) } : {}), ...(zemin ? { color: zemin } : {}) }], absolutePosition: konum });
    } else {
      const kutular = [
        zemin && { x: 0, y: 0, w, h, color: zemin },
        ust && { x: 0, y: 0, w, h: ust, color: renk(st.borderTopColor) },
        alt && { x: 0, y: h - alt, w, h: alt, color: renk(st.borderBottomColor) },
        sol && { x: 0, y: 0, w: sol, h, color: renk(st.borderLeftColor) },
        sag && { x: w - sag, y: 0, w: sag, h, color: renk(st.borderRightColor) },
      ].filter((k) => k && k.color) as { x: number; y: number; w: number; h: number; color: string }[];
      if (kutular.length) cikti.push({ canvas: kutular.map((k) => ({ type: 'rect', lineWidth: 0, ...k })), absolutePosition: konum });
    }
    }

    for (const dugum of el.childNodes) {
      if (dugum.nodeType !== 3 || !dugum.textContent?.trim()) continue;
      const metin = dugum.textContent;
      const aralik = el.ownerDocument.createRange();
      const satirlar: { metin: string; sol: number; ust: number }[] = [];
      const ekle = (parca: string, k: DOMRect, bitisik: boolean) => {
        const son = satirlar.at(-1);
        if (son && Math.abs(son.ust - k.top) < 2) son.metin += (bitisik ? '' : ' ') + parca;
        else satirlar.push({ metin: parca, sol: k.left, ust: k.top });
      };
      for (const m of metin.matchAll(/[^\s\u00a0]+/g)) {
        aralik.setStart(dugum, m.index);
        aralik.setEnd(dugum, m.index + m[0].length);
        const parcalar = aralik.getClientRects();
        if (parcalar.length < 2) ekle(m[0], aralik.getBoundingClientRect(), false);
        else {
          // Satır sonunda bölünen sözcük (tire, uzun adres) harf harf yerleşir.
          for (let i = 0; i < m[0].length; i++) {
            aralik.setStart(dugum, m.index + i);
            aralik.setEnd(dugum, m.index + i + 1);
            ekle(m[0][i], aralik.getBoundingClientRect(), i > 0);
          }
        }
      }
      const boyut = parseFloat(st.fontSize);
      // Tarayıcı satır kutusunun üst payını tam piksele yuvarlar, PDF yuvarlamaz.
      const pay = (Math.round(boyut * 0.905) - boyut * 0.905) * yazi;
      const adres = el.closest('a')?.getAttribute('href');
      // İçindekiler satırı PDF'te kendi sayfasına gider.
      const hedefSayfa = Number(el.closest('[data-hedef]')?.querySelector('[data-no]')?.textContent);
      for (const s of satirlar) {
        cikti.push({
          text: s.metin,
          fontSize: boyut * yazi,
          bold: Number(st.fontWeight) >= 600,
          color: renk(st.color) ?? '#000000',
          noWrap: true,
          ...(st.textDecorationLine.includes('underline') ? { decoration: 'underline' as const } : {}),
          ...(adres && /^https?:/.test(adres) ? { link: adres } : {}),
          ...(hedefSayfa ? { linkToPage: hedefSayfa } : {}),
          absolutePosition: { x: x(s.sol), y: y(s.ust) + pay },
        });
      }
    }
  }
  return cikti;
}

/**
 * Mevzuat kitabının PDF'i. Önizlemedeki yazı tipi bilgisayarınkidir ve dosyaya gömülemez; belge, gömülen yazı tipiyle
 * görünmeyen bir çerçevede yeniden sayfalanır. İçindekiler numaraları bu yüzden her zaman PDF'in kendi sayfalarıdır.
 */
export async function mevzuatPdfOlustur(html: string): Promise<{ blob: Blob; sayfa: number }> {
  const cerceve = document.createElement('iframe');
  cerceve.setAttribute('aria-hidden', 'true');
  cerceve.tabIndex = -1;
  cerceve.style.cssText = 'position:fixed;left:-3000px;top:0;width:900px;height:1200px;visibility:hidden;border:0';
  document.body.append(cerceve);
  try {
    const ozet = await kitapOnizle(cerceve, html.replace('</style>', ':root{--kitap-font:GysKitap;}.mev-fikra{text-align:left;hyphens:manual;}</style>'));
    return { blob: await kitapPdfOlustur(cerceve.contentDocument!), sayfa: ozet?.sayfa ?? 0 };
  } finally {
    cerceve.remove();
  }
}

export async function kitapPdfOlustur(belge: Document): Promise<Blob> {
  const [vfs, { default: pdf }] = await Promise.all([yazilar(), import('pdfmake/build/pdfmake')]);
  pdf.addVirtualFileSystem(vfs);
  pdf.addFonts({ GysKitap: { normal: YAZILAR[0], bold: YAZILAR[1], italics: YAZILAR[0], bolditalics: YAZILAR[1] } });
  const sayfalar = [...belge.querySelectorAll<HTMLElement>('.sayfa')];
  const content: Content[] = [];
  for (const [i, s] of sayfalar.entries()) {
    content.push({ text: ' ', fontSize: 1, ...(i ? { pageBreak: 'before' as const } : {}) }, ...sayfaCiz(s, belge.defaultView!));
    // Uzun kitaplarda sekme donmasın.
    if (i % 20 === 19) await new Promise((r) => setTimeout(r));
  }
  const doc: TDocumentDefinitions = {
    info: { title: belge.title, author: '657.com.tr | GYS' },
    pageSize: 'A4',
    pageMargins: [0, 0, 0, 0],
    defaultStyle: { font: 'GysKitap', fontSize: 10, lineHeight: 1 },
    content,
  };
  return pdf.createPdf(doc).getBlob();
}
