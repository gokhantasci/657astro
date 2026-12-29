// Kurum haberlerini (Bakanlık, HSK, PGM, CTE, İİDB, EDB, Bilirkişilik) çekip src/data/haberler.json'a yazar.
// Canlıdaki teftis_get_ministry_news_sources() ve ayrıştırıcılarının Node karşılığıdır. Canlıda PGM ve Bilirkişilik
// 'ab' ayrıştırıcısıyla okunuyordu ve sonuç vermiyordu; iki sayfa da tablo yapısında olduğu için burada tabloyla okunur.
// GitHub Actions'ta zamanlanmış çalışır (.github/workflows/yayin.yml); elle: node scripts/haberler.mjs
// Bir kaynak hata verirse o kaynağın önceki haberleri korunur; hiçbir kaynak okunamazsa dosya değişmez.
import { BAGLANTI_SINIRI, kaynakKontrol, tekrarDene, yanitDogrula } from './haber-tarama.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { parse, ELEMENT_NODE, TEXT_NODE } from 'ultrahtml';
import { querySelectorAll, querySelector } from 'ultrahtml/selector';
import {personelHaberleriniTara} from './personel-haberleri.mjs';
import { xHaberleriniTara, haberSec } from './x-haberler.mjs';
import { personelEtiketle } from '../src/lib/personel-etiket.ts';
import { haberTekillestir } from '../src/lib/haber-kaynagi.ts';

const HEDEF = new URL('../src/data/haberler.json', import.meta.url);
const AKIS = new URL('../src/data/haber-akisi.json', import.meta.url);
const PERSONEL_KAYNAKLARI=new URL('../src/data/personel-kaynaklari.json',import.meta.url);
const X_KAYNAKLARI = new URL('../src/data/x-kaynaklari.json', import.meta.url);
// Her çalıştırmada kaynak sayfasından okunacak en çok haber; önceki çalıştırmalardaki haberler aşağıdaki sınırlarla korunur.
const KAYNAK_BASINA = 20;
const SAKLA_GUN = 365;
const SAKLA_KAYNAK_BASINA = 40;
const yayinDisi=s=>{const n=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');return !/yeniden inceleme/i.test(n)&&/kararname|atama kararlari|nakil sonuclari|atama sonuclari|sicil numara|adi soyadi/i.test(n);};

export const BBK_KURULLARI = [
  'Adana',
  'Ankara',
  'Antalya',
  'Bursa',
  'Denizli',
  'Diyarbakır',
  'Erzurum',
  'Gaziantep',
  'İstanbul',
  'İzmir',
  'Kayseri',
  'Konya',
  'Malatya',
  'Sakarya',
  'Samsun',
  'Tekirdağ',
  'Trabzon',
  'Van',
];

const bbkAlanAdi = ad => ad.toLocaleLowerCase('tr-TR')
  .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i')
  .replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u');

export const KAYNAKLAR = [
  { ad: 'Bakanlık', url: 'https://adalet.gov.tr/arsiv?type=1&text=', ayristirici: 'ab' },
  { ad: 'Bakanlık', url: 'https://adalet.gov.tr/arsiv?type=2&text=', ayristirici: 'ab' },
  { ad: 'HSK', url: 'https://hsk.gov.tr/Arsiv/tumu', ayristirici: 'hsk' },
  { ad: 'PGM', url: 'https://pgm.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'CTE', url: 'https://cte.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'İİDB', url: 'https://iidb.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'EDB', url: 'https://edb.adalet.gov.tr/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'Bilirkişilik', url: 'https://bilirkisilik.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  ...BBK_KURULLARI.map(ad => ({
    ad: 'BBK',
    kurum: `${ad} Bilirkişilik Bölge Kurulu`,
    url: `https://${bbkAlanAdi(ad)}bbk.adalet.gov.tr/Arsiv/duyuru`,
    ayristirici: 'hsk',
    sinir: 60,
  })),
  { ad: 'BİGM', url: 'https://bigm.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'UYAP', url: 'https://uyap.gov.tr/Arsiv/yazi', ayristirici: 'hsk' },
  { ad: 'Alternatif Çözümler', url: 'https://alternatifcozumler.adalet.gov.tr/Home/Duyurular/2', ayristirici: 'duyuru-tablo' },
  { ad: 'Teftiş', url: 'https://teftis.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'CİGM', url: 'https://cigm.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'HİGM', url: 'https://higm.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'MGM', url: 'https://mgm.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'Adli Sicil', url: 'https://adlisicil.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'DİABGM', url: 'https://diabgm.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'HHGM', url: 'https://hhgm.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'SGB', url: 'https://sgb.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'İNHAK', url: 'https://inhak.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'DHDB', url: 'https://dhdb.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'Mağdur', url: 'https://magdur.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'ADSP', url: 'https://adsp.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'İç Denetim', url: 'https://icdenetim.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'İYDB', url: 'https://iydb.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'İYDB', url: 'https://iydb.adalet.gov.tr/Home/TumHaberler/3', ayristirici: 'tablo' },
  { ad: 'Basın', url: 'https://basin.adalet.gov.tr/Arsiv/tumu', ayristirici: 'hsk' },
  { ad: 'ADB', url: 'https://adb.adalet.gov.tr/Home/TumHaberler/1', ayristirici: 'tablo' },
  { ad: 'ATK', url: 'https://www.atk.gov.tr/', ayristirici: 'atk' },
  { ad: 'TAA', url: 'https://www.taa.gov.tr/', ayristirici: 'taa' },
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
const KORU = new Set(['AB', 'ABD', 'AÇDB', 'ADB', 'ADSP', 'AİHM', 'ATK', 'AYM', 'BİGM', 'CİGM', 'CMK', 'CTE', 'DHDB', 'DİABGM', 'EDB', 'FETÖ', 'HHGM', 'HİGM', 'HSK', 'İİDB', 'İNHAK', 'İYDB', 'MGM', 'PGM', 'SGB', 'SSÇ', 'TAA', 'TBMM', 'TCK', 'TUS', 'UYAP']);
const kucuk = s => s.replace(/I/g, 'ı').replace(/İ/g, 'i').toLocaleLowerCase('tr-TR');
const kelime = w => {
  if (!w || KORU.has(w)) return w;
  const ek = w.match(/^(.+?)(['’])(.+)$/u);
  if (ek) return kelime(ek[1]) + ek[2] + kucuk(ek[3]);
  const k = kucuk(w);
  return k.charAt(0).toLocaleUpperCase('tr-TR') + k.slice(1);
};
export const baslikDuzelt = t => /[a-zçğıöşü]/u.test(t) ? t : t.replace(/[^\s\-–—,:;.!?()[\]{}"“”]+/gu, kelime);

// "27.10.2026", "27/10/2026", "27-10-2026", "2026-10-27" → "2026-10-27"
const AYLAR_TR = { ocak: 1, subat: 2, mart: 3, nisan: 4, mayis: 5, haziran: 6, temmuz: 7, agustos: 8, eylul: 9, ekim: 10, kasim: 11, aralik: 12 };
const normAy = s => temiz(s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
export const turkceGunAyTarihi = (gunStr, ayStr, ipucu = '', simdi = new Date()) => {
  // Başlık ya da adresteki yıl çoğu zaman sınav gününe aittir; yayın tarihi ileri bir gün olamaz.
  const sinir = new Date(simdi.getTime() + 2 * 864e5).toISOString().slice(0, 10);
  const ip = temiz(ipucu);
  const kisa = ip.match(/(\d{1,2})\.(\d{1,2})\.(\d{2})(?!\d)/);
  const kisaTarih = kisa && `20${kisa[3]}-${kisa[2].padStart(2, '0')}-${kisa[1].padStart(2, '0')}`;
  if (kisaTarih && kisaTarih <= sinir) return kisaTarih;
  const gMatch = temiz(gunStr).match(/\d{1,2}/);
  const ay = AYLAR_TR[normAy(ayStr)];
  if (!gMatch || !ay) return '';
  const buYil = simdi.getUTCFullYear();
  const buAy = simdi.getUTCMonth() + 1;
  const yilEs = ip.match(/\b(202[3-9])\b/);
  const yilli = y => `${y}-${String(ay).padStart(2, '0')}-${gMatch[0].padStart(2, '0')}`;
  const yil = yilEs && yilli(yilEs[1]) <= sinir ? Number(yilEs[1]) : (ay > buAy + 1 ? buYil - 1 : buYil);
  return `${yil}-${String(ay).padStart(2, '0')}-${gMatch[0].padStart(2, '0')}`;
};
// Yayın tarihi ileri bir gün olamaz: eskiden sınav yılıyla saklanmış kayıtlar bir yıl geri alınır.
export const ileriYiliDuzelt = (h, simdi = new Date()) => h.date > new Date(simdi.getTime() + 2 * 864e5).toISOString().slice(0, 10)
  ? { ...h, date: `${Number(h.date.slice(0, 4)) - 1}${h.date.slice(4)}` } : h;
export const tarihOku = s => {
  const t = temiz(s);
  const iso = t.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (iso) return iso[0];
  const m = t.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
  if (!m) return null;
  const [, g, a, y] = m;
  return `${y}-${a.padStart(2, '0')}-${g.padStart(2, '0')}`;
};
// HSK ekleri "//Eklentiler/…pdf" biçiminde verilir: tarayıcı kuralına göre "Eklentiler" sunucu adı sayılır ve bağlantı kırılır.
// Noktasız ilk parçalı "//xxx/" adresi sunucu değil yol kabul edilir ("/xxx/…"). Gerçek "//host.alanadi/…" adresleri değişmez.
const mutlak = (href, taban) => {
  try {
    let h = coz(href).trim();
    const m = h.match(/^\/\/([^/.?#]+)(\/.*)?$/);
    if (m) h = `/${m[1]}${m[2] ?? ''}`;
    return new URL(h, taban).href;
  } catch { return ''; }
};
const sinif = (n, c) => ` ${n.attributes?.class ?? ''} `.replace(/\s+/g, ' ').includes(` ${c} `);

function kayit(baslik, href, tarih, kaynak) {
  const title = baslikDuzelt(temiz(baslik));
  if(!href || /^(?:#|javascript:)/i.test(href.trim()))return null;
  const url = mutlak(href, kaynak.url);
  if(!url || !/^https?:/.test(url) || new URL(url).pathname==='/')return null;
  const date = tarihOku(tarih ?? '');
  return title && url && date ? {
    source: kaynak.ad,
    ...(kaynak.kurum ? { institution: kaynak.kurum } : {}),
    date,
    title,
    url,
  } : null;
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
  } else if (kaynak.ayristirici === 'atk') {
    for (const a of querySelectorAll(doc, '.duyurukutu a')) {
      const yuvarlak = querySelector(a, '.yuvarlak');
      const gunNode = (yuvarlak?.children ?? []).find(c => c.type === TEXT_NODE);
      const ayNode = yuvarlak && querySelector(yuvarlak, 'span');
      const metinEl = querySelector(a, '.duyurumetin');
      const baslik = metinEl ? (metinEl.children ?? []).filter(c => !sinif(c, 'altbilgi')).map(metin).join(' ') : '';
      const iso = turkceGunAyTarihi(gunNode ?? '', ayNode ?? '', `${a.attributes.href ?? ''} ${baslik}`);
      out.push(kayit(baslik, a.attributes.href, iso, kaynak));
    }
  } else if (kaynak.ayristirici === 'taa') {
    for (const a of querySelectorAll(doc, '.duyuru-liste a')) {
      const gunEl = querySelector(a, '.duyuru-tarih-gun');
      const ayEl = querySelector(a, '.duyuru-tarih-ay');
      const baslik = querySelector(a, '.duyuru-baslik') ?? a.attributes.title ?? '';
      const iso = turkceGunAyTarihi(gunEl ?? '', ayEl ?? '', `${a.attributes.href ?? ''} ${temiz(baslik)}`);
      out.push(kayit(baslik, a.attributes.href, iso, kaynak));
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
// Kaynaklar sınırlı eşzamanlı taranır; tek bir erişilemeyen adalet.gov.tr alt alanı
// bütün yayın zincirini dakikalarca sırada bekletmez.
async function getir(url) {
  return tekrarDene(async () => {
    const r = await fetch(url, { headers: { Accept: 'text/html,application/xhtml+xml', 'User-Agent': 'Mozilla/5.0 (compatible; 657.com.tr haber okuyucu; +https://657.com.tr/)' }, signal: AbortSignal.timeout(20000) });
    await yanitDogrula(r);
    return await r.text();
  });
}

async function esZamanli(liste, sinir, islem) {
  const sonuc = new Array(liste.length);
  let sira = 0;
  const isciler = Array.from({ length: Math.min(sinir, liste.length) }, async () => {
    while (true) {
      const i = sira++;
      if (i >= liste.length) return;
      sonuc[i] = await islem(liste[i]);
    }
  });
  await Promise.all(isciler);
  return sonuc;
}

async function main() {
  const onceki = JSON.parse(await readFile(HEDEF, 'utf8'));
  const sinirTarih = new Date(Date.now() - SAKLA_GUN * 864e5).toISOString().slice(0, 10);
  const sonuc = new Map();
  const sonAkis = JSON.parse(await readFile(AKIS, 'utf8'));
  let xHaberleri = sonAkis.xHaberleri ?? [];
  let yeniKatalog;
  const durumlar = [];
  const ayniKaynak = (h, k) => h.source === k.ad && (!k.kurum || h.institution === k.kurum);
  const taramalar = await esZamanli(KAYNAKLAR, BAGLANTI_SINIRI, async (k) => {
    try {
      const liste = ayristir(await getir(k.url), k, k.sinir ?? KAYNAK_BASINA);
      if (!liste.length) throw new Error('haber bulunamadı (sayfa yapısı değişmiş olabilir)');
      return { k, liste };
    } catch (e) {
      return { k, hata: e.message };
    }
  });
  for (const tarama of taramalar) {
    const { k } = tarama;
    if (!tarama.hata) {
      const { liste } = tarama;
      liste.forEach(h => sonuc.set(h.url, h));
      // Kaynak sayfası yalnız son haberleri gösterir; önceki çalıştırmalardaki haberler düşmesin diye korunur.
      onceki.filter(h => ayniKaynak(h, k) && !sonuc.has(h.url)).forEach(h => sonuc.set(h.url, h));
      durumlar.push({kaynak:k.ad,...(k.kurum?{kurum:k.kurum}:{}),url:k.url,basarili:true,adet:liste.length});
      console.log(`${(k.kurum ?? k.ad).padEnd(38)} ${liste.length} haber  ${k.url}`);
    } else {
      durumlar.push({kaynak:k.ad,...(k.kurum?{kurum:k.kurum}:{}),url:k.url,basarili:false,hata:tarama.hata});
      // Okunamayan kaynağın önceki haberleri listede kalır.
      onceki.filter(h => ayniKaynak(h, k) && !sonuc.has(h.url)).forEach(h => sonuc.set(h.url, h));
      console.warn(`${(k.kurum ?? k.ad).padEnd(38)} OKUNAMADI: ${tarama.hata}`);
    }
  }
  try{
    const katalog=await readFile(PERSONEL_KAYNAKLARI,'utf8').then(JSON.parse).catch(()=>({kurumlar:[]}));
    const personel=await personelHaberleriniTara({onceki,katalog,sinirTarih});
    personel.haberler.forEach(h=>sonuc.set(h.url,h));durumlar.push(...personel.durumlar);
    yeniKatalog = personel.katalog;
  }catch(e){
    durumlar.push({kaynak:'Personel',basarili:false,hata:e.message});
    onceki.filter(h=>h.source==='Personel').forEach(h=>sonuc.set(h.url,h));
    console.warn(`Personel kaynakları okunamadı: ${e.message}`);
  }
  try {
    const xKaynaklar = await readFile(X_KAYNAKLARI, 'utf8').then(JSON.parse).catch(() => []);
    if (Array.isArray(xKaynaklar) && xKaynaklar.length) {
      const kurumlar = xKaynaklar.filter(k => k.grup !== 'haber');
      const xSonuc = await xHaberleriniTara({ onceki, kaynaklar: kurumlar, sinirTarih });
      xSonuc.haberler.forEach((h) => sonuc.set(h.url, h));
      durumlar.push(...xSonuc.durumlar);
      // Ayrı haber kanalı kurum kapsamını, başarı oranını veya sosyal yayın listesini değiştirmez.
      const medya = xKaynaklar.filter(k => k.grup === 'haber');
      if (medya.length) {
        try {
          const veri = await xHaberleriniTara({ onceki:xHaberleri, kaynaklar:medya, sinirTarih });
          const yeni = haberSec(veri.haberler, medya, sinirTarih);
          if (yeni.length) xHaberleri = yeni;
          console.log('X haberleri, kaydı olan hesap sayısı',new Set(yeni.map(h=>h.source)).size);
        } catch { console.warn('X haberleri alınamadı, son liste korundu.'); }
      }
    }
  } catch (e) {
    durumlar.push({ kaynak: 'X', basarili: false, hata: e.message });
    onceki.filter((h) => h.source.startsWith('X · ')).forEach((h) => sonuc.set(h.url, h));
    console.warn(`X kaynakları okunamadı: ${e.message}`);
  }
  // Kurumlar yalnız gün yazar; aynı günün duyuruları siteye düştüğü ana göre sıralanır.
  const eskiler = new Map(onceki.map(h => [h.url, h.ilkGorulme]));
  const simdi = new Date().toISOString();
  for (const [url, h] of sonuc) {
    const an = eskiler.has(h.url) ? eskiler.get(h.url) : simdi;
    if (an && !h.createdAt) sonuc.set(url, { ...h, ilkGorulme: an });
  }
  const sirali = haberTekillestir(
    [...sonuc.values()].map(h => ileriYiliDuzelt(h)).filter(h => (h.source==='Personel'||!yayinDisi(h.title)) && h.date >= sinirTarih),
  );
  const sayac = new Map();
  const liste = sirali
    .filter(h => {
      if (h.source === 'Personel') return true;
      const anahtar = h.source === 'BBK' ? `BBK:${h.institution}` : h.source;
      const n = (sayac.get(anahtar) ?? 0) + 1;
      sayac.set(anahtar, n);
      return n <= SAKLA_KAYNAK_BASINA;
    })
    .map(h => {
      const { personel, tags } = personelEtiketle(h.title, h.source);
      return { ...h, ...(personel ? { personel: true } : {}), ...(tags.length ? { tags } : {}) };
    });
  await akisiKaydet({ durumlar, onceki:sonAkis.kaynaklar, oncekiAdet:onceki.filter(h => h.date >= sinirTarih).length, liste, xHaberleri, yeniKatalog });
}

const EN_AZ_BASARI = 70;
export async function akisiKaydet({ durumlar, onceki, oncekiAdet = 0, liste, xHaberleri, yeniKatalog }, yaz=writeFile) {
  const kontrol = kaynakKontrol(durumlar, onceki);
  console.log(`Hatasız kaynak: ${kontrol.adet}/${kontrol.toplam}`);
  // Okunamayan kaynağın önceki haberleri listede kaldığından birkaç kesinti, öbür kaynaklarda
  // bulunan yeni duyuruyu bekletmez. Yaygın kesinti veya küçülen liste ise yazılmaz.
  if (kontrol.adet * 100 < kontrol.toplam * EN_AZ_BASARI || liste.length < Math.max(5, oncekiAdet * 0.9)) {
    throw new Error(`Kaynak başarısı %${EN_AZ_BASARI} altında veya akış eksik. Son sağlıklı duyurular ve kurum listesi korundu.`);
  }
  if (!kontrol.uygun) console.warn(`Kısmi tarama yazıldı: ${kontrol.toplam - kontrol.adet} kaynak okunamadı, önceki kayıtları korundu.`);
  const kontrolTarihi = new Date().toISOString();
  if (yeniKatalog) await yaz(PERSONEL_KAYNAKLARI, JSON.stringify(yeniKatalog,null,1)+'\n');
  await yaz(HEDEF, JSON.stringify(liste, null, 1) + '\n');
  await yaz(AKIS, JSON.stringify({kontrolTarihi,kaynaklar:durumlar,haberler:liste,xHaberleri},null,1)+'\n');
  await yaz(new URL('../src/data/duyuru-ozeti.json', import.meta.url),
    JSON.stringify({kontrolTarihi, ...kontrol, haberler:liste.slice(0,5)})+'\n');
  console.log(`${liste.length} haber yazıldı.`);
}

if (import.meta.url === new URL(process.argv[1], 'file:').href || process.argv[1]?.endsWith('haberler.mjs')) await main();
