export const X_KAYNAK = 'X';
export const xKaynagiMi = (s: string) => s === X_KAYNAK || s.startsWith('X · ');

export const DUYURULAR = 'Duyurular';
export function kaynakEslesir(filtre: string, kaynak: string, personel?: boolean) {
  if (filtre === DUYURULAR) return !xKaynagiMi(kaynak);
  if (filtre === X_KAYNAK) return xKaynagiMi(kaynak);
  if (!filtre) return !xKaynagiMi(kaynak);
  return filtre === kaynak || (filtre === 'Personel' && !!personel);
}

const baslikNorm = (s: string) => String(s || '').toLocaleLowerCase('tr-TR').replace(/[“”"'’‘]/g, '').replace(/\s+/g, ' ').trim();
const kaynakOnceligi = (s: string) => (s === 'Bakanlık' ? 0 : s === 'Basın' ? 2 : 1);

export function haberTekillikAnahtari(h: { source: string; title: string; url: string; institution?: string }) {
  if (xKaynagiMi(h.source)) return `x\0${h.url}`;
  if (h.source === 'Personel' || h.source === 'BBK') {
    return `inst\0${baslikNorm(h.institution ?? '')}\0${baslikNorm(h.title)}`;
  }
  return `t\0${baslikNorm(h.title)}`;
}

export function haberTekillestir<T extends { source: string; title: string; url: string; date: string; createdAt?: string; ilkGorulme?: string; institution?: string }>(liste: T[]): T[] {
  const sirali = [...liste].sort((a, b) =>
    b.date.localeCompare(a.date) ||
    (b.createdAt ?? b.ilkGorulme ?? '').localeCompare(a.createdAt ?? a.ilkGorulme ?? '') ||
    kaynakOnceligi(a.source) - kaynakOnceligi(b.source) ||
    (a.institution ?? a.source).localeCompare(b.institution ?? b.source, 'tr') ||
    a.url.localeCompare(b.url),
  );
  const tekil = new Map<string, T>();
  for (const h of sirali) {
    const k = haberTekillikAnahtari(h);
    if (!tekil.has(k)) tekil.set(k, h);
  }
  return [...tekil.values()];
}
