import type { GysAgacDugum, GysSoru } from './gys-motor';

export interface SinavKimligi {
  kurum: string;
  tur: 'gys' | 'uds' | 'secme' | 'kariyer-rehberi';
  donem: string;
  unvan: string;
  ilanTarihi: string | null;
  kapsamSurumu: string;
}

export interface SinavKonu {
  id: string;
  ad: string;
  kota: number | null;
  belgeKapsami?: GysAgacDugum['mevzuatKapsami'];
  kapsamNotu?: string;
  alt: SinavKonu[];
}

export interface SinavKaydi extends SinavKimligi {
  ad: string;
  faz: number | null;
  durum: 'hazirlikta' | 'deneme' | 'belgelenmis-kapsam';
  yontem: 'coktan-secmeli' | 'egitim' | null;
  soru: number | null;
  sureDk: number | null;
  baraj: number | null;
  puanlama: string | null;
  adayHedefi: string;
  basvuruSayisi: number | null;
  atamaKontenjani: number | null;
  kaynakIds: string[];
  konular: SinavKonu[];
  pgmDugumId?: string;
  sinavTarihi?: string;
  mevzuatKesimi?: string | null;
  sonucTakvimi?: { tarih: string; durum: 'planli' | 'yayimlandi'; kaynakId: string };
  sozlu?: { yurutucu: string; cagriSiniri: number; esitPuanDahil: boolean };
}

export interface ResmiKaynak {
  id: string;
  url: string;
  tur: 'ilan' | 'ek' | 'kilavuz' | 'mevzuat' | 'kitapcik' | 'iptal' | 'itiraz' | 'takvim' | 'sonuc' | 'egitim-referansi';
  izin: 'resmi-baglanti' | 'mevzuattan-ozgun-uretim' | 'acik-izin';
  tarih: string | null;
  yururluk?: string;
}

export function sinavKimligi(sinav: SinavKimligi): string {
  return JSON.stringify([sinav.kurum, sinav.tur, sinav.donem, sinav.unvan, sinav.ilanTarihi, sinav.kapsamSurumu]);
}

export interface ArsivKarari {
  tur: 'iptal' | 'anahtar-duzeltmesi';
  test: string;
  soruNo: number;
  tarih: string;
  url: string;
}

export function arsivKararlari(
  arsiv: readonly ({ kurum: string; tur: string; donem: string; kararlar?: readonly ArsivKarari[] })[],
  profil: Pick<SinavKimligi, 'kurum' | 'tur' | 'donem'>, tarih: string,
): ArsivKarari[] {
  const kayit = arsiv.find(({ kurum, tur, donem }) => kurum === profil.kurum && tur === profil.tur && donem === profil.donem);
  return (kayit?.kararlar ?? []).filter((karar) => karar.tarih <= tarih).sort((a, b) => a.tarih.localeCompare(b.tarih));
}

export function pgmSinavKayitlari(kok: GysAgacDugum, ilanlar: { gys: string; uds: string }): SinavKaydi[] {
  function konu(dugum: GysAgacDugum): SinavKonu {
    return {
      id: dugum.id, ad: dugum.ad, kota: dugum.soruKotasi ?? null,
      belgeKapsami: dugum.mevzuatKapsami, alt: (dugum.cocuklar ?? []).map(konu),
    };
  }
  function kayit(dugum: GysAgacDugum): SinavKaydi[] {
    if (!dugum.ekKodu || !dugum.ilanSurumu || !dugum.resmiEk2Url) {
      return (dugum.cocuklar ?? []).flatMap(kayit);
    }
    const tur = dugum.id.startsWith('uds-') ? 'uds' : 'gys';
    return [{
      kurum: 'pgm', tur, donem: dugum.ilanSurumu.slice(0, 4), unvan: dugum.id,
      ilanTarihi: dugum.ilanSurumu, kapsamSurumu: dugum.ilanSurumu + '/' + dugum.ekKodu,
      ad: dugum.ad, faz: 0, durum: 'belgelenmis-kapsam', yontem: 'coktan-secmeli',
      soru: dugum.sinavSoruSayisi ?? null, sureDk: dugum.sinavSureDk ?? null, baraj: dugum.gecmePuani ?? null,
      puanlama: '100 üzerinden yazılı sınav puanı', adayHedefi: 'Adalet Bakanlığı personeli',
      basvuruSayisi: null, atamaKontenjani: null, kaynakIds: [ilanlar[tur], 'pgm-ek-' + dugum.id],
      konular: (dugum.cocuklar ?? []).map(konu), pgmDugumId: dugum.id,
    }];
  }
  return kayit(kok);
}

export interface NormSurumu {
  kanun: string;
  madde: string;
  fikra?: string;
  bent?: string;
  kapsam: string;
  surum: string;
  yururluk: string;
  sonGun?: string;
}

export interface OrtakSoruKaydi {
  soruId: string;
  norm: NormSurumu;
  kaynakId: string;
  izin: 'mevzuattan-ozgun-uretim' | 'acik-izin';
  zorluk: GysSoru['seviye'];
}

function normKimligi(norm: NormSurumu): string {
  return JSON.stringify([
    norm.kanun, norm.madde, norm.fikra ?? null, norm.bent ?? null,
    norm.kapsam, norm.surum, norm.yururluk, norm.sonGun ?? null,
  ]);
}

export function ortakSoru(
  kayit: OrtakSoruKaydi, norm: NormSurumu, tarih: string, kaynak: ResmiKaynak | undefined,
  kapsamSorulari: ReadonlyMap<string, GysSoru>,
): GysSoru | undefined {
  if (normKimligi(kayit.norm) !== normKimligi(norm) || tarih < norm.yururluk ||
      (norm.sonGun && tarih > norm.sonGun) || kaynak?.id !== kayit.kaynakId ||
      kaynak.izin !== kayit.izin || (kayit.izin === 'mevzuattan-ozgun-uretim' && kaynak.tur !== 'mevzuat')) {
    return;
  }
  const soru = kapsamSorulari.get(kayit.soruId);
  if (!soru || soru.pasif || soru.seviye !== kayit.zorluk || soru.bolum !== norm.kapsam ||
      soru.kaynak.replace(/\/$/, '') !== kaynak.url.replace(/\/$/, '')) return;
  if (soru.dogru.length < 1 || new Set(soru.yanlis).size < 4 ||
      soru.dogru.some((dogru) => soru.yanlis.includes(dogru))) return;

  // Birden çok dayanağı olan soru için her normun bağımsız sürüm eşlemesi gerekir.
  if (soru.maddeler?.length !== 1) return;
  const [madde] = soru.maddeler;
  const bent = 'bent' in madde ? madde.bent : undefined;
  return madde.kanun === norm.kanun && madde.madde === norm.madde &&
    madde.fikra === norm.fikra && bent === norm.bent ? soru : undefined;
}

export interface KaynakAnlikGoruntu {
  id: string;
  url: string;
  sha256: string;
}

export function kaynakFarki(eski: readonly KaynakAnlikGoruntu[], yeni: readonly KaynakAnlikGoruntu[]) {
  const onceki = new Map(eski.map((kaynak) => [kaynak.id, kaynak]));
  return yeni.flatMap((kaynak) => {
    const gecmis = onceki.get(kaynak.id);
    if (gecmis?.sha256 === kaynak.sha256 && gecmis.url === kaynak.url) return [];
    return [{ durum: 'onay-bekliyor' as const, tur: gecmis ? 'revizyon' : 'yeni-kaynak', onceki: gecmis, kaynak }];
  });
}

export interface SinavKarari {
  durum: 'inceleme' | 'itiraz' | 'iptal' | 'onay';
  tarih: string;
  kaynakSurumu: string;
  actor: string;
  rol: 'gelistirici' | 'bagimsiz-denetci' | 'operator';
  kaynakUrl?: string;
}

export function yayinaAcilabilir(
  kararlar: readonly SinavKarari[], kaynakSurumu: string, aktifTarih: string, yururluk: string,
  gelistirici: string, oncekiFazKabul: boolean,
): boolean {
  if (!oncekiFazKabul || aktifTarih < yururluk) return false;
  const gecmis = kararlar.filter((karar) => karar.tarih <= aktifTarih);
  if (gecmis.some((karar) => karar.durum === 'iptal' && karar.kaynakSurumu === kaynakSurumu)) return false;
  // Aynı tarihteki itiraz/iptalde daha sonraki bir günde iki ayrı onay aranır.
  const engel = gecmis.reduce((son, karar) => karar.durum !== 'onay' && karar.tarih > son ? karar.tarih : son, '');
  const onaylar = gecmis.filter((karar) => karar.durum === 'onay' && karar.kaynakSurumu === kaynakSurumu &&
    karar.tarih > engel && karar.actor !== gelistirici);
  const denetciler = onaylar.filter((karar) => karar.rol === 'bagimsiz-denetci');
  return onaylar.some((karar) => karar.rol === 'operator' && denetciler.some((denetci) => denetci.actor !== karar.actor));
}
