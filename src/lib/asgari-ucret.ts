import veri from '../data/asgari-ucret-donemleri.json' with { type: 'json' };

// Bugün yürürlükteki asgari ücret: sitedeki tek kaynak asgari-ucret-donemleri.json.
// Katsayı dönemlerindeki asgari_ucret o dönemin değeridir; güncel hesapta kullanılmaz.
const bugun = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
export const guncelAsgari = veri.donemler.filter((d) => d.yururluk <= bugun).sort((a, b) => a.yururluk.localeCompare(b.yururluk)).at(-1)!;
