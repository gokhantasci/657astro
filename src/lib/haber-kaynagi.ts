export const X_KAYNAK = 'X';
export const xKaynagiMi = (s: string) => s === X_KAYNAK || s.startsWith('X · ');

export const DUYURULAR = 'Duyurular';
export function kaynakEslesir(filtre: string, kaynak: string, personel?: boolean) {
  if (filtre === DUYURULAR) return !xKaynagiMi(kaynak);
  if (filtre === X_KAYNAK) return xKaynagiMi(kaynak);
  if (!filtre) return !xKaynagiMi(kaynak);
  return filtre === kaynak || (filtre === 'Personel' && !!personel);
}
