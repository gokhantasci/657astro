// Resmî ÖDSGM 30.11.2025 GYS soru tipografisi: XSS-güvenli HTML biçimlendirme ve düz metin çıkarımı.

const HTML_ESC: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function esc(metin: string): string {
  return metin.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
}

const OLUMSUZ_SON_RE =
  /(?<![\p{L}\p{N}])(değildir|yanlıştır|sayılmamıştır|sayılmayan|yer\s+almaz|verilmemiştir|bulunmaz|olamaz|yoktur|söylenemez|ilişkilendirilemez|kurulamaz|verilemez|edilemez|yapılamaz|giremez|değinilmemiştir|kullanılmamıştır|çıkarılamaz|gösterilemez|atfedilemez|beklenemez|düşünülemez)(\??)(?![\p{L}\p{N}])/giu;

const SINIR_BELIRTEC_RE =
  /(?<![\p{L}\p{N}])(en\s+az|en\s+çok|en\s+fazla|en\s+geç|azami|asgari|sırasıyla|yalnızca|hariç)(?![\p{L}\p{N}])/giu;

const BOSLUK_RE = /-\s+-\s+-\s+-/g;

function boslukluSoruyuDuzenle(metin: string): string {
  // Eski üretilen sorularda kök, boşluklu öncülden önce geliyordu.
  const legacy = metin.match(/^([^\n]+\?)\s*\n(“[^\n]*\[_+\][^\n]*”)\s*$/u);
  const sirali = legacy ? `${legacy[2]}\n\n${legacy[1].replace(/\başağıdaki\b/u, 'yukarıdaki')}` : metin;
  return sirali.replace(/\[_+\]/g, '- - - -');
}

function duzParcaBicimle(hamParca: string, kokSatiriMi: boolean): string {
  let out = esc(hamParca);
  out = out.replace(BOSLUK_RE, '<span class="gys-bosluk" aria-label="boşluk">- - - -</span>');
  if (!kokSatiriMi) return out;

  // Tırnak içindeki madde başlıklarını resmî kitapçıktaki gibi normal ağırlıkta tut;
  // vurgu kurallarını koruyarak çift sarmalamayı önlemek için önce böleriz.
  const parcalar = out.split(/(“[^”\n]{2,120}”)/g);
  return parcalar
    .map((p, i) => {
      if (i % 2 === 1) return `<span class="gys-soru-alinti">${p}</span>`;
      return p
        .replace(OLUMSUZ_SON_RE, '<u class="gys-vurgu">$1$2</u>')
        .replace(SINIR_BELIRTEC_RE, '<u class="gys-vurgu">$1</u>');
    })
    .join('');
}

function satirBicimle(satir: string, kokSatiriMi: boolean): string {
  // Açık işaretleyicileri (**koyu**, __altı çizili__) otomatik vurgulardan önce ayır.
  const tokenRe = /(\*\*([^*\n]+?)\*\*|__([^_\n]+?)__)/g;
  const cikti: string[] = [];
  let son = 0;
  for (const m of satir.matchAll(tokenRe)) {
    const idx = m.index ?? 0;
    if (idx > son) {
      cikti.push(duzParcaBicimle(satir.slice(son, idx), kokSatiriMi));
    }
    if (m[2] !== undefined) {
      // **...** içinde __...__ veya otomatik olumsuz/sınır vurgusu varsa güvenle işle
      const icParcalar = m[2].split(/(__[^_\n]+?__)/g);
      const ic = icParcalar
        .map((p) =>
          p.startsWith('__') && p.endsWith('__') && p.length > 4
            ? `<u class="gys-vurgu">${esc(p.slice(2, -2))}</u>`
            : duzParcaBicimle(p, true)
        )
        .join('');
      cikti.push(`<strong>${ic}</strong>`);
    } else if (m[3] !== undefined) {
      cikti.push(`<u class="gys-vurgu">${esc(m[3])}</u>`);
    }
    son = idx + m[0].length;
  }
  if (son < satir.length) {
    cikti.push(duzParcaBicimle(satir.slice(son), kokSatiriMi));
  }
  return cikti.join('');
}

/** Arama dizini, sayfa başlığı ve kısa önizlemeler için biçim işaretlerini temizler. */
export function soruDuzMetin(metin: string): string {
  return boslukluSoruyuDuzenle(String(metin || '').replace(/\r\n?/g, '\n'))
    .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
    .replace(/__([^_\n]+?)__/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/** Resmî ÖDSGM kitapçığı tipografisiyle XSS-güvenli HTML soru metni üretir. */
export function soruMetniHtml(metin: string): string {
  const satirlar = boslukluSoruyuDuzenle(String(metin || '').replace(/\r\n?/g, '\n'))
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  if (satirlar.length === 0) return '';
  if (satirlar.length === 1) return satirBicimle(satirlar[0], true);

  return satirlar
    .map((satir, i) => {
      const sonMu = i === satirlar.length - 1;
      const sinif = sonMu ? 'gys-kok-satir' : 'gys-oncul';
      return `<span class="${sinif}">${satirBicimle(satir, sonMu)}</span>`;
    })
    .join('');
}
