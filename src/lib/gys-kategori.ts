// GYS sınav kategori ağacı: sihirbaz adımları, kararlı yol anahtarı ve derleme anı denetimi.
// Ağacın derinliği sabit değildir; bir düğümün seçilebilir çocuğu varsa sihirbaz yeni bir adım açar.
// Bağımlılıksızdır; tarayıcı betiği ve derleme aynı fonksiyonları kullanır.
import type { GysAgacDugum } from './gys-motor';

/** İçerik düğümleri (ders alanı, ünite) sınav seçimi değildir; soru havuzunu daraltır. */
export const ICERIK_TURLERI = new Set(['alan', 'unite']);

export const secilebilirMi = (d: GysAgacDugum) => !ICERIK_TURLERI.has(d.tur);
export const secilebilirCocuklar = (d: GysAgacDugum) => (d.cocuklar ?? []).filter(secilebilirMi);

const TUR_ETIKET: Record<string, string> = {
  kurum: 'Kurum',
  bakanlik: 'Bakanlık',
  genel_mudurluk: 'Genel müdürlük',
  sinav: 'Sınav türü',
  teskilat: 'Teşkilat',
  unvan: 'Unvan',
  alt_unvan: 'Alt unvan',
  donem: 'Sınav dönemi',
  grup: 'Sınav grubu',
};

/** Bir düğümün çocuklarından oluşan adımın adı. Karışık türlerde genel ad kullanılır. */
export function adimEtiketi(ust: GysAgacDugum): string {
  const turler = new Set(secilebilirCocuklar(ust).map((c) => c.tur));
  if (turler.size === 1) {
    const [tur] = turler;
    return TUR_ETIKET[tur] ?? 'Alt kategori';
  }
  return 'Alt kategori';
}

export function dugumBulKok(kok: GysAgacDugum, id: string): GysAgacDugum | undefined {
  if (kok.id === id) return kok;
  for (const c of kok.cocuklar ?? []) {
    const b = dugumBulKok(c, id);
    if (b) return b;
  }
  return undefined;
}

/** Kökten düğüme kadar olan yol (kök dahil). Bulunamazsa boş dizi. */
export function yolBul(kok: GysAgacDugum, id: string): GysAgacDugum[] {
  if (kok.id === id) return [kok];
  for (const c of kok.cocuklar ?? []) {
    const y = yolBul(c, id);
    if (y.length) return [kok, ...y];
  }
  return [];
}

/**
 * İstatistiklerin bağlandığı sınav düğümü: yoldaki son seçilebilir düğüm.
 * Bir ünite bağlantısıyla gelinse bile kayıt üst unvana yazılır; ünite başına ayrı istatistik oluşmaz.
 */
export function kapsamDugumu(kok: GysAgacDugum, id: string): GysAgacDugum {
  const yol = yolBul(kok, id);
  for (let i = yol.length - 1; i >= 0; i--) if (secilebilirMi(yol[i])) return yol[i];
  return kok;
}

/** Kararlı kategori kimliklerinden oluşan tam yol anahtarı; ad değişikliği geçmişi bozmaz. */
export function yolAnahtari(kok: GysAgacDugum, id: string): string {
  const k = kapsamDugumu(kok, id);
  return yolBul(kok, k.id)
    .map((d) => d.id)
    .join('/');
}

/** Sihirbaz için seçilen yol: kökten sonraki seçilebilir düğümlerin kimlikleri. */
export function sihirbazYolu(kok: GysAgacDugum, id: string): string[] {
  return yolBul(kok, kapsamDugumu(kok, id).id)
    .slice(1)
    .map((d) => d.id);
}

/** Derleme anı denetimi: yinelenen/eksik kimlik, boş ad ve döngü. Hata listesi boşsa ağaç geçerlidir. */
export function agaciDogrula(kok: GysAgacDugum): string[] {
  const hatalar: string[] = [];
  const kimlikler = new Set<string>();
  const yigin = new Set<GysAgacDugum>();
  (function gez(d: GysAgacDugum, yol: string) {
    if (yigin.has(d)) {
      hatalar.push(`Döngü: ${yol}`);
      return;
    }
    if (!d.id || !/^[a-z0-9][a-z0-9-]*$/.test(d.id)) hatalar.push(`Geçersiz kimlik: "${d.id}" (${yol})`);
    else if (kimlikler.has(d.id)) hatalar.push(`Yinelenen kimlik: ${d.id}`);
    kimlikler.add(d.id);
    if (!d.ad?.trim()) hatalar.push(`Adsız düğüm: ${d.id}`);
    yigin.add(d);
    for (const c of d.cocuklar ?? []) gez(c, `${yol}/${c.id}`);
    yigin.delete(d);
  })(kok, kok.id);
  return hatalar;
}

/** Uzlaştırmacı profili sadece kendi doğrulanmış alan havuzunu kullanır. */
export const UZLASTIRMACI_PROFIL_ID = 'uzlastirmaci-sinavi';

export function calismaKonuGruplari(unvan: GysAgacDugum) {
  return (unvan.cocuklar ?? []).filter((d) => d.tur === 'alan').map((grup) => {
    const ortak = grup.id === `${unvan.id}-ortak`;
    return { tur: ortak ? 'ortak' : 'alan', ad: ortak ? 'Ortak konular' : unvan.id === UZLASTIRMACI_PROFIL_ID ? 'Uzlaştırma dersleri' : 'Göreve özel konular', grup };
  });
}

/** Eski oturumun kayıtlarını silmeden seçilen sınava yabancı oturumu gizler. */
export function kapsamaGoreOturumMu(kok: GysAgacDugum, secilenId: string, kayitId: string): boolean {
  const secilen = kapsamDugumu(kok, secilenId).id;
  const kayit = kapsamDugumu(kok, kayitId).id;
  return (secilen !== UZLASTIRMACI_PROFIL_ID && kayit !== UZLASTIRMACI_PROFIL_ID) || secilen === kayit;
}
