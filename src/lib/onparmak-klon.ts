// Kişinin tuş hızları ve hata alışkanlığıyla yazan klon: yarışta hayalet, düelloda bot.
import type { DuzenTelemetri } from './onparmak-telemetri';

export type Klon = { zaman: number[]; hatali: Set<number> };

/**
 * `zaman[i]`: klonun hedefteki i. harfi yazdığı an (ms). Ritim kişiden gelir; genel tempo,
 * süre dolduğunda dakikada `wpm` doğru kelime çıkacak biçimde ölçeklenir.
 */
export function klonKur(hedef: string, tel: DuzenTelemetri | null | undefined, wpm: number, sureSn: number, rastgele = Math.random): Klon {
  const tuslar = tel?.tuslar ?? {};
  const olculen = Object.values(tuslar).map((t) => t.emaMs).filter((ms) => ms > 0);
  const ortalama = olculen.length ? olculen.reduce((a, b) => a + b, 0) / olculen.length : 200;
  const geriSilme = tel?.backspace?.emaMs || ortalama;
  const zaman: number[] = [];
  const hatali = new Set<number>();
  let t = 0, kelime = 0, onceki = '';
  for (const harf of hedef) {
    const ch = harf.toLocaleLowerCase('tr-TR');
    const tus = tuslar[ch];
    let ms = tel?.ikililer?.[onceki + ch]?.emaMs || tus?.emaMs || (ch === ' ' ? ortalama * 0.8 : ortalama);
    ms *= 0.75 + rastgele() * 0.6;
    // Her hata tekrarlanmaz: kişinin o tuştaki oranının bir bölümü kadar yanılır, çoğunu düzeltir.
    const oran = tus && tus.dogru + tus.hata >= 10 ? tus.hata / (tus.dogru + tus.hata) : 0.02;
    if (ch !== ' ' && rastgele() < Math.min(0.25, oran * 0.7)) {
      if (rastgele() < 0.75) ms = ms * 2 + geriSilme;
      else hatali.add(kelime);
    }
    t += ms;
    zaman.push(t);
    if (ch === ' ') kelime++;
    onceki = ch;
  }
  const istenen = Math.max(1, Math.round((wpm * sureSn) / 60));
  let dogru = 0, k = 0, bitis = t;
  for (let i = 0; i < hedef.length; i++) {
    if (hedef[i] !== ' ') continue;
    if (!hatali.has(k++) && ++dogru === istenen) { bitis = zaman[i]; break; }
  }
  const carpan = (sureSn * 1000 - 50) / Math.max(1, bitis);
  return { zaman: zaman.map((z) => z * carpan), hatali };
}

type GecmisKaydi = { tur?: string; sure: number; dogru: number; gecenSn?: number };

/** Kişinin en iyi beş denemesinin dakikadaki doğru kelime ortalaması; kayıt yoksa 20. */
export function kisiHizi(storage: Pick<Storage, 'getItem'>): number {
  try {
    const hizlar = (JSON.parse(storage.getItem('657:onparmak:gecmis') || '[]') as GecmisKaydi[])
      .filter((r) => r.sure >= 30 && r.dogru > 0 && r.tur !== 'ders' && r.tur !== 'oyun' && r.tur !== 'deneme')
      .map((r) => (r.dogru * 60) / Math.max(30, r.gecenSn || r.sure))
      .sort((a, b) => b - a)
      .slice(0, 5);
    return hizlar.length ? hizlar.reduce((a, b) => a + b, 0) / hizlar.length : 20;
  } catch {
    return 20;
  }
}

/** Verilen anda klonun yazdığı harf sayısı. */
export function klonHarf(klon: Klon, ms: number): number {
  let bas = 0, son = klon.zaman.length;
  while (bas < son) {
    const orta = (bas + son) >> 1;
    if (klon.zaman[orta] <= ms) bas = orta + 1;
    else son = orta;
  }
  return bas;
}

/** İlk `harf` karakterde tamamlanan doğru kelime sayısı. */
export function klonDogru(klon: Klon, hedef: string, harf: number): number {
  let dogru = 0, k = 0;
  for (let i = 0; i < harf; i++) if (hedef[i] === ' ' && !klon.hatali.has(k++)) dogru++;
  return dogru;
}
