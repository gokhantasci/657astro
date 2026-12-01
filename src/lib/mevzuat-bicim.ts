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

const SAYI_KELIME =
  '(?:\\d+|on\\s*bir|on\\s*iki|on\\s*üç|on\\s*dört|on\\s*beş|on\\s*altı|on\\s*yedi|on\\s*sekiz|on\\s*dokuz|yirmi(?:\\s+(?:bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz))?|otuz|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on)';
const SURE_PARCA = `${SAYI_KELIME}(?:\\s+(?:buçuk|yıl(?:\\s+${SAYI_KELIME}\\s+ay)?|ay))?`;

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
  {
    tip: 'ceza',
    re: new RegExp(
      `(?:${SURE_PARCA}(?:dan|den|tan|ten)\\s+${SURE_PARCA}(?:ya|ye|a|e)\\s+kadar(?:\\s+(?:olan\\s+)?hapis(?:\\s+cezası(?:na)?)?)?|${SURE_PARCA}(?:dan|den|tan|ten)\\s+${SURE_PARCA}(?:ya|ye|a|e)\\b|${SURE_PARCA}(?:dan|den|tan|ten)\\s+az\\s+olamaz|${SURE_PARCA}(?:ya|ye|a|e)\\s+kadar(?:\\s+(?:olan\\s+)?)?hapis(?:\\s+cezası(?:na)?)?|(?:ağırlaştırılmış\\s+)?müebbet\\s+hapis(?:\\s+cezası(?:na)?)?)`,
      'i',
    ),
  },
  {
    tip: 'para',
    re: new RegExp(
      `(?:${SAYI_KELIME}\\s+güne\\s+kadar\\s+)?(?:adl[îi]|idar[îi])\\s+para\\s+cezas[ıiuüa-zçğıöşü]*`,
      'i',
    ),
  },
  {
    tip: 'artirim',
    re: /(?:yarı\s+oranında|bir\s+kat(?:ına\s+kadar)?|iki\s+kat(?:ına\s+kadar)?|(?:üçte|dörtte|beşte|altıda)\s+(?:bir|iki)(?:i|si)?\s+oranında|üçte\s+birden\s+bir\s+katına\s+kadar|yarısı\s+oranında)(?:\s+(?:artırılır|arttırılır))?|(?:bir\s+kat|iki\s+kat)\s+(?:artırılır|arttırılır)/i,
  },
  {
    tip: 'indirim',
    re: /ceza(?:ya)?\s+verilmez|ceza\s+hükmolunmaz|(?:üçte|dörtte|beşte|altıda|onda|yarısı)\s*(?:bir|iki|üç)?(?:i|si|ünden|inden)?\s+(?:oranında\s+|kadar\s+)?indirilir|cezasından?\s+[^.,;]{1,30}\s+indirilir|indirim\s+yapılır/i,
  },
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

export function maddeMetniBicimle(fikra: string): string {
  const eslesmeler: Eslesme[] = [];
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
      out += mAtif ? atifEtiketiHtml(e.metin, mAtif[1], mAtif[2]) : htmlKacis(e.metin);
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
