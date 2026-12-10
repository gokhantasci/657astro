import fs from 'node:fs';
import path from 'node:path';
import { kapsamIhlalleri } from './gys-kapsam-denetim.mjs';
import { denetle } from '../local-inceleme/kurallar.mjs';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const mevzuatDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const kaynakYolu = 'D:/Eski Soru Havuzu/kamusinav_sorular.txt';
const ciktiYolu = path.join(dataDir, 'gys-sorular-kamusinav-resmi-uretim.json');
const uret = process.argv.includes('--generate');
const oncekiUretim = fs.existsSync(ciktiYolu)
  ? new Map(JSON.parse(fs.readFileSync(ciktiYolu, 'utf8')).map((q) => [q.id, q])) : new Map();

const norm = (v) => String(v || '').normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase('tr-TR')
  .replace(/<[^>]+>/gu, ' ').replace(/[^a-z0-9çğıöşü]+/gu, ' ').replace(/\s+/gu, ' ').trim();
const DUR = new Set('sayili kanun kanunu kanuna gore turkiye cumhuriyeti asagidakilerden hangisi hangileri nedir nasil kimdir kac hangi hakkinda iliskin bakimindan yer alir dogrudur yanlistir maddesine madde'.split(' '));
const token = (v) => new Set(norm(v).split(' ').filter((x) => x.length > 2 && !DUR.has(x)));
const temiz = (v) => String(v || '').replace(/^Madde\s+\S+\s*[–-]\s*/iu, '').replace(/^\([^)]*\)\s*/u, '')
  .replace(/^\d+\.\s*/u, '').replace(/^[a-zçğıöşü]\)\s*/iu, '').replace(/\s+/gu, ' ').trim();
// local-inceleme/kurallar.mjs içindeki K1 ile aynı kapsamı kullan.
const yasak = (v) => /(yukarıdakilerin\s+(hepsi|tümü)|hepsi|tümü\s+doğru|hiçbiri|yukarıdakilerden\s+hiçbiri|(?:a|b|c|d|e)\s*ve\s*(?:a|b|c|d|e)\s*$)/iu.test(String(v).trim());
const bagimsizSecenek = (v) => {
  const s = temiz(v);
  return s.length >= 35 && s.length <= 420
    && !/[,:;]$/u.test(s)
    && !yasak(s)
    && !/\b(?:SAYILI KANUNA EK|YÜRÜRLÜĞE GİRİŞ TARİHLERİNİ|DEĞİŞTİREN KANUNUN|İPTAL EDEN ANAYASA MAHKEMESİ)\b/u.test(s)
    && !/^\((?:Değişik|Ek|Mülga)\b/iu.test(s);
};
const dengeliYanlislar = (komsular, dogru) => {
  const dogruOrtalama = dogru.reduce((toplam, x) => toplam + x.length, 0) / dogru.length;
  const dogruNorm = new Set(dogru.map(norm));
  const adaylar = new Map();
  komsular.forEach((m, maddeSirasi) => m.fikralar.map(temiz).filter(bagimsizSecenek).forEach((metin) => {
    const anahtar = norm(metin);
    if (!dogruNorm.has(anahtar) && !adaylar.has(anahtar)) adaylar.set(anahtar, { metin, maddeSirasi });
  }));
  return [...adaylar.values()]
    .sort((a, b) => (Math.abs(Math.log(a.metin.length / dogruOrtalama)) + a.maddeSirasi * 0.002)
      - (Math.abs(Math.log(b.metin.length / dogruOrtalama)) + b.maddeSirasi * 0.002))
    .map(({ metin }) => metin).slice(0, 10);
};
const gercekBaslik = (m) => {
  const s = String(m.baslik || '').trim();
  return Boolean(s)
    && !/_\d+$/u.test(String(m.id || ''))
    && !/^Madde\s+\d+/iu.test(s)
    && !/^\d+\s*[–-]/u.test(s)
    && !/\b(?:tarihli|hükmüdür|değiştiren|yürürlüğe giriş)\b/iu.test(s);
};
const kodBul = (s) => {
  const n = norm(s);
  const acik = n.match(/\b(1136|2576|2577|2709|2828|3071|3717|4721|4734|4735|4787|492|4982|5018|5070|5176|5235|5237|5271|5275|5302|5393|5395|5442|5510|6100|6245|6284|657|7201)\b/u)?.[1];
  if (acik) return acik;
  if (/anayasa/u.test(n)) return '2709';
  if (/devlet memurlari/u.test(n)) return '657';
  if (/ceza muhakemesi/u.test(n)) return '5271';
  if (/hukuk muhakemeleri/u.test(n)) return '6100';
  if (/idari yargilama/u.test(n)) return '2577';
  if (/tebligat/u.test(n)) return '7201';
  return null;
};

const satirlar = fs.readFileSync(kaynakYolu, 'utf8').split(/={20,}/u).map((blok) => {
  const id = blok.match(/SORU ID:\s*(\d+)/u)?.[1];
  const lines = blok.split(/\r?\n/u).map((x) => x.trim()).filter(Boolean);
  const i = lines.findIndex((x) => /SORU ID:/u.test(x));
  const secenekler = lines.slice(i + 2).map((x) => x.match(/^[A-E]\)\s*(.+)$/u)?.[1]).filter(Boolean);
  return id && i >= 0 && secenekler.length >= 4 ? { id, soru: lines[i + 1], secenekler } : null;
}).filter(Boolean);

const belgeler = new Map();
for (const dosya of fs.readdirSync(mevzuatDir).filter((x) => /^\d[^/]*\.json$/u.test(x))) {
  const hamKod = path.basename(dosya, '.json');
  const kod = hamKod === '5176-kanun' ? '5176' : hamKod;
  const belge = JSON.parse(fs.readFileSync(path.join(mevzuatDir, dosya), 'utf8'));
  const maddeler = (belge.maddeler || []).filter((m) => /^\d+(?:\/[A-ZÇĞİÖŞÜ])?$/u.test(String(m.no))).map((m) => ({
    id: String(m.id || ''), no: String(m.no), baslik: String(m.baslik || ''), fikralar: m.fikralar || [],
    tokens: token(`${m.baslik || ''} ${(m.fikralar || []).join(' ')}`),
  }));
  belgeler.set(kod, { dosya: hamKod, belge, maddeler });
}

const dosyalar = fs.readdirSync(dataDir).filter((x) => /^gys-sorular.*\.json$/u.test(x) && x !== path.basename(ciktiYolu));
const bagli = new Set();
const bolumKanunu = new Map();
const dosyaVerileri = new Map(dosyalar.map((dosya) => [dosya, JSON.parse(fs.readFileSync(path.join(dataDir, dosya), 'utf8'))]));
const kanonik = new Map();
for (const dosya of dosyalar) for (const q of dosyaVerileri.get(dosya)) {
  for (const id of [q.kaynakSoruId, ...(q.kaynakSoruIds || [])]) if (/^\d+$/u.test(String(id || ''))) bagli.add(String(id));
  if (!q.pasif && q.bolum && q.kanun && !bolumKanunu.has(q.bolum)) bolumKanunu.set(q.bolum, q.kanun);
  if (!q.pasif && /^sorutxt-resmi-/u.test(String(q.id))) for (const m of q.maddeler || []) kanonik.set(`${m.kanun}:${m.madde}:${q.bolum}`, { dosya, q });
}
const dizin = JSON.parse(fs.readFileSync(path.join(mevzuatDir, 'dizin.json'), 'utf8'));
const bolumler = new Map(dizin.mevzuatlar.map((m) => [String(m.kod), m.bolumler || []]));
const gruplar = new Map();
const sayac = { satir: satirlar.length, zatenBagli: 0, desteklenenKanun: 0, eslesen: 0, dusukSkor: 0, kapsamDisi: 0, basliksiz: 0 };

for (const q of satirlar) {
  if (bagli.has(q.id)) { sayac.zatenBagli += 1; continue; }
  if (/yönetmeli/iu.test(q.soru)) continue;
  const kod = kodBul(q.soru);
  const belge = kod && belgeler.get(kod);
  if (!belge) continue;
  sayac.desteklenenKanun += 1;
  const qt = token(q.soru);
  if (qt.size < 4) continue;
  const optionSets = q.secenekler.map(token);
  const adaylar = belge.maddeler.map((m) => {
    const qOrtak = [...qt].filter((x) => m.tokens.has(x)).length;
    const qKapsama = qOrtak / qt.size;
    const optScores = optionSets.map((o) => ({ ortak: [...o].filter((x) => m.tokens.has(x)).length, boyut: o.size }))
      .map((x) => x.boyut ? x.ortak / x.boyut : 0).sort((a, b) => b - a);
    const opt = optScores[0] || 0;
    const kokYolu = qOrtak >= 4 && qKapsama >= 0.55 && (opt >= 0.70 || qKapsama >= 0.82);
    return { m, qOrtak, qKapsama, opt, kokYolu, skor: qKapsama * 0.72 + opt * 0.28 };
  }).filter((x) => x.kokYolu)
    .sort((a, b) => b.skor - a.skor);
  if (!adaylar.length || (adaylar[1] && adaylar[0].skor - adaylar[1].skor < 0.10)) { sayac.dusukSkor += 1; continue; }
  const m = adaylar[0].m;
  const bolum = (bolumler.get(kod) || []).find((b) => !kapsamIhlalleri({ havuz: 'gys', bolum: b, tur: 'madde', maddeler: [{ kanun: kod, madde: m.no }] }).length);
  if (!bolum) { sayac.kapsamDisi += 1; continue; }
  if (!gercekBaslik(m)) { sayac.basliksiz += 1; continue; }
  const key = `${kod}:${m.no}:${bolum}`;
  if (!gruplar.has(key)) gruplar.set(key, { kod, bolum, m, belge, ids: [] });
  gruplar.get(key).ids.push(q.id);
  sayac.eslesen += 1;
}

const sorular = [];
const degisenKanonikDosyalar = new Set();
let kanonigeBaglanan = 0;
for (const g of gruplar.values()) {
  const dogru = [...new Set(g.m.fikralar.map(temiz).filter(bagimsizSecenek))].slice(0, 5);
  const sira = g.belge.maddeler.findIndex((m) => m.no === g.m.no);
  const komsular = g.belge.maddeler.map((m, i) => ({ m, d: Math.abs(i - sira) })).filter(({ m }) => m.no !== g.m.no).sort((a, b) => a.d - b.d).map(({ m }) => m);
  const yanlis = dengeliYanlislar(komsular, dogru);
  if (!dogru.length || yanlis.length < 6) continue;
  const hedef = kanonik.get(`${g.kod}:${g.m.no}:${g.bolum}`);
  if (hedef) {
    hedef.q.kaynakSoruIds = [...new Set([...(hedef.q.kaynakSoruIds || []), ...g.ids])].sort((a, b) => Number(a) - Number(b));
    hedef.q.kaynakHavuzlari = [...new Set([...(hedef.q.kaynakHavuzlari || []), 'kamusinav_sorular.txt'])];
    degisenKanonikDosyalar.add(hedef.dosya);
    kanonigeBaglanan += g.ids.length;
    continue;
  }
  const baslik = g.m.baslik.replace(/\.{3,}|…/gu, ' ').replace(/\s+/gu, ' ').replace(/\s*:\s*$/u, '').trim();
  const id = `kam-resmi-uretim-${g.kod}-${g.m.no.toLocaleLowerCase('tr-TR').replace(/[^a-z0-9]+/gu, '-')}`;
  const onceki = oncekiUretim.get(id);
  const q = {
    id,
    kaynakSoruIds: [...new Set(g.ids)].sort((a, b) => Number(a) - Number(b)),
    ...(onceki?.kaynakSorularTxtIds?.length ? { kaynakSorularTxtIds: onceki.kaynakSorularTxtIds } : {}),
    kaynakHavuzlari: [...new Set(['kamusinav_sorular.txt', ...(onceki?.kaynakHavuzlari || [])])],
    kanun: bolumKanunu.get(g.bolum) || g.kod, bolum: g.bolum, seviye: dogru.length > 2 ? 'zor' : 'orta', tur: 'madde',
    surum: String(g.belge.belge.surum || '2026-12-09'), kaynakTuru: 'kamusinav-resmi-madde-uretim',
    madde: `${g.kod} m. ${g.m.no} · ${baslik}`, maddeler: [{ kanun: g.kod, madde: g.m.no }],
    kaynak: g.belge.belge.mevzuatUrl, mevzuatUrl: g.belge.belge.mevzuatUrl,
    mevzuatAlinti: g.m.fikralar.join('\n').slice(0, 6000), mevzuatAlintiKaynak: `public/dosyalar/gys-mevzuat/${g.belge.dosya}.json`, mevzuatAlintiSurum: g.belge.belge.surum,
    soru: `**${g.belge.belge.ad || `${g.kod} sayılı düzenleme`} m. ${g.m.no} hükmüne göre, “${baslik}” konusu bakımından aşağıdaki ifadelerden hangisi madde metninde yer alır?**`,
    dogru, yanlis,
    aciklama: `İlgili madde: ${g.kod} m. ${g.m.no} (${baslik}).\nHükmün özü: ${dogru.join(' ')}\nNeden doğru: Doğru seçeneklerin her biri yürürlükteki resmî madde metninde aynen yer almaktadır.\nNerede karışır: Yanlış seçenekler aynı düzenlemenin komşu maddelerindeki hükümlerden alınmıştır; ilgili maddeye ait değildir.\nAklında kalsın: Konu başlığı ile hükmün özne, koşul ve sonucunu birlikte eşleştir.`,
    guven: 92,
    dogrulama: 'resmi-madde-metin-eslesmesi',
    denetimDurumu: 'resmi-madde-metin-eslesmesi',
  };
  const sonuc = denetle({ ...q, havuz: 'gys' }, { soruSayac: new Map() });
  q.guven = Math.min(92, sonuc.guven);
  if (sonuc.guven < 85 || sonuc.bulgular.some((b) => b.seviye === 'hata')) { q.pasif = true; q.pasifNeden = 'kural-denetimi-bekliyor'; q.denetimDurumu = 'otomatik-kural-denetimi'; }
  sorular.push(q);
}

if (uret) {
  fs.writeFileSync(ciktiYolu, `${JSON.stringify(sorular, null, 2)}\n`, 'utf8');
  for (const dosya of degisenKanonikDosyalar) fs.writeFileSync(path.join(dataDir, dosya), `${JSON.stringify(dosyaVerileri.get(dosya), null, 2)}\n`, 'utf8');
}
console.log(JSON.stringify({ uret, ...sayac, grup: gruplar.size, uretilen: sorular.length, kimlik: sorular.reduce((n, q) => n + q.kaynakSoruIds.length, 0), aktif: sorular.filter((q) => !q.pasif).length, kanonigeBaglanan, degisenKanonikDosya: degisenKanonikDosyalar.size }, null, 2));
