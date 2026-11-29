const bolumleyici = (granularity: Intl.SegmenterOptions['granularity']) =>
  typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('tr', {granularity}) : null;

const karakterBol = bolumleyici('grapheme');
const kelimeBol = bolumleyici('word');
const cumleBol = bolumleyici('sentence');

function kelimeSay(metin: string) {
  if (!kelimeBol) return (metin.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu) ?? []).length;
  let sayi = 0;
  for (const parca of kelimeBol.segment(metin)) if (parca.isWordLike) sayi++;
  return sayi;
}

export const dilKarakterGruplari = ['Harfler', 'Rakamlar', 'Noktalama işaretleri', 'Simgeler ve diğer karakterler'] as const;

export function metinAnalizi(metin: string) {
  const yazi = metin.normalize('NFC');
  const parcalar = karakterBol
    ? Array.from(karakterBol.segment(yazi), ({segment}) => segment)
    : (yazi.match(/(?:\r\n|[^\p{M}]\p{M}*|\p{M})/gu) ?? []);
  const kelime = kelimeSay(yazi);
  const cumleler = cumleBol ? Array.from(cumleBol.segment(yazi), ({segment}) => segment) : yazi.split(/[.!?]+/);
  let bosluksuz = 0;
  const gruplar = dilKarakterGruplari.map(ad => ({ad, toplam: 0, dagilim: new Map<string, number>()}));
  for (const parca of parcalar) {
    if (/^\s+$/u.test(parca)) continue;
    bosluksuz++;
    const harf = /^\p{L}/u.test(parca);
    const grup = gruplar[harf ? 0 : /^\p{Nd}$/u.test(parca) ? 1 : /^\p{P}$/u.test(parca) ? 2 : 3];
    const deger = harf ? parca.toLocaleLowerCase('tr-TR') : parca;
    grup.toplam++;
    grup.dagilim.set(deger, (grup.dagilim.get(deger) ?? 0) + 1);
  }
  return {
    kelime, karakter: parcalar.length, bosluksuz,
    besVurus: parcalar.length / 5,
    cumle: cumleler.filter(cumle => /[\p{L}\p{N}]/u.test(cumle)).length,
    okumaSaniye: Math.ceil(kelime * 60 / 200),
    gruplar,
  };
}

export const kusDilineCevir = (metin: string) =>
  metin.normalize('NFC').replace(/[aeıioöuüâîûAEIİOÖUÜÂÎÛ]/gu, harf =>
    `${harf}g${harf.toLocaleLowerCase('tr-TR')}`);

const osmanliHarfleri = new Map(Object.entries({
  a: 'ا', â: 'آ', b: 'ب', c: 'ج', ç: 'چ', d: 'د', e: 'ه', f: 'ف', g: 'گ', ğ: 'غ',
  h: 'ه', ı: 'ی', i: 'ی', î: 'ی', j: 'ژ', k: 'ك', l: 'ل', m: 'م', n: 'ن',
  o: 'و', ö: 'و', p: 'پ', r: 'ر', s: 'س', ş: 'ش', t: 'ت', u: 'و', ü: 'و',
  û: 'و', v: 'و', y: 'ی', z: 'ز',
}));

// Osmanlı Türkçesine Giriş-I, s. 126: yerleşik yazımı verilen örnekler.
const ornekYazimlar = new Map(Object.entries({
  kitap: 'كتاب', kitâb: 'كتاب', mektup: 'مكتوب', mektûb: 'مكتوب', mektep: 'مكتب', mekteb: 'مكتب',
  kâtip: 'كاتب', kâtib: 'كاتب', ve: 'و',
}));

export function osmanliHarflerineAktar(metin: string) {
  return metin.normalize('NFC').replace(/\p{Script=Latin}+/gu, kelime => {
    const kucuk = kelime.toLocaleLowerCase('tr-TR');
    const ornek = ornekYazimlar.get(kucuk);
    if (ornek) return ornek;
    const ozgun = [...kelime];
    const harfler = [...kucuk];
    const ilkUnlu = harfler.find(harf => /[aeıioöuüâîû]/.test(harf));
    const kalin = /[aıouâû]/.test(ilkUnlu ?? '');
    return harfler.map((harf, i) => {
      if (harf === 'k' && kalin) return 'ق';
      if (i === 0 && harf === 'e') return 'ا';
      if (i === 0 && /[ıiîoöuüû]/.test(harf)) return 'ا' + osmanliHarfleri.get(harf);
      return osmanliHarfleri.get(harf) ?? ozgun[i] ?? harf;
    }).join('');
  });
}
