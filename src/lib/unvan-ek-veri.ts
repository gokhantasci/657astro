import {z} from 'zod';
import raw from '../data/unvan-ek-kurallari.json' with {type:'json'};
import standart from '../data/standart-kadro-kurallari.json' with {type:'json'};
import memurlarEk from '../data/memurlar-ek-kurallari.json' with {type:'json'};
import memurlarAyri from '../data/memurlar-ayri-kurallari.json' with {type:'json'};
import ayriRejim from '../data/ayri-rejim.json' with {type:'json'};
import type {MaasParametreleri} from './memur-maas';
const katsayi=z.number().nonnegative();
const aile=z.object({dereceler:z.record(z.string().regex(/^[1-9]\d?$/),z.object({ekGosterge:katsayi,yanOdeme:katsayi,ozelHizmet:katsayi,ekOdeme:katsayi,denetim:katsayi.optional(),makamGorev:katsayi.optional(),temsil:katsayi.optional(),temsilNominal:katsayi.optional(),tazminatPrimGostergesi:katsayi.optional(),fazlaMesai:katsayi.optional(),tayin:katsayi.optional(),ekTazminat:katsayi.optional(),netEkOdeme:z.boolean().optional(),saglik209:katsayi.optional(),saglik209Sendika:katsayi.optional(),universite:katsayi.optional(),egitimOgretim:katsayi.optional(),yuksekogretim:katsayi.optional(),ekKalemler:z.array(z.object({ad:z.string().min(1),gosterge:katsayi.optional(),kistasOrani:katsayi.optional(),vergili:z.boolean().optional(),yalnizDamga:z.boolean().optional(),prim:z.boolean().optional()}).refine(k=>(k.gosterge===undefined)!==(k.kistasOrani===undefined),'Ek kalem gösterge ya da kıstas oranından yalnız birini taşır.')).optional(),aylikYok:z.boolean().optional(),primGosterge:katsayi.optional(),primTaban:z.boolean().optional(),yalniz5510:z.boolean().optional()})),adalet:z.boolean(),mezuniyet:z.union([z.literal(1),z.literal(2)]),aciklama:z.string().optional()});
const varyant=z.object({id:z.string().min(1),ad:z.string().min(1),aile:z.string().min(1)});
export const ekUnvanVerisi=z.object({kaynak:z.url(),gozlemTarihi:z.iso.date(),aileler:z.record(z.string(),aile),unvanlar:z.array(z.object({id:z.string(),ad:z.string(),kod:z.number().int().positive(),aile:z.string(),eskiProfil:z.boolean().optional(),uyari:z.string().optional(),varyantlar:z.array(varyant).optional(),dusuk:z.object({derece:z.string(),hizmetYili:z.number().nonnegative(),mezuniyet:z.union([z.literal(1),z.literal(2)])})}))}).parse({...raw,aileler:{...raw.aileler,...standart.aileler,...memurlarEk.aileler,...memurlarAyri.aileler,...ayriRejim.aileler},unvanlar:[...raw.unvanlar,...standart.unvanlar,...memurlarEk.unvanlar,...memurlarAyri.unvanlar,...ayriRejim.unvanlar]});
if(new Set(ekUnvanVerisi.unvanlar.map(u=>u.kod)).size!==ekUnvanVerisi.unvanlar.length)throw new Error('Yinelenen ek unvan kodu.');
export const unvanKurallari:NonNullable<MaasParametreleri['unvanKurallari']>=Object.fromEntries(ekUnvanVerisi.unvanlar.map(u=>{
 const oku=(id:string)=>{const a=ekUnvanVerisi.aileler[id];if(!a)throw new Error('Eksik unvan kuralı: '+id);return a;};
 if(u.varyantlar&&new Set(u.varyantlar.map(v=>v.id)).size!==u.varyantlar.length)throw new Error('Yinelenen unvan koşulu: '+u.ad);
 return [u.kod,{...oku(u.aile),...(u.eskiProfil?{legacyDefault:true}:{}),...(u.varyantlar?{varyantlar:Object.fromEntries(u.varyantlar.map(v=>[v.id,{...oku(v.aile),ad:v.ad}]))}:{})}];
}));
/** 2802 m.102/a kıstas aylığın gösterge karşılığı; yıl için kayıt yoksa kıstas kullanan unvanlar hesaplanmaz. */
export const kistasGostergeleri:Record<string,number>=z.record(z.string().regex(/^20\d\d$/),z.number().positive()).parse(ayriRejim.kistasGostergeleri);
