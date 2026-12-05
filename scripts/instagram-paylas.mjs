// Sitede yayımlanan haber yazılarını (src/content/yazilar, kategori "Haberler") Instagram'da (@657comtr) paylaşır.
//   node scripts/instagram-paylas.mjs kart dist   → derlemede: yeni haberler için dist/ig/<kimlik>.jpg kartı üretir
//   node scripts/instagram-paylas.mjs yayinla     → yayından sonra: yeni haberleri Instagram'a gönderir
// Yeni haber = taslak olmayan, "Haberler" kategorili, tarihi son HABER_YASI_GUN içinde olan ve daha önce paylaşılmamış yazı.
// Deploy ile birlikte instagram.yml tetiklenir; yayına girer girmez paylaşılır. Eski haberler toplu paylaşılmaz.
// IG_KULLANICI_ID ve IG_TOKEN yoksa "yayinla" hiçbir şey göndermez, yalnız ne paylaşacağını yazar (deneme modu).
// Paylaşılanlar src/data/instagram-paylasilan.json içinde tutulur; aynı haber ikinci kez gönderilmez.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
// Sitenin kendi yayın filtresi (kişisel görevlendirme listeleri ve kararname haberleri yayımlanmaz); kural tek yerde kalır.
import { yayinDisi } from '../src/lib/yayin-filtresi.ts';

const SITE = 'https://657.com.tr';
const YAZILAR = fileURLToPath(new URL('../src/content/yazilar/', import.meta.url));
const DURUM = new URL('../src/data/instagram-paylasilan.json', import.meta.url);
const GRAPH = 'https://graph.facebook.com/v21.0';

const GUNLUK_SINIR = 5;          // bir günde en çok bu kadar paylaşım (taşkın koruması)
const TUR_BASINA = 3;            // bir çalışmada en çok bu kadar haber; kalanı sonraki turda gider
const HABER_YASI_GUN = Number(process.env.IG_HABER_YASI_GUN) || 3;        // tarihi bundan eski haber paylaşılmaz (geçmiş yazılar toplu gitmesin)
const ARA_SANIYE = 30;           // aynı turdaki paylaşımlar arası bekleme

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const istanbul = (d = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
const gunFarki = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);
const tarihYaz = iso => iso.split('-').reverse().join('.');

function durumOku() { return existsSync(DURUM) ? JSON.parse(readFileSync(DURUM, 'utf8')) : []; }

// Ön madde (frontmatter) yalnız bu alanlar için okunur; değerler JSON biçimindedir (tırnaklı metin ya da dizi).
function onMadde(metin) {
  const m = metin.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const f = {};
  for (const satir of m[1].split(/\r?\n/)) {
    const k = satir.match(/^([A-Za-z]+):\s*(.*)$/);
    if (!k) continue;
    try { f[k[1]] = JSON.parse(k[2]); } catch { f[k[1]] = k[2].replace(/^["']|["']$/g, ''); }
  }
  return f;
}

// Ön maddeyi atıp yalnız gövdeyi verir (yayinDisi kişisel liste kalıplarını gövdede de arar).
function govdeyiAl(metin) {
  const m = metin.replace(/^﻿/, '');
  if (!m.startsWith('---')) return m;
  const son = m.indexOf('\n---', 3);
  return son < 0 ? m : m.slice(son + 4);
}

export function adaylar() {
  const paylasilan = new Set(durumOku().map(x => x.url));
  const bugun = istanbul();
  const out = [];
  for (const ad of readdirSync(YAZILAR)) {
    if (!ad.endsWith('.md')) continue;
    const metin = readFileSync(join(YAZILAR, ad), 'utf8');
    const f = onMadde(metin);
    if (!f || !f.title || !f.date) continue;
    if (!Array.isArray(f.kategori) || !f.kategori.includes('Haberler')) continue;
    // Güvenli taraf: taslak yalnız açıkça false ise (ya da hiç yoksa) geçer; anlaşılamayan değer taslak sayılır.
    if (f.taslak !== undefined && !(f.taslak === false || /^false$/i.test(String(f.taslak).trim()))) continue;
    if (yayinDisi(String(f.title), govdeyiAl(metin))) continue;   // Astro şemasıyla aynı kural
    if (/<!--\s*657:[^>]*otomatik/.test(metin.slice(0, 1500))) continue; // yıllık/aylık otomatik üretilen yazılar
    const tarih = String(f.date).slice(0, 10);
    const fark = gunFarki(bugun, tarih);
    if (fark < 0 || fark > HABER_YASI_GUN) continue;
    const slug = ad.replace(/\.md$/, '');
    const url = `${SITE}/${encodeURI(slug)}/`;
    if (paylasilan.has(url)) continue;
    out.push({ title: f.title, description: f.description || '', date: tarih, etiketler: Array.isArray(f.etiketler) ? f.etiketler : [], gorsel: f.gorsel, url, id: createHash('sha1').update(url).digest('hex').slice(0, 12) });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'tr'));
}

function satirlar(metin, genislik, en) {
  const kelime = metin.split(/\s+/), out = [];
  let s = '';
  for (const k of kelime) {
    if ((s + ' ' + k).trim().length > genislik) { if (s) out.push(s); s = k; } else s = (s + ' ' + k).trim();
    if (out.length === en) break;
  }
  if (out.length < en && s) out.push(s);
  if (out.length === en && kelime.join(' ').length > out.join(' ').length) out[en - 1] = out[en - 1].replace(/\s*\S*$/, '') + '…';
  return out;
}

const FONT = 'DejaVu Sans, Arial, Helvetica, sans-serif';

// Kapak görseli üstte 1080×540, başlık altta. Görsel yoksa üst alan lacivert marka alanı olur.
function svg(h, kapakVar) {
  const s = satirlar(h.title, 27, 6);
  const boy = s.length > 4 ? 54 : 62;
  const satirYuk = Math.round(boy * 1.25);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
${kapakVar ? '' : '<rect width="1080" height="540" fill="#1b2d4a"/>'}
<rect x="72" y="${kapakVar ? 520 : 80}" width="130" height="68" rx="8" fill="#c8102e"/>
<text x="137" y="${(kapakVar ? 520 : 80) + 47}" text-anchor="middle" font-family="${FONT}" font-size="42" font-weight="700" fill="#ffffff">657</text>
<text x="218" y="${(kapakVar ? 520 : 80) + 47}" font-family="${FONT}" font-size="42" font-weight="700" fill="#ffffff">.com.tr</text>
<text x="1008" y="${(kapakVar ? 520 : 80) + 47}" text-anchor="end" font-family="${FONT}" font-size="30" fill="#aab6c9">${esc(tarihYaz(h.date))}</text>
${s.map((t, i) => `<text x="72" y="${730 + i * satirYuk}" font-family="${FONT}" font-size="${boy}" font-weight="700" fill="#ffffff">${esc(t)}</text>`).join('\n')}
<text x="72" y="1260" font-family="${FONT}" font-size="30" fill="#aab6c9">Haberin tamamı: 657.com.tr</text>
<rect y="1334" width="1080" height="16" fill="#c8102e"/>
</svg>`;
}

async function kartUret(dist) {
  const sharp = (await import('sharp')).default;
  const klasor = join(dist, 'ig');
  mkdirSync(klasor, { recursive: true });
  const secilen = adaylar().slice(0, TUR_BASINA + 2);
  for (const h of secilen) {
    const dosya = h.gorsel && join(YAZILAR, h.gorsel.replace(/^\.\//, ''));
    const kapakVar = dosya && existsSync(dosya);
    const katmanlar = [{ input: Buffer.from(svg(h, kapakVar)), top: 0, left: 0 }];
    let taban = sharp({ create: { width: 1080, height: 1350, channels: 3, background: '#132036' } });
    if (kapakVar) {
      const kapak = await sharp(dosya).resize(1080, 520, { fit: 'cover', position: 'attention' }).toBuffer();
      katmanlar.unshift({ input: kapak, top: 0, left: 0 });
    }
    await taban.composite(katmanlar).jpeg({ quality: 90 }).toFile(join(klasor, `${h.id}.jpg`));
    console.log(`Kart: /ig/${h.id}.jpg ← ${h.title}${kapakVar ? '' : ' (kapaksız)'}`);
  }
  if (!secilen.length) console.log('Kart gerektiren yeni haber yok.');
}

const etiketler = h => {
  const t = h.etiketler.slice(0, 4).map(e => '#' + e.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]+/gu, ''));
  return [...t, '#657', '#kamupersoneli'].filter((x, i, a) => x.length > 1 && a.indexOf(x) === i).join(' ');
};
const yazi = h => `${h.title}\n\n${h.description}\n\nHaberin tamamı için profildeki 657.com.tr bağlantısına bakın.\n\n${etiketler(h)}`.slice(0, 2200);

async function graph(yol, govde, yontem = 'POST') {
  const r = await fetch(`${GRAPH}${yol}`, yontem === 'POST'
    ? { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(govde) }
    : { method: 'GET', headers: { Authorization: `Bearer ${govde.access_token}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`Graph API ${yol}: ${j.error?.message || r.status}`);
  return j;
}

async function bir(h, kullanici, token) {
  const kap = await graph(`/${kullanici}/media`, { image_url: h.gorsel || `${SITE}/ig/${h.id}.jpg`, caption: h.aciklama || yazi(h), access_token: token });
  let bitti = false;
  for (let i = 0; i < 10; i++) {
    const d = await graph(`/${kap.id}?fields=status_code`, { access_token: token }, 'GET');
    if (d.status_code === 'FINISHED') { bitti = true; break; }
    if (d.status_code === 'ERROR' || d.status_code === 'EXPIRED') throw new Error(`Kapsayıcı durumu: ${d.status_code}`);
    await new Promise(r => setTimeout(r, 3000));
  }
  if (!bitti) throw new Error('Kapsayıcı zamanında hazır olmadı; yayımlanmadı.');
  return graph(`/${kullanici}/media_publish`, { creation_id: kap.id, access_token: token });
}

// Yanlış hesaba paylaşımı önlemek için: kimliğin sahibi @657comtr değilse hiçbir şey gönderilmez.
const BEKLENEN_KULLANICI = '657comtr';
async function hesabiDogrula(kullanici, token) {
  const d = await graph(`/${kullanici}?fields=username`, { access_token: token }, 'GET');
  if (d.username !== BEKLENEN_KULLANICI) throw new Error(`Instagram kimliği @${d.username} hesabına ait; beklenen @${BEKLENEN_KULLANICI}. Paylaşım iptal edildi.`);
}

async function yayinErisiminiDogrula() {
  const { IG_KULLANICI_ID: kullanici, IG_TOKEN: token } = process.env;
  if (!kullanici || !token) throw new Error('Instagram yayın sırları eksik.');
  await hesabiDogrula(kullanici, token);
  const sinir = await graph(`/${kullanici}/content_publishing_limit?fields=quota_usage`, { access_token: token }, 'GET');
  if (!Number.isInteger(sinir.data?.[0]?.quota_usage)) throw new Error('Meta, Instagram yayın kotasını döndürmedi.');
  console.log(`@${BEKLENEN_KULLANICI} ve yayın erişimi doğrulandı; gönderi oluşturulmadı.`);
}

// Tek görsellik elle paylaşım: node instagram-paylas.mjs ozel <görsel-url> <açıklama-dosyası>
async function ozel(gorsel, aciklamaDosyasi) {
  const kullanici = process.env.IG_KULLANICI_ID, token = process.env.IG_TOKEN;
  if (!gorsel || !aciklamaDosyasi) throw new Error('Görsel URL’si ve açıklama dosyası gerekli.');
  // Pages kuyruğunu beklememek için aynı deponun tam commit kimliğine sabitlenmiş JPEG'leri de kabul et.
  const u = new URL(gorsel);
  const siteKarti = u.origin === new URL(SITE).origin && /^\/ig[\w-]*\/[\w.-]+\.jpg$/.test(u.pathname);
  const depoKarti = u.origin === 'https://raw.githubusercontent.com' &&
    /^\/gokhantasci\/657astro\/[0-9a-f]{40}\/public\/ig-ozel\/[\w.-]+\.jpg$/.test(u.pathname);
  if (u.username || u.password || u.search || u.hash || !(siteKarti || depoKarti)) {
    throw new Error('Yalnız 657.com.tr Instagram kartları veya 657astro deposundaki commit’e sabitlenmiş ig-ozel JPEG’leri paylaşılabilir.');
  }
  const aciklama = readFileSync(aciklamaDosyasi, 'utf8').trim().slice(0, 2200);
  const head = await fetch(gorsel, { method: 'HEAD', redirect: 'error' });
  if (!head.ok || !/image\/jpeg/.test(head.headers.get('content-type') || '')) throw new Error(`Görsel yayında değil: ${gorsel}`);
  if (!kullanici || !token) return console.log(`DENEME: paylaşılacaktı → ${gorsel}\n${aciklama}`);
  await hesabiDogrula(kullanici, token);
  const yay = await bir({ gorsel, aciklama }, kullanici, token);
  console.log(`Paylaşıldı: ${gorsel} (${yay.id})`);
  const gonderi = await graph(`/${yay.id}?fields=permalink`, { access_token: token }, 'GET').catch(() => null);
  if (gonderi?.permalink) console.log(`Instagram bağlantısı: ${gonderi.permalink}`);
}

async function yayinla() {
  const gun = istanbul();
  const durum = durumOku();
  const kalan = GUNLUK_SINIR - durum.filter(x => x.gun === gun).length;
  if (kalan <= 0) return console.log('Günlük paylaşım sınırına ulaşıldı.');
  const liste = adaylar().slice(0, Math.min(TUR_BASINA, kalan));
  if (!liste.length) return console.log('Paylaşılacak yeni haber yok.');

  const kullanici = process.env.IG_KULLANICI_ID, token = process.env.IG_TOKEN;
  let hata = 0;
  if (kullanici && token) await hesabiDogrula(kullanici, token);
  for (const [i, h] of liste.entries()) {
    const gorsel = `${SITE}/ig/${h.id}.jpg`;
    const head = await fetch(gorsel, { method: 'HEAD' }).catch(() => null);
    if (!head?.ok || !/image\/jpeg/.test(head.headers.get('content-type') || '')) { console.log(`Kart henüz yayında değil (${gorsel}); sonraki çalışmada denenecek.`); continue; }
    if (!kullanici || !token) { console.log(`DENEME: paylaşılacaktı → ${h.title}\n${gorsel}\n${yazi(h)}\n`); continue; }
    try {
      const yay = await bir({ ...h, gorsel }, kullanici, token);
      durum.push({ url: h.url, id: h.id, mediaId: yay.id, gun, baslik: h.title });
      writeFileSync(DURUM, JSON.stringify(durum, null, 1) + '\n');   // her paylaşımdan sonra yazılır; sonraki hata kaydı kaybettirmez
      console.log(`Paylaşıldı: ${h.title} (${yay.id})`);
    } catch (e) { hata++; console.error(`Paylaşılamadı: ${h.title} → ${e.message}`); }
    if (i < liste.length - 1) await new Promise(r => setTimeout(r, ARA_SANIYE * 1000));
  }
  if (hata) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , komut, dist, ek] = process.argv;
  if (komut === 'kart') await kartUret(dist || 'dist');
  else if (komut === 'yayinla') await yayinla();
  else if (komut === 'dogrula') await yayinErisiminiDogrula();
  else if (komut === 'ozel') await ozel(dist, ek);
  else { console.error('Kullanım: instagram-paylas.mjs kart <dist> | yayinla | dogrula | ozel <görsel-url> <açıklama-dosyası>'); process.exit(1); }
}
