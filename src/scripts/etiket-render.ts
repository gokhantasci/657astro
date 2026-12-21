import bwipjs from '@bwip-js/browser';
import {
  buildLabelContext,
  resolveTokens,
  type BarcodeElement,
  type CounterElement,
  type ImageElement,
  type LabelElement,
  type QrElement,
  type ShapeElement,
  type StrokeStyle,
  type StudioDesign,
  type TextElement,
} from './etiket-types';

const MM_TO_PT = 72 / 25.4;
const codeDataUrlCache = new Map<string, string>();
const imgLoadCache = new Map<string, HTMLImageElement>();

function safeHexNoHash(c: string, fallback = '000000'): string {
  const clean = (c || '').trim().replace(/^#/, '');
  return /^[0-9a-f]{6}$/i.test(clean) ? clean : fallback;
}

export function getCodeDataUrl(el: QrElement | BarcodeElement, text: string): string | null {
  const payload = (text || '').trim();
  if (!payload) return null;
  const key = el.type === 'qr'
    ? `qr|${el.ecc}|${el.fgColor}|${el.bgColor}|${payload}`
    : `bar|${el.symbology}|${el.includeText ? 1 : 0}|${el.fgColor}|${el.bgColor}|${payload}`;
  if (codeDataUrlCache.has(key)) return codeDataUrlCache.get(key)!;

  try {
    const canvas = document.createElement('canvas');
    const fg = safeHexNoHash(el.fgColor, '000000');
    const bg = el.bgColor ? safeHexNoHash(el.bgColor, 'ffffff') : undefined;
    if (el.type === 'qr') {
      bwipjs.toCanvas(canvas, {
        bcid: 'qrcode',
        text: payload,
        scale: 5,
        eclevel: el.ecc || 'M',
        barcolor: fg,
        ...(bg ? { backgroundcolor: bg } : {}),
        paddingwidth: 1,
        paddingheight: 1,
      } as Parameters<typeof bwipjs.toCanvas>[1]);
    } else {
      bwipjs.toCanvas(canvas, {
        bcid: el.symbology || 'code128',
        text: payload,
        scale: 3,
        height: 12,
        includetext: el.includeText,
        textxalign: 'center',
        barcolor: fg,
        ...(bg ? { backgroundcolor: bg } : {}),
        paddingwidth: 2,
        paddingheight: 1,
      } as Parameters<typeof bwipjs.toCanvas>[1]);
    }
    const url = canvas.toDataURL('image/png');
    if (codeDataUrlCache.size > 400) codeDataUrlCache.clear();
    codeDataUrlCache.set(key, url);
    return url;
  } catch {
    return null;
  }
}

export async function loadImageCached(src: string): Promise<HTMLImageElement | null> {
  if (!src) return null;
  const existing = imgLoadCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) return existing;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (imgLoadCache.size > 30) imgLoadCache.clear();
      imgLoadCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function cssBorderStyle(st: string): string {
  return st === 'dashed' || st === 'dotted' || st === 'double' || st === 'solid' ? st : 'none';
}

function fontCss(font: string): string {
  return font === 'Red Hat Display' ? "'Red Hat Display', Arial, sans-serif" : `'${font}', Arial, sans-serif`;
}

/**
 * Renders one label as a crisp positioned DOM node (used for Designer Canvas, A4 Preview & Vector Print).
 * unitMode = 'cqw' (scales relative to label width container) or 'mm' (exact physical print!).
 */
export function buildLabelDom(
  design: StudioDesign,
  seqIndex: number | null,
  total: number,
  options: {
    unitMode: 'cqw' | 'mm';
    showOuterGuide?: boolean;
    selectedId?: string | null;
    interactive?: boolean;
    isSkipped?: boolean;
  }
): HTMLElement {
  const { labelW, labelH } = design.sheet;
  const unit = options.unitMode;
  const toU = (mm: number) => unit === 'mm' ? `${mm}mm` : `${(mm / labelW) * 100}%`;
  const toUH = (mm: number) => unit === 'mm' ? `${mm}mm` : `${(mm / labelH) * 100}%`;
  const ptToU = (pt: number) => unit === 'mm' ? `${pt}pt` : `${((pt * 0.352778) / labelW) * 100}cqw`;

  const box = document.createElement('div');
  box.className = 'et-label-surface';
  box.style.position = 'relative';
  box.style.overflow = 'hidden';
  box.style.boxSizing = 'border-box';
  box.style.backgroundColor = options.isSkipped ? 'rgba(148,163,184,0.08)' : (design.labelStyle.bgColor || '#ffffff');
  if (design.labelStyle.borderRadiusMm > 0) {
    box.style.borderRadius = toU(design.labelStyle.borderRadiusMm);
  }
  if (!options.isSkipped && design.labelStyle.borderWidthPt > 0 && design.labelStyle.borderStyle !== 'none') {
    box.style.border = `${ptToU(design.labelStyle.borderWidthPt)} ${cssBorderStyle(design.labelStyle.borderStyle)} ${design.labelStyle.borderColor || '#000'}`;
  } else if (options.showOuterGuide) {
    box.style.outline = '1px dashed rgba(100,116,139,0.55)';
    box.style.outlineOffset = '-1px';
  }

  if (options.isSkipped || seqIndex === null) {
    if (options.showOuterGuide) {
      const sp = document.createElement('span');
      sp.className = 'et-empty-tag';
      sp.textContent = options.isSkipped ? 'Atlandı' : 'Boş';
      box.appendChild(sp);
    }
    return box;
  }

  const ctx = buildLabelContext(design, seqIndex, total);

  for (const el of design.elements) {
    if (!el.visible) continue;
    const node = document.createElement('div');
    node.className = `et-el et-el--${el.type}`;
    node.dataset.elId = el.id;
    if (options.interactive && options.selectedId === el.id) node.classList.add('is-selected');
    if (el.locked) node.classList.add('is-locked');

    node.style.position = 'absolute';
    node.style.left = toU(el.xMm);
    node.style.top = toUH(el.yMm);
    node.style.width = toU(el.wMm);
    node.style.height = toUH(el.hMm);
    node.style.opacity = String(el.opacity ?? 1);
    node.style.boxSizing = 'border-box';
    if (el.rotation) {
      node.style.transform = `rotate(${el.rotation}deg)`;
      node.style.transformOrigin = 'center center';
    }

    if (el.type === 'text' || el.type === 'counter') {
      const te = el as TextElement | CounterElement;
      const rawText = el.type === 'counter'
        ? (ctx.tokens[el.id] ?? '')
        : (ctx.tokens[el.id] ?? resolveTokens(el.text, ctx.tokens));
      node.style.display = 'flex';
      node.style.flexDirection = 'column';
      node.style.justifyContent = te.vAlign === 'top' ? 'flex-start' : te.vAlign === 'bottom' ? 'flex-end' : 'center';
      node.style.textAlign = te.hAlign;
      node.style.fontFamily = fontCss(te.font);
      node.style.fontSize = ptToU(te.fontSizePt);
      node.style.fontWeight = te.bold ? '700' : '400';
      node.style.fontStyle = te.italic ? 'italic' : 'normal';
      node.style.textDecoration = te.underline ? 'underline' : 'none';
      node.style.color = te.color || '#000000';
      node.style.backgroundColor = te.bgColor || 'transparent';
      node.style.lineHeight = String(el.type === 'text' ? (el.lineHeight || 1.15) : 1.1);
      node.style.padding = toU(te.padMm || 0);
      node.style.whiteSpace = 'pre-wrap';
      node.style.overflowWrap = 'break-word';
      if (te.strokeWidthPt > 0 && te.strokeStyle !== 'none') {
        node.style.border = `${ptToU(te.strokeWidthPt)} ${cssBorderStyle(te.strokeStyle)} ${te.strokeColor || '#000'}`;
        if (te.borderRadiusMm > 0) node.style.borderRadius = toU(te.borderRadiusMm);
      }
      const textSpan = document.createElement('span');
      textSpan.style.width = '100%';
      textSpan.textContent = rawText || (options.interactive ? `[${el.name}]` : '');
      if (!rawText && options.interactive) {
        textSpan.style.opacity = '0.35';
        textSpan.style.fontSize = ptToU(Math.min(9, te.fontSizePt));
      }
      node.appendChild(textSpan);
    } else if (el.type === 'shape') {
      const se = el as ShapeElement;
      if (se.shapeKind === 'line') {
        const line = document.createElement('div');
        line.style.position = 'absolute';
        line.style.left = '0';
        line.style.right = '0';
        line.style.top = '50%';
        line.style.borderTop = `${ptToU(Math.max(0.5, se.strokeWidthPt))} ${cssBorderStyle(se.strokeStyle === 'none' ? 'solid' : se.strokeStyle)} ${se.strokeColor || '#000'}`;
        node.appendChild(line);
      } else {
        node.style.backgroundColor = se.fillColor || 'transparent';
        if (se.strokeWidthPt > 0 && se.strokeStyle !== 'none') {
          node.style.border = `${ptToU(se.strokeWidthPt)} ${cssBorderStyle(se.strokeStyle)} ${se.strokeColor || '#000'}`;
        }
        node.style.borderRadius = se.shapeKind === 'ellipse' ? '50%' : toU(se.borderRadiusMm || 0);
      }
    } else if (el.type === 'image') {
      const ie = el as ImageElement;
      if (ie.src) {
        const img = document.createElement('img');
        img.src = ie.src;
        img.alt = ie.name;
        img.draggable = false;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = ie.fit || 'contain';
        img.style.display = 'block';
        if (ie.borderRadiusMm > 0) img.style.borderRadius = toU(ie.borderRadiusMm);
        node.appendChild(img);
      }
    } else if (el.type === 'qr' || el.type === 'barcode') {
      const dataStr = resolveTokens(el.dataTemplate, ctx.tokens);
      const url = getCodeDataUrl(el, dataStr);
      if (url) {
        const img = document.createElement('img');
        img.src = url;
        img.alt = el.type === 'qr' ? `QR: ${dataStr}` : `Barkod: ${dataStr}`;
        img.draggable = false;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'contain';
        img.style.display = 'block';
        node.appendChild(img);
      } else if (options.interactive) {
        node.style.display = 'grid';
        node.style.placeItems = 'center';
        node.style.border = '1px dashed #ef4444';
        node.style.fontSize = ptToU(7);
        node.textContent = el.type === 'qr' ? 'QR verisi boş/hatalı' : 'Barkod hatası';
      }
    }

    if (options.interactive && options.selectedId === el.id && !el.locked) {
      const handle = document.createElement('span');
      handle.className = 'et-resize-handle';
      handle.dataset.resizeFor = el.id;
      handle.setAttribute('aria-hidden', 'true');
      node.appendChild(handle);
    }

    box.appendChild(node);
  }
  return box;
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function applyLineDash(ctx: CanvasRenderingContext2D, style: StrokeStyle, px: number) {
  if (style === 'dashed') ctx.setLineDash([px * 4, px * 2.5]);
  else if (style === 'dotted') ctx.setLineDash([px * 1.2, px * 2]);
  else ctx.setLineDash([]);
}

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const result: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    if (!para) { result.push(''); continue; }
    const words = para.split(/\s+/);
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width <= maxW || !line) {
        line = test;
      } else {
        result.push(line);
        line = w;
      }
    }
    if (line) result.push(line);
  }
  return result;
}

/**
 * Renders one label onto a high-DPI PNG byte array (Uint8Array) for 100% pixel-perfect
 * Word (.docx) ImageRun embedding and single-label PNG download.
 */
export async function renderLabelPng(
  design: StudioDesign,
  seqIndex: number,
  total: number,
  dpi = 300,
  withBorder = false
): Promise<Uint8Array> {
  const pxPerMm = dpi / 25.4;
  const pxPerPt = dpi / 72;
  const wPx = Math.max(20, Math.round(design.sheet.labelW * pxPerMm));
  const hPx = Math.max(20, Math.round(design.sheet.labelH * pxPerMm));
  const canvas = document.createElement('canvas');
  canvas.width = wPx;
  canvas.height = hPx;
  const c = canvas.getContext('2d')!;

  // Background
  const radPx = (design.labelStyle.borderRadiusMm || 0) * pxPerMm;
  c.save();
  drawRoundedRect(c, 0, 0, wPx, hPx, radPx);
  c.clip();
  c.fillStyle = design.labelStyle.bgColor || '#ffffff';
  c.fillRect(0, 0, wPx, hPx);

  const lctx = buildLabelContext(design, seqIndex, total);

  for (const el of design.elements) {
    if (!el.visible) continue;
    const ex = el.xMm * pxPerMm;
    const ey = el.yMm * pxPerMm;
    const ew = el.wMm * pxPerMm;
    const eh = el.hMm * pxPerMm;

    c.save();
    c.globalAlpha = el.opacity ?? 1;
    if (el.rotation) {
      c.translate(ex + ew / 2, ey + eh / 2);
      c.rotate((el.rotation * Math.PI) / 180);
      c.translate(-(ex + ew / 2), -(ey + eh / 2));
    }

    if (el.type === 'shape') {
      const se = el as ShapeElement;
      const sw = (se.strokeWidthPt || 0) * pxPerPt;
      if (se.shapeKind === 'line') {
        c.strokeStyle = se.strokeColor || '#000';
        c.lineWidth = Math.max(1, sw);
        applyLineDash(c, se.strokeStyle === 'none' ? 'solid' : se.strokeStyle, sw || 1);
        c.beginPath();
        c.moveTo(ex, ey + eh / 2);
        c.lineTo(ex + ew, ey + eh / 2);
        c.stroke();
      } else {
        if (se.shapeKind === 'ellipse') {
          c.beginPath();
          c.ellipse(ex + ew / 2, ey + eh / 2, ew / 2, eh / 2, 0, 0, Math.PI * 2);
        } else {
          drawRoundedRect(c, ex + sw / 2, ey + sw / 2, ew - sw, eh - sw, (se.borderRadiusMm || 0) * pxPerMm);
        }
        if (se.fillColor) { c.fillStyle = se.fillColor; c.fill(); }
        if (sw > 0 && se.strokeStyle !== 'none') {
          c.strokeStyle = se.strokeColor || '#000';
          if (se.strokeStyle === 'double') {
            c.lineWidth = Math.max(1, sw / 3);
            c.stroke();
            if (se.shapeKind !== 'ellipse') {
              const inset = sw * 0.85;
              drawRoundedRect(c, ex + inset, ey + inset, ew - inset * 2, eh - inset * 2, Math.max(0, (se.borderRadiusMm || 0) * pxPerMm - inset));
              c.stroke();
            }
          } else {
            c.lineWidth = sw;
            applyLineDash(c, se.strokeStyle, sw);
            c.stroke();
          }
        }
      }
    } else if (el.type === 'text' || el.type === 'counter') {
      const te = el as TextElement | CounterElement;
      const rawText = el.type === 'counter'
        ? (lctx.tokens[el.id] ?? '')
        : (lctx.tokens[el.id] ?? resolveTokens(el.text, lctx.tokens));
      const pad = (te.padMm || 0) * pxPerMm;
      const sw = (te.strokeWidthPt || 0) * pxPerPt;
      if (te.bgColor || (sw > 0 && te.strokeStyle !== 'none')) {
        drawRoundedRect(c, ex, ey, ew, eh, (te.borderRadiusMm || 0) * pxPerMm);
        if (te.bgColor) { c.fillStyle = te.bgColor; c.fill(); }
        if (sw > 0 && te.strokeStyle !== 'none') {
          c.strokeStyle = te.strokeColor || '#000';
          c.lineWidth = sw;
          applyLineDash(c, te.strokeStyle, sw);
          c.stroke();
        }
      }
      if (rawText) {
        const fontPx = te.fontSizePt * pxPerPt;
        const lhPx = fontPx * (el.type === 'text' ? (el.lineHeight || 1.15) : 1.1);
        const fam = te.font === 'Red Hat Display' ? "'Red Hat Display', Arial, sans-serif" : `'${te.font}', Arial, sans-serif`;
        c.font = `${te.italic ? 'italic ' : ''}${te.bold ? 'bold ' : ''}${fontPx}px ${fam}`;
        c.fillStyle = te.color || '#000000';
        c.textBaseline = 'middle';
        const innerW = Math.max(4, ew - pad * 2);
        const lines = wrapCanvasText(c, rawText, innerW);
        const blockH = lines.length * lhPx;
        let startY = ey + (eh - blockH) / 2 + lhPx / 2;
        if (te.vAlign === 'top') startY = ey + pad + lhPx / 2;
        if (te.vAlign === 'bottom') startY = ey + eh - pad - blockH + lhPx / 2;

        c.textAlign = te.hAlign;
        const tx = te.hAlign === 'left' ? ex + pad : te.hAlign === 'right' ? ex + ew - pad : ex + ew / 2;
        c.setLineDash([]);
        lines.forEach((ln, li) => {
          const ly = startY + li * lhPx;
          c.fillText(ln, tx, ly);
          if (te.underline && ln) {
            const mw = c.measureText(ln).width;
            const ux = te.hAlign === 'left' ? tx : te.hAlign === 'right' ? tx - mw : tx - mw / 2;
            c.strokeStyle = te.color || '#000';
            c.lineWidth = Math.max(1, fontPx * 0.06);
            c.beginPath();
            c.moveTo(ux, ly + fontPx * 0.42);
            c.lineTo(ux + mw, ly + fontPx * 0.42);
            c.stroke();
          }
        });
      }
    } else if (el.type === 'image') {
      const ie = el as ImageElement;
      const img = await loadImageCached(ie.src);
      if (img) {
        c.save();
        if (ie.borderRadiusMm > 0) {
          drawRoundedRect(c, ex, ey, ew, eh, ie.borderRadiusMm * pxPerMm);
          c.clip();
        }
        const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
        const er = ew / Math.max(1, eh);
        if (ie.fit === 'cover') {
          let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
          if (ir > er) { sw = sh * er; sx = (img.naturalWidth - sw) / 2; }
          else { sh = sw / er; sy = (img.naturalHeight - sh) / 2; }
          c.drawImage(img, sx, sy, sw, sh, ex, ey, ew, eh);
        } else {
          let dw = ew, dh = eh;
          if (ir > er) dh = ew / ir;
          else dw = eh * ir;
          c.drawImage(img, ex + (ew - dw) / 2, ey + (eh - dh) / 2, dw, dh);
        }
        c.restore();
      }
    } else if (el.type === 'qr' || el.type === 'barcode') {
      const dataStr = resolveTokens(el.dataTemplate, lctx.tokens);
      const url = getCodeDataUrl(el, dataStr);
      if (url) {
        const img = await loadImageCached(url);
        if (img) {
          const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
          const er = ew / Math.max(1, eh);
          let dw = ew, dh = eh;
          if (ir > er) dh = ew / ir;
          else dw = eh * ir;
          c.imageSmoothingEnabled = false;
          c.drawImage(img, ex + (ew - dw) / 2, ey + (eh - dh) / 2, dw, dh);
          c.imageSmoothingEnabled = true;
        }
      }
    }
    c.restore();
  }

  // Outer label border
  if (design.labelStyle.borderWidthPt > 0 && design.labelStyle.borderStyle !== 'none') {
    const sw = design.labelStyle.borderWidthPt * pxPerPt;
    c.strokeStyle = design.labelStyle.borderColor || '#000';
    c.lineWidth = sw;
    applyLineDash(c, design.labelStyle.borderStyle, sw);
    drawRoundedRect(c, sw / 2, sw / 2, wPx - sw, hPx - sw, radPx);
    c.stroke();
  } else if (withBorder) {
    c.strokeStyle = '#94a3b8';
    c.lineWidth = Math.max(1, 0.4 * pxPerPt);
    c.setLineDash([4 * pxPerPt, 3 * pxPerPt]);
    c.strokeRect(1, 1, wPx - 2, hPx - 2);
  }

  c.restore();

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG üretilemedi.'))), 'image/png')
  );
  return new Uint8Array(await blob.arrayBuffer());
}

export const mmToPtValue = (mm: number) => mm * MM_TO_PT;
export const sortElementsForUi = (els: LabelElement[]) => els;
