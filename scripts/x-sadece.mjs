// Bağımsız, hızlı X haberleri ve X kurum gönderileri toplayıcısı.
// Kurum HTML sayfalarını (adalet.gov.tr / personel) beklemeden sadece X beslemesini günceller.
//   node scripts/x-sadece.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { xHaberleriniTara, haberSec } from './x-haberler.mjs';
import { haberTekillestir } from '../src/lib/haber-kaynagi.ts';
import { personelEtiketle } from '../src/lib/personel-etiket.ts';

const HEDEF = new URL('../src/data/haberler.json', import.meta.url);
const AKIS = new URL('../src/data/haber-akisi.json', import.meta.url);
const X_KAYNAKLARI = new URL('../src/data/x-kaynaklari.json', import.meta.url);
const SAKLA_GUN = 365;
const SAKLA_KAYNAK_BASINA = 40;

async function main() {
  const sinirTarih = new Date(Date.now() - SAKLA_GUN * 864e5).toISOString().slice(0, 10);
  const oncekiListe = JSON.parse(await readFile(HEDEF, 'utf8'));
  const akis = JSON.parse(await readFile(AKIS, 'utf8'));
  const xKaynaklar = JSON.parse(await readFile(X_KAYNAKLARI, 'utf8'));
  if (!Array.isArray(xKaynaklar) || !xKaynaklar.length) {
    throw new Error('x-kaynaklari.json boş');
  }

  let xHaberleri = Array.isArray(akis.xHaberleri) ? akis.xHaberleri : [];
  const medya = xKaynaklar.filter((k) => k.grup === 'haber');
  const kurumlar = xKaynaklar.filter((k) => k.grup !== 'haber');

  let yeniMedya = [];
  if (medya.length) {
    const veri = await xHaberleriniTara({ onceki: xHaberleri, kaynaklar: medya, sinirTarih });
    yeniMedya = haberSec(veri.haberler, medya, sinirTarih);
    if (yeniMedya.length) xHaberleri = yeniMedya;
  }

  let yeniKurum = [];
  let kurumDurum = [];
  if (kurumlar.length) {
    const res = await xHaberleriniTara({ onceki: oncekiListe, kaynaklar: kurumlar, sinirTarih });
    yeniKurum = res.haberler;
    kurumDurum = res.durumlar;
  }

  // Kurum haberleri listesini yalnız X kayıtlarıyla birleştir; diğer kurum haberlerine dokunma.
  const digerHaberler = oncekiListe.filter((h) => !String(h?.source || '').startsWith('X · '));
  const birlesik = haberTekillestir(
    [...digerHaberler, ...yeniKurum].filter((h) => h && h.date >= sinirTarih),
  );
  const sayac = new Map();
  const liste = birlesik
    .filter((h) => {
      if (h.source === 'Personel') return true;
      const anahtar = h.source === 'BBK' ? `BBK:${h.institution}` : h.source;
      const n = (sayac.get(anahtar) ?? 0) + 1;
      sayac.set(anahtar, n);
      return n <= SAKLA_KAYNAK_BASINA;
    })
    .map((h) => {
      const { personel, tags } = personelEtiketle(h.title, h.source);
      return { ...h, ...(personel ? { personel: true } : {}), ...(tags.length ? { tags } : {}) };
    });

  // Mevcut kaynaklar dizisinde yalnız X kurum durumlarını güncelle.
  const kurumHarita = new Map(kurumDurum.map((d) => [d.kaynak, d]));
  const kaynaklar = Array.isArray(akis.kaynaklar)
    ? akis.kaynaklar.map((k) => kurumHarita.get(k.kaynak) || k)
    : kurumDurum;
  // kontrolTarihi tam kurum taramasının saatidir ve özet dosyasıyla eşleşir; yalnız X yenilenince değişmez.
  const xKontrolTarihi = new Date().toISOString();

  await writeFile(HEDEF, JSON.stringify(liste, null, 1) + '\n');
  await writeFile(AKIS, JSON.stringify({ ...akis, xKontrolTarihi, kaynaklar, haberler: liste, xHaberleri }, null, 1) + '\n');
  console.log(`X hızlı güncelleme: xHaberleri=${xHaberleri.length} (ilk=${xHaberleri[0]?.createdAt || '—'}), xKurum=${yeniKurum.length}`);
}

await main();
