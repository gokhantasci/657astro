import { karistir, soruyuHazirla, type GysSoru, type HazirSoru } from './gys-motor';
import { soruMetniHtml } from './gys-soru-bicim';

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
  mevzuatUrl: string;
  surum: string;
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
  <span>Sürüm: 20.08.2025 PGM İlanı · Tarih: ${esc(tarih)}</span>
</footer>
</body>
</html>`;
}

export function mevzuatKitapcikHtml(mevzuatlar: MevzuatKaydi[], baglam: BelgeBaglam): string {
  if (!mevzuatlar.length) {
    return kabuk(`${baglam.kategoriAd} — Sınav Mevzuatı`, baglam, `<div class="uyari">Bu genel konu/kategori için doğrudan tanımlı mevzuat metni bulunmamaktadır.</div>`);
  }
  const toplamMadde = mevzuatlar.reduce((t, m) => t + (m.maddeler?.length ?? m.maddeSayisi ?? 0), 0);
  const rows = mevzuatlar
    .map(
      (m, i) => `<tr>
        <td>${i + 1}</td>
        <td><strong>${esc(m.kod)}</strong></td>
        <td>${esc(m.ad)}</td>
        <td>${esc(m.grup)}</td>
        <td>${m.maddeler?.length ? `${m.maddeler.length} madde` : esc(m.surum)}</td>
        <td><a href="${esc(m.mevzuatUrl || m.url)}" target="_blank" rel="noopener">${esc(m.mevzuatUrl || m.url)}</a></td>
      </tr>`
    )
    .join('');

  const tamMetinler = mevzuatlar
    .filter((m) => Array.isArray(m.maddeler) && m.maddeler.length > 0)
    .map((m) => {
      const maddeHtml = (m.maddeler ?? [])
        .map((mad) => {
          const bas = mad.baslik && mad.baslik !== `Madde ${mad.no}` ? `Madde ${mad.no} · ${mad.baslik}` : `Madde ${mad.no}`;
          const fks = (mad.fikralar ?? []).map((f) => `<p>${esc(f)}</p>`).join('');
          return `<article class="mev-madde">
            ${mad.kapsam ? `<p class="mev-madde__kapsam">${esc(mad.kapsam)}</p>` : ''}
            <h3 class="mev-madde__baslik">${esc(bas)}</h3>
            ${fks}
          </article>`;
        })
        .join('');
      return `<section class="mev-bolum" data-mev-kod="${esc(m.kod)}">
        <div class="mev-bolum__bas">
          <h2>${esc(m.kod)} · ${esc(m.ad)}</h2>
          <p><strong>${m.maddeler?.length ?? 0} madde</strong> · Kaynak: <a href="${esc(m.mevzuatUrl || m.url)}" target="_blank" rel="noopener">${esc(m.mevzuatUrl || m.url)}</a> · Hazırlayan: <a href="https://gys.657.com.tr/">gys.657.com.tr</a></p>
        </div>
        ${maddeHtml}
      </section>`;
    })
    .join('');

  const icerik = `
    <div class="uyari"><strong>Baskıya Hazır Tam Metin Kitapçık:</strong> Bu kitapçık 20.08.2025 Adalet Bakanlığı PGM ilanı esas alınarak <strong>${esc(baglam.kategoriAd)}</strong> kategorisine göre süzülmüş <strong>${mevzuatlar.length} mevzuat</strong>${toplamMadde > 0 ? ` ve <strong>${toplamMadde.toLocaleString('tr-TR')} madde</strong> tam metnini` : ''} içerir. A4 yazıcı çıktısı almaya uygundur (<a href="https://657.com.tr/">657.com.tr</a> · <a href="https://gys.657.com.tr/">gys.657.com.tr</a>).</div>
    <table>
      <thead><tr><th>#</th><th>Kod</th><th>Mevzuat Adı</th><th>Grup</th><th>Kapsam</th><th>Resmî Mevzuat Bağlantısı</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    ${tamMetinler}`;
  return kabuk(`${baglam.kategoriAd} — Tüm Sınav Mevzuatı Kitapçığı`, baglam, icerik);
}

export function surelerTablosuHtml(sureler: SureKaydi[], baglam: BelgeBaglam): string {
  if (!sureler.length) {
    return kabuk(`${baglam.kategoriAd} — Süreler Tablosu`, baglam, `<div class="uyari">Seçili kategori kapsamında tanımlı süre kaydı bulunmamaktadır.</div>`);
  }
  const rows = sureler
    .map(
      (s) => `<tr>
        <td><strong>${esc(s.madde)}</strong></td>
        <td>${esc(s.konu)}</td>
        <td><strong>${esc(s.sure)}</strong></td>
        <td>${esc(s.birim)}</td>
        <td>${esc(s.baslangic)}</td>
        <td>${esc(s.istisna)}</td>
      </tr>`
    )
    .join('');
  const icerik = `
    <div class="uyari">Süreler tablosu süre değeri, birimi, başlangıç anı, uzatma/istisna ve dayanak maddesi ayrı sütunlarda gösterilecek biçimde düzenlenmiştir (${sureler.length} kayıt).</div>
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
        <td><strong>${esc(c.madde)}</strong></td>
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
        <p class="kart__kaynak">Dayanak: ${esc(k.kaynak)} · <a href="${esc(k.mevzuatUrl)}" target="_blank" rel="noopener">Mevzuat ↗</a></p>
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
.gys-soru-alinti{font-weight:400;}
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


export interface KitapcikKaydi {
  kanun: string;
  baslik: string;
  altBaslik: string;
  maddeler: { baslik: string; ozet: string }[];
}

export function calismaKitabiHtml(
  kitapciklar: KitapcikKaydi[],
  kartlar: KartKaydi[],
  sureler: SureKaydi[],
  baglam: BelgeBaglam
): string {
  if (!kitapciklar.length && !kartlar.length && !sureler.length) {
    return kabuk(`${baglam.kategoriAd} — Çalışma Kitabı`, baglam, `<div class="uyari">Bu kategori için henüz derlenmiş çalışma kitabı içeriği bulunmamaktadır.</div>`);
  }
  const icindekiler = kitapciklar.length
    ? `<div class="uyari"><strong>İçindekiler (${kitapciklar.length} ders · ${kartlar.length} hatırlatma kartı · ${sureler.length} süre):</strong> ${kitapciklar.map((k, i) => `${i + 1}. ${esc(k.baslik)}`).join(' · ')}</div>`
    : '';
  const bolumlerHtml = kitapciklar
    .map(
      (k, i) => `<section style="margin-bottom:18px;break-inside:avoid;">
        <h2 style="font-size:15px;border-bottom:1.5px solid #172D4B;padding-bottom:4px;margin:14px 0 8px;">${i + 1}. ${esc(k.baslik)}</h2>
        <p style="font-size:12px;color:#475569;margin:0 0 8px;">${esc(k.altBaslik)}</p>
        ${k.maddeler
          .map(
            (m) => `<div style="margin:0 0 8px;padding:8px 10px;border:1px solid #dbe2ec;border-radius:6px;">
              <strong style="font-size:12.5px;display:block;margin-bottom:3px;">${esc(m.baslik)}</strong>
              <p style="margin:0;font-size:12px;line-height:1.55;text-align:justify;">${esc(m.ozet)}</p>
            </div>`
          )
          .join('')}
      </section>`
    )
    .join('');
  const kartlarEk = kartlar.length
    ? `<h2 style="font-size:15px;border-bottom:1.5px solid #172D4B;padding-bottom:4px;margin:18px 0 8px;">Kritik Hatırlatma Kartları (${kartlar.length})</h2>
       <div class="kartlar">${kartlar.map((k) => `<article class="kart"><h3>${esc(k.baslik)}</h3><div class="kart__ipucu">${esc(k.ipucu)}</div><p class="kart__acilim">${esc(k.acilim)}</p><p class="kart__kaynak">${esc(k.kaynak)}</p></article>`).join('')}</div>`
    : '';
  return kabuk(`${baglam.kategoriAd} — Çalışma Kitabı`, baglam, `${icindekiler}${bolumlerHtml}${kartlarEk}`);
}

export function calismaNotlariHtml(
  kitapciklar: KitapcikKaydi[],
  kartlar: KartKaydi[],
  baglam: BelgeBaglam
): string {
  if (!kitapciklar.length && !kartlar.length) {
    return kabuk(`${baglam.kategoriAd} — Kısa Çalışma Notları`, baglam, `<div class="uyari">Bu kategori için henüz derlenmiş kısa çalışma notu bulunmamaktadır.</div>`);
  }
  const notlar = kitapciklar
    .map(
      (k) => `<section style="margin-bottom:14px;">
        <h2 style="font-size:14px;margin:10px 0 6px;color:#172D4B;">▪ ${esc(k.baslik)}</h2>
        <ul style="margin:0;padding-left:18px;font-size:11.5px;line-height:1.55;">
          ${k.maddeler.map((m) => `<li style="margin-bottom:4px;"><strong>${esc(m.baslik)}:</strong> ${esc(m.ozet)}</li>`).join('')}
        </ul>
      </section>`
    )
    .join('');
  const sifreler = kartlar.length
    ? `<section style="margin-top:14px;"><h2 style="font-size:14px;margin:10px 0 6px;color:#172D4B;">▪ Hızlı Hafıza Kodları &amp; Şifreler (${kartlar.length})</h2>
       <ul style="margin:0;padding-left:18px;font-size:11.5px;line-height:1.5;">
         ${kartlar.map((k) => `<li style="margin-bottom:4px;"><strong>${esc(k.baslik)} (${esc(k.ipucu)}):</strong> ${esc(k.acilim)} <em>[${esc(k.kaynak)}]</em></li>`).join('')}
       </ul></section>`
    : '';
  return kabuk(`${baglam.kategoriAd} — Kısa Çalışma Notları`, baglam, `${notlar}${sifreler}`);
}
