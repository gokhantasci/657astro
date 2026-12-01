// Kurum haberlerini (Bakanlık, HSK, PGM, CTE, İİDB, EDB, Bilirkişilik) çekip src/data/haberler.json'a yazar.
// Canlıdaki teftis_get_ministry_news_sources() ve ayrıştırıcılarının Node karşılığıdır. Canlıda PGM ve Bilirkişilik
// 'ab' ayrıştırıcısıyla okunuyordu ve sonuç vermiyordu; iki sayfa da tablo yapısında olduğu için burada tabloyla okunur.
// GitHub Actions'ta zamanlanmış çalışır (.github/workflows/yayin.yml); elle: node scripts/haberler.mjs
// Bir kaynak hata verirse o kaynağın önceki haberleri korunur; hiçbir kaynak okunamazsa dosya değişmez.
import { readFile, writeFile } from 'node:fs/promises';
import { parse, ELEMENT_NODE, TEXT_NODE } from 'ultrahtml';
import { querySelectorAll, querySelector } from 'ultrahtml/selector';
import {personelHaberleriniTara} from './personel-haberleri.mjs';

const HEDEF = new URL('../src/data/haberler.json', import.meta.url);
const AKIS = new URL('../src/data/haber-akisi.json', import.meta.url);
const PERSONEL_KAYNAKLARI=new URL('../src/data/personel-kaynaklari.json',import.meta.url);
// Her çalıştırmada kaynak sayfasından okunacak en çok haber; önceki çalıştırmalardaki haberler aşağıdaki sınırlarla korunur.
const KAYNAK_BASINA = 20;
const SAKLA_GUN = 365;
const SAKLA_KAYNAK_BASINA = 40;
const yayinDisi=s=>/kararname|atama kararlari|nakil sonuclari|atama sonuclari|sicil numara|adi soyadi/i.test(s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i'));

export const KAYNAKLAR = [
  { ad: 'Bakanlık', url: 'https://adalet.gov.tr/arsiv?type=1&text=', ayristirici: 'ab' },
  { ad: 'Bakanlık', url: 'https://adalet.gov.tr/arsiv?type=2&text=', ayristirici: 'ab' },
  { ad: 'HSK', url: 'https://hsk.gov.tr/Arsiv/tumu', ayristirici: 'hsk' },
  { ad: 'PGM', url: 'https://pgm.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'CTE', url: 'https://cte.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'İİDB', url: 'https://iidb.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'EDB', url: 'https://edb.adalet.gov.tr/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'Bilirkişilik', url: 'https://bilirkisilik.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'BİGM', url: 'https://bigm.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'UYAP', url: 'https://uyap.gov.tr/Arsiv/yazi', ayristirici: 'hsk' },
  { ad: 'Alternatif Çözümler', url: 'https://alternatifcozumler.adalet.gov.tr/Home/Duyurular/2', ayristirici: 'duyuru-tablo' },
];

const varlik = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const coz = s => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, k) => k[0] === '#'
  ? String.fromCodePoint(k[1].toLowerCase() === 'x' ? parseInt(k.slice(2), 16) : Number(k.slice(1)))
  : varlik[k.toLowerCase()] ?? m);
const metin = n => {
  if (!n) return '';
  if (n.type === TEXT_NODE) return n.value;
  return (n.children ?? []).map(metin).join('');
};
const temiz = s => coz(metin(typeof s === 'string' ? { type: TEXT_NODE, value: s } : s)).replace(/\s+/g, ' ').trim();

// Tamamı büyük harfli başlıkları Türkçe kurala göre kelime başı büyük yazar; kısaltmalar korunur.
const KORU = new Set(['AB', 'ABD', 'AÇDB', 'AİHM', 'AYM', 'BİGM', 'CMK', 'CTE', 'EDB', 'FETÖ', 'HSK', 'İİDB', 'PGM', 'SSÇ', 'TBMM', 'TCK', 'UYAP']);
const kucuk = s => s.replace(/I/g, 'ı').replace(/İ/g, 'i').toLocaleLowerCase('tr-TR');
const kelime = w => {
  if (!w || KORU.has(w)) return w;
  const ek = w.match(/^(.+?)(['’])(.+)$/u);
  if (ek) return kelime(ek[1]) + ek[2] + kucuk(ek[3]);
  const k = kucuk(w);
  return k.charAt(0).toLocaleUpperCase('tr-TR') + k.slice(1);
};
export const baslikDuzelt = t => /[a-zçğıöşü]/u.test(t) ? t : t.replace(/[^\s\-–—,:;.!?()[\]{}"“”]+/gu, kelime);

// "27.10.2026", "27/10/2026", "27-10-2026" → "2026-10-27"
export const tarihOku = s => {
  const m = temiz(s).match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
  if (!m) return null;
  const [, g, a, y] = m;
  return `${y}-${a.padStart(2, '0')}-${g.padStart(2, '0')}`;
};
const mutlak = (href, taban) => { try { return new URL(coz(href), taban).href; } catch { return ''; } };
const sinif = (n, c) => ` ${n.attributes?.class ?? ''} `.replace(/\s+/g, ' ').includes(` ${c} `);

function kayit(baslik, href, tarih, kaynak) {
  const title = baslikDuzelt(temiz(baslik));
  if(!href || /^(?:#|javascript:)/i.test(href.trim()))return null;
  const url = mutlak(href, kaynak.url);
  if(!url || !/^https?:/.test(url) || new URL(url).pathname==='/')return null;
  const date = tarihOku(tarih ?? '');
  return title && url && date ? { source: kaynak.ad, date, title, url } : null;
}

// HSK sayfası küçültülmüştür (class=arsivlist gibi tırnaksız öznitelikler); ultrahtml bunları okumaz, önce tırnaklanır.
const tirnakla = html => html.replace(/<[a-z][^>]*>/gi, tag => tag.replace(/(\s[\w:-]+)=([^\s"'>]+)/g, '$1="$2"'));

export function ayristir(html, kaynak, sinir=KAYNAK_BASINA) {
  const doc = parse(tirnakla(html));
  const out = [];
  if (kaynak.ayristirici === 'ab') {
    for (const a of querySelectorAll(doc, 'a.ab-announcement')) {
      const b = querySelectorAll(a, 'h3, h4, h5').find(h => sinif(h, 'text-primary') || sinif(h, 'fw-bold'));
      out.push(kayit(b ?? '', a.attributes.href, querySelector(a, '.ab-announcement--time') ?? '', kaynak));
    }
  } else if (kaynak.ayristirici === 'hsk') {
    for (const a of querySelectorAll(doc, 'div.arsivlist > a')) {
      out.push(kayit(querySelector(a, 'div.baslik') ?? '', a.attributes.href, querySelector(a, 'span') ?? '', kaynak));
    }
  } else if (kaynak.ayristirici === 'duyuru-tablo') {
    for (const tr of querySelectorAll(doc, 'tr')) {
      const hucreler = (tr.children ?? []).filter(c => c.type === ELEMENT_NODE && c.name === 'td');
      const a = hucreler[2] && querySelectorAll(hucreler[2], 'a').find(x => x.attributes.href);
      if (a) out.push(kayit(a, a.attributes.href, hucreler[1] ?? '', kaynak));
    }
  } else {
    for (const tr of querySelectorAll(doc, 'tr')) {
      const hucreler = (tr.children ?? []).filter(c => c.type === ELEMENT_NODE && c.name === 'td');
      const a = hucreler[0] && querySelectorAll(hucreler[0], 'a').find(x => (x.attributes.href ?? '').includes('SayfaDetay'));
      if (a) out.push(kayit(a, a.attributes.href, hucreler[1] ?? '', kaynak));
    }
  }
  return out.filter(Boolean).slice(0, sinir);
}

// HSK arşiv sayfası büyük ve yavaştır; her kaynak bir kez yeniden denenir.
async function getir(url, deneme = 2) {
  try {
    const r = await fetch(url, { headers: { Accept: 'text/html,application/xhtml+xml', 'User-Agent': 'Mozilla/5.0 (compatible; 657.com.tr haber okuyucu; +https://657.com.tr/)' }, signal: AbortSignal.timeout(60000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } catch (e) {
    if (deneme > 1) return getir(url, deneme - 1);
    throw e;
  }
}

async function main() {
  const onceki = JSON.parse(await readFile(HEDEF, 'utf8'));
  const sinirTarih = new Date(Date.now() - SAKLA_GUN * 864e5).toISOString().slice(0, 10);
  const sonuc = new Map();
  let basarili = 0;
  const durumlar = [];
  for (const k of KAYNAKLAR) {
    try {
      const liste = ayristir(await getir(k.url), k);
      if (!liste.length) throw new Error('haber bulunamadı (sayfa yapısı değişmiş olabilir)');
      liste.forEach(h => sonuc.set(h.url, h));
      // Kaynak sayfası yalnız son haberleri gösterir; önceki çalıştırmalardaki haberler düşmesin diye korunur.
      onceki.filter(h => h.source === k.ad && !sonuc.has(h.url)).forEach(h => sonuc.set(h.url, h));
      basarili++;
      durumlar.push({kaynak:k.ad,url:k.url,basarili:true,adet:liste.length});
      console.log(`${k.ad.padEnd(12)} ${liste.length} haber  ${k.url}`);
    } catch (e) {
      durumlar.push({kaynak:k.ad,url:k.url,basarili:false,hata:e.message});
      // Okunamayan kaynağın önceki haberleri listede kalır.
      onceki.filter(h => h.source === k.ad && !sonuc.has(h.url)).forEach(h => sonuc.set(h.url, h));
      console.warn(`${k.ad.padEnd(12)} OKUNAMADI: ${e.message}`);
    }
  }
  try{
    const katalog=await readFile(PERSONEL_KAYNAKLARI,'utf8').then(JSON.parse).catch(()=>({kurumlar:[]}));
    const personel=await personelHaberleriniTara({onceki,katalog,sinirTarih});
    personel.haberler.forEach(h=>sonuc.set(h.url,h));durumlar.push(...personel.durumlar);
    basarili+=personel.durumlar.filter(d=>d.kaynak==='Personel'&&d.basarili).length;
    await writeFile(PERSONEL_KAYNAKLARI,JSON.stringify(personel.katalog,null,1)+'\n');
  }catch(e){
    durumlar.push({kaynak:'Personel',basarili:false,hata:e.message});
    onceki.filter(h=>h.source==='Personel').forEach(h=>sonuc.set(h.url,h));
    console.warn(`Personel kaynakları okunamadı: ${e.message}`);
  }
  if (!basarili) { console.error('Hiçbir kaynak okunamadı; haberler.json değiştirilmedi.'); process.exitCode = 1; return; }
  const sirali = [...sonuc.values()].filter(h => (h.source==='Personel'||!yayinDisi(h.title)) && h.date >= sinirTarih).sort((a, b) => b.date.localeCompare(a.date) || (a.institution??a.source).localeCompare(b.institution??b.source, 'tr')||a.url.localeCompare(b.url));
  const sayac = new Map();
  const liste = sirali.filter(h => {if(h.source==='Personel')return true;const n = (sayac.get(h.source) ?? 0) + 1; sayac.set(h.source, n); return n <= SAKLA_KAYNAK_BASINA; });
  await writeFile(HEDEF, JSON.stringify(liste, null, 1) + '\n');
  await writeFile(AKIS, JSON.stringify({kontrolTarihi:new Date().toISOString(),kaynaklar:durumlar,haberler:liste},null,1)+'\n');
  console.log(`${liste.length} haber yazıldı.`);
}

if (import.meta.url === new URL(process.argv[1], 'file:').href || process.argv[1]?.endsWith('haberler.mjs')) await main();
