import saatler from '../data/yazi-saatleri.json';

type Yazi = { id: string; data: { date: Date } };
const SAAT = saatler as Record<string, string>;
const gun = (d: Date | string) => new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });

/** Yazının yayın anı; saati bilinmiyorsa kaydındaki gün. Geriye tarihli yazıda günü değiştirmez. */
export function yayinAni(y: Yazi): Date {
  const an = SAAT[y.id];
  return an && gun(an) === gun(y.data.date) ? new Date(an) : y.data.date;
}

/** Yeniden eskiye: önce gün, aynı günde yayın saati. Alfabe yalnız saat de aynıysa devreye girer. */
export function yeniOnce(a: Yazi, b: Yazi): number {
  return +b.data.date - +a.data.date
    || (SAAT[b.id] ?? '9').localeCompare(SAAT[a.id] ?? '9')
    || a.id.localeCompare(b.id, 'tr');
}
