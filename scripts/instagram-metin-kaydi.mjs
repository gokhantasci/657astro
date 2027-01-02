// Yayımlanan her akış gönderisinin açıklamasını saklar; X (@657comtr) düz yazı paylaşımı bu dosyayı okur.
import { readFileSync, writeFileSync } from 'node:fs';

const DOSYA = new URL('../src/data/instagram-metinleri.json', import.meta.url);

export function metinKaydet(mediaId, metin) {
  if (!metin) return;
  try {
    const liste = JSON.parse(readFileSync(DOSYA, 'utf8'));
    liste.push({ id: String(mediaId), an: new Date().toISOString(), metin });
    writeFileSync(DOSYA, JSON.stringify(liste.slice(-200), null, 1) + '\n');
  } catch (e) { console.warn(`UYARI: gönderi açıklaması kaydedilemedi: ${e.message}`); }   // paylaşımı bozmaz
}
