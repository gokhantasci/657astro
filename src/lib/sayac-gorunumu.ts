const UC_GUN_MS = 72 * 60 * 60 * 1000;

/** Tarih sırasındaki listeden en yakın olayın 72 saatlik kümesini seçer. */
export function gosterilecekSayaclar<T extends { an: number }>(liste: readonly T[], simdi: number): T[] {
  const etkin = liste.filter(sayac => sayac.an > simdi);
  const ilk = etkin[0];
  return ilk ? etkin.filter(sayac => sayac.an - ilk.an <= UC_GUN_MS) : [];
}
