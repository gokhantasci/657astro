import {z} from 'zod';
import raw from '../data/kesif-tazminati.json' with {type:'json'};
import gecmis from '../data/katsayi-gecmisi.json' with {type:'json'};
import {ayarlar} from './settings';
import type {Donem} from './kesif-tazminati';

const donem = z.object({baslangic:z.iso.date(),bitis:z.iso.date(),aylik:z.number().positive()});
export const kesif = z.object({
  kaynak:z.url(), yururluk:z.iso.date(), damgaBinde:z.object({yil:z.number().int(),oran:z.number().positive()}),
  enYuksekAylikGostergesi:z.number().int().positive(),
  gorevler:z.array(z.object({id:z.string(),ad:z.string(),gosterge:z.number().int().positive()})).min(1),
  eskiKatsayilar:z.object({kaynak:z.url(),donemler:z.array(donem).min(1)}),
}).parse(raw);

// 2010-2016 bu aracın kendi kaydından; sonrası sitenin ortak katsayı kayıtlarından okunur.
export const kesifDonemleri: (Donem & {kaynak:string})[] = [
  ...kesif.eskiKatsayilar.donemler.map(d=>({...d,kaynak:kesif.eskiKatsayilar.kaynak})),
  ...gecmis.filter(d=>!ayarlar.donemler.some(x=>x.baslangic===d.baslangic)).map(d=>({baslangic:d.baslangic,bitis:d.bitis,aylik:d.aylik,kaynak:d.kaynak})),
  ...ayarlar.donemler.map(d=>({baslangic:d.baslangic,bitis:d.bitis,aylik:d.memur_maas_aylik_katsayi,kaynak:d.kaynak})),
].sort((a,b)=>a.baslangic.localeCompare(b.baslangic));

/** Damga vergisi oranı yalnız doğrulanan yıl ve sonrası için uygulanır. */
export const damgaBinde = (baslangic:string) => Number(baslangic.slice(0,4)) >= kesif.damgaBinde.yil ? kesif.damgaBinde.oran : null;
