/**
 * Markdown veya HTML metinden temiz kelime sayısını hesaplayıp
 * Türkçe ortalama okuma hızına (~200 kelime/dk) göre tahmini okuma süresini döndürür.
 */
export function tahminiOkumaSuresi(icerik: string): number {
  const temiz = icerik
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_>#~|-]/g, ' ')
    .trim();
  const kelimeler = temiz ? temiz.split(/\s+/).filter((w) => w.length > 0).length : 0;
  return Math.max(1, Math.ceil(kelimeler / 200));
}
