import { rastgeleTamSayilar } from './rastgele.ts';

export const GUN_MS = 86400000;
export function tarihOku(metin: string) {
  const d = new Date(metin + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(metin) || metin.startsWith('0000') ||
      !Number.isFinite(+d) || d.toISOString().slice(0, 10) !== metin) {
    throw new RangeError('Geçerli bir tarih girin.');
  }
  return d;
}

function aySonunaUyarla(d: Date, ay: number) {
  const hedef = new Date(d);
  hedef.setUTCMonth(d.getUTCMonth() + ay, 1);
  const son = new Date(hedef);
  son.setUTCMonth(son.getUTCMonth() + 1, 0);
  hedef.setUTCDate(Math.min(son.getUTCDate(), d.getUTCDate()));
  return hedef;
}

export function takvimFarki(ilk: string, son: string) {
  const [erken, gec] = [tarihOku(ilk), tarihOku(son)].sort((a, b) => +a - +b);
  let aylar = (gec.getUTCFullYear() - erken.getUTCFullYear()) * 12 + gec.getUTCMonth() - erken.getUTCMonth();
  if (aySonunaUyarla(erken, aylar) > gec) aylar--;
  return {
    yil: Math.floor(aylar / 12), ay: aylar % 12,
    gun: (+gec - +aySonunaUyarla(erken, aylar)) / GUN_MS,
    toplamGun: (+gec - +erken) / GUN_MS,
  };
}

const romaDegerleri = [
  [1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],
  [40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I'],
] as const;
function romaYaz(sayi: number) {
  let sonuc = '';
  for (const [deger, harf] of romaDegerleri) {
    sonuc += harf.repeat(Math.floor(sayi / deger));
    sayi %= deger;
  }
  return sonuc;
}

export function romaDonustur(girdi: string) {
  const metin = girdi.trim().normalize('NFKC').toUpperCase();
  if (/^\d+$/.test(metin)) {
    const sayi = Number(metin);
    if (sayi >= 1 && sayi <= 3999) return romaYaz(sayi);
    throw new RangeError('1 ile 3.999 arasında bir tam sayı girin.');
  }
  if (!/^[IVXLCDM]{1,15}$/.test(metin)) throw new RangeError('Geçerli bir Roma rakamı girin.');
  let kalan = metin;
  let sayi = 0;
  for (const [deger, harf] of romaDegerleri) {
    while (kalan.startsWith(harf)) {
      sayi += deger;
      kalan = kalan.slice(harf.length);
    }
  }
  if (kalan || sayi > 3999 || romaYaz(sayi) !== metin) {
    throw new RangeError('Standart Roma yazımını kullanın. Örneğin dört için IV yazın.');
  }
  return String(sayi);
}

export const klimaBolgeleri = {
  Akdeniz: 445, 'Doğu Anadolu': 308, Ege: 423, 'Güneydoğu Anadolu': 462,
  'İç Anadolu': 346, Karadeniz: 385, Marmara: 385,
} as const;

export function klimaKapasitesi(bolge: keyof typeof klimaBolgeleri, alan: number, kisi: number) {
  const katsayi = klimaBolgeleri[bolge];
  if (!Object.hasOwn(klimaBolgeleri, bolge) || !Number.isFinite(alan) || alan <= 0 ||
      !Number.isSafeInteger(kisi) || kisi < 0) throw new RangeError('Geçerli bir bölge, alan ve kişi sayısı girin.');
  return {alanYuku: alan * katsayi, kisiYuku: kisi * 600};
}

export const parolaKumeleri = [
  {id: 'kucuk', ad: 'Küçük harfler', karakterler: 'abcdefghijklmnopqrstuvwxyz'},
  {id: 'buyuk', ad: 'Büyük harfler', karakterler: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'},
  {id: 'rakam', ad: 'Rakamlar', karakterler: '0123456789'},
  {id: 'simge', ad: 'Simgeler', karakterler: '!@#$%^&*()_+-=[]{}:;,.?'},
] as const;

export function parolaUret(uzunluk: number, secimler: string[]) {
  if (!Number.isSafeInteger(uzunluk) || uzunluk < 4 || uzunluk > 128) {
    throw new RangeError('Uzunluk 4 ile 128 karakter arasında olmalı.');
  }
  const kumeler = parolaKumeleri.filter(k => secimler.includes(k.id)).map(k => k.karakterler);
  if (kumeler.length === 0) throw new RangeError('En az bir karakter grubu seçin.');
  const havuz = kumeler.join('');
  const karakterler = kumeler.map(k => k[rastgeleTamSayilar(0, k.length - 1, 1, false)[0]]);
  if (uzunluk > karakterler.length) {
    karakterler.push(...rastgeleTamSayilar(0, havuz.length - 1, uzunluk - karakterler.length, false).map(i => havuz[i]));
  }
  return rastgeleTamSayilar(0, karakterler.length - 1, karakterler.length, true).map(i => karakterler[i]).join('');
}

export function cekilisYap(metin: string, asil: number, yedek: number) {
  const katilimcilar = metin.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  if (katilimcilar.length < 1) throw new RangeError('Her satıra bir katılımcı yazın.');
  if (!Number.isSafeInteger(asil) || asil < 1 || !Number.isSafeInteger(yedek) || yedek < 0 ||
      asil + yedek > Math.min(1000, katilimcilar.length)) {
    throw new RangeError('Asıl ve yedek toplamı katılımcı sayısını veya 1.000 kişiyi aşamaz.');
  }
  const secilen = rastgeleTamSayilar(0, katilimcilar.length - 1, asil + yedek, true)
    .map(i => ({sira: i + 1, ad: katilimcilar[i]}));
  return {asil: secilen.slice(0, asil), yedek: secilen.slice(asil), toplam: katilimcilar.length};
}

// Yaygın 18–45 yaş çizelgesinin 1–12 ay sütunları.
const cinCizelgesi = [
  'KEKEEEEEEEEE','EKEKKEEEEEKK','KEKEEEEEEKEE','EKKKKKKKKKKK',
  'KEEKEKKEKKKK','EEKEEKEKEEEK','EKEEKEEKKKKK','KEEKKEKEEEEE',
  'EKEKKEKEKKKK','KEKEKKEEEEKE','EKEKKKEEEEKK','KEKKEEEEEKKK',
  'EKKKKKKKKKEE','EKEKKKKKKKKE','EKEKKKKKKKKE','KEKEKKKEKKKE',
  'EKEKKKKKKKEE','EEKEKKKEKKEE','KEEKEKKKEEEE','EKEEKEKEKEKE',
  'KEKEEKEKEKEK','EKEEEKKEKEKK','KEKEKEEKEKEK','EKEKEKEEKEKE',
  'KEKEKEKEEKEK','EKEKEKEKEEEE','EEKEEEKEKEKK','KEEKKKEKEKEE',
];
function ayTakvimi(d: Date) {
  const parts = new Intl.DateTimeFormat('en-u-ca-chinese-nu-latn', {year:'numeric', month:'numeric', timeZone:'UTC'}).formatToParts(d);
  const ay = parts.find(p => p.type === 'month')?.value ?? '';
  const yil = Number(parts.find(p => String(p.type) === 'relatedYear')?.value);
  const numara = Number.parseInt(ay, 10);
  if (!Number.isInteger(yil) || !(numara >= 1 && numara <= 12)) {
    throw new RangeError('Bu tarayıcı Çin ay takvimi dönüşümünü desteklemiyor.');
  }
  return {yil, ay:numara, artikAy: ay.endsWith('bis')};
}

export function cinTakvimiYorumu(dogum: string, referans: string) {
  const ilk = tarihOku(dogum), son = tarihOku(referans);
  if (ilk >= son) throw new RangeError('Gebelik başlangıcı doğum tarihinden sonra olmalı.');
  const dogumAy = ayTakvimi(ilk), baslangicAy = ayTakvimi(son);
  const yas = baslangicAy.yil - dogumAy.yil + 1;
  const satir = cinCizelgesi[yas - 18];
  if (!satir) throw new RangeError('Çizelge Çin ay takvimine göre 18–45 yaş arasını kapsar.');
  return {yorum: satir[baslangicAy.ay - 1] === 'K' ? 'Kız' : 'Erkek', yas, ...baslangicAy};
}

export function rusTakvimiYorumu(anne: string, baba: string, referans: string) {
  const son = tarihOku(referans);
  function donguGunu(dogum: string, yil: number) {
    const ilk = tarihOku(dogum);
    if (ilk >= son) throw new RangeError('Son adet tarihi iki doğum tarihinden de sonra olmalı.');
    const tamYil = takvimFarki(dogum, referans).yil;
    return (+son - +aySonunaUyarla(ilk, Math.floor(tamYil / yil) * yil * 12)) / GUN_MS;
  }
  const anneGun = donguGunu(anne,3), babaGun = donguGunu(baba,4);
  return {anneGun, babaGun, yorum: anneGun === babaGun ? 'Eşit sonuç' : anneGun < babaGun ? 'Kız' : 'Erkek'};
}
