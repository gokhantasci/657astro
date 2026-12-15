import type { Content, ContentText, TableCell, TDocumentDefinitions } from 'pdfmake/interfaces';
import { yerelYol } from './site-yolu';

const SITE = 'https://gys.657.com.tr/';
const YAZI = 'NotoSans-Regular.ttf';
const ARACLAR = 'script, style, .kitap-arac, button, select, input, [hidden]';
const SATIR_ICI = 'span, a, b, strong, em, i, small, mark, u, br, sub, sup';
const BAGLANTI = { color: '#184d79', decoration: 'underline' } as const;
let yaziVerisi: Promise<string> | undefined;

function yaziGetir() {
  yaziVerisi ??= fetch(yerelYol(`/fonts/noto/${YAZI}`)).then(async (response) => {
    if (!response.ok) throw new Error('PDF yazı tipi yüklenemedi.');
    const blob = await response.blob();
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.onerror = () => reject(new Error('PDF yazı tipi okunamadı.'));
      reader.readAsDataURL(blob);
    });
  }).catch((error: unknown) => {
    yaziVerisi = undefined;
    throw error;
  });
  return yaziVerisi;
}

function baglanti(href: string | null) {
  if (!href) return {};
  if (href.startsWith('#')) return { ...BAGLANTI, linkToDestination: href.slice(1) };
  if (/^https?:\/\//i.test(href)) return { ...BAGLANTI, link: href };
  return {};
}

function metinDizisi(dugum: Node, bicim: Partial<ContentText> = {}): ContentText[] {
  if (dugum.nodeType === Node.TEXT_NODE) return [{ ...bicim, text: (dugum.textContent ?? '').replace(/\s+/g, ' ') }];
  if (!(dugum instanceof Element) || dugum.matches(ARACLAR)) return [];
  if (dugum.tagName === 'BR') return [{ ...bicim, text: '\n' }];
  const stil: Partial<ContentText> = {
    ...bicim,
    ...(dugum.matches('b, strong, mark, .gys-vurgu') ? { bold: true } : {}),
    ...(dugum.matches('em, i') ? { italics: true } : {}),
    ...(dugum.matches('u, .gys-vurgu') ? { decoration: 'underline' } : {}),
    ...(dugum.matches('a') ? baglanti(dugum.getAttribute('href')) : {}),
  };
  return Array.from(dugum.childNodes).flatMap((alt) => metinDizisi(alt, stil));
}

function tablo(oge: HTMLTableElement): Content[] {
  const dolu: TableCell[][] = [];
  for (const satir of Array.from(oge.rows)) {
    const satirNo = satir.rowIndex;
    const hedef = dolu[satirNo] ??= [];
    for (const hucre of Array.from(satir.cells)) {
      let sutun = 0;
      while (hedef[sutun] !== undefined) sutun += 1;
      hedef[sutun] = { text: metinDizisi(hucre), colSpan: hucre.colSpan, rowSpan: hucre.rowSpan, bold: hucre.tagName === 'TH' };
      for (let y = 0; y < hucre.rowSpan; y += 1) {
        for (let x = 0; x < hucre.colSpan; x += 1) {
          if (x || y) (dolu[satirNo + y] ??= [])[sutun + x] = '';
        }
      }
    }
  }
  const sutunSayisi = Math.max(0, ...dolu.map((satir) => satir.length));
  if (!sutunSayisi) return [];
  const body = dolu.map((satir) => Array.from({ length: sutunSayisi }, (_, sira) => satir[sira] ?? ''));
  return [{
    table: { body, widths: Array(sutunSayisi).fill('*'), headerRows: oge.tHead?.rows.length ?? 0, dontBreakRows: sutunSayisi > 4 },
    layout: 'lightHorizontalLines', fontSize: sutunSayisi > 5 ? 8 : 9, margin: [0, 3, 0, 9],
  }];
}

function icerik(oge: Element): Content[] {
  if (oge.matches(ARACLAR)) return [];
  if (oge instanceof HTMLTableElement) return tablo(oge);
  if (oge instanceof SVGSVGElement && oge.closest('.dk-qr, .kapak__qr')) {
    return [{ svg: oge.outerHTML, fit: [72, 72], margin: [0, 4, 0, 4] }];
  }
  if (oge.matches('.rk-kok, .dk-kok')) return [{
    text: Array.from(oge.children).flatMap((parca) => [...metinDizisi(parca), { text: ' ' }]),
    bold: true, margin: [0, 6, 0, 3],
  }];
  if (oge.matches('.dk-anahtar ol')) {
    const satirlar = Array.from(oge.children).map((satir) => metinDizisi(satir));
    const body = Array.from({ length: Math.ceil(satirlar.length / 5) }, (_, i) =>
      Array.from({ length: 5 }, (_, j) => ({ text: satirlar[i * 5 + j] ?? [] })));
    return body.length ? [{ table: { body, widths: ['*', '*', '*', '*', '*'], dontBreakRows: true }, layout: 'lightHorizontalLines', fontSize: 9 }] : [];
  }
  if (oge.matches('.rk-siklar, .dk-siklar')) {
    return Array.from(oge.children).map((satir) => ({
      text: satir.children.length > 1
        ? Array.from(satir.children).flatMap((parca) => [...metinDizisi(parca), { text: ' ' }])
        : metinDizisi(satir),
      margin: [12, 0, 0, 2],
    }));
  }
  if (oge.matches('ol, ul')) {
    const satirlar = Array.from(oge.children).flatMap((alt) => icerik(alt).map((oge) => ({ stack: [oge] })));
    return [oge.matches('ol') ? { ol: satirlar } : { ul: satirlar }];
  }
  if (oge.matches('h1, h2, h3, h4, p, dt, dd') || Array.from(oge.children).every((alt) => alt.matches(SATIR_ICI))) {
    const baslik = /^H[1-4]$/.test(oge.tagName);
    const text = metinDizisi(oge);
    if (!text.some((parca) => String(parca.text).trim())) return [];
    const paragraf: ContentText = { text, style: baslik ? (oge.tagName === 'H1' ? 'baslik' : 'araBaslik') : undefined, margin: baslik ? [0, 7, 0, 5] : [0, 0, 0, 4] };
    return [oge.id ? Object.assign(paragraf, { id: oge.id }) : paragraf];
  }
  const cocuklar = Array.from(oge.childNodes).flatMap((alt): Content[] => {
    if (alt instanceof Element) return icerik(alt);
    const metin = alt.textContent?.trim();
    return metin ? [{ text: metin, margin: [0, 0, 0, 4] }] : [];
  });
  const cevapBolumu = oge.matches('.rk-anahtar, .dk-anahtar');
  if (cevapBolumu || oge.matches('.dk-aciklama')) return [{ stack: cocuklar, pageBreak: 'before' }];
  if (oge.matches('.kart, .rk-soru, .dk-soru') && (oge.textContent?.length ?? 0) < 1200) {
    return [{ stack: cocuklar, unbreakable: true }];
  }
  if (oge.id) return [Object.assign({ stack: cocuklar }, { id: oge.id })];
  return cocuklar;
}

export async function gysPdfOlustur(html: string, tarih: string, boyut?: number): Promise<Blob> {
  const [font, { default: pdf }] = await Promise.all([yaziGetir(), import('pdfmake/build/pdfmake')]);
  pdf.addVirtualFileSystem({ [YAZI]: font });
  pdf.addFonts({ GysNoto: { normal: YAZI, bold: YAZI, italics: YAZI, bolditalics: YAZI } });
  const kaynak = new DOMParser().parseFromString(html, 'text/html');
  const doc: TDocumentDefinitions = {
    info: { title: kaynak.title || 'GYS çalışma belgesi', author: '657.com.tr | GYS' },
    pageSize: 'A4', pageMargins: [37, 40, 37, 48],
    defaultStyle: { font: 'GysNoto', fontSize: boyut ?? 10, lineHeight: 1.14, color: '#15273a' },
    styles: { baslik: { fontSize: 19, bold: true }, araBaslik: { fontSize: 12.5, bold: true, color: '#184d79' } },
    content: [{ text: [{ text: '657.com.tr | GYS', link: SITE, ...BAGLANTI }, { text: `  ·  ${tarih}` }], fontSize: 9, margin: [0, 0, 0, 10] }, ...Array.from(kaynak.body.children).flatMap(icerik)],
    footer: (sayfa, toplam) => ({
      columns: [{ text: 'gys.657.com.tr', link: SITE, ...BAGLANTI }, { text: `${sayfa} / ${toplam}`, alignment: 'right' }],
      margin: [37, 16, 37, 0], fontSize: 8,
    }),
  };
  return pdf.createPdf(doc).getBlob();
}
