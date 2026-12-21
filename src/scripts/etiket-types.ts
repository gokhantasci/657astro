import tanexData from '../data/tanex-sablonlar.json';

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

export type ElementType = 'text' | 'counter' | 'qr' | 'barcode' | 'image' | 'shape';
export type StepMode = 'step' | 'odd' | 'even';
export type CounterFormat = 'normal' | 'tr_group' | 'alpha_upper';
export type StrokeStyle = 'solid' | 'dashed' | 'dotted' | 'double' | 'none';
export type BarcodeSymbology = 'code128' | 'code39' | 'ean13' | 'itf14' | 'datamatrix' | 'pdf417';
export type DataMode = 'sequential' | 'list' | 'csv';
export type ExportDocxMode = 'visual' | 'editable';

export interface BaseElement {
  id: string;
  type: ElementType;
  name: string;
  visible: boolean;
  locked: boolean;
  xMm: number;
  yMm: number;
  wMm: number;
  hMm: number;
  rotation: number; // 0 | 90 | 180 | 270
  opacity: number; // 0..1
}

export interface TextElement extends BaseElement {
  type: 'text';
  text: string;
  font: string;
  fontSizePt: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  color: string;
  bgColor: string; // '' = transparent
  hAlign: 'left' | 'center' | 'right';
  vAlign: 'top' | 'center' | 'bottom';
  lineHeight: number;
  padMm: number;
  strokeColor: string;
  strokeWidthPt: number;
  strokeStyle: StrokeStyle;
  borderRadiusMm: number;
  uppercaseTr: boolean;
}

export interface CounterElement extends BaseElement {
  type: 'counter';
  key: string; // referenced as {{key}}
  enabled: boolean; // false => repeat start value without incrementing
  prefix: string;
  suffix: string;
  start: number;
  stepMode: StepMode;
  step: number; // can be positive or negative (when stepMode === 'step')
  padDigits: number; // 0..8
  repeatEach: number; // repeat same value N labels before advancing
  format: CounterFormat;
  font: string;
  fontSizePt: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  color: string;
  bgColor: string;
  hAlign: 'left' | 'center' | 'right';
  vAlign: 'top' | 'center' | 'bottom';
  padMm: number;
  strokeColor: string;
  strokeWidthPt: number;
  strokeStyle: StrokeStyle;
  borderRadiusMm: number;
}

export interface QrElement extends BaseElement {
  type: 'qr';
  dataTemplate: string; // e.g. "{{sayac_1}}" or "https://657.com.tr/?dosya={{sayac_1}}"
  ecc: 'L' | 'M' | 'Q' | 'H';
  fgColor: string;
  bgColor: string; // '' = transparent
}

export interface BarcodeElement extends BaseElement {
  type: 'barcode';
  symbology: BarcodeSymbology;
  dataTemplate: string;
  includeText: boolean;
  fgColor: string;
  bgColor: string;
}

export interface ImageElement extends BaseElement {
  type: 'image';
  src: string; // data URL (png/jpg/webp/svg)
  fit: 'contain' | 'cover';
  borderRadiusMm: number;
}

export interface ShapeElement extends BaseElement {
  type: 'shape';
  shapeKind: 'rect' | 'ellipse' | 'line';
  fillColor: string; // '' = transparent
  strokeColor: string;
  strokeWidthPt: number;
  strokeStyle: StrokeStyle;
  borderRadiusMm: number;
}

export type LabelElement =
  | TextElement
  | CounterElement
  | QrElement
  | BarcodeElement
  | ImageElement
  | ShapeElement;

export interface SheetSpec {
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
}

export interface LabelStyle {
  bgColor: string;
  borderColor: string;
  borderWidthPt: number;
  borderStyle: StrokeStyle;
  borderRadiusMm: number;
}

export interface StudioDesign {
  version: 2;
  name: string;
  sheet: SheetSpec;
  labelStyle: LabelStyle;
  elements: LabelElement[];
  dataMode: DataMode;
  totalLabels: number; // used when dataMode === 'sequential'
  rangeByEnd: boolean; // true = derive totalLabels from primary counter end value
  endNum: number;
  startSlot: number; // 1..perSheet
  listText: string; // line-separated custom values ({{satir}})
  csvHeaders: string[];
  csvRows: Record<string, string>[];
  showGuideScreen: boolean;
  printBorder: boolean;
  snapMm: number; // 0 = off, 0.5, 1, 2
  exportDocxMode: ExportDocxMode;
  exportDpi: number; // 203 | 300
}

export const templates = tanexData.templates as TanexTemplate[];
export const defaultTanex = templates.find((t) => t.displayCode === tanexData.defaultCode) ?? templates[0];

export const FONTS = [
  'Arial',
  'Calibri',
  'Times New Roman',
  'Tahoma',
  'Verdana',
  'Georgia',
  'Trebuchet MS',
  'Consolas',
  'Red Hat Display',
];

export const makeId = (prefix: string) =>
  `${prefix}_${Math.random().toString(36).slice(2, 7)}${Date.now().toString(36).slice(-3)}`;

export function makeTextEl(partial: Partial<TextElement> = {}): TextElement {
  return {
    id: makeId('txt'),
    type: 'text',
    name: 'Sabit Metin',
    visible: true,
    locked: false,
    xMm: 5,
    yMm: 8,
    wMm: 89,
    hMm: 16,
    rotation: 0,
    opacity: 1,
    text: 'YENİ METİN',
    font: 'Arial',
    fontSizePt: 12,
    bold: true,
    italic: false,
    underline: false,
    color: '#111827',
    bgColor: '',
    hAlign: 'center',
    vAlign: 'center',
    lineHeight: 1.15,
    padMm: 1,
    strokeColor: '#111827',
    strokeWidthPt: 0,
    strokeStyle: 'none',
    borderRadiusMm: 0,
    uppercaseTr: false,
    ...partial,
  };
}

export function makeCounterEl(partial: Partial<CounterElement> = {}, seqIndex = 1): CounterElement {
  return {
    id: makeId('cnt'),
    type: 'counter',
    name: `Sayaç ${seqIndex}`,
    visible: true,
    locked: false,
    xMm: 5,
    yMm: 30,
    wMm: 89,
    hMm: 22,
    rotation: 0,
    opacity: 1,
    key: `sayac_${seqIndex}`,
    enabled: true,
    prefix: '2026/',
    suffix: '',
    start: 1,
    stepMode: 'step',
    step: 1,
    padDigits: 0,
    repeatEach: 1,
    format: 'normal',
    font: 'Arial',
    fontSizePt: 22,
    bold: true,
    italic: false,
    underline: false,
    color: '#000000',
    bgColor: '',
    hAlign: 'center',
    vAlign: 'center',
    padMm: 1,
    strokeColor: '#000000',
    strokeWidthPt: 0,
    strokeStyle: 'none',
    borderRadiusMm: 0,
    ...partial,
  };
}

export function makeQrEl(partial: Partial<QrElement> = {}): QrElement {
  return {
    id: makeId('qr'),
    type: 'qr',
    name: 'QR Kod',
    visible: true,
    locked: false,
    xMm: 71,
    yMm: 38,
    wMm: 22,
    hMm: 22,
    rotation: 0,
    opacity: 1,
    dataTemplate: '{{sayac_1}}',
    ecc: 'M',
    fgColor: '#000000',
    bgColor: '#ffffff',
    ...partial,
  };
}

export function makeBarcodeEl(partial: Partial<BarcodeElement> = {}): BarcodeElement {
  return {
    id: makeId('bar'),
    type: 'barcode',
    name: 'Barkod',
    visible: true,
    locked: false,
    xMm: 12,
    yMm: 45,
    wMm: 75,
    hMm: 16,
    rotation: 0,
    opacity: 1,
    symbology: 'code128',
    dataTemplate: '{{sayac_1}}',
    includeText: true,
    fgColor: '#000000',
    bgColor: '#ffffff',
    ...partial,
  };
}

export function makeShapeEl(partial: Partial<ShapeElement> = {}): ShapeElement {
  return {
    id: makeId('shp'),
    type: 'shape',
    name: 'Çerçeve',
    visible: true,
    locked: false,
    xMm: 3,
    yMm: 3,
    wMm: 93,
    hMm: 61.7,
    rotation: 0,
    opacity: 1,
    shapeKind: 'rect',
    fillColor: '',
    strokeColor: '#1e293b',
    strokeWidthPt: 1.5,
    strokeStyle: 'solid',
    borderRadiusMm: 2,
    ...partial,
  };
}

export function makeImageEl(src: string, partial: Partial<ImageElement> = {}): ImageElement {
  return {
    id: makeId('img'),
    type: 'image',
    name: 'Logo / Görsel',
    visible: true,
    locked: false,
    xMm: 6,
    yMm: 5,
    wMm: 16,
    hMm: 16,
    rotation: 0,
    opacity: 1,
    src,
    fit: 'contain',
    borderRadiusMm: 0,
    ...partial,
  };
}

export function sheetFromTanex(t: TanexTemplate, offsetX = 0, offsetY = 0): SheetSpec {
  return {
    code: t.displayCode,
    pageW: t.pageW,
    pageH: t.pageH,
    marginTop: t.marginTop,
    marginLeft: t.marginLeft,
    cols: t.cols,
    rows: t.rows,
    labelW: t.labelW,
    labelH: t.labelH,
    colGap: t.colGap,
    rowGap: t.rowGap,
    offsetX,
    offsetY,
  };
}

export interface PresetMeta {
  id: string;
  label: string;
  shortLabel: string;
  desc: string;
}

export const PRESET_LIST: PresetMeta[] = [
  { id: 'classic', label: 'Mahkeme Dosya (Klasik)', shortLabel: 'Mahkeme Klasik', desc: 'Üstte mahkeme adı, ortada isteğe bağlı satır, altta 2026/1 sayaç' },
  { id: 'court_qr', label: 'Mahkeme + QR + Çerçeve', shortLabel: 'Mahkeme + QR', desc: 'Kırmızı üst bant, çift çizgili çerçeve, sayaç ve canlı QR kod' },
  { id: 'savcilik', label: 'Savcılık Soruşturma Dosyası', shortLabel: 'Savcılık Dosya', desc: 'Lacivert başlık bandı, soruşturma numarası ve birim satırı' },
  { id: 'icra_dosya', label: 'İcra Müdürlüğü Dosya', shortLabel: 'İcra Dosya', desc: 'Turkuaz bant, esas numarası ve alacaklı/borçlu satırları' },
  { id: 'karar_dosyasi', label: 'Esas + Karar (Çift Sayaç + QR)', shortLabel: 'Esas + Karar', desc: 'İki bağımsız sayaç (Esas ve Karar) ve ikisini içeren QR kod' },
  { id: 'kargo_alici', label: 'Kargo / Tebligat / Zarf (CSV)', shortLabel: 'Kargo / Zarf', desc: 'Gönderen, alıcı adres alanları (CSV örnekli) ve takip QR kodu' },
  { id: 'archive_barcode', label: 'Arşiv / Koli (Barkodlu)', shortLabel: 'Arşiv Barkod', desc: 'Dört haneli sıfır dolgulu koli no ve Code 128 barkod' },
  { id: 'envanter_demirbas', label: 'Demirbaş / Envanter Etiketi', shortLabel: 'Demirbaş', desc: 'Amber şerit, DMB-2026-0001 sayaç, tarih ve barkod' },
  { id: 'yaka_karti', label: 'Yaka Kartı / İsimlik (CSV)', shortLabel: 'İsimlik (CSV)', desc: 'Etkinlik ve seminerler için ad, unvan ve kurum şablonu' },
  { id: 'raf_bolum', label: 'Raf / Çekmece Ayracı (Harf)', shortLabel: 'Raf Ayracı', desc: 'Büyük A, B, C... harf sayacı ve arşiv bölüm başlığı' },
  { id: 'urun_fiyat', label: 'Ürün / Fiyat Etiketi (Barkod)', shortLabel: 'Ürün / Fiyat', desc: 'CSV örnekli ürün adı, büyük fiyat ve Code 128 barkod' },
  { id: 'spine_90', label: 'Klasör Sırtı (Dikey 90°)', shortLabel: 'Klasör Sırtı', desc: 'Dar klasör sırtları için 90° dikey birim ve dosya no' },
  { id: 'static_only', label: 'Sabit Etiket (Sayaçsız)', shortLabel: 'Sabit (Sayaçsız)', desc: 'Tüm etiketlere aynı metin ve güncel tarih basımı' },
];

export function createPresetDesign(presetId: string, baseSheet?: SheetSpec): StudioDesign {
  const sheet = baseSheet ? { ...baseSheet } : sheetFromTanex(defaultTanex);
  const w = sheet.labelW;
  const h = sheet.labelH;
  const fs = (pt: number) => +Math.max(5.5, pt * Math.min(1.15, Math.min(w / 99, h / 68))).toFixed(1);
  const base: StudioDesign = {
    version: 2,
    name: 'Mahkeme Dosya Etiketi (Klasik)',
    sheet,
    labelStyle: {
      bgColor: '#ffffff',
      borderColor: '#1e293b',
      borderWidthPt: 0,
      borderStyle: 'none',
      borderRadiusMm: 0,
    },
    elements: [],
    dataMode: 'sequential',
    totalLabels: 500,
    rangeByEnd: true,
    endNum: 500,
    startSlot: 1,
    listText: '2026/1\n2026/2\n2026/3\n2026/4\n2026/5',
    csvHeaders: [],
    csvRows: [],
    showGuideScreen: true,
    printBorder: false,
    snapMm: 1,
    exportDocxMode: 'visual',
    exportDpi: 300,
  };

  if (presetId === 'court_qr') {
    base.name = 'Mahkeme + QR + Çerçeve';
    const qrSz = Math.min(20, Math.max(11, h * 0.34));
    base.elements = [
      makeShapeEl({ name: 'Dış Çerçeve', xMm: 2.5, yMm: 2.5, wMm: w - 5, hMm: h - 5, strokeColor: '#0f172a', strokeWidthPt: 1.5, strokeStyle: 'double', borderRadiusMm: 2 }),
      makeShapeEl({ name: 'Üst Bant', shapeKind: 'rect', xMm: 2.5, yMm: 2.5, wMm: w - 5, hMm: Math.min(18, h * 0.27), fillColor: '#9b1c1c', strokeWidthPt: 0, strokeStyle: 'none', borderRadiusMm: 1 }),
      makeTextEl({ name: 'Mahkeme Adı', xMm: 5, yMm: 3.5, wMm: w - 10, hMm: Math.min(16, h * 0.24), text: 'SAKARYA 1. ASLİYE CEZA MAHKEMESİ', fontSizePt: fs(10.5), bold: true, color: '#ffffff' }),
      makeCounterEl({ name: 'Dosya No', key: 'sayac_1', xMm: 5, yMm: h * 0.36, wMm: w - qrSz - 13, hMm: h * 0.42, fontSizePt: fs(22), prefix: '2026/', color: '#0f172a', hAlign: 'center' }),
      makeQrEl({ name: 'Dosya QR', xMm: w - qrSz - 6, yMm: (h * 0.34) + ((h * 0.6 - qrSz) / 2), wMm: qrSz, hMm: qrSz, dataTemplate: '{{metin_1}} - {{sayac_1}}' }),
      makeTextEl({ name: 'Alt Bilgi', xMm: 5, yMm: h - Math.max(8, h * 0.15), wMm: w - qrSz - 13, hMm: 6, text: 'ESAS DOSYASI · {{yil}}', fontSizePt: fs(7.5), bold: false, color: '#475569' }),
    ];
    return base;
  }

  if (presetId === 'savcilik') {
    base.name = 'Savcılık Soruşturma Dosyası';
    base.elements = [
      makeShapeEl({ name: 'Çerçeve', xMm: 2, yMm: 2, wMm: w - 4, hMm: h - 4, strokeColor: '#1e3a8a', strokeWidthPt: 1.5, strokeStyle: 'solid', borderRadiusMm: 1.5 }),
      makeShapeEl({ name: 'Başlık Bandı', xMm: 2, yMm: 2, wMm: w - 4, hMm: h * 0.30, fillColor: '#1e3a8a', strokeWidthPt: 0, strokeStyle: 'none', borderRadiusMm: 1 }),
      makeTextEl({ name: 'Başsavcılık Adı', xMm: 4, yMm: 3, wMm: w - 8, hMm: h * 0.27, text: 'T.C.\nSAKARYA CUMHURİYET BAŞSAVCILIĞI', fontSizePt: fs(10), bold: true, color: '#ffffff', lineHeight: 1.2 }),
      makeTextEl({ name: 'Dosya Türü', xMm: 5, yMm: h * 0.34, wMm: w - 10, hMm: h * 0.14, text: 'SORUŞTURMA DOSYASI', fontSizePt: fs(9.5), bold: true, color: '#1e3a8a' }),
      makeCounterEl({ name: 'Soruşturma No', key: 'sayac_1', xMm: 5, yMm: h * 0.48, wMm: w - 10, hMm: h * 0.30, fontSizePt: fs(23), prefix: '2026/', suffix: ' Soruşturma', color: '#0f172a' }),
      makeTextEl({ name: 'Alt Satır', xMm: 5, yMm: h * 0.80, wMm: w - 10, hMm: h * 0.12, text: 'BÜRO / SUÇ: ..........................................', fontSizePt: fs(8), bold: false, color: '#475569' }),
    ];
    return base;
  }

  if (presetId === 'icra_dosya') {
    base.name = 'İcra Müdürlüğü Dosya';
    base.elements = [
      makeShapeEl({ name: 'Dış Çerçeve', xMm: 2, yMm: 2, wMm: w - 4, hMm: h - 4, strokeColor: '#0f766e', strokeWidthPt: 1.25, strokeStyle: 'solid', borderRadiusMm: 1.5 }),
      makeShapeEl({ name: 'Üst Bant', xMm: 2, yMm: 2, wMm: w - 4, hMm: h * 0.24, fillColor: '#0f766e', strokeWidthPt: 0, strokeStyle: 'none', borderRadiusMm: 1 }),
      makeTextEl({ name: 'İcra Dairesi', xMm: 4, yMm: 2.5, wMm: w - 8, hMm: h * 0.22, text: 'SAKARYA İCRA DAİRESİ', fontSizePt: fs(11), bold: true, color: '#ffffff' }),
      makeCounterEl({ name: 'Esas No', key: 'sayac_1', xMm: 4, yMm: h * 0.29, wMm: w - 8, hMm: h * 0.28, fontSizePt: fs(24), prefix: '2026/', suffix: ' E.', color: '#0f172a' }),
      makeShapeEl({ name: 'Ayırıcı', shapeKind: 'line', xMm: 6, yMm: h * 0.59, wMm: w - 12, hMm: 1, strokeColor: '#94a3b8', strokeWidthPt: 0.75 }),
      makeTextEl({ name: 'Alacaklı', xMm: 6, yMm: h * 0.63, wMm: w - 12, hMm: h * 0.14, text: 'ALACAKLI : ........................................', fontSizePt: fs(8.5), bold: false, hAlign: 'left', color: '#334155' }),
      makeTextEl({ name: 'Borçlu', xMm: 6, yMm: h * 0.78, wMm: w - 12, hMm: h * 0.14, text: 'BORÇLU   : ........................................', fontSizePt: fs(8.5), bold: false, hAlign: 'left', color: '#334155' }),
    ];
    return base;
  }

  if (presetId === 'karar_dosyasi') {
    base.name = 'Esas + Karar (Çift Sayaç + QR)';
    const qrSz = Math.min(18, Math.max(11, h * 0.30));
    base.elements = [
      makeShapeEl({ name: 'Çerçeve', xMm: 2, yMm: 2, wMm: w - 4, hMm: h - 4, strokeColor: '#7f1d1d', strokeWidthPt: 1.5, strokeStyle: 'solid', borderRadiusMm: 2 }),
      makeShapeEl({ name: 'Üst Bant', xMm: 2, yMm: 2, wMm: w - 4, hMm: h * 0.23, fillColor: '#7f1d1d', strokeWidthPt: 0, strokeStyle: 'none', borderRadiusMm: 1 }),
      makeTextEl({ name: 'Başlık', xMm: 4, yMm: 2.5, wMm: w - 8, hMm: h * 0.21, text: 'KARAR DOSYASI ETİKETİ', fontSizePt: fs(10.5), bold: true, color: '#ffffff' }),
      makeCounterEl({ name: 'Esas No', key: 'sayac_1', xMm: 5, yMm: h * 0.30, wMm: w - qrSz - 13, hMm: h * 0.26, fontSizePt: fs(16), prefix: 'Esas: 2026/', color: '#0f172a', hAlign: 'left' }, 1),
      makeCounterEl({ name: 'Karar No', key: 'sayac_2', xMm: 5, yMm: h * 0.58, wMm: w - qrSz - 13, hMm: h * 0.26, fontSizePt: fs(16), prefix: 'Karar: 2026/', color: '#7f1d1d', hAlign: 'left' }, 2),
      makeQrEl({ name: 'Esas-Karar QR', xMm: w - qrSz - 5.5, yMm: h * 0.38, wMm: qrSz, hMm: qrSz, dataTemplate: '{{sayac_1}} | {{sayac_2}}' }),
      makeTextEl({ name: 'Tarih', xMm: 5, yMm: h * 0.84, wMm: w - 10, hMm: h * 0.11, text: 'Oluşturma: {{tarih}}', fontSizePt: fs(7), bold: false, hAlign: 'left', color: '#64748b' }),
    ];
    return base;
  }

  if (presetId === 'kargo_alici') {
    base.name = 'Kargo / Tebligat / Zarf (CSV)';
    base.dataMode = 'csv';
    base.rangeByEnd = false;
    base.csvHeaders = ['Alici', 'Adres', 'IlIlce', 'TakipNo'];
    base.csvRows = [
      { Alici: 'Örnek Kurum Yazı İşleri', Adres: 'Camili Mah. Resmi Daireler Kampüsü No:1', IlIlce: 'Adapazarı / SAKARYA', TakipNo: 'KRG-2026-0001' },
      { Alici: 'Örnek Alıcı A.Ş.', Adres: 'Atatürk Cad. Örnek İş Merkezi Kat:3', IlIlce: 'Çankaya / ANKARA', TakipNo: 'KRG-2026-0002' },
      { Alici: 'Örnek Müdürlük Arşiv Birimi', Adres: 'Cumhuriyet Bulvarı No:45', IlIlce: 'Konak / İZMİR', TakipNo: 'KRG-2026-0003' },
      { Alici: 'Örnek Şube Evrak Kayıt', Adres: 'İstasyon Mah. Adalet Sok. No:12', IlIlce: 'Kadıköy / İSTANBUL', TakipNo: 'KRG-2026-0004' },
    ];
    const qrSz = Math.min(18, Math.max(11, h * 0.28));
    base.elements = [
      makeShapeEl({ name: 'Çerçeve', xMm: 2, yMm: 2, wMm: w - 4, hMm: h - 4, strokeColor: '#334155', strokeWidthPt: 1, strokeStyle: 'solid', borderRadiusMm: 1.5 }),
      makeTextEl({ name: 'Gönderen', xMm: 4, yMm: 3, wMm: w - 8, hMm: h * 0.19, text: 'GÖNDEREN: Örnek Kurum Adı · Yazı İşleri Müdürlüğü', fontSizePt: fs(7.5), bold: false, hAlign: 'left', color: '#475569' }),
      makeShapeEl({ name: 'Ayırıcı', shapeKind: 'line', xMm: 4, yMm: h * 0.23, wMm: w - 8, hMm: 1, strokeColor: '#0f172a', strokeWidthPt: 1 }),
      makeTextEl({ name: 'Alıcı Başlık', xMm: 4, yMm: h * 0.27, wMm: w - qrSz - 10, hMm: h * 0.11, text: 'ALICI:', fontSizePt: fs(7.5), bold: true, hAlign: 'left', color: '#9b1c1c' }),
      makeTextEl({ name: 'Alıcı Adı', xMm: 4, yMm: h * 0.36, wMm: w - qrSz - 10, hMm: h * 0.18, text: '{{Alici}}', fontSizePt: fs(11), bold: true, hAlign: 'left', color: '#0f172a' }),
      makeTextEl({ name: 'Alıcı Adresi', xMm: 4, yMm: h * 0.55, wMm: w - qrSz - 10, hMm: h * 0.24, text: '{{Adres}}', fontSizePt: fs(8.5), bold: false, hAlign: 'left', color: '#334155' }),
      makeTextEl({ name: 'İl / İlçe', xMm: 4, yMm: h * 0.79, wMm: w - qrSz - 10, hMm: h * 0.14, text: '{{IlIlce}}', fontSizePt: fs(9.5), bold: true, hAlign: 'left', color: '#0f172a' }),
      makeQrEl({ name: 'Takip QR', xMm: w - qrSz - 4.5, yMm: h * 0.34, wMm: qrSz, hMm: qrSz, dataTemplate: '{{TakipNo}} | {{Alici}}' }),
      makeTextEl({ name: 'Takip No', xMm: w - qrSz - 7, yMm: h * 0.78, wMm: qrSz + 4, hMm: h * 0.14, text: '{{TakipNo}}', fontSizePt: fs(6.5), bold: true, color: '#334155' }),
    ];
    return base;
  }

  if (presetId === 'archive_barcode') {
    base.name = 'Arşiv / Koli (Barkodlu)';
    base.elements = [
      makeShapeEl({ name: 'Çerçeve', xMm: 2, yMm: 2, wMm: w - 4, hMm: h - 4, strokeColor: '#1e293b', strokeWidthPt: 1, strokeStyle: 'solid', borderRadiusMm: 1 }),
      makeTextEl({ name: 'Birim', xMm: 4, yMm: 5, wMm: w - 8, hMm: h * 0.2, text: 'SAKARYA 1. ASLİYE CEZA MAHKEMESİ', fontSizePt: fs(10), bold: true, color: '#1e293b' }),
      makeCounterEl({ name: 'Kutu / Dosya No', key: 'sayac_1', xMm: 4, yMm: h * 0.28, wMm: w - 8, hMm: h * 0.32, fontSizePt: fs(24), prefix: '2026/', padDigits: 4, color: '#000000' }),
      makeBarcodeEl({ name: 'Barkod (Code 128)', xMm: 10, yMm: h * 0.63, wMm: w - 20, hMm: Math.max(12, h * 0.28), symbology: 'code128', dataTemplate: '{{sayac_1}}', includeText: true }),
    ];
    return base;
  }

  if (presetId === 'envanter_demirbas') {
    base.name = 'Demirbaş / Envanter Etiketi';
    base.elements = [
      makeShapeEl({ name: 'Çerçeve', xMm: 2, yMm: 2, wMm: w - 4, hMm: h - 4, strokeColor: '#b45309', strokeWidthPt: 1.5, strokeStyle: 'solid', borderRadiusMm: 1.5 }),
      makeShapeEl({ name: 'Üst Şerit', xMm: 2, yMm: 2, wMm: w - 4, hMm: h * 0.22, fillColor: '#b45309', strokeWidthPt: 0, strokeStyle: 'none', borderRadiusMm: 1 }),
      makeTextEl({ name: 'Kurum Demirbaş', xMm: 4, yMm: 2.5, wMm: w - 8, hMm: h * 0.20, text: 'KURUM DEMİRBAŞ KAYIT ETİKETİ', fontSizePt: fs(9.5), bold: true, color: '#ffffff' }),
      makeCounterEl({ name: 'Demirbaş No', key: 'sayac_1', xMm: 4, yMm: h * 0.28, wMm: w - 8, hMm: h * 0.26, fontSizePt: fs(20), prefix: 'DMB-2026-', padDigits: 4, color: '#0f172a' }),
      makeBarcodeEl({ name: 'Demirbaş Barkod', xMm: 10, yMm: h * 0.56, wMm: w - 20, hMm: Math.max(12, h * 0.26), symbology: 'code128', dataTemplate: '{{sayac_1}}', includeText: false }),
      makeTextEl({ name: 'Kayıt Tarihi', xMm: 4, yMm: h * 0.83, wMm: w - 8, hMm: h * 0.12, text: 'Sayım Tarihi: {{tarih}} · Taşınır Kayıt Kontrolü', fontSizePt: fs(7.5), bold: false, color: '#475569' }),
    ];
    return base;
  }

  if (presetId === 'yaka_karti') {
    base.name = 'Yaka Kartı / İsimlik (CSV)';
    base.dataMode = 'csv';
    base.rangeByEnd = false;
    base.csvHeaders = ['AdSoyad', 'Unvan', 'Kurum'];
    base.csvRows = [
      { AdSoyad: 'Ayşe YILMAZ', Unvan: 'Zabıt Kâtibi', Kurum: 'Sakarya Adliyesi' },
      { AdSoyad: 'Mehmet KAYA', Unvan: 'Yazı İşleri Müdürü', Kurum: 'Ankara Adliyesi' },
      { AdSoyad: 'Zeynep DEMİR', Unvan: 'Bilirkişi', Kurum: 'İstanbul Bölge Kurulu' },
      { AdSoyad: 'Ali ŞAHİN', Unvan: 'Katılımcı', Kurum: 'İzmir Adliyesi' },
    ];
    base.elements = [
      makeShapeEl({ name: 'Dış Çerçeve', xMm: 2, yMm: 2, wMm: w - 4, hMm: h - 4, strokeColor: '#881337', strokeWidthPt: 1.5, strokeStyle: 'solid', borderRadiusMm: 2.5 }),
      makeShapeEl({ name: 'Üst Bant', xMm: 2, yMm: 2, wMm: w - 4, hMm: h * 0.19, fillColor: '#881337', strokeWidthPt: 0, strokeStyle: 'none', borderRadiusMm: 2 }),
      makeTextEl({ name: 'Etkinlik Adı', xMm: 5, yMm: 2.5, wMm: w - 10, hMm: h * 0.17, text: 'HİZMET İÇİ EĞİTİM SEMİNERİ · {{yil}}', fontSizePt: fs(8.5), bold: true, color: '#ffffff' }),
      makeTextEl({ name: 'Ad Soyad', xMm: 5, yMm: h * 0.30, wMm: w - 10, hMm: h * 0.28, text: '{{AdSoyad}}', fontSizePt: fs(21), bold: true, color: '#0f172a', uppercaseTr: false }),
      makeTextEl({ name: 'Unvan', xMm: 5, yMm: h * 0.59, wMm: w - 10, hMm: h * 0.16, text: '{{Unvan}}', fontSizePt: fs(11.5), bold: true, color: '#881337' }),
      makeTextEl({ name: 'Kurum', xMm: 5, yMm: h * 0.76, wMm: w - 10, hMm: h * 0.16, text: '{{Kurum}}', fontSizePt: fs(10), bold: false, color: '#475569' }),
    ];
    return base;
  }

  if (presetId === 'raf_bolum') {
    base.name = 'Raf / Çekmece Ayracı (Harf)';
    base.rangeByEnd = false;
    base.totalLabels = 24;
    base.elements = [
      makeShapeEl({ name: 'Çerçeve', xMm: 2, yMm: 2, wMm: w - 4, hMm: h - 4, strokeColor: '#0f172a', strokeWidthPt: 2, strokeStyle: 'solid', borderRadiusMm: 1 }),
      makeTextEl({ name: 'Üst Etiket', xMm: 4, yMm: h * 0.10, wMm: w - 8, hMm: h * 0.18, text: 'ARŞİV BÖLÜM / RAF', fontSizePt: fs(10), bold: true, color: '#475569' }),
      makeCounterEl({ name: 'Raf Harfi', key: 'sayac_1', xMm: 4, yMm: h * 0.28, wMm: w - 8, hMm: h * 0.52, fontSizePt: fs(42), prefix: 'RAF ', suffix: '', format: 'alpha_upper', color: '#0f172a' }),
      makeTextEl({ name: 'Alt Bilgi', xMm: 4, yMm: h * 0.80, wMm: w - 8, hMm: h * 0.12, text: 'Sıra: {{sira}} / {{toplam}}', fontSizePt: fs(8), bold: false, color: '#64748b' }),
    ];
    return base;
  }

  if (presetId === 'urun_fiyat') {
    base.name = 'Ürün / Fiyat Etiketi (Barkod)';
    base.dataMode = 'csv';
    base.rangeByEnd = false;
    base.csvHeaders = ['Urun', 'Fiyat', 'Kod'];
    base.csvRows = [
      { Urun: 'A4 Fotokopi Kağıdı (500\'lü)', Fiyat: '145,00', Kod: '869000000001' },
      { Urun: 'Mavi Pilot Kalem (12\'li Kutu)', Fiyat: '189,50', Kod: '869000000002' },
      { Urun: 'Geniş Klasör (Sırtlı)', Fiyat: '78,00', Kod: '869000000003' },
      { Urun: 'Zımba Makinesi No:24/6', Fiyat: '112,00', Kod: '869000000004' },
    ];
    base.elements = [
      makeShapeEl({ name: 'Çerçeve', xMm: 2, yMm: 2, wMm: w - 4, hMm: h - 4, strokeColor: '#cbd5e1', strokeWidthPt: 1, strokeStyle: 'solid', borderRadiusMm: 1.5 }),
      makeTextEl({ name: 'Ürün Adı', xMm: 4, yMm: h * 0.08, wMm: w - 8, hMm: h * 0.25, text: '{{Urun}}', fontSizePt: fs(11.5), bold: true, color: '#0f172a' }),
      makeTextEl({ name: 'Fiyat', xMm: 4, yMm: h * 0.33, wMm: w - 8, hMm: h * 0.30, text: '{{Fiyat}} ₺', fontSizePt: fs(26), bold: true, color: '#b91c1c' }),
      makeBarcodeEl({ name: 'Ürün Barkod', xMm: 10, yMm: h * 0.65, wMm: w - 20, hMm: Math.max(12, h * 0.26), symbology: 'code128', dataTemplate: '{{Kod}}', includeText: true }),
    ];
    return base;
  }

  if (presetId === 'static_only') {
    base.name = 'Sabit Etiket (Sayaçsız)';
    base.rangeByEnd = false;
    base.totalLabels = sheet.cols * sheet.rows;
    base.elements = [
      makeShapeEl({ name: 'Çerçeve', xMm: 3, yMm: 3, wMm: w - 6, hMm: h - 6, strokeColor: '#0f7ba6', strokeWidthPt: 1.5, strokeStyle: 'solid', borderRadiusMm: 2 }),
      makeTextEl({ name: 'Başlık', xMm: 6, yMm: h * 0.16, wMm: w - 12, hMm: h * 0.28, text: 'SAKARYA ADLİYESİ', fontSizePt: fs(14), bold: true, color: '#0f7ba6' }),
      makeTextEl({ name: 'Alt Başlık', xMm: 6, yMm: h * 0.48, wMm: w - 12, hMm: h * 0.3, text: 'ARŞİVE KALDIRILMIŞTIR\n{{tarih}}', fontSizePt: fs(12), bold: false, color: '#1e293b' }),
    ];
    return base;
  }

  if (presetId === 'spine_90') {
    base.name = 'Klasör Sırtı (Dikey 90°)';
    base.elements = [
      makeTextEl({ name: 'Dikey Birim', xMm: 4, yMm: h * 0.1, wMm: w * 0.45, hMm: h * 0.8, text: '1. ASLİYE CEZA', fontSizePt: fs(12), bold: true, rotation: 90, color: '#0f172a' }),
      makeCounterEl({ name: 'Dikey No', key: 'sayac_1', xMm: w * 0.5, yMm: h * 0.1, wMm: w * 0.42, hMm: h * 0.8, fontSizePt: fs(18), prefix: '2026/', rotation: 90, color: '#9b1c1c' }),
    ];
    return base;
  }

  // Default classic court label
  base.elements = [
    makeTextEl({ name: 'Mahkeme Adı', id: 'txt_mahkeme', xMm: 4, yMm: h * 0.14, wMm: w - 8, hMm: h * 0.3, text: 'SAKARYA 1. ASLİYE CEZA MAHKEMESİ', fontSizePt: fs(12), bold: true, color: '#000000' }),
    makeTextEl({ name: 'Ara Satır (İsteğe Bağlı)', id: 'txt_ara', xMm: 4, yMm: h * 0.42, wMm: w - 8, hMm: h * 0.12, text: '', fontSizePt: fs(10), bold: false, color: '#334155' }),
    makeCounterEl({ name: 'Dosya Numarası', id: 'cnt_dosya', key: 'sayac_1', xMm: 4, yMm: h * 0.52, wMm: w - 8, hMm: h * 0.34, fontSizePt: fs(22), prefix: '2026/', color: '#000000' }),
  ];
  return base;
}

export function indexToAlpha(n: number): string {
  if (n <= 0) return 'A';
  let x = Math.floor(n);
  let out = '';
  while (x > 0) {
    x--;
    out = String.fromCharCode(65 + (x % 26)) + out;
    x = Math.floor(x / 26);
  }
  return out;
}

export function computeCounterRawNumber(c: CounterElement, seqIndex: number): number {
  if (!c.enabled) return c.start;
  const rep = Math.max(1, Math.round(c.repeatEach || 1));
  const stepIdx = Math.floor(seqIndex / rep);
  let baseStart = Math.round(c.start || 0);
  if (c.stepMode === 'odd') {
    if (Math.abs(baseStart) % 2 === 0) baseStart += 1;
    return baseStart + stepIdx * 2;
  }
  if (c.stepMode === 'even') {
    if (Math.abs(baseStart) % 2 === 1) baseStart += 1;
    return baseStart + stepIdx * 2;
  }
  const stp = c.step === 0 ? 1 : Math.round(c.step);
  return baseStart + stepIdx * stp;
}

export function formatCounterValue(c: CounterElement, seqIndex: number): string {
  const raw = computeCounterRawNumber(c, seqIndex);
  let body: string;
  if (c.format === 'alpha_upper') {
    body = indexToAlpha(raw);
  } else if (c.format === 'tr_group') {
    body = raw.toLocaleString('tr-TR');
  } else {
    body = c.padDigits > 0 ? String(raw).padStart(c.padDigits, '0') : String(raw);
  }
  return `${c.prefix}${body}${c.suffix}`;
}

export function computeTotalLabelCount(design: StudioDesign): number {
  if (design.dataMode === 'list') {
    const lines = design.listText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    return Math.min(5000, lines.length);
  }
  if (design.dataMode === 'csv') {
    return Math.min(5000, design.csvRows.length);
  }
  const primary = design.elements.find((e): e is CounterElement => e.type === 'counter' && e.visible && e.enabled);
  if (design.rangeByEnd && primary) {
    const start = Math.round(primary.start || 0);
    const end = Math.round(design.endNum || 0);
    const rep = Math.max(1, Math.round(primary.repeatEach || 1));
    if (primary.stepMode === 'odd') {
      const s = Math.abs(start) % 2 === 0 ? start + 1 : start;
      if (end < s) return 0;
      return Math.min(5000, (Math.floor((end - s) / 2) + 1) * rep);
    }
    if (primary.stepMode === 'even') {
      const s = Math.abs(start) % 2 === 1 ? start + 1 : start;
      if (end < s) return 0;
      return Math.min(5000, (Math.floor((end - s) / 2) + 1) * rep);
    }
    const step = primary.step === 0 ? 1 : Math.round(primary.step);
    if (step > 0) {
      if (end < start) return 0;
      return Math.min(5000, (Math.floor((end - start) / step) + 1) * rep);
    }
    if (end > start) return 0;
    return Math.min(5000, (Math.floor((start - end) / Math.abs(step)) + 1) * rep);
  }
  return Math.max(0, Math.min(5000, Math.round(design.totalLabels || 1)));
}

export interface LabelContext {
  seqIndex: number; // 0-based index among real labels
  total: number;
  tokens: Record<string, string>;
}

export function buildLabelContext(design: StudioDesign, seqIndex: number, total: number): LabelContext {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = String(now.getFullYear());

  const tokens: Record<string, string> = {
    sira: String(seqIndex + 1),
    toplam: String(total),
    tarih: `${dd}.${mm}.${yyyy}`,
    yil: yyyy,
    ay: mm,
    gun: dd,
  };

  if (design.dataMode === 'list') {
    const lines = design.listText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    tokens['satir'] = lines[seqIndex] ?? '';
  }
  if (design.dataMode === 'csv' && design.csvRows[seqIndex]) {
    for (const [k, v] of Object.entries(design.csvRows[seqIndex])) {
      tokens[k] = v;
      tokens[k.toLocaleLowerCase('tr-TR')] = v;
    }
  }

  // First pass: counters
  let cIdx = 0;
  for (const el of design.elements) {
    if (el.type === 'counter') {
      cIdx++;
      const val = formatCounterValue(el, seqIndex);
      if (el.key) tokens[el.key] = val;
      tokens[`sayac_${cIdx}`] = val;
      tokens[el.id] = val;
    }
  }

  // Second pass: text elements (so QR / Barcode can reference {{metin_1}}!)
  let tIdx = 0;
  for (const el of design.elements) {
    if (el.type === 'text') {
      tIdx++;
      const resolved = resolveTokens(el.text, tokens);
      const finalTxt = el.uppercaseTr ? resolved.toLocaleUpperCase('tr-TR') : resolved;
      tokens[`metin_${tIdx}`] = finalTxt;
      tokens[el.id] = finalTxt;
    }
  }

  return { seqIndex, total, tokens };
}

export function resolveTokens(template: string, tokens: Record<string, string>): string {
  if (!template) return '';
  return template.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, key: string) => {
    if (key in tokens) return tokens[key];
    const low = key.toLocaleLowerCase('tr-TR');
    if (low in tokens) return tokens[low];
    return '';
  });
}

export function isDesignDynamic(design: StudioDesign): boolean {
  if (design.dataMode !== 'sequential') return true;
  if (design.elements.some((e) => e.visible && e.type === 'counter' && e.enabled)) return true;
  return design.elements.some(
    (e) =>
      e.visible &&
      ((e.type === 'text' && /\{\{\s*(sira|satir)\s*\}\}/i.test(e.text)) ||
        ((e.type === 'qr' || e.type === 'barcode') && /\{\{\s*(sira|satir|sayac_)\w*\s*\}\}/i.test(e.dataTemplate)))
  );
}

export function parseCsvText(raw: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (!lines.length) return { headers: [], rows: [] };
  const sep = lines[0].includes(';') ? ';' : lines[0].includes('\t') ? '\t' : ',';
  const splitLine = (line: string) => {
    const out: string[] = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (ch === sep && !inQ) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };
  const headers = splitLine(lines[0]).map((h, i) => h || `sutun_${i + 1}`);
  const rows = lines.slice(1).map((line) => {
    const vals = splitLine(line);
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h] = vals[i] ?? ''; });
    return obj;
  });
  return { headers, rows };
}

export function sanitizeImportedDesign(raw: unknown): StudioDesign {
  const parsed = raw as Partial<StudioDesign>;
  if (!parsed || typeof parsed !== 'object' || !parsed.sheet || !Array.isArray(parsed.elements)) {
    throw new Error('Geçersiz şablon dosyası (sheet veya elements eksik).');
  }
  const base = createPresetDesign('classic', parsed.sheet as SheetSpec);
  return {
    ...base,
    ...parsed,
    version: 2,
    sheet: { ...base.sheet, ...parsed.sheet },
    labelStyle: { ...base.labelStyle, ...(parsed.labelStyle || {}) },
    elements: parsed.elements.filter((e) => e && typeof e === 'object' && 'type' in e) as LabelElement[],
  };
}
