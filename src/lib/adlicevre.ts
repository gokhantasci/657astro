import { z } from 'zod';
import kaynak from '../data/adli-teskilat.json' with { type: 'json' };
import eski from '../data/adlicevre-eski.json' with { type: 'json' };
import hamDegisiklikler from '../data/adli-teskilat-degisiklikleri.json' with {type:'json'};
import {gun} from './bicim';
import ozelCevreler from '../data/adli-ozel-cevreler.json' with {type:'json'};
import hamBekleyenKararlar from '../data/adli-teskilat-bekleyen-kararlar.json' with {type:'json'};
import {idariIlBilgisi} from './idari-yargi';

// Adli çevre sayfaları src/data/adli-teskilat.json'dan derlemede üretilir. Dosya, WordPress'te All Import'a verilen
// teskilat_guncel.json ile aynı biçimdedir; yeni sürümü bu dosyanın yerine koymak sayfaları günceller.
// Metin, All Import şablonunun karşılığıdır (bkz. metin()). Bilinçli düzeltmeler:
//  - "Ağır Ceza Merkezli adliyelerdedir" → "adliyelerdendir", "Adliyesi'nin" → "Adliyesinin", "yada" → "ya da", "bir çok" → "birçok".
//  - "Teşkilat Kurulmadı" kaydında "X Adliyesi adında bu zamana kadar..." anlatımı, yer adıyla kurulan düz cümleye çevrildi.
//  - "Faal Değil" kayıtlarına diğer durumlardaki yetkili adliye cümlesi eklendi.
//  - İl, eski JS şablonundaki gibi metne ve bilgi tablosuna eklendi.
const DURUMLAR = ['Faal', 'Birleştirildi', 'Teşkilat Kurulmadı', 'Faal Değil'] as const;
const kayitSchema = z.object({
  il: z.string().min(1), mahal: z.string().min(1), bolge: z.string(), teskilat: z.enum(['ACM', 'Mülhakat', '']),
  durum: z.enum(DURUMLAR), bagli_adliye: z.string(), bagli_acm: z.string(), bagli_bam: z.string(),
  cbs_var: z.enum(['0', '1', '']), en_yakin_acm: z.string(),
}).superRefine((k, ctx) => {
  if (k.durum !== 'Faal' && !k.bagli_adliye) ctx.addIssue({ code: 'custom', message: `${k.mahal}: ${k.durum} kayıtta bagli_adliye boş olamaz.` });
});
export type AdliKaynak = z.infer<typeof kayitSchema>;
const degisiklikler=hamDegisiklikler as {mahal?:string;il?:string;tarih:string;kararTarihi?:string;karar:string;kaynak:string;alanlar:Partial<AdliKaynak>;notu?:string;teyit?:string}[];
const bugun=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
// Faaliyet tarihi gelen karar bekleyenlerden düşer; aynı gün adli-teskilat-degisiklikleri.json kaydı devreye girer.
export const bekleyenKararlar=hamBekleyenKararlar.filter(k=>k.faaliyetTarihi>bugun);
export const adliyeFaaliyetiBekleniyor = (k: Pick<AdliKaynak, 'il' | 'mahal'>) =>
  bekleyenKararlar.find(karar => karar.il === k.il && karar.mahal === k.mahal);
const ilgili=(d:typeof degisiklikler[number],k:Pick<AdliKaynak,'mahal'|'il'>)=>(d.mahal===k.mahal||Boolean(d.il&&d.il===k.il))&&d.tarih<=bugun;
const kayitlar = z.array(kayitSchema).min(1).parse(kaynak.map(k=>degisiklikler.filter(d=>ilgili(d,k)).sort((a,b)=>a.tarih.localeCompare(b.tarih)).reduce((r,d)=>({...r,...d.alanlar}),k)));
const eskiSchema = z.object({
  aciklama: z.string(),
  yonlendir: z.record(z.string().regex(/^[a-z0-9-]+$/), z.string().regex(/^[a-z0-9-]+$/)),
  arsiv: z.array(z.object({ slug: z.string().regex(/^[a-z0-9-]+$/), baslik: z.string().min(1), icerik: z.string(), ozet: z.string(), tarih: z.iso.date() })),
});
const eskiVeri = eskiSchema.parse(eski);

// WordPress sanitize_title karşılığı; aynı başlık ikinci kez gelirse "-2" eklenir (WordPress'teki gibi).
const TR: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const adliSlug = (t: string) => t.toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, c => TR[c])
  .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const b = (s: string) => `<strong>${esc(s)}</strong>`;
// Bulunma eki: Adana'da, Tarsus'ta, Kadıköy'de, Ürgüp'te.
const unluler = 'aıoueiöü';
export function bulunma(ad: string) {
  const k = ad.toLocaleLowerCase('tr-TR');
  const son = [...k].reverse().find(c => unluler.includes(c)) ?? 'a';
  const sert = 'fstkçşhp'.includes(k.at(-1)!);
  return `${ad}'${sert ? 't' : 'd'}${'aıou'.includes(son) ? 'a' : 'e'}`;
}

function metin(k: AdliKaynak) {
  const m = k.mahal, yetkili = k.durum === 'Faal' ? m : k.bagli_adliye;
  const faaliyetBekleniyor = adliyeFaaliyetiBekleniyor(k);
  // İl merkezinde "(Adana)" gibi tekrar yazılmaz.
  const il = m === k.il ? '' : ` (${esc(k.il)})`;
  const p: string[] = [];
  for (const karar of bekleyenKararlar.filter(karar => karar.il === k.il && karar.etkilenenMahaller.includes(k.mahal))) {
    const kaynaklar = karar.kararlar.map(({ no, kaynak }) => `<a href="${esc(kaynak)}">${esc(no)} sayılı HSK kararı</a>`).join(', ');
    p.push(`<strong>Uygulaması beklenen kararlar.</strong> ${esc(karar.ozet)} <strong>Faaliyet tarihi:</strong> ${gun(karar.faaliyetTarihi)}. Kaynak: ${kaynaklar}.`);
  }
  for(const o of ozelCevreler.filter(o=>o.mahal===k.mahal||o.il===k.il))p.push(`<strong>${esc(o.mahkeme)} mahkemesi özel yargı çevresi:</strong> ${esc(o.cevre)}. Uygulama: ${esc(o.uygulama)}. <a href="${esc(o.kaynak)}">${esc(o.karar)} sayılı HSK kararı</a>.`);
  for(const d of degisiklikler.filter(d=>ilgili(d,k)))p.push(`${gun(d.kararTarihi??d.tarih)} tarihli ${esc(d.karar)} sayılı HSK kararı bu kayda işlenmiştir. <a href="${esc(d.kaynak)}">Resmî karar</a>.${d.notu?' '+esc(d.notu):''}${d.teyit?' <a href="'+esc(d.teyit)+'">Bakanlık faaliyet teyidi</a>.':''}`);
  if (k.durum === 'Faal') {
    p.push(`${esc(m)} Adliyesi ${b('Faal durumda')} hizmet vermektedir.${il ? ` ${esc(m)}, ${esc(k.il)} iline bağlıdır.` : ''}`);
    // Boş değer: müstakil başsavcılık bilgisi resmî kaynaktan doğrulanmadı, cümle yazılmaz.
    if (k.cbs_var) p.push(k.cbs_var === '1'
      ? `${b(`${m} Cumhuriyet Başsavcılığı`)} <em>müstakil</em> ${b('Cumhuriyet Başsavcılığıdır.')}`
      : `${esc(m)} Cumhuriyet Başsavcılığı müstakil Cumhuriyet Başsavcılığı değildir.`);
  } else if (faaliyetBekleniyor) {
    p.push(`${esc(m)}${il}, adliyenin faaliyete geçeceği ${gun(faaliyetBekleniyor.faaliyetTarihi)} tarihine kadar ${b(`${k.bagli_adliye} Adliyesi`)} yargı çevresindedir.`);
  } else if (k.durum === 'Teşkilat Kurulmadı') {
    p.push(`${esc(bulunma(m))}${il} bu zamana kadar ${b('adli teşkilat kurulmamıştır')}; ${esc(m)} halen ${b(`${k.bagli_adliye} Adliyesi`)} yargı çevresindedir.`);
  } else if (k.durum === 'Birleştirildi') {
    p.push(`${esc(m)}${il} Adliyesi evvelce kapatılarak ${esc(k.bagli_adliye)} Adliyesi ile ${b('birleştirilmiştir')} ve halen ${b(`${k.bagli_adliye} Adliyesi`)} yargı çevresindedir.`);
  } else {
    p.push(`${esc(m)}${il} Adliyesi şu an ${b('faal değildir')} ve halen ${b(`${k.bagli_adliye} Adliyesi`)} yargı çevresindedir.`);
  }
  p.push(`${esc(m)} adli bölgesinde işlenen suçlar ya da bu yer sebebiyle açılacak davalar açısından ${b(`${yetkili} Adliyesi`)} yetkilidir.`);
  // Faal adliyesi olmayan yer "X Adliyesi" diye anılmaz.
  if (k.bolge && !faaliyetBekleniyor) p.push(k.durum === 'Faal'
    ? `${esc(m)} Adliyesi ${b(`${k.bolge}. bölge`)} adliyelerdendir.`
    : `${esc(m)}, ${b(`${k.bolge}. bölge`)} içindedir.`);
  const acm = k.teskilat === 'Mülhakat' ? `${esc(m)} Adliyesi ${b(k.bagli_acm)} Adliyesinin mülhakat (bağlı) adliyesidir.`
    : k.teskilat === 'ACM' ? `${esc(m)} Adliyesi Ağır Ceza Merkezli adliyelerdendir.`
    : `${esc(m)}, Ağır Ceza Merkezi olarak ${b(k.bagli_acm)} Ağır Ceza Mahkemesi yargı çevresindedir.`;
  p.push(k.en_yakin_acm ? `${acm}<br>\n${esc(k.bagli_acm)} Ağır Ceza Mahkemesine en yakın Ağır Ceza Mahkemesi ${b(k.en_yakin_acm)} Ağır Ceza Mahkemesidir.` : acm);
  p.push(`${b(m)} istinaf çevresi olarak ${b(`${k.bagli_bam} Bölge Adliye Mahkemesine`)} bağlıdır. İstinaf incelemesi burada yapılmaktadır.`);
  p.push(k.durum === 'Faal'
    ? `İnternette birçok kullanıcı ${b(m)} Adliyesi var mı, ${b(m)} Adli Çevresi ve ${b(m)} Adliyesi iletişim numarası, ${b(m)} Adliyesi nereye bağlı diye ararken bir yığın faydasız bilgi arasında boğulmaktadır.`
    : `${b(m)} hangi adliyeye bağlı? ${b(m)} için yetkili adliye ${b(`${yetkili} Adliyesi`)} olup ağır ceza işleri ${b(`${k.bagli_acm} Ağır Ceza Mahkemesinde`)} görülür.`);
  const idari=idariIlBilgisi(k.il);
  const idariMetin=idari?`\n<h2>İdari yargı bilgileri</h2><p>${esc(k.il)} ilindeki idare mahkemesi durumu: ${b(idari.durumMetni)}. İl için hizmet veren idare mahkemesi ${b(idari.idareMahkemesi)}, bağlı bölge idare mahkemesi ${b(idari.bim)} olarak rehberde yer almaktadır.</p><p>İdari yargı bilgisi il düzeyindedir.${adliSlug(m)!==adliSlug(k.il)?` ${esc(m)} ilçesinde ayrıca idare mahkemesi bulunduğu anlamına gelmez.`:''} Özel görev ve yetki kuralları saklıdır. Kaynak: <a href="${esc(idari.kaynak.url)}">HSK İdari Yargı Rehberi</a> (${gun(idari.kaynak.tarih)} tarihli rehber dosyası). Faal değil (FD) işaretli mahkemeler hizmet veren mahkeme olarak gösterilmez.</p>`:'';
  return p.map(x => `<p>${x}</p>`).join('\n')+idariMetin;
}
const duz = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

export interface AdliKayit { slug: string; baslik: string; icerik: string; ozet: string; kaynak?: AdliKaynak; tarih?: string }
const kullanilan = new Set<string>();
const uretilen: AdliKayit[] = kayitlar.map(k => {
  // Adres değişmez; faal adliyesi olmayan yerin başlığı sorulduğu biçimde yazılır.
  const adres = `${k.mahal} Adliyesi Yargı Çevresi`;
  const baslik = k.durum === 'Faal' ? adres : `${k.mahal} Hangi Adliyeye Bağlı?`;
  const temel = adliSlug(adres);
  let slug = temel;
  for (let n = 2; kullanilan.has(slug); n++) slug = `${temel}-${n}`;
  kullanilan.add(slug);
  const icerik = metin(k);
  return { slug, baslik, icerik, ozet: duz(icerik).slice(0, 160), kaynak: k };
});
for (const a of eskiVeri.arsiv) if (kullanilan.has(a.slug)) throw new Error(`Arşiv adli çevre kaydı yeni kayıtla çakışıyor: ${a.slug}`);
for (const [eskiSlug, yeni] of Object.entries(eskiVeri.yonlendir)) {
  if (kullanilan.has(eskiSlug)) throw new Error(`Yönlendirilen eski adres yeni kayıtla çakışıyor: ${eskiSlug}`);
  if (!kullanilan.has(yeni)) throw new Error(`Adli çevre yönlendirmesinin hedefi yok: ${eskiSlug} → ${yeni}`);
}
export const adliKayitlar: AdliKayit[] = [...uretilen, ...eskiVeri.arsiv].sort((a, b) => a.baslik.localeCompare(b.baslik, 'tr'));
export const adliYonlendirmeler = Object.entries(eskiVeri.yonlendir).map(([eskiSlug, yeni]) => ({ eski: eskiSlug, yeni }));
export const adliHref = (k: { slug: string }) => `/adlicevre/${k.slug}/`;
