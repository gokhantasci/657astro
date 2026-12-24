// Adliye siteleri GitHub çalıştırıcılarının bağlantısını kabul etmiyor. Aynı taramayı sunucumuz
// birkaç dakikada bir yaptığından, yedek kopya kaynaklardan değil oradan alınır.
import { readFile, writeFile } from 'node:fs/promises';
import { kaynakKontrol } from './haber-tarama.mjs';
import { resmiAdres } from './personel-haberleri.mjs';

const KAYNAK = 'https://657.com.tr/_657-servis/veri/';
export const DOSYALAR = ['personel-kaynaklari', 'haberler', 'haber-akisi', 'duyuru-ozeti'];
const EN_FAZLA_YAS_MS = 60 * 60_000;

const kurumSayisi = k => Object.values(k ?? {}).reduce((n, v) => n + (Array.isArray(v) ? v.length : 0), 0);

const METIN = ['source', 'institution', 'date', 'createdAt', 'title', 'avatar', 'metricsAt', 'url', 'summary', 'media', 'institutionType'];
const SAYI = ['views', 'replies', 'likes', 'retweets'];
const https = u => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };

/** Yalnız bilinen alanları taşır; türü veya adresi uygunsuz tek kayıt bütün kopyayı reddettirir. */
export function haberTemizle(h) {
  const cikti = {};
  for (const [k, v] of Object.entries(h)) {
    if (METIN.includes(k) ? typeof v === 'string' : SAYI.includes(k) ? Number.isFinite(v)
      : k === 'personel' ? typeof v === 'boolean'
      : k === 'tags' && Array.isArray(v) && v.every(t => typeof t === 'string')) cikti[k] = v;
    else if ([...METIN, ...SAYI, 'personel', 'tags'].includes(k)) throw new Error(`alan türü beklenmiyor: ${k}`);
  }
  if (!cikti.title || !/^\d{4}-\d{2}-\d{2}/.test(cikti.date ?? '')) throw new Error('haber başlığı veya tarihi eksik');
  for (const k of ['url', 'avatar', 'media']) if (k in cikti && !https(cikti[k])) throw new Error(`güvensiz adres: ${k}`);
  if (!cikti.url || (cikti.source === 'Personel' && !resmiAdres(cikti.url, cikti.url))) throw new Error('resmî olmayan haber adresi');
  return cikti;
}

/** Eski, eksik veya birbiriyle uyuşmayan kopya yazılmaz; hata iletisi döner, sorun yoksa null. */
export function yedekSorunu(yeni, eski, simdi = Date.now()) {
  const { 'haber-akisi': akis, 'duyuru-ozeti': ozet, haberler, 'personel-kaynaklari': personel } = yeni;
  if (!Array.isArray(haberler) || !Array.isArray(akis?.haberler) || !Array.isArray(akis.kaynaklar)
    || !Array.isArray(ozet?.haberler)) return 'beklenen alanlar yok';
  const yas = simdi - Date.parse(akis.kontrolTarihi);
  if (!(yas >= -300_000 && yas <= EN_FAZLA_YAS_MS)) return `kopya güncel değil (${akis.kontrolTarihi})`;
  if (akis.kontrolTarihi !== ozet.kontrolTarihi) return 'özet ile tam dosya ayrı turlardan';
  if (Date.parse(akis.kontrolTarihi) <= Date.parse(eski['haber-akisi'].kontrolTarihi)) return 'depodaki kopya daha yeni';
  if (haberler.length < eski.haberler.length * 0.9 || akis.haberler.length !== haberler.length) return 'liste eksik';
  if (kurumSayisi(personel) < kurumSayisi(eski['personel-kaynaklari']) * 0.9) return 'kurum listesi eksik';
  const { adet, toplam } = kaynakKontrol(akis.kaynaklar, eski['haber-akisi'].kaynaklar);
  if (adet * 100 < toplam * 70) return `kaynak başarısı düşük (${adet}/${toplam})`;
  return null;
}

async function main() {
  const yol = ad => new URL(`../src/data/${ad}.json`, import.meta.url);
  const eski = {}, yeni = {};
  await Promise.all(DOSYALAR.map(async ad => {
    eski[ad] = JSON.parse(await readFile(yol(ad), 'utf8'));
    const r = await fetch(`${KAYNAK}${ad}.json`, { signal: AbortSignal.timeout(30_000), headers: { 'user-agent': '657-yedek/1.0' } });
    if (!r.ok) throw new Error(`${ad}: HTTP ${r.status}`);
    yeni[ad] = await r.json();
  }));
  const sorun = yedekSorunu(yeni, eski);
  if (sorun) throw new Error(sorun);
  const haberler = yeni.haberler.map(haberTemizle);
  const akis = { ...yeni['haber-akisi'], haberler: yeni['haber-akisi'].haberler.map(haberTemizle), xHaberleri: (yeni['haber-akisi'].xHaberleri ?? []).map(haberTemizle) };
  const ozet = { ...yeni['duyuru-ozeti'], haberler: yeni['duyuru-ozeti'].haberler.map(haberTemizle) };
  if (JSON.stringify(haberler) !== JSON.stringify(akis.haberler)) throw new Error('haber listeleri aynı değil');
  if (!akis.kaynaklar.every(k => https(k.url))) throw new Error('kaynak adresi güvensiz');
  const personel = yeni['personel-kaynaklari'];
  if (![...personel.dizinler, ...personel.kurumlar].every(k => resmiAdres(k.url, k.url))) throw new Error('resmî olmayan kurum adresi');
  await writeFile(yol('personel-kaynaklari'), JSON.stringify(personel, null, 1) + '\n');
  await writeFile(yol('haberler'), JSON.stringify(haberler, null, 1) + '\n');
  await writeFile(yol('haber-akisi'), JSON.stringify(akis, null, 1) + '\n');
  await writeFile(yol('duyuru-ozeti'), JSON.stringify(ozet) + '\n');
  console.log(`Sunucu kopyası yazıldı: ${yeni.haberler.length} haber, ${yeni['haber-akisi'].kontrolTarihi}`);
}

if (process.argv[1]?.endsWith('duyuru-yedegi-al.mjs')) await main().catch(e => { console.error(`Sunucu kopyası alınamadı: ${e.message}`); process.exit(1); });
