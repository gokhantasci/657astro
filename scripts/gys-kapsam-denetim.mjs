// Konu sınırı denetimi (K17): sorunun dayandığı maddeler, bağlı olduğu bölümün ve bölümü kullanan sınav başlıklarının
// (src/data/gys-kapsam.json) izin verdiği Kitap/Kısım/Bölüm ya da madde aralığı içinde kalmalı;
// ayrıca bölümün mevzuatı dışındaki kanundan madde atıfı olmamalı.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const oku = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const trn = (s) => String(s || '').toLocaleLowerCase('tr-TR').replace(/i̇/g, 'i').replace(/\s+/g, ' ').trim();
const MEVZUAT_DIR = 'public/dosyalar/gys-mevzuat';
const ALIAS = { anayasa: '2709', '1cbk': '1-cbk', '2709': '2709' };

let _ctx;
function ctx() {
  if (_ctx) return _ctx;
  const kapsam = oku('src/data/gys-kapsam.json');
  const agac = oku('src/data/gys-agac.json');
  const dizin = oku(`${MEVZUAT_DIR}/dizin.json`);
  const bolumKanun = new Map(); // bolum -> Set(kod)
  for (const m of dizin.mevzuatlar) for (const b of m.bolumler || []) {
    if (!bolumKanun.has(b)) bolumKanun.set(b, new Set());
    bolumKanun.get(b).add(m.kod);
  }
  const uniteBolum = new Map(); // bolum -> [unite id]
  (function yuru(n) {
    if (Array.isArray(n)) return n.forEach(yuru);
    if (n && typeof n === 'object') {
      if (n.tur === 'unite' && Array.isArray(n.bolumler)) {
        for (const b of n.bolumler) {
          if (!uniteBolum.has(b)) uniteBolum.set(b, []);
          uniteBolum.get(b).push(n.id);
        }
      }
      Object.values(n).forEach(yuru);
    }
  })(agac);
  const yasalar = new Map();
  const yasa = (kod) => {
    const k = ALIAS[kod] || kod;
    if (!yasalar.has(k)) {
      const f = path.join(ROOT, MEVZUAT_DIR, `${k}.json`);
      const map = new Map();
      // Aynı numara sonradan tekrar edebilir (değiştiren kanun maddeleri): asıl metindeki ilk kayıt esas alınır.
      if (fs.existsSync(f)) for (const m of JSON.parse(fs.readFileSync(f, 'utf8')).maddeler) if (!map.has(trn(m.no))) map.set(trn(m.no), m);
      yasalar.set(k, map);
    }
    return yasalar.get(k);
  };
  _ctx = { kapsam, bolumKanun, uniteBolum, yasa };
  return _ctx;
}

function maddeBul(kod, no) {
  let n = trn(no);
  const y = ctx().yasa(kod);
  if (y.has(n)) return y.get(n);
  let m = n.match(/^ek-(\d+)$/); if (m && y.has(`ek madde ${m[1]}`)) return y.get(`ek madde ${m[1]}`);
  m = n.match(/^gecici-(\d+)$/); if (m && y.has(`geçici madde ${m[1]}`)) return y.get(`geçici madde ${m[1]}`);
  return null;
}

// Bir madde için kural elemanı eşleşmesi. Eleman: kanun (soru kaydındaki maddeler[].kanun), kapsam (başlıkta hepsi geçmeli),
// madde (a-b aralığı), maddeler (tek tek madde). Verilen alanların hepsi sağlanmalı.
function elemanEslesir(r, md, ref) {
  const no = String(ref.madde);
  if (r.kanun && trn(r.kanun) !== trn(ALIAS[ref.kanun] || ref.kanun) && trn(r.kanun) !== trn(ref.kanun)) return false;
  if (r.maddeler && !r.maddeler.map(trn).includes(trn(no))) return false;
  if (r.madde) {
    const [a, b] = r.madde.split('-').map(Number);
    const sayi = parseInt(no.match(/^\d+/)?.[0] || '', 10);
    if (!Number.isFinite(sayi) || /^(ek|gecici)/i.test(no) || sayi < a || sayi > b) return false;
  }
  if (r.kapsam) {
    const kap = trn(md?.kapsam || '');
    if (!kap || !r.kapsam.every((x) => kap.includes(trn(x)))) return false;
  }
  return true;
}

function izinVerir(kurallar, md, ref) {
  const izinler = kurallar.filter((r) => !r.degil);
  const dislar = kurallar.filter((r) => r.degil);
  if (dislar.some((r) => elemanEslesir(r, md, ref))) return false;
  if (!izinler.length) return true;
  return izinler.some((r) => elemanEslesir(r, md, ref));
}

/** Bir soru kaydı için konu sınırı ihlallerini metin listesi olarak döndürür. */
export function kapsamIhlalleri(k) {
  if (k.havuz !== 'gys' || !k.bolum || !Array.isArray(k.maddeler) || !k.maddeler.length) return [];
  // Resmî yayımlanmış sınav soruları, güncel ağaçtaki konu başlığı daraltılmış
  // olsa bile kaynak kitapçığı ve soru kimliğiyle arşivde korunur. K17, özgün
  // ve uyarlanmış üretimin kapsam sızıntısını önler; resmî arşivi yeniden
  // sınıflandırmak için kullanılmaz.
  if (k.tur === 'cikmis') return [];
  const { kapsam, bolumKanun, uniteBolum } = ctx();
  const out = [];
  const izinli = kapsam.kanunlar?.[k.bolum] ? new Set(kapsam.kanunlar[k.bolum]) : bolumKanun.get(k.bolum);
  for (const m of k.maddeler) {
    const kod = ALIAS[m.kanun] || m.kanun;
    // Eski kayıtlarda `kanun` bir grup adı olabilir (ortak, segbis...); yalnızca gerçek mevzuat kodları denetlenir.
    const cozulur = ctx().yasa(m.kanun).size > 0;
    if (cozulur && izinli && !izinli.has(kod)) out.push(`m. ${m.madde} (${m.kanun}) bu bölümün mevzuatı dışında`);
    const md = maddeBul(m.kanun, m.madde);
    const bk = kapsam.bolum[k.bolum];
    if (bk && (cozulur ? izinli?.has(kod) : true) && !izinVerir(bk, md, m)) out.push(`${m.kanun} m. ${m.madde} (${md?.kapsam || 'başlık yok'}) bölüm kapsamı dışında`);
    for (const u of uniteBolum.get(k.bolum) || []) {
      const uk = kapsam.unite[u]?.[k.bolum];
      if (uk && (cozulur ? izinli?.has(kod) : true) && !izinVerir(uk, md, m)) out.push(`${m.kanun} m. ${m.madde} "${u}" başlığının kapsamı dışında`);
    }
  }
  return [...new Set(out)];
}


// Komut satırı: node scripts/gys-kapsam-denetim.mjs  -> aktif GYS sorularında konu sınırı ihlali varsa 1 ile çıkar.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.join(ROOT, 'src', 'data');
  let ihlal = 0, toplam = 0;
  for (const f of fs.readdirSync(dir).filter((x) => /^gys-sorular.*\.json$/.test(x))) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const q of Array.isArray(j) ? j : j.sorular) {
      if (q.pasif) continue;
      toplam++;
      const r = kapsamIhlalleri({ ...q, havuz: 'gys' });
      if (r.length) { ihlal++; console.log(`${q.id} [${q.bolum}] ${r[0]}`); }
    }
  }
  console.log(`aktif soru ${toplam}, konu sınırı ihlali ${ihlal}`);
  process.exit(ihlal ? 1 : 0);
}
