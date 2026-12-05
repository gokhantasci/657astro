// Kurum haberlerini Instagram'da (@657comtr) paylaşır.
//   node scripts/instagram-paylas.mjs kart dist     → derlemede: son haberler için dist/ig/<kimlik>.jpg kartları üretir
//   node scripts/instagram-paylas.mjs yayinla       → yayından sonra: sıradaki haberi Instagram'a gönderir
// IG_KULLANICI_ID ve IG_TOKEN yoksa "yayinla" hiçbir şey göndermez, yalnız ne paylaşacağını yazar (deneme modu).
// Paylaşılanlar src/data/instagram-paylasilan.json içinde tutulur; aynı haber ikinci kez gönderilmez.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const SITE = 'https://657.com.tr';
const HABERLER = new URL('../src/data/haberler.json', import.meta.url);
const DURUM = new URL('../src/data/instagram-paylasilan.json', import.meta.url);
const GRAPH = 'https://graph.facebook.com/v21.0';

const YASAK_GUN_BASINA = 3;      // günde en çok bu kadar paylaşım
const HABER_YASI_GUN = 2;        // bundan eski haber paylaşılmaz
const KART_ADEDI = 3;            // derlemede hazırlanan kart sayısı
const SAAT_ARALIGI = [8, 22];    // İstanbul saatiyle bu aralıkta paylaşılır (başlangıç dahil, bitiş hariç)

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Kişi adı ve sicil içeren listeler paylaşılmaz (scripts/haberler.mjs ile aynı kural).
const yayinDisi = s => /kararname|atama kararlari|nakil sonuclari|atama sonuclari|sicil numara|adi soyadi/i
  .test(s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i'));

const kimlik = url => createHash('sha1').update(url).digest('hex').slice(0, 12);
const istanbul = (d = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
  return { gun: `${p.year}-${p.month}-${p.day}`, saat: Number(p.hour) };
};
const gunFarki = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);

function durumOku() { return existsSync(DURUM) ? JSON.parse(readFileSync(DURUM, 'utf8')) : []; }

export function adaylar() {
  const haberler = JSON.parse(readFileSync(HABERLER, 'utf8'));
  const paylasilan = new Set(durumOku().map(x => x.url));
  const bugun = istanbul().gun;
  return haberler
    .filter(h => h.title && h.url && h.date && !yayinDisi(h.title) && !paylasilan.has(h.url) && gunFarki(bugun, h.date) <= HABER_YASI_GUN && gunFarki(bugun, h.date) >= 0)
    .map(h => ({ ...h, id: kimlik(h.url) }));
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

const tarihYaz = iso => iso.split('-').reverse().join('.');

function svg(h) {
  const s = satirlar(h.title, 27, 8);
  const boy = s.length > 6 ? 52 : s.length > 4 ? 58 : 66;
  const satirYuk = Math.round(boy * 1.25);
  const y0 = 470;
  const font = 'DejaVu Sans, Arial, Helvetica, sans-serif';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
<rect width="1080" height="1350" fill="#132036"/><rect y="1334" width="1080" height="16" fill="#c8102e"/>
<rect x="72" y="80" width="130" height="68" rx="8" fill="#c8102e"/>
<text x="137" y="127" text-anchor="middle" font-family="${font}" font-size="42" font-weight="700" fill="#ffffff">657</text>
<text x="218" y="127" font-family="${font}" font-size="42" font-weight="700" fill="#ffffff">.com.tr</text>
<text x="72" y="330" font-family="${font}" font-size="34" font-weight="700" fill="#e8a0ab">${esc(h.source.toLocaleUpperCase('tr-TR'))}</text>
<text x="72" y="382" font-family="${font}" font-size="30" fill="#aab6c9">${esc(tarihYaz(h.date))}</text>
${s.map((t, i) => `<text x="72" y="${y0 + 60 + i * satirYuk}" font-family="${font}" font-size="${boy}" font-weight="700" fill="#ffffff">${esc(t)}</text>`).join('\n')}
<text x="72" y="1260" font-family="${font}" font-size="30" fill="#aab6c9">Ayrıntı ve kaynak: 657.com.tr</text>
</svg>`;
}

async function kartUret(dist) {
  const sharp = (await import('sharp')).default;
  const klasor = join(dist, 'ig');
  mkdirSync(klasor, { recursive: true });
  const secilen = adaylar().slice(0, KART_ADEDI);
  for (const h of secilen) {
    await sharp(Buffer.from(svg(h))).jpeg({ quality: 90 }).toFile(join(klasor, `${h.id}.jpg`));
    console.log(`Kart: /ig/${h.id}.jpg ← ${h.title}`);
  }
  if (!secilen.length) console.log('Kart gerektiren yeni haber yok.');
}

const yazi = h => `${h.title}\n\nKaynak: ${h.source} · ${tarihYaz(h.date)}\nAyrıntılar ve bağlantı için profildeki 657.com.tr adresine bakın.\n\n#adalet #adaletbakanlığı #kamupersoneli #657 #haber`;

async function graph(yol, govde, yontem = 'POST') {
  const r = await fetch(`${GRAPH}${yol}`, yontem === 'POST'
    ? { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(govde) }
    : { method: 'GET', headers: { Authorization: `Bearer ${govde.access_token}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`Graph API ${yol}: ${j.error?.message || r.status}`);
  return j;
}

async function yayinla() {
  const { gun, saat } = istanbul();
  if (saat < SAAT_ARALIGI[0] || saat >= SAAT_ARALIGI[1]) return console.log(`Saat ${saat}: paylaşım aralığı dışında.`);
  const durum = durumOku();
  if (durum.filter(x => x.gun === gun).length >= YASAK_GUN_BASINA) return console.log('Günlük paylaşım sınırına ulaşıldı.');
  const aday = adaylar()[0];
  if (!aday) return console.log('Paylaşılacak yeni haber yok.');

  const gorsel = `${SITE}/ig/${aday.id}.jpg`;
  const head = await fetch(gorsel, { method: 'HEAD' }).catch(() => null);
  if (!head?.ok || !/image\/jpeg/.test(head.headers.get('content-type') || '')) return console.log(`Kart henüz yayında değil (${gorsel}); sonraki çalışmada denenecek.`);

  const kullanici = process.env.IG_KULLANICI_ID, token = process.env.IG_TOKEN;
  if (!kullanici || !token) return console.log(`DENEME: paylaşılacaktı → ${aday.title}\n${gorsel}\n${yazi(aday)}`);

  const kap = await graph(`/${kullanici}/media`, { image_url: gorsel, caption: yazi(aday), access_token: token });
  for (let i = 0; i < 10; i++) {
    const d = await graph(`/${kap.id}?fields=status_code`, { access_token: token }, 'GET');
    if (d.status_code === 'FINISHED') break;
    if (d.status_code === 'ERROR' || d.status_code === 'EXPIRED') throw new Error(`Kapsayıcı durumu: ${d.status_code}`);
    await new Promise(r => setTimeout(r, 3000));
  }
  const yay = await graph(`/${kullanici}/media_publish`, { creation_id: kap.id, access_token: token });
  durum.push({ url: aday.url, id: aday.id, mediaId: yay.id, gun, baslik: aday.title });
  writeFileSync(DURUM, JSON.stringify(durum, null, 1) + '\n');
  console.log(`Paylaşıldı: ${aday.title} (${yay.id})`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , komut, dist] = process.argv;
  if (komut === 'kart') await kartUret(dist || 'dist');
  else if (komut === 'yayinla') await yayinla();
  else { console.error('Kullanım: instagram-paylas.mjs kart <dist> | yayinla'); process.exit(1); }
}
