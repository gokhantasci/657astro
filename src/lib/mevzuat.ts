import katalogRaw from '../data/mevzuat/katalog.json' with { type: 'json' };

export type IsaretTuru = 'seri' | 'basit' | 'uzlasma' | 'arabuluculuk' | 'onodeme' | 'sikayet';

export interface MaddeIsareti {
  tur: IsaretTuru;
  ad: string;
  not: string;
}

export interface MaddeDipnotu {
  no: number;
  metin: string;
}

export interface MevzuatMadde {
  id: string;
  no: string;
  baslik: string;
  kapsam: string;
  fikralar: string[];
  isaretler: MaddeIsareti[];
  etiketler?: string[];
  gerekce?: string;
  dipnotlar?: MaddeDipnotu[];
  oncekiFikralar?: string[];
  degisiklikOzeti?: string;
}

export interface MevzuatBolum {
  duzey: string;
  ad: string;
  alt: string;
  hedefId: string;
}

export interface MevzuatKanun {
  no: string;
  kisaAd: string;
  ad: string;
  tur: number;
  tertip: number;
  kabulTarihi: string;
  rgTarih: string;
  rgSayi: string;
  mevzuatUrl: string;
  surumHash: string;
  maddeSayisi: number;
  bolumler: MevzuatBolum[];
  maddeler: MevzuatMadde[];
}

export interface KatalogOge {
  no: string;
  kisaAd: string;
  ad: string;
  kabulTarihi: string;
  rgTarih: string;
  rgSayi: string;
  mevzuatUrl: string;
  surumHash: string;
  maddeSayisi: number;
  isaretSayilari: Partial<Record<IsaretTuru, number>>;
}

export const mevzuatKatalogu = katalogRaw as {
  guncellemeTarihi: string;
  kaynak: string;
  kanunlar: KatalogOge[];
};

const KANUN_MODULLERI = import.meta.glob<{ default: MevzuatKanun }>('../data/mevzuat/*.json', { eager: true });

export function kanunGetir(no: string): MevzuatKanun | null {
  const key = `../data/mevzuat/${no}.json`;
  return KANUN_MODULLERI[key]?.default ?? null;
}

export function tumKanunlar(): MevzuatKanun[] {
  return mevzuatKatalogu.kanunlar
    .map((k) => kanunGetir(k.no))
    .filter((k): k is MevzuatKanun => Boolean(k));
}

export const ISARET_META: Record<IsaretTuru, { ad: string; ikon: string; aciklama: string }> = {
  seri: {
    ad: 'Seri Muhakeme',
    ikon: '⚡',
    aciklama: 'CMK m. 250 kapsamında Cumhuriyet savcısının teklifi ve şüphelinin müdafii huzurunda kabulü ile uygulanabilen seri muhakeme usulüne tabi suç.',
  },
  basit: {
    ad: 'Basit Yargılama',
    ikon: '⚖',
    aciklama: 'CMK m. 251 uyarınca asliye ceza mahkemesince adlî para cezası veya üst sınırı 2 yıl ya da daha az hapis gerektiren suçlarda duruşmasız uygulanabilen basit yargılama usulü.',
  },
  uzlasma: {
    ad: 'Uzlaşma',
    ikon: '🤝',
    aciklama: 'CMK m. 253 uyarınca şikâyete bağlı veya katalog kapsamındaki suçlarda uzlaştırma girişiminde bulunulur.',
  },
  arabuluculuk: {
    ad: 'Arabuluculuk',
    ikon: '🤲',
    aciklama: '6325 s. Hukuk Uyuşmazlıklarında Arabuluculuk Kanunu veya ilgili özel düzenleme kapsamında dava şartı / ihtiyari arabuluculuk içerir.',
  },
  onodeme: {
    ad: 'Önödeme',
    ikon: '💳',
    aciklama: 'TCK m. 75 kapsamında yalnız adlî para cezası, üst sınırı 6 ayı aşmayan hapis veya 75/6 katalogundaki suçlar için önödeme.',
  },
  sikayet: {
    ad: 'Şikâyete Tabi',
    ikon: '📝',
    aciklama: 'Soruşturulması veya kovuşturulması mağdurun / ilgilinin şikâyetine bağlı hüküm içerir.',
  },
};
