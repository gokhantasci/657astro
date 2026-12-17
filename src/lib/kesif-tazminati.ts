// Keşif yol tazminatı (3717 sayılı Kanun m.2): gösterge × memur aylık katsayısı, her keşif ve icra işlemi için.
export interface Donem { baslangic: string; bitis: string; aylik: number }

const kurus = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;

export function kesifTazminati(gosterge: number, aylik: number, adet: number, enYuksekGosterge: number, damgaBinde: number | null) {
  const birim = kurus(gosterge * aylik);
  const toplam = kurus(birim * adet);
  // Aylık tavan: en yüksek Devlet memuru aylığının (ek gösterge dahil) iki katı.
  const tavan = kurus(2 * enYuksekGosterge * aylik);
  const brut = Math.min(toplam, tavan);
  const damga = damgaBinde === null ? null : kurus(brut * damgaBinde / 1000);
  return { birim, toplam, tavan, brut, tavanAsildi: toplam > tavan, damga, net: damga === null ? null : kurus(brut - damga) };
}
