import type { MaddeIsareti } from './mevzuat';

const HTML_KACIS: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function htmlKacis(metin: string): string {
  return String(metin).replace(/[&<>"']/g, (ch) => HTML_KACIS[ch] ?? ch);
}

const KANUN_NO_HARITASI: Record<string, string> = {
  TCK: '5237',
  CMK: '5271',
  CGTİK: '5275',
  CGTİHK: '5275',
  ÇKK: '5395',
  KABAHATLER: '5326',
};

const ATIF_RE = /\b(TCK|CMK|CGTİK|CGTİHK|ÇKK|Kabahatler)\s*(?:m\.|md\.|madde)\s*(\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?)((?:[\/\-][0-9A-Za-zÇĞİÖŞÜçğıöşü]+)*)/gi;

function atifEtiketiHtml(tam: string, kanunAd: string, maddeNo: string): string {
  const kanunNo = KANUN_NO_HARITASI[kanunAd.toLocaleUpperCase('tr-TR')] ?? '';
  if (!kanunNo) return htmlKacis(tam);
  const id = `m${maddeNo.toLowerCase().replace('/', '')}`;
  const hedef = `/mevzuat/${kanunNo}/#${id}`;
  return `<a class="mev-atif" href="${htmlKacis(hedef)}" data-mev-atif="${htmlKacis(`${kanunNo}:${id}`)}" data-mev-atif-etiket="${htmlKacis(tam)}">${htmlKacis(tam)}</a>`;
}

export function atiflariLinkle(metin: string): string {
  let out = '';
  let last = 0;
  ATIF_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = ATIF_RE.exec(metin)) !== null) {
    if (m.index > last) out += htmlKacis(metin.slice(last, m.index));
    out += atifEtiketiHtml(m[0], m[1], m[2]);
    last = m.index + m[0].length;
  }
  if (last < metin.length) out += htmlKacis(metin.slice(last));
  return out;
}

export function usulIsaretleriHtml(isaretler: MaddeIsareti[]): string {
  return isaretler.map(({ tur, ad, not }) =>
    `<li><details class="mev-rozet mev-rozet--${htmlKacis(tur)} mev-usul-rozet"><summary>${htmlKacis(ad)}</summary><div class="mev-usul-rozet__not">${atiflariLinkle(not)}</div></details></li>`,
  ).join('');
}

const SAYI_BIRIM =
  'bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan|yüz|bin|milyon';
// "yirmibin", "onsekiz", "on beş" gibi bitişik veya ayrık yazılmış tüm sayı
// kelimelerini yakalar (mevzuat metinlerinde her iki yazım da görülür).
const SAYI_KELIME = `(?:\\d{1,3}(?:\\.\\d{3})+|\\d+|(?:${SAYI_BIRIM})(?:\\s*(?:${SAYI_BIRIM}))*)`;
const SAYI_DAGITIM = `(?:${SAYI_KELIME})(?:er|ar|şer|şar)`;
const SAYI_SURE = `(?:yarım|${SAYI_KELIME}(?:\\s+buçuk)?)`;

// ---- Süre ifadeleri -------------------------------------------------------
// gün / hafta / ay / yıl / sene; "altışar aylık", "üçer aylık", "yılda",
// "beş yıl süreyle", "en fazla iki yıl", "iki yıl veya daha az" gibi yazımlar.
const SURE_BIRIM = '(?:gün|hafta|ay|yıl|sene|saat)';
// Yalnızca gerçek çekim ekleri kabul edilir; "yıldız", "güncel", "ayrımcılık"
// gibi kelimelerin içindeki heceler vurgulanmaz.
const SURE_EK_IC = [
  'lar(?:d[ıiuü]r|[ıiuü]n[ıiuü]?)?',
  'ler(?:d[ıiuü]r|[ıiuü]n[ıiuü]?)?',
  'l[ıiuü]k',
  'l[ıiuü][ğg][ıiuü](?:n[ae])?',
  'larca',
  'lerce',
  'd[ıiuü]n',
  't[ıiuü]n',
  'd[ae]n',
  't[ae]n',
  'd[ıiuü]r',
  't[ıiuü]r',
  '[ıiuü]nd[ae]n',
  '[ıiuü]nd[ae]',
  '[ıiuü]n[ıiuü]n',
  'n[ıiuü]n',
  '[ıiuü]d[ıiuü]r',
  '[ıiuü]n[ıiuü]?',
  'y[ıiuü]',
  'y[ae]',
  'd[ıiuü]',
  't[ıiuü]',
  'd[ae]',
  't[ae]',
  '[ıiuü]',
  '[ae]',
].join('|');
const SURE_EK = `(?:${SURE_EK_IC})?`;
const SURE_SON = `(?:\\s+(?:veya\\s+)?daha\\s+(?:az|fazla)|\\s+(?:az|fazla))?(?:\\s+süre[a-zçğıöşü]*)?`;
const SURE_TEK = `(?<![a-zçğıöşü0-9])(?:en\\s+(?:az|fazla)\\s+|asgari\\s+|azami\\s+)?(?:${SAYI_DAGITIM}\\s+${SURE_BIRIM}${SURE_EK}|${SAYI_SURE}\\s+${SURE_BIRIM}${SURE_EK}|${SURE_BIRIM}(?:${SURE_EK_IC})?)(?![a-zçğıöşü])`;
const SURE_ARALIK = `${SURE_TEK}(?:\\s*(?:[-–—]|ile)\\s*|\\s+)${SURE_TEK}\\s+kadar`;
const IS_GUNU = `(?<![a-zçğıöşü0-9])(?:ilk|${SAYI_SURE})\\s+iş\\s*gün${SURE_EK}(?![a-zçğıöşü])`;
const SURE = `(?:${SURE_ARALIK}|${IS_GUNU}|${SURE_TEK}${SURE_SON})`;
// "yılda en az iki defa", "ayda iki kez" gibi sıklık ifadeleri.
const FREKANS = `${SURE_BIRIM}(?:${SURE_EK_IC})\\s+(?:en\\s+(?:az|fazla)\\s+)?${SAYI_KELIME}\\s+(?:defa|kez)(?![a-zçğıöşü])`;
// Mesafe ifadeleri: "iki yüz metreden yakın mesafe", "elli metre".
const MESAFE_BIRIM = '(?:kilometre|santimetre|metre)';
const MESAFE = `(?<![a-zçğıöşü0-9])(?:${SAYI_SURE}\\s+)?${MESAFE_BIRIM}[a-zçğıöşü]*(?:\\s+(?:yakın|uzak))?(?:\\s+mesafe[a-zçğıöşü]*)?(?![a-zçğıöşü])`;

// ---- Hapis cezası ---------------------------------------------------------
const HAPIS = `hapis(?:\\s+cezas[ıiuüa-zçğıöşü]*)?`;
const CEZA = `(?:${SURE_TEK}(?:\\s+${SURE_TEK})?(?:\\s+kadar)?${SURE_SON}\\s+(?:olan\\s+)?${HAPIS}|${SURE_TEK}\\s+az\\s+ol(?:a)?ma(?:z|mak(?:\\s+üzere)?)(?:\\s+(?:olan\\s+)?${HAPIS})?|(?:ağırlaştırılmış\\s+)?müebbet\\s+${HAPIS})`;

// ---- Para cezaları --------------------------------------------------------
// "beşyüz Türk lirası", "5.000 TL", "bin günden yirmibin güne kadar adlî para
// cezası", "iki bin Türk lirasından elli bin Türk lirasına kadar" yazımları.
const PARA_BIRIM = `(?:Türk\\s+lirası|TL|lira|₺)(?:[’']?(?:n[ıi]n|ndan|nden|na|ne|n[ıi]|s[ıi]|ya|ye|y[ıi]|dan|den|dır|dir|lık|lik))?(?![a-zçğıöşü])`;
const PARA_SAYI = `(?:\\d{1,3}(?:\\.\\d{3})+(?:,\\d+)?|\\d+(?:,\\d+)?|${SAYI_KELIME})`;
const PARA_TUTAR = `(?<![a-zçğıöşü0-9])(?:(?:en\\s+az\\s+${PARA_SAYI}\\s+(?:ve\\s+)?en\\s+fazla\\s+|en\\s+(?:az|fazla)\\s+)?)${PARA_SAYI}\\s*${PARA_BIRIM}`;
const GUN_ARALIK = `(?<![a-zçğıöşü0-9])(?:${SAYI_KELIME}\\s+)?günden\\s+(?:${SAYI_KELIME}\\s+)?güne\\s+kadar`;
const GUN_SINIRI = `(?<![a-zçğıöşü0-9])(?:en\\s+(?:az|fazla)\\s+)?${SAYI_KELIME}\\s+(?:güne\\s+kadar|gün)`;
const PARA_CEZASI = `(?:adl[îi]|idar[îi])\\s+para\\s+ceza(?:s|lar)[a-zçğıöşü]*`;
const PARA = `(?:(?:${GUN_ARALIK}|${GUN_SINIRI})\\s+${PARA_CEZASI}|${PARA_TUTAR}(?:\\s+${PARA_TUTAR})?(?:\\s+kadar)?(?:\\s+(?:daha\\s+)?${PARA_CEZASI})?|${PARA_CEZASI})`;
const PARA_GUN_ESASI = /\b(?:(?:bir|her)\s+gün\s+(?:karşılığı|için)|tam\s+gün\s+sayısı(?:n[ıiuü]n|n[ıiuü])?)(?![a-zçğıöşü])/gi;
const PARA_BAGLAMI = new RegExp(`${PARA_CEZASI}|${PARA_TUTAR}`, 'i');

// ---- Oran / kesir ---------------------------------------------------------
// "üçte biri", "dörtte üçüne", "altıda birinden", "onda birini",
// "yüzde ellisi", "iki katına", "yarısından" gibi tüm yazımlar.
const KESIR_EK = `(?:s[ıiuü]n[ıiuü]n|s[ıiuü]n[ıiuü]|s[ıiuü]nd[ae]n|s[ıiuü]n[ae]|s[ıiuü]|[ıiuü]s[ıiuü]|[ıiuü]n[ıiuü]n|[ıiuü]n[ıiuü]?|[ıiuü]nd[ae]n|[ıiuü]nd[ae]|[ıiuü]n[ae]|nd[ae]n|nd[ae]|n[ıiuü]n|n[ıiuü]|d[ae]n|d[ae]|t[ae]n|t[ae]|y[ae]|[ıiuü]|[ae])?`;
const KESIR_ALT = '(?:bir|iki|üç|dört|dörd|beş|altı|yedi|sekiz|dokuz)';
const KESIR = `(?:(?<![a-zçğıöşü])yarı${KESIR_EK}|(?<![a-zçğıöşü])(?:üçte|dörtte|beşte|altıda|yedide|sekizde|dokuzda|onda|yüzde)\\s+(?:${SAYI_KELIME}|${KESIR_ALT})${KESIR_EK})(?![a-zçğıöşü])`;
const KAT = `(?<![a-zçğıöşü])${SAYI_SURE}\\s+kat(?:[ıiuü](?:n[ıiuü]n|n[ıiuü]|nd[ae]n|nd[ae]|n[ae])?|lar[ıiuü]?)?(?![a-zçğıöşü])`;
const SAYISAL_ORAN = `(?:%\\s*\\d+(?:[,.]\\d+)?|(?<![0-9/])\\d{1,3}\\s*/\\s*\\d{1,3}(?![0-9]|\\s*/)(?=\\s*(?:oran|kadar|art[ıi]r|indir)))`;
const ORAN_TEK = `(?:${KESIR}|${KAT}|${SAYISAL_ORAN})`;
const ORAN = `${ORAN_TEK}(?:\\s*(?:-|–|ile|veya)?\\s*${ORAN_TEK})?(?:\\s+(?:kadar[ıiuü]?|oran[ıi](?:nda|na|n[ıi])?))?`;
// Oranın ardından gelen eylem, araya giren kısa açıklamalarla birlikte yakalanır
// ("yarı oranında, ... bir katına kadar artırılarak hükmolunur" gibi).
const ORAN_EYLEM_ARASI = '[^.;:]{0,60}?';
const ARTIRIM = `${ORAN}${ORAN_EYLEM_ARASI}(?:artırıl|arttırıl|artırım)[a-zçğıöşü]*`;
const INDIRIM = `(?:cezadan\\s+)?${ORAN}${ORAN_EYLEM_ARASI}(?:indiril[a-zçğıöşü]*|azaltıl[a-zçğıöşü]*|eksiltil[a-zçğıöşü]*|eksik\\s+ödenir|indirim\\s+(?:yapıl|uygula)[a-zçğıöşü]*)|ceza(?:ya|sına|sından|dan|da)?\\s+(?:hükmolunmaz|verilmez)|cezadan\\s+indirim\\s+yapıl[a-zçğıöşü]*`;

const TOKENS: Array<{ tip: string; re: RegExp }> = [
  {
    tip: 'numara',
    re: /^(?:Madde|Ek\s+Madde|Geçici\s+Madde|Mükerrer\s+Madde)\s+\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?\s*[–—-]/,
  },
  {
    tip: 'numara',
    re: /(?:^|(?<=[\s–—-]))\(\d+(?:\/[A-Za-z])?\)/,
  },
  {
    tip: 'numara',
    re: /^[a-zçğıöşü]\)/,
  },
  {
    tip: 'degisiklik',
    re: /\((?:Ek\s+fıkra|Ek\s+cümle|Değişik(?:\s+(?:fıkra|cümle|ibare|bent))?|Mülga(?:\s+(?:fıkra|cümle|ibare|bent))?|Ek)\s*:[^)]{2,240}\)/i,
  },
  {
    tip: 'atif',
    re: /\b(?:TCK|CMK|CGTİK|CGTİHK|ÇKK|Kabahatler)\s*(?:m\.|md\.|madde)\s*\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?(?:[\/\-][0-9A-Za-zÇĞİÖŞÜçğıöşü]+)*/i,
  },
  { tip: 'ceza', re: new RegExp(CEZA, 'i') },
  { tip: 'para', re: new RegExp(PARA, 'i') },
  { tip: 'artirim', re: new RegExp(ARTIRIM, 'i') },
  { tip: 'indirim', re: new RegExp(INDIRIM, 'i') },
  { tip: 'sure', re: new RegExp(FREKANS, 'i') },
  { tip: 'sure', re: new RegExp(MESAFE, 'i') },
  { tip: 'sure', re: new RegExp(SURE, 'i') },
  { tip: 'oran', re: new RegExp(ORAN, 'i') },
  {
    tip: 'sikayet',
    re: /(?:mağdurun\s+)?şik[âa]yeti\s+üzerine|şik[âa]yeti\s+h[âa]linde|şik[âa]yet\s+üzerine|şik[âa]yete\s+bağlı|şik[âa]yet\s+aranmaksızın/i,
  },
];

interface Eslesme {
  start: number;
  end: number;
  tip: string;
  metin: string;
}

export function maddeMetniBicimle(fikra: string, atifOlustur = atifEtiketiHtml): string {
  const eslesmeler: Eslesme[] = [];
  if (PARA_BAGLAMI.test(fikra)) {
    for (const m of fikra.matchAll(PARA_GUN_ESASI)) {
      eslesmeler.push({ start: m.index, end: m.index + m[0].length, tip: 'para', metin: m[0] });
    }
  }
  for (const { tip, re } of TOKENS) {
    const flags = re.flags.includes('g') ? re.flags : `${re.flags}g`;
    const gre = new RegExp(re.source, flags);
    let m: RegExpExecArray | null;
    while ((m = gre.exec(fikra)) !== null) {
      if (!m[0]) {
        gre.lastIndex++;
        continue;
      }
      eslesmeler.push({ start: m.index, end: m.index + m[0].length, tip, metin: m[0] });
    }
  }

  // Sıralama: önce erken başlayan; aynı başlangıçta uzun olan kazanır.
  eslesmeler.sort((a, b) => a.start - b.start || b.end - a.end);

  const secilenler: Eslesme[] = [];
  let cursor = 0;
  for (const e of eslesmeler) {
    if (e.start < cursor) continue;
    secilenler.push(e);
    cursor = e.end;
  }

  let out = '';
  let pos = 0;
  for (const e of secilenler) {
    if (e.start > pos) out += htmlKacis(fikra.slice(pos, e.start));
    if (e.tip === 'numara') {
      out += `<strong class="mev-numara">${htmlKacis(e.metin)}</strong>`;
    } else if (e.tip === 'degisiklik') {
      out += `<span class="mev-degisiklik-not">${htmlKacis(e.metin)}</span>`;
    } else if (e.tip === 'atif') {
      const mAtif = /^(TCK|CMK|CGTİK|CGTİHK|ÇKK|Kabahatler)\s*(?:m\.|md\.|madde)\s*(\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?)/i.exec(e.metin);
      out += mAtif ? atifOlustur(e.metin, mAtif[1], mAtif[2]) : htmlKacis(e.metin);
    } else {
      out += `<mark class="mev-v mev-v--${e.tip}">${htmlKacis(e.metin)}</mark>`;
    }
    pos = e.end;
  }
  if (pos < fikra.length) out += htmlKacis(fikra.slice(pos));
  return out;
}

export function kelimeKiyaslaHtml(eski: string, yeni: string): string {
  const a = eski.trim().split(/\s+/);
  const b = yeni.trim().split(/\s+/);
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const parcalar: string[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      parcalar.push(htmlKacis(b[j]));
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      parcalar.push(`<del class="mev-diff-sil">${htmlKacis(a[i])}</del>`);
      i++;
    } else {
      parcalar.push(`<ins class="mev-diff-ekle">${htmlKacis(b[j])}</ins>`);
      j++;
    }
  }
  while (i < m) {
    parcalar.push(`<del class="mev-diff-sil">${htmlKacis(a[i++])}</del>`);
  }
  while (j < n) {
    parcalar.push(`<ins class="mev-diff-ekle">${htmlKacis(b[j++])}</ins>`);
  }
  return parcalar.join(' ');
}
