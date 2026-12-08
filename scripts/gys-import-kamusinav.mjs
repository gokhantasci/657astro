import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const TXT = path.resolve('D:\\Eski Soru Havuzu\\kamusinav_sorular.txt');
const VERIFIED = path.join(ROOT, 'scripts', 'verified-kamusinav-answers.json');
const OUT = path.join(DATA_DIR, 'gys-sorular-kamusinav-verified.json');

const mufredat = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'gys-mufredat.json'), 'utf8'));

const validTur = new Set(['madde','capraz-madde','vaka','vaka-yorum','genelge','cikmis-benzeri','cikmis','kavram']);
const validBolumIds = new Set();
const kanunOfBolum = {};
for (const k of mufredat.kanunlar) {
  for (const b of k.bolumler) {
    validBolumIds.add(b.id);
    kanunOfBolum[b.id] = k.id;
  }
}

// ---------------------------------------------------------------------------
// Kategori kuralları: anahtar kelime desenleri -> gecerli bolum id
// Yeni konular eklenince buna gecmis kalinmasi icin sirali tutuluyor.
// ---------------------------------------------------------------------------
const RULES = [
  // Adalet Bakanlığı GYS ve personel yönetmelikleri
  [/görevde yükselme ve unvan değişikliği yönetmeliği/i, /adalet bakanlığı personeli/i, 'adalet-personel:adalet:gys-yonetmeligi'],
  [/unvan değişikliği yönetmeliği/i, /adalet bakanlığı/i, 'adalet-personel:adalet:gys-yonetmeligi'],
  [/görevde yükselme sınavı/i, /adalet bakanlığı/i, 'adalet-personel:adalet:gys-yonetmeligi'],
  [/adalet bakanlığı disiplin yönetmeliği/i, /disiplin/i, 'adalet-personel:adalet:disiplin-yonetmeligi'],
  [/memur sınav, atama ve nakil|sınav atama ve nakil yönetmeliği/i, /adalet bakanlığı/i, 'adalet-personel:adalet:sinav-atama-nakil'],

  // Anayasa
  [/anayasa|temel hak|tbmm|bakanlar kurulu|cumhurbaşkan|cumhuriyet/i, /anayasa/i, 'anayasa:anayasa:temel'],

  // 657 DMK
  [/657 sayılı devlet memurları|devlet memurları kanunu|memurlar kanunu|yıllık izin|mazeret izni|adaylık/i, /657/i, '657:657:temel'],
  [/657.*disiplin|disiplin ceza|uyarma|kınama|aylıktan kesme|kademe ilerlemesinin durdurulması|devlet memurluğundan çıkarma/i, /657/i, '657:657:disiplin'],

  // 7201 Tebligat
  [/elektronik tebligat|uets|elektronik yolla tebligat/i, /7201/i, '7201:7201:elektronik'],
  [/tebliğ|tebligat/i, /7201|tebligat/i, '7201:7201:usul'],
  [/tebligat kanunu.*(ceza|hapis)|tebliğ evrak/i, /tebligat/i, '7201:7201:cezai'],

  // Di̇ger mevzuatlar (kisa dogrulama icin buyuk gruplar)
  [/6100|hukuk muhakemeleri|hmk/i, '', '6100:6100:usul'],
  [/5271|ceza muhakemesi|cmk|tutuklama|yakalama|gözaltı|arama/i, '', '5271:5271:yakalama-arama'],
  [/2577|idari yargılama|iyuk/i, '', '2577:2577:birinci-bolum'],
  [/5275|infaz|ceza ve güvenlik tedbir/i, '', '5275:5275:infaz'],
  [/5018|kamu mali yönetimi|mali yönetim ve kontrol/i, '', '5018:5018:mali'],
  [/4734|kamu ihale|ihale/i, '', '4734:4734:kamu-ihale'],
  [/6245|harcırah/i, '', '6245:6245:harcirah'],
  [/5235|adli yargı/i, '', '5235:5235:adli-yargi'],
  [/2576|bölge idare mahkemesi|vergi mahkemesi/i, '', '2576:2576:bim-idare-vergi'],
  [/uyap|ulusal yargı ağ|bilişim sistemi/i, '', 'uyap:uyap:ortak'],
  [/5070|elektronik imza|e-imza/i, '', '5070:5070:e-imza'],
  [/4982|bilgi edinme/i, '', '4982:4982:bilgi-edinme'],
  [/3071|dilekçe hakkı/i, '', '3071:3071:dilekce'],
  [/5395|çocuk koruma/i, '', '5395:5395:cocuk-koruma'],
  [/6284|ailenin korunması|kadına.*şiddet/i, '', '6284:6284:kadina-siddet'],
  [/5188|özel güvenlik/i, '', '5188:5188:ozel-guvenlik'],
  [/7126|sivil savunma/i, '', '7126:7126:sivil-savunma'],
  [/5302|il özel idare/i, '', 'ortak:ortak:5302-il-ozel'],
  [/5393|belediye/i, '', 'ortak:ortak:5393-belediye'],
  [/5442|il idaresi/i, '', 'ortak:ortak:5442-il-idaresi'],
  [/5176|etik|davranış ilkeleri/i, '', 'ortak:ortak:etik'],
  [/halkla ilişkiler|kamuoyu|iletişim/i, '', 'ortak:ortak:halkla-iliskiler'],
  [/atatürk|inkilâp|inkilap|kurtuluş savaşı|ulusal güvenlik|milli mücadele/i, '', 'ortak:ortak:inkilap-guvenlik'],
  [/yazım|noktalama|türkçe|dil bilgisi|imla/i, '', 'ortak:ortak:turkce-yazisma'],
  [/yazışma|resmi yazışma/i, '', 'ortak:ortak:yazisma'],
  [/1 cbk|cumhurbaşkanlığı kararnamesi|adalet merkez/i, '', '1cbk:1cbk:adalet-merkez'],
];

function categorize(soru) {
  const s = soru.toLowerCase();
  const hits = [];
  for (const [req, ctx, bolum] of RULES) {
    if (req.test(s)) {
      if (!ctx || ctx.test(s)) hits.push(bolum);
    }
  }
  if (hits.length === 0) return null;
  // en belirgin eslesmeyi dondur (ilk)
  return hits[0];
}

function stripHtml(t) {
  return String(t || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/__/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const verified = JSON.parse(fs.readFileSync(VERIFIED, 'utf8'));
const content = fs.readFileSync(TXT, 'utf8');
const secs = content.split('======================================================================');

const questions = [];
for (const s of secs) {
  const m = s.match(/SORU ID:\s*(\d+)/);
  if (!m) continue;
  const lines = s.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) continue;
  const qid = m[1];
  if (!(qid in verified)) continue; // dogrulanan cevabi olmayan soru asla eklenmez

  const soru = lines[1];
  const opts = {};
  for (const ln of lines.slice(2)) {
    const mo = ln.match(/^([A-E])\)\s*(.+)$/);
    if (mo) opts[mo[1]] = mo[2].trim();
  }

  const v = verified[qid];
  const cat = categorize(soru);
  if (!cat) {
    console.warn(`[skip] ${qid}: kategori eslesmedi`);
    continue;
  }
  const bolumId = cat.split(':').slice(1).join(':'); // e.g. adalet:gys-yonetmeligi
  if (!validBolumIds.has(bolumId)) {
    console.warn(`[skip] ${qid}: gecersiz bolum ${bolumId}`);
    continue;
  }
  const kanunId = kanunOfBolum[bolumId];

  const dogru = (v.dogru || []).map(stripHtml).filter(Boolean);
  if (!dogru.length) {
    console.warn(`[skip] ${qid}: doğrulanmış doğru seçenek yok`);
    continue;
  }
  let yanlis = [];
  const optsVals = Object.values(opts).map(stripHtml).filter(Boolean);
  const dogruText = dogru[0];
  // Soru kökü özgünleştirildiyse eski portalın sabit şıkları yeni
  // kökle aynı türde olmayabilir. Bu durumda yalnızca ayrıca doğrulanmış
  // kombinatoryal şık havuzu kullanılır.
  if (!v.soru) {
    for (const ov of optsVals) {
      if (ov !== dogruText && !yanlis.includes(ov)) yanlis.push(ov);
    }
  }
  yanlis.push(...(v.yanlis || []).map(stripHtml).filter(Boolean));
  yanlis = [...new Set(yanlis)].filter((x) => !dogru.includes(x));
  if (yanlis.length < 4) {
    console.warn(`[skip] ${qid}: en az 4 doğrulanmış yanlış seçenek yok`);
    continue;
  }

  const idSlug = bolumId.replace(':', '-').replace(/\s+/g, '-');
  const hash = crypto.createHash('md5').update(soru).digest('hex').slice(0, 8);
  const id = `${kanunId}-${idSlug}-${qid}-${hash}`;

  const soruMetni = stripHtml(v.soru || soru);
  const mevzuatUrl = stripHtml(v.mevzuatUrl || '');
  if (!mevzuatUrl.startsWith('https://www.mevzuat.gov.tr/')) {
    console.warn(`[skip] ${qid}: resmî mevzuat URL'si yok`);
    continue;
  }
  const aciklama = stripHtml(v.aciklama || '');
  if (!aciklama) {
    console.warn(`[skip] ${qid}: açıklama yok`);
    continue;
  }

  // maddeler: mevzuat madde/fikra ayrıştırma (basit)
  let maddelerArr = [{ kanun: kanunId, madde: '', fikra: null }];
  if (v.madde) {
    const txt = stripHtml(v.madde);
    // e.g. "Yönetmelik Madde 25/g-2" -> madde=25, fikra=g
    const mMatch = txt.match(/Madde\s+(\d+)\/?([a-zA-ZğüşıöçĞÜŞİÖÇ]*)/i);
    if (mMatch) {
      maddelerArr = [{ kanun: kanunId, madde: mMatch[1], fikra: mMatch[2] || null }];
    }
  }

  const record = {
    id,
    kanun: kanunId,
    bolum: bolumId,
    seviye: 'orta',
    tur: 'cikmis-benzeri',
    madde: stripHtml(v.madde || bolumId),
    surum: '2026-01-01',
    kaynak: mevzuatUrl,
    kaynakHavuz: `Kamusinav SORU ID: ${qid}`,
    kaynakTuru: 'ozgun',
    mevzuatUrl,
    soru: soruMetni,
    dogru,
    yanlis,
    aciklama,
    maddeler: maddelerArr,
    guven: typeof v.guven === 'number' ? v.guven : 85,
    mevzuatAlinti: stripHtml(v.mevzuatAlinti || dogru[0]),
  };
  questions.push(record);
}

fs.writeFileSync(OUT, JSON.stringify(questions, null, 2) + '\n', 'utf8');
console.log(`[gys-import-kamusinav] ${questions.length} dogrulanmis soru yazildi -> ${OUT}`);
