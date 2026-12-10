import fs from 'node:fs';
import path from 'node:path';
import { kapsamIhlalleri } from './gys-kapsam-denetim.mjs';
import { denetle } from '../local-inceleme/kurallar.mjs';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const mevzuatDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const kaynakYolu = 'D:/Eski Soru Havuzu/sorular.txt';
const uygula = process.argv.includes('--apply');
const uret = process.argv.includes('--generate');
const uretimYolu = path.join(dataDir, 'gys-sorular-sorutxt-resmi-uretim.json');
const oncekiUretim = fs.existsSync(uretimYolu)
  ? new Map(JSON.parse(fs.readFileSync(uretimYolu, 'utf8')).map((q) => [q.id, q])) : new Map();

const norm = (deger) => String(deger || '').normalize('NFKD').replace(/\p{M}/gu, '')
  .toLocaleLowerCase('tr-TR').replace(/<[^>]+>/gu, ' ').replace(/[^a-z0-9çğıöşü]+/gu, ' ')
  .replace(/\s+/gu, ' ').trim();
const DUR = new Set('sayili kanun kanunu kanuna gore turkiye cumhuriyeti asagidakilerden hangisi hangileri nedir nasil kimdir kac hangi hakkinda iliskin bakimindan yer alir dogrudur yanlistir maddesine madde'.split(' '));
const token = (deger) => new Set(norm(deger).split(' ').filter((x) => x.length > 2 && !DUR.has(x)));
const jaccard = (a, b) => { const ortak = [...a].filter((x) => b.has(x)).length; return ortak / Math.max(1, a.size + b.size - ortak); };

const kaynak = [...fs.readFileSync(kaynakYolu, 'utf8').matchAll(/SORU NO:\s*(\d+)\s*\r?\nBildirilen soru #[^·\r\n]*·\s*([^\r\n]+)\s*\r?\n([\s\S]*?)(?=\r?\n={10,}|$)/gu)]
  .map((m) => ({ id: m[1], kategori: m[2].trim(), soru: m[3].trim() }));
const kodBul = (q) => {
  if (/anayasa/iu.test(q.kategori)) return '2709';
  const kod = `${q.kategori} ${q.soru}`.match(/\b(1136|2576|2577|2709|2828|3071|3717|4721|4734|4735|4787|492|4982|5018|5070|5176|5235|5237|5271|5275|5302|5393|5395|5442|5510|6100|6245|6284|657|7201)\b/u)?.[1];
  return kod || null;
};
const DESTEKLENEN_KOD = /\b(1136|2576|2577|2709|2828|3071|3717|4721|4734|4735|4787|492|4982|5018|5070|5176|5235|5237|5271|5275|5302|5393|5395|5442|5510|6100|6245|6284|657|7201)\b/gu;
const kategoriKodBul = (kategori) => {
  if (/anayasa/iu.test(kategori)) return '2709';
  return [...String(kategori || '').matchAll(DESTEKLENEN_KOD)][0]?.[1] || null;
};
const acikMaddeNoBul = (q, kod) => {
  const soru = String(q.soru || '');
  const soruKodlari = [...new Set([...soru.matchAll(DESTEKLENEN_KOD)].map((m) => m[1]))];
  const kategoriKodu = kategoriKodBul(q.kategori);
  if (kategoriKodu !== kod && !(soruKodlari.length === 1 && soruKodlari[0] === kod)) return null;
  const eslesmeler = [...soru.matchAll(/\b(\d+(?:\/[A-ZÇĞİÖŞÜ])?)\s*(?:\.|['’]?(?:inci|ıncı|uncu|üncü|nci|ncı|ncu|ncü))?\s+madde(?:si(?:nin|ndeki|nde|ne)?|nin|de|ye|den)?\b/giu)]
    .map((m) => m[1].toLocaleUpperCase('tr-TR'));
  const tekil = [...new Set(eslesmeler)];
  return tekil.length === 1 ? tekil[0] : null;
};

const belgeler = new Map();
for (const dosya of fs.readdirSync(mevzuatDir).filter((x) => /^\d[^/]*\.json$/u.test(x))) {
  const kod = path.basename(dosya, '.json');
  const belge = JSON.parse(fs.readFileSync(path.join(mevzuatDir, dosya), 'utf8'));
  const maddeler = (belge.maddeler || []).filter((m) => /^\d+(?:\/[A-ZÇĞİÖŞÜ])?$/u.test(String(m.no))).map((m) => {
    const metin = `${m.baslik || ''} ${(m.fikralar || []).join(' ')}`;
    return { id: String(m.id || ''), no: String(m.no), baslik: String(m.baslik || ''), kapsam: String(m.kapsam || ''), fikralar: m.fikralar || [], metin, tokens: token(metin) };
  });
  belgeler.set(kod === '5176-kanun' ? '5176' : kod, { belge, maddeler });
}

const dosyalar = fs.readdirSync(dataDir).filter((x) => /^gys-sorular.*\.json$/u.test(x)
  && x !== path.basename(uretimYolu)).sort();
const veriler = new Map(dosyalar.map((dosya) => [dosya, JSON.parse(fs.readFileSync(path.join(dataDir, dosya), 'utf8'))]));
const hedefler = new Map();
const aktifKokler = new Map();
const bolumKanunu = new Map();
const bagli = new Set();
for (const [dosya, sorular] of veriler) for (const q of sorular) {
  for (const id of q.kaynakSorularTxtIds || []) bagli.add(String(id));
  if (q.pasif) continue;
  if (!aktifKokler.has(norm(q.soru))) aktifKokler.set(norm(q.soru), { dosya, q });
  if (q.bolum && q.kanun && !bolumKanunu.has(q.bolum)) bolumKanunu.set(q.bolum, q.kanun);
  for (const m of q.maddeler || []) {
    const kod = m.kanun === 'anayasa' ? '2709' : String(m.kanun);
    const anahtar = `${kod}:${m.madde}`;
    if (!hedefler.has(anahtar)) hedefler.set(anahtar, []);
    hedefler.get(anahtar).push({ dosya, q, tokens: token(q.soru) });
  }
}

const degisen = new Set();
const sayac = { satir: kaynak.length, zatenBagli: bagli.size, desteklenenKanun: 0, acikMaddeEslesti: 0, resmiMaddeEslesti: 0, yeniBaglananKimlik: 0, aktifMaddeHedefiYok: 0, dusukFark: 0, hedefKokuZayif: 0 };
const ornekler = [];
const acikMaddeOrnekleri = [];
const dizin = JSON.parse(fs.readFileSync(path.join(mevzuatDir, 'dizin.json'), 'utf8'));
const bolumlerByKod = new Map(dizin.mevzuatlar.map((m) => [String(m.kod), m.bolumler || []]));
const uretimAdaylari = new Map();
const gercekBaslik = (madde) => {
  const s = String(madde.baslik || '').trim();
  return Boolean(s)
    && !/_\d+$/u.test(String(madde.id || ''))
    && !/^Madde\s+\d+/iu.test(s)
    && !/^\d+\s*[–-]/u.test(s)
    && !/\b(?:tarihli|hükmüdür|değiştiren|yürürlüğe giriş)\b/iu.test(s);
};
const uretimAdayiEkle = (kod, madde, kaynakKaydi) => {
  const bolum = (bolumlerByKod.get(kod) || []).find((b) => !kapsamIhlalleri({ havuz: 'gys', bolum: b, tur: 'madde', maddeler: [{ kanun: kod, madde: madde.no }] }).length);
  if (!bolum || !gercekBaslik(madde)) return false;
  const anahtar = `${kod}:${madde.no}:${bolum}`;
  if (!uretimAdaylari.has(anahtar)) uretimAdaylari.set(anahtar, { kod, bolum, madde, kaynaklar: [] });
  uretimAdaylari.get(anahtar).kaynaklar.push(kaynakKaydi);
  return true;
};
for (const q of kaynak) {
  if (bagli.has(q.id)) continue;
  const kod = kodBul(q);
  const belge = kod && belgeler.get(kod);
  if (!belge) continue;
  sayac.desteklenenKanun += 1;
  const qt = token(q.soru);
  if (qt.size < 5) continue;
  const acikMaddeNo = acikMaddeNoBul(q, kod);
  const acikMadde = acikMaddeNo && belge.maddeler.find((m) => m.no.toLocaleUpperCase('tr-TR') === acikMaddeNo);
  const adaylar = acikMadde ? [{ m: acikMadde, ortak: [...qt].filter((x) => acikMadde.tokens.has(x)).length, kapsama: 1, acik: true }] : belge.maddeler.map((m) => {
    const ortak = [...qt].filter((x) => m.tokens.has(x)).length;
    return { m, ortak, kapsama: ortak / qt.size };
  }).filter((x) => x.ortak >= 5 && x.kapsama >= 0.72)
    .sort((a, b) => b.kapsama - a.kapsama || b.ortak - a.ortak);
  if (!adaylar.length) continue;
  if (!acikMadde && adaylar[1] && adaylar[0].kapsama - adaylar[1].kapsama < 0.12) { sayac.dusukFark += 1; continue; }
  const enIyi = adaylar[0];
  if (enIyi.acik) {
    sayac.acikMaddeEslesti += 1;
    if (acikMaddeOrnekleri.length < 12) acikMaddeOrnekleri.push({ id: q.id, kategori: q.kategori, kanun: kod, madde: enIyi.m.no, kaynakKok: q.soru, maddeBasligi: enIyi.m.baslik });
  }
  const ayniMadde = hedefler.get(`${kod}:${enIyi.m.no}`) || [];
  if (!ayniMadde.length) {
    sayac.aktifMaddeHedefiYok += 1;
    uretimAdayiEkle(kod, enIyi.m, q);
    continue;
  }
  const hedef = ayniMadde.map((x) => ({ ...x, skor: jaccard(qt, x.tokens) })).sort((a, b) => b.skor - a.skor)[0];
  if (hedef.skor < 0.45) { sayac.hedefKokuZayif += 1; uretimAdayiEkle(kod, enIyi.m, q); continue; }
  const ids = new Set((hedef.q.kaynakSorularTxtIds || []).map(String));
  ids.add(q.id);
  hedef.q.kaynakSorularTxtIds = [...ids].sort((a, b) => Number(a) - Number(b));
  hedef.q.kaynakHavuzlari = [...new Set([...(hedef.q.kaynakHavuzlari || []), 'sorular.txt'])];
  degisen.add(hedef.dosya);
  sayac.resmiMaddeEslesti += 1;
  sayac.yeniBaglananKimlik += 1;
  if (ornekler.length < 15) ornekler.push({ id: q.id, kategori: q.kategori, kanun: kod, madde: enIyi.m.no, kapsama: Number(enIyi.kapsama.toFixed(3)), hedefSkoru: Number(hedef.skor.toFixed(3)), kaynakKok: q.soru, hedefKok: hedef.q.soru });
}

const temizFikra = (deger) => String(deger || '').replace(/^Madde\s+\S+\s*[–-]\s*/iu, '')
  .replace(/^\([^)]*\)\s*/u, '').replace(/^\d+\.\s*/u, '').replace(/^[a-zçğıöşü]\)\s*/iu, '')
  .replace(/\s+/gu, ' ').trim();
// local-inceleme/kurallar.mjs içindeki K1 ile aynı kapsamı kullan. Üretici,
// denetçinin daha sonra reddedeceği bir seçeneği baştan havuza almamalı.
const yasakSecenek = (deger) => /(yukarıdakilerin\s+(hepsi|tümü)|hepsi|tümü\s+doğru|hiçbiri|yukarıdakilerden\s+hiçbiri|(?:a|b|c|d|e)\s*ve\s*(?:a|b|c|d|e)\s*$)/iu.test(String(deger).trim());
const bagimsizSecenek = (deger) => {
  const s = temizFikra(deger);
  return s.length >= 35 && s.length <= 420
    && !/[,:;]$/u.test(s)
    && !yasakSecenek(s)
    && !/\b(?:SAYILI KANUNA EK|YÜRÜRLÜĞE GİRİŞ TARİHLERİNİ|DEĞİŞTİREN KANUNUN|İPTAL EDEN ANAYASA MAHKEMESİ)\b/u.test(s)
    && !/^\((?:Değişik|Ek|Mülga)\b/iu.test(s);
};
const dengeliYanlislar = (komsular, dogru, temizle) => {
  const dogruOrtalama = dogru.reduce((toplam, x) => toplam + x.length, 0) / dogru.length;
  const dogruNorm = new Set(dogru.map(norm));
  const adaylar = new Map();
  komsular.forEach((m, maddeSirasi) => m.fikralar.map(temizle).filter(bagimsizSecenek).forEach((metin) => {
    const anahtar = norm(metin);
    if (!dogruNorm.has(anahtar) && !adaylar.has(anahtar)) adaylar.set(anahtar, { metin, maddeSirasi });
  }));
  return [...adaylar.values()]
    .sort((a, b) => (Math.abs(Math.log(a.metin.length / dogruOrtalama)) + a.maddeSirasi * 0.002)
      - (Math.abs(Math.log(b.metin.length / dogruOrtalama)) + b.maddeSirasi * 0.002))
    .map(({ metin }) => metin).slice(0, 10);
};
const uretilen = [];
for (const aday of uretimAdaylari.values()) {
  const belge = belgeler.get(aday.kod);
  const dogru = [...new Set(aday.madde.fikralar.map(temizFikra).filter(bagimsizSecenek))].slice(0, 5);
  const sira = belge.maddeler.findIndex((m) => m.no === aday.madde.no);
  const komsular = belge.maddeler.map((m, index) => ({ m, uzaklik: Math.abs(index - sira) }))
    .filter(({ m }) => m.no !== aday.madde.no).sort((a, b) => a.uzaklik - b.uzaklik).map(({ m }) => m);
  const yanlis = dengeliYanlislar(komsular, dogru, temizFikra);
  if (!dogru.length || yanlis.length < 6) continue;
  const ids = [...new Set(aday.kaynaklar.map((q) => q.id))].sort((a, b) => Number(a) - Number(b));
  const kaynakBelge = belge.belge;
  const temizBaslik = aday.madde.baslik.replace(/\.{3,}|…/gu, ' ').replace(/\s+/gu, ' ').replace(/\s*:\s*$/u, '').trim();
  const id = `sorutxt-resmi-${aday.kod}-${aday.madde.no.toLocaleLowerCase('tr-TR').replace(/[^a-z0-9]+/gu, '-')}`;
  const onceki = oncekiUretim.get(id);
  const yeni = {
    id,
    kaynakSorularTxtIds: ids,
    ...(onceki?.kaynakSoruIds?.length ? { kaynakSoruIds: onceki.kaynakSoruIds } : {}),
    kaynakHavuzlari: [...new Set(['sorular.txt', ...(onceki?.kaynakHavuzlari || [])])],
    kanun: bolumKanunu.get(aday.bolum) || aday.kod,
    bolum: aday.bolum,
    seviye: dogru.length > 2 ? 'zor' : 'orta',
    tur: 'madde',
    surum: String(kaynakBelge.surum || '2026-12-09'),
    kaynakTuru: 'sorular-txt-resmi-madde-uretim',
    madde: `${aday.kod} m. ${aday.madde.no} · ${temizBaslik}`,
    maddeler: [{ kanun: aday.kod, madde: aday.madde.no }],
    kaynak: kaynakBelge.mevzuatUrl,
    mevzuatUrl: kaynakBelge.mevzuatUrl,
    mevzuatAlinti: aday.madde.fikralar.join('\n').slice(0, 6000),
    mevzuatAlintiKaynak: `public/dosyalar/gys-mevzuat/${aday.kod === '5176' ? '5176-kanun' : aday.kod}.json`,
    mevzuatAlintiSurum: kaynakBelge.surum,
    soru: `**${kaynakBelge.ad || `${aday.kod} sayılı düzenleme`} m. ${aday.madde.no} hükmüne göre, “${temizBaslik}” konusu bakımından aşağıdaki ifadelerden hangisi madde metninde yer alır?**`,
    dogru,
    yanlis,
    aciklama: `İlgili madde: ${aday.kod} m. ${aday.madde.no} (${temizBaslik}).\nHükmün özü: ${dogru.join(' ')}\nNeden doğru: Doğru seçeneklerin her biri yürürlükteki resmî madde metninde aynen yer almaktadır.\nNerede karışır: Yanlış seçenekler aynı düzenlemenin komşu maddelerindeki hükümlerden alınmıştır; ilgili maddeye ait değildir.\nAklında kalsın: Konu başlığı ile hükmün özne, koşul ve sonucunu birlikte eşleştir.`,
    guven: 92,
    dogrulama: 'resmi-madde-metin-eslesmesi',
    denetimDurumu: 'resmi-madde-metin-eslesmesi',
  };
  const ayniKok = aktifKokler.get(norm(yeni.soru));
  if (ayniKok) {
    ayniKok.q.kaynakSorularTxtIds = [...new Set([...(ayniKok.q.kaynakSorularTxtIds || []), ...ids])]
      .sort((a, b) => Number(a) - Number(b));
    ayniKok.q.kaynakHavuzlari = [...new Set([...(ayniKok.q.kaynakHavuzlari || []), 'sorular.txt'])];
    degisen.add(ayniKok.dosya);
    continue;
  }
  uretilen.push(yeni);
}

for (const q of uretilen) {
  const sonuc = denetle({ ...q, havuz: 'gys' }, { soruSayac: new Map() });
  q.guven = Math.min(92, sonuc.guven);
  if (sonuc.guven < 85 || sonuc.bulgular.some((b) => b.seviye === 'hata')) {
    q.pasif = true;
    q.pasifNeden = 'kural-denetimi-bekliyor';
    q.denetimDurumu = 'otomatik-kural-denetimi';
  }
}

if (uygula || uret) for (const dosya of degisen) {
  // --generate yalnız bu iki otomatik üretim paketi arasındaki tekilleştirme
  // bağlantısını yazar; diğer kanonik paketler için hâlâ --apply gerekir.
  if (uygula || dosya === 'gys-sorular-kamusinav-resmi-uretim.json') {
    fs.writeFileSync(path.join(dataDir, dosya), `${JSON.stringify(veriler.get(dosya), null, 2)}\n`, 'utf8');
  }
}
if (uret) fs.writeFileSync(uretimYolu, `${JSON.stringify(uretilen, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ uygula, uret, ...sayac, degisenDosya: degisen.size, uretimAdayi: uretimAdaylari.size, uretilen: uretilen.length, uretimKimligi: uretilen.reduce((n, q) => n + q.kaynakSorularTxtIds.length, 0), acikMaddeOrnekleri, ornekler }, null, 2));
