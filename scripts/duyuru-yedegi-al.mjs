// Adliye siteleri GitHub çalıştırıcılarının bağlantısını kabul etmiyor. Aynı taramayı sunucumuz
// birkaç dakikada bir yaptığından, yedek kopya kaynaklardan değil oradan alınır.
import { readFile, writeFile } from 'node:fs/promises';
import { kaynakKontrol } from './haber-tarama.mjs';

const KAYNAK = 'https://657.com.tr/_657-servis/veri/';
export const DOSYALAR = ['personel-kaynaklari', 'haberler', 'haber-akisi', 'duyuru-ozeti'];
const EN_FAZLA_YAS_MS = 60 * 60_000;

const kurumSayisi = k => Object.values(k ?? {}).reduce((n, v) => n + (Array.isArray(v) ? v.length : 0), 0);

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
  const eski = {}, yeni = {}, ham = {};
  await Promise.all(DOSYALAR.map(async ad => {
    eski[ad] = JSON.parse(await readFile(yol(ad), 'utf8'));
    const r = await fetch(`${KAYNAK}${ad}.json`, { signal: AbortSignal.timeout(30_000), headers: { 'user-agent': '657-yedek/1.0' } });
    if (!r.ok) throw new Error(`${ad}: HTTP ${r.status}`);
    ham[ad] = await r.text();
    yeni[ad] = JSON.parse(ham[ad]);
  }));
  const sorun = yedekSorunu(yeni, eski);
  if (sorun) throw new Error(sorun);
  for (const ad of DOSYALAR) await writeFile(yol(ad), ham[ad]);
  console.log(`Sunucu kopyası yazıldı: ${yeni.haberler.length} haber, ${yeni['haber-akisi'].kontrolTarihi}`);
}

if (process.argv[1]?.endsWith('duyuru-yedegi-al.mjs')) await main().catch(e => { console.error(`Sunucu kopyası alınamadı: ${e.message}`); process.exit(1); });
