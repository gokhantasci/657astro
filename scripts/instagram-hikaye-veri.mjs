// Instagram görselleri için sitedeki gerçek hesap motorundan veri üretir (vite SSR ile .ts kütüphaneleri yüklenir).
//   import { hikayeVerisi } from './instagram-hikaye-veri.mjs'     |     node scripts/instagram-hikaye-veri.mjs (JSON yazar)
import { createServer } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const oku = yol => JSON.parse(readFileSync(new URL('../src/data/' + yol, import.meta.url), 'utf8'));
const ayEkle = ({ yil, ay }, n) => { const i = yil * 12 + (ay - 1) + n; return { yil: Math.floor(i / 12), ay: (i % 12) + 1 }; };

// Beklenti gönderileri yalnız kartta görünen sayılar değişince yeniden paylaşılır. Anket bağlantısı, yayım tarihi,
// kur ve büyüme gibi alanlar imzaya girmez.
export const beklentiImzasi = v => v.ilkBeklenen
  ? JSON.stringify([v.ilkBeklenen.yil, v.ilkBeklenen.ay, v.ilkBeklenen.oran, ...[v.zam.memur, v.zam.ssk, v.zam.fark].map(n => n.toFixed(2))])
  : '';

export async function hikayeVerisi() {
  const vite = await createServer({
    root: fileURLToPath(new URL('../', import.meta.url)), configFile: false,
    server: { middlewareMode: true, watch: null, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom', logLevel: 'error',
  });
  try {
    const L = p => vite.ssrLoadModule('/src/lib/' + p);
    const { varsayilanMaasTahmini: tahmin, maasTahminVerisi } = await L('maas-tahmini-veri.ts');
    const { tahminKatsayilari, tahminVergiGirdisi } = await L('maas-tahmini.ts');
    const { memurMaas } = await L('memur-maas.ts');
    const { donem, parametreler, dereceler, maasKatsayilari } = await L('maas-veri.ts');
    const { unvanDonemleri } = await L('maas-yazilari.ts');

    // --- Enflasyon dönemi: resmî aylar + ortak beklenti ---
    const enf = oku('enflasyon.json'), bekler = oku('enflasyon-beklentileri.json').aylar, anketler = oku('enflasyon-anketleri.json');
    const aylar = enf.aylar.map(a => ({
      yil: a.yil, ay: a.ay, resmi: a.degisim != null, endeks: a.endeks,
      oran: a.degisim ?? bekler.find(b => b.yil === a.yil && b.ay === a.ay)?.degisim ?? null,
    }));
    const resmiler = aylar.filter(a => a.resmi), sonResmi = resmiler.at(-1);
    const v = {
      baslik: enf.baslik, aylar, ilkBeklenen: aylar.find(a => !a.resmi) ?? null,
      toplamResmi: sonResmi ? (sonResmi.endeks / enf.baz_endeks.deger - 1) * 100 : 0,
      zam: { memur: tahmin.kumulatifZam, ssk: tahmin.endeksArtisi, fark: tahmin.fark },
      sozlesme: { zam: enf.toplu_sozlesme.zam, sonraki: enf.sonraki_zam.zam },
      hedef: { yil: tahmin.hedefYil, ay: tahmin.hedefAy }, anket: anketler.tcmb?.donemEtiket ?? '',
    };

    // --- Bedelli askerlik: gösterge × memur aylık katsayısı ---
    v.bedelli = { mevcut: tahmin.mevcut.bedelli, yeni: tahmin.yeni.bedelli, oran: tahmin.kumulatifZam, gosterge: maasTahminVerisi.sabitler.yeni_bedelli_askerlik_gosterge };

    // --- Zabıt katibi: düşük ve kıdemli profil, beklenen zamlı net maaş ---
    const ilk = unvanDonemleri('zabit-katibi').find(d => d.yayin.donemId === donem.baslangic);
    const g = ilk.kayit.girdiler, k = maasKatsayilari(donem, 'maas');
    const tp = { ...parametreler, unvanKurallari: Object.fromEntries(Object.entries(parametreler.unvanKurallari).filter(([id]) => Number(id) === g.dusuk.unvan)) };
    const ds = dereceler.filter(d => [g.dusuk.derece, g.yuksek.derece].includes(d.derece));
    const yil = Number(donem.baslangic.slice(0, 4));
    const hesap = x => memurMaas(tahminVergiGirdisi(x, tahmin, yil), tahminKatsayilari(k, tahmin), tp, ds).net;
    const profil = x => `${x.derece} · ${x.hizmetYili} yıl hizmet`;
    v.zabit = { mevcutDusuk: ilk.kayit.dusuk, mevcutYuksek: ilk.kayit.yuksek, dusuk: hesap(g.dusuk), yuksek: hesap(g.yuksek), dusukProfil: profil(g.dusuk), yuksekProfil: profil(g.yuksek), oran: tahmin.kumulatifZam };

    // --- Kira artışı (TBK m.344): üst sınır = bir önceki ayın TÜFE 12 aylık ortalama değişimi ---
    const tuik = oku('tuik-endeks.json').aylar, son = tuik.at(-1);
    const sonrakiBek = bekler.find(b => { const s = ayEkle(son, 1); return b.yil === s.yil && b.ay === s.ay && b.degisim != null; });
    const resmiDonem = ayEkle(son, 1);
    v.kira = { donem: resmiDonem, oran: son.onIkiAyOrtalama, tahmini: false, resmiOnceki: null };
    if (sonrakiBek && tuik.length >= 23) {
      const seri = [...tuik.map(a => a.endeks), son.endeks * (1 + sonrakiBek.degisim / 100)];
      const ort = a => a.reduce((x, y) => x + y, 0) / a.length;
      v.kira = { donem: ayEkle(son, 2), oran: (ort(seri.slice(-12)) / ort(seri.slice(-24, -12)) - 1) * 100, tahmini: true, resmiOnceki: { donem: resmiDonem, oran: son.onIkiAyOrtalama } };
    }
    // --- Değişiklik imzaları (yeni veri geldi mi?) ---
    v.imza = {
      beklenti: beklentiImzasi(v),
      veri: sonResmi ? `${sonResmi.yil}-${sonResmi.ay}:${sonResmi.endeks}` : '',
      bedelli: `${tahmin.mevcut.bedelli}:${tahmin.yeni.bedelli}:${tahmin.kumulatifZam}`,
      kira: `${v.kira.donem.yil}-${v.kira.donem.ay}:${v.kira.oran.toFixed(4)}:${v.kira.tahmini}:${v.kira.resmiOnceki ? `${v.kira.resmiOnceki.donem.yil}-${v.kira.resmiOnceki.donem.ay}:${v.kira.resmiOnceki.oran.toFixed(4)}` : ''}`,
      zabit: `${v.zabit.mevcutDusuk}:${v.zabit.mevcutYuksek}:${v.zabit.dusuk}:${v.zabit.yuksek}:${v.zabit.oran}`,
    };
    return v;
  } finally { await vite.close(); }
}

if (process.argv[1]?.endsWith('instagram-hikaye-veri.mjs')) { console.log(JSON.stringify(await hikayeVerisi(), null, 1)); process.exit(0); }
