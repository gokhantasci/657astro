// TCMB Piyasa Katılımcıları Anketi (PKA_Rapor.pdf) ve AA Finans Enflasyon Beklenti Anketi
// verilerini otomatik çeker; değişim varsa enflasyon-beklentileri.json, enflasyon-anketleri.json
// ve ilgili aylık beklenti haberini (src/content/yazilar/*.md) oluşturur veya günceller.
// Kullanım:
//   node scripts/enflasyon-beklenti-guncelle.mjs [--force] [--yalniz-yayin]
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import {
  aaFinansHtmlCoz,
  beklentiHaberiUret,
  beklentileriBirlestir,
  tcmbPkaMetniniCoz,
} from '../src/lib/enflasyon-anket.ts';
import { enflasyonFarki } from '../src/lib/enflasyon.ts';

const zorlaModu = process.argv.includes('--force');
const yalnizYayinModu = process.argv.includes('--yalniz-yayin');

const TCMB_SAYFA_URL =
  'https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB+TR/Main+Menu/Istatistikler/Egilim+Anketleri/Piyasa+Katilimcilari+Anketi/';
const VARSAYILAN_PKA_PDF =
  'https://www.tcmb.gov.tr/wps/wcm/connect/085d78c0-9809-4b33-a6b6-21e0a22a6405/PKA_Rapor.pdf?MOD=AJPERES';
const AA_ARAMA_URL = 'https://www.aa.com.tr/tr/search/?s=enflasyon+beklenti+anketi';
const AA_RSS_URL = 'https://www.aa.com.tr/tr/rss/default?cat=ekonomi';
const AA_EKONOMI_URL = 'https://www.aa.com.tr/tr/ekonomi';

const ANKETLER_DOSYA = 'src/data/enflasyon-anketleri.json';
const BEKLENTI_DOSYA = 'src/data/enflasyon-beklentileri.json';
const YAZI_ISARETI = '<!-- 657:enflasyon-beklenti-otomatik -->';

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,application/pdf,*/*;q=0.8',
  'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8',
};

const istanbulTarih = (d = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);

async function metinGetir(url) {
  const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${url}`);
  return r.text();
}

function pdfMetniCikar(buf) {
  // 1. Linux / GitHub Actions'ta poppler pdftotext varsa doğrudan UTF-8 metin çıkarır.
  const pdftotext = spawnSync('pdftotext', ['-', '-'], {
    input: buf,
    maxBuffer: 15 * 1024 * 1024,
  });
  if (pdftotext.status === 0 && pdftotext.stdout?.length > 50) {
    return pdftotext.stdout.toString('utf8');
  }

  // 2. Yerel Windows/Linux yedeği: Python pymupdf veya pypdf.
  const pyKod = [
    'import sys, io',
    'data = sys.stdin.buffer.read()',
    'out = ""',
    'try:',
    '    import pymupdf',
    '    doc = pymupdf.open(stream=data, filetype="pdf")',
    '    out = "\\n".join(p.get_text("text") for p in doc)',
    'except Exception:',
    '    import pypdf',
    '    r = pypdf.PdfReader(io.BytesIO(data))',
    '    out = "\\n".join((p.extract_text() or "") for p in r.pages)',
    'sys.stdout.buffer.write(out.encode("utf-8"))',
  ].join('\n');

  for (const py of ['python', 'python3']) {
    try {
      const cikti = execFileSync(py, ['-c', pyKod], {
        input: buf,
        maxBuffer: 15 * 1024 * 1024,
      });
      if (cikti.length > 50) return cikti.toString('utf8');
    } catch {
      // Sonraki Python yorumlayıcısına geç.
    }
  }
  throw new Error('PDF metni çıkarılamadı: pdftotext veya python (pymupdf/pypdf) bulunamadı.');
}

async function tcmbPkaCek() {
  let pdfUrl = VARSAYILAN_PKA_PDF;
  try {
    const sayfa = await metinGetir(TCMB_SAYFA_URL);
    const eslesme = sayfa.match(/href="([^"]*PKA_Rapor\.pdf[^"]*)"/i);
    if (eslesme?.[1]) {
      const ham = eslesme[1].replace(/&amp;/g, '&');
      pdfUrl = ham.startsWith('http') ? ham : `https://www.tcmb.gov.tr${ham}`;
    }
  } catch {
    // Sayfa geçici olarak yanıt vermezse bilinen sabit URL denenir.
  }

  const res = await fetch(pdfUrl, { headers: HEADERS, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`TCMB PKA PDF HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const pdfSha256 = createHash('sha256').update(buf).digest('hex');

  const lastMod = res.headers.get('last-modified');
  let yayinTarihi;
  if (lastMod) {
    const dt = new Date(lastMod);
    if (!Number.isNaN(dt.getTime())) yayinTarihi = istanbulTarih(dt);
  }

  const metin = pdfMetniCikar(buf);
  return tcmbPkaMetniniCoz(metin, pdfUrl, yayinTarihi, pdfSha256);
}

async function aaFinansCek() {
  const adaylar = new Map();
  const topla = (html) => {
    const eslesmeler = html.matchAll(
      /(?:https?:\/\/www\.aa\.com\.tr)?(\/tr\/ekonomi\/[^"'\s<>\\]*enflasyon-beklenti-anketi-sonuclandi\/(\d+))/gi,
    );
    for (const m of eslesmeler) {
      const id = Number(m[2]);
      if (Number.isFinite(id)) adaylar.set(id, `https://www.aa.com.tr${m[1]}`);
    }
  };

  for (const kaynak of [AA_ARAMA_URL, AA_RSS_URL, AA_EKONOMI_URL]) {
    try {
      topla(await metinGetir(kaynak));
    } catch {
      // Yedek kaynaklarla devam edilir.
    }
  }

  if (!adaylar.size) {
    throw new Error('AA Finans Enflasyon Beklenti Anketi haberi bulunamadı.');
  }
  const enYeniId = [...adaylar.keys()].sort((a, b) => b - a)[0];
  const url = adaylar.get(enYeniId);
  const html = await metinGetir(url);
  return aaFinansHtmlCoz(html, url);
}

function gecmiseEkle(liste, yeni, anahtarFn) {
  const k = anahtarFn(yeni);
  const suzulen = liste.filter((x) => anahtarFn(x) !== k);
  return [yeni, ...suzulen].slice(0, 24);
}

function katsayiSec(ayarlar, enf) {
  const bas = `${enf.aylar[0].yil}-${String(enf.aylar[0].ay).padStart(2, '0')}-01`;
  const bulunan = ayarlar.donemler.find((d) => d.baslangic <= bas && d.bitis >= bas) ?? ayarlar.donemler.at(-1);
  return {
    ...bulunan,
    damga_orani_binde: ayarlar.maas_parametreleri.damga_vergisi_oran_binde,
  };
}

async function main() {
  const enf = JSON.parse(await readFile('src/data/enflasyon.json', 'utf8'));
  const ayarlar = JSON.parse(await readFile('src/data/ayarlar.json', 'utf8'));
  let mevcutDepo = {
    guncellemeTarihi: istanbulTarih(),
    aktifHaberSlug: '',
    tcmb: null,
    aa: null,
    gecmis: { tcmb: [], aa: [] },
  };
  if (existsSync(ANKETLER_DOSYA)) {
    try {
      mevcutDepo = JSON.parse(await readFile(ANKETLER_DOSYA, 'utf8'));
    } catch {
      // Bozuksa temiz depoyla devam edilir.
    }
  }

  let tcmb = mevcutDepo.tcmb ?? null;
  let aa = mevcutDepo.aa ?? null;
  let yeniTcmbGeldi = false;
  let yeniAaGeldi = false;

  if (!yalnizYayinModu) {
    try {
      const cekilenTcmb = await tcmbPkaCek();
      if (cekilenTcmb.pdfSha256 !== tcmb?.pdfSha256 || cekilenTcmb.yil !== tcmb?.yil || cekilenTcmb.ay !== tcmb?.ay) {
        yeniTcmbGeldi = true;
      }
      tcmb = cekilenTcmb;
    } catch (err) {
      console.warn(`TCMB PKA uyarısı (önceki kayıt korunuyor): ${err.message}`);
    }

    try {
      const cekilenAa = await aaFinansCek();
      if (
        cekilenAa.kaynakUrl !== aa?.kaynakUrl ||
        cekilenAa.aylikOrtalama !== aa?.aylikOrtalama ||
        cekilenAa.yayinTarihi !== aa?.yayinTarihi
      ) {
        yeniAaGeldi = true;
      }
      aa = cekilenAa;
    } catch (err) {
      console.warn(`AA Finans uyarısı (önceki kayıt korunuyor): ${err.message}`);
    }
  }

  if (!tcmb && !aa) {
    throw new Error('Ne TCMB PKA ne AA Finans verisi alınabildi.');
  }

  const oncekiBeklenti = existsSync(BEKLENTI_DOSYA)
    ? JSON.parse(await readFile(BEKLENTI_DOSYA, 'utf8'))
    : null;
  const birlesik = beklentileriBirlestir(enf, tcmb, aa);

  const yeniDepo = {
    guncellemeTarihi: istanbulTarih(),
    aktifHaberSlug: mevcutDepo.aktifHaberSlug || '',
    tcmb,
    aa,
    gecmis: {
      tcmb: tcmb ? gecmiseEkle(mevcutDepo.gecmis?.tcmb ?? [], tcmb, (x) => `${x.yil}-${x.ay}`) : mevcutDepo.gecmis?.tcmb ?? [],
      aa: aa ? gecmiseEkle(mevcutDepo.gecmis?.aa ?? [], aa, (x) => `${x.yil}-${x.ay}`) : mevcutDepo.gecmis?.aa ?? [],
    },
  };

  let haberSonuc = null;
  if (birlesik.kaynakDetaylari.length > 0) {
    const katsayi = katsayiSec(ayarlar, enf);
    const tahminiSlug = beklentiHaberiUret({
      enflasyonAktif: enf,
      beklentiVeri: birlesik,
      tcmb,
      aa,
      katsayi,
      sabitler: ayarlar.sabitler,
      hesapla: enflasyonFarki,
    }).slug;

    const yaziYolu = `src/content/yazilar/${tahminiSlug}.md`;
    let oncekiTarih;
    if (existsSync(yaziYolu)) {
      const eskiYazi = await readFile(yaziYolu, 'utf8');
      if (!eskiYazi.includes(YAZI_ISARETI)) {
        throw new Error(`Otomatik işaret taşımayan yazı üzerine yazılmaz: ${yaziYolu}`);
      }
      oncekiTarih =
        yeniTcmbGeldi || yeniAaGeldi
          ? istanbulTarih()
          : eskiYazi.match(/^date:\s*"([^"]+)"/m)?.[1];
    }

    haberSonuc = beklentiHaberiUret({
      enflasyonAktif: enf,
      beklentiVeri: birlesik,
      tcmb,
      aa,
      katsayi,
      sabitler: ayarlar.sabitler,
      hesapla: enflasyonFarki,
      oncekiTarih,
    });
    yeniDepo.aktifHaberSlug = haberSonuc.slug;

    await mkdir('src/content/yazilar', { recursive: true });
    const eski = existsSync(yaziYolu) ? await readFile(yaziYolu, 'utf8') : '';
    if (eski !== haberSonuc.markdown) {
      await writeFile(yaziYolu, haberSonuc.markdown, 'utf8');
      console.log(`Beklenti haberi ${eski ? 'güncellendi' : 'yayımlandı'}: ${yaziYolu}`);
    }
  }

  const beklentiJsonIcerik =
    JSON.stringify(
      {
        aciklama: birlesik.aciklama,
        kaynak: birlesik.kaynak,
        tarih: birlesik.tarih,
        aylar: birlesik.aylar,
      },
      null,
      1,
    ) + '\n';

  const eskiBeklentiMetin = oncekiBeklenti ? JSON.stringify(oncekiBeklenti, null, 1) + '\n' : '';
  const eskiDepoMetin = existsSync(ANKETLER_DOSYA) ? await readFile(ANKETLER_DOSYA, 'utf8') : '';
  const yeniDepoMetin = JSON.stringify(yeniDepo, null, 1) + '\n';

  if (zorlaModu || beklentiJsonIcerik !== eskiBeklentiMetin || yeniTcmbGeldi || yeniAaGeldi || yalnizYayinModu || !existsSync(ANKETLER_DOSYA)) {
    await writeFile(BEKLENTI_DOSYA, beklentiJsonIcerik, 'utf8');
    if (yeniDepoMetin !== eskiDepoMetin) {
      await writeFile(ANKETLER_DOSYA, yeniDepoMetin, 'utf8');
    }
  }

  console.log(
    `Enflasyon beklenti otomasyonu tamamlandı: TCMB=${tcmb?.donemEtiket ?? 'yok'} (%${tcmb?.cariAy ?? '-'} / %${tcmb?.birAySonra ?? '-'}) | AA=${aa?.donemEtiket ?? 'yok'} (%${aa?.aylikOrtalama ?? '-'}) | Aktif aylar: ${birlesik.aylar.map((a) => `${a.yil}-${a.ay}:${a.degisim}`).join(', ')}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
