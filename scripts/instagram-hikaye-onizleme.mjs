// Hikâye/gönderi şablonlarını tüm temalarla örnek veriyle üretir; hiçbir şey göndermez.
//   node scripts/instagram-hikaye-onizleme.mjs <cikti-klasoru> [kapak.webp]
import { mkdirSync, writeFileSync } from 'node:fs';
import * as G from './instagram-gorsel.mjs';

const cikti = process.argv[2] || 'local-inceleme/ig-hikaye-onizleme', kapak = process.argv[3];
mkdirSync(cikti, { recursive: true });
const bugun = '2026-12-06';
const v = { hedef: { yil: 2027, ay: 1 }, bedelli: { oran: 18.6, mevcut: 335000, yeni: 397000, gosterge: 3600 }, kira: { oran: 33.2, donem: { yil: 2026, ay: 12 }, tahmini: false, resmiOnceki: { donem: { yil: 2026, ay: 11 }, oran: 34.1 } },
  zabit: { oran: 18.6, dusuk: 47850, yuksek: 61200, dusukProfil: 'Bekâr, 1 yıl hizmet', yuksekProfil: 'Evli, 2 çocuk, 15 yıl', mevcutDusuk: 41000, mevcutYuksek: 52000 } };
for (let i = 0; i < 6; i++) {
  process.env.IG_TEMA = String(i);   // temayı zorla (üretimde tema anahtardan rastgele seçilir)
  const isler = {
    'geri-sayim': () => G.geriSayimHikayesi({ baslik: 'KPSS Önlisans · Başvuru bitişi', kalan: 12, saat: '', tarih: '2026-12-18', bugun }),
    'enflasyon': () => G.enflasyonDuyuruHikayesi({ baslik: 'Kasım 2026 enflasyon verisi', kalan: 1, saat: '10:00', tarih: '2026-12-07', bugun }),
    'kira': () => G.kiraHikayesi(v, bugun),
    'haber-kapakli': () => G.haberHikayesi({ id: 'a' + i, baslik: '2026 CTE Sözleşmeli Personel Alımı Sonuçları: İl ve Komisyon Bazında Durum Tablosu', kategori: 'Personel', aciklama: "Ceza ve Tevkifevleri Genel Müdürlüğünün 5.766 pozisyonluk alımında 117 komisyonun 116'sında sonuç duyurusu tespit edildi.", tarih: bugun, kapak }),
    'haber-kapaksiz': () => G.haberHikayesi({ id: 'b' + i, baslik: 'HSK yargı çevresi duyurusunu yayımladı', kategori: 'HSK', aciklama: 'Yeni yargı çevresi düzenlemesi ve kadro değişiklikleri duyuruldu.', tarih: bugun }),
  };
  for (const [ad, f] of Object.entries(isler)) {
    if (ad === 'haber-kapakli' && !kapak) continue;
    writeFileSync(`${cikti}/${i}-${ad}.jpg`, await f());
  }
}
console.log('Önizlemeler:', cikti);
