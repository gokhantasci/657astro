/**
 * Hız testinde harfleri kelime kelime karşılaştırır. Bir harfin ya da kelimenin atlanması,
 * sonrasında doğru yazılan her şeyi yanlış saydırmaz.
 */

/** `yazilan[i]` harfinin yerinde olması gereken harf ve ait olduğu hedef kelime. */
export function beklenenHarf(hedef: string, yazilan: string, i: number): { harf: string; kelime: string } {
  const onceki = yazilan.slice(0, i);
  const kelimeNo = (onceki.trimStart().match(/\s+/g) ?? []).length;
  const yer = i - (onceki.search(/\S*$/));
  const kelimeler = hedef.split(/\s+/);
  const kelime = kelimeler[kelimeNo] ?? '';
  return { harf: kelime[yer] ?? (kelimeNo < kelimeler.length - 1 && yer === kelime.length ? ' ' : ''), kelime };
}

/** İki kelimede sırası bozulmadan eşleşen harf sayısı. */
function ortakHarf(a: string, b: string): number {
  let satir = new Array<number>(b.length + 1).fill(0);
  for (const h of a) {
    const yeni = [0];
    for (let j = 0; j < b.length; j++) yeni.push(b[j] === h ? satir[j] + 1 : Math.max(satir[j + 1], yeni[j]));
    satir = yeni;
  }
  // Yarısından azı tutuyorsa başka bir kelime yazılmıştır; rastlantı harfler doğru sayılmaz.
  return satir[b.length] * 2 > b.length ? satir[b.length] : 0;
}

/** Doğru yazılan harf ve boşlukların sayısı. */
export function dogruVurusSay(hedefMetin: string, yazilanMetin: string): number {
  const hedef = hedefMetin.split(/\s+/).filter(Boolean);
  const yazilan = yazilanMetin.split(/\s+/).filter(Boolean);
  const sonBosluk = /\s$/.test(yazilanMetin);
  let dogru = 0;
  let h = 0;
  for (let y = 0; y < yazilan.length && h < hedef.length; y++) {
    const kelime = yazilan[y];
    if (kelime !== hedef[h]) {
      const tutar = (hi: number, yi: number) =>
        hedef[hi] === yazilan[yi] && (yi + 1 >= yazilan.length ? hedef[hi].length > 3 : hedef[hi + 1] === yazilan[yi + 1]
          || yi + 2 >= yazilan.length && hedef[hi + 1]?.startsWith(yazilan[yi + 1]));
      let atlanan = 0;
      let fazla = 0;
      for (let k = 1; k <= 12 && !atlanan && !fazla; k++) {
        if (tutar(h + k, y)) atlanan = k;
        else if (y + k < yazilan.length && tutar(h, y + k)) fazla = k;
      }
      h += atlanan;
      if (fazla) {
        y += fazla - 1;
        continue;
      }
    }
    dogru += kelime === hedef[h] ? kelime.length : ortakHarf(hedef[h], kelime);
    if (y < yazilan.length - 1 || sonBosluk) dogru++;
    h++;
  }
  return dogru;
}
