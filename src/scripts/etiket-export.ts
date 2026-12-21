import {
  buildLabelContext,
  computeTotalLabelCount,
  isDesignDynamic,
  resolveTokens,
  type CounterElement,
  type StudioDesign,
  type TextElement,
} from './etiket-types';
import { buildLabelDom, renderLabelPng } from './etiket-render';

const TWIPS_PER_MM = 1440 / 25.4;
const PX96_PER_MM = 96 / 25.4;
const mmToTwip = (mm: number) => Math.max(0, Math.round(mm * TWIPS_PER_MM));

function triggerBlobDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1800);
}

export function buildSlotSequence(design: StudioDesign): (number | null)[] {
  const total = computeTotalLabelCount(design);
  const perSheet = Math.max(1, design.sheet.cols * design.sheet.rows);
  const startSlot = Math.max(1, Math.min(perSheet, Math.round(design.startSlot || 1)));
  const slots: (number | null)[] = [];
  for (let i = 1; i < startSlot; i++) slots.push(null);
  for (let i = 0; i < total; i++) slots.push(i);
  return slots;
}

export function safeFileSlug(s: string): string {
  return (s || 'sablon')
    .replace(/[^A-Za-z0-9çğıöşüÇĞİÖŞÜ_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'sablon';
}

export async function exportDocx(
  design: StudioDesign,
  onProgress?: (msg: string) => void
): Promise<{ fileName: string; count: number; pages: number }> {
  const total = computeTotalLabelCount(design);
  if (total <= 0) throw new Error('Üretilecek etiket bulunamadı (aralık veya liste boş).');
  const slots = buildSlotSequence(design);
  const { sheet } = design;
  const perSheet = Math.max(1, sheet.cols * sheet.rows);
  const totalPages = Math.ceil(slots.length / perSheet);

  const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    ImageRun,
    Table,
    TableRow,
    TableCell,
    WidthType,
    HeightRule,
    AlignmentType,
    VerticalAlignTable,
    BorderStyle,
    TableLayoutType,
    LineRuleType,
    SectionType,
  } = await import('docx');

  const pgW = mmToTwip(sheet.pageW);
  const pgH = mmToTwip(sheet.pageH);
  const mTop = mmToTwip(Math.max(0, sheet.marginTop + sheet.offsetY));
  const mLeft = mmToTwip(Math.max(0, sheet.marginLeft + sheet.offsetX));
  const lw = mmToTwip(sheet.labelW);
  const lh = mmToTwip(sheet.labelH);
  const cGap = sheet.colGap > 0.2 ? mmToTwip(sheet.colGap) : 0;
  const rGap = sheet.rowGap > 0.2 ? mmToTwip(sheet.rowGap) : 0;

  const columnWidths: number[] = [];
  for (let c = 0; c < sheet.cols; c++) {
    columnWidths.push(lw);
    if (cGap > 0 && c < sheet.cols - 1) columnWidths.push(cGap);
  }
  const totalTableW = columnWidths.reduce((a, b) => a + b, 0);
  const mRight = Math.max(0, pgW - mLeft - totalTableW);

  const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const guideBorder = { style: BorderStyle.DASHED, size: 4, color: '999999' };
  const emptyBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
  const textCellBorders = design.printBorder
    ? { top: guideBorder, bottom: guideBorder, left: guideBorder, right: guideBorder }
    : emptyBorders;

  const isVisual = design.exportDocxMode !== 'editable';
  const dpi = Math.max(150, Math.min(300, design.exportDpi || 300));
  const imgWpx = Math.floor(sheet.labelW * PX96_PER_MM);
  const imgHpx = Math.floor(sheet.labelH * PX96_PER_MM);
  const dynamic = isDesignDynamic(design);
  let cachedStaticPng: Uint8Array | null = null;
  if (isVisual && !dynamic) {
    onProgress?.('Statik etiket görseli hazırlanıyor (tüm kopyalarda yeniden kullanılacak)…');
    cachedStaticPng = await renderLabelPng(design, 0, total, dpi, design.printBorder);
  }

  // Sort text/counter elements top-to-bottom for editable Word mode
  const editableEls = design.elements
    .filter((e): e is TextElement | CounterElement => e.visible && (e.type === 'text' || e.type === 'counter'))
    .sort((a, b) => a.yMm - b.yMm || a.xMm - b.xMm);
  const alignMap = {
    left: AlignmentType.LEFT,
    center: AlignmentType.CENTER,
    right: AlignmentType.RIGHT,
  };

  const sections: {
    properties: {
      type?: (typeof SectionType)[keyof typeof SectionType];
      page: {
        size: { width: number; height: number };
        margin: { top: number; right: number; bottom: number; left: number; header: number; footer: number; gutter: number };
      };
    };
    children: (InstanceType<typeof Table> | InstanceType<typeof Paragraph>)[];
  }[] = [];

  for (let p = 0; p < totalPages; p++) {
    if (isVisual && dynamic && (p === 0 || p % 5 === 0 || p === totalPages - 1)) {
      onProgress?.(`Word hazırlanıyor: sayfa ${p + 1} / ${totalPages} (${dpi} DPI)…`);
      await new Promise((r) => window.setTimeout(r, 0));
    }

    const tblRows: InstanceType<typeof TableRow>[] = [];
    for (let r = 0; r < sheet.rows; r++) {
      const cells: InstanceType<typeof TableCell>[] = [];
      for (let c = 0; c < sheet.cols; c++) {
        const seqIdx = slots[p * perSheet + r * sheet.cols + c];
        let paras: InstanceType<typeof Paragraph>[] = [];

        if (seqIdx !== null && seqIdx !== undefined) {
          if (isVisual) {
            const png = cachedStaticPng ?? await renderLabelPng(design, seqIdx, total, dpi, design.printBorder);
            // docDefaults line=20/exact verildigi icin ImageRun paragrafinda lineRule=AUTO acikca verilmezse
            // Word gorselin ust kismini kirpar; line=240 + AUTO gorseli kirpmadan hucreye tam oturtur.
            paras.push(new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 0, after: 0, line: 240, lineRule: LineRuleType.AUTO },
              children: [
                new ImageRun({
                  type: 'png',
                  data: png,
                  transformation: { width: imgWpx, height: imgHpx },
                }),
              ],
            }));
          } else {
            const lctx = buildLabelContext(design, seqIdx, total);
            for (let ei = 0; ei < editableEls.length; ei++) {
              const te = editableEls[ei];
              const raw = te.type === 'counter'
                ? (lctx.tokens[te.id] ?? '')
                : (lctx.tokens[te.id] ?? resolveTokens(te.text, lctx.tokens));
              if (!raw) continue;
              const colHex = (te.color || '#000000').replace(/^#/, '');
              const lines = raw.split(/\r?\n/);
              lines.forEach((ln, li) => {
                paras.push(new Paragraph({
                  alignment: alignMap[te.hAlign] ?? AlignmentType.CENTER,
                  spacing: {
                    before: 0,
                    after: ei < editableEls.length - 1 && li === lines.length - 1 ? 60 : 0,
                    line: Math.round(te.fontSizePt * 20 * 1.15),
                    lineRule: LineRuleType.AT_LEAST,
                  },
                  children: [
                    new TextRun({
                      text: ln,
                      font: te.font === 'Red Hat Display' ? 'Arial' : te.font,
                      size: Math.round(te.fontSizePt * 2),
                      bold: te.bold,
                      italics: te.italic,
                      underline: te.underline ? {} : undefined,
                      color: /^[0-9a-f]{6}$/i.test(colHex) ? colHex : '000000',
                    }),
                  ],
                }));
              });
            }
          }
        }

        if (!paras.length) {
          paras.push(new Paragraph({
            spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT },
            children: [new TextRun({ text: '', size: 2 })],
          }));
        }

        cells.push(new TableCell({
          width: { size: lw, type: WidthType.DXA },
          verticalAlign: VerticalAlignTable.CENTER,
          borders: isVisual ? emptyBorders : textCellBorders,
          // HeightRule.EXACT + top/bottom cellMar = 0 prevents Word row drift across A4 sheets
          margins: isVisual
            ? { top: 0, bottom: 0, left: 0, right: 0 }
            : { top: 0, bottom: 0, left: mmToTwip(2.5), right: mmToTwip(2.5) },
          children: paras,
        }));

        if (cGap > 0 && c < sheet.cols - 1) {
          cells.push(new TableCell({
            width: { size: cGap, type: WidthType.DXA },
            borders: emptyBorders,
            margins: { top: 0, bottom: 0, left: 0, right: 0 },
            children: [new Paragraph({
              spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT },
              children: [new TextRun({ text: '', size: 2 })],
            })],
          }));
        }
      }

      tblRows.push(new TableRow({
        cantSplit: true,
        height: { value: lh, rule: HeightRule.EXACT },
        children: cells,
      }));

      if (rGap > 0 && r < sheet.rows - 1) {
        const gapCells = columnWidths.map((cw) => new TableCell({
          width: { size: cw, type: WidthType.DXA },
          borders: emptyBorders,
          margins: { top: 0, bottom: 0, left: 0, right: 0 },
          children: [new Paragraph({
            spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT },
            children: [new TextRun({ text: '', size: 2 })],
          })],
        }));
        tblRows.push(new TableRow({
          cantSplit: true,
          height: { value: rGap, rule: HeightRule.EXACT },
          children: gapCells,
        }));
      }
    }

    const sheetTable = new Table({
      width: { size: totalTableW, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths,
      borders: {
        top: noBorder,
        bottom: noBorder,
        left: noBorder,
        right: noBorder,
        insideHorizontal: noBorder,
        insideVertical: noBorder,
      },
      rows: tblRows,
    });

    sections.push({
      properties: {
        ...(p > 0 ? { type: SectionType.NEXT_PAGE } : {}),
        page: {
          size: { width: pgW, height: pgH },
          margin: { top: mTop, right: mRight, bottom: 0, left: mLeft, header: 0, footer: 0, gutter: 0 },
        },
      },
      children: [
        sheetTable,
        new Paragraph({
          spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT },
          children: [new TextRun({ text: '', size: 2 })],
        }),
      ],
    });
  }

  onProgress?.('Word arşivi (.docx) paketleniyor…');
  const doc = new Document({
    creator: '657.com.tr',
    title: `${design.name} - ${sheet.code}`,
    styles: {
      default: {
        document: {
          run: { font: 'Arial', size: 2 },
          paragraph: { spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT } },
        },
      },
    },
    sections,
  });

  const blob = await Packer.toBlob(doc);
  const modeSlug = isVisual ? 'gorsel' : 'metin';
  const fileName = `657-Etiket-${safeFileSlug(sheet.code)}-${total}adet-${modeSlug}.docx`;
  triggerBlobDownload(blob, fileName);
  return { fileName, count: total, pages: totalPages };
}

export function printAllSheetsVector(design: StudioDesign): { count: number; pages: number } {
  const total = computeTotalLabelCount(design);
  if (total <= 0) throw new Error('Yazdırılacak etiket bulunamadı.');
  const slots = buildSlotSequence(design);
  const { sheet } = design;
  const perSheet = Math.max(1, sheet.cols * sheet.rows);
  const totalPages = Math.ceil(slots.length / perSheet);

  if (totalPages > 200 && !window.confirm(`${totalPages} sayfa tarayıcı yazdırma penceresine gönderilecek. Çok büyük işlerde Word (.docx) indirmeniz önerilir. Devam edilsin mi?`)) {
    return { count: 0, pages: 0 };
  }

  document.getElementById('etiket-print-root')?.remove();
  const printRoot = document.createElement('div');
  printRoot.id = 'etiket-print-root';
  printRoot.className = 'etiket-print-root';

  const startX = Math.max(0, sheet.marginLeft + sheet.offsetX);
  const startY = Math.max(0, sheet.marginTop + sheet.offsetY);

  for (let p = 0; p < totalPages; p++) {
    const pageEl = document.createElement('div');
    pageEl.className = 'et-print-sheet';
    pageEl.style.width = `${sheet.pageW}mm`;
    pageEl.style.height = `${sheet.pageH}mm`;

    for (let r = 0; r < sheet.rows; r++) {
      for (let c = 0; c < sheet.cols; c++) {
        const seqIdx = slots[p * perSheet + r * sheet.cols + c];
        if (seqIdx === null || seqIdx === undefined) continue;
        const lbl = buildLabelDom(design, seqIdx, total, {
          unitMode: 'mm',
          showOuterGuide: design.printBorder,
        });
        lbl.style.position = 'absolute';
        lbl.style.left = `${startX + c * (sheet.labelW + sheet.colGap)}mm`;
        lbl.style.top = `${startY + r * (sheet.labelH + sheet.rowGap)}mm`;
        lbl.style.width = `${sheet.labelW}mm`;
        lbl.style.height = `${sheet.labelH}mm`;
        pageEl.appendChild(lbl);
      }
    }
    printRoot.appendChild(pageEl);
  }

  const pageStyle = document.createElement('style');
  pageStyle.textContent = `@page { size: ${sheet.pageW}mm ${sheet.pageH}mm; margin: 0; }`;
  printRoot.appendChild(pageStyle);
  document.body.appendChild(printRoot);
  document.body.setAttribute('data-etiket-yazdir', '1');

  const cleanup = () => {
    document.body.removeAttribute('data-etiket-yazdir');
    document.getElementById('etiket-print-root')?.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.setTimeout(() => window.print(), 80);
  return { count: total, pages: totalPages };
}

export async function downloadSingleLabelPng(design: StudioDesign, seqIndex = 0): Promise<string> {
  const total = Math.max(1, computeTotalLabelCount(design));
  const bytes = await renderLabelPng(design, seqIndex, total, 300, design.printBorder);
  const blob = new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], { type: 'image/png' });
  const name = `657-Etiket-${safeFileSlug(design.name)}-${seqIndex + 1}.png`;
  triggerBlobDownload(blob, name);
  return name;
}

export function downloadTemplateJson(design: StudioDesign): string {
  const payload = JSON.stringify(design, null, 2);
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const name = `657-Etiket-Sablon-${safeFileSlug(design.name)}.json`;
  triggerBlobDownload(blob, name);
  return name;
}
