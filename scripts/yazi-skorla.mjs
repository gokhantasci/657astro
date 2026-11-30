// Tüm haber/rehber yazılarını SEO, AEO/GEO ve editoryal kalite açısından 100 üzerinden skorlar.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'src/content/yazilar';
const files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort();

const sonuclar = files.map((file) => {
  const txt = readFileSync(join(dir, file), 'utf8');
  const fmMatch = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = fmMatch ? fmMatch[1] : '';
  const body = fmMatch ? txt.slice(fmMatch[0].length) : txt;

  const words = (body.replace(/<[^>]+>/g, ' ').match(/[\p{L}\p{N}]+/gu) || []).length;
  const h2 = (body.match(/^##\s+/gm) || []).length + (body.match(/<h2\b/gi) || []).length;
  const icLink = (body.match(/\]\(\/[^)]+\)/g) || []).length + (body.match(/href="https:\/\/657\.com\.tr/gi) || []).length;
  const desc = fm.match(/^description:\s*"([^"]*)"/m)?.[1] ?? '';
  const hasImg = /^gorsel:\s*"/m.test(fm);
  const hasKaynak = /^kaynak:\s*"/m.test(fm);
  const hasOdak = /^odakAnahtar:\s*"?.+/m.test(fm);
  const hedefMatch = fm.match(/^hedefAnahtarlar:\s*\[([^\]]*)\]/m);
  const hedefSayisi = hedefMatch
    ? hedefMatch[1].split(',').map((x) => x.replace(/["']/g, '').trim()).filter(Boolean).length
    : 0;
  const hasHedef = hedefSayisi >= 1 && hedefSayisi <= 3;
  const hasEtiket = /^etiketler:\s*\[[^\]]+\]/m.test(fm);
  const hasWp = /wp-block-paragraph|<p class="wp-/.test(body);
  const robotik = /ortak yönetim kaydından otomatik hazırlanmıştır|max\(0;/i.test(body);

  let skor = 0;
  if (words >= 300) skor += 25;
  else if (words >= 160) skor += 16;
  else if (words >= 80) skor += 8;
  if (h2 >= 2) skor += 20;
  else if (h2 === 1) skor += 10;
  if (icLink >= 2) skor += 15;
  else if (icLink === 1) skor += 8;
  if (desc.length >= 60 && desc.length <= 165) skor += 15;
  else if (desc.length >= 30) skor += 8;
  if (hasKaynak) skor += 10;
  if (hasImg) skor += 5;
  if (!hasWp && !robotik) skor += 10;

  return { file, skor, words, h2, icLink, hasImg, hasOdak, hasHedef, hedefSayisi, hasEtiket, hasWp, robotik };
});

const ort = Math.round(sonuclar.reduce((a, b) => a + b.skor, 0) / sonuclar.length);
const mukemmel = sonuclar.filter((s) => s.skor >= 80).length;
const gelistirilmeli = sonuclar.filter((s) => s.skor < 60).length;
const odakli = sonuclar.filter((s) => s.hasOdak).length;
const hedefli = sonuclar.filter((s) => s.hasHedef).length;
const etiketli = sonuclar.filter((s) => s.hasEtiket).length;

console.log(`Toplam yazı: ${sonuclar.length} | Ortalama skor: ${ort}/100 | 80+ skor: ${mukemmel} | <60 skor: ${gelistirilmeli} | Odak anahtar: ${odakli}/${sonuclar.length} | Hedef (1..3): ${hedefli}/${sonuclar.length} | Etiketli: ${etiketli}/${sonuclar.length}`);
console.log('En düşük 10 yazı:');
for (const s of [...sonuclar].sort((a, b) => a.skor - b.skor).slice(0, 10)) {
  console.log(`  ${String(s.skor).padStart(3)}/100  (${String(s.words).padStart(4)} kelime, H2:${s.h2}, link:${s.icLink})  ${s.file}`);
}

const araclar = JSON.parse(readFileSync('src/data/araclar.json', 'utf8')).araclar;
const aracGecerli = araclar.filter((t) => Array.isArray(t.hedefAnahtarlar) && t.hedefAnahtarlar.length >= 1 && t.hedefAnahtarlar.length <= 3).length;
const strateji = JSON.parse(readFileSync('src/data/seo-strateji.json', 'utf8'));
const hizmetGecerli = strateji.hizmetler.filter((h) => Array.isArray(h.anahtarKelimeler) && h.anahtarKelimeler.length >= 1 && h.anahtarKelimeler.length <= 3).length;
const siteGecerli = Array.isArray(strateji.siteGeneli?.anaHedefler) && strateji.siteGeneli.anaHedefler.length >= 1 && strateji.siteGeneli.anaHedefler.length <= 3;

console.log(`Araçlar hedefAnahtarlar (1..3): ${aracGecerli}/${araclar.length} | Hizmetler (1..3): ${hizmetGecerli}/${strateji.hizmetler.length} | Site geneli (<=3): ${siteGecerli ? strateji.siteGeneli.anaHedefler.length : 0}/3`);
if (hedefli !== sonuclar.length || aracGecerli !== araclar.length || hizmetGecerli !== strateji.hizmetler.length || !siteGecerli) {
  console.error('SEO anahtar kelime sınırı (1..3) ihlali tespit edildi!');
  process.exitCode = 1;
}
