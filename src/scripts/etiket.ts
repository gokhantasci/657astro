import { aracSonucu } from './arac-kullanim';
import {
  FONTS,
  computeTotalLabelCount,
  createPresetDesign,
  defaultTanex,
  formatCounterValue,
  isDesignDynamic,
  makeBarcodeEl,
  makeCounterEl,
  makeImageEl,
  makeQrEl,
  makeShapeEl,
  makeTextEl,
  parseCsvText,
  sanitizeImportedDesign,
  sheetFromTanex,
  templates,
  type BarcodeElement,
  type CounterElement,
  type ImageElement,
  type LabelElement,
  type QrElement,
  type ShapeElement,
  type StudioDesign,
  type TanexTemplate,
  type TextElement,
} from './etiket-types';
import { buildLabelDom } from './etiket-render';
import {
  buildSlotSequence,
  downloadSingleLabelPng,
  downloadTemplateJson,
  exportDocx,
  printAllSheetsVector,
} from './etiket-export';

const STORAGE_ACTIVE = '657-etiket-studio-active-v2';
const STORAGE_LIB = '657-etiket-studio-library-v2';

interface SavedLibraryItem {
  id: string;
  name: string;
  savedAt: string;
  design: StudioDesign;
}

const root = document.querySelector<HTMLElement>('[data-etiket-studio]');
if (root) {
  const byCode = new Map<string, TanexTemplate>();
  for (const t of templates) {
    byCode.set(t.code.toUpperCase(), t);
    byCode.set(t.displayCode.toUpperCase(), t);
  }

  let design: StudioDesign = loadActiveDesign() ?? createPresetDesign('classic', sheetFromTanex(defaultTanex));
  let selectedId: string | null = design.elements[0]?.id ?? null;
  let currentPage = 0;
  let previewSeqIdx = 0;
  let undoStack: string[] = [];
  let redoStack: string[] = [];

  // DOM refs
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const elDesignName = $<HTMLInputElement>('[data-in="designName"]');
  const elCodeSearch = $<HTMLInputElement>('[data-in="codeSearch"]');
  const elTplSelect = $<HTMLSelectElement>('[data-in="templateSelect"]');
  const elTplInfo = $<HTMLElement>('[data-tpl-info]');
  const elTplSource = $<HTMLAnchorElement>('[data-tpl-source]');
  const elQuickChips = [...root.querySelectorAll<HTMLButtonElement>('[data-quick-code]')];
  const elPresetSelect = $<HTMLSelectElement>('[data-in="presetSelect"]');
  const elPresetApply = $<HTMLButtonElement>('[data-act="applyPreset"]');
  const elQuickPresets = [...root.querySelectorAll<HTMLButtonElement>('[data-quick-preset]')];

  // Sheet calibration inputs
  const elPageW = $<HTMLInputElement>('[data-in="pageW"]');
  const elPageH = $<HTMLInputElement>('[data-in="pageH"]');
  const elMarginTop = $<HTMLInputElement>('[data-in="marginTop"]');
  const elMarginLeft = $<HTMLInputElement>('[data-in="marginLeft"]');
  const elCols = $<HTMLInputElement>('[data-in="cols"]');
  const elRows = $<HTMLInputElement>('[data-in="rows"]');
  const elLabelW = $<HTMLInputElement>('[data-in="labelW"]');
  const elLabelH = $<HTMLInputElement>('[data-in="labelH"]');
  const elColGap = $<HTMLInputElement>('[data-in="colGap"]');
  const elRowGap = $<HTMLInputElement>('[data-in="rowGap"]');
  const elOffsetX = $<HTMLInputElement>('[data-in="offsetX"]');
  const elOffsetY = $<HTMLInputElement>('[data-in="offsetY"]');

  // Data mode controls
  const elDataModeRadios = [...root.querySelectorAll<HTMLInputElement>('input[name="dataMode"]')];
  const elSeqBox = $<HTMLElement>('[data-box="sequential"]');
  const elListBox = $<HTMLElement>('[data-box="list"]');
  const elCsvBox = $<HTMLElement>('[data-box="csv"]');
  const elRangeByEnd = $<HTMLInputElement>('[data-in="rangeByEnd"]');
  const elEndNum = $<HTMLInputElement>('[data-in="endNum"]');
  const elTotalLabels = $<HTMLInputElement>('[data-in="totalLabels"]');
  const elEndNumWrap = $<HTMLElement>('[data-wrap="endNum"]');
  const elTotalWrap = $<HTMLElement>('[data-wrap="totalLabels"]');
  const elStartSlot = $<HTMLInputElement>('[data-in="startSlot"]');
  const elListText = $<HTMLTextAreaElement>('[data-in="listText"]');
  const elCsvPaste = $<HTMLTextAreaElement>('[data-in="csvPaste"]');
  const elCsvPickBtn = $<HTMLButtonElement>('[data-act="pickCsvFile"]');
  const elCsvApply = $<HTMLButtonElement>('[data-act="applyCsv"]');
  const elCsvInfo = $<HTMLElement>('[data-csv-info]');

  // Output / View controls
  const elSnapMm = $<HTMLSelectElement>('[data-in="snapMm"]');
  const elGuideScreen = $<HTMLInputElement>('[data-in="showGuideScreen"]');
  const elPrintBorder = $<HTMLInputElement>('[data-in="printBorder"]');
  const elDocxMode = $<HTMLSelectElement>('[data-in="exportDocxMode"]');
  const elExportDpi = $<HTMLSelectElement>('[data-in="exportDpi"]');
  const elUndoBtn = $<HTMLButtonElement>('[data-act="undo"]');
  const elRedoBtn = $<HTMLButtonElement>('[data-act="redo"]');

  // Layers & Canvas & Inspector
  const elLayers = $<HTMLElement>('[data-layers]');
  const elCanvasStage = $<HTMLElement>('[data-designer-stage]');
  const elCanvasLabel = $<HTMLElement>('[data-designer-label]');
  const elSnapLineX = $<HTMLElement>('[data-snap-x]');
  const elSnapLineY = $<HTMLElement>('[data-snap-y]');
  const elDesignerMeta = $<HTMLElement>('[data-designer-meta]');
  const elInspector = $<HTMLElement>('[data-inspector]');
  const elInspectorTitle = $<HTMLElement>('[data-inspector-title]');
  const elLibSelect = $<HTMLSelectElement>('[data-in="libSelect"]');
  const elLibSaveBtn = $<HTMLButtonElement>('[data-act="libSave"]');
  const elLibLoadBtn = $<HTMLButtonElement>('[data-act="libLoad"]');
  const elLibDelBtn = $<HTMLButtonElement>('[data-act="libDel"]');

  // A4 Preview
  const elSheetHost = $<HTMLElement>('[data-preview-sheet]');
  const elPreviewMeta = $<HTMLElement>('[data-preview-meta]');
  const elPageLabel = $<HTMLElement>('[data-page-label]');
  const elPageJump = $<HTMLInputElement>('[data-page-jump]');
  const elPrevBtn = $<HTMLButtonElement>('[data-page-prev]');
  const elNextBtn = $<HTMLButtonElement>('[data-page-next]');
  const elPreviewSeqSlider = $<HTMLInputElement>('[data-in="previewSeq"]');
  const elPreviewSeqLbl = $<HTMLElement>('[data-preview-seq-lbl]');

  // Actions & Status
  const elStatus = $<HTMLElement>('[data-etiket-status]');
  const elDocxBtn = $<HTMLButtonElement>('[data-act="exportDocx"]');
  const elPrintBtn = $<HTMLButtonElement>('[data-act="printAll"]');
  const elPngBtn = $<HTMLButtonElement>('[data-act="exportPng"]');
  const elSaveJsonBtn = $<HTMLButtonElement>('[data-act="exportJson"]');
  const elLoadJsonBtn = $<HTMLButtonElement>('[data-act="importJson"]');

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.className = 'visually-hidden';
  document.body.appendChild(announcer);
  let announceTimer: number | undefined;
  const notify = (msg: string, speak = false) => {
    elStatus.textContent = msg;
    if (speak) {
      window.clearTimeout(announceTimer);
      announcer.textContent = '';
      announceTimer = window.setTimeout(() => { announcer.textContent = msg; }, 200);
    }
  };

  // Transient file picker — avoids global dosya-birak.ts wrapping hidden inputs in giant dropzones
  function pickFile(accept: string, onFile: (file: File) => void) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = accept;
    inp.addEventListener('change', () => {
      const f = inp.files?.[0];
      if (f) onFile(f);
    });
    inp.click();
  }

  function handleImageFile(file: File, replaceId?: string) {
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxSide = 700;
        let w = img.naturalWidth || 300;
        let h = img.naturalHeight || 300;
        if (Math.max(w, h) > maxSide) {
          const r = maxSide / Math.max(w, h);
          w = Math.round(w * r);
          h = Math.round(h * r);
        }
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d')!.drawImage(img, 0, 0, w, h);
        const compressed = cv.toDataURL('image/png');
        pushUndo();
        if (replaceId) {
          const existing = design.elements.find((x) => x.id === replaceId && x.type === 'image') as ImageElement | undefined;
          if (existing) { existing.src = compressed; selectedId = existing.id; renderAll(); notify('Görsel güncellendi.'); return; }
        }
        const sz = Math.min(20, Math.round(design.sheet.labelH * 0.35));
        const ratio = w / Math.max(1, h);
        const iw = ratio >= 1 ? sz : +(sz * ratio).toFixed(1);
        const ih = ratio >= 1 ? +(sz / ratio).toFixed(1) : sz;
        const nel = makeImageEl(compressed, { wMm: iw, hMm: ih, xMm: 5, yMm: 5, name: file.name.slice(0, 22) });
        design.elements.push(nel);
        selectedId = nel.id;
        renderAll();
        notify(`"${file.name}" etikete eklendi.`, true);
      };
      img.onerror = () => notify('Görsel okunamadı (PNG/JPG/WebP/SVG seçin).');
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  }

  function loadActiveDesign(): StudioDesign | null {
    try {
      const raw = localStorage.getItem(STORAGE_ACTIVE);
      if (!raw) return null;
      return sanitizeImportedDesign(JSON.parse(raw));
    } catch { return null; }
  }

  function saveActiveDesign() {
    try {
      localStorage.setItem(STORAGE_ACTIVE, JSON.stringify(design));
    } catch {
      notify('Uyarı: Tarayıcı depolama alanı doldu (çok büyük logo varsa küçültün veya Şablon İndir ile saklayın).');
    }
  }

  function pushUndo() {
    undoStack.push(JSON.stringify(design));
    if (undoStack.length > 40) undoStack.shift();
    redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    elUndoBtn.disabled = undoStack.length === 0;
    elRedoBtn.disabled = redoStack.length === 0;
  }

  function doUndo() {
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(design));
    design = sanitizeImportedDesign(JSON.parse(undoStack.pop()!));
    if (selectedId && !design.elements.some((e) => e.id === selectedId)) selectedId = design.elements[0]?.id ?? null;
    syncAllInputs();
    renderAll();
    updateHistoryButtons();
    notify('Son işlem geri alındı.', true);
  }

  function doRedo() {
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(design));
    design = sanitizeImportedDesign(JSON.parse(redoStack.pop()!));
    if (selectedId && !design.elements.some((e) => e.id === selectedId)) selectedId = design.elements[0]?.id ?? null;
    syncAllInputs();
    renderAll();
    updateHistoryButtons();
    notify('İşlem yinelendi.', true);
  }

  function findTanex(query: string): TanexTemplate | undefined {
    const raw = query.trim().toUpperCase();
    if (!raw) return undefined;
    if (byCode.has(raw)) return byCode.get(raw);
    const head = raw.split(/[\s·]+/)[0];
    if (byCode.has(head)) return byCode.get(head);
    const norm = raw.replace(/\s+/g, '');
    return templates.find((t) => t.displayCode.toUpperCase().replace('-', '') === norm.replace('-', ''));
  }

  function getSelected(): LabelElement | undefined {
    return design.elements.find((e) => e.id === selectedId);
  }

  function snap(val: number): number {
    const s = design.snapMm || 0;
    if (s <= 0) return Math.round(val * 10) / 10;
    return Math.round(val / s) * s;
  }

  function syncSheetInputs() {
    const sh = design.sheet;
    elCodeSearch.value = sh.code;
    const hit = findTanex(sh.code);
    if (hit) {
      elTplSelect.value = hit.code;
      const srcNote = hit.sourceType === 'tanex-docx'
        ? 'Resmî Tanex .docx ölçüsü'
        : 'Katalogdan tahmini ölçü';
      elTplInfo.textContent = `${hit.displayCode} · ${sh.labelW}×${sh.labelH} mm · ${sh.cols}×${sh.rows} = ${sh.cols * sh.rows} etiket/sayfa · ${srcNote}`;
      elTplSource.href = hit.docxUrl;
      elTplSource.textContent = `${hit.displayCode} orijinal Word`;
      elTplSource.hidden = false;
    } else {
      elTplInfo.textContent = `Özel ölçü · ${sh.labelW}×${sh.labelH} mm · ${sh.cols}×${sh.rows} = ${sh.cols * sh.rows} etiket/sayfa`;
      elTplSource.hidden = true;
    }
    elQuickChips.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.quickCode?.toUpperCase() === sh.code.toUpperCase() ? 'true' : 'false');
    });
    elPageW.value = String(sh.pageW);
    elPageH.value = String(sh.pageH);
    elMarginTop.value = String(sh.marginTop);
    elMarginLeft.value = String(sh.marginLeft);
    elCols.value = String(sh.cols);
    elRows.value = String(sh.rows);
    elLabelW.value = String(sh.labelW);
    elLabelH.value = String(sh.labelH);
    elColGap.value = String(sh.colGap);
    elRowGap.value = String(sh.rowGap);
    elOffsetX.value = String(sh.offsetX);
    elOffsetY.value = String(sh.offsetY);
    elStartSlot.max = String(Math.max(1, sh.cols * sh.rows));
  }

  function syncDataInputs() {
    elDesignName.value = design.name;
    elDataModeRadios.forEach((r) => { r.checked = r.value === design.dataMode; });
    elSeqBox.hidden = design.dataMode !== 'sequential';
    elListBox.hidden = design.dataMode !== 'list';
    elCsvBox.hidden = design.dataMode !== 'csv';

    const hasCounter = design.elements.some((e) => e.type === 'counter' && e.visible && e.enabled);
    elRangeByEnd.checked = hasCounter && design.rangeByEnd;
    elRangeByEnd.disabled = !hasCounter;
    elEndNum.value = String(design.endNum);
    elTotalLabels.value = String(design.totalLabels);
    elEndNumWrap.hidden = !(hasCounter && design.rangeByEnd);
    elTotalWrap.hidden = hasCounter && design.rangeByEnd;
    elStartSlot.value = String(design.startSlot);
    elListText.value = design.listText;
    elCsvInfo.textContent = design.csvRows.length
      ? `${design.csvRows.length} satır yüklü · Sütunlar: ${design.csvHeaders.map((h) => `{{${h}}}`).join(', ')}`
      : 'Henüz CSV / Excel yüklenmedi. İlk satır sütun başlığı olmalı.';

    elSnapMm.value = String(design.snapMm);
    elGuideScreen.checked = design.showGuideScreen;
    elPrintBorder.checked = design.printBorder;
    elDocxMode.value = design.exportDocxMode;
    elExportDpi.value = String(design.exportDpi);
  }

  function syncAllInputs() {
    syncSheetInputs();
    syncDataInputs();
    refreshLibrarySelect();
    updateHistoryButtons();
  }

  // Library persistence
  function loadLibrary(): SavedLibraryItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_LIB);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }

  function saveLibrary(items: SavedLibraryItem[]) {
    localStorage.setItem(STORAGE_LIB, JSON.stringify(items));
  }

  function refreshLibrarySelect() {
    const items = loadLibrary();
    elLibSelect.replaceChildren();
    if (!items.length) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Henüz kayıtlı şablon yok';
      elLibSelect.appendChild(opt);
      elLibLoadBtn.disabled = elLibDelBtn.disabled = true;
      return;
    }
    items.forEach((it) => {
      const opt = document.createElement('option');
      opt.value = it.id;
      opt.textContent = `${it.name} (${it.design.sheet.code})`;
      elLibSelect.appendChild(opt);
    });
    elLibLoadBtn.disabled = elLibDelBtn.disabled = false;
  }

  // Layers list
  function typeBadge(t: LabelElement['type']): string {
    return { text: 'METİN', counter: 'SAYAÇ', qr: 'QR', barcode: 'BARKOD', image: 'LOGO', shape: 'ŞEKİL' }[t];
  }

  function renderLayers() {
    elLayers.replaceChildren();
    if (!design.elements.length) {
      const p = document.createElement('p');
      p.className = 'et-hint';
      p.textContent = 'Etikette henüz öğe yok. Yukarıdan metin, sayaç, QR, barkod, logo veya çerçeve ekleyin.';
      elLayers.appendChild(p);
      return;
    }
    // Display top layer first (reverse z-order)
    [...design.elements].reverse().forEach((el) => {
      const row = document.createElement('div');
      row.className = 'et-layer-row' + (el.id === selectedId ? ' is-active' : '');
      const pick = document.createElement('button');
      pick.type = 'button';
      pick.className = 'et-layer-pick';
      const badge = document.createElement('span');
      badge.className = `et-badge et-badge--${el.type}`;
      badge.textContent = typeBadge(el.type);
      const name = document.createElement('span');
      name.className = 'et-layer-name';
      name.textContent = el.name + (el.type === 'counter' && !el.enabled ? ' (sabit)' : '');
      pick.append(badge, name);
      pick.addEventListener('click', () => {
        selectedId = el.id;
        renderDesigner();
        renderLayers();
        renderInspector();
      });

      const mkMini = (lbl: string, title: string, onClick: () => void, pressed?: boolean) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'et-layer-btn';
        b.textContent = lbl;
        b.title = title;
        b.setAttribute('aria-label', `${el.name}: ${title}`);
        if (pressed !== undefined) b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
        b.addEventListener('click', onClick);
        return b;
      };

      const acts = document.createElement('div');
      acts.className = 'et-layer-acts';
      acts.append(
        mkMini(el.visible ? '◉' : '○', el.visible ? 'Gizle' : 'Göster', () => {
          pushUndo(); el.visible = !el.visible; syncDataInputs(); renderAll();
        }, !el.visible),
        mkMini(el.locked ? '🔒' : '🔓', el.locked ? 'Kilidi aç' : 'Kilitle', () => {
          pushUndo(); el.locked = !el.locked; renderAll();
        }, el.locked),
        mkMini('↑', 'Öne al', () => {
          const idx = design.elements.findIndex((x) => x.id === el.id);
          if (idx < design.elements.length - 1) {
            pushUndo();
            [design.elements[idx], design.elements[idx + 1]] = [design.elements[idx + 1], design.elements[idx]];
            renderAll();
          }
        }),
        mkMini('↓', 'Arkaya al', () => {
          const idx = design.elements.findIndex((x) => x.id === el.id);
          if (idx > 0) {
            pushUndo();
            [design.elements[idx], design.elements[idx - 1]] = [design.elements[idx - 1], design.elements[idx]];
            renderAll();
          }
        }),
      );
      row.append(pick, acts);
      elLayers.appendChild(row);
    });
  }

  // Designer Canvas + Pointer Drag/Resize
  function renderDesigner() {
    const { labelW, labelH } = design.sheet;
    const total = Math.max(1, computeTotalLabelCount(design));
    if (previewSeqIdx >= total) previewSeqIdx = Math.max(0, total - 1);

    elCanvasLabel.style.aspectRatio = `${labelW} / ${labelH}`;
    elCanvasLabel.style.maxWidth = labelW >= labelH ? '560px' : `${Math.round(560 * (labelW / labelH))}px`;
    elCanvasLabel.classList.toggle('has-grid', design.snapMm > 0);
    if (design.snapMm > 0) {
      elCanvasLabel.style.setProperty('--grid-x', `${(design.snapMm / labelW) * 100}%`);
      elCanvasLabel.style.setProperty('--grid-y', `${(design.snapMm / labelH) * 100}%`);
    }

    const dom = buildLabelDom(design, previewSeqIdx, total, {
      unitMode: 'cqw',
      showOuterGuide: true,
      selectedId,
      interactive: true,
    });
    dom.style.width = '100%';
    dom.style.height = '100%';
    elCanvasLabel.replaceChildren(dom, elSnapLineX, elSnapLineY);

    elPreviewSeqSlider.max = String(Math.max(1, total));
    elPreviewSeqSlider.value = String(previewSeqIdx + 1);
    elPreviewSeqLbl.textContent = `Örnek #${previewSeqIdx + 1} / ${total}`;

    const sel = getSelected();
    elDesignerMeta.textContent = sel
      ? `${labelW}×${labelH} mm · Seçili: ${sel.name} (X:${sel.xMm.toFixed(1)} Y:${sel.yMm.toFixed(1)} G:${sel.wMm.toFixed(1)} Y:${sel.hMm.toFixed(1)} mm) · Ok tuşlarıyla kaydırın, Shift=0.2mm`
      : `${labelW}×${labelH} mm · Etiket arka planı seçili. Bir öğeye tıklayıp sürükleyin.`;
  }

  let dragState: {
    mode: 'move' | 'resize';
    elId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    rect: DOMRect;
    pushed: boolean;
  } | null = null;

  elCanvasLabel.addEventListener('pointerdown', (e) => {
    const target = e.target as HTMLElement;
    const resizeFor = target.dataset.resizeFor;
    const elNode = target.closest<HTMLElement>('[data-el-id]');
    if (!resizeFor && !elNode) {
      selectedId = null;
      renderDesigner();
      renderLayers();
      renderInspector();
      return;
    }
    const id = resizeFor || elNode!.dataset.elId!;
    const item = design.elements.find((x) => x.id === id);
    if (!item) return;
    selectedId = id;
    renderLayers();
    renderInspector();
    if (item.locked) {
      renderDesigner();
      notify(`${item.name} kilitli — taşımak için kilidi açın.`);
      return;
    }
    dragState = {
      mode: resizeFor ? 'resize' : 'move',
      elId: id,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.xMm,
      origY: item.yMm,
      origW: item.wMm,
      origH: item.hMm,
      rect: elCanvasLabel.getBoundingClientRect(),
      pushed: false,
    };
    elCanvasLabel.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  elCanvasLabel.addEventListener('pointermove', (e) => {
    if (!dragState) return;
    const item = design.elements.find((x) => x.id === dragState!.elId);
    if (!item) return;
    if (!dragState.pushed) { pushUndo(); dragState.pushed = true; }

    const dxMm = ((e.clientX - dragState.startX) / dragState.rect.width) * design.sheet.labelW;
    const dyMm = ((e.clientY - dragState.startY) / dragState.rect.height) * design.sheet.labelH;

    let snapX = false;
    let snapY = false;
    if (dragState.mode === 'move') {
      let nx = snap(dragState.origX + dxMm);
      let ny = snap(dragState.origY + dyMm);
      // Smart center snap (±1.2 mm)
      const cx = nx + item.wMm / 2;
      const cy = ny + item.hMm / 2;
      if (Math.abs(cx - design.sheet.labelW / 2) < 1.2) {
        nx = (design.sheet.labelW - item.wMm) / 2;
        snapX = true;
      }
      if (Math.abs(cy - design.sheet.labelH / 2) < 1.2) {
        ny = (design.sheet.labelH - item.hMm) / 2;
        snapY = true;
      }
      item.xMm = Math.round(nx * 10) / 10;
      item.yMm = Math.round(ny * 10) / 10;
    } else {
      item.wMm = Math.max(4, Math.round(snap(dragState.origW + dxMm) * 10) / 10);
      item.hMm = Math.max(2, Math.round(snap(dragState.origH + dyMm) * 10) / 10);
    }

    elSnapLineX.hidden = !snapX;
    elSnapLineY.hidden = !snapY;
    renderDesigner();
    renderA4Preview();
    syncInspectorGeometry();
    saveActiveDesign();
  });

  elCanvasLabel.addEventListener('pointerup', (e) => {
    if (!dragState) return;
    try { elCanvasLabel.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    dragState = null;
    elSnapLineX.hidden = true;
    elSnapLineY.hidden = true;
  });

  // Keyboard shortcuts when canvas or stage focused
  elCanvasStage.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); doUndo(); return; }
    if ((mod && e.key.toLowerCase() === 'y') || (mod && e.shiftKey && e.key.toLowerCase() === 'z')) { e.preventDefault(); doRedo(); return; }
    const sel = getSelected();
    if (!sel) return;
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelected(); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelected(); return; }
    if (sel.locked) return;
    const step = e.shiftKey ? 0.2 : (design.snapMm > 0 ? design.snapMm : 1);
    let moved = true;
    if (e.key === 'ArrowLeft') sel.xMm = +(sel.xMm - step).toFixed(1);
    else if (e.key === 'ArrowRight') sel.xMm = +(sel.xMm + step).toFixed(1);
    else if (e.key === 'ArrowUp') sel.yMm = +(sel.yMm - step).toFixed(1);
    else if (e.key === 'ArrowDown') sel.yMm = +(sel.yMm + step).toFixed(1);
    else moved = false;
    if (moved) {
      e.preventDefault();
      renderDesigner();
      renderA4Preview();
      syncInspectorGeometry();
      saveActiveDesign();
    }
  });

  function duplicateSelected() {
    const sel = getSelected();
    if (!sel) return;
    pushUndo();
    const copy = JSON.parse(JSON.stringify(sel)) as LabelElement;
    copy.id = `${copy.type}_${Math.random().toString(36).slice(2, 7)}`;
    copy.name = `${copy.name} (kopya)`;
    copy.xMm = +(copy.xMm + 3).toFixed(1);
    copy.yMm = +(copy.yMm + 3).toFixed(1);
    if (copy.type === 'counter') {
      const nextNum = design.elements.filter((x) => x.type === 'counter').length + 1;
      copy.key = `sayac_${nextNum}`;
    }
    design.elements.push(copy);
    selectedId = copy.id;
    syncDataInputs();
    renderAll();
    notify('Öğe kopyalandı.');
  }

  function deleteSelected() {
    const sel = getSelected();
    if (!sel) return;
    pushUndo();
    design.elements = design.elements.filter((e) => e.id !== sel.id);
    selectedId = design.elements[design.elements.length - 1]?.id ?? null;
    syncDataInputs();
    renderAll();
    notify(`${sel.name} silindi.`);
  }

  function syncInspectorGeometry() {
    const sel = getSelected();
    if (!sel) return;
    const set = (k: string, v: number) => {
      const inp = elInspector.querySelector<HTMLInputElement>(`[data-prop="${k}"]`);
      if (inp && document.activeElement !== inp) inp.value = String(v);
    };
    set('xMm', sel.xMm);
    set('yMm', sel.yMm);
    set('wMm', sel.wMm);
    set('hMm', sel.hMm);
  }

  // Inspector builder (safe DOM construction — zero innerHTML XSS)
  function mkField(labelTxt: string, input: HTMLElement, full = false): HTMLElement {
    const wrap = document.createElement('label');
    wrap.className = 'et-field' + (full ? ' et-field--full' : '');
    const sp = document.createElement('span');
    sp.textContent = labelTxt;
    wrap.append(sp, input);
    return wrap;
  }

  function mkText(prop: string, val: string, onChange: (v: string) => void, placeholder = ''): HTMLInputElement {
    const i = document.createElement('input');
    i.type = 'text';
    i.value = val;
    i.placeholder = placeholder;
    i.dataset.prop = prop;
    i.addEventListener('input', () => { onChange(i.value); afterPropChange(false); });
    return i;
  }

  function mkTextarea(prop: string, val: string, onChange: (v: string) => void, rows = 2): HTMLTextAreaElement {
    const ta = document.createElement('textarea');
    ta.rows = rows;
    ta.value = val;
    ta.dataset.prop = prop;
    ta.addEventListener('input', () => { onChange(ta.value); afterPropChange(false); });
    return ta;
  }

  function mkNum(prop: string, val: number, step: number, min: number | null, max: number | null, onChange: (v: number) => void): HTMLInputElement {
    const i = document.createElement('input');
    i.type = 'number';
    i.step = String(step);
    if (min !== null) i.min = String(min);
    if (max !== null) i.max = String(max);
    i.value = String(val);
    i.dataset.prop = prop;
    i.addEventListener('input', () => {
      const n = Number(i.value.replace(',', '.'));
      if (Number.isFinite(n)) { onChange(n); afterPropChange(false); }
    });
    return i;
  }

  function mkColor(prop: string, val: string, allowTransparent: boolean, onChange: (v: string) => void): HTMLElement {
    const box = document.createElement('div');
    box.className = 'et-color-row';
    const c = document.createElement('input');
    c.type = 'color';
    c.value = /^#[0-9a-f]{6}$/i.test(val) ? val : '#000000';
    c.dataset.prop = prop;
    c.addEventListener('input', () => { onChange(c.value); afterPropChange(false); });
    box.appendChild(c);
    if (allowTransparent) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'et-mini-btn';
      btn.textContent = val ? 'Şeffaf' : 'Renkli';
      btn.addEventListener('click', () => {
        pushUndo();
        const next = val ? '' : '#ffffff';
        onChange(next);
        renderInspector();
        afterPropChange(false);
      });
      box.appendChild(btn);
    }
    return box;
  }

  function mkSelect(prop: string, val: string, opts: { v: string; l: string }[], onChange: (v: string) => void): HTMLSelectElement {
    const s = document.createElement('select');
    s.dataset.prop = prop;
    opts.forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o.v;
      opt.textContent = o.l;
      if (o.v === val) opt.selected = true;
      s.appendChild(opt);
    });
    s.addEventListener('change', () => { pushUndo(); onChange(s.value); afterPropChange(true); });
    return s;
  }

  function mkChk(labelTxt: string, checked: boolean, onChange: (v: boolean) => void): HTMLElement {
    const lbl = document.createElement('label');
    lbl.className = 'et-inline-chk';
    const i = document.createElement('input');
    i.type = 'checkbox';
    i.checked = checked;
    i.addEventListener('change', () => { pushUndo(); onChange(i.checked); afterPropChange(true); });
    lbl.append(i, document.createTextNode(' ' + labelTxt));
    return lbl;
  }

  function afterPropChange(syncData: boolean) {
    if (syncData) syncDataInputs();
    renderDesigner();
    renderLayers();
    renderA4Preview();
    saveActiveDesign();
  }

  function renderInspector() {
    elInspector.replaceChildren();
    const sel = getSelected();

    // Label background / outer frame inspector when nothing selected
    if (!sel) {
      elInspectorTitle.textContent = 'Etiket Arka Planı ve Çerçevesi';
      const grid = document.createElement('div');
      grid.className = 'et-prop-grid';
      const ls = design.labelStyle;
      grid.append(
        mkField('Arka Plan Rengi', mkColor('lBg', ls.bgColor, false, (v) => { ls.bgColor = v; })),
        mkField('Köşe Yuvarlama (mm)', mkNum('lRad', ls.borderRadiusMm, 0.5, 0, 20, (v) => { ls.borderRadiusMm = v; })),
        mkField('Dış Çerçeve Stili', mkSelect('lBStyle', ls.borderStyle, [
          { v: 'none', l: 'Yok' }, { v: 'solid', l: 'Düz Çizgi' }, { v: 'dashed', l: 'Kesikli' }, { v: 'dotted', l: 'Noktalı' }, { v: 'double', l: 'Çift Çizgi' },
        ], (v) => { ls.borderStyle = v as typeof ls.borderStyle; })),
        mkField('Çerçeve Kalınlığı (pt)', mkNum('lBW', ls.borderWidthPt, 0.5, 0, 12, (v) => { ls.borderWidthPt = v; })),
        mkField('Çerçeve Rengi', mkColor('lBCol', ls.borderColor, false, (v) => { ls.borderColor = v; }), true),
      );
      const hint = document.createElement('p');
      hint.className = 'et-hint';
      hint.textContent = 'İpucu: Bir öğeyi düzenlemek için tuvalden veya Katmanlar listesinden seçin.';
      elInspector.append(grid, hint);
      return;
    }

    elInspectorTitle.textContent = `${typeBadge(sel.type)} · ${sel.name}`;

    // Quick align + duplicate + delete bar
    const qbar = document.createElement('div');
    qbar.className = 'et-qbar';
    const mkQ = (txt: string, title: string, fn: () => void, danger = false) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'et-mini-btn' + (danger ? ' is-danger' : '');
      b.textContent = txt;
      b.title = title;
      b.addEventListener('click', fn);
      return b;
    };
    const sh = design.sheet;
    qbar.append(
      mkQ('◧', 'Sola yasla', () => { pushUndo(); sel.xMm = 2; afterPropChange(false); syncInspectorGeometry(); }),
      mkQ('◫', 'Yatay ortala', () => { pushUndo(); sel.xMm = +((sh.labelW - sel.wMm) / 2).toFixed(1); afterPropChange(false); syncInspectorGeometry(); }),
      mkQ('◨', 'Sağa yasla', () => { pushUndo(); sel.xMm = +(sh.labelW - sel.wMm - 2).toFixed(1); afterPropChange(false); syncInspectorGeometry(); }),
      mkQ('⬒', 'Üste yasla', () => { pushUndo(); sel.yMm = 2; afterPropChange(false); syncInspectorGeometry(); }),
      mkQ('⬓', 'Dikey ortala', () => { pushUndo(); sel.yMm = +((sh.labelH - sel.hMm) / 2).toFixed(1); afterPropChange(false); syncInspectorGeometry(); }),
      mkQ('Tam', 'Tam genişliğe yay', () => { pushUndo(); sel.xMm = 3; sel.wMm = +(sh.labelW - 6).toFixed(1); afterPropChange(false); syncInspectorGeometry(); }),
      mkQ('Kopyala', 'Çoğalt (Ctrl+D)', duplicateSelected),
      mkQ('Sil', 'Öğeyi sil (Delete)', deleteSelected, true),
    );
    elInspector.appendChild(qbar);

    // Common geometry
    const gCommon = document.createElement('div');
    gCommon.className = 'et-prop-grid';
    gCommon.append(
      mkField('Öğe Adı', mkText('name', sel.name, (v) => { sel.name = v; }), true),
      mkField('X (mm)', mkNum('xMm', sel.xMm, 0.5, -50, 300, (v) => { sel.xMm = v; })),
      mkField('Y (mm)', mkNum('yMm', sel.yMm, 0.5, -50, 300, (v) => { sel.yMm = v; })),
      mkField('Genişlik (mm)', mkNum('wMm', sel.wMm, 0.5, 2, 300, (v) => { sel.wMm = v; })),
      mkField('Yükseklik (mm)', mkNum('hMm', sel.hMm, 0.5, 1, 300, (v) => { sel.hMm = v; })),
      mkField('Döndürme', mkSelect('rot', String(sel.rotation || 0), [
        { v: '0', l: '0° (Yatay)' }, { v: '90', l: '90° (Sırt - Dikey)' }, { v: '180', l: '180° (Ters)' }, { v: '270', l: '270° (Ters Dikey)' },
      ], (v) => { sel.rotation = Number(v); })),
      mkField('Saydamlık', mkNum('op', sel.opacity ?? 1, 0.1, 0.1, 1, (v) => { sel.opacity = Math.max(0.1, Math.min(1, v)); })),
    );
    elInspector.appendChild(gCommon);

    const tokenHintText = 'Kullanılabilir dinamik etiketler: {{sayac_1}}, {{metin_1}}, {{sira}}, {{toplam}}, {{tarih}}, {{yil}}, {{satir}}'
      + (design.csvHeaders.length ? ', ' + design.csvHeaders.map((h) => `{{${h}}}`).join(', ') : '');

    if (sel.type === 'counter') {
      const ce = sel as CounterElement;
      const gCnt = document.createElement('fieldset');
      gCnt.className = 'et-sub-fs';
      const lg = document.createElement('legend');
      lg.textContent = 'Sayaç / Artırma Kuralı';
      gCnt.appendChild(lg);
      gCnt.appendChild(mkChk('Bu alanı oluştururken artır (kapalıysa sabit kalır)', ce.enabled, (v) => { ce.enabled = v; }));
      const gg = document.createElement('div');
      gg.className = 'et-prop-grid';
      gg.append(
        mkField('Önek', mkText('prefix', ce.prefix, (v) => { ce.prefix = v; }, '2026/')),
        mkField('Sonek', mkText('suffix', ce.suffix, (v) => { ce.suffix = v; }, ' E.')),
        mkField('Başlangıç No', mkNum('start', ce.start, 1, -999999, 9999999, (v) => { ce.start = Math.round(v); })),
        mkField('Artış Şekli', mkSelect('stepMode', ce.stepMode, [
          { v: 'step', l: 'Özel adım (1, 2, 5...)' },
          { v: 'odd', l: 'Yalnız TEK (1, 3, 5...)' },
          { v: 'even', l: 'Yalnız ÇİFT (2, 4, 6...)' },
        ], (v) => { ce.stepMode = v as CounterElement['stepMode']; renderInspector(); })),
        ...(ce.stepMode === 'step' ? [mkField('Artış Adımı', mkNum('step', ce.step, 1, -1000, 1000, (v) => { ce.step = v === 0 ? 1 : Math.round(v); }))] : []),
        mkField('Sıfır Dolgu', mkSelect('padDigits', String(ce.padDigits), [
          { v: '0', l: 'Yok (1)' }, { v: '2', l: '2 hane (01)' }, { v: '3', l: '3 hane (001)' }, { v: '4', l: '4 hane (0001)' }, { v: '5', l: '5 hane (00001)' }, { v: '6', l: '6 hane (000001)' },
        ], (v) => { ce.padDigits = Number(v); })),
        mkField('Aynı Sayıdan Kopya', mkNum('rep', ce.repeatEach, 1, 1, 100, (v) => { ce.repeatEach = Math.max(1, Math.round(v)); })),
        mkField('Biçim', mkSelect('fmt', ce.format, [
          { v: 'normal', l: 'Normal (1234)' }, { v: 'tr_group', l: 'Noktalı (1.234)' }, { v: 'alpha_upper', l: 'Harf (A, B, C...)' },
        ], (v) => { ce.format = v as CounterElement['format']; })),
        mkField('Değişken Adı (QR için)', mkText('key', ce.key, (v) => { ce.key = v.replace(/\s+/g, '_'); }, 'sayac_1')),
      );
      const sample = document.createElement('p');
      sample.className = 'et-hint';
      sample.textContent = `İlk 5 değer: ${[0, 1, 2, 3, 4].map((i) => formatCounterValue(ce, i)).join(', ')}`;
      gCnt.append(gg, sample);
      elInspector.appendChild(gCnt);
    }

    if (sel.type === 'text' || sel.type === 'counter') {
      const te = sel as TextElement | CounterElement;
      const gTxt = document.createElement('fieldset');
      gTxt.className = 'et-sub-fs';
      const lg = document.createElement('legend');
      lg.textContent = 'Yazı Tipi, Renk ve Kutu';
      gTxt.appendChild(lg);

      if (sel.type === 'text') {
        const tx = sel as TextElement;
        gTxt.appendChild(mkField('Metin (çok satır + {{değişken}} destekli)', mkTextarea('text', tx.text, (v) => { tx.text = v; }, 3), true));
        const th = document.createElement('p');
        th.className = 'et-hint';
        th.textContent = tokenHintText;
        gTxt.appendChild(th);
        gTxt.appendChild(mkChk('Türkçe BÜYÜK HARF', tx.uppercaseTr, (v) => { tx.uppercaseTr = v; }));
      }

      const gg = document.createElement('div');
      gg.className = 'et-prop-grid';
      gg.append(
        mkField('Yazı Tipi', mkSelect('font', te.font, FONTS.map((f) => ({ v: f, l: f })), (v) => { te.font = v; }), true),
        mkField('Boyut (pt)', mkNum('fontSizePt', te.fontSizePt, 0.5, 4, 96, (v) => { te.fontSizePt = v; })),
        mkField('Yatay Hiza', mkSelect('hAlign', te.hAlign, [
          { v: 'left', l: 'Sol' }, { v: 'center', l: 'Orta' }, { v: 'right', l: 'Sağ' },
        ], (v) => { te.hAlign = v as typeof te.hAlign; })),
        mkField('Dikey Hiza', mkSelect('vAlign', te.vAlign, [
          { v: 'top', l: 'Üst' }, { v: 'center', l: 'Orta' }, { v: 'bottom', l: 'Alt' },
        ], (v) => { te.vAlign = v as typeof te.vAlign; })),
        mkField('İç Boşluk (mm)', mkNum('padMm', te.padMm, 0.5, 0, 15, (v) => { te.padMm = v; })),
        mkField('Yazı Rengi', mkColor('color', te.color, false, (v) => { te.color = v; })),
        mkField('Arka Plan', mkColor('bgColor', te.bgColor, true, (v) => { te.bgColor = v; })),
        mkField('Çerçeve Stili', mkSelect('stStyle', te.strokeStyle, [
          { v: 'none', l: 'Yok' }, { v: 'solid', l: 'Düz' }, { v: 'dashed', l: 'Kesikli' }, { v: 'dotted', l: 'Noktalı' },
        ], (v) => { te.strokeStyle = v as typeof te.strokeStyle; })),
        mkField('Çerçeve (pt)', mkNum('stW', te.strokeWidthPt, 0.5, 0, 10, (v) => { te.strokeWidthPt = v; })),
        mkField('Çerçeve Rengi', mkColor('stCol', te.strokeColor, false, (v) => { te.strokeColor = v; })),
        mkField('Köşe (mm)', mkNum('bRad', te.borderRadiusMm, 0.5, 0, 20, (v) => { te.borderRadiusMm = v; })),
      );
      const flags = document.createElement('div');
      flags.className = 'et-flags';
      flags.append(
        mkChk('Kalın', te.bold, (v) => { te.bold = v; }),
        mkChk('İtalik', te.italic, (v) => { te.italic = v; }),
        mkChk('Altı çizili', te.underline, (v) => { te.underline = v; }),
      );
      gTxt.append(gg, flags);
      elInspector.appendChild(gTxt);
    }

    if (sel.type === 'qr') {
      const qe = sel as QrElement;
      const gQr = document.createElement('fieldset');
      gQr.className = 'et-sub-fs';
      const lg = document.createElement('legend');
      lg.textContent = 'QR Kod İçeriği ve Stili';
      gQr.appendChild(lg);
      gQr.appendChild(mkField('Veri Kaynağı (sabit veya {{alan}})', mkTextarea('dataTemplate', qe.dataTemplate, (v) => { qe.dataTemplate = v; }, 2), true));
      const th = document.createElement('p'); th.className = 'et-hint'; th.textContent = tokenHintText; gQr.appendChild(th);
      const gg = document.createElement('div'); gg.className = 'et-prop-grid';
      gg.append(
        mkField('Hata Düzeltme', mkSelect('ecc', qe.ecc, [
          { v: 'L', l: 'L (%7)' }, { v: 'M', l: 'M (%15)' }, { v: 'Q', l: 'Q (%25)' }, { v: 'H', l: 'H (%30)' },
        ], (v) => { qe.ecc = v as QrElement['ecc']; })),
        mkField('QR Rengi', mkColor('fgColor', qe.fgColor, false, (v) => { qe.fgColor = v; })),
        mkField('Zemin Rengi', mkColor('bgColor', qe.bgColor, true, (v) => { qe.bgColor = v; })),
      );
      gQr.appendChild(gg);
      elInspector.appendChild(gQr);
    }

    if (sel.type === 'barcode') {
      const be = sel as BarcodeElement;
      const gBar = document.createElement('fieldset');
      gBar.className = 'et-sub-fs';
      const lg = document.createElement('legend');
      lg.textContent = 'Barkod İçeriği ve Türü';
      gBar.appendChild(lg);
      gBar.appendChild(mkField('Veri Kaynağı (sabit veya {{alan}})', mkText('dataTemplate', be.dataTemplate, (v) => { be.dataTemplate = v; }, '{{sayac_1}}'), true));
      const th = document.createElement('p'); th.className = 'et-hint'; th.textContent = tokenHintText; gBar.appendChild(th);
      const gg = document.createElement('div'); gg.className = 'et-prop-grid';
      gg.append(
        mkField('Barkod Türü', mkSelect('symbology', be.symbology, [
          { v: 'code128', l: 'Code 128 (En uyumlu)' },
          { v: 'code39', l: 'Code 39' },
          { v: 'ean13', l: 'EAN-13 (12-13 rakam)' },
          { v: 'itf14', l: 'ITF-14 (Koli)' },
          { v: 'datamatrix', l: 'DataMatrix (2D)' },
          { v: 'pdf417', l: 'PDF417 (2D)' },
        ], (v) => { be.symbology = v as BarcodeElement['symbology']; })),
        mkField('Çizgi Rengi', mkColor('fgColor', be.fgColor, false, (v) => { be.fgColor = v; })),
        mkField('Zemin Rengi', mkColor('bgColor', be.bgColor, true, (v) => { be.bgColor = v; })),
      );
      gBar.append(gg, mkChk('Barkod altında metni göster', be.includeText, (v) => { be.includeText = v; }));
      elInspector.appendChild(gBar);
    }

    if (sel.type === 'shape') {
      const se = sel as ShapeElement;
      const gSh = document.createElement('fieldset');
      gSh.className = 'et-sub-fs';
      const lg = document.createElement('legend');
      lg.textContent = 'Şekil / Çerçeve Özellikleri';
      gSh.appendChild(lg);
      const gg = document.createElement('div'); gg.className = 'et-prop-grid';
      gg.append(
        mkField('Tür', mkSelect('shapeKind', se.shapeKind, [
          { v: 'rect', l: 'Kutu / Çerçeve' }, { v: 'line', l: 'Yatay Çizgi' }, { v: 'ellipse', l: 'Oval / Rozet' },
        ], (v) => { se.shapeKind = v as ShapeElement['shapeKind']; })),
        mkField('Çizgi Stili', mkSelect('stStyle', se.strokeStyle, [
          { v: 'solid', l: 'Düz' }, { v: 'dashed', l: 'Kesikli' }, { v: 'dotted', l: 'Noktalı' }, { v: 'double', l: 'Çift Çizgi' }, { v: 'none', l: 'Yok' },
        ], (v) => { se.strokeStyle = v as ShapeElement['strokeStyle']; })),
        mkField('Çizgi Kalınlığı (pt)', mkNum('stW', se.strokeWidthPt, 0.5, 0, 16, (v) => { se.strokeWidthPt = v; })),
        mkField('Köşe (mm)', mkNum('bRad', se.borderRadiusMm, 0.5, 0, 30, (v) => { se.borderRadiusMm = v; })),
        mkField('Çizgi Rengi', mkColor('stCol', se.strokeColor, false, (v) => { se.strokeColor = v; })),
        mkField('Dolgu Rengi', mkColor('fillCol', se.fillColor, true, (v) => { se.fillColor = v; })),
      );
      gSh.appendChild(gg);
      elInspector.appendChild(gSh);
    }

    if (sel.type === 'image') {
      const ie = sel as ImageElement;
      const gIm = document.createElement('fieldset');
      gIm.className = 'et-sub-fs';
      const lg = document.createElement('legend');
      lg.textContent = 'Logo / Görsel';
      gIm.appendChild(lg);
      const gg = document.createElement('div'); gg.className = 'et-prop-grid';
      gg.append(
        mkField('Sığdırma', mkSelect('fit', ie.fit, [
          { v: 'contain', l: 'Orantıyı Koru (Sığdır)' }, { v: 'cover', l: 'Alanı Doldur (Kırp)' },
        ], (v) => { ie.fit = v as ImageElement['fit']; })),
        mkField('Köşe (mm)', mkNum('bRad', ie.borderRadiusMm, 0.5, 0, 30, (v) => { ie.borderRadiusMm = v; })),
      );
      const btnRep = document.createElement('button');
      btnRep.type = 'button';
      btnRep.className = 'btn btn--quiet btn--sm';
      btnRep.textContent = 'Görseli Değiştir';
      btnRep.addEventListener('click', () => pickFile('image/png,image/jpeg,image/webp,image/svg+xml', (f) => handleImageFile(f, ie.id)));
      gIm.append(gg, btnRep);
      elInspector.appendChild(gIm);
    }
  }

  // A4 Sheet Preview
  function renderA4Preview() {
    const sh = design.sheet;
    const perSheet = Math.max(1, sh.cols * sh.rows);
    const total = computeTotalLabelCount(design);
    const slots = buildSlotSequence(design);
    const totalPages = Math.max(1, Math.ceil(slots.length / perSheet));
    if (currentPage >= totalPages) currentPage = totalPages - 1;
    if (currentPage < 0) currentPage = 0;

    const sheetEl = document.createElement('div');
    sheetEl.className = 'et-a4-preview';
    sheetEl.style.aspectRatio = `${sh.pageW} / ${sh.pageH}`;
    const startX = Math.max(0, sh.marginLeft + sh.offsetX);
    const startY = Math.max(0, sh.marginTop + sh.offsetY);

    for (let r = 0; r < sh.rows; r++) {
      for (let c = 0; c < sh.cols; c++) {
        const slotIdx = r * sh.cols + c;
        const seqIdx = slots[currentPage * perSheet + slotIdx];
        const isSkipped = currentPage === 0 && slotIdx < design.startSlot - 1;
        const wrap = document.createElement(currentPage === 0 ? 'button' : 'div');
        wrap.className = 'et-a4-slot';
        if (wrap instanceof HTMLButtonElement) {
          wrap.type = 'button';
          wrap.title = `${slotIdx + 1}. etiketten başlat`;
          wrap.addEventListener('click', () => {
            pushUndo();
            design.startSlot = slotIdx + 1;
            syncDataInputs();
            renderA4Preview();
            saveActiveDesign();
            notify(`İlk sayfa başlangıç etiketi ${slotIdx + 1} olarak ayarlandı.`, true);
          });
        }
        wrap.style.left = `${((startX + c * (sh.labelW + sh.colGap)) / sh.pageW) * 100}%`;
        wrap.style.top = `${((startY + r * (sh.labelH + sh.rowGap)) / sh.pageH) * 100}%`;
        wrap.style.width = `${(sh.labelW / sh.pageW) * 100}%`;
        wrap.style.height = `${(sh.labelH / sh.pageH) * 100}%`;

        const inner = buildLabelDom(design, seqIdx ?? null, Math.max(1, total), {
          unitMode: 'cqw',
          showOuterGuide: design.showGuideScreen,
          isSkipped,
        });
        inner.style.width = '100%';
        inner.style.height = '100%';
        wrap.appendChild(inner);
        sheetEl.appendChild(wrap);
      }
    }

    elSheetHost.replaceChildren(sheetEl);
    elPageLabel.textContent = `Sayfa ${currentPage + 1} / ${totalPages}`;
    elPageJump.max = String(totalPages);
    elPageJump.value = String(currentPage + 1);
    elPrevBtn.disabled = currentPage <= 0;
    elNextBtn.disabled = currentPage >= totalPages - 1;

    const dynTxt = isDesignDynamic(design) ? 'Dinamik / sıralı' : 'Sabit (tüm kopyalar aynı)';
    elPreviewMeta.textContent = `${perSheet} etiket/sayfa · ${total.toLocaleString('tr-TR')} etiket · ${totalPages} sayfa ${sh.pageW}×${sh.pageH} mm · ${dynTxt}`;
    elDocxBtn.disabled = elPrintBtn.disabled = total <= 0;
  }

  function renderAll() {
    renderLayers();
    renderDesigner();
    renderInspector();
    renderA4Preview();
    saveActiveDesign();
  }

  // Add-element buttons
  root.querySelectorAll<HTMLButtonElement>('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.add!;
      if (kind === 'image') {
        pickFile('image/png,image/jpeg,image/webp,image/svg+xml', (f) => handleImageFile(f));
        return;
      }
      pushUndo();
      const { labelW, labelH } = design.sheet;
      let newEl: LabelElement;
      if (kind === 'text') {
        newEl = makeTextEl({ wMm: +(labelW - 10).toFixed(1), xMm: 5, yMm: 6, hMm: 14 });
      } else if (kind === 'counter') {
        const n = design.elements.filter((x) => x.type === 'counter').length + 1;
        newEl = makeCounterEl({ wMm: +(labelW - 10).toFixed(1), xMm: 5, yMm: +(labelH / 2 - 10).toFixed(1), hMm: 20 }, n);
      } else if (kind === 'qr') {
        const sz = Math.min(22, Math.max(12, Math.round(labelH * 0.34)));
        newEl = makeQrEl({ wMm: sz, hMm: sz, xMm: +(labelW - sz - 5).toFixed(1), yMm: +(labelH - sz - 5).toFixed(1) });
      } else if (kind === 'barcode') {
        newEl = makeBarcodeEl({ wMm: +(labelW * 0.72).toFixed(1), hMm: Math.max(12, Math.round(labelH * 0.25)), xMm: +(labelW * 0.14).toFixed(1), yMm: +(labelH - 18).toFixed(1) });
      } else if (kind === 'frame') {
        newEl = makeShapeEl({ xMm: 2.5, yMm: 2.5, wMm: +(labelW - 5).toFixed(1), hMm: +(labelH - 5).toFixed(1), shapeKind: 'rect' });
        design.elements.unshift(newEl);
        selectedId = newEl.id;
        syncDataInputs();
        renderAll();
        notify('Çerçeve arka plana eklendi.');
        return;
      } else {
        newEl = makeShapeEl({ name: 'Ayırıcı Çizgi', xMm: 5, yMm: +(labelH / 2).toFixed(1), wMm: +(labelW - 10).toFixed(1), hMm: 2, shapeKind: 'line', strokeWidthPt: 1 });
      }
      design.elements.push(newEl);
      selectedId = newEl.id;
      syncDataInputs();
      renderAll();
      notify(`${newEl.name} eklendi — tuvalde sürükleyerek konumlandırın.`, true);
    });
  });

  // (imageUpload handled dynamically via pickFile/handleImageFile)

  // Template / Sheet wiring
  const applyTanex = (t: TanexTemplate) => {
    pushUndo();
    design.sheet = sheetFromTanex(t, design.sheet.offsetX, design.sheet.offsetY);
    currentPage = 0;
    syncSheetInputs();
    renderAll();
    notify(`${t.displayCode} şablonu uygulandı (${t.labelW}×${t.labelH} mm, ${t.perSheet}'li).`, true);
  };

  elCodeSearch.addEventListener('change', () => { const t = findTanex(elCodeSearch.value); if (t) applyTanex(t); });
  elTplSelect.addEventListener('change', () => { const t = findTanex(elTplSelect.value); if (t) applyTanex(t); });
  elQuickChips.forEach((b) => b.addEventListener('click', () => { const t = findTanex(b.dataset.quickCode || ''); if (t) applyTanex(t); }));

  const loadPresetById = (id: string) => {
    pushUndo();
    design = createPresetDesign(id, design.sheet);
    selectedId = design.elements[0]?.id ?? null;
    currentPage = 0;
    previewSeqIdx = 0;
    elPresetSelect.value = id;
    elQuickPresets.forEach((b) => b.setAttribute('aria-pressed', b.dataset.quickPreset === id ? 'true' : 'false'));
    syncAllInputs();
    renderAll();
    notify(`"${design.name}" hazır şablonu yüklendi.`, true);
  };

  elPresetApply.addEventListener('click', () => loadPresetById(elPresetSelect.value));
  elQuickPresets.forEach((b) => b.addEventListener('click', () => loadPresetById(b.dataset.quickPreset || 'classic')));

  const bindNumSheet = (inp: HTMLInputElement, key: keyof StudioDesign['sheet'], min = 0) => {
    inp.addEventListener('change', () => {
      const v = Number(inp.value.replace(',', '.'));
      if (!Number.isFinite(v)) return;
      pushUndo();
      (design.sheet as unknown as Record<string, number>)[key] = key === 'offsetX' || key === 'offsetY' ? v : Math.max(min, v);
      syncSheetInputs();
      renderAll();
    });
  };
  bindNumSheet(elPageW, 'pageW', 30);
  bindNumSheet(elPageH, 'pageH', 30);
  bindNumSheet(elMarginTop, 'marginTop', 0);
  bindNumSheet(elMarginLeft, 'marginLeft', 0);
  bindNumSheet(elCols, 'cols', 1);
  bindNumSheet(elRows, 'rows', 1);
  bindNumSheet(elLabelW, 'labelW', 5);
  bindNumSheet(elLabelH, 'labelH', 5);
  bindNumSheet(elColGap, 'colGap', 0);
  bindNumSheet(elRowGap, 'rowGap', 0);
  bindNumSheet(elOffsetX, 'offsetX', -20);
  bindNumSheet(elOffsetY, 'offsetY', -20);

  // Data controls
  elDesignName.addEventListener('input', () => { design.name = elDesignName.value; saveActiveDesign(); });
  elDataModeRadios.forEach((r) => r.addEventListener('change', () => {
    if (!r.checked) return;
    pushUndo();
    design.dataMode = r.value as StudioDesign['dataMode'];
    currentPage = 0;
    syncDataInputs();
    renderAll();
  }));
  elRangeByEnd.addEventListener('change', () => { design.rangeByEnd = elRangeByEnd.checked; syncDataInputs(); renderAll(); });
  elEndNum.addEventListener('input', () => { design.endNum = Math.round(Number(elEndNum.value) || 0); renderA4Preview(); renderDesigner(); saveActiveDesign(); });
  elTotalLabels.addEventListener('input', () => { design.totalLabels = Math.max(1, Math.min(5000, Math.round(Number(elTotalLabels.value) || 1))); renderA4Preview(); renderDesigner(); saveActiveDesign(); });
  elStartSlot.addEventListener('input', () => { design.startSlot = Math.max(1, Math.round(Number(elStartSlot.value) || 1)); renderA4Preview(); saveActiveDesign(); });
  elListText.addEventListener('input', () => { design.listText = elListText.value; renderA4Preview(); renderDesigner(); saveActiveDesign(); });

  elCsvApply.addEventListener('click', () => {
    const parsed = parseCsvText(elCsvPaste.value);
    if (!parsed.rows.length) { notify('Yapıştırılan metinde veri satırı bulunamadı.'); return; }
    pushUndo();
    design.csvHeaders = parsed.headers;
    design.csvRows = parsed.rows.slice(0, 5000);
    design.dataMode = 'csv';
    currentPage = 0;
    syncDataInputs();
    renderAll();
    notify(`${design.csvRows.length} satır CSV verisi yüklendi.`, true);
  });

  elCsvPickBtn.addEventListener('click', () => pickFile('.csv,.tsv,.txt,.xlsx,.xls', async (f) => {
    try {
      if (/\.(xlsx|xls)$/i.test(f.name)) {
        const XLSX = await import('xlsx');
        const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rowsObj = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
        if (!rowsObj.length) { notify('Excel sayfasında satır bulunamadı.'); return; }
        pushUndo();
        design.csvHeaders = Object.keys(rowsObj[0]);
        design.csvRows = rowsObj.slice(0, 5000).map((r) =>
          Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v ?? '')]))
        );
      } else {
        const parsed = parseCsvText(await f.text());
        if (!parsed.rows.length) { notify('CSV dosyasında veri bulunamadı.'); return; }
        pushUndo();
        design.csvHeaders = parsed.headers;
        design.csvRows = parsed.rows.slice(0, 5000);
      }
      design.dataMode = 'csv';
      currentPage = 0;
      syncDataInputs();
      renderAll();
      notify(`"${f.name}" dosyasından ${design.csvRows.length} satır yüklendi.`, true);
    } catch (err) {
      notify(`Dosya okunamadı: ${(err as Error).message}`);
    }
  }));

  // View & export options
  elSnapMm.addEventListener('change', () => { design.snapMm = Number(elSnapMm.value) || 0; renderDesigner(); saveActiveDesign(); });
  elGuideScreen.addEventListener('change', () => { design.showGuideScreen = elGuideScreen.checked; renderA4Preview(); saveActiveDesign(); });
  elPrintBorder.addEventListener('change', () => { design.printBorder = elPrintBorder.checked; saveActiveDesign(); });
  elDocxMode.addEventListener('change', () => { design.exportDocxMode = elDocxMode.value as StudioDesign['exportDocxMode']; saveActiveDesign(); });
  elExportDpi.addEventListener('change', () => { design.exportDpi = Number(elExportDpi.value) || 300; saveActiveDesign(); });

  elUndoBtn.addEventListener('click', doUndo);
  elRedoBtn.addEventListener('click', doRedo);
  elPreviewSeqSlider.addEventListener('input', () => { previewSeqIdx = Math.max(0, Number(elPreviewSeqSlider.value) - 1); renderDesigner(); });

  elPrevBtn.addEventListener('click', () => { if (currentPage > 0) { currentPage--; renderA4Preview(); } });
  elNextBtn.addEventListener('click', () => { currentPage++; renderA4Preview(); });
  elPageJump.addEventListener('change', () => { currentPage = Math.max(0, (Number(elPageJump.value) || 1) - 1); renderA4Preview(); });

  // Library & JSON import/export
  elLibSaveBtn.addEventListener('click', () => {
    const suggested = design.name || `${design.sheet.code} Tasarımı`;
    const nm = window.prompt('Bu tasarımı tarayıcıda hangi adla saklayalım?', suggested)?.trim();
    if (!nm) return;
    design.name = nm;
    const list = loadLibrary();
    const entry: SavedLibraryItem = { id: `lib_${Date.now()}`, name: nm, savedAt: new Date().toISOString(), design: JSON.parse(JSON.stringify(design)) };
    list.unshift(entry);
    try {
      saveLibrary(list.slice(0, 25));
      refreshLibrarySelect();
      syncDataInputs();
      notify(`"${nm}" tarayıcı şablon kütüphanesine kaydedildi.`, true);
    } catch {
      notify('Tarayıcı alanı doldu; lütfen "Şablon İndir (.json)" ile bilgisayara kaydedin.');
    }
  });
  elLibLoadBtn.addEventListener('click', () => {
    const id = elLibSelect.value;
    const hit = loadLibrary().find((x) => x.id === id);
    if (!hit) return;
    pushUndo();
    design = sanitizeImportedDesign(hit.design);
    selectedId = design.elements[0]?.id ?? null;
    currentPage = 0;
    syncAllInputs();
    renderAll();
    notify(`"${hit.name}" yüklendi.`, true);
  });
  elLibDelBtn.addEventListener('click', () => {
    const id = elLibSelect.value;
    const items = loadLibrary();
    const hit = items.find((x) => x.id === id);
    if (!hit || !window.confirm(`"${hit.name}" kayıtlı şablonunu silmek istiyor musunuz?`)) return;
    saveLibrary(items.filter((x) => x.id !== id));
    refreshLibrarySelect();
    notify(`"${hit.name}" silindi.`);
  });

  elSaveJsonBtn.addEventListener('click', () => {
    const fn = downloadTemplateJson(design);
    notify(`Şablon "${fn}" olarak indirildi. Başka bilgisayara yükleyebilirsiniz.`, true);
  });
  elLoadJsonBtn.addEventListener('click', () => pickFile('.json,application/json', async (f) => {
    try {
      const parsed = sanitizeImportedDesign(JSON.parse(await f.text()));
      pushUndo();
      design = parsed;
      selectedId = design.elements[0]?.id ?? null;
      currentPage = 0;
      syncAllInputs();
      renderAll();
      notify(`"${f.name}" şablonu yüklendi (${design.elements.length} öğe).`, true);
    } catch (err) {
      notify(`Şablon yüklenemedi: ${(err as Error).message}`);
    }
  }));

  // Exports
  elDocxBtn.addEventListener('click', async () => {
    const labelSpan = elDocxBtn.querySelector('span');
    const origLabel = labelSpan ? labelSpan.textContent : '';
    elDocxBtn.disabled = true;
    try {
      const res = await exportDocx(design, (m) => notify(m));
      aracSonucu(root, [design.sheet.code, res.count, res.pages, design.exportDocxMode]);
      notify(`${res.fileName} indirildi (${res.count} etiket, ${res.pages} sayfa). Yazdırırken ölçeği %100 seçin.`, true);
    } catch (err) {
      notify(`Word oluşturulamadı: ${(err as Error).message}`, true);
    } finally {
      if (labelSpan) labelSpan.textContent = origLabel;
      elDocxBtn.disabled = false;
    }
  });

  elPrintBtn.addEventListener('click', () => {
    try {
      const res = printAllSheetsVector(design);
      if (res.count > 0) {
        aracSonucu(root, [design.sheet.code, res.count, res.pages, 'print']);
        notify(`Yazdırma açıldı (${res.count} etiket, ${res.pages} sayfa). Kenar boşluğu "Yok", ölçek "%100" seçin.`, true);
      }
    } catch (err) {
      notify((err as Error).message, true);
    }
  });

  elPngBtn.addEventListener('click', async () => {
    try {
      const fn = await downloadSingleLabelPng(design, previewSeqIdx);
      notify(`Tek etiket görseli "${fn}" (300 DPI) indirildi.`, true);
    } catch (err) {
      notify((err as Error).message);
    }
  });

  // Boot!
  syncAllInputs();
  renderAll();
}
