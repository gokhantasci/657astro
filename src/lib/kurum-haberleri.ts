import { DUYURULAR, X_KAYNAK, xKaynagiMi, kaynakEslesir } from './haber-kaynagi';
import guncel from '../data/haberler.json' with {type:'json'};
import hskArsiv from '../data/hsk-arsiv.json' with {type:'json'};
import {yayinDisi} from './yayin-filtresi';
import { personelEtiketle } from './personel-etiket';

export interface KurumHaberi {
  source: string;
  date: string;
  createdAt?: string;
  title: string;
  url: string;
  institution?: string;
  institutionType?: string;
  summary?: string;
  media?: string;
  avatar?: string;
  views?: number;
  replies?: number;
  likes?: number;
  retweets?: number;
  metricsAt?: string;
  personel: boolean;
  tags: string[];
}

// HSK geçmişi (2010'dan) hsk-arsiv.json'da durur (scripts/hsk-arsiv-doldur.mjs); güncel kayıt aynı başlıkta arşivin üstüne yazar.
const raw = [...hskArsiv, ...guncel] as typeof guncel;

export const kurumHaberleri: KurumHaberi[] = [
  ...new Map(
    raw
      .filter((h) => h.source === 'Personel' || !yayinDisi(h.title))
      .map((h) => {
        const meta = personelEtiketle(h.title, h.source);
        const kayit: KurumHaberi = {
          ...h,
          personel: meta.personel,
          tags: meta.tags,
        };
        const tekillikAnahtari = h.source === 'Personel'
          ? h.url
          : `${h.source}\u0000${h.institution ?? ''}\u0000${h.url}`;
        return [tekillikAnahtari, kayit] as const;
      }),
  ).values(),
].sort((a, b) => b.date.localeCompare(a.date));

export { X_KAYNAK, xKaynagiMi } from './haber-kaynagi';
export const haberKaynakGrubu = (s: string) => (xKaynagiMi(s) ? X_KAYNAK : s);
export const haberKaynaklari = [...new Set(kurumHaberleri.map((h) => haberKaynakGrubu(h.source)))];
export const kaynakSlug = (s: string) => haberKaynakGrubu(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, '-');
export const HABER_SAYFA_BOYU = 30;
export const haberArsivYolu = (kaynak = '', sayfa = 1) => `/kurum-haberleri/${kaynak ? kaynakSlug(kaynak) + '/' : ''}${sayfa > 1 ? sayfa + '/' : ''}`;
export const haberArsivleri = ['', DUYURULAR, ...haberKaynaklari].flatMap((kaynak) => {
  const rows = kurumHaberleri.filter(h => kaynakEslesir(kaynak, h.source, h.personel));
  const toplam = Math.max(1, Math.ceil(rows.length / HABER_SAYFA_BOYU));
  return Array.from({ length: toplam }, (_, i) => ({
    kaynak,
    sayfa: i + 1,
    toplam,
    adet: rows.length,
    haberler: rows.slice(i * HABER_SAYFA_BOYU, (i + 1) * HABER_SAYFA_BOYU),
    path: haberArsivYolu(kaynak, i + 1),
  }));
});
