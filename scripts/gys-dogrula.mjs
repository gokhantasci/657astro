import fs from 'node:fs';
import { GYS_SEVIYELERI, gysAciklamaYerTutucuMu, tebligatYonetmeligiYanlisKaynakMi } from '../src/lib/gys-soru-kalite.mjs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(rootDir, 'src/data');
const yayinPath = path.join(rootDir, 'src/lib/gys-yayin.ts');

const agac = JSON.parse(fs.readFileSync(path.join(dataDir, 'gys-agac.json'), 'utf8'));
const mufredat = JSON.parse(fs.readFileSync(path.join(dataDir, 'gys-mufredat.json'), 'utf8'));
const konular = JSON.parse(fs.readFileSync(path.join(dataDir, 'gys-konular.json'), 'utf8'));
const sureler = JSON.parse(fs.readFileSync(path.join(dataDir, 'gys-sureler.json'), 'utf8'));
const cezalar = JSON.parse(fs.readFileSync(path.join(dataDir, 'gys-cezalar.json'), 'utf8'));
const kartlar = JSON.parse(fs.readFileSync(path.join(dataDir, 'gys-kartlar.json'), 'utf8'));
const ilanlar = JSON.parse(fs.readFileSync(path.join(dataDir, 'gys-ilanlar-mevzuat.json'), 'utf8'));

const soruDosyalari = fs
  .readdirSync(dataDir)
  .filter((f) => /^gys-sorular.*\.json$/.test(f))
  .sort()
  .map((f) => path.join(dataDir, f));

const sorular = soruDosyalari.flatMap((p) => JSON.parse(fs.readFileSync(p, 'utf8')));

const normalize = (s) =>
  String(s || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/[.,;:!?()"'’“”–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const hatalar = [];

// 1. gys-yayin.ts dinamik paket yükleme eşitliği
const yayinKod = fs.readFileSync(yayinPath, 'utf8');
if (!yayinKod.includes("import.meta.glob") || !yayinKod.includes("gys-sorular*.json")) {
  hatalar.push('gys-yayin.ts must load gys-sorular*.json dynamically via import.meta.glob');
}

// 2. Soru şeması, tur, surum ve teklik denetimi
const GECERLI_TURLER = new Set(['madde', 'capraz-madde', 'vaka', 'vaka-yorum', 'genelge', 'cikmis-benzeri', 'cikmis', 'kavram']); // cikmis: resmî yayımlanmış sınav sorusu (docs/gys-cikmis-sorular.md)
const kanunSet = new Set(mufredat.kanunlar.map((k) => k.id));
const idSet = new Set();
const kokSet = new Map();

const secenekAnahtari = (s) =>
  String(s || '')
    .normalize('NFC')
    .toLocaleLowerCase('tr-TR')
    .replace(/\s+/g, ' ')
    .trim();

for (const s of sorular) {
  if (!s.id || idSet.has(s.id)) hatalar.push(`Duplicate or missing id: ${s.id}`);
  idSet.add(s.id);
  // Ham arşiv kayıtları inceleme için depoda tutulur fakat yayın şemasına
  // girmeden pasif kalır. Ayrıntılı kalite kuralları yalnızca yayımlanacak
  // sorulara uygulanır.
  if (s.pasif) continue;
  if (!kanunSet.has(s.kanun) && !s.maddeler?.some((m) => m.kanun === s.kanun)) {
    hatalar.push(`${s.id}: undefined kanun "${s.kanun}"`);
  }
  if (!s.bolum) hatalar.push(`${s.id}: missing bolum`);
  if (!s.tur || !GECERLI_TURLER.has(s.tur)) hatalar.push(`${s.id}: missing or invalid tur "${s.tur}"`);
  if (!s.surum) hatalar.push(`${s.id}: missing surum`);
  if (!GYS_SEVIYELERI.has(s.seviye)) hatalar.push(`${s.id}: invalid question difficulty`);
  if (!Array.isArray(s.dogru) || s.dogru.length < 1) hatalar.push(`${s.id}: need at least 1 dogru`);
  if (!Array.isArray(s.yanlis) || s.yanlis.length < 4) hatalar.push(`${s.id}: need at least 4 yanlis (got ${s.yanlis?.length})`);
  const kok = normalize(s.soru);
  const onceki = kokSet.get(kok);
  // Farklı resmî sınavlarda aynen tekrar sorulan yayımlanmış sorular
  // kaynak kimlikleriyle birlikte korunabilir. Özgün/uyarlanmış kayıtlar
  // aynı kökle ikinci kez yayımlanamaz.
  if (onceki && !(onceki.tur === 'cikmis' && s.tur === 'cikmis')) {
    hatalar.push(`${s.id}: duplicate question stem`);
  }
  if (!onceki) kokSet.set(kok, s);

  const dogruNorm = new Set((s.dogru || []).map(secenekAnahtari));
  const tumSik = new Set();
  for (const sik of [...(s.dogru || []), ...(s.yanlis || [])]) {
    const n = secenekAnahtari(sik);
    if (!n) hatalar.push(`${s.id}: empty option`);
    if (tumSik.has(n)) hatalar.push(`${s.id}: duplicate option "${sik.slice(0, 40)}"`);
    tumSik.add(n);
    if (/^(?:yanlış|diğer) seçenek \d+$/iu.test(n)) {
      hatalar.push(`${s.id}: placeholder option "${sik}"`);
    }
  }
  for (const y of s.yanlis || []) {
    if (dogruNorm.has(secenekAnahtari(y))) hatalar.push(`${s.id}: option appears in both dogru and yanlis`);
  }
  if (!s.kaynak || !s.aciklama) hatalar.push(`${s.id}: missing kaynak or aciklama`);
  if (gysAciklamaYerTutucuMu(s.aciklama)) hatalar.push(`${s.id}: editorial placeholder in aciklama`);
  if (tebligatYonetmeligiYanlisKaynakMi(s)) hatalar.push(`${s.id}: regulation stem has a 7201 law citation`);
  if (typeof s.guven === 'number' && s.guven < 85) hatalar.push(`${s.id}: active question has guven < 85`);
}

// 3. t7201-24 m.31 7/15 kuralı (asla 22 değil)
const t24 = sorular.find((x) => x.id === 't7201-24');
if (!t24) {
  hatalar.push('Missing t7201-24');
} else {
  const dogruText = t24.dogru.join(' ');
  if (!dogruText.includes('15') || /22\s*gün|15 gün daha uzun/i.test(dogruText)) {
    hatalar.push('t7201-24 dogru text fails 7201 m.31 (toplam en fazla 15 gün) verification');
  }
}

// 4. D01: Yalnızca Adalet Bakanlığı 2025 PGM (10 GYS + 12 ÜDS = 22 grup)
const bakanliklar = agac.kok?.cocuklar || [];
if (bakanliklar.length !== 1 || bakanliklar[0].id !== 'adalet-bakanligi') {
  hatalar.push(`Expected only adalet-bakanligi at root, got: ${bakanliklar.map((b) => b.id).join(', ')}`);
}
const sinavTurleri = bakanliklar[0]?.cocuklar || [];
const gysGrp = sinavTurleri.find((x) => x.id === 'adalet-pgm-gys');
const udsGrp = sinavTurleri.find((x) => x.id === 'adalet-pgm-uds');
const gysList = gysGrp?.cocuklar || [];
const udsList = udsGrp?.cocuklar || [];
if (gysList.length !== 10) hatalar.push(`Expected 10 GYS groups, got ${gysList.length}`);
if (udsList.length !== 12) hatalar.push(`Expected 12 UDS groups, got ${udsList.length}`);

function dugumBolumleriSet(d) {
  const r = new Set(d.bolumler || []);
  for (const c of d.cocuklar || []) {
    for (const x of dugumBolumleriSet(c)) r.add(x);
  }
  return r;
}

function dugumKimlikleriSet(d) {
  const r = new Set(d.soruKimlikleri || []);
  for (const c of d.cocuklar || []) for (const x of dugumKimlikleriSet(c)) r.add(x);
  return r;
}

for (const u of gysList) {
  if (u.ortakKota !== 32 || u.alanKota !== 48 || u.sinavSoruSayisi !== 80) {
    hatalar.push(`GYS group ${u.id} quota mismatch: ${u.ortakKota}+${u.alanKota}=${u.sinavSoruSayisi}`);
  }
}
for (const u of udsList) {
  if (u.ortakKota !== 12 || u.alanKota !== 48 || u.sinavSoruSayisi !== 60) {
    hatalar.push(`UDS group ${u.id} quota mismatch: ${u.ortakKota}+${u.alanKota}=${u.sinavSoruSayisi}`);
  }
}

// Ek-2/D Yazı İşleri Müdürü: 5237 TCK olmamalı
const yim = gysList.find((x) => x.id === 'yazi-isleri-muduru');
if (!yim) {
  hatalar.push('Missing yazi-isleri-muduru in 2025 PGM tree');
} else {
  const yimBols = dugumBolumleriSet(yim);
  const yimQs = sorular.filter((s) => yimBols.has(s.bolum));
  if (yimQs.some((s) => s.kanun === '5237' || s.bolum.includes('5237'))) {
    hatalar.push('yazi-isleri-muduru must not contain 5237 TCK questions');
  }
}

// Ağaçta boş düğüm kalmamalı
function walkTree(d, p = '') {
  const cur = `${p}/${d.id}`;
  const bs = dugumBolumleriSet(d);
  const ids = dugumKimlikleriSet(d);
  const cnt = sorular.filter((s) => bs.has(s.bolum) || ids.has(s.id)).length;
  if (cnt === 0) hatalar.push(`Empty tree category: ${cur}`);
  for (const c of d.cocuklar || []) walkTree(c, cur);
}
walkTree(agac.kok);

// Konular: 0 boş konu ve sızıntısız eşleşme (HMK -> 0 CMK, 5070 -> 0 TTK/488)
for (const k of konular) {
  const bs = new Set(k.bolumler || []);
  const qs = sorular.filter((s) => bs.has(s.bolum));
  if (qs.length === 0) hatalar.push(`Empty konu: ${k.id}`);
  if (k.id === '6100-hmk' && qs.some((s) => s.kanun === '5271' || s.soru.includes('CMK'))) {
    hatalar.push('Topic leakage: 6100-hmk matched CMK question');
  }
  if (k.id === '5070-elektronik-imza' && qs.some((s) => s.kanun === 'icra' || s.madde?.includes('488') || s.madde?.includes('TTK'))) {
    hatalar.push('Topic leakage: 5070 matched TTK/488/icra question');
  }
}

// D04 kart/ceza/süre: bolumler her zaman dizi ve müfredatta tanımlı olmalı (tekil "bolum" alanı sayfayı kırar)
{
  const mufredatBolumleri = new Set((JSON.parse(fs.readFileSync(path.join(dataDir, "gys-mufredat.json"), "utf8")).kanunlar || []).flatMap((k) => (k.bolumler || []).map((b) => b.id)));
  const kapsamAnahtarlari = new Set();
  const kapsamTara = (o) => { if (Array.isArray(o)) return o.forEach(kapsamTara); if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { if (k.includes(":")) kapsamAnahtarlari.add(k); kapsamTara(v); } };
  kapsamTara(JSON.parse(fs.readFileSync(path.join(dataDir, "gys-kapsam.json"), "utf8")));
  for (const [ad, liste] of [["gys-kartlar", kartlar], ["gys-cezalar", cezalar], ["gys-sureler", sureler]]) {
    for (const r of liste || []) {
      if (!Array.isArray(r.bolumler) || r.bolumler.length === 0 || r.bolum !== undefined) { hatalar.push(`${ad} ${r.id}: bolumler dizi olmalı (tekil bolum alanı yasak)`); continue; }
      for (const b of r.bolumler) if (!mufredatBolumleri.has(b) && !kapsamAnahtarlari.has(b)) hatalar.push(`${ad} ${r.id}: bilinmeyen bolum ${b}`);
    }
  }
}

// D03 veri bütünlüğü
if (!Array.isArray(sureler) || sureler.length < 20) hatalar.push('gys-sureler.json insufficient rows');
if (!Array.isArray(cezalar) || cezalar.length < 8) hatalar.push('gys-cezalar.json insufficient rows');
if (!Array.isArray(kartlar) || !kartlar.some((k) => k.ipucu === 'Hasan Abim Elma Sever')) {
  hatalar.push('gys-kartlar.json must include "Hasan Abim Elma Sever"');
}
if (!Array.isArray(ilanlar.mevzuatlar) || ilanlar.mevzuatlar.length < 30) {
  hatalar.push('gys-ilanlar-mevzuat.json mevzuatlar insufficient');
}

if (hatalar.length) {
  console.error('GYS VERIFICATION ERRORS:');
  for (const h of hatalar) console.error(' -', h);
  process.exit(1);
}

console.log(
  `GYS doğrulaması geçti: ${soruDosyalari.length} paket, ${sorular.length} tekil soru (tümü tur+surum doğrulamalı), 10 GYS + 12 ÜDS (22 grup), ${konular.length} konu (0 boş), ${sureler.length} süre, ${cezalar.length} ceza, ${kartlar.length} kart.`
);
