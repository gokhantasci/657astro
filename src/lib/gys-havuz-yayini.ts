import { createHash } from 'node:crypto';
import { dugumSorulari, resmiDenemePlani, type GysAgacDugum, type GysSoru } from './gys-motor';
import { gysKok, gysSorular } from './gys-yayin';

export const gysHavuzJson = JSON.stringify(gysSorular);
export const gysHavuzSurumu = createHash('sha256').update(gysHavuzJson).update(JSON.stringify(gysKok)).digest('hex').slice(0, 12);

export const gysSoruParcalari = new Map<string, GysSoru[]>();
for (const soru of gysSorular) {
  if (!gysSoruParcalari.has(soru.kanun)) gysSoruParcalari.set(soru.kanun, []);
  gysSoruParcalari.get(soru.kanun)!.push(soru);
}

export const gysSoruKimlikleri = Object.fromEntries(gysSorular.map((s) => [s.id, s.kanun]));
/** Soru → mevzuat bölümü: konu başına ilerleme, soru metni indirilmeden sayılır. */
export const gysSoruBolumleri = Object.fromEntries(gysSorular.map((s) => [s.id, s.bolum]));
export const gysBaslangicParcalari = new Map<string, GysSoru[]>();

export interface GysKapsamOzeti {
  adet: number;
  dersler: string[];
  baslangicCesitleri?: number;
  deneme?: { adet: number; tam: boolean; eksikler: { ad: string; secilen: number; kota: number }[] };
}

/** Soru metni olmadan sihirbazı, müfredatı ve resmî kota özetini açar. */
function gysKapsamOzetleri(): Record<string, GysKapsamOzeti> {
  const ozet: Record<string, GysKapsamOzeti> = {};
  function tara(dugum: GysAgacDugum) {
    const sorular = dugumSorulari(dugum, gysSorular);
    const dersler = [...new Set(sorular.map((s) => s.kanun))];
    const plan = dugum.sinavSoruSayisi ? resmiDenemePlani(dugum, sorular) : undefined;
    ozet[dugum.id] = { adet: sorular.length, dersler, ...(plan && { deneme: {
      adet: plan.sorular.length,
      tam: plan.tam,
      eksikler: plan.tabakalar.filter((t) => t.secilen < t.kota).map(({ ad, secilen, kota }) => ({ ad, secilen, kota })),
    } }) };
    // Başlangıç seçkisi yalnızca üst dallar ve sınav profilleri için üretilir (Pages 2,2 GB sınırı);
    // alt ünite/alan düğümleri gerektiğinde ders paketlerini (/veri/gys-havuz/ders-*.json) yükler.
    const baslangicUygun = ['kok', 'kurum', 'sinav', 'unvan'].includes(dugum.tur) || Boolean(dugum.sinavSoruSayisi);
    const adet = baslangicUygun ? Math.min(30, sorular.length) : 0;
    if (adet) {
      const cesit = Math.min(3, Math.floor(sorular.length / adet));
      for (let sira = 0; sira < cesit; sira++) {
        const kesir = (sira + 0.5) / cesit;
        const secim = Array.from({ length: adet }, (_, i) => sorular[Math.floor((i + kesir) * sorular.length / adet)]);
        gysBaslangicParcalari.set(`${dugum.id}-${sira}`, secim);
      }
      ozet[dugum.id].baslangicCesitleri = cesit;
    }
    dugum.cocuklar?.forEach(tara);
  }
  tara(gysKok);
  return ozet;
}

export const gysKapsamOzeti = gysKapsamOzetleri();
