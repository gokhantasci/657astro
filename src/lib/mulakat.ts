import { z } from 'zod';
import raw from '../data/mulakat.json' with { type: 'json' };
import {onayliOneriler} from './onayli-oneriler';
import sorunluRaw from '../data/mulakat-sorunlu.json' with { type: 'json' };

// Kayıtlar WordPress'teki "Hatırlatma Kartı" yazılarından alındı; her soru eski kök adresinde yayımlanır: /<slug>/
// mulakat: aynı zamanda "Mülakat Soruları" kategorisinde olan kartlar.
const soruSchema = z.object({
  slug: z.string().min(1).refine(s => !/[\s/?#%]/.test(s), 'Adreste boşluk, /, ?, # ya da % olamaz.'),
  soru: z.string().min(1),
  cevap: z.string().min(1),
  tarih: z.iso.date(),
  mulakat: z.boolean(),
  kaynak:z.string().optional(),
  // Çoktan seçmeli testte doğru şık(lar): yalnızca ad / sayı / terim. Tam cümle `cevap` açıklama olarak kalır.
  kisa:z.array(z.string().min(1)).optional(),
});
export type Soru = z.infer<typeof soruSchema>;

export const sorular: Soru[] = z.array(soruSchema).superRefine((list, ctx) => {
  const seen = new Set<string>();
  list.forEach((s, i) => {
    if (seen.has(s.slug)) ctx.addIssue({ code: 'custom', message: `Yinelenen adres: ${s.slug}`, path: [i, 'slug'] });
    seen.add(s.slug);
  });
}).parse([...onayliOneriler.filter(o=>o.tur==='mulakat').map(o=>({slug:o.slug,soru:o.baslik,cevap:o.aciklama,tarih:o.tarih,mulakat:true,kaynak:o.kaynak})),...raw]);
const testDisiSluglar = new Set((sorunluRaw as { slug: string }[]).map((x) => x.slug));
/** İçerik doğrulaması tamamlanmamış kayıtlar GYS testine girmez; ana sitede düzeltme izlenebilirliği korunur. */
export const testSorular = sorular.filter((s) => !testDisiSluglar.has(s.slug));

const soruMetni = (s: Soru) => s.soru.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** Aynı soru birden çok adreste yayımlanmış olabilir. Test ve kitapçıkta bir kez sorulur: önce mülakat kaydı, sonra cevabı daha açıklayıcı olan seçilir. */
export const tekilTestSorulari = [...Map.groupBy(testSorular, soruMetni).values()].map((grup) =>
  grup.reduce((a, b) => (Number(b.mulakat) - Number(a.mulakat) || b.cevap.length - a.cevap.length) > 0 ? b : a));

export const SAYFA_BOYU = 100;
export const sayfaSayisi = Math.ceil(sorular.length / SAYFA_BOYU);
export const sayfa = (n: number) => sorular.slice((n - 1) * SAYFA_BOYU, n * SAYFA_BOYU);
export const sayfaHref = (n: number) => (n === 1 ? '/cikmis-mulakat-sorulari/' : `/cikmis-mulakat-sorulari/sayfa/${n}/`);

export const soruHref = (s: Soru) => `/${s.slug}/`;
export const kisaCevap = (s: string, n = 155) => {
  const tek = s.replace(/\s+/g, ' ').trim();
  if (tek.length <= n) return tek;
  const kes = tek.lastIndexOf(' ', n);
  return `${tek.slice(0, kes > 60 ? kes : n)}…`;
};

// Kaynak sırasındaki önceki ve sonraki sorular.
export function komsuSorular(s: Soru, adet = 3) {
  const i = sorular.findIndex(x => x.slug === s.slug);
  return { onceki: sorular[i - 1], sonraki: sorular[i + 1], yakin: sorular.slice(Math.max(0, i - adet), i).concat(sorular.slice(i + 1, i + 1 + adet)) };
}
