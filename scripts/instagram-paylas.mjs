// Sitede yayımlanan haber yazılarını (src/content/yazilar, kategori "Haberler") Instagram'da (@657comtr) paylaşır.
//   node scripts/instagram-paylas.mjs kart dist   → derlemede: yeni haberler için dist/ig/<kimlik>.jpg kartı üretir
//   node scripts/instagram-paylas.mjs yayinla     → yayından sonra: yeni haberleri Instagram'a gönderir
// Yeni haber = taslak olmayan, "Haberler" kategorili, tarihi son HABER_YASI_GUN içinde olan ve daha önce paylaşılmamış yazı.
// Deploy ile birlikte instagram.yml tetiklenir; yayına girer girmez paylaşılır. Eski haberler toplu paylaşılmaz.
// IG_KULLANICI_ID ve IG_TOKEN yoksa "yayinla" hiçbir şey göndermez, yalnız ne paylaşacağını yazar (deneme modu).
// Paylaşılanlar src/data/instagram-paylasilan.json içinde tutulur; aynı haber ikinci kez gönderilmez.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
// Sitenin kendi yayın filtresi (kişisel görevlendirme listeleri ve kararname haberleri yayımlanmaz); kural tek yerde kalır.
import { yayinDisi } from '../src/lib/yayin-filtresi.ts';
import { facebookaGonder, sayfaGonderileri, gonderiSil } from './facebook-sayfa.mjs';
import { metinKaydet } from './instagram-metin-kaydi.mjs';
import { arkaSvg, kartSvg, temaSec, kapakHazirla, KAPAK } from './instagram-kart-sablon.mjs';

const SITE = 'https://657.com.tr';
// Elle tasarlanmış görsel varsa: public/ig-ozel/kart/<slug>.jpg gönderide kullanılır,
// public/ig-ozel/hikaye/<slug>.jpg gönderiden sonra bir kez hikâye olarak da paylaşılır.
function ozelGorsel(tur, url) {
  const slug = new URL(url).pathname.match(/^\/([a-z0-9-]+)\/$/)?.[1];
  if (!slug) return null;
  const yol = `ig-ozel/${tur}/${slug}.jpg`;
  return existsSync(new URL(`../public/${yol}`, import.meta.url)) ? yol : null;
}
const YAZILAR = fileURLToPath(new URL('../src/content/yazilar/', import.meta.url));
const DURUM = new URL('../src/data/instagram-paylasilan.json', import.meta.url);
const GRAPH = 'https://graph.facebook.com/v21.0';

// Operatör kararı: 01.01.2027'de sınırlar uygulanmaz (toplu yeni yıl haberleri); ertesi gün kendiliğinden eski değerler geçerli.
const SINIRSIZ_GUN = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date()) === '2027-01-01';
const GUNLUK_SINIR = SINIRSIZ_GUN ? 40 : 10;   // bir günde en çok bu kadar paylaşım (taşkın koruması)
const TUR_BASINA = SINIRSIZ_GUN ? 30 : 3;      // bir çalışmada en çok bu kadar haber; kalanı sonraki turda gider
const HABER_YASI_GUN = Number(process.env.IG_HABER_YASI_GUN) || 3;        // tarihi bundan eski haber paylaşılmaz (geçmiş yazılar toplu gitmesin)
const ARA_SANIYE = 30;           // aynı turdaki paylaşımlar arası bekleme

const istanbul = (d = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
const gunFarki = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);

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
  const saatler = existsSync('src/data/yazi-saatleri.json') ? JSON.parse(readFileSync('src/data/yazi-saatleri.json', 'utf8')) : {};
  const out = [];
  for (const ad of readdirSync(YAZILAR)) {
    if (!ad.endsWith('.md')) continue;
    const metin = readFileSync(join(YAZILAR, ad), 'utf8');
    const f = onMadde(metin);
    if (!f || !f.title || !f.date) continue;
    if (!Array.isArray(f.kategori) || !f.kategori.includes('Haberler')) continue;
    // Güvenli taraf: taslak yalnız açıkça false ise (ya da hiç yoksa) geçer; anlaşılamayan değer taslak sayılır.
    if (f.instagram === false || f.instagram === "false") continue;
    if (f.taslak !== undefined && !(f.taslak === false || /^false$/i.test(String(f.taslak).trim()))) continue;
    if (yayinDisi(String(f.title), govdeyiAl(metin))) continue;   // Astro şemasıyla aynı kural
    if (/<!--\s*657:[^>]*otomatik/.test(metin.slice(0, 1500))) continue; // yıllık/aylık otomatik üretilen yazılar
    const tarih = String(f.date).slice(0, 10);
    const fark = gunFarki(bugun, tarih);
    if (fark < 0 || fark > HABER_YASI_GUN) continue;
    const slug = ad.replace(/\.md$/, '');
    const url = `${SITE}/${encodeURI(slug)}/`;
    if (paylasilan.has(url)) continue;
    out.push({ title: f.title, kartSayisi: f.instagramKartSayisi ?? 1, aciklama: typeof f.instagram === 'string' ? f.instagram.trim().slice(0, 2200) : undefined, description: f.description || '', kategori: f.kategori, date: tarih, saat: saatler[slug] ?? '9', etiketler: Array.isArray(f.etiketler) ? f.etiketler : [], gorsel: f.gorsel, url, id: createHash('sha1').update(url).digest('hex').slice(0, 12) });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || b.saat.localeCompare(a.saat) || a.title.localeCompare(b.title, 'tr'));
}

async function kartUret(dist) {
  const sharp = (await import('sharp')).default;
  const klasor = join(dist, 'ig');
  mkdirSync(klasor, { recursive: true });
  const secilen = adaylar().slice(0, TUR_BASINA + 2);
  for (const h of secilen) {
    const elle = ozelGorsel('kart', h.url);
    if (elle) { copyFileSync(new URL(`../public/${elle}`, import.meta.url), join(klasor, `${h.id}.jpg`)); console.log(`Kart: /ig/${h.id}.jpg [özel tasarım] ← ${h.title}`); continue; }
    const dosya = h.gorsel && join(YAZILAR, h.gorsel.replace(/^\.\//, ''));
    const kapakVar = dosya && existsSync(dosya);
    const tema = temaSec(h.id, process.env.IG_TEMA === undefined ? undefined : Number(process.env.IG_TEMA));
    // Katman sırası: zemin (geçiş + desen) → kapak → ön katman (solma, logo, metin).
    const katmanlar = [{ input: Buffer.from(arkaSvg(tema, kapakVar)), top: 0, left: 0 }];
    if (kapakVar) katmanlar.push({ input: await kapakHazirla(sharp, dosya), top: KAPAK.y, left: KAPAK.x });
    katmanlar.push({ input: Buffer.from(kartSvg(h, kapakVar, tema)), top: 0, left: 0 });
    await sharp({ create: { width: 1080, height: 1350, channels: 3, background: tema.zemin1 } }).composite(katmanlar).jpeg({ quality: 90 }).toFile(join(klasor, `${h.id}.jpg`));
    console.log(`Kart: /ig/${h.id}.jpg [${tema.ad}] ← ${h.title}${kapakVar ? '' : ' (kapaksız)'}`);
  }
  if (!secilen.length) console.log('Kart gerektiren yeni haber yok.');
}

const etiketler = h => {
  const t = h.etiketler.slice(0, 4).map(e => '#' + e.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]+/gu, ''));
  return [...t, '#657', '#kamupersoneli'].filter((x, i, a) => x.length > 1 && a.indexOf(x) === i).join(' ');
};
const yazi = h => `${h.title}\n\n${h.description}\n\nHaberin tamamı: ${h.url}\n\n${etiketler(h)}`.slice(0, 2200);

async function graph(yol, govde, yontem = 'POST') {
  const r = await fetch(`${GRAPH}${yol}`, yontem === 'POST'
    ? { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(govde) }
    : { method: 'GET', headers: { Authorization: `Bearer ${govde.access_token}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`Graph API ${yol}: ${j.error?.message || r.status}`);
  return j;
}

async function hazirla(icerik, kullanici, token) {
  const kap = await graph(`/${kullanici}/media`, { ...icerik, access_token: token });
  let bitti = false;
  for (let i = 0; i < 10; i++) {
    const d = await graph(`/${kap.id}?fields=status_code`, { access_token: token }, 'GET');
    if (d.status_code === 'FINISHED') { bitti = true; break; }
    if (d.status_code === 'ERROR' || d.status_code === 'EXPIRED') throw new Error(`Kapsayıcı durumu: ${d.status_code}`);
    await new Promise(r => setTimeout(r, 3000));
  }
  if (!bitti) throw new Error('Kapsayıcı zamanında hazır olmadı; yayımlanmadı.');
  return kap.id;
}

async function bir(h, kullanici, token) {
  const caption = h.aciklama || (!h.hikaye && yazi(h));
  let icerik;
  if (h.kartSayisi > 1 || h.kartlar?.length > 1) {
    const urls = h.kartlar ?? haberKartlari(h);
    const children = [];
    for (const image_url of urls) {
      children.push(await hazirla({ image_url, is_carousel_item: 'true' }, kullanici, token));
    }
    icerik = { media_type: 'CAROUSEL', children: children.join(','), caption };
  } else {
    icerik = { image_url: h.gorsel, ...(h.hikaye ? { media_type: 'STORIES' } : { caption }) };
  }
  const creation_id = await hazirla(icerik, kullanici, token);
  const yay = await graph(`/${kullanici}/media_publish`, { creation_id, access_token: token });
  if (!h.hikaye) metinKaydet(yay.id, caption);
  return yay;
}

function haberKartlari(h) {
    const ilk = ozelGorsel('kart', h.url);
    if (!ilk || !Number.isInteger(h.kartSayisi) || h.kartSayisi > 10) throw new Error('Geçersiz kart dizisi.');
    const urls = [];
    for (let i = 1; i <= h.kartSayisi; i++) {
      const yol = i === 1 ? ilk : ilk.replace(/\.jpg$/, `-${i}.jpg`);
      if (!existsSync(new URL(`../public/${yol}`, import.meta.url))) throw new Error(`Eksik kart: ${i}`);
      urls.push(`${SITE}/${yol}`);
    }
    return urls;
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

// Elle paylaşımlarda (Instagram ve Facebook) yalnız kendi kartlarımız kabul edilir.
async function gorselDogrula(gorsel) {
  if (!gorsel) throw new Error('Görsel URL’si gerekli.');
  // Pages kuyruğunu beklememek için aynı deponun tam commit kimliğine sabitlenmiş JPEG'leri de kabul et.
  const u = new URL(gorsel);
  const siteKarti = u.origin === new URL(SITE).origin && /^\/ig[\w-]*\/[\w.-]+\.jpg$/.test(u.pathname);
  const depoKarti = u.origin === 'https://raw.githubusercontent.com' &&
    /^\/gokhantasci\/657astro\/[0-9a-f]{40}\/public\/ig-ozel\/[\w.-]+\.jpg$/.test(u.pathname);
  if (u.username || u.password || u.search || u.hash || !(siteKarti || depoKarti)) {
    throw new Error('Yalnız 657.com.tr Instagram kartları veya 657astro deposundaki commit’e sabitlenmiş ig-ozel JPEG’leri paylaşılabilir.');
  }
  const head = await fetch(gorsel, { method: 'HEAD', redirect: 'error' });
  if (!head.ok || !/image\/jpeg/.test(head.headers.get('content-type') || '')) throw new Error(`Görsel yayında değil: ${gorsel}`);
}

// Elle paylaşımda her JPEG adresi ayrı satırda, gönderi sırasıyla verilir.
async function ozel(gorsel, aciklamaDosyasi) {
  const kullanici = process.env.IG_KULLANICI_ID, token = process.env.IG_TOKEN;
  if (!gorsel || !aciklamaDosyasi) throw new Error('Görsel URL’si ve açıklama dosyası gerekli.');
  const kartlar = gorsel.trim().split(/\r?\n/).map(x => x.trim());
  if (kartlar.length > 10 || new Set(kartlar).size !== kartlar.length) throw new Error('1–10 farklı görsel gerekli.');
  for (const url of kartlar) await gorselDogrula(url);
  const aciklama = readFileSync(aciklamaDosyasi, 'utf8').trim().slice(0, 2200);
  if (!kullanici || !token) return console.log(`DENEME: paylaşılacaktı → ${gorsel}\n${aciklama}`);
  await hesabiDogrula(kullanici, token);
  if (kartlar.length > 1) {
    if (!aciklama) throw new Error('Kaydırmalı paylaşım için açıklama gerekli.');
    const son = await graph(`/${kullanici}/media?fields=caption,permalink&limit=25`, { access_token: token }, 'GET');
    const mevcut = son.data.find(x => x.caption?.trim() === aciklama);
    if (mevcut) return console.log('Zaten yayımlanmış:', mevcut.permalink);
  }
  // Elle paylaşımda adı -hikaye.jpg ile biten tek görsel hikâye olarak yayımlanır.
  const yay = await bir({ gorsel: kartlar[0], kartlar, aciklama, hikaye: kartlar.length === 1 && kartlar[0].endsWith('-hikaye.jpg') }, kullanici, token);
  console.log(`Paylaşıldı: ${gorsel} (${yay.id})`);
  const fields = kartlar.length > 1 ? 'permalink,media_type,children{id}' : 'permalink';
  const gonderi = await graph(`/${yay.id}?fields=${fields}`, { access_token: token }, 'GET').catch(() => null);
  if (gonderi?.permalink) console.log(`Instagram bağlantısı: ${gonderi.permalink}`);
  if (gonderi?.children) console.log('Yayın kontrolü:', gonderi.media_type, gonderi.children.data.length);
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
    if (!kullanici || !token) { console.log(`DENEME: paylaşılacaktı → ${h.title}\n${gorsel}\n${h.aciklama || yazi(h)}\n`); continue; }
    try {
      const yay = await bir({ ...h, gorsel }, kullanici, token);
      const kayit = { url: h.url, id: h.id, mediaId: yay.id, gun, baslik: h.title, kartSayisi: h.kartSayisi };
      durum.push(kayit);
      writeFileSync(DURUM, JSON.stringify(durum, null, 1) + '\n');   // her paylaşımdan sonra yazılır; sonraki hata kaydı kaybettirmez
      console.log(`Paylaşıldı: ${h.title} (${yay.id})`);
      const hikaye = ozelGorsel('hikaye', h.url);
      if (hikaye) {
        try {
          const y = await bir({ gorsel: `${SITE}/${hikaye}`, hikaye: true }, kullanici, token);
          kayit.storyMediaId = y.id;
          writeFileSync(DURUM, JSON.stringify(durum, null, 1) + '\n');
          console.log(`Hikâye paylaşıldı: ${h.title} (${y.id})`);
        } catch (e) {
          hata++;
          console.error(`Hikâye paylaşılamadı: ${h.title} → ${e.message}`);
        }

        // Yayın kimliğini hemen sakla. Okuma gecikirse gönderiyi tekrar oluşturma.
        try {
          const alanlar = h.kartSayisi > 1 ? 'id,permalink,media_type,children{id}' : 'id,permalink,media_type';
          const post = await graph(`/${yay.id}?fields=${alanlar}`, { access_token: token }, 'GET');
          const adet = post.media_type === 'CAROUSEL_ALBUM' ? post.children?.data?.length : 1;
          if (post.id !== yay.id || adet !== h.kartSayisi) throw new Error('Kart sayısı doğrulanamadı.');
          kayit.permalink = post.permalink;
          console.log(`Gönderi doğrulandı: ${post.permalink} (${adet} kart)`);
          if (kayit.storyMediaId) {
            const story = await graph(`/${kayit.storyMediaId}?fields=id,media_product_type`, { access_token: token }, 'GET');
            if (story.id !== kayit.storyMediaId || story.media_product_type !== 'STORY') throw new Error('Hikâye türü doğrulanamadı.');
            kayit.storyVerified = true;
            console.log(`Hikâye doğrulandı: ${story.id}`);
          }
        } catch (e) { console.warn(`Yayın kontrolü bekliyor: ${e.message}`); }
        writeFileSync(DURUM, JSON.stringify(durum, null, 1) + '\n');
      } else {
        try { const fb = await facebookaGonder({ gorsel, mesaj: `${h.title}\n\n${h.description}\n\nHaberin tamamı: ${h.url}` }, token); if (fb) console.log(`Facebook'a da gönderildi (${fb.post_id || fb.id})`); }
        catch (e) { console.warn(`UYARI: Facebook'a gönderilemedi: ${h.title} → ${e.message}`); }
      }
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
  else if (komut === 'facebook-listele') {
    const l = await sayfaGonderileri(process.env.IG_TOKEN);
    console.log(`Sayfada ${l.length} gönderi var.`);
    for (const x of l) console.log(`${x.id} | ${x.created_time} | ${(x.message || '').replace(/\s+/g, ' ').slice(0, 60)}`);
  }
  else if (komut === 'facebook-sil-hepsi') {
    if (process.env.ONAY !== 'TUM-GONDERILERI-SIL') throw new Error('Onay metni eksik.');
    const l = await sayfaGonderileri(process.env.IG_TOKEN);
    let ok = 0, hata = 0;
    for (const x of l) { try { await gonderiSil(x.id, process.env.IG_TOKEN); ok++; } catch (e) { hata++; console.error(e.message); } }
    console.log(`Silindi: ${ok}, silinemedi: ${hata}, toplam: ${l.length}`);
  }
  else if (komut === 'facebook-test') { await gorselDogrula(dist); const fb = await facebookaGonder({ gorsel: dist, mesaj: 'Test gönderisi (otomatik Facebook paylaşımı denemesi) — silinecek.' }, process.env.IG_TOKEN); console.log(`Facebook test gönderisi: ${fb.post_id || fb.id}`); }
  else { console.error('Kullanım: instagram-paylas.mjs kart <dist> | yayinla | dogrula | ozel <görsel-url> <açıklama-dosyası>'); process.exit(1); }
}
