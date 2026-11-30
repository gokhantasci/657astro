import { getCollection } from 'astro:content';

export interface EtiketKaydi {
  id: string;
  ad: string;
  adet: number;
  sonTarih?: string;
  aciklama: string;
}

const TURKCE_MAP: Record<string, string> = {
  ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u',
  â: 'a', î: 'i', û: 'u',
};

export function etiketSlug(ad: string): string {
  return ad
    .toLocaleLowerCase('tr-TR')
    .replace(/[çğıöşüâîû]/g, (c) => TURKCE_MAP[c] ?? c)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ETIKET_ACIKLAMALARI: Record<string, string> = {
  'on-parmak-calisma': 'Zabıt katibi ve icra katibi adayları için F ve Q klavyede on parmak çalışma rehberleri, hız teknikleri, satır içi odak, sesli dikte ve alternatif uygulama modları.',
  'zabit-katibi': 'Adalet Bakanlığı zabıt katibi uygulama sınavları, katiplik metinleri, 90 net kelime barajı, anlam bütünlüğü kriterleri ve mülakat hazırlık kaynakları.',
  'icra-katibi': 'İcra katibi alımları, uygulamalı klavye sınavı, icra mevzuatı metinleri, görevde yükselme soruları ve mesleki hazırlık içerikleri.',
  'katiplik-metinleri': 'PGM ve CTE 2019–2026 çıkmış katiplik metinleri, kelime istatistikleri, zor harf analizleri, blok ve zor kelime egzersiz paketleri.',
  'klavye-sinavi': 'Adalet Bakanlığı uygulamalı klavye sınavı kuralları, anlam bütünlüğü kriterleri, tutanak hesaplamaları ve pratik araçları.',
  'memur-maasi': 'Kamu personeli ve adliye çalışanları için güncel memur maaşı zamları, katsayılar, derece-kademe ve bordro hesaplama rehberleri.',
  'enflasyon-farki': 'TÜİK aylık TÜFE verileri, 6 aylık enflasyon farkı hesaplamaları ve memur maaşlarına yansıma oranları.',
  'adalet-bakanligi': 'Adalet Bakanlığı teşkilat duyuruları, genelgeler, personel alımları ve adliye çalışma esaslarına dair haberler.',
  'avukatlik-ucret-tarifesi': 'Resmî Gazete’de yayımlanan Avukatlık Asgari Ücret Tarifesi (AAÜT), maktu ve nispi vekalet ücreti rehberleri.',
  'bilirkisi-ucretleri': 'Bilirkişilik Asgari Ücret Tarifesi, bölge kurulu kararları ve bilirkişi ödeme hesaplama esasları.',
  'aym-kararlari': 'Anayasa Mahkemesi iptal ve bireysel başvuru kararlarının yargı uygulamasına ve mevzuata etkileri.',
  'gorevde-yukselme': 'Adalet Bakanlığı ve CTE görevde yükselme ile unvan değişikliği sınavı (GYS / ÜDS) duyuruları ve çalışma notları.',
  'kesinlesme': 'Hukuk ve ceza mahkemelerinde tebliğ, istinaf, temyiz süreleri ve karar kesinleşme hesabı rehberleri.',
  'yargilama-giderleri': 'Dava açma masrafları, harçlar, iade edilecek gider avansı ve kabul/ret oranına göre gider paylaşımı.',
  'hukuki-sureler': 'HMK, CMK ve İYUK kapsamında dava zamanaşımı, itiraz, ıslah ve kanun yolu süre hesaplama kılavuzları.',
  'tebligat-ucretleri': 'PTT tebligat, e-tebligat (UETS), KEP ve yurt dışı tebligat ücret tarifelerindeki güncellemeler.',
  'udf-editoru': 'UYAP Kelime İşlemci (UDF) web editörü, belge dönüştürme, birleştirme ve Java’sız imza/yazdırma kılavuzları.',
  'teftis': 'Adalet Müfettişliği teftiş ve kalem denetimi kılavuzları, harç tahsil ve kasa kontrol araçları.',
  'toplu-sozlesme': 'Kamu Görevlileri Hakem Kurulu ve dönem toplu sözleşme kararları ile mali ve sosyal hak kazanımları.',
};

export function varsayilanEtiketAciklamasi(ad: string, adet: number): string {
  const slug = etiketSlug(ad);
  return (
    ETIKET_ACIKLAMALARI[slug] ??
    `${ad} konusunda 657.com.tr üzerinde yayımlanan ${adet} adet güncel haber, resmî duyuru ve uygulama rehberi.`
  );
}

const EN_AZ_ARSIV_YAZISI = 3;

let haritaPromise: Promise<EtiketKaydi[]> | undefined;

export function tumEtiketler(): Promise<EtiketKaydi[]> {
  return (haritaPromise ??= (async () => {
    const yazilar = await getCollection('yazilar', (y) => !y.data.taslak);
    const map = new Map<string, { adlar: Map<string, number>; adet: number; sonTarih?: string }>();

    for (const y of yazilar) {
      const tarih = (y.data.updated ?? y.data.date).toISOString().slice(0, 10);
      const adaylar = [...new Set([...(y.data.etiketler ?? []), ...(y.data.odakAnahtar ? [y.data.odakAnahtar] : [])])];
      const buYaziSluglari = new Set<string>();
      for (const raw of adaylar) {
        const temiz = raw.trim();
        const slug = etiketSlug(temiz);
        if (!slug || buYaziSluglari.has(slug)) continue;
        buYaziSluglari.add(slug);

        let kayit = map.get(slug);
        if (!kayit) {
          kayit = { adlar: new Map(), adet: 0, sonTarih: undefined };
          map.set(slug, kayit);
        }
        kayit.adet++;
        kayit.adlar.set(temiz, (kayit.adlar.get(temiz) ?? 0) + 1);
        if (!kayit.sonTarih || tarih > kayit.sonTarih) kayit.sonTarih = tarih;
      }
    }

    return [...map.entries()]
      .map(([id, veri]): EtiketKaydi => {
        const ad = [...veri.adlar.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0][0];
        return {
          id,
          ad,
          adet: veri.adet,
          sonTarih: veri.sonTarih,
          aciklama: varsayilanEtiketAciklamasi(ad, veri.adet),
        };
      })
      .sort((a, b) => b.adet - a.adet || a.ad.localeCompare(b.ad, 'tr-TR'));
  })());
}

export async function arsivEtiketleri(): Promise<EtiketKaydi[]> {
  const hepsi = await tumEtiketler();
  return hepsi.filter((e) => e.adet >= EN_AZ_ARSIV_YAZISI);
}

export async function etiketYolu(ad: string): Promise<string> {
  const slug = etiketSlug(ad);
  const arsiv = await arsivEtiketleri();
  if (slug && arsiv.some((e) => e.id === slug)) {
    return `/yazilar/etiket/${slug}/`;
  }
  return `/yazilar/?q=${encodeURIComponent(ad)}`;
}
