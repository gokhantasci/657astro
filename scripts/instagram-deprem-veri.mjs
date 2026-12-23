// Sabah hikâyesinin verisi: son 24 saatte AFAD kayıtlarına göre deprem sayısı, en büyük deprem ve en hareketli beş il.
// Veri eski, boş veya bozuksa hata verir; o gün yanlış hikâye çıkmaz.
import { readFileSync } from 'node:fs';
export const DEPREM_KAYNAK = 'https://657.com.tr/_657-servis/veri/api/deprem?kaynak=afad&saat=24';
const norm = (s) => String(s || '').toLocaleLowerCase('tr-TR').trim();
const parca = (d, o) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', ...o }).format(d);
const saat = (d) => parca(d, { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
const iller = new Map(JSON.parse(readFileSync(new URL('../src/data/turkiye-iller.json', import.meta.url), 'utf8')).map((i) => [norm(i.ad), i.ad]));

// Deniz kayıtlarında AFAD uzun ad verir: "Ege Denizi, Midilli Adası (Lesvos) - [43.64 km] Dikili (İzmir)"
const yerAdi = (k) => {
  const [ana, ek] = String(k.yer || k.il || '').split(/\s+-\s+(?=\[)/);
  return ek ? ana.replace(/\s*\([^)]*\)/g, '').trim() : ana.trim();
};

export function depremVerisi(d, simdi = new Date()) {
  const yas = (simdi - Date.parse(d?.guncelleme)) / 36e5;
  if (d?.kaynak !== 'AFAD' || !(yas > -0.25 && yas <= 1)) throw new Error('Deprem verisi güncel değil: ' + d?.guncelleme);
  const gorulen = new Set();
  const liste = (d.kayitlar || []).filter((k) => {
    const t = Date.parse(k.tarih);
    return Number.isFinite(k.buyukluk) && k.buyukluk > 0 && t <= +simdi + 6e4 && +simdi - t <= 24 * 36e5 && !gorulen.has(k.id) && gorulen.add(k.id);
  });
  if (!liste.length || simdi - Math.max(...liste.map((k) => Date.parse(k.tarih))) > 6 * 36e5) throw new Error('Deprem listesi boş veya son kayıtlar eksik');
  const b = liste.reduce((a, k) => (k.buyukluk > a.buyukluk ? k : a));
  const say = new Map();
  for (const k of liste) { const il = iller.get(norm(k.il)); if (il) say.set(il, (say.get(il) || 0) + 1); }
  const an = new Date(b.tarih);
  return {
    gun: new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(simdi),
    tarihYazi: parca(simdi, { day: 'numeric', month: 'long', weekday: 'long' }), saat: saat(new Date(d.guncelleme)),
    toplam: liste.length, ucUstu: liste.filter((k) => k.buyukluk >= 3).length,
    enBuyuk: { buyukluk: b.buyukluk, yer: yerAdi(b), zaman: `${parca(an, { day: 'numeric', month: 'long' })}, saat ${saat(an)}`, derinlik: Number.isFinite(b.derinlik) ? b.derinlik : null },
    iller: [...say].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0], 'tr')).slice(0, 5).map(([ad, adet]) => ({ ad, adet })),
  };
}
