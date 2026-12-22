import { yerelYol } from './site-yolu';

export interface Holiday {
  iso: string;
  aciklama: string;
  tur: 1 | 2; // 1 = tam gün, 2 = yarım gün
}

export interface SablonAyarlari {
  dogumTarihiYeri: string;
  telefon: string;
  birimAdi: string;
  amirUnvan: string;
  amirAdSoyad: string;
  amirSicilNo: string;
}

export interface StajKaydi {
  id: string;
  adayAdiSoyadi: string;
  dogumTarihiYeri: string;
  telefon: string;
  birimAdi: string;
  stajSuresi: number;
  amirUnvan: string;
  amirAdSoyad: string;
  amirSicilNo: string;
  baslangic: string; // YYYY-MM-DD
  komisyonaGonderildi: boolean;
  gonderimTarihi: string | null; // YYYY-MM-DD
  createdAt: string;
}

export interface StajState {
  komisyonAdi: string;
  varsayilanSure: number;
  sablon: SablonAyarlari;
  stajlar: StajKaydi[];
  customHolidays: Holiday[];
  removedHolidayKeys: string[];
}

export interface DayPlanItem {
  sira: number;
  iso: string;
  tarih: string; // DD/MM/YYYY
  gunAdi: string;
  imza1: string;
  imza2: string;
  tatilAciklama: string;
  durum: 'is' | 'yarim' | 'tam';
}

export const DEFAULT_KOMISYON_ADI =
  'Sakarya Adlî Yargı İlk Derece Mahkemesi Adalet Komisyonu Başkanlığı';

export const DEFAULT_SABLON: SablonAyarlari = {
  dogumTarihiYeri: '… / … / …… - ……',
  telefon: '05XX XXX XX XX',
  birimAdi: '…… Mahkemesi',
  amirUnvan: 'Hâkim',
  amirAdSoyad: 'Adı Soyadı',
  amirSicilNo: 'Sicil No',
};

const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const SS_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

export function clampSure(raw: number): number {
  const n = Math.trunc(Number(raw));
  if (!Number.isFinite(n)) return 15;
  return Math.max(1, Math.min(30, n));
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function parseIsoDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso ?? '').trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== mo - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

export function parseDateForgiving(raw: string): string | null {
  const s = (raw ?? '').trim();
  if (!s) return null;

  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) return parseIsoDate(`${m[1]}-${m[2]}-${m[3]}`) ? `${m[1]}-${m[2]}-${m[3]}` : null;

  m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(s);
  if (m) {
    const iso = `${m[3]}-${pad2(Number(m[2]))}-${pad2(Number(m[1]))}`;
    return parseIsoDate(iso) ? iso : null;
  }

  m = /^(\d{2})(\d{2})(\d{4})$/.exec(s);
  if (m) {
    const iso = `${m[3]}-${m[2]}-${m[1]}`;
    return parseIsoDate(iso) ? iso : null;
  }

  m = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(s);
  if (m) {
    const iso = `${m[1]}-${m[2]}-${m[3]}`;
    return parseIsoDate(iso) ? iso : null;
  }

  return null;
}

export function dateToIso(dt: Date): string {
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

export function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

export function addDaysIso(iso: string, days: number): string {
  const dt = parseIsoDate(iso);
  if (!dt) return iso;
  dt.setUTCDate(dt.getUTCDate() + days);
  return dateToIso(dt);
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const a = parseIsoDate(fromIso);
  const b = parseIsoDate(toIso);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function fmtDateTr(iso: string): string {
  const dt = parseIsoDate(iso);
  if (!dt) return iso;
  return `${pad2(dt.getUTCDate())}/${pad2(dt.getUTCMonth() + 1)}/${dt.getUTCFullYear()}`;
}

export function excelSerialDate(iso: string): number {
  const dt = parseIsoDate(iso);
  if (!dt) throw new Error(`Geçersiz tarih: ${iso}`);
  return Math.round(dt.getTime() / 86_400_000) + 25569;
}

export function getBitisIso(kayit: Pick<StajKaydi, 'baslangic' | 'stajSuresi'>): string {
  return addDaysIso(kayit.baslangic, clampSure(kayit.stajSuresi) - 1);
}

export function holidayKey(h: Pick<Holiday, 'iso' | 'tur'>): string {
  return `${(h.iso ?? '').trim()}|${h.tur === 2 ? '2' : '1'}`;
}

export function buildEffectiveHolidays(
  officialHolidays: Holiday[],
  customHolidays: Holiday[],
  removedKeys: string[],
): Holiday[] {
  const removed = new Set((removedKeys ?? []).map(k => k.toLowerCase()));
  const map = new Map<string, Holiday>();

  for (const h of officialHolidays ?? []) {
    if (!h?.iso || !parseIsoDate(h.iso)) continue;
    const tur: 1 | 2 = h.tur === 2 ? 2 : 1;
    const key = holidayKey({ iso: h.iso, tur });
    if (removed.has(key.toLowerCase())) continue;
    map.set(key.toLowerCase(), {
      iso: h.iso.trim(),
      aciklama: (h.aciklama ?? '').trim() || 'Resmî Tatil',
      tur,
    });
  }

  for (const h of customHolidays ?? []) {
    if (!h?.iso || !parseIsoDate(h.iso)) continue;
    const tur: 1 | 2 = h.tur === 2 ? 2 : 1;
    const key = holidayKey({ iso: h.iso, tur });
    map.set(key.toLowerCase(), {
      iso: h.iso.trim(),
      aciklama: (h.aciklama ?? '').trim() || 'Özel Tatil',
      tur,
    });
  }

  return [...map.values()].sort((a, b) => a.iso.localeCompare(b.iso) || a.tur - b.tur);
}

export function buildDayPlan(
  baslangicIso: string,
  sure: number,
  holidays: Holiday[],
): DayPlanItem[] {
  const etkinSure = clampSure(sure);
  const byDate = new Map<string, Holiday[]>();
  for (const h of holidays ?? []) {
    const key = (h?.iso ?? '').trim();
    if (!key) continue;
    const list = byDate.get(key) ?? [];
    list.push(h);
    byDate.set(key, list);
  }

  const plan: DayPlanItem[] = [];
  for (let i = 0; i < etkinSure; i++) {
    const iso = addDaysIso(baslangicIso, i);
    const dt = parseIsoDate(iso)!;
    const dayOfWeek = dt.getUTCDay(); // 0=Pazar, 6=Cumartesi
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const hits = byDate.get(iso) ?? [];

    let imza1 = '';
    let imza2 = '';
    let tatilAciklama = '';
    let durum: DayPlanItem['durum'] = 'is';

    if (hits.length > 0) {
      const hasFull = hits.some(h => h.tur === 1);
      if (hasFull || isWeekend) {
        imza1 = 'TATİL';
        imza2 = 'TATİL';
        tatilAciklama = hits.map(h => h.aciklama).filter(Boolean).join(' / ');
        durum = 'tam';
      } else {
        // Yarım gün tatil: öğleden sonra tatil olduğu için yalnız ikinci imza sütununa TATİL yazılır.
        imza1 = '';
        imza2 = 'TATİL';
        tatilAciklama = hits
          .map(h =>
            h.aciklama.toLocaleLowerCase('tr-TR').includes('yarım gün')
              ? h.aciklama
              : `${h.aciklama} (Yarım Gün)`,
          )
          .join(' / ');
        durum = 'yarim';
      }
    } else if (isWeekend) {
      imza1 = 'TATİL';
      imza2 = 'TATİL';
      tatilAciklama = dayOfWeek === 6 ? 'Cumartesi' : 'Pazar';
      durum = 'tam';
    }

    plan.push({
      sira: i + 1,
      iso,
      tarih: fmtDateTr(iso),
      gunAdi: GUNLER[dayOfWeek],
      imza1,
      imza2,
      tatilAciklama,
      durum,
    });
  }
  return plan;
}

export function formatKomisyonHeader(raw: string): string {
  const text = (raw ?? '').trim() || DEFAULT_KOMISYON_ADI;
  let upper = text.toLocaleUpperCase('tr-TR');
  if (!upper.includes('\n')) {
    const splitToken = 'ADALET KOMİSYONU BAŞKANLIĞI';
    const idx = upper.indexOf(splitToken);
    if (idx > 0) {
      upper = `${upper.slice(0, idx).trimEnd()}\n${upper.slice(idx).trimStart()}`;
    }
  }
  return upper;
}

export function sanitizeFileName(raw: string): string {
  const cleaned = (raw ?? '')
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001f]+/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || 'StajDefteri';
}

export function suggestFileName(kayit: Pick<StajKaydi, 'adayAdiSoyadi' | 'stajSuresi' | 'baslangic'>): string {
  const aday = sanitizeFileName(kayit.adayAdiSoyadi).slice(0, 40).replace(/_+$/, '');
  const sure = `${clampSure(kayit.stajSuresi)}gun`;
  const tarih = parseIsoDate(kayit.baslangic) ? kayit.baslangic : todayIso();
  return `StajDefteri_${aday}_${sure}_${tarih}.xlsx`;
}

export function normalizeState(raw: Partial<StajState> | null | undefined): StajState {
  const s = raw?.sablon;
  const sablon: SablonAyarlari = {
    dogumTarihiYeri: (s?.dogumTarihiYeri ?? '').trim() || DEFAULT_SABLON.dogumTarihiYeri,
    telefon: (s?.telefon ?? '').trim() || DEFAULT_SABLON.telefon,
    birimAdi: (s?.birimAdi ?? '').trim() || DEFAULT_SABLON.birimAdi,
    amirUnvan: (s?.amirUnvan ?? '').trim() || DEFAULT_SABLON.amirUnvan,
    amirAdSoyad: (s?.amirAdSoyad ?? '').trim() || DEFAULT_SABLON.amirAdSoyad,
    amirSicilNo: (s?.amirSicilNo ?? '').trim() || DEFAULT_SABLON.amirSicilNo,
  };
  return {
    komisyonAdi: (raw?.komisyonAdi ?? '').trim() || DEFAULT_KOMISYON_ADI,
    varsayilanSure: clampSure(raw?.varsayilanSure ?? 15),
    sablon,
    stajlar: Array.isArray(raw?.stajlar) ? raw!.stajlar.filter(Boolean) : [],
    customHolidays: Array.isArray(raw?.customHolidays) ? raw!.customHolidays.filter(Boolean) : [],
    removedHolidayKeys: Array.isArray(raw?.removedHolidayKeys) ? raw!.removedHolidayKeys.filter(Boolean) : [],
  };
}

export function applyTemplateToAllRecords(
  state: StajState,
  prevDogum?: string,
  prevTel?: string,
): StajState {
  const tpl = state.sablon;
  for (const r of state.stajlar) {
    r.birimAdi = tpl.birimAdi;
    r.amirUnvan = tpl.amirUnvan;
    r.amirAdSoyad = tpl.amirAdSoyad;
    r.amirSicilNo = tpl.amirSicilNo;
    if (
      !r.dogumTarihiYeri?.trim() ||
      r.dogumTarihiYeri === DEFAULT_SABLON.dogumTarihiYeri ||
      (prevDogum && r.dogumTarihiYeri === prevDogum)
    ) {
      r.dogumTarihiYeri = tpl.dogumTarihiYeri;
    }
    if (
      !r.telefon?.trim() ||
      r.telefon === DEFAULT_SABLON.telefon ||
      (prevTel && r.telefon === prevTel)
    ) {
      r.telefon = tpl.telefon;
    }
  }
  return state;
}

function ensureCell(doc: Document, sheetData: Element, rowNum: number, col: string, styleId: string | null): Element {
  const rowStr = String(rowNum);
  const cellRef = `${col}${rowStr}`;
  let rowEl = Array.from(sheetData.getElementsByTagNameNS(SS_NS, 'row')).find(
    r => r.getAttribute('r') === rowStr,
  );
  if (!rowEl) {
    rowEl = doc.createElementNS(SS_NS, 'row');
    rowEl.setAttribute('r', rowStr);
    sheetData.appendChild(rowEl);
  }
  let cellEl = Array.from(rowEl.getElementsByTagNameNS(SS_NS, 'c')).find(
    c => c.getAttribute('r') === cellRef,
  );
  if (!cellEl) {
    cellEl = doc.createElementNS(SS_NS, 'c');
    cellEl.setAttribute('r', cellRef);
    rowEl.appendChild(cellEl);
  }
  if (styleId) {
    cellEl.setAttribute('s', styleId);
  }
  return cellEl;
}

function setInlineText(doc: Document, sheetData: Element, rowNum: number, col: string, value: string, styleId: string | null): void {
  const cell = ensureCell(doc, sheetData, rowNum, col, styleId);
  while (cell.firstChild) cell.removeChild(cell.firstChild);
  if (!value) {
    cell.removeAttribute('t');
    return;
  }
  cell.setAttribute('t', 'inlineStr');
  const isEl = doc.createElementNS(SS_NS, 'is');
  const tEl = doc.createElementNS(SS_NS, 't');
  if (value.startsWith(' ') || value.endsWith(' ') || value.includes('\n')) {
    tEl.setAttributeNS(XML_NS, 'xml:space', 'preserve');
  }
  tEl.textContent = value;
  isEl.appendChild(tEl);
  cell.appendChild(isEl);
}

function setExcelDate(doc: Document, sheetData: Element, rowNum: number, col: string, iso: string, styleId: string): void {
  const cell = ensureCell(doc, sheetData, rowNum, col, styleId);
  while (cell.firstChild) cell.removeChild(cell.firstChild);
  cell.removeAttribute('t');
  const vEl = doc.createElementNS(SS_NS, 'v');
  vEl.textContent = String(excelSerialDate(iso));
  cell.appendChild(vEl);
}

/**
 * StajDefteriCAS (StajEngine.GenerateWorkbookBytes) ile birebir aynı hücre ve stil sözleşmesini uygular.
 * `sablon.xlsx` dosyasının stil, kenarlık, birleştirme ve sharedStrings yapısını bozmadan doldurur.
 */
export async function generateStajXlsx(
  komisyonAdi: string,
  kayit: StajKaydi,
  holidays: Holiday[],
  templateBytes?: Uint8Array,
): Promise<Uint8Array> {
  const { unzipSync, zipSync, strFromU8, strToU8 } = await import('fflate');
  let bytes = templateBytes;
  if (!bytes) {
    const resp = await fetch(yerelYol('/uygulamalar/staj-defteri/sablon.xlsx'));
    if (!resp.ok) throw new Error('Excel şablonu yüklenemedi.');
    bytes = new Uint8Array(await resp.arrayBuffer());
  }

  const zip = unzipSync(bytes);
  const sheetPath = 'xl/worksheets/sheet1.xml';
  const rawXml = zip[sheetPath];
  if (!rawXml) throw new Error('Şablon içinde xl/worksheets/sheet1.xml bulunamadı.');

  const doc = new DOMParser().parseFromString(strFromU8(rawXml), 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('Şablon XML okunamadı.');
  const sheetData = doc.getElementsByTagNameNS(SS_NS, 'sheetData')[0];
  if (!sheetData) throw new Error('Şablonda sheetData düğümü bulunamadı.');

  const sure = clampSure(kayit.stajSuresi);
  const baslangic = kayit.baslangic;
  const bitis = getBitisIso(kayit);
  const plan = buildDayPlan(baslangic, sure, holidays);
  const planBySlot = new Map(plan.map(p => [p.sira, p]));

  // A1: Varsayılan Sakarya komisyonuyla aynıysa orijinal sharedString korunur.
  const kTrim = (komisyonAdi ?? '').trim() || DEFAULT_KOMISYON_ADI;
  const kLower = kTrim.toLocaleLowerCase('tr-TR');
  if (
    kLower !== DEFAULT_KOMISYON_ADI.toLocaleLowerCase('tr-TR') &&
    kLower !== 'sakarya adli yargı ilk derece mahkemesi adalet komisyonu başkanlığı'
  ) {
    setInlineText(doc, sheetData, 1, 'A', formatKomisyonHeader(kTrim), '19');
  }

  // D2..D5: Aday ve birim bilgileri
  setInlineText(doc, sheetData, 2, 'D', (kayit.adayAdiSoyadi ?? '').trim(), '3');
  setInlineText(doc, sheetData, 3, 'D', (kayit.dogumTarihiYeri ?? '').trim(), '3');
  setInlineText(doc, sheetData, 4, 'D', (kayit.telefon ?? '').trim(), '3');
  setInlineText(doc, sheetData, 5, 'D', (kayit.birimAdi ?? '').trim(), '3');

  // 1..30. gün tarih ve imza/TATİL alanları (satır 7..21)
  for (let sira = 1; sira <= 30; sira++) {
    const left = sira <= 15;
    const row = left ? 6 + sira : 6 + sira - 15;
    const dateCol = left ? 'B' : 'F';
    const sig1Col = left ? 'C' : 'G';
    const sig2Col = left ? 'D' : 'H';

    const day = planBySlot.get(sira);
    if (day) {
      setExcelDate(doc, sheetData, row, dateCol, day.iso, '12');
      setInlineText(doc, sheetData, row, sig1Col, day.imza1, day.imza1 ? '6' : '7');
      setInlineText(doc, sheetData, row, sig2Col, day.imza2, day.imza2 ? '6' : '7');
    } else {
      setInlineText(doc, sheetData, row, dateCol, '', null);
      setInlineText(doc, sheetData, row, sig1Col, '', null);
      setInlineText(doc, sheetData, row, sig2Col, '', null);
    }
  }

  // A23..A24: Başlama ve bitirme tarihi
  setInlineText(doc, sheetData, 23, 'A', `STAJA BAŞLAMA TARİHİ : ${fmtDateTr(baslangic)}`, '16');
  setInlineText(doc, sheetData, 24, 'A', `STAJ BİTİRME TARİHİ : ${fmtDateTr(bitis)}`, '16');

  // Satır 25..27 şablonda olduğu gibi korunur.

  // A28: Tasdik metni
  const tasdik = `Yukarıda adı soyadı ve staj tarihleri yazılı bulunan avukat stajyerinin \nMahkememizdeki (${sure}) günlük stajını tamamladığı tasdik olunur. ${fmtDateTr(bitis)}`;
  setInlineText(doc, sheetData, 28, 'A', tasdik, '17');

  // G30: Amir adı soyadı, G31: Ünvan - Sicil
  setInlineText(doc, sheetData, 30, 'G', (kayit.amirAdSoyad ?? '').trim(), '15');
  const unvanSicil = [kayit.amirUnvan?.trim(), kayit.amirSicilNo?.trim()].filter(Boolean).join(' - ');
  setInlineText(doc, sheetData, 31, 'G', unvanSicil, '15');

  const serialized = new XMLSerializer().serializeToString(doc);
  zip[sheetPath] = strToU8(
    serialized.startsWith('<?xml')
      ? serialized
      : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${serialized}`,
  );
  return zipSync(zip);
}
