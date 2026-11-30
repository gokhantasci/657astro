import { z } from 'astro/zod';
import ham from '../data/seo-strateji.json';

const rakipSchema = z.object({
  ad: z.string().min(2),
  alanAdi: z.string().min(2),
  gucluYon: z.string().min(5),
  zayifYon: z.string().min(5),
});

const dikeySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  ad: z.string().min(3),
  hedefAnahtarlar: z.array(z.string().min(2)).min(1).max(3),
  anaRakipler: z.array(rakipSchema).min(1),
  farkimiz: z.array(z.string().min(5)).min(1),
  seoOncelikleri: z.array(z.string().min(5)).min(1),
});

const hizmetSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  ad: z.string().min(3),
  yol: z.string().min(1),
  anahtarKelimeler: z.array(z.string().min(2)).min(1).max(3),
  rakipler: z.array(z.string().min(2)).min(1),
  farkimiz: z.string().min(5),
});

const stratejiSchema = z.object({
  surum: z.string().min(4),
  kural: z.string().min(5),
  siteGeneli: z.object({
    anaHedefler: z.array(z.string().min(2)).min(1).max(3),
    konuKümeleri: z.array(z.string().min(5)).min(3),
  }),
  dikeyler: z.array(dikeySchema).min(5),
  hizmetler: z.array(hizmetSchema).min(10),
});

export type SeoStrateji = z.infer<typeof stratejiSchema>;
export type SeoHizmet = z.infer<typeof hizmetSchema>;
export type SeoDikey = z.infer<typeof dikeySchema>;

export const seoStrateji: SeoStrateji = stratejiSchema.parse(ham);

const hizmetByYol = new Map(
  seoStrateji.hizmetler.map((h) => [h.yol.replace(/\/$/, '') || '/', h]),
);
const hizmetById = new Map(seoStrateji.hizmetler.map((h) => [h.id, h]));

export function hizmetAnahtarKelimeleri(idOrPath: string): string[] {
  const byId = hizmetById.get(idOrPath);
  if (byId) return byId.anahtarKelimeler;
  const norm = idOrPath.replace(/\/$/, '') || '/';
  return hizmetByYol.get(norm)?.anahtarKelimeler ?? seoStrateji.siteGeneli.anaHedefler;
}

export function hizmetKaydi(idOrPath: string): SeoHizmet | undefined {
  return hizmetById.get(idOrPath) ?? hizmetByYol.get(idOrPath.replace(/\/$/, '') || '/');
}
