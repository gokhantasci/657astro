import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const eski = 'D:/Eski Soru Havuzu';
const raporYolu = path.join(root, 'docs', 'gys-eski-havuz-tamlik-raporu.json');
const denetimYolu = path.join(root, 'local-inceleme', 'eski-havuz-denetim.json');

const dosyalar = {
  master: path.join(eski, 'ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json'),
  kamusinav: path.join(eski, 'kamusinav_sorular.txt'),
  sorular: path.join(eski, 'sorular.txt'),
};

const oku = (p) => fs.readFileSync(p, 'utf8');
const json = (p) => JSON.parse(oku(p));
const sha256 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const normalize = (s) => String(s || '')
  .normalize('NFKD')
  .replace(/\p{M}/gu, '')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9çğıöşü]+/g, ' ')
  .trim();

const master = json(dosyalar.master).questions;
const denetim = json(denetimYolu);
const kamusinavMetni = oku(dosyalar.kamusinav);
const sorularMetni = oku(dosyalar.sorular);

const kamusinav = [...kamusinavMetni.matchAll(/SORU ID:\s*(\d+)\s*\r?\n([\s\S]*?)(?=\r?\n[A-E]\)\s)/g)]
  .map((m) => ({ id: m[1], soru: m[2].trim() }));
const sorular = [...sorularMetni.matchAll(/SORU NO:\s*(\d+)\s*\r?\nBildirilen soru #[^·\r\n]*·\s*([^\r\n]+)\s*\r?\n([\s\S]*?)(?=\r?\n={10,}|$)/g)]
  .map((m) => ({ id: m[1], kategori: m[2].trim(), soru: m[3].trim() }));
const kamusinavKaynakKimligi = new Set(kamusinav.map((q) => q.id)).size;

const paketDosyalari = fs.readdirSync(path.join(root, 'src', 'data'))
  .filter((f) => /^gys-sorular.*\.json$/.test(f))
  .sort();
const tumSorular = paketDosyalari.flatMap((f) => json(path.join(root, 'src', 'data', f)).map((q) => ({ ...q, __paket: f })));
const aktif = tumSorular.filter((q) => !q.pasif);
const aktifKokler = new Set(aktif.map((q) => normalize(q.soru)));

const tekrarSay = (kayitlar) => {
  const gorulen = new Set();
  let tekrar = 0;
  for (const kayit of kayitlar) {
    const anahtar = normalize(kayit.soru);
    if (gorulen.has(anahtar)) tekrar += 1;
    else gorulen.add(anahtar);
  }
  return { satir: kayitlar.length, tekil: gorulen.size, tekrar };
};

const durumlar = Object.fromEntries(Object.entries(denetim.ozet.durumlar || {}).sort());
const masterBekleyen = (durumlar['kaynak-ve-icerik-denetimi-bekliyor'] || 0)
  + (durumlar['kapsam-eslemesi-bekliyor'] || 0);
const masterDurumToplami = Object.values(durumlar).reduce((a, b) => a + b, 0);
const masterMap = new Map(master.map((q) => [q.id, q]));
let cevapEslesmesi = 0;
let cevapUyusmazligi = 0;
for (const q of aktif.filter((x) => x.arsivSoruId && masterMap.has(x.arsivSoruId))) {
  const kaynak = masterMap.get(q.arsivSoruId);
  const dogru = kaynak.options?.[kaynak.answer || kaynak.correct_answer];
  if (q.dogru?.some((x) => normalize(x) === normalize(dogru))) cevapEslesmesi += 1;
  else cevapUyusmazligi += 1;
}

const kamusinavBagli = new Set();
for (const q of tumSorular) {
  const eslesme = String(q.id || '').match(/^ks-(?:sem|knt)-(\d+)$/);
  if (eslesme) kamusinavBagli.add(eslesme[1]);
  if (/^\d+$/.test(String(q.kaynakSoruId || ''))) kamusinavBagli.add(String(q.kaynakSoruId));
  for (const id of q.kaynakSoruIds || []) if (/^\d+$/.test(String(id))) kamusinavBagli.add(String(id));
}
const cevapDosyasi = path.join(root, 'scripts', 'verified-kamusinav-answers.json');
if (fs.existsSync(cevapDosyasi)) {
  const cevaplar = json(cevapDosyasi);
  for (const [id, deger] of Object.entries(cevaplar)) {
    if (/^\d+$/.test(id)) kamusinavBagli.add(id);
    if (/^\d+$/.test(String(deger?.sourceId || ''))) kamusinavBagli.add(String(deger.sourceId));
  }
}

const kamusinavAktifBagli = new Set();
for (const q of aktif) {
  const eslesme = String(q.id || '').match(/^ks-(?:sem|knt)-(\d+)$/);
  if (eslesme) kamusinavAktifBagli.add(eslesme[1]);
  if (/^\d+$/.test(String(q.kaynakSoruId || ''))) kamusinavAktifBagli.add(String(q.kaynakSoruId));
  for (const id of q.kaynakSoruIds || []) if (/^\d+$/.test(String(id))) kamusinavAktifBagli.add(String(id));
}

const sorularTxtBagli = new Set(tumSorular.flatMap((q) => q.kaynakSorularTxtIds || []).map(String));
const sorularTxtAktifBagli = new Set(aktif.flatMap((q) => q.kaynakSorularTxtIds || []).map(String));

const kategoriSayilari = {};
for (const q of sorular) kategoriSayilari[q.kategori] = (kategoriSayilari[q.kategori] || 0) + 1;

const kalite = {
  aktif: aktif.length,
  cokluDogru: aktif.filter((q) => q.dogru?.length > 1).length,
  enAzBesYanlis: aktif.filter((q) => q.yanlis?.length >= 5).length,
  dortYanlis: aktif.filter((q) => q.yanlis?.length === 4).length,
  dusukGuven: aktif.filter((q) => Number(q.guven) < 85).length,
  aciklamasiz: aktif.filter((q) => !String(q.aciklama || '').trim()).length,
  yerTutucuSecenek: aktif.filter((q) => [...(q.dogru || []), ...(q.yanlis || [])].some((x) => /^(?:yanlış|diğer) seçenek \d+$/iu.test(String(x).trim()))).length,
};

const sonuc = {
  surum: '2026-12-06',
  aciklama: 'Bu rapor kaynak satırı ile yayımlanan soru arasındaki izlenebilirliği ölçer. Konu üzerinden yeni soru üretilmesi, kaynak kaydına kimlik bağı yoksa o kaynak satırını tamamlanmış saymaz.',
  kaynaklar: Object.fromEntries(Object.entries(dosyalar).map(([ad, p]) => [ad, { yol: p, sha256: sha256(p) }])),
  master: {
    toplam: master.length,
    durumlar,
    durumToplami: masterDurumToplami,
    envanterTam: masterDurumToplami === master.length,
    denetimBekleyen: masterBekleyen,
    aktifKaynakCevabiylaBirebirEslesen: cevapEslesmesi,
    aktifKaynakCevabiylaUyusmayan: cevapUyusmazligi,
    tamamlandi: masterDurumToplami === master.length && masterBekleyen === 0,
  },
  kamusinav: {
    ...tekrarSay(kamusinav),
    kaynakKimligi: kamusinavKaynakKimligi,
    kimlikleBaglananKaynak: kamusinavBagli.size,
    aktifKimlikleBaglananKaynak: kamusinavAktifBagli.size,
    aktifKokleBirebirEslesenSatir: kamusinav.filter((q) => aktifKokler.has(normalize(q.soru))).length,
    cevapDogrulamasiBekleyenKaynakKimligi: Math.max(0, kamusinavKaynakKimligi - kamusinavAktifBagli.size),
    tamamlandi: kamusinavAktifBagli.size >= kamusinavKaynakKimligi,
  },
  sorularTxt: {
    ...tekrarSay(sorular),
    kategoriSayisi: Object.keys(kategoriSayilari).length,
    kimlikleBaglananKaynak: sorularTxtBagli.size,
    aktifKimlikleBaglananKaynak: sorularTxtAktifBagli.size,
    aktifKokleBirebirEslesenSatir: sorular.filter((q) => aktifKokler.has(normalize(q.soru))).length,
    enYogunKategoriler: Object.entries(kategoriSayilari).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([kategori, adet]) => ({ kategori, adet })),
    cevapVeSecenekUretimiBekleyenKaynakKimligi: Math.max(0, sorular.length - sorularTxtAktifBagli.size),
    tamamlandi: sorularTxtAktifBagli.size >= sorular.length,
  },
  kapsamEnvanteri: {
    aciklama: 'Kapsam dışı kimlikler K17 gereği aktif havuza alınmaz; tamamlandi alanları bu ayrımı yansıtmaz (tüm kimlik sayılır).',
    sorularTxt: (() => { try { return JSON.parse(fs.readFileSync(path.join(root, 'docs', 'gys-sorular-txt-kapsam-envanteri.json'), 'utf8')).ozet; } catch { return null; } })(),
    kamusinav: (() => { try { return JSON.parse(fs.readFileSync(path.join(root, 'docs', 'gys-kamusinav-kapsam-tahmini.json'), 'utf8')); } catch { return null; } })(),
  },
  kalite,
  genelTamamlandi: false,
};

sonuc.genelTamamlandi = sonuc.master.tamamlandi && sonuc.kamusinav.tamamlandi && sonuc.sorularTxt.tamamlandi
  && kalite.dusukGuven === 0 && kalite.aciklamasiz === 0 && kalite.yerTutucuSecenek === 0;

fs.writeFileSync(raporYolu, `${JSON.stringify(sonuc, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ hedef: raporYolu, genelTamamlandi: sonuc.genelTamamlandi, master: sonuc.master, kamusinav: sonuc.kamusinav, sorularTxt: { satir: sonuc.sorularTxt.satir, tekil: sonuc.sorularTxt.tekil, kategoriSayisi: sonuc.sorularTxt.kategoriSayisi, kimlikleBaglananKaynak: sonuc.sorularTxt.kimlikleBaglananKaynak, aktifKimlikleBaglananKaynak: sonuc.sorularTxt.aktifKimlikleBaglananKaynak, aktifKokleBirebirEslesenSatir: sonuc.sorularTxt.aktifKokleBirebirEslesenSatir, cevapVeSecenekUretimiBekleyenKaynakKimligi: sonuc.sorularTxt.cevapVeSecenekUretimiBekleyenKaynakKimligi, tamamlandi: sonuc.sorularTxt.tamamlandi }, kalite }, null, 2));

if (process.argv.includes('--tamamlandi-zorunlu') && !sonuc.genelTamamlandi) process.exit(2);
