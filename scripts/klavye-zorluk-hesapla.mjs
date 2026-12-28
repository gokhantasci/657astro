import fs from 'node:fs';
import path from 'node:path';

const girdiYol = path.resolve('public/veri/klavye-metinleri.json');
const veri = JSON.parse(fs.readFileSync(girdiYol, 'utf8'));

function puanHesapla(hamMetin) {
  const kelimeler = hamMetin.trim().split(/\s+/).filter(Boolean);
  const kelimeSayisi = kelimeler.length;
  if (!kelimeSayisi) return { kelimeSayisi: 0, puan: 0, seviye: 'Kolay', ortUzunluk: 0, uzunOran: 0, ozelHarfOran: 0, cesitlilik: 0, noktalamaOran: 0 };
  const temizler = kelimeler.map((w) => w.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü]/g, '')).filter(Boolean);
  const toplamHarf = temizler.reduce((s, w) => s + w.length, 0);
  const ortUzunluk = temizler.length ? toplamHarf / temizler.length : 0;
  const uzunOran = temizler.length ? (temizler.filter((w) => w.length >= 10).length / temizler.length) * 100 : 0;
  const birlesik = temizler.join('');
  const ozelHarfOran = birlesik.length ? ((birlesik.match(/[ğçşöüı]/g) ?? []).length / birlesik.length) * 100 : 0;
  const zorTusOran = birlesik.length ? ((birlesik.match(/[ğşçöüjzv]/g) ?? []).length / birlesik.length) * 100 : 0;
  const cesitlilik = temizler.length ? (new Set(temizler).size / temizler.length) * 100 : 0;
  const karakterToplam = hamMetin.replace(/\s+/g, '').length;
  const noktalamaOran = karakterToplam ? ((hamMetin.match(/[.,;:!?()[\]{}"'/\-%0-9A-ZÇĞİÖŞÜ]/g) ?? []).length / karakterToplam) * 100 : 0;
  const sOrt = Math.min(1, Math.max(0, (ortUzunluk - 4.5) / 3.5));
  const sUzun = Math.min(1, Math.max(0, uzunOran / 30));
  const sOzel = Math.min(1, Math.max(0, (ozelHarfOran * 0.65 + zorTusOran * 0.35) / 17));
  const sCesit = Math.min(1, Math.max(0, (cesitlilik - 35) / 45));
  const sNokt = Math.min(1, Math.max(0, noktalamaOran / 12));
  const puan = Math.round((sOrt * 30 + sUzun * 25 + sOzel * 20 + sCesit * 15 + sNokt * 10) * 10) / 10;
  const seviye = puan >= 75 ? 'Çok Zor' : puan >= 60 ? 'Zor' : puan >= 45 ? 'Orta' : 'Kolay';
  return {
    kelimeSayisi,
    puan,
    seviye,
    ortUzunluk: Math.round(ortUzunluk * 100) / 100,
    uzunOran: Math.round(uzunOran * 10) / 10,
    ozelHarfOran: Math.round(ozelHarfOran * 10) / 10,
    cesitlilik: Math.round(cesitlilik * 10) / 10,
    noktalamaOran: Math.round(noktalamaOran * 10) / 10,
  };
}

function metinIdUret(grupId, idx) {
  const sira = idx + 1;
  const pgmM = grupId.match(/^pgm-(\d{4})$/);
  if (pgmM) return `zabit-katibi-${pgmM[1]}-${sira}`;
  return `${grupId}-${sira}`;
}

const RESMI_GRUPLAR = new Set([
  'pgm-2026', 'cte-2026', 'pgm-2025-gys', 'pgm-2023', 'cte-2023',
  'pgm-2022', 'cte-2022', 'hsk-2027', 'hsk-2022', 'pgm-2021', 'cte-2021-mart',
  'cte-2021-nisan', 'hsk-2020', 'cte-2019',
]);

// 1) Benzersiz resmî metinlerden En Sık 200 Kelime
const gorulenMetinIdx = new Set();
const frekans = new Map();
for (const g of veri.gruplar) {
  if (!RESMI_GRUPLAR.has(g.id)) continue;
  for (const o of g.ogeler) {
    if (gorulenMetinIdx.has(o.t)) continue;
    gorulenMetinIdx.add(o.t);
    const ham = veri.metinler[o.t] ?? '';
    const kelimeler = ham.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 2);
    for (const w of kelimeler) frekans.set(w, (frekans.get(w) ?? 0) + 1);
  }
}
const enSik200 = [...frekans.entries()]
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))
  .slice(0, 200)
  .map(([kelime, sayi], idx) => ({ sira: idx + 1, kelime, sayi }));

// 2) Tüm resmî sınav metinlerinin tekil zorluk sıralaması (tekrar eden aynı metin indexini teke indir, en güncel grup adı/id'siyle listele)
const tekilMetinHarita = new Map();
for (const g of veri.gruplar) {
  if (!RESMI_GRUPLAR.has(g.id)) continue;
  g.ogeler.forEach((o, i) => {
    const ham = veri.metinler[o.t] ?? '';
    if (!ham.trim()) return;
    if (!tekilMetinHarita.has(o.t)) {
      const olcum = puanHesapla(ham);
      tekilMetinHarita.set(o.t, {
        metinIndex: o.t,
        metinId: metinIdUret(g.id, i),
        grupId: g.id,
        grupBaslik: g.baslik,
        kurum: g.kurum,
        yil: g.yil,
        ad: o.ad,
        onizleme: ham.replace(/\s+/g, ' ').trim().slice(0, 110) + '…',
        ...olcum,
      });
    }
  });
}
const siraliMetinler = [...tekilMetinHarita.values()].sort(
  (a, b) => b.puan - a.puan || b.uzunOran - a.uzunOran || b.ortUzunluk - a.ortUzunluk
);

// 3) Tüm 521 metin arasından en zor cümle/kelimelerden 5 adet 300 kelimelik En Zor Karma Metin üret
const cumleHavuzu = [];
const zorKelimeMap = new Map();
const gorulenCumle = new Set();

for (const g of veri.gruplar) {
  if (g.id === 'daktilografi') continue;
  for (const o of g.ogeler) {
    const ham = (veri.metinler[o.t] ?? '').replace(/\s+/g, ' ').trim();
    if (!ham) continue;
    // Cümlelere veya 18-30 kelimelik zorlu parçalara böl
    const parcalar = ham.split(/(?<=[.!?])\s+/).filter((p) => p.split(/\s+/).length >= 8 && p.split(/\s+/).length <= 45);
    const bloklar = parcalar.length
      ? parcalar
      : Array.from({ length: Math.ceil(ham.split(/\s+/).length / 24) }, (_, idx) => ham.split(/\s+/).slice(idx * 24, (idx + 1) * 24).join(' ')).filter((x) => x.split(/\s+/).length >= 10);

    for (const b of bloklar) {
      const norm = b.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü ]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!norm || gorulenCumle.has(norm)) continue;
      gorulenCumle.add(norm);
      const olcum = puanHesapla(norm);
      cumleHavuzu.push({ metin: norm, puan: olcum.puan, kelimeler: norm.split(' ').length });
    }

    for (const w of ham.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü\s]/g, ' ').split(/\s+/)) {
      if (w.length < 7) continue;
      const ozel = (w.match(/[ğçşöüjzv]/g) ?? []).length;
      const zp = w.length * 2 + ozel * 4 + (w.length >= 11 ? 8 : 0);
      if (!zorKelimeMap.has(w)) zorKelimeMap.set(w, { w, zp });
    }
  }
}

cumleHavuzu.sort((a, b) => b.puan - a.puan);
const zorKelimeler = [...zorKelimeMap.values()].sort((a, b) => b.zp - a.zp || b.w.length - a.w.length).map((x) => x.w);

const karmalar = [
  {
    id: 'karma-1',
    baslik: 'En Zor Karma #1 · Resmî Metinlerden Zorlu Cümleler (300 Kelime)',
    aciklama: '2019–2026 tüm kâtiplik metinleri arasından zorluk puanı en yüksek hukuki ve idari cümlelerin birleşimi.',
    tip: 'cumle',
    ofset: 0,
  },
  {
    id: 'karma-2',
    baslik: 'En Zor Karma #2 · Uzun Kelime & Ek Zinciri Kampı (300 Kelime)',
    aciklama: 'Arşivdeki en uzun (11+ harf) yapım/çekim ekli resmî kelimelerden oluşturulan dayanıklılık parkuru.',
    tip: 'kelime',
    ofset: 0,
  },
  {
    id: 'karma-3',
    baslik: 'En Zor Karma #3 · Hukuk & Mevzuat Yoğun Metin (300 Kelime)',
    aciklama: 'Yüksek sözcük çeşitliliği ve özel Türkçe harf yoğunluğuna sahip seçme cümleler.',
    tip: 'cumle',
    ofset: 18,
  },
  {
    id: 'karma-4',
    baslik: 'En Zor Karma #4 · Özel Harf (ğ, ş, ç, ö, ü) Refleks Metni (300 Kelime)',
    aciklama: 'Parmak uzanımını zorlayan noktalı ve çift geçişli kelimelerin yoğunlaştığı zorlu tekrar.',
    tip: 'ozel-harf',
    ofset: 0,
  },
  {
    id: 'karma-5',
    baslik: 'En Zor Karma #5 · Final Dayanıklılık Karması (300 Kelime)',
    aciklama: 'Tüm arşivdeki ikinci dalga en zor cümle ve terimlerin karma hız testi.',
    tip: 'cumle',
    ofset: 36,
  },
];

const enZorKarmaMetinler = karmalar.map((k) => {
  const kelimeler = [];
  if (k.tip === 'cumle') {
    let idx = k.ofset;
    while (kelimeler.length < 300 && cumleHavuzu.length > 0) {
      const c = cumleHavuzu[idx % cumleHavuzu.length];
      for (const w of c.metin.split(' ')) {
        kelimeler.push(w);
        if (kelimeler.length >= 300) break;
      }
      idx++;
    }
  } else if (k.tip === 'kelime') {
    const havuz = zorKelimeler.slice(0, 150);
    for (let i = 0; i < 300; i++) kelimeler.push(havuz[(i * 7 + k.ofset) % havuz.length]);
  } else {
    const ozelHavuz = zorKelimeler.filter((w) => (w.match(/[ğçşöüjzv]/g) ?? []).length >= 3).slice(0, 150);
    const havuz = ozelHavuz.length >= 40 ? ozelHavuz : zorKelimeler.slice(0, 150);
    for (let i = 0; i < 300; i++) kelimeler.push(havuz[(i * 5) % havuz.length]);
  }
  const metin = kelimeler.join(' ');
  const olcum = puanHesapla(metin);
  return {
    id: k.id,
    baslik: k.baslik,
    aciklama: k.aciklama,
    puan: olcum.puan,
    seviye: olcum.seviye,
    kelimeSayisi: olcum.kelimeSayisi,
    metin,
  };
});

const cikti = {
  olusturma: '2026-12-01',
  resmiMetinSayisi: siraliMetinler.length,
  enSik200,
  enZorKarmaMetinler,
  siraliMetinler,
};

for (const hedef of ['src/data/klavye-zorluk-ve-sik-200.json', 'public/veri/klavye-zorluk-ve-sik-200.json']) {
  const tam = path.resolve(hedef);
  fs.mkdirSync(path.dirname(tam), { recursive: true });
  fs.writeFileSync(tam, JSON.stringify(cikti, null, 2), 'utf8');
}

console.log(`[klavye-zorluk] ${siraliMetinler.length} tekil resmî metin puanlandı, En Sık 200 kelime ve ${enZorKarmaMetinler.length} karma zor metin üretildi.`);
