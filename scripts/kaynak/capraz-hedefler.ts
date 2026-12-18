/**
 * K-982 çapraz kıyas: motordaki her unvan/koşul için desteklenen dereceler ve kaynak eşlemesi.
 * Çıktı: artifacts/kaynak-onbellek/capraz/hedefler.json (git dışı).
 * Kaynak eşlemesi: standart kadrolar MAHEP kodunu kimliğinde taşır; memurlar.net'ten türeyenler slug'ı;
 * diğerleri maas-kaynak-envanteri.json ad eşleşmesiyle bulunur. Ad benzerliği oran eşleşmesi sayılmaz:
 * kıyas betiği her kaynak koşulunda bütün koşullarımızı dener ve kalem kalem farkı raporlar.
 */
import fs from 'node:fs';
import { memurMaas } from '../../src/lib/memur-maas.ts';
import { baslangicGirdi, maasKatsayilari, donem, parametreler, dereceler, secenekler } from '../../src/lib/maas-veri.ts';
import { ekUnvanVerisi } from '../../src/lib/unvan-ek-veri.ts';
import { normalize } from '../../src/lib/normalize.ts';

const oku = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8'));
const envanter = oku('src/data/maas-kaynak-envanteri.json').unvanlar as { ad: string; kaynaklar: { kaynak: string; kod: string }[] }[];
const mListe = oku('src/data/memurlar-unvan-listesi.json');
const anahtar = (s: string) => normalize(s).replace(/[^a-z0-9]+/g, ' ').trim();
const envAd = new Map(envanter.map(u => [anahtar(u.ad), u]));
const esAd = new Map<string, string>(); // bizim ad -> memurlar slug
for (const [mAd, bizimAd] of Object.entries(mListe.esAdlar ?? {})) {
  const s = mListe.unvanlar.find((u: any) => u.ad === mAd)?.slug;
  if (s) esAd.set(anahtar(String(bizimAd)), s);
}
const mSlugAd = new Map<string, string>(mListe.unvanlar.map((u: any) => [anahtar(u.ad), u.slug]));
const ekId = new Map(ekUnvanVerisi.unvanlar.map(u => [u.kod, u.id]));
const kat = maasKatsayilari(donem, 'maas');
const hedefler: any[] = [];
for (const u of secenekler.unvanlar) {
  const kural = parametreler.unvanKurallari?.[u.kod];
  const varyantlar = kural?.varyantlar ? Object.entries(kural.varyantlar).map(([id, v]: any) => ({ id, ad: v.ad, mezuniyet: v.mezuniyet })) : [{ id: '', ad: '', mezuniyet: kural?.mezuniyet }];
  const id = ekId.get(u.kod) ?? '';
  const e = envAd.get(anahtar(u.ad));
  const ozkan = id.startsWith('mahep-') ? id.slice(6) : e?.kaynaklar.find(k => k.kaynak === 'ozkan')?.kod ?? null;
  const memurlar = id.startsWith('memurlar-ayri-') ? id.slice(14) : id.startsWith('memurlar-') ? id.slice(9)
    : esAd.get(anahtar(u.ad)) ?? e?.kaynaklar.find(k => k.kaynak === 'memurlar')?.kod ?? mSlugAd.get(anahtar(u.ad)) ?? null;
  for (const v of varyantlar) {
    const destek: Record<string, number[]> = {};
    for (const mez of [1, 2] as const) {
      if (v.mezuniyet && v.mezuniyet !== mez) continue;
      const d: number[] = [];
      for (let n = 1; n <= 15; n++) {
        const r = memurMaas({ ...baslangicGirdi, unvan: u.kod, unvanKosulu: v.id || undefined, derece: `${n}/1`, mezuniyet: mez, ay: 12 }, kat, parametreler, dereceler);
        if (!r.eksik) d.push(n);
      }
      if (d.length) destek[mez] = d;
    }
    hedefler.push({ kod: u.kod, ad: u.ad, id, kosul: v.id, kosulAd: v.ad, destek, ozkan, memurlar });
  }
}
fs.mkdirSync('artifacts/kaynak-onbellek/capraz', { recursive: true });
fs.writeFileSync('artifacts/kaynak-onbellek/capraz/hedefler.json', JSON.stringify(hedefler, null, 1));
const say = (f: (h: any) => boolean) => new Set(hedefler.filter(f).map(h => h.kod)).size;
console.log({ unvan: secenekler.unvanlar.length, satir: hedefler.length, ozkanli: say(h => h.ozkan), memurlarli: say(h => h.memurlar), ikisiDeYok: say(h => !h.ozkan && !h.memurlar), desteksiz: hedefler.filter(h => !Object.keys(h.destek).length).length });
