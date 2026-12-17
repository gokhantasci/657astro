// Seçilen konulardan deneme kurma: sorular konuların sınavdaki ağırlığına (kota) göre dağıtılır.
// Ekranda çözme ve basılı kitapçık aynı dağılımı kullanır.
import { guvenliRastgele, karistir, type GysSoru } from './gys-motor';

export interface DagilimKonusu {
  id: string;
  ad: string;
  /** Sınavdaki soru sayısı; bilinmiyorsa 1 sayılır. */
  kota: number;
  sorular: GysSoru[];
}
export interface DagilimSonucu {
  sorular: GysSoru[];
  konular: { id: string; ad: string; adet: number }[];
}

/**
 * Önce her konunun payı bulunur (en büyük kalan yöntemi), sonra eksik kalan yerler diğer konulardan tamamlanır.
 * Aynı soru iki konuda geçse de bir kez seçilir.
 */
export function konulardanSec(konular: readonly DagilimKonusu[], adet: number, rng: () => number = guvenliRastgele): DagilimSonucu {
  const dolu = konular.filter((k) => k.sorular.length);
  const secilen = new Map<string, { soru: GysSoru; konu: number }>();
  const toplam = dolu.reduce((t, k) => t + Math.max(1, k.kota), 0);
  if (!dolu.length || adet < 1) return { sorular: [], konular: [] };
  const hak = dolu.map((k) => (Math.max(1, k.kota) * adet) / toplam);
  const yer = hak.map(Math.floor);
  let eksik = adet - yer.reduce((a, b) => a + b, 0);
  for (const i of karistir(dolu.map((_, i) => i), rng).sort((a, b) => (hak[b] % 1) - (hak[a] % 1))) {
    if (eksik <= 0) break;
    yer[i]++;
    eksik--;
  }
  const kuyruk = dolu.map((k) => karistir(k.sorular, rng));
  kuyruk.forEach((liste, konu) => {
    for (const soru of liste) {
      if (!yer[konu]) break;
      if (secilen.has(soru.id)) continue;
      secilen.set(soru.id, { soru, konu });
      yer[konu]--;
    }
  });
  for (let konu = 0; konu < kuyruk.length && secilen.size < adet; konu++) {
    for (const soru of kuyruk[konu]) {
      if (secilen.size >= adet) break;
      if (!secilen.has(soru.id)) secilen.set(soru.id, { soru, konu });
    }
  }
  const sonuc = [...secilen.values()];
  return {
    sorular: sonuc.map((x) => x.soru),
    konular: dolu
      .map((k, konu) => ({ id: k.id, ad: k.ad, adet: sonuc.filter((x) => x.konu === konu).length }))
      .filter((k) => k.adet),
  };
}
