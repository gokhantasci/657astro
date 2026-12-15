import { karistir, soruyuHazirla, type GysSoru, type HazirSoru } from './gys-motor';
import { soruMetniHtml } from './gys-soru-bicim';
import { maddeMetniBicimle } from './mevzuat-bicim';

export interface SureKaydi {
  id: string;
  bolumler: string[];
  kanun: string;
  madde: string;
  konu: string;
  sure: string;
  birim: string;
  baslangic: string;
  istisna: string;
  mevzuatUrl?: string;
  surum: string;
  yururlukBaslangici?: string;
}

export const GYS_ILAN_TARIHI = '2025-08-20';

export function surelerTariheGore<T extends Pick<SureKaydi, 'yururlukBaslangici'>>(sureler: readonly T[], tarih = GYS_ILAN_TARIHI): T[] {
  return sureler.filter((sure) => !sure.yururlukBaslangici || sure.yururlukBaslangici <= tarih);
}

export interface CezaKaydi {
  id: string;
  bolumler: string[];
  kanun: string;
  madde: string;
  fiil: string;
  kosul: string;
  yaptirimTuru: string;
  altUstSinir: string;
  birlikteAlternatif: string;
  mevzuatUrl: string;
  surum: string;
}

export interface KartKaydi {
  id: string;
  bolumler: string[];
  kanun: string;
  baslik: string;
  ipucu: string;
  acilim: string;
  sinir: string;
  kaynak: string;
  mevzuatUrl: string;
  surum: string;
}

export interface MevzuatMaddeKaydi {
  id: string;
  no: string;
  baslik: string;
  kapsam?: string;
  fikralar: string[];
  /** Bu maddeden önce gelen başlık satırları (mevzuat.gov.tr metninde başlık maddeden sonra yer alır). */
  ustBasliklar?: string[];
}

export interface MevzuatKaydi {
  kod: string;
  ad: string;
  grup: string;
  bolumler: string[];
  surum: string;
  url: string;
  mevzuatUrl?: string;
  maddeSayisi?: number;
  maddeler?: MevzuatMaddeKaydi[];
}

export interface BelgeBaglam {
  kategoriAd: string;
  kategoriYol: string;
  tarih?: string;
  surumNotu?: string;
  mevzuatTarihi?: string;
  /** Sınav Mevzuat Kitabı gövde yazı boyutu (punto, 7.5–13, varsayılan 9). */
  yaziBoyutuPt?: number;
  /** Basım yazı tipi kimliği (KITAP_FONTLARI); verilmezse Georgia. */
  yaziTipi?: string;
  /** Kitapta her mevzuatın sonuna eklenecek kısa not, süre, ceza ve şifre kayıtları (kategoriye göre süzülmüş). */
  ek?: { sureler: SureKaydi[]; cezalar: CezaKaydi[]; kartlar: KartKaydi[] };
  /** Kapakta gösterilen sınav bilgisi: bu kategoriden çıkacak soru, genel sınava oranı, doğru başına puan ve soru çözme barkodu. */
  kapak?: {
    soruKotasi?: number;
    toplamSoru?: number;
    /** Sınav puanı (ilanda 100 üzerinden). */
    tamPuan?: number;
    testUrl?: string;
    qrSvg?: string;
  };
}

const esc = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const ORTAK_CSS = `
@page{size:A4;margin:14mm 12mm 16mm 12mm;@bottom-right{content:"Sayfa " counter(page) " / " counter(pages);font-size:8pt;color:#475569;}}
*{box-sizing:border-box;}
body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;margin:0;padding:14px;font-size:10pt;line-height:1.45;background:#fff;}
.ust{border:2px solid #0f172a;border-top:5px solid #991b1b;padding:12px 14px;border-radius:6px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;}
.ust h1{margin:0 0 4px;font-size:13.5pt;color:#0f172a;}
.ust__meta{margin:0;font-size:8.5pt;color:#334155;}
.ust__link{font-size:9pt;font-weight:700;color:#0f172a;text-decoration:underline;white-space:nowrap;}
.uyari{border:1px solid #475569;background:#f8fafc;padding:8px 10px;border-radius:4px;margin-bottom:12px;font-size:8.8pt;}
table{width:100%;border-collapse:collapse;margin-bottom:14px;font-size:9pt;}
thead{display:table-header-group;}
tr{break-inside:avoid;}
th,td{border:1px solid #334155;padding:6px 8px;text-align:left;vertical-align:top;}
th{background:#e2e8f0;color:#0f172a;font-weight:700;}
tbody tr:nth-child(even){background:#f8fafc;}
.kartlar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}
.kart{border:1.5px solid #0f172a;border-radius:6px;padding:9px 11px;break-inside:avoid;background:#fff;}
.kart h3{margin:0 0 4px;font-size:10pt;}
.kart__ipucu{display:inline-block;border:1px solid #0f172a;font-weight:700;padding:2px 7px;border-radius:4px;font-size:9pt;margin-bottom:5px;background:#f1f5f9;}
.kart__acilim{margin:0 0 4px;font-size:9pt;}
.kart__sinir{margin:0 0 4px;font-size:8.3pt;color:#334155;}
.kart__kaynak{margin:0;font-size:8pt;color:#475569;}
.sutunlar{column-count:2;column-gap:20px;column-rule:1px solid #cbd5e1;}
.soru{break-inside:avoid;border:1px solid #94a3b8;border-radius:5px;padding:8px 10px;margin-bottom:10px;background:#fff;}
.soru__ust{display:flex;justify-content:space-between;font-size:8pt;font-weight:700;margin-bottom:4px;color:#334155;}
.soru__metin{margin:0 0 6px;font-weight:600;font-size:9.5pt;}
.soru ul{list-style:none;margin:0;padding:0;display:grid;gap:3px;}
.soru li{font-size:9pt;display:flex;gap:6px;}
.opt{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border:1px solid #0f172a;border-radius:50%;font-size:7.5pt;font-weight:700;flex:0 0 15px;margin-top:2px;}
.cevaplar{page-break-before:always;border-top:2.5px solid #0f172a;padding-top:10px;}
.cevaplar h2{margin:0 0 8px;font-size:11.5pt;}
.haplar{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;margin-bottom:12px;}
.hap{border:1px solid #334155;padding:3px 6px;display:flex;justify-content:space-between;font-size:8.5pt;border-radius:3px;}
.gerekce{break-inside:avoid;border:1px solid #94a3b8;border-left:3px solid #0f172a;padding:6px 8px;margin-bottom:7px;font-size:8.6pt;}
.mev-bolum{page-break-before:always;padding-top:4px;}
.mev-bolum__bas{border:1.5px solid #0f172a;border-left:5px solid #991b1b;background:#f8fafc;padding:9px 12px;border-radius:4px;margin-bottom:10px;}
.mev-bolum__bas h2{margin:0 0 3px;font-size:11.5pt;color:#0f172a;}
.mev-bolum__bas p{margin:0;font-size:8.3pt;color:#334155;}
.mev-madde{margin-bottom:9px;padding-bottom:7px;border-bottom:1px solid #e2e8f0;break-inside:avoid-page;}
.mev-madde__baslik{margin:0 0 3px;font-size:9.6pt;font-weight:700;color:#0f172a;}
.mev-madde__kapsam{margin:0 0 2px;font-size:7.8pt;color:#64748b;}
.mev-madde p{margin:0 0 3px;font-size:9pt;line-height:1.45;text-align:justify;}
.alt{margin-top:16px;padding-top:8px;border-top:1px solid #64748b;display:flex;justify-content:space-between;font-size:8pt;color:#475569;flex-wrap:wrap;gap:8px;}
@media print{body{padding:0;}.ust,.uyari,th,.kart__ipucu{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}
@media (max-width:640px){.sutunlar{column-count:1;}.kartlar{grid-template-columns:1fr;}.haplar{grid-template-columns:repeat(4,1fr);}}
`;

function kabuk(baslik: string, baglam: BelgeBaglam, icerik: string): string {
  const tarih = baglam.tarih || new Date().toISOString().slice(0, 10);
  const surum = baglam.surumNotu || '20.08.2025 PGM İlan Sürümü (Güncel mevzuat ayrıca mevzuat.gov.tr üzerinden kontrol edilmelidir)';
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(baslik)} | gys.657.com.tr</title>
<style>${ORTAK_CSS}</style>
</head>
<body>
<header class="ust">
  <div>
    <h1>${esc(baslik)}</h1>
    <p class="ust__meta"><strong>Kategori yolu:</strong> ${esc(baglam.kategoriYol || baglam.kategoriAd)}</p>
    <p class="ust__meta"><strong>Tarih &amp; Sürüm:</strong> ${esc(tarih)} · ${esc(surum)}</p>
  </div>
  <a class="ust__link" href="https://gys.657.com.tr/" target="_blank" rel="noopener">https://gys.657.com.tr/</a>
</header>
${icerik}
<footer class="alt">
  <span>Kaynak: <a href="https://gys.657.com.tr/">https://gys.657.com.tr/</a> · Siyah-beyaz ve renkli A4 baskıya uygundur.</span>
  <span>Sürüm: ${esc(baglam.surumNotu || '20.08.2025 PGM İlanı')} · Tarih: ${esc(tarih)}</span>
</footer>
</body>
</html>`;
}

// ---- Mevzuat kitabı --------------------------------------------------------
// Kapak, içindekiler ve iki sütunlu (ortadan dikey bölünmüş) A4 sayfalardan oluşan baskı kitabı.
// Madde metni /mevzuat okuyucusunun biçimlendirmesiyle (kalın madde numarası, değişiklik notları,
// süre/ceza/para işaretleri) basılır.

const SITE_ADI = '657.com.tr | GYS';
const SITE_ADRESI = 'gys.657.com.tr';
/** Kapak sayfasındaki hazırlayan imzası. */
const HAZIRLAYAN = { ad: 'Gökhan TAŞÇI', unvan: 'Sakarya Yazı İşleri Müdürü - 139329', dilek: 'Sınavınızda başarılar dilerim.' };

/** mevzuat.gov.tr metninde başlık satırı maddeden SONRA gelir; bu satırlar bir sonraki maddenin başlığıdır. */
const BASLIK_SATIRI_RE = /^(?:[IVXLCDM]{1,6}\.|[A-ZÇĞİÖŞÜ]\.)\s+\S.{1,110}$/u;
const BUYUK_HARF_BASLIK_RE = /^[A-ZÇĞİÖŞÜ0-9 ,\-–’'()/:]{6,110}$/u;

function baslikSatiriMi(satir: string): boolean {
  const t = satir.trim();
  if (!t || /[.;:]$/.test(t)) return false;
  return BASLIK_SATIRI_RE.test(t) || (BUYUK_HARF_BASLIK_RE.test(t) && /[A-ZÇĞİÖŞÜ]{3}/u.test(t));
}

/** Maddenin sonundaki başlık satırlarını bir sonraki maddenin `ustBasliklar` alanına taşır. Kapsam süzmesinden ÖNCE çağrılmalıdır. */
export function maddeBasliklariniDuzelt(maddeler: MevzuatMaddeKaydi[]): MevzuatMaddeKaydi[] {
  const sonuc = maddeler.map((m) => ({ ...m, fikralar: [...(m.fikralar ?? [])], ustBasliklar: [] as string[] }));
  for (let i = 0; i < sonuc.length - 1; i++) {
    const tasinan: string[] = [];
    const f = sonuc[i].fikralar;
    while (f.length > 1 && tasinan.length < 3 && baslikSatiriMi(f[f.length - 1])) tasinan.unshift(f.pop()!);
    sonuc[i + 1].ustBasliklar = tasinan;
  }
  return sonuc;
}

/** Basım için seçilebilen yazı tipleri. Tarayıcı bilgisayarda kurulu olanı kullanır; yoksa listedeki sıradaki yedeğe düşer. Tümü Türkçe karakterleri destekler. */
export const KITAP_FONTLARI: { id: string; ad: string; yigin: string; not: string }[] = [
  { id: 'georgia', ad: 'Georgia', yigin: "Georgia, 'Times New Roman', serif", not: 'Varsayılan, kitap baskısı için dengeli' },
  { id: 'times', ad: 'Times New Roman', yigin: "'Times New Roman', Times, serif", not: 'Klasik, sıkı dizgi; daha az sayfa' },
  { id: 'cambria', ad: 'Cambria', yigin: "Cambria, Georgia, 'Times New Roman', serif", not: 'Ekranda ve baskıda okunaklı' },
  { id: 'palatino', ad: 'Palatino', yigin: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif", not: 'Geniş harf aralığı, rahat okuma' },
  { id: 'garamond', ad: 'Garamond', yigin: "Garamond, 'EB Garamond', 'Times New Roman', serif", not: 'İnce ve küçük görünür; punto büyütülebilir' },
  { id: 'segoe', ad: 'Segoe UI (sade)', yigin: "'Segoe UI', Roboto, Arial, sans-serif", not: 'Serifsiz, ekranda net' },
  { id: 'calibri', ad: 'Calibri', yigin: "Calibri, Carlito, 'Segoe UI', Arial, sans-serif", not: 'Serifsiz, dar ve ekonomik' },
  { id: 'arial', ad: 'Arial', yigin: "Arial, Helvetica, sans-serif", not: 'Serifsiz, her cihazda bulunur' },
  { id: 'verdana', ad: 'Verdana (iri)', yigin: "Verdana, Tahoma, 'Segoe UI', sans-serif", not: 'Geniş ve çok okunaklı; daha çok sayfa tutar' },
];
export const kitapFontu = (id?: string) => KITAP_FONTLARI.find((f) => f.id === id) ?? KITAP_FONTLARI[0];

const KITAP_CSS = `
@page{size:A4;margin:17mm 14mm 18mm 14mm;
  @top-left{content:"${SITE_ADI}";font:600 7.5pt 'Segoe UI',Arial,sans-serif;color:#64748b;border-bottom:.5pt solid #94a3b8;padding-bottom:1.5mm;}
  @top-right{content:var(--kitap-ust);font:7.5pt 'Segoe UI',Arial,sans-serif;color:#64748b;border-bottom:.5pt solid #94a3b8;padding-bottom:1.5mm;}
  @bottom-left{content:"${SITE_ADRESI}";font:600 7.5pt 'Segoe UI',Arial,sans-serif;color:#991b1b;}
  @bottom-right{content:counter(page);font:700 8.5pt 'Segoe UI',Arial,sans-serif;color:#0f172a;}}
@page kapak{margin:0;@top-left{content:none;border:0}@top-right{content:none;border:0}@bottom-left{content:none}@bottom-right{content:none}}
*{box-sizing:border-box;}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;}
body{margin:0;background:#fff;color:#111827;font-family:var(--kitap-font);font-size:var(--kitap-boyut,9pt);line-height:1.42;}
.kitap-arac{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;padding:8px 14px;background:#0f172a;color:#f8fafc;font:600 12.5px 'Segoe UI',Arial,sans-serif;border-bottom:2px solid #b91c1c;}
.kitap-arac button{border:1px solid #475569;background:#1e293b;color:#f8fafc;border-radius:6px;padding:4px 10px;cursor:pointer;font:inherit;}
.kitap-arac button:hover{background:#334155;}
.kitap-arac span{color:#cbd5e1;font-variant-numeric:tabular-nums;}
.kitap-arac label{color:#cbd5e1;}
.kitap-arac select{border:1px solid #475569;background:#1e293b;color:#f8fafc;border-radius:6px;padding:3px 6px;font:inherit;}
a{color:inherit;text-decoration:none;}
.kapak{page:kapak;min-height:297mm;display:flex;flex-direction:column;page-break-after:always;break-after:page;background:#fff;}
.kapak__bant{background:#14213d;color:#fff;padding:22mm 20mm 16mm;border-bottom:3mm solid #b91c1c;}
.kapak__marka{font:700 12pt 'Segoe UI',Arial,sans-serif;letter-spacing:.04em;margin:0 0 14mm;}
.kapak__marka span{color:#fca5a5;}
.kapak__tur{font:600 9.5pt 'Segoe UI',Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#cbd5e1;margin:0 0 4mm;}
.kapak h1{font:700 26pt/1.15 var(--kitap-font);margin:0 0 5mm;}
.kapak__yol{font:10.5pt 'Segoe UI',Arial,sans-serif;color:#e2e8f0;margin:0;}
.kapak__govde{padding:14mm 20mm 0;flex:1;}
.kapak__govde h2{font:700 9.5pt 'Segoe UI',Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#991b1b;margin:0 0 3mm;}
.kapak__liste{list-style:none;margin:0 0 10mm;padding:0;font:10pt/1.5 'Segoe UI',Arial,sans-serif;}
.kapak__liste li{display:flex;justify-content:space-between;gap:8mm;padding:1.6mm 0;border-bottom:.5pt solid #cbd5e1;}
.kapak__liste span{color:#475569;white-space:nowrap;}
.kapak__not{font:8.8pt/1.55 'Segoe UI',Arial,sans-serif;color:#334155;border-left:2.5pt solid #b91c1c;padding:1mm 0 1mm 4mm;margin:0 0 8mm;}
.kapak__imza{margin:0;font:10pt/1.55 'Segoe UI',Arial,sans-serif;color:#0f172a;}
.kapak__imza strong{display:block;font:700 12.5pt var(--kitap-font);}
.kapak__imza span{display:block;color:#475569;}
.kapak__imza em{display:block;margin-top:3mm;font:italic 10.5pt var(--kitap-font);color:#991b1b;}
.kapak__alt{padding:8mm 20mm 14mm;border-top:.75pt solid #94a3b8;font:9pt 'Segoe UI',Arial,sans-serif;color:#334155;display:flex;justify-content:space-between;gap:6mm;flex-wrap:wrap;}
.kapak__alt strong{font-size:13pt;color:#0f172a;letter-spacing:.02em;}
.icindekiler{page-break-after:always;break-after:page;}
.icindekiler h2{font:700 15pt 'Segoe UI',Arial,sans-serif;margin:0 0 5mm;padding-bottom:2mm;border-bottom:1.5pt solid #0f172a;}
.icindekiler ol{margin:0 0 8mm;padding:0;list-style:none;counter-reset:bol;font:9.5pt/1.5 'Segoe UI',Arial,sans-serif;}
.icindekiler li{counter-increment:bol;display:grid;grid-template-columns:8mm 1fr auto;gap:3mm;padding:1.6mm 0;border-bottom:.5pt dotted #94a3b8;}
.icindekiler li::before{content:counter(bol);font-weight:700;color:#991b1b;}
.icindekiler li span{color:#475569;white-space:nowrap;}
.icindekiler li{align-items:baseline;}
.icindekiler .toc-aralik{grid-column:2 / -1;list-style:none;margin:1mm 0 0;padding:0;display:flex;flex-wrap:wrap;gap:1mm 2.5mm;font:8.2pt/1.4 'Segoe UI',Arial,sans-serif;}
.icindekiler .toc-aralik li{display:inline-block;border:0;padding:0;margin:0;counter-increment:none;}
.icindekiler .toc-aralik li::before{content:none;}
.icindekiler .toc-aralik a{display:inline-block;padding:.4mm 1.8mm;border:.5pt solid #94a3b8;border-radius:1mm;color:#0f172a;background:#f8fafc;}
.icindekiler .toc-aralik a.toc-ek{border-color:#991b1b;color:#991b1b;font-weight:700;}
.mev-ek{page-break-before:always;break-before:page;font-family:'Segoe UI',Arial,sans-serif;}
.mev-ek__bas{border-top:2pt solid #991b1b;border-bottom:.75pt solid #14213d;padding:2.5mm 0 2mm;margin:0 0 4mm;}
.mev-ek__bas h3{font:700 12pt/1.25 var(--kitap-font);margin:0 0 1mm;color:#0f172a;}
.mev-ek__bas p{margin:0;font:7.8pt/1.45 'Segoe UI',Arial,sans-serif;color:#475569;}
.mev-ek h4{font:700 8.8pt 'Segoe UI',Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#991b1b;margin:4mm 0 1.6mm;break-after:avoid;}
.mev-ek table{width:100%;border-collapse:collapse;margin:0 0 3mm;font:8pt/1.35 'Segoe UI',Arial,sans-serif;}
.mev-ek th,.mev-ek td{border:.5pt solid #64748b;padding:1.2mm 1.8mm;text-align:left;vertical-align:top;}
.mev-ek th{background:#e2e8f0;font-weight:700;}
.mev-ek tr{break-inside:avoid;}
.mev-ek__kartlar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2.5mm;}
.mev-ek__kart{border:.9pt solid #14213d;border-radius:1.2mm;padding:2mm 2.6mm;break-inside:avoid;}
.mev-ek__kart strong{display:block;font:700 8.8pt 'Segoe UI',Arial,sans-serif;margin-bottom:.8mm;}
.mev-ek__kart em{display:block;font:700 8pt 'Segoe UI',Arial,sans-serif;font-style:normal;color:#991b1b;margin-bottom:.8mm;}
.mev-ek__kart p{margin:0 0 .8mm;font:7.8pt/1.4 'Segoe UI',Arial,sans-serif;}
.mev-ek__kart small{color:#64748b;font:7pt 'Segoe UI',Arial,sans-serif;}
.kapak__sinav{display:grid;grid-template-columns:1fr auto;gap:8mm;align-items:center;margin:0 0 8mm;padding:4mm 5mm;border:.9pt solid #14213d;border-radius:1.5mm;font:9.5pt/1.5 'Segoe UI',Arial,sans-serif;}
.kapak__sinav h2{margin:0 0 2mm;}
.kapak__sinav dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:1mm 5mm;}
.kapak__sinav dt{color:#475569;}
.kapak__sinav dd{margin:0;font-weight:700;color:#0f172a;font-variant-numeric:tabular-nums;}
.kapak__qr{text-align:center;font:8pt/1.4 'Segoe UI',Arial,sans-serif;color:#334155;max-width:42mm;}
.kapak__qr svg{display:block;width:36mm;height:36mm;margin:0 auto 1.5mm;}
.kapak__qr strong{display:block;color:#991b1b;font-size:8.5pt;}
.kapak__qr span{word-break:break-all;color:#64748b;font-size:6.5pt;}
.isaret-aciklama{font:8pt/1.6 'Segoe UI',Arial,sans-serif;color:#334155;display:flex;flex-wrap:wrap;gap:2mm 4mm;}
.kitap-bolum{page-break-before:always;break-before:page;}
.kitap-bolum:first-of-type{page-break-before:auto;break-before:auto;}
.kitap-bolum__bas{border-top:3pt solid #14213d;border-bottom:.75pt solid #14213d;padding:3mm 0 2.5mm;margin:0 0 5mm;column-span:all;}
.kitap-bolum__no{font:700 7.5pt 'Segoe UI',Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#991b1b;margin:0 0 1mm;}
.kitap-bolum__bas h2{font:700 14pt/1.25 var(--kitap-font);margin:0 0 1.5mm;color:#0f172a;}
.kitap-bolum__bas p{margin:0;font:7.8pt/1.45 'Segoe UI',Arial,sans-serif;color:#475569;}
.kitap-metin{column-count:2;column-gap:9mm;column-rule:.5pt solid #94a3b8;column-fill:balance;}
.mev-kisim{margin:4mm 0 2mm;padding:1.2mm 0;font:700 7.8pt 'Segoe UI',Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:#14213d;text-align:center;break-after:avoid;break-inside:avoid;}
.mev-ust-baslik{margin:3mm 0 1.2mm;font:700 8.6pt 'Segoe UI',Arial,sans-serif;color:#991b1b;text-align:left;break-after:avoid;}
.mev-madde{margin:0 0 2.6mm;}
.mev-madde--kisa{break-inside:avoid;}
.mev-madde p{margin:0 0 1.1mm;text-align:justify;hyphens:auto;orphans:2;widows:2;}
.mev-madde__etiket{margin:0 0 .8mm;font:700 7pt 'Segoe UI',Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#64748b;}
.mev-numara{font-weight:700;color:#0f172a;}
.mev-degisiklik-not{color:#64748b;font:italic .86em 'Segoe UI',Arial,sans-serif;}
.mev-v{padding:0 .5mm;border-radius:.6mm;}
.mev-v--ceza{background:#fde9c4;border-bottom:.8pt solid #d97706;}
.mev-v--para{background:#d6ebf7;border-bottom:.8pt solid #0369a1;}
.mev-v--artirim{background:#fbd9d9;border-bottom:.8pt solid #b91c1c;}
.mev-v--indirim{background:#d9f1df;border-bottom:.8pt solid #15803d;}
.mev-v--sikayet{background:#e6dcf7;border-bottom:.8pt solid #6d28d9;}
.mev-v--sure{background:#fff3b0;border-bottom:.8pt solid #a16207;}
.mev-v--oran{background:#e2e8f0;border-bottom:.8pt solid #475569;}
.uyari-kutu{border:.75pt solid #475569;background:#f8fafc;padding:3mm 4mm;font:9pt 'Segoe UI',Arial,sans-serif;}
@media screen{
  body{background:#e5e7eb;padding:10mm 0;}
  .sayfa-ekrani{max-width:210mm;margin:0 auto;background:#fff;box-shadow:0 2px 14px rgba(15,23,42,.22);padding:14mm 14mm 16mm;}
  .kapak{min-height:0;margin:0 auto 10mm;max-width:210mm;box-shadow:0 2px 14px rgba(15,23,42,.22);}
  .kapak__alt{margin-top:auto;}
}
@media screen and (max-width:700px){.kitap-metin{column-count:1;}.kapak__bant,.kapak__govde,.kapak__alt{padding-inline:6mm;}.kapak h1{font-size:20pt;}}
@media print{.kitap-arac{display:none !important;}body{background:#fff;padding:0;}.sayfa-ekrani{padding:0;box-shadow:none;max-width:none;}.kapak{box-shadow:none;}}
`;

function cssMetinEsc(s: string): string {
  return String(s ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ');
}

function maddeHtmlUret(mad: MevzuatMaddeKaydi): string {
  const fikralar = mad.fikralar ?? [];
  const govde = fikralar.map((f) => `<p>${maddeMetniBicimle(f)}</p>`).join('');
  const ilkMaddeNoVar = /^(?:Madde|Ek\s+Madde|Geçici\s+Madde|Mükerrer\s+Madde)\s+\S+\s*[–—-]/.test(fikralar[0] ?? '');
  const etiket = ilkMaddeNoVar ? '' : `<p class="mev-madde__etiket">Madde ${esc(mad.no)}${mad.baslik && mad.baslik !== `Madde ${mad.no}` ? ` · ${esc(mad.baslik)}` : ''}</p>`;
  const ust = (mad.ustBasliklar ?? []).map((b) => `<p class="mev-ust-baslik">${esc(b)}</p>`).join('');
  const toplam = fikralar.reduce((t, f) => t + f.length, 0);
  return `${ust}<article class="mev-madde${toplam < 900 ? ' mev-madde--kisa' : ''}" id="m-${esc(mad.id)}">${etiket}${govde}</article>`;
}

const maddeSayisiOku = (no: string): number => Number(`${no ?? ''}`.match(/(\d+)/)?.[1] ?? 0);

/** İçindekiler için bir mevzuatın madde aralıklarını (1–10, 11–20 …) ve her aralığın ilk maddesine bağlantıyı üretir. Ek ve Geçici maddeler ayrı gruplanır. */
function maddeAraliklari(m: MevzuatKaydi): { ad: string; hedef: string; adet: number }[] {
  interface Grup { sira: number; hedef: string; adet: number; ilk: number; son: number; ad: string }
  const gruplar = new Map<string, Grup>();
  for (const mad of m.maddeler ?? []) {
    const metin = `${mad.no ?? ''}`;
    const n = maddeSayisiOku(metin);
    let anahtar: string;
    let sira: number;
    let ad = '';
    if (/^\s*Ek\b/i.test(metin)) { anahtar = 'ek'; sira = 100000; ad = 'Ek maddeler'; }
    else if (/^\s*Geçici\b/i.test(metin)) { anahtar = 'gecici'; sira = 100001; ad = 'Geçici maddeler'; }
    else if (!n) { anahtar = 'diger'; sira = 100002; ad = 'Diğer'; }
    else { sira = Math.floor((n - 1) / 10) * 10 + 1; anahtar = `a${sira}`; }
    const g = gruplar.get(anahtar);
    if (!g) gruplar.set(anahtar, { sira, hedef: `m-${mad.id}`, adet: 1, ilk: n, son: n, ad });
    else { g.adet += 1; g.ilk = Math.min(g.ilk, n); g.son = Math.max(g.son, n); }
  }
  return [...gruplar.values()]
    .sort((a, b) => a.sira - b.sira)
    .map((g) => ({
      // Aralığın gerçek ilk ve son madde numarası gösterilir (ör. m. 1–10, m. 21–22).
      ad: g.ad || (g.ilk === g.son ? `m. ${g.ilk}` : `m. ${g.ilk}–${g.son}`),
      hedef: g.hedef,
      adet: g.adet,
    }));
}

const kodNormal = (s: string) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

/** Bir kaydın bu mevzuata ait olup olmadığı: çalışma bölümü kümeleri kesişir ya da kanun kodu aynıdır. */
function mevzuataAitMi(m: MevzuatKaydi, bolumler: string[], kanun: string): boolean {
  const kume = new Set(m.bolumler ?? []);
  return bolumler.some((b) => kume.has(b)) || kodNormal(kanun) === kodNormal(m.kod);
}

/** Bir mevzuatın sonuna eklenen şifre, süre, ceza ve kısa not bölümü. Kayıt yoksa boş döner. */
function mevzuatEkHtml(m: MevzuatKaydi, no: number, ek: NonNullable<BelgeBaglam['ek']>, kullanilan: Set<string>): string {
  const al = <T extends { id: string; bolumler: string[]; kanun: string }>(liste: T[]) =>
    liste.filter((x) => !kullanilan.has(x.id) && mevzuataAitMi(m, x.bolumler ?? [], x.kanun));
  const sureler = al(ek.sureler);
  const cezalar = al(ek.cezalar);
  const kartlar = al(ek.kartlar);
  [...sureler, ...cezalar, ...kartlar].forEach((x) => kullanilan.add(x.id));
  if (!sureler.length && !cezalar.length && !kartlar.length) return '';
  return ekBolumHtml(`bolum-${no}-ek`, m.ad, sureler, cezalar, kartlar);
}

function ekBolumHtml(id: string, ad: string, sureler: SureKaydi[], cezalar: CezaKaydi[], kartlar: KartKaydi[]): string {
  if (!sureler.length && !cezalar.length && !kartlar.length) return '';
  const parcalar: string[] = [];
  if (kartlar.length) {
    parcalar.push(`<h4>Şifreler ve hatırlatma kartları</h4><div class="mev-ek__kartlar">${kartlar
      .map((k) => `<article class="mev-ek__kart"><strong>${esc(k.baslik)}</strong><em>${esc(k.ipucu)}</em><p>${esc(k.acilim)}</p><p><b>Sınır:</b> ${esc(k.sinir)}</p><small>${esc(k.kaynak)}</small></article>`)
      .join('')}</div>`);
  }
  if (sureler.length) {
    parcalar.push(`<h4>Süreler ve kısa notlar</h4><table><thead><tr><th>Madde</th><th>Konu</th><th>Süre</th><th>Başlangıç</th><th>İstisna</th></tr></thead><tbody>${sureler
      .map((s) => `<tr><td>${esc(s.madde)}</td><td>${esc(s.konu)}</td><td><strong>${esc(s.sure)} ${esc(s.birim)}</strong></td><td>${esc(s.baslangic)}</td><td>${esc(s.istisna)}</td></tr>`)
      .join('')}</tbody></table>`);
  }
  if (cezalar.length) {
    parcalar.push(`<h4>Cezalar ve yaptırımlar</h4><table><thead><tr><th>Madde</th><th>Fiil</th><th>Koşul</th><th>Yaptırım</th><th>Alt / üst sınır</th></tr></thead><tbody>${cezalar
      .map((c) => `<tr><td>${esc(c.madde)}</td><td>${esc(c.fiil)}</td><td>${esc(c.kosul)}</td><td>${esc(c.yaptirimTuru)}</td><td><strong>${esc(c.altUstSinir)}</strong></td></tr>`)
      .join('')}</tbody></table>`);
  }
  const adet = sureler.length + cezalar.length + kartlar.length;
  return `<section class="mev-ek" id="${esc(id)}"><header class="mev-ek__bas"><h3>${esc(ad)}: şifreler, süreler, cezalar ve kısa notlar</h3><p>${kartlar.length} şifre ve kart · ${sureler.length} süre · ${cezalar.length} ceza (${adet} kayıt) · Bu sınav kapsamına göre seçilmiştir.</p></header>${parcalar.join('')}</section>`;
}

const trSayi = (n: number, ondalik = 2) => n.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: ondalik });

/** Kapaktaki sınav bilgisi ve soru çözme barkodu; veri yoksa boş döner. */
function kapakSinavHtml(k: BelgeBaglam['kapak']): string {
  if (!k) return '';
  const { soruKotasi, toplamSoru, qrSvg, testUrl } = k;
  const tam = k.tamPuan ?? 100;
  const satirlar: string[] = [];
  if (soruKotasi && soruKotasi > 0) {
    satirlar.push(`<dt>Sınavda bu kategoriden</dt><dd>${trSayi(soruKotasi, 0)} soru çıkar</dd>`);
    if (toplamSoru && toplamSoru > 0) {
      satirlar.push(`<dt>Genel sınava oranı</dt><dd>%${trSayi((soruKotasi / toplamSoru) * 100, 1)} (${trSayi(toplamSoru, 0)} sorunun ${trSayi(soruKotasi, 0)} tanesi)</dd>`);
    }
  }
  if (toplamSoru && toplamSoru > 0) {
    const puan = tam / toplamSoru;
    satirlar.push(`<dt>Her doğru cevap</dt><dd>${trSayi(puan, 2)} puan (ilanda ${trSayi(tam, 0)} tam puan üzerinden)</dd>`);
    if (soruKotasi && soruKotasi > 0) satirlar.push(`<dt>Bu kategorinin puan değeri</dt><dd>${trSayi(puan * soruKotasi, 2)} puan</dd>`);
  }
  if (!satirlar.length && !qrSvg) return '';
  const qr = qrSvg
    ? `<div class="kapak__qr">${qrSvg}<strong>Bu kategorideki soruları çözmek için barkodu taratınız</strong>${testUrl ? `<span>${esc(testUrl.replace(/^https?:\/\//, ''))}</span>` : ''}</div>`
    : '';
  return `<div class="kapak__sinav"><div><h2>Sınav bilgisi</h2>${satirlar.length ? `<dl>${satirlar.join('')}</dl>` : ''}</div>${qr}</div>`;
}

export function mevzuatKitapcikHtml(mevzuatlar: MevzuatKaydi[], baglam: BelgeBaglam): string {
  const tarih = baglam.tarih || new Date().toISOString().slice(0, 10);
  const gTarih = tarih.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3.$2.$1');
  const surum = baglam.surumNotu || '20.08.2025 PGM ilan sürümü';
  const boyutPt = Math.min(13, Math.max(7.5, Number(baglam.yaziBoyutuPt) || 9));
  const baslik = `${baglam.kategoriAd} · Sınav Mevzuat Kitabı`;
  if (!mevzuatlar.length) {
    return kabuk(`${baglam.kategoriAd} — Sınav Mevzuatı`, baglam, `<div class="uyari">Bu genel konu/kategori için doğrudan tanımlı mevzuat metni bulunmamaktadır.</div>`);
  }
  const metinli = mevzuatlar.filter((m) => Array.isArray(m.maddeler) && m.maddeler.length > 0);
  const toplamMadde = metinli.reduce((t, m) => t + (m.maddeler?.length ?? 0), 0);
  const kapakListe = mevzuatlar
    .map((m) => `<li><strong>${esc(m.ad)}</strong> <span>${m.maddeler?.length ? `${m.maddeler.length} madde` : 'bağlantı'}</span></li>`)
    .join('');
  // Her mevzuatın sonuna sınav kapsamındaki şifre, süre, ceza ve kısa notlar eklenir; hangi mevzuata ait olduğu
  // belli olmayanlar kitabın sonunda "Genel" bölümünde toplanır.
  const ek = baglam.ek && {
    ...baglam.ek,
    sureler: surelerTariheGore(baglam.ek.sureler, baglam.mevzuatTarihi),
  };
  const kullanilan = new Set<string>();
  const ekBolumler = new Map<string, string>();
  if (ek) metinli.forEach((m) => ekBolumler.set(m.kod, mevzuatEkHtml(m, mevzuatlar.indexOf(m) + 1, ek, kullanilan)));
  const artanHtml = ek
    ? ekBolumHtml(
        'bolum-genel-ek',
        'Genel',
        ek.sureler.filter((x) => !kullanilan.has(x.id)),
        ek.cezalar.filter((x) => !kullanilan.has(x.id)),
        ek.kartlar.filter((x) => !kullanilan.has(x.id))
      )
    : '';
  const tocListe =
    mevzuatlar
      .map((m, i) => {
        const aralik = maddeAraliklari(m)
          .map((a) => `<li><a href="#${esc(a.hedef)}" title="${a.adet} madde">${esc(a.ad)}</a></li>`)
          .join('');
        const ekLink = ekBolumler.get(m.kod) ? `<li><a class="toc-ek" href="#bolum-${i + 1}-ek">Şifreler, süreler, cezalar, kısa notlar</a></li>` : '';
        return `<li><a href="#bolum-${i + 1}">${esc(m.ad)}</a><span>${m.maddeler?.length ? `${m.maddeler.length} madde` : 'yalnız bağlantı'}</span>${aralik || ekLink ? `<ul class="toc-aralik">${aralik}${ekLink}</ul>` : ''}</li>`;
      })
      .join('') + (artanHtml ? `<li><a href="#bolum-genel-ek">Genel şifreler, süreler, cezalar, kısa notlar</a><span>ek</span></li>` : '');

  const bolumler = metinli
    .map((m, i) => {
      let sonKisim = '';
      const maddeler = (m.maddeler ?? [])
        .map((mad) => {
          const kisim = mad.kapsam && mad.kapsam !== sonKisim ? `<p class="mev-kisim">${esc(mad.kapsam)}</p>` : '';
          if (mad.kapsam) sonKisim = mad.kapsam;
          return kisim + maddeHtmlUret(mad);
        })
        .join('');
      return `<section class="kitap-bolum mev-bolum" id="bolum-${mevzuatlar.indexOf(m) + 1}" data-mev-kod="${esc(m.kod)}">
        <header class="kitap-bolum__bas">
          <p class="kitap-bolum__no">Bölüm ${i + 1}</p>
          <h2>${esc(m.ad)}</h2>
          <p>${m.maddeler?.length ?? 0} madde · <a href="${esc(m.mevzuatUrl || m.url)}">Resmî mevzuat kaynağı</a></p>
        </header>
        <div class="kitap-metin">${maddeler}</div>
      </section>${ekBolumler.get(m.kod) ?? ''}`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(baslik)} | ${SITE_ADI}</title>
<style>:root{--kitap-ust:"${cssMetinEsc(baglam.kategoriAd)}";--kitap-boyut:${boyutPt}pt;--kitap-font:${kitapFontu(baglam.yaziTipi).yigin};}${KITAP_CSS}</style>
</head>
<body>
<div class="kitap-arac" role="region" aria-label="Yazı boyutu ve yazdırma">
  <label>Yazı tipi: <select id="k-font" aria-label="Yazı tipi">${KITAP_FONTLARI.map((f) => `<option value="${esc(f.id)}"${f.id === kitapFontu(baglam.yaziTipi).id ? ' selected' : ''}>${esc(f.ad)}</option>`).join('')}</select></label>
  <span>Metin boyutu: <strong id="k-pt">${boyutPt}</strong> pt</span>
  <button type="button" onclick="(function(){var p=Math.max(7.5,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kitap-boyut'))-.5);document.documentElement.style.setProperty('--kitap-boyut',p+'pt');document.getElementById('k-pt').textContent=p;})()">A−</button>
  <button type="button" onclick="(function(){var p=Math.min(13,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kitap-boyut'))+.5);document.documentElement.style.setProperty('--kitap-boyut',p+'pt');document.getElementById('k-pt').textContent=p;})()">A+</button>
  <button type="button" onclick="window.print()">Yazdır / PDF</button>
</div>
<section class="kapak">
  <div class="kapak__bant">
    <p class="kapak__marka">657.com.tr <span>|</span> GYS</p>
    <p class="kapak__tur">Sınav Mevzuat Kitabı</p>
    <h1>${esc(baglam.kategoriAd)}</h1>
    <p class="kapak__yol">${esc(baglam.kategoriYol || baglam.kategoriAd)}</p>
  </div>
  <div class="kapak__govde">
    <h2>Kitapta yer alan mevzuat</h2>
    <ul class="kapak__liste">${kapakListe}</ul>
    ${kapakSinavHtml(baglam.kapak)}
    <p class="kapak__not">Bu kitap ${esc(surum)} esas alınarak kategoriye göre hazırlanmıştır${toplamMadde > 0 ? `; ${mevzuatlar.length} mevzuat ve ${toplamMadde.toLocaleString('tr-TR')} madde içerir` : ''}. Hükümlerin güncelliğini sınav öncesinde mevzuat.gov.tr üzerinden kontrol ediniz.</p>
    <p class="kapak__imza"><strong>${esc(HAZIRLAYAN.ad)}</strong><span>${esc(HAZIRLAYAN.unvan)}</span><em>${esc(HAZIRLAYAN.dilek)}</em></p>
  </div>
  <div class="kapak__alt">
    <span><strong>${SITE_ADRESI}</strong><br>Çıkmış sorular, konu çalışması ve deneme sınavları</span>
    <span>Hazırlanma tarihi: ${esc(gTarih)}</span>
  </div>
</section>
<main class="sayfa-ekrani">
<section class="icindekiler">
  <h2>İçindekiler</h2>
  <ol>${tocListe}</ol>
  <div class="isaret-aciklama"><strong>Renkli işaretler:</strong>
    <mark class="mev-v mev-v--sure">süre</mark><mark class="mev-v mev-v--ceza">hapis</mark><mark class="mev-v mev-v--para">para cezası</mark><mark class="mev-v mev-v--artirim">artırım</mark><mark class="mev-v mev-v--indirim">indirim</mark><mark class="mev-v mev-v--oran">oran</mark><mark class="mev-v mev-v--sikayet">şikâyet</mark></div>
</section>
${bolumler}${artanHtml}
</main>
<script>(function(){var f=${JSON.stringify(Object.fromEntries(KITAP_FONTLARI.map((x) => [x.id, x.yigin])))};var s=document.getElementById("k-font");if(s)s.addEventListener("change",function(){document.documentElement.style.setProperty("--kitap-font",f[s.value]||f.georgia);});})();</script>
</body>
</html>`;
}

export function surelerTablosuHtml(sureler: SureKaydi[], baglam: BelgeBaglam): string {
  const liste = surelerTariheGore(sureler, baglam.mevzuatTarihi);
  if (!liste.length) {
    return kabuk(`${baglam.kategoriAd} — Süreler Tablosu`, baglam, `<div class="uyari">Seçili kategori kapsamında tanımlı süre kaydı bulunmamaktadır.</div>`);
  }
  const rows = liste
    .map(
      (s) => `<tr>
        <td>${s.mevzuatUrl ? `<a href="${esc(s.mevzuatUrl)}"><strong>${esc(s.madde)}</strong></a>` : `<strong>${esc(s.madde)}</strong>`}</td>
        <td>${esc(s.konu)}</td>
        <td><strong>${esc(s.sure)}</strong></td>
        <td>${esc(s.birim)}</td>
        <td>${esc(s.baslangic)}</td>
        <td>${esc(s.istisna)}</td>
      </tr>`
    )
    .join('');
  const icerik = `
    <div class="uyari">${liste.length} süre kaydı</div>
    <table>
      <thead><tr><th>Madde / Dayanak</th><th>Konu</th><th>Süre</th><th>Birim</th><th>Başlangıç Anı</th><th>Uzatma / İstisna</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
  return kabuk(`${baglam.kategoriAd} — Tüm Süreler Tablosu`, baglam, icerik);
}

export function cezalarTablosuHtml(cezalar: CezaKaydi[], baglam: BelgeBaglam): string {
  if (!cezalar.length) {
    return kabuk(`${baglam.kategoriAd} — Cezalar ve Yaptırımlar Tablosu`, baglam, `<div class="uyari">Seçili kategori kapsamında doğrudan ceza/yaptırım maddesi bulunmamaktadır.</div>`);
  }
  const rows = cezalar
    .map(
      (c) => `<tr>
        <td>${c.mevzuatUrl ? `<a href="${esc(c.mevzuatUrl)}"><strong>${esc(c.madde)}</strong></a>` : `<strong>${esc(c.madde)}</strong>`}</td>
        <td>${esc(c.fiil)}</td>
        <td>${esc(c.kosul)}</td>
        <td>${esc(c.yaptirimTuru)}</td>
        <td><strong>${esc(c.altUstSinir)}</strong></td>
        <td>${esc(c.birlikteAlternatif)}</td>
      </tr>`
    )
    .join('');
  const icerik = `
    <div class="uyari">Cezalar tablosu fiil, ön koşul, yaptırım türü, alt/üst sınır ve birlikte/alternatif durumu ayrı sütunlarda sunar (${cezalar.length} kayıt).</div>
    <table>
      <thead><tr><th>Dayanak</th><th>Fiil</th><th>Koşul</th><th>Yaptırım Türü</th><th>Alt / Üst Sınır</th><th>Birlikte / Alternatif</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
  return kabuk(`${baglam.kategoriAd} — Tüm Cezalar Tablosu`, baglam, icerik);
}

export function kartlarKitapcikHtml(kartlar: KartKaydi[], baglam: BelgeBaglam): string {
  if (!kartlar.length) {
    return kabuk(`${baglam.kategoriAd} — Hatırlatma Kartları`, baglam, `<div class="uyari">Bu kategoriye atanmış hatırlatma kartı bulunmamaktadır.</div>`);
  }
  const items = kartlar
    .map(
      (k) => `<article class="kart">
        <h3>${esc(k.baslik)}</h3>
        <div class="kart__ipucu">${esc(k.ipucu)}</div>
        <p class="kart__acilim"><strong>Açılım:</strong> ${esc(k.acilim)}</p>
        <p class="kart__sinir"><strong>Kapsam / Sınır:</strong> ${esc(k.sinir)}</p>
        <p class="kart__kaynak">Dayanak: ${esc(k.kaynak)} · <a href="${esc(k.mevzuatUrl)}" target="_blank" rel="noopener">Mevzuat</a></p>
      </article>`
    )
    .join('');
  return kabuk(`${baglam.kategoriAd} — Hatırlatma Kartları`, baglam, `<div class="kartlar">${items}</div>`);
}

// ---------------------------------------------------------------------------
// Resmî test kitapçığı düzeni (kullanıcı isteği 02.12.2026): merkezî sınav kitapçıklarındaki genel kurallar
// esas alınır; kurum adı, logo ya da resmî belge taklidi kullanılmaz. İki sütun, ince sütun çizgisi, "1." biçiminde
// numara, "A)" biçiminde şık, iki yana yaslı metin, siyah-beyaz baskıya uygun; cevap anahtarı ayrı sayfada.
// ---------------------------------------------------------------------------
export interface ResmiKitapcikAyar {
  baslik: string;
  altBaslik?: string;
  tarih: string;
  sureDk?: number;
  /** Kitapçığın başındaki uyarı (havuz sınırı gibi). */
  not?: string;
  /** Cevap anahtarı başlığı; eski sürümle aynı metin korunur. */
  anahtarBaslik?: string;
  kaynak?: string;
}

const RESMI_CSS = `
@page{size:A4;margin:14mm 13mm 16mm 13mm;}
*{box-sizing:border-box;}
body{margin:0;padding:0;color:#000;background:#fff;font-family:"Times New Roman",Times,"Liberation Serif",serif;font-size:10.5pt;line-height:1.38;}
.rk-ust{text-align:center;border-bottom:1.5pt solid #000;padding-bottom:5pt;margin-bottom:8pt;}
.rk-ust h1{margin:0;font-size:13pt;font-weight:700;letter-spacing:.3pt;text-transform:uppercase;}
.rk-ust p{margin:2pt 0 0;font-size:10pt;}
.rk-bilgi{width:100%;border-collapse:collapse;margin:0 0 8pt;font-size:9.5pt;}
.rk-bilgi td{border:.75pt solid #000;padding:3pt 5pt;}
.rk-bilgi td:nth-child(odd){font-weight:700;width:18%;}
.rk-aciklama{border:.75pt solid #000;padding:5pt 7pt;margin:0 0 10pt;font-size:9.5pt;text-align:justify;}
.rk-aciklama strong{display:block;text-align:center;margin-bottom:2pt;letter-spacing:.5pt;}
.rk-aciklama ol{margin:0;padding-left:14pt;}
.rk-not{border:.75pt dashed #000;padding:4pt 6pt;margin:0 0 8pt;font-size:9.5pt;}
.rk-sutun{column-count:2;column-gap:9mm;column-rule:.75pt solid #000;column-fill:balance;}
.rk-soru{break-inside:avoid;page-break-inside:avoid;margin:0 0 9pt;}
.rk-kok{display:grid;grid-template-columns:auto 1fr;gap:4pt;margin:0 0 3pt;}
.rk-no{font-weight:700;}
.rk-metin{margin:0;text-align:justify;hyphens:auto;}
.gys-vurgu{font-weight:700;text-decoration:underline;text-underline-offset:2pt;text-decoration-thickness:1pt;}
.gys-oncul{display:block;font-weight:400;margin-bottom:3pt;}
.gys-kok-satir{display:block;font-weight:700;margin-top:3pt;}
.gys-alinti,.gys-soru-alinti{font-weight:400;}
.gys-bosluk{white-space:nowrap;font-weight:700;letter-spacing:.5pt;}
.rk-siklar{list-style:none;margin:0;padding:0 0 0 16pt;}
.rk-siklar li{display:grid;grid-template-columns:16pt 1fr;margin:1pt 0;text-align:justify;hyphens:auto;}
.rk-siklar b{font-weight:700;}
.rk-anahtar{break-before:page;page-break-before:always;}
.rk-anahtar h2{margin:0 0 6pt;font-size:12pt;text-align:center;text-transform:uppercase;border-bottom:1.5pt solid #000;padding-bottom:4pt;}
.rk-anahtar h3{margin:10pt 0 5pt;font-size:11pt;}
.rk-cizelge{width:100%;border-collapse:collapse;font-size:9.5pt;text-align:center;}
.rk-cizelge td{border:.75pt solid #000;padding:2pt 0;width:10%;}
.rk-cizelge .n{font-weight:400;}
.rk-cizelge .h{font-weight:700;}
.rk-gerekce{column-count:2;column-gap:9mm;column-rule:.75pt solid #000;font-size:9.5pt;}
.rk-gerekce p{margin:0 0 5pt;text-align:justify;hyphens:auto;break-inside:avoid;}
.rk-alt{position:fixed;bottom:5mm;left:0;right:0;text-align:center;font-size:8pt;}
@media screen{body{max-width:210mm;margin:0 auto;padding:12mm;}.rk-alt{position:static;margin-top:10pt;}}
`;

export function resmiTestKitapcigiHtml(sorular: HazirSoru[], a: ResmiKitapcikAyar): string {
  const n = sorular.length;
  const bloklar = sorular
    .map(
      (item, i) => `<div class="rk-soru">
  <div class="rk-kok"><span class="rk-no">${i + 1}.</span><p class="rk-metin">${soruMetniHtml(item.soru.soru)}</p></div>
  <ul class="rk-siklar">${item.siklar.map((s) => `<li><b>${s.harf})</b><span>${esc(s.metin)}</span></li>`).join('')}</ul>
</div>`
    )
    .join('\n');
  const satirlar: string[] = [];
  for (let i = 0; i < n; i += 10) {
    const dilim = sorular.slice(i, i + 10);
    satirlar.push(
      `<tr>${dilim.map((_, j) => `<td class="n">${i + j + 1}</td>`).join('')}</tr><tr>${dilim.map((x) => `<td class="h">${x.dogruHarfler.join(',')}</td>`).join('')}</tr>`
    );
  }
  const gerekceler = sorular
    .map((item, i) => {
      const dayanak = (item.soru.madde || item.soru.kaynak || '').replace(/https?:\/\/\S+/gi, '').replace(/\s{2,}/g, ' ').trim();
      return `<p><b>${i + 1}. ${item.dogruHarfler.join(',')}</b>${dayanak ? ` (${esc(dayanak)})` : ''} ${esc((item.soru.aciklama || '').trim())}</p>`;
    })
    .join('');
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(a.baslik)} | 657.com.tr | GYS</title>
<style>${RESMI_CSS}</style>
</head>
<body>
<header class="rk-ust"><h1>${esc(a.baslik)}</h1>${a.altBaslik ? `<p>${esc(a.altBaslik)}</p>` : ''}</header>
<table class="rk-bilgi"><tr><td>Soru sayısı</td><td>${n}</td><td>Süre</td><td>${a.sureDk ? `${a.sureDk} dakika` : 'Serbest'}</td><td>Tarih</td><td>${esc(a.tarih)}</td></tr></table>
<div class="rk-aciklama"><strong>AÇIKLAMA</strong><ol>
<li>Bu kitapçıkta ${n} soru vardır. Soruların ${sorular.some((x) => x.cokluSecim) ? 'bazılarında birden fazla' : 'her birinin yalnız bir'} doğru cevabı vardır.</li>
<li>Cevaplarınızı ayrı bir kâğıda soru numarasıyla birlikte işaretleyiniz.</li>
<li>Cevap anahtarı ve dayanaklar kitapçığın sonundadır. Mevzuatın güncelliği mevzuat.gov.tr üzerinden kontrol edilmelidir.</li>
</ol></div>
${a.not ? `<div class="rk-not" data-rastgele-sinir-not>${esc(a.not)}</div>` : ''}
<main class="rk-sutun">
${bloklar}
</main>
<section class="rk-anahtar">
<h2>${esc(a.anahtarBaslik || 'Cevap Anahtarı')}</h2>
<table class="rk-cizelge">${satirlar.join('')}</table>
<h3>Dayanak ve açıklamalar</h3>
<div class="rk-gerekce">${gerekceler}</div>
</section>
<div class="rk-alt">${esc(a.kaynak || '657.com.tr | GYS · gys.657.com.tr')}</div>
</body>
</html>`;
}

export function rastgeleSoruKitapcikHtml(
  havuz: readonly GysSoru[],
  istenenX: number,
  baglam: BelgeBaglam,
  rng?: () => number
): { html: string; uretilenSayi: number; havuzBoyutu: number; sinirUyarisi: string } {
  const guvenliX = Math.max(1, Math.floor(Number(istenenX) || 1));
  if (!havuz.length) {
    return {
      html: kabuk(`${baglam.kategoriAd} — Test Kitapçığı`, baglam, `<div class="uyari">Bu kategoride henüz soru bulunmadığı için kitapçık üretilemedi.</div>`),
      uretilenSayi: 0,
      havuzBoyutu: 0,
      sinirUyarisi: 'Bu kategoride henüz soru bulunmamaktadır.',
    };
  }
  const adet = Math.min(guvenliX, havuz.length);
  const sinirUyarisi =
    guvenliX > havuz.length
      ? `Havuz sınırı: İstediğiniz ${guvenliX} soru yerine bu kategorideki tüm benzersiz ${havuz.length} soru seçildi; aynı soru tekrarlanmadı.`
      : '';
  const secilenler: HazirSoru[] = karistir(havuz, rng)
    .slice(0, adet)
    .map((s) => soruyuHazirla(s, 'klasik', rng));

  return {
    html: resmiTestKitapcigiHtml(secilenler, {
      baslik: `${baglam.kategoriAd}: Rastgele ${adet} Soru Kitapçığı`,
      altBaslik: baglam.kategoriYol && baglam.kategoriYol !== baglam.kategoriAd ? baglam.kategoriYol : undefined,
      tarih: baglam.tarih || new Date().toISOString().slice(0, 10),
      not: sinirUyarisi || undefined,
      anahtarBaslik: `Cevap Anahtarı (${adet} Tekil Soru)`,
    }),
    uretilenSayi: adet,
    havuzBoyutu: havuz.length,
    sinirUyarisi,
  };
}

// ---------------------------------------------------------------------------
// Deneme kitapçığı (kullanıcı isteği 02.12.2026): ÖDSGM'nin 30.11.2025 Adalet Bakanlığı GYS kitapçıklarındaki
// düzen örnek alınır: kapakta kitapçık türü, grup kutusu, aday bilgisi, konular çizelgesi ve iki açıklama kutusu;
// iç sayfalarda üstte ortalı başlık ve sağda kitapçık harfi, açık mavi çizgiyle ayrılmış iki sütun, kalın soru
// kökü, "A)" şıklar ve altta sayfa numarası; son sayfada "1. E" biçiminde cevap anahtarı. Kurum logosu, mühür
// ve resmî kurum adları kullanılmaz; kapakta belgenin resmî olmadığı yazılır. Her sayfanın altında site adresi
// (gys.657.com.tr) yazar (kullanıcı isteği 02.12.2026); ekran önizlemesinde aynı bilgi belge sonunda görünür.
// ---------------------------------------------------------------------------
export interface DenemeKitapcikAyar {
  /** Kapaktaki sağ kutu ve iç sayfa başlığı, ör. "Yazı İşleri Müdürü" ya da "Türkiye Cumhuriyeti Anayasası". */
  baslik: string;
  /** Kapakta mavi başlığın altındaki yol, ör. "Yazı İşleri Müdürü › Ortak Sınav Konuları". */
  yol?: string;
  /** YYYY-AA-GG */
  tarih: string;
  sureDk: number;
  /** Ders sırası ve kısa adları; sorular bu sırayla gruplanır. */
  dersler: { kanun: string; ad: string }[];
  /** Kapakta gösterilen soru çözme barkodu (SVG) ve adresi; yoksa kapakta barkod yer almaz. */
  qrSvg?: string;
  testUrl?: string;
  bilgi?: string;
}

const DENEME_CSS = `
@page{size:A4;margin:16mm 14mm 16mm 14mm;
  @top-center{font:700 11pt Arial,Helvetica,sans-serif;color:#1d8fd1;}
  @top-right{content:"A";font:700 18pt Arial,Helvetica,sans-serif;color:#1d8fd1;}
  @bottom-center{content:counter(page);font:700 10pt Arial,Helvetica,sans-serif;color:#000;}
  @bottom-left{content:"gys.657.com.tr";font:700 8.5pt Arial,Helvetica,sans-serif;color:#1d8fd1;}
  @bottom-right{content:"657.com.tr | GYS";font:400 8.5pt Arial,Helvetica,sans-serif;color:#444;}}
@page:first{@top-center{content:none;}@top-right{content:none;}@bottom-center{content:none;}}
*{box-sizing:border-box;}
body{margin:0;color:#000;background:#fff;font-family:Arial,Helvetica,"Liberation Sans",sans-serif;font-size:10pt;line-height:1.35;-webkit-print-color-adjust:exact;print-color-adjust:exact;}
.dk-kapak{break-after:page;page-break-after:always;position:relative;min-height:262mm;padding-top:6mm;display:flex;flex-direction:column;}
.dk-kapak::before{content:"";position:absolute;inset:-16mm -14mm auto;height:58mm;background:#e3f2fb;border-bottom-left-radius:50% 22mm;border-bottom-right-radius:50% 22mm;z-index:-1;}
.dk-ust{display:grid;grid-template-columns:38mm 1fr 38mm;align-items:center;gap:6mm;}
.dk-tur,.dk-grup{border:1pt solid #1d8fd1;border-radius:50%;aspect-ratio:1.35;display:grid;place-content:center;text-align:center;color:#1d8fd1;font-weight:700;background:#fff;padding:2mm;}
.dk-tur small{font-size:8.5pt;letter-spacing:.3pt;}
.dk-tur b{font-size:34pt;line-height:1;}
.dk-grup{font-size:10pt;line-height:1.3;}
.dk-marka{text-align:center;font-weight:700;font-size:10pt;line-height:1.35;}
.dk-marka b{display:block;font-size:13pt;color:#c8102e;}
.dk-ad{text-align:center;color:#1d8fd1;font-weight:700;margin:9mm 0 6mm;}
.dk-ad p{margin:0;font-size:11pt;text-transform:uppercase;}
.dk-ad .dk-tarih{font-size:14pt;margin-top:1mm;}
.dk-aday{display:grid;grid-template-columns:52mm 1fr;row-gap:4mm;font-size:9pt;font-weight:700;margin:0 6mm 5mm;}
.dk-aday span:nth-child(even){border-bottom:1pt dotted #000;}
.dk-tablo{width:100%;border-collapse:collapse;font-size:9pt;margin:0 0 5mm;}
.dk-tablo th,.dk-tablo td{border:.8pt solid #555;padding:1.6mm 2mm;}
.dk-tablo th{background:#e3f2fb;font-weight:700;text-align:center;}
.dk-tablo td{font-weight:700;}
.dk-tablo td.o{text-align:center;}
.dk-kutu{border:.8pt solid #555;background:#f1f8fd;margin:0 0 4mm;padding:2.5mm 4mm;font-size:8.6pt;}
.dk-kutu h2{margin:0 0 1.5mm;font-size:9pt;text-align:center;}
.dk-kutu ol{margin:0;padding-left:5mm;}
.dk-kutu li{margin:0 0 .6mm;text-align:justify;}
.dk-alt{margin-top:auto;text-align:center;font-size:9pt;font-weight:700;}
.dk-alt small{display:block;margin-top:1.5mm;font-weight:400;font-size:7.5pt;color:#444;}
.dk-qr{margin:5mm auto 0;display:flex;align-items:center;gap:5mm;border:.8pt solid #1d8fd1;border-radius:2mm;padding:3mm 5mm;background:#fff;break-inside:avoid;}
.dk-qr svg{width:30mm;height:30mm;flex:none;}
.dk-qr p{margin:0;font-size:10pt;font-weight:700;color:#1d8fd1;line-height:1.4;}
.dk-qr small{display:block;margin-top:1.5mm;font-weight:400;font-size:7.5pt;color:#444;}
.dk-site{display:none;}
.dk-sorular{column-count:2;column-gap:12mm;column-rule:1.6pt solid #7cc4ec;}
.dk-ders{column-span:all;margin:0 0 3mm;padding:1.2mm 0;border-bottom:.8pt solid #1d8fd1;color:#1d8fd1;font-size:9.5pt;font-weight:700;text-transform:uppercase;}
.dk-ders:not(:first-child){margin-top:4mm;}
/* İlk dersten sonraki ders başlıkları ilk sorunun içinde durur: başlık sayfa sonunda tek başına kalmaz, soru sütunlar arasında bölünmez. */
.dk-soru .dk-ders{column-span:none;margin:0 0 2.5mm;break-after:avoid;page-break-after:avoid;}
.dk-soru{break-inside:avoid;page-break-inside:avoid;-webkit-column-break-inside:avoid;margin:0 0 7mm;}
.dk-soru *{break-inside:avoid;page-break-inside:avoid;}
.dk-siklar{break-before:avoid;page-break-before:avoid;}
.dk-kok{display:grid;grid-template-columns:7mm 1fr;margin:0 0 2.5mm;font-weight:700;}
.dk-kok p{margin:0;text-align:left;}
.gys-vurgu{font-weight:700;text-decoration:underline;text-underline-offset:2pt;text-decoration-thickness:1pt;}
.gys-oncul{display:block;font-weight:400;margin-bottom:2pt;}
.gys-kok-satir{display:block;font-weight:700;margin-top:2pt;}
.gys-alinti,.gys-soru-alinti{font-weight:400;}
.gys-bosluk{white-space:nowrap;font-weight:700;letter-spacing:.5pt;}
.dk-siklar{list-style:none;margin:0;padding:0 0 0 7mm;}
.dk-siklar li{display:grid;grid-template-columns:6mm 1fr;margin:0 0 .8mm;}
.dk-anahtar{break-before:page;page-break-before:always;}
.dk-anahtar h2{margin:0 0 6mm;text-align:center;font-size:10.5pt;line-height:1.45;}
.dk-anahtar ol{column-count:5;column-gap:6mm;margin:0;padding:0;list-style:none;font-size:10pt;font-weight:700;}
.dk-anahtar li{break-inside:avoid;margin:0 0 1.2mm;}
.dk-aciklama{break-before:page;page-break-before:always;}
.dk-aciklama h2{margin:0 0 4mm;font-size:10.5pt;text-align:center;}
.dk-aciklama div{column-count:2;column-gap:10mm;column-rule:.8pt solid #7cc4ec;font-size:8.8pt;}
.dk-aciklama p{margin:0 0 2.5mm;text-align:justify;break-inside:avoid;}
@media screen{.dk-site{display:flex;justify-content:space-between;margin-top:8mm;padding-top:2mm;border-top:.8pt solid #7cc4ec;font-size:8.5pt;color:#1d8fd1;font-weight:700;}body{max-width:210mm;margin:0 auto;padding:10mm 12mm;}.dk-kapak{min-height:auto;}.dk-kapak::before{inset:-10mm -12mm auto;}.dk-sorular{margin-top:8mm;}}
@media screen and (max-width:640px){.dk-sorular,.dk-aciklama div{column-count:1;}.dk-ust{grid-template-columns:1fr 1fr;}.dk-marka{grid-column:1/-1;order:-1;}.dk-anahtar ol{column-count:3;}}
`;

/** CSS dizgesi içinde güvenli metin (sayfa kenar kutusu başlığı). */
const cssMetin = (s: string) => s.replace(/[\\"]/g, (h) => `\\${h}`).replace(/[\n\r<>]/g, ' ');

const tarihTr = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
};

/** Seçilen soruları ders sırasına göre gruplar; kitapçıkta numara bu sıraya göre verilir. */
export function denemeSorulariniSirala(sorular: HazirSoru[], dersler: { kanun: string }[]): HazirSoru[] {
  const sira = new Map(dersler.map((d, i) => [d.kanun, i]));
  return sorular
    .map((s, i) => ({ s, i }))
    .sort((a, b) => (sira.get(a.s.soru.kanun) ?? 999) - (sira.get(b.s.soru.kanun) ?? 999) || a.i - b.i)
    .map((x) => x.s);
}

export function denemeKitapcigiHtml(girdi: HazirSoru[], a: DenemeKitapcikAyar): string {
  const sorular = denemeSorulariniSirala(girdi, a.dersler);
  const n = sorular.length;
  const dersAd = new Map(a.dersler.map((d) => [d.kanun, d.ad]));
  const gruplar: { kanun: string; ad: string; adet: number }[] = [];
  for (const s of sorular) {
    const son = gruplar.at(-1);
    if (son && son.kanun === s.soru.kanun) son.adet++;
    else gruplar.push({ kanun: s.soru.kanun, ad: dersAd.get(s.soru.kanun) ?? s.soru.kanun, adet: 1 });
  }
  const tabloSatirlari = gruplar
    .map(
      (g, i) =>
        `<tr><td>${esc(g.ad)}</td><td class="o">${g.adet}</td>${
          i === 0 ? `<td class="o" rowspan="${gruplar.length}">${n}</td><td class="o" rowspan="${gruplar.length}">${a.sureDk}</td>` : ''
        }</tr>`
    )
    .join('');
  let no = 0;
  const govde = gruplar
    .map((g) => {
      const baslik = gruplar.length > 1 ? `<h2 class="dk-ders">${esc(g.ad)}</h2>` : '';
      const ilkGrup = g === gruplar[0];
      let ilkSoru = true;
      const bloklar = sorular
        .filter((s) => s.soru.kanun === g.kanun)
        .map((item) => {
          no++;
          const icBaslik = ilkSoru && !ilkGrup ? baslik : '';
          ilkSoru = false;
          return `<div class="dk-soru">${icBaslik}<div class="dk-kok" data-soru-id="${esc(item.soru.id)}"><span>${no}.</span><p>${soruMetniHtml(item.soru.soru)}</p></div><ul class="dk-siklar">${item.siklar
            .map((s) => `<li><span>${s.harf})</span><span>${esc(s.metin)}</span></li>`)
            .join('')}</ul></div>`;
        })
        .join('');
      return `${ilkGrup ? baslik : ''}${bloklar}`;
    })
    .join('\n');
  const anahtar = sorular.map((s, i) => `<li>${i + 1}.&nbsp; ${s.dogruHarfler.join(',')}</li>`).join('');
  const aciklamalar = sorular
    .map((item, i) => {
      const dayanak = (item.soru.madde || '').replace(/https?:\/\/\S+/gi, '').replace(/\s{2,}/g, ' ').trim();
      return `<p><b>${i + 1}. ${item.dogruHarfler.join(',')}</b>${dayanak ? ` (${esc(dayanak)})` : ''} ${esc((item.soru.aciklama || '').trim())}</p>`;
    })
    .join('');
  const ust = (a.yol || a.baslik).toLocaleUpperCase('tr-TR');
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(a.baslik)} Deneme Kitapçığı | 657.com.tr | GYS</title>
<style>${DENEME_CSS}@page{@top-center{content:"${cssMetin(a.baslik.toLocaleUpperCase('tr-TR'))}";}}@page:first{@top-center{content:none;}}</style>
</head>
<body>
<section class="dk-kapak">
  <div class="dk-ust">
    <div class="dk-tur"><small>KİTAPÇIK TÜRÜ</small><b>A</b></div>
    <div class="dk-marka"><b>657.com.tr | GYS</b> GÖREVDE YÜKSELME VE<br>UNVAN DEĞİŞİKLİĞİ ÇALIŞMA PLATFORMU</div>
    <div class="dk-grup">${esc(a.baslik.toLocaleUpperCase('tr-TR'))}</div>
  </div>
  <div class="dk-ad">
    <p>${esc(ust)}</p>
    <p>DENEME SINAVI SORU KİTAPÇIĞI</p>
    <p class="dk-tarih">${esc(tarihTr(a.tarih))}</p>
  </div>
  <div class="dk-aday"><span>Adayın Adı ve Soyadı</span><span>:</span><span>Aday Numarası</span><span>:</span></div>
  <table class="dk-tablo"><thead><tr><th>KONULAR</th><th>SORU SAYISI</th><th>TOPLAM SORU SAYISI</th><th>SINAV SÜRESİ (DAKİKA)</th></tr></thead><tbody>${tabloSatirlari}</tbody></table>
  <div class="dk-kutu"><h2>ADAYLARIN DİKKATİNE!</h2><ol>
    <li>Bu deneme <b>${n}</b> sorudan oluşur ve süresi <b>${a.sureDk}</b> dakikadır. Süreyi başlamadan önce bir saatle tutunuz.</li>
    <li>Gerçek sınav koşullarına alışmak için deneme süresince telefon, not ve kaynak kullanmayınız.</li>
    <li>Süre bittiğinde kalemi bırakınız; cevaplarınızı son sayfadaki cevap anahtarıyla karşılaştırınız.</li>
  </ol></div>
  <div class="dk-kutu"><h2>CEVAP KÂĞIDI VE SORU KİTAPÇIĞI İLE İLGİLİ AÇIKLAMALAR</h2><ol>
    <li>Her sorunun <b>BEŞ</b> seçeneğinden sadece biri doğrudur.</li>
    <li>Cevaplarınızı ayrı bir kâğıda, soru numarasını dikkate alarak işaretleyiniz.</li>
    <li><b>Yanlış cevaplar dikkate alınmadan yalnızca doğru cevaplar üzerinden puanlama yapılır.</b></li>
    <li>Cevap anahtarı kitapçığın son sayfasındadır; dayanak ve açıklamalar cevap anahtarından sonra yer alır.</li>
    <li>Sorular 20.08.2025 PGM ilanındaki mevzuat sürümüne göre hazırlanmıştır. Mevzuatın güncelliğini mevzuat.gov.tr üzerinden kontrol ediniz.</li>
  </ol></div>
  ${a.qrSvg ? `<div class="dk-qr">${a.qrSvg}<p>Bu konulardan test çözmek için karekodu taratınız <small>${a.testUrl ? `<a href="${esc(a.testUrl)}">${esc(a.testUrl.replace(/^https?:\/\//, ''))}</a>` : ''}</small></p></div>` : ""}
  ${a.bilgi ? `<p class="dk-kutu">${esc(a.bilgi)}</p>` : ''}
  <p class="dk-alt">BAŞLAYINIZ DENMEDEN SORU KİTAPÇIĞINI AÇMAYINIZ.<small>Bu kitapçık gys.657.com.tr soru havuzundan çalışma amacıyla üretilmiştir; resmî sınav belgesi değildir.</small></p>
</section>
<main class="dk-sorular">
${govde}
</main>
<section class="dk-anahtar">
<h2>657.com.tr | GYS DENEME SINAVI<br>${esc(ust)}<br>A SORU KİTAPÇIĞI CEVAP ANAHTARI</h2>
<ol>${anahtar}</ol>
</section>
<section class="dk-aciklama">
<h2>DAYANAK VE AÇIKLAMALAR</h2>
<div>${aciklamalar}</div>
</section>
<footer class="dk-site"><span>gys.657.com.tr</span><span>657.com.tr | GYS</span></footer>
</body>
</html>`;
}
