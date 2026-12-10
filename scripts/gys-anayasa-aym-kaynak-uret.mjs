import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';

const root = path.resolve(import.meta.dirname, '..');
const input = path.join(root, 'tmp', 'pdfs', 'anayasa-aym.html');
const output = path.join(root, 'public', 'dosyalar', 'gys-mevzuat', '2709.json');
const kaynakUrl = 'https://www.anayasa.gov.tr/tr/mevzuat/anayasa/';

if (!fs.existsSync(input)) throw new Error(`Eksik resmî AYM HTML kaynağı: ${input}`);

const document = parse(fs.readFileSync(input, 'utf8'));
const text = (node, { sup = false } = {}) => {
  if (node.nodeName === '#text') return node.value;
  if (!sup && node.nodeName === 'sup') return '';
  return (node.childNodes || []).map((child) => text(child, { sup })).join('');
};
const has = (node, name) => node.nodeName === name || (node.childNodes || []).some((child) => has(child, name));
const ps = [];
const walk = (node) => {
  if (node.nodeName === 'p') {
    const temiz = text(node).replace(/\u00a0/gu, ' ').replace(/\s+/gu, ' ').trim();
    const tum = text(node, { sup: true }).replace(/\u00a0/gu, ' ').replace(/\s+/gu, ' ').trim();
    const cocuklar = (node.childNodes || []).filter((child) => child.nodeName !== '#text' || child.value.trim());
    ps.push({
      temiz,
      tum,
      footnote: has(node, 'em') && /^\(\d+\)\s/u.test(tum),
      hasStrong: has(node, 'strong'),
      strongOnly: cocuklar.length > 0 && cocuklar.every((child) => child.nodeName === 'strong'),
    });
  }
  for (const child of node.childNodes || []) walk(child);
};
walk(document);

const maddeRe = /^(MADDE|GEÇİCİ MADDE)\s+(\d+)\s*[-–]\s*(.*)$/iu;
const baslangic = ps.findIndex((p) => /^MADDE\s+1\s*[-–]/iu.test(p.temiz));
const sonMadde = ps.findIndex((p, index) => index > baslangic && /^MADDE\s+177\s*[-–]/iu.test(p.temiz));
const sonrakiEk = ps.findIndex((p, index) => index > sonMadde && /^(?:MADDE|GEÇİCİ MADDE)\s+\d+\s*[-–]/iu.test(p.temiz));
if (baslangic < 0 || sonMadde < 0) throw new Error('AYM sayfasında Anayasa m.1 veya m.177 bulunamadı.');
const bitis = sonrakiEk > sonMadde ? sonrakiEk : ps.length;

const baslikTemizle = (deger) => String(deger || '')
  .replace(/\(\d+\)\s*$/u, '')
  .replace(/^(?:[IVXLCDM]+|[A-ZÇĞİÖŞÜ]|\d+)\s*[.:]\s*/u, '')
  .replace(/\s+/gu, ' ').trim();
const BASLIK_FALLBACK = new Map(Object.entries({
  1: 'Devletin şekli',
  118: 'Millî Güvenlik Kurulu',
  120: 'Şiddet olaylarının yaygınlaşması ve kamu düzeninin ciddi şekilde bozulması sebepleriyle olağanüstü hâl ilanı',
  121: 'Olağanüstü hâllerle ilgili düzenleme',
  124: 'Yönetmelikler',
  127: 'Mahallî idareler',
  129: 'Kamu görevlilerinin görev ve sorumlulukları ile disiplin güvencesi',
  131: 'Yükseköğretim üst kuruluşları',
  132: 'Özel hükümlere tâbi yükseköğretim kurumları',
  147: 'Anayasa Mahkemesi üyeliğinin sona ermesi',
  149: 'Anayasa Mahkemesinin çalışma ve yargılama usulü',
  150: 'İptal davası',
  151: 'İptal davası açma süresi',
  152: 'Anayasaya aykırılığın diğer mahkemelerde ileri sürülmesi',
  153: 'Anayasa Mahkemesinin kararları',
}));
const kapsamBul = (gecici, no) => {
  if (gecici) return 'YEDİNCİ KISIM GEÇİCİ HÜKÜMLER';
  const sayi = Number(no);
  if (sayi <= 11) return 'BİRİNCİ KISIM GENEL ESASLAR';
  if (sayi <= 74) return 'İKİNCİ KISIM TEMEL HAKLAR VE ÖDEVLER';
  if (sayi <= 160) return 'ÜÇÜNCÜ KISIM CUMHURİYETİN TEMEL ORGANLARI';
  if (sayi <= 173) return 'DÖRDÜNCÜ KISIM MALİ VE EKONOMİK HÜKÜMLER';
  if (sayi <= 175) return 'BEŞİNCİ KISIM ÇEŞİTLİ HÜKÜMLER';
  return 'ALTINCI KISIM GEÇİCİ HÜKÜMLER VE SON HÜKÜMLER';
};
const baslikBul = (index, gecici, no) => {
  if (gecici) return `Geçici Madde ${no}`;
  for (let oncekiIndex = index - 1; oncekiIndex >= baslangic; oncekiIndex -= 1) {
    const aday = ps[oncekiIndex];
    if (maddeRe.test(aday.temiz)) break;
    if (!aday.temiz || aday.footnote || !aday.hasStrong || /^\(…\)$/u.test(aday.temiz)) continue;
    return baslikTemizle(aday.temiz);
  }
  return BASLIK_FALLBACK.get(no) || `Madde ${no}`;
};

const maddeler = [];
let current = null;
const finalize = () => {
  if (!current) return;
  current.fikralar = [...new Set(current.fikralar.filter((x) => x.length >= 2))];
  maddeler.push(current);
  current = null;
};

for (let index = baslangic; index < bitis; index += 1) {
  const p = ps[index];
  const match = p.temiz.match(maddeRe);
  if (match) {
    finalize();
    const gecici = /GEÇİCİ/iu.test(match[1]);
    const no = match[2];
    const baslik = baslikBul(index, gecici, no);
    current = {
      id: `${gecici ? 'gecici' : 'm'}${no}`,
      no: gecici ? `Geçici Madde ${no}` : no,
      baslik,
      kapsam: kapsamBul(gecici, no),
      fikralar: [],
    };
    const ilk = match[3].trim();
    if (ilk) current.fikralar.push(ilk);
    continue;
  }
  if (!current || !p.temiz || p.footnote || p.strongOnly) continue;
  current.fikralar.push(p.temiz);
}
finalize();

const ana = maddeler.filter((m) => /^m\d+$/u.test(m.id));
const gecici = maddeler.filter((m) => /^gecici\d+$/u.test(m.id));
const anaNolar = new Set(ana.map((m) => Number(m.no)));
const eksik = Array.from({ length: 177 }, (_, i) => i + 1).filter((no) => !anaNolar.has(no));
const yinelenen = maddeler.length - new Set(maddeler.map((m) => m.id)).size;
if (ana.length !== 177 || gecici.length !== 21 || eksik.length || yinelenen) {
  throw new Error(`AYM Anayasa ayrıştırması eksik: ana=${ana.length}, geçici=${gecici.length}, eksik=${eksik.join(',')}, yinelenen=${yinelenen}`);
}
if (maddeler.some((m) => !m.fikralar.length || m.fikralar.join(' ').includes('�'))) {
  throw new Error('AYM Anayasa ayrıştırmasında boş madde veya bozuk Türkçe karakter bulundu.');
}

const onceki = JSON.parse(fs.readFileSync(output, 'utf8'));
const hash = createHash('sha256').update(JSON.stringify(maddeler)).digest('hex').slice(0, 16);
const veri = {
  ...onceki,
  surum: new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' }),
  mevzuatUrl: kaynakUrl,
  surumHash: hash,
  maddeSayisi: maddeler.length,
  maddeler,
};
fs.writeFileSync(output, JSON.stringify(veri, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ hedef: output, ana: ana.length, gecici: gecici.length, toplam: maddeler.length, eksik, yinelenen, surumHash: hash }, null, 2));
