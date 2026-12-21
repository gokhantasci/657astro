import tanexData from '../data/tanex-sablonlar.json';
import { aracSonucu } from './arac-kullanim';

export interface TanexTemplate {
  code: string;
  displayCode: string;
  declaredSize: string;
  file: string;
  docxUrl: string;
  pageW: number;
  pageH: number;
  marginTop: number;
  marginLeft: number;
  marginRight: number;
  marginBottom: number;
  cols: number;
  rows: number;
  perSheet: number;
  labelW: number;
  labelH: number;
  colGap: number;
  rowGap: number;
  uniform: boolean;
  sourceType: string;
  label: string;
}

interface LabelState {
  code: string;
  pageW: number;
  pageH: number;
  marginTop: number;
  marginLeft: number;
  cols: number;
  rows: number;
  labelW: number;
  labelH: number;
  colGap: number;
  rowGap: number;
  offsetX: number;
  offsetY: number;
  line1: string;
  line2: string;
  line3Fixed: string;
  sequential: boolean;
  prefix: string;
  suffix: string;
  startNum: number;
  endNum: number;
  padDigits: number;
  copies: number;
  startSlot: number;
  font: string;
  size1: number;
  bold1: boolean;
  size2: number;
  bold2: boolean;
  size3: number;
  bold3: boolean;
  lineGapPt: number;
  hAlign: 'left' | 'center' | 'right';
  vAlign: 'top' | 'center' | 'bottom';
  padMm: number;
  showGuideScreen: boolean;
  printBorder: boolean;
}

interface LabelContent {
  l1: string;
  l2: string;
  l3: string;
  numLabel: string;
  empty: boolean;
}

const STORAGE_KEY = '657-etiket-ayarlari-v1';
const TWIPS_PER_MM = 1440 / 25.4;
const mmToTwip = (mm: number) => Math.max(0, Math.round(mm * TWIPS_PER_MM));

const templates = (tanexData.templates as TanexTemplate[]);
const byCode = new Map<string, TanexTemplate>();
for (const t of templates) {
  byCode.set(t.code.toUpperCase(), t);
  byCode.set(t.displayCode.toUpperCase(), t);
}

const root = document.querySelector<HTMLElement>('[data-etiket-app]');
if (root) {
  const form = root.querySelector<HTMLFormElement>('[data-etiket-form]')!;
  const elCodeSearch = root.querySelector<HTMLInputElement>('[data-in="codeSearch"]')!;
  const elTemplateSelect = root.querySelector<HTMLSelectElement>('[data-in="templateSelect"]')!;
  const elTplInfo = root.querySelector<HTMLElement>('[data-tpl-info]')!;
  const elTplSource = root.querySelector<HTMLAnchorElement>('[data-tpl-source]')!;
  const elQuickChips = [...root.querySelectorAll<HTMLButtonElement>('[data-quick-code]')];

  const numIn = (key: string) => root.querySelector<HTMLInputElement>(`[data-in="${key}"]`)!;
  const chkIn = (key: string) => root.querySelector<HTMLInputElement>(`[data-in="${key}"]`)!;
  const selIn = (key: string) => root.querySelector<HTMLSelectElement>(`[data-in="${key}"]`)!;

  const elLine1 = numIn('line1');
  const elLine2 = numIn('line2');
  const elSeq = chkIn('sequential');
  const elSeqFields = root.querySelector<HTMLElement>('[data-seq-fields]')!;
  const elFixedField = root.querySelector<HTMLElement>('[data-fixed-field]')!;
  const elPrefix = numIn('prefix');
  const elSuffix = numIn('suffix');
  const elStartNum = numIn('startNum');
  const elEndNum = numIn('endNum');
  const elPadDigits = selIn('padDigits');
  const elCopies = numIn('copies');
  const elStartSlot = numIn('startSlot');
  const elLine3Fixed = numIn('line3Fixed');

  const elFont = selIn('font');
  const elSize1 = numIn('size1');
  const elBold1 = chkIn('bold1');
  const elSize2 = numIn('size2');
  const elBold2 = chkIn('bold2');
  const elSize3 = numIn('size3');
  const elBold3 = chkIn('bold3');
  const elLineGapPt = numIn('lineGapPt');
  const elPadMm = numIn('padMm');
  const elGuideScreen = chkIn('showGuideScreen');
  const elPrintBorder = chkIn('printBorder');

  const elPageW = numIn('pageW');
  const elPageH = numIn('pageH');
  const elMarginTop = numIn('marginTop');
  const elMarginLeft = numIn('marginLeft');
  const elCols = numIn('cols');
  const elRows = numIn('rows');
  const elLabelW = numIn('labelW');
  const elLabelH = numIn('labelH');
  const elColGap = numIn('colGap');
  const elRowGap = numIn('rowGap');
  const elOffsetX = numIn('offsetX');
  const elOffsetY = numIn('offsetY');

  const elPreviewSheet = root.querySelector<HTMLElement>('[data-preview-sheet]')!;
  const elPreviewMeta = root.querySelector<HTMLElement>('[data-preview-meta]')!;
  const elPageLabel = root.querySelector<HTMLElement>('[data-page-label]')!;
  const elPageJump = root.querySelector<HTMLInputElement>('[data-page-jump]')!;
  const elPrevBtn = root.querySelector<HTMLButtonElement>('[data-page-prev]')!;
  const elNextBtn = root.querySelector<HTMLButtonElement>('[data-page-next]')!;
  const elStatus = root.querySelector<HTMLElement>('[data-etiket-status]')!;
  const elDocxBtn = root.querySelector<HTMLButtonElement>('[data-etiket-docx]')!;
  const elPrintBtn = root.querySelector<HTMLButtonElement>('[data-etiket-print]')!;
  const elResetBtn = root.querySelector<HTMLButtonElement>('[data-etiket-reset]')!;
  const elFormError = root.querySelector<HTMLElement>('[data-etiket-error]')!;

  // One polite live region for screen-reader error/state announcements
  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.className = 'visually-hidden';
  document.body.appendChild(announcer);
  let announceTimer: number | undefined;

  const announce = (msg: string) => {
    window.clearTimeout(announceTimer);
    announcer.textContent = '';
    announceTimer = window.setTimeout(() => { announcer.textContent = msg; }, 350);
  };

  let currentPage = 0;

  function findTemplate(query: string): TanexTemplate | undefined {
    const raw = query.trim().toUpperCase();
    if (!raw) return undefined;
    if (byCode.has(raw)) return byCode.get(raw);
    const codeHead = raw.split(/[\s·]+/)[0];
    if (byCode.has(codeHead)) return byCode.get(codeHead);
    const norm = raw.replace(/\s+/g, '');
    return templates.find((t) =>
      t.displayCode.toUpperCase() === norm ||
      t.code.toUpperCase() === norm ||
      t.displayCode.toUpperCase().replace('-', '') === norm.replace('-', '')
    );
  }

  function applyTemplate(t: TanexTemplate, keepOffsets = true) {
    elCodeSearch.value = t.displayCode;
    elTemplateSelect.value = t.code;
    elPageW.value = String(t.pageW);
    elPageH.value = String(t.pageH);
    elMarginTop.value = String(t.marginTop);
    elMarginLeft.value = String(t.marginLeft);
    elCols.value = String(t.cols);
    elRows.value = String(t.rows);
    elLabelW.value = String(t.labelW);
    elLabelH.value = String(t.labelH);
    elColGap.value = String(t.colGap);
    elRowGap.value = String(t.rowGap);
    if (!keepOffsets) {
      elOffsetX.value = '0';
      elOffsetY.value = '0';
    }
    const maxSlot = Math.max(1, t.cols * t.rows);
    elStartSlot.max = String(maxSlot);
    if (Number(elStartSlot.value) > maxSlot) elStartSlot.value = '1';

    const srcNote = t.sourceType === 'tanex-docx'
      ? 'Resmî Tanex .docx şablonundan birebir çekilen ölçü'
      : 'Tanex kataloğu mm ölçülerinden hesaplanan tahmini düzen — gerekirse ince ayar yapın';
    elTplInfo.textContent = `${t.displayCode} · ${t.labelW}×${t.labelH} mm · ${t.cols} sütun × ${t.rows} satır = ${t.perSheet} etiket/sayfa · ${srcNote}`;
    elTplSource.href = t.docxUrl;
    elTplSource.textContent = `${t.displayCode} orijinal Word şablonu`;
    elTplSource.hidden = false;
    elQuickChips.forEach((btn) => {
      const active = btn.dataset.quickCode?.toUpperCase() === t.displayCode.toUpperCase()
        || btn.dataset.quickCode?.toUpperCase() === t.code.toUpperCase();
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function readRadio(name: string, fallback: string): string {
    return root?.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? fallback;
  }

  function setRadio(name: string, value: string) {
    const el = root?.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
    if (el) el.checked = true;
  }

  const numVal = (el: HTMLInputElement, fallback: number) => {
    const n = Number(el.value.replace(',', '.'));
    return Number.isFinite(n) ? n : fallback;
  };

  function readState(): LabelState {
    const cols = Math.max(1, Math.min(20, Math.round(numVal(elCols, 2))));
    const rows = Math.max(1, Math.min(50, Math.round(numVal(elRows, 4))));
    const perSheet = cols * rows;
    return {
      code: elTemplateSelect.value || elCodeSearch.value.trim() || 'Özel',
      pageW: Math.max(50, numVal(elPageW, 210)),
      pageH: Math.max(50, numVal(elPageH, 297)),
      marginTop: Math.max(0, numVal(elMarginTop, 14.01)),
      marginLeft: Math.max(0, numVal(elMarginLeft, 5.01)),
      cols,
      rows,
      labelW: Math.max(5, numVal(elLabelW, 99.11)),
      labelH: Math.max(5, numVal(elLabelH, 67.72)),
      colGap: Math.max(0, numVal(elColGap, 2.7)),
      rowGap: Math.max(0, numVal(elRowGap, 0)),
      offsetX: Math.max(-20, Math.min(20, numVal(elOffsetX, 0))),
      offsetY: Math.max(-20, Math.min(20, numVal(elOffsetY, 0))),
      line1: elLine1.value,
      line2: elLine2.value,
      line3Fixed: elLine3Fixed.value,
      sequential: elSeq.checked,
      prefix: elPrefix.value,
      suffix: elSuffix.value,
      startNum: Math.max(0, Math.round(numVal(elStartNum, 1))),
      endNum: Math.max(0, Math.round(numVal(elEndNum, 500))),
      padDigits: Math.max(0, Math.min(8, Number(elPadDigits.value) || 0)),
      copies: Math.max(1, Math.min(50, Math.round(numVal(elCopies, 1)))),
      startSlot: Math.max(1, Math.min(perSheet, Math.round(numVal(elStartSlot, 1)))),
      font: elFont.value || 'Arial',
      size1: Math.max(6, Math.min(48, numVal(elSize1, 12))),
      bold1: elBold1.checked,
      size2: Math.max(6, Math.min(48, numVal(elSize2, 11))),
      bold2: elBold2.checked,
      size3: Math.max(6, Math.min(72, numVal(elSize3, 18))),
      bold3: elBold3.checked,
      lineGapPt: Math.max(0, Math.min(24, numVal(elLineGapPt, 3))),
      hAlign: readRadio('hAlign', 'center') as LabelState['hAlign'],
      vAlign: readRadio('vAlign', 'center') as LabelState['vAlign'],
      padMm: Math.max(0, Math.min(15, numVal(elPadMm, 3))),
      showGuideScreen: elGuideScreen.checked,
      printBorder: elPrintBorder.checked,
    };
  }

  function saveState(st: LabelState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        code: st.code,
        line1: st.line1,
        line2: st.line2,
        prefix: st.prefix,
        suffix: st.suffix,
        padDigits: st.padDigits,
        font: st.font,
        size1: st.size1,
        bold1: st.bold1,
        size2: st.size2,
        bold2: st.bold2,
        size3: st.size3,
        bold3: st.bold3,
        lineGapPt: st.lineGapPt,
        hAlign: st.hAlign,
        vAlign: st.vAlign,
        padMm: st.padMm,
        offsetX: st.offsetX,
        offsetY: st.offsetY,
        showGuideScreen: st.showGuideScreen,
        printBorder: st.printBorder,
      }));
    } catch { /* quota/private mode */ }
  }

  function loadSavedPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const p = JSON.parse(raw) as Partial<LabelState>;
      if (p.code) {
        const tpl = findTemplate(p.code);
        if (tpl) applyTemplate(tpl, false);
      }
      if (typeof p.line1 === 'string') elLine1.value = p.line1;
      if (typeof p.line2 === 'string') elLine2.value = p.line2;
      if (typeof p.prefix === 'string') elPrefix.value = p.prefix;
      if (typeof p.suffix === 'string') elSuffix.value = p.suffix;
      if (typeof p.padDigits === 'number') elPadDigits.value = String(p.padDigits);
      if (typeof p.font === 'string') elFont.value = p.font;
      if (typeof p.size1 === 'number') elSize1.value = String(p.size1);
      if (typeof p.bold1 === 'boolean') elBold1.checked = p.bold1;
      if (typeof p.size2 === 'number') elSize2.value = String(p.size2);
      if (typeof p.bold2 === 'boolean') elBold2.checked = p.bold2;
      if (typeof p.size3 === 'number') elSize3.value = String(p.size3);
      if (typeof p.bold3 === 'boolean') elBold3.checked = p.bold3;
      if (typeof p.lineGapPt === 'number') elLineGapPt.value = String(p.lineGapPt);
      if (p.hAlign) setRadio('hAlign', p.hAlign);
      if (p.vAlign) setRadio('vAlign', p.vAlign);
      if (typeof p.padMm === 'number') elPadMm.value = String(p.padMm);
      if (typeof p.offsetX === 'number') elOffsetX.value = String(p.offsetX);
      if (typeof p.offsetY === 'number') elOffsetY.value = String(p.offsetY);
      if (typeof p.showGuideScreen === 'boolean') elGuideScreen.checked = p.showGuideScreen;
      if (typeof p.printBorder === 'boolean') elPrintBorder.checked = p.printBorder;
    } catch { /* ignore */ }
  }

  function validateRange(st: LabelState): string | null {
    if (st.sequential) {
      if (st.endNum < st.startNum) {
        return 'Bitiş numarası başlangıç numarasından küçük olamaz.';
      }
      const total = (st.endNum - st.startNum + 1) * st.copies;
      if (total > 5000) {
        return `Tek seferde en fazla 5.000 etiket üretilebilir (şu an ${total.toLocaleString('tr-TR')}). Aralığı bölün.`;
      }
    }
    const maxW = st.marginLeft + st.offsetX + st.cols * st.labelW + (st.cols - 1) * st.colGap;
    if (maxW > st.pageW + 3) {
      return `UYARI: Etiket genişliği sayfa genişliğini aşıyor (${maxW.toFixed(1)} mm > ${st.pageW} mm). Kenar boşluğu veya şablonu kontrol edin.`;
    }
    return null;
  }

  function buildItems(st: LabelState): LabelContent[] {
    const items: LabelContent[] = [];
    for (let i = 1; i < st.startSlot; i++) {
      items.push({ l1: '', l2: '', l3: '', numLabel: '', empty: true });
    }
    const l1 = st.line1.trim();
    const l2 = st.line2.trim();
    if (st.sequential) {
      if (st.endNum < st.startNum) return items;
      const count = (st.endNum - st.startNum + 1) * st.copies;
      if (count > 5000) return items;
      for (let n = st.startNum; n <= st.endNum; n++) {
        const numStr = st.padDigits > 0 ? String(n).padStart(st.padDigits, '0') : String(n);
        const l3 = `${st.prefix}${numStr}${st.suffix}`;
        for (let c = 0; c < st.copies; c++) {
          items.push({ l1, l2, l3, numLabel: numStr, empty: false });
        }
      }
    } else {
      const l3 = st.line3Fixed.trim();
      for (let c = 0; c < st.copies; c++) {
        items.push({ l1, l2, l3, numLabel: 'sabit', empty: false });
      }
    }
    return items;
  }

  function toggleSeqMode() {
    const seq = elSeq.checked;
    elSeqFields.hidden = !seq;
    elFixedField.hidden = seq;
  }

  function createSheetDom(st: LabelState, items: LabelContent[], pageIdx: number, mode: 'preview' | 'print'): HTMLElement {
    const perSheet = st.cols * st.rows;
    const sheet = document.createElement('div');
    sheet.className = mode === 'preview' ? 'etiket-sheet etiket-sheet--preview' : 'etiket-sheet etiket-sheet--print';
    if (mode === 'preview') {
      sheet.style.aspectRatio = `${st.pageW} / ${st.pageH}`;
      if (st.showGuideScreen) sheet.classList.add('has-guide');
    } else {
      sheet.style.width = `${st.pageW}mm`;
      sheet.style.height = `${st.pageH}mm`;
      if (st.printBorder) sheet.classList.add('has-border');
    }

    const startX = Math.max(0, st.marginLeft + st.offsetX);
    const startY = Math.max(0, st.marginTop + st.offsetY);
    const vJustify = st.vAlign === 'top' ? 'flex-start' : st.vAlign === 'bottom' ? 'flex-end' : 'center';
    const fontCss = st.font === 'Red Hat Display' ? "'Red Hat Display', Arial, sans-serif" : `'${st.font}', sans-serif`;

    for (let r = 0; r < st.rows; r++) {
      for (let c = 0; c < st.cols; c++) {
        const slotIdx = r * st.cols + c;
        const item = items[pageIdx * perSheet + slotIdx];
        const xMm = startX + c * (st.labelW + st.colGap);
        const yMm = startY + r * (st.labelH + st.rowGap);

        const cell = document.createElement(mode === 'preview' && pageIdx === 0 ? 'button' : 'div');
        if (cell instanceof HTMLButtonElement) {
          cell.type = 'button';
          cell.title = `${slotIdx + 1}. etiket konumundan başlat`;
          cell.setAttribute('aria-label', `${slotIdx + 1}. etiketten başlat`);
          cell.addEventListener('click', () => {
            elStartSlot.value = String(slotIdx + 1);
            render();
            announce(`İlk sayfa başlangıç etiketi ${slotIdx + 1} olarak ayarlandı.`);
          });
        }
        cell.className = 'etiket-cell';
        if (!item || item.empty) cell.classList.add('is-empty');
        if (mode === 'preview') {
          cell.style.left = `${(xMm / st.pageW) * 100}%`;
          cell.style.top = `${(yMm / st.pageH) * 100}%`;
          cell.style.width = `${(st.labelW / st.pageW) * 100}%`;
          cell.style.height = `${(st.labelH / st.pageH) * 100}%`;
          cell.style.padding = `${(st.padMm / st.pageW) * 100}%`;
        } else {
          cell.style.left = `${xMm}mm`;
          cell.style.top = `${yMm}mm`;
          cell.style.width = `${st.labelW}mm`;
          cell.style.height = `${st.labelH}mm`;
          cell.style.padding = `${st.padMm}mm`;
        }
        cell.style.justifyContent = vJustify;
        cell.style.textAlign = st.hAlign;
        cell.style.fontFamily = fontCss;
        cell.style.gap = mode === 'preview'
          ? `${(st.lineGapPt * 0.3528 / st.pageH) * 100}%`
          : `${st.lineGapPt}pt`;

        if (item && !item.empty) {
          // Preview sheet renders proportionally to actual printed A4 width via cqw!
          const addLine = (txt: string, pt: number, bold: boolean, cls: string) => {
            if (!txt) return;
            const span = document.createElement('span');
            span.className = `etiket-satir ${cls}`;
            span.textContent = txt;
            span.style.fontWeight = bold ? '700' : '400';
            if (mode === 'preview') {
              // 1pt = 0.352778mm; relative to sheet width (pageW mm) in container query width units
              span.style.fontSize = `${((pt * 0.352778) / st.pageW) * 100}cqw`;
            } else {
              span.style.fontSize = `${pt}pt`;
            }
            cell.appendChild(span);
          };
          addLine(item.l1, st.size1, st.bold1, 'etiket-satir--1');
          addLine(item.l2, st.size2, st.bold2, 'etiket-satir--2');
          addLine(item.l3, st.size3, st.bold3, 'etiket-satir--3');
        } else if (mode === 'preview') {
          const hint = document.createElement('span');
          hint.className = 'etiket-bos-not';
          hint.textContent = pageIdx === 0 && slotIdx < st.startSlot - 1 ? 'Atlandı' : 'Boş';
          cell.appendChild(hint);
        }

        sheet.appendChild(cell);
      }
    }
    return sheet;
  }

  function render() {
    toggleSeqMode();
    const st = readState();
    const perSheet = st.cols * st.rows;
    elStartSlot.max = String(perSheet);

    const errMsg = validateRange(st);
    const isHardError = Boolean(errMsg && !errMsg.startsWith('UYARI:'));
    if (errMsg) {
      elFormError.textContent = errMsg;
      elFormError.hidden = false;
      elFormError.classList.toggle('is-warn', !isHardError);
    } else {
      elFormError.hidden = true;
      elFormError.textContent = '';
    }

    const items = buildItems(st);
    const realCount = items.filter((x) => !x.empty).length;
    const totalPages = Math.max(1, Math.ceil(items.length / perSheet));
    if (currentPage >= totalPages) currentPage = totalPages - 1;
    if (currentPage < 0) currentPage = 0;

    elPreviewSheet.replaceChildren(createSheetDom(st, items, currentPage, 'preview'));
    elPageLabel.textContent = `Sayfa ${currentPage + 1} / ${totalPages}`;
    elPageJump.max = String(totalPages);
    elPageJump.value = String(currentPage + 1);
    elPrevBtn.disabled = currentPage <= 0;
    elNextBtn.disabled = currentPage >= totalPages - 1;

    const firstReal = items.find((x) => !x.empty);
    const lastReal = [...items].reverse().find((x) => !x.empty);
    const rangeSummary = firstReal && lastReal
      ? (firstReal.l3 === lastReal.l3 ? firstReal.l3 : `${firstReal.l3} – ${lastReal.l3}`)
      : '—';
    elPreviewMeta.textContent = `${perSheet} etiket/sayfa · ${realCount.toLocaleString('tr-TR')} etiket · ${totalPages} sayfa ${st.pageW}×${st.pageH} mm · ${rangeSummary}`;

    elDocxBtn.disabled = isHardError || realCount === 0;
    elPrintBtn.disabled = isHardError || realCount === 0;
    saveState(st);
  }

  async function downloadDocx() {
    const st = readState();
    const errMsg = validateRange(st);
    if (errMsg && !errMsg.startsWith('UYARI:')) {
      elFormError.textContent = errMsg;
      elFormError.hidden = false;
      announce(errMsg);
      return;
    }
    const items = buildItems(st);
    const realCount = items.filter((x) => !x.empty).length;
    if (!realCount) return;

    elDocxBtn.disabled = true;
    const origText = elDocxBtn.textContent;
    elDocxBtn.textContent = 'Word hazırlanıyor…';
    elStatus.textContent = `${realCount.toLocaleString('tr-TR')} etiket için Word (.docx) oluşturuluyor…`;

    try {
      const {
        Document,
        Packer,
        Paragraph,
        TextRun,
        Table,
        TableRow,
        TableCell,
        WidthType,
        HeightRule,
        AlignmentType,
        VerticalAlign,
        BorderStyle,
        TableLayoutType,
        LineRuleType,
        SectionType,
      } = await import('docx');

      const perSheet = st.cols * st.rows;
      const totalPages = Math.ceil(items.length / perSheet);
      const pgW = mmToTwip(st.pageW);
      const pgH = mmToTwip(st.pageH);
      const mTop = mmToTwip(Math.max(0, st.marginTop + st.offsetY));
      const mLeft = mmToTwip(Math.max(0, st.marginLeft + st.offsetX));
      const lw = mmToTwip(st.labelW);
      const lh = mmToTwip(st.labelH);
      const cGap = st.colGap > 0.2 ? mmToTwip(st.colGap) : 0;
      const rGap = st.rowGap > 0.2 ? mmToTwip(st.rowGap) : 0;
      const padTw = mmToTwip(st.padMm);
      const gapPtTw = Math.round(st.lineGapPt * 20);

      const columnWidths: number[] = [];
      for (let c = 0; c < st.cols; c++) {
        columnWidths.push(lw);
        if (cGap > 0 && c < st.cols - 1) columnWidths.push(cGap);
      }
      const totalTableW = columnWidths.reduce((a, b) => a + b, 0);
      // Right margin keeps remaining space without triggering Word auto-shrink wrap
      const mRight = Math.max(0, pgW - mLeft - totalTableW);

      const alignMap = {
        left: AlignmentType.LEFT,
        center: AlignmentType.CENTER,
        right: AlignmentType.RIGHT,
      };
      const vAlignMap = {
        top: VerticalAlign.TOP,
        center: VerticalAlign.CENTER,
        bottom: VerticalAlign.BOTTOM,
      };
      const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
      const guideBorder = { style: BorderStyle.DASHED, size: 4, color: '999999' };
      const cellBorders = st.printBorder
        ? { top: guideBorder, bottom: guideBorder, left: guideBorder, right: guideBorder }
        : { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
      const emptyBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

      // Her yaprak ayrı Word bölümü (NEXT_PAGE) olarak üretilir; böylece tablolar arasında
      // boş paragraf/yükseklik birikmez ve her sayfa birebir marginTop konumundan başlar.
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
        const tblRows: InstanceType<typeof TableRow>[] = [];
        for (let r = 0; r < st.rows; r++) {
          const cells: InstanceType<typeof TableCell>[] = [];
          for (let c = 0; c < st.cols; c++) {
            const item = items[p * perSheet + r * st.cols + c];
            const paras: InstanceType<typeof Paragraph>[] = [];

            if (item && !item.empty) {
              const lines: { text: string; size: number; bold: boolean }[] = [];
              if (item.l1) lines.push({ text: item.l1, size: st.size1, bold: st.bold1 });
              if (item.l2) lines.push({ text: item.l2, size: st.size2, bold: st.bold2 });
              if (item.l3) lines.push({ text: item.l3, size: st.size3, bold: st.bold3 });

              lines.forEach((ln, idx) => {
                paras.push(new Paragraph({
                  alignment: alignMap[st.hAlign],
                  spacing: {
                    before: 0,
                    after: idx < lines.length - 1 ? gapPtTw : 0,
                    line: Math.round(ln.size * 20 * 1.15),
                    lineRule: LineRuleType.AT_LEAST,
                  },
                  children: [
                    new TextRun({
                      text: ln.text,
                      font: st.font === 'Red Hat Display' ? 'Arial' : st.font,
                      size: Math.round(ln.size * 2), // OpenXML half-points
                      bold: ln.bold,
                      color: '000000',
                    }),
                  ],
                }));
              });
            }
            if (!paras.length) {
              paras.push(new Paragraph({
                spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT },
                children: [new TextRun({ text: '', size: 2 })],
              }));
            }

            cells.push(new TableCell({
              width: { size: lw, type: WidthType.DXA },
              verticalAlign: vAlignMap[st.vAlign],
              borders: cellBorders,
              // Word OpenXML'de HeightRule.EXACT satırlarında top/bottom cellMar yüksekliği aşağı kaydırır;
              // yalnız left/right iç boşluk bırakılır (dikey boşluk vAlign + line spacing ile sağlanır).
              margins: { top: 0, bottom: 0, left: padTw, right: padTw },
              children: paras,
            }));

            if (cGap > 0 && c < st.cols - 1) {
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

          if (rGap > 0 && r < st.rows - 1) {
            const gapCells: InstanceType<typeof TableCell>[] = columnWidths.map((cw) => new TableCell({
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
            top: emptyBorders.top,
            bottom: emptyBorders.bottom,
            left: emptyBorders.left,
            right: emptyBorders.right,
            insideHorizontal: emptyBorders.top,
            insideVertical: emptyBorders.left,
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

      const doc = new Document({
        creator: '657.com.tr',
        title: `Etiketler - ${st.code} (${st.prefix}${st.startNum}-${st.endNum})`,
        styles: {
          default: {
            document: {
              // Tabloların arkasındaki zorunlu boş paragrafın sayfa taşırmaması için varsayılan 1pt
              run: { font: st.font === 'Red Hat Display' ? 'Arial' : st.font, size: 2 },
              paragraph: { spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT } },
            },
          },
        },
        sections,
      });

      const blob = await Packer.toBlob(doc);
      const safeCode = st.code.replace(/[^A-Za-z0-9_-]/g, '');
      const rangePart = st.sequential ? `${st.startNum}-${st.endNum}` : 'sabit';
      const fileName = `657-Etiket-${safeCode}-${rangePart}.docx`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);

      aracSonucu(root!, [st.code, st.startNum, st.endNum, realCount, totalPages]);
      const msg = `${fileName} indirildi (${realCount.toLocaleString('tr-TR')} etiket, ${totalPages} sayfa). Yazdırırken ölçeği %100 (Gerçek boyut) seçin.`;
      elStatus.textContent = msg;
      announce(msg);
    } catch (err) {
      const msg = `Word dosyası oluşturulamadı: ${(err as Error).message}`;
      elStatus.textContent = msg;
      announce(msg);
    } finally {
      elDocxBtn.textContent = origText;
      elDocxBtn.disabled = false;
    }
  }

  function printAllSheets() {
    const st = readState();
    const errMsg = validateRange(st);
    if (errMsg && !errMsg.startsWith('UYARI:')) return;
    const items = buildItems(st);
    const realCount = items.filter((x) => !x.empty).length;
    if (!realCount) return;

    const perSheet = st.cols * st.rows;
    const totalPages = Math.ceil(items.length / perSheet);
    if (totalPages > 200 && !window.confirm(`${totalPages} sayfa tarayıcı yazdırma penceresine gönderilecek. Çok büyük işlerde Word (.docx) indirmeniz önerilir. Devam edilsin mi?`)) {
      return;
    }

    document.getElementById('etiket-print-root')?.remove();
    const printRoot = document.createElement('div');
    printRoot.id = 'etiket-print-root';
    printRoot.className = 'etiket-print-root';
    for (let p = 0; p < totalPages; p++) {
      printRoot.appendChild(createSheetDom(st, items, p, 'print'));
    }
    // Dynamic @page size matching custom/A4 sheet
    const pageStyle = document.createElement('style');
    pageStyle.textContent = `@page { size: ${st.pageW}mm ${st.pageH}mm; margin: 0; }`;
    printRoot.appendChild(pageStyle);
    document.body.appendChild(printRoot);
    document.body.setAttribute('data-etiket-yazdir', '1');

    const cleanup = () => {
      document.body.removeAttribute('data-etiket-yazdir');
      document.getElementById('etiket-print-root')?.remove();
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    elStatus.textContent = `Yazdırma ekranı açıldı (${totalPages} sayfa). Kenar boşluklarını "Yok" ve ölçeği "%100" seçin.`;
    aracSonucu(root!, [st.code, st.startNum, st.endNum, realCount, 'print']);
    window.setTimeout(() => window.print(), 60);
  }

  // Wire code search / select / quick chips
  elCodeSearch.addEventListener('change', () => {
    const t = findTemplate(elCodeSearch.value);
    if (t) {
      applyTemplate(t, true);
      currentPage = 0;
      render();
      announce(`${t.displayCode} şablonu yüklendi: ${t.cols}×${t.rows} = ${t.perSheet} etiket/sayfa.`);
    }
  });
  elCodeSearch.addEventListener('input', () => {
    const t = findTemplate(elCodeSearch.value);
    if (t && elCodeSearch.value.trim().toUpperCase() === t.displayCode.toUpperCase()) {
      applyTemplate(t, true);
      currentPage = 0;
      render();
    }
  });

  elTemplateSelect.addEventListener('change', () => {
    const t = findTemplate(elTemplateSelect.value);
    if (t) {
      applyTemplate(t, true);
      currentPage = 0;
      render();
    }
  });

  elQuickChips.forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.quickCode || '';
      const t = findTemplate(code);
      if (t) {
        applyTemplate(t, true);
        currentPage = 0;
        render();
        announce(`${t.displayCode} seçildi.`);
      }
    });
  });

  elPrevBtn.addEventListener('click', () => {
    if (currentPage > 0) { currentPage--; render(); }
  });
  elNextBtn.addEventListener('click', () => {
    currentPage++;
    render();
  });
  elPageJump.addEventListener('change', () => {
    const p = Math.max(1, Math.round(Number(elPageJump.value) || 1));
    currentPage = p - 1;
    render();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    void downloadDocx();
  });
  elPrintBtn.addEventListener('click', printAllSheets);

  elResetBtn.addEventListener('click', () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    const def = findTemplate(tanexData.defaultCode) ?? templates[0];
    applyTemplate(def, false);
    elLine1.value = 'SAKARYA 1. ASLİYE CEZA MAHKEMESİ';
    elLine2.value = '';
    elSeq.checked = true;
    elPrefix.value = '2026/';
    elSuffix.value = '';
    elStartNum.value = '1';
    elEndNum.value = '500';
    elPadDigits.value = '0';
    elCopies.value = '1';
    elStartSlot.value = '1';
    elLine3Fixed.value = '2026/1';
    elFont.value = 'Arial';
    elSize1.value = '12';
    elBold1.checked = true;
    elSize2.value = '11';
    elBold2.checked = false;
    elSize3.value = '18';
    elBold3.checked = true;
    elLineGapPt.value = '3';
    elPadMm.value = '3';
    setRadio('hAlign', 'center');
    setRadio('vAlign', 'center');
    elGuideScreen.checked = true;
    elPrintBorder.checked = false;
    currentPage = 0;
    render();
    elStatus.textContent = 'Varsayılan ayarlara dönüldü (TW-2008 · 8\'li A4).';
  });

  root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select').forEach((el) => {
    if (el === elCodeSearch || el === elTemplateSelect || el === elPageJump) return;
    el.addEventListener('input', () => render());
    el.addEventListener('change', () => render());
  });

  // Boot with TW-2008 (8-label A4) or saved preferences
  const defTpl = findTemplate(tanexData.defaultCode) ?? templates[0];
  applyTemplate(defTpl, false);
  loadSavedPrefs();
  render();
}
