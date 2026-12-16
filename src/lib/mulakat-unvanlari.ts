import type { Soru } from './mulakat';

export interface MulakatUnvani {
  id: string;
  ad: string;
  kisaAd: string;
  desenler: RegExp[];
}

/** Eski soru masterındaki 11 Adalet Bakanlığı profiliyle aynı, kalıcı URL kimlikleri. */
export const mulakatUnvanlari: MulakatUnvani[] = [
  { id: 'yazi-isleri-muduru', ad: 'Yazı İşleri Müdürü', kisaAd: 'Yazı İşleri Müdürü', desenler: [/yazı işleri|kalem hizmet|esas kayd|karar kayd|tevzi|müzekkere|duruşma tutanağı/i] },
  { id: 'zabit-katibi', ad: 'Zabıt Kâtibi', kisaAd: 'Zabıt Kâtibi', desenler: [/zabıt kâtib|zabıt katib|klavye|duruşma tutanağı|uyap.*kâtip|uyap.*katip/i] },
  { id: 'memur-merkez', ad: 'Memur (Merkez Teşkilat)', kisaAd: 'Memur', desenler: [/merkez teşkilat|genel müdürlük|bakanlık birim|memur.*görev/i] },
  { id: 'mubasir', ad: 'Mübaşir', kisaAd: 'Mübaşir', desenler: [/mübaşir|mubasir|duruşma salon|salona çağır|çağrı kâğıdı/i] },
  { id: 'adli-destek-muduru', ad: 'Adli Destek ve Mağdur Hizmetleri Müdürü', kisaAd: 'Adli Destek Müdürü', desenler: [/adli destek|mağdur hizmet|çocuk koruma|çocuk teslim|6284|şönim|koruyucu ve destekleyici/i] },
  { id: 'adli-destek-mudur-yardimcisi', ad: 'Adli Destek ve Mağdur Hizmetleri Müdür Yardımcısı', kisaAd: 'Adli Destek Müdür Yrd.', desenler: [/adli destek|mağdur hizmet|çocuk koruma|çocuk teslim|6284|şönim|koruyucu ve destekleyici/i] },
  { id: 'idari-isler-muduru', ad: 'İdari İşler Müdürü', kisaAd: 'İdari İşler Müdürü', desenler: [/idari işler|satın alma|taşınır|harcırah|kamu ihale|ihale sözleşme|ön mali kontrol|bütçe/i] },
  { id: 'sube-muduru-merkez', ad: 'Şube Müdürü (Merkez Teşkilat)', kisaAd: 'Şube Müdürü', desenler: [/şube müdür|merkez teşkilat|stratejik plan|yönetici.*sorumluluk/i] },
  { id: 'sef-merkez', ad: 'Şef (Merkez Teşkilat)', kisaAd: 'Şef (Merkez)', desenler: [/şef.*merkez|merkez teşkilat|personel yönet|iş bölümü/i] },
  { id: 'bilgi-islem-muduru-tasra', ad: 'Bilgi İşlem Müdürü (Taşra)', kisaAd: 'Bilgi İşlem Müdürü', desenler: [/bilgi işlem|bilişim|siber|bilgi güvenli|donanım|yazılım|veri tabanı|elektronik imza|uyap/i] },
  { id: 'sef-bilgi-islem-tasra', ad: 'Şef (Bilgi İşlem) (Taşra)', kisaAd: 'Şef (Bilgi İşlem)', desenler: [/bilgi işlem|bilişim|siber|bilgi güvenli|donanım|yazılım|veri tabanı|elektronik imza|uyap/i] },
  { id: 'infaz-koruma-memuru', ad: 'İnfaz ve Koruma Memuru (İKM)', kisaAd: 'İKM', desenler: [/infaz.*koruma|ceza.*infaz.*kurum|5275|hükümlü|tutuklu|cezaevi|koğuş|\bcte\b/i] },
];

const tumKimlikler = mulakatUnvanlari.map((u) => u.id);

/**
 * Açıkça bir göreve özgü olan soruları ilgili ünvanlara bağlar. Herhangi bir
 * görev deseni taşımayan genel kültür ve ortak mevzuat soruları bütün ünvanlarda görünür.
 */
export function soruUnvanlari(soru: Pick<Soru, 'soru' | 'cevap' | 'kaynak'>): string[] {
  const metin = `${soru.soru} ${soru.cevap} ${soru.kaynak ?? ''}`;
  const eslesen = mulakatUnvanlari.filter((u) => u.desenler.some((desen) => desen.test(metin))).map((u) => u.id);
  return eslesen.length ? eslesen : tumKimlikler;
}

export function mulakatUnvaniBul(id?: string): MulakatUnvani | undefined {
  return mulakatUnvanlari.find((u) => u.id === id);
}
