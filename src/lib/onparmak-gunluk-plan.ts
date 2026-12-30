import type { GecmisKayit } from './onparmak-gecmis-yedek';
import type { KlavyeDuzeni } from './klavye-analiz.ts';
import { metinIdUret, type MetinGrupOzet } from './klavye-calisma-modlari.ts';
import { enYavasIkililer, type DuzenTelemetri } from './onparmak-telemetri.ts';
import { gunKimligi } from './onparmak-gunluk.ts';
import { sinavAyari } from './onparmak-sinav-ayari.ts';

export const HEDEF_KEY = '657:onparmak:hedef:v1';
const GUN = 86_400_000;
/** Bu kadar kelime yazılmadan biten deneme ölçüm sayılmaz. */
const EN_AZ_KELIME = 20;
/** Bir harf geçişi bu kadar kez ölçülmeden "yavaş" denmez. */
const EN_AZ_GECIS = 5;
const OLCUM_DISI = new Set(['standart', 'tamamla', 'blok', 'dikte']);

export interface SinavHedefi { tarih?: string; net?: number }
export interface PlanAdimi {
  id: 'olcum' | 'hedefli' | 'aktarim';
  baslik: string;
  neden: string;
  sureDk: number;
  durum: 'bitti' | 'sirada' | 'bekliyor';
  sonuc?: string;
  href?: string;
}
export interface GunlukPlan {
  adimlar: PlanAdimi[];
  sirada: PlanAdimi | null;
  ozet: string;
  hafta: { gun: number; ortancaNet: number };
}
type Kayit = Partial<GecmisKayit> & { tarih: string };

function ortanca(degerler: number[]): number {
  if (!degerler.length) return 0;
  const s = [...degerler].sort((a, b) => a - b);
  const o = s.length >> 1;
  return s.length % 2 ? s[o] : Math.round((s[o - 1] + s[o]) / 2);
}

/** Aynı gün aynı sırayı verir; ertesi gün sıra değişir. */
function karma(metin: string): number {
  let h = 2166136261;
  for (let i = 0; i < metin.length; i++) h = Math.imul(h ^ metin.charCodeAt(i), 16777619);
  return h >>> 0;
}

const olcumMu = (k: Kayit) => (k.tur === 'calisma' || k.tur === 'sinav') && k.sure === 180
  && (k.yontem ?? 'standart') === 'standart' && (k.yazilanKelime ?? 0) >= EN_AZ_KELIME;
const hedefliMi = (k: Kayit) => k.tur === 'calisma' && !OLCUM_DISI.has(k.yontem ?? 'standart')
  && (k.sure ?? 0) >= 180 && (k.yazilanKelime ?? 0) >= EN_AZ_KELIME;
const netYaz = (k: Kayit) => `${k.net ?? 0} net · %${k.dogruluk ?? 0} doğruluk`;

export function hedefOku(depo: Pick<Storage, 'getItem'>): SinavHedefi {
  try {
    const ham = JSON.parse(depo.getItem(HEDEF_KEY) || '{}') as SinavHedefi;
    return {
      tarih: /^\d{4}-\d{2}-\d{2}$/.test(String(ham?.tarih)) ? ham.tarih : undefined,
      net: Number.isInteger(ham?.net) && ham.net! >= 1 && ham.net! <= 400 ? ham.net : undefined,
    };
  } catch {
    return {};
  }
}

/** Takvimi belli, henüz geçmemiş resmî sınav. */
const AKTIF_SINAV = 'hsk-2027';
const ILK_HEDEF = 120;

/**
 * Kişi kendisi yazmadıysa: tarih aktif sınavın günü; hedef, geçmiş çalışmaların 3 dakikaya
 * çevrilmiş net ortalamasının %20 fazlası, geçmiş yoksa aktif sınav için 120 kelime.
 */
export function varsayilanHedef(gecmis: readonly Kayit[], simdi = Date.now()): SinavHedefi {
  const gun = sinavAyari(AKTIF_SINAV)?.tarih?.slice(0, 10);
  const tarih = gun && gun >= gunKimligi(simdi) ? gun : undefined;
  const netler = gecmis
    .filter((k) => k && (k.tur === 'calisma' || k.tur === 'sinav') && (k.yontem ?? 'standart') === 'standart'
      // Süresi dolmadan bırakılan deneme ölçüm değildir; hedefi ve planı etkilemez.
      && (k.gecenSn === undefined || k.gecenSn >= (k.sure ?? 0) * 0.9)
      && (k.sure ?? 0) >= 60 && (k.yazilanKelime ?? 0) >= EN_AZ_KELIME && (k.net ?? 0) > 0)
    .map((k) => (k.net! * 180) / k.sure!);
  const net = netler.length
    ? Math.min(400, Math.round((netler.reduce((a, b) => a + b, 0) / netler.length) * 1.2))
    : tarih ? ILK_HEDEF : undefined;
  return { tarih, net };
}

export function gunlukPlan(girdi: {
  gecmis: readonly Kayit[];
  telemetri: DuzenTelemetri;
  duzen: KlavyeDuzeni;
  gruplar: readonly MetinGrupOzet[];
  hataliKelime: number;
  kok?: string;
  simdi?: number;
}): GunlukPlan {
  const { gecmis, telemetri, duzen, gruplar, hataliKelime, kok = '', simdi = Date.now() } = girdi;
  const bugun = gunKimligi(simdi);
  const kayitlar = gecmis
    .filter((k) => k && Number.isFinite(Date.parse(k.tarih)))
    .sort((a, b) => Date.parse(a.tarih) - Date.parse(b.tarih));
  const metinNo = (k: Kayit) => gruplar.find((g) => g.id === k.grupId)?.ogeler[k.metinIdx ?? -1]?.t;

  const buDuzen = kayitlar.filter((k) => k.klavye === duzen);
  const bugunku = buDuzen.filter((k) => gunKimligi(Date.parse(k.tarih)) === bugun);
  const olcum = bugunku.find(olcumMu);
  const hedefli = olcum && bugunku.slice(bugunku.indexOf(olcum) + 1).find(hedefliMi);
  const aktarim = hedefli && bugunku.slice(bugunku.indexOf(hedefli) + 1)
    .find((k) => olcumMu(k) && (k.grupId !== olcum!.grupId || k.metinIdx !== olcum!.metinIdx));

  // Aynı metin birden çok yılda yayımlanmıştır; metin numarasıyla tekilleştir.
  const sonCalisma = new Map<number, number>();
  for (const k of kayitlar) {
    const t = metinNo(k);
    if (t !== undefined) sonCalisma.set(t, Date.parse(k.tarih));
  }
  const adaylar = new Map<number, { id: string; t: number; k: number }>();
  for (const g of gruplar) {
    if (!/^(pgm|cte|hsk)-/.test(g.id)) continue;
    g.ogeler.forEach((o, i) => { if (!adaylar.has(o.t)) adaylar.set(o.t, { id: metinIdUret(g.id, i), t: o.t, k: o.k }); });
  }
  const sira = [...adaylar.values()].sort((a, b) =>
    (sonCalisma.get(a.t) ?? 0) - (sonCalisma.get(b.t) ?? 0) || karma(`${bugun}${duzen}${a.t}`) - karma(`${bugun}${duzen}${b.t}`));
  // Aktarım metni, karşılaştırma adil olsun diye ölçüm metnine uzunlukça en yakın olandır.
  const olcumBoyu = olcum ? adaylar.get(metinNo(olcum) ?? -1)?.k : undefined;
  const yeniler = sira.filter((m) => !sonCalisma.has(m.t));
  const secilen = olcumBoyu && yeniler.length
    ? yeniler.slice(0, 12).sort((a, b) => Math.abs(a.k - olcumBoyu) - Math.abs(b.k - olcumBoyu))[0]
    : sira[0];
  const yeniMetin = yeniler.length > 0;

  // HSK metinleri ilan gereği imlalı yazılır.
  const deneme = secilen
    ? `${kok}/sinav/?id=${secilen.id}&sure=180&mod=${sinavAyari(secilen.id)?.imla ?? 'imlasiz'}&klavye=${duzen}&oturum=sinav&plan=1&baslat=1`
    : `${kok}/sinav/?sure=180&mod=imlasiz&klavye=${duzen}&oturum=sinav&plan=1&baslat=1`;
  const gecisler = enYavasIkililer(telemetri, 40).filter((i) => i.adet >= EN_AZ_GECIS && /^[a-zçğıöşü]{2}$/.test(i.ham)).slice(0, 5);
  const hataCok = (olcum?.dogruluk ?? 100) < 90 && hataliKelime >= 5;
  const [yontem, hedefliBaslik, hedefliNeden] = hataCok
    ? ['hatali-kelimeler', 'Hatalı kelimeler', `Ölçümde doğruluk %${olcum!.dogruluk}. Biriken ${hataliKelime} hatalı kelimeyle başlayın.`]
    : gecisler.length >= 3
      ? ['zayif-ikili', 'Yavaş geçişler', `En yavaş geçişleriniz: ${gecisler.map((i) => i.ham).join(', ')}.`]
      : ['hece', 'Hece ve ritim', 'Harf geçişleriniz için henüz yeterli ölçüm yok; önce hece ritmiyle çalışın.'];

  const adimlar: PlanAdimi[] = [
    { id: 'olcum', baslik: 'Ölçüm', sureDk: 3, durum: olcum ? 'bitti' : 'sirada',
      neden: yeniMetin ? 'Daha önce çalışmadığınız bir sınav metniyle 3 dakikalık deneme.' : 'En uzun süredir çalışmadığınız sınav metniyle 3 dakikalık deneme.',
      sonuc: olcum && netYaz(olcum), href: olcum ? undefined : deneme },
    { id: 'hedefli', baslik: hedefli || !olcum ? 'Eksiğe göre çalışma' : hedefliBaslik, sureDk: 5,
      durum: hedefli ? 'bitti' : olcum ? 'sirada' : 'bekliyor',
      neden: olcum ? hedefliNeden : 'Ölçümde çıkan hatalı kelimeler ya da yavaş geçişler üzerinde 5 dakika.',
      sonuc: hedefli && `%${hedefli.dogruluk ?? 0} doğruluk`,
      href: olcum && !hedefli ? `${kok}/sinav/?yontem=${yontem}&sure=300&mod=imlasiz&klavye=${duzen}&oturum=calisma&plan=1&baslat=1` : undefined },
    { id: 'aktarim', baslik: 'Yeni metinde ölçüm', sureDk: 3, durum: aktarim ? 'bitti' : hedefli ? 'sirada' : 'bekliyor',
      neden: 'Kazanç ezber mi, beceri mi? Benzer uzunlukta başka bir metinle ölçülür.',
      sonuc: aktarim && netYaz(aktarim), href: hedefli && !aktarim ? deneme : undefined },
  ];

  const fark = aktarim ? (aktarim.net ?? 0) - (olcum!.net ?? 0) : 0;
  const haftalik = buDuzen.filter((k) => olcumMu(k) && Date.parse(k.tarih) > simdi - 7 * GUN);
  return {
    adimlar,
    sirada: adimlar.find((a) => a.durum === 'sirada') ?? null,
    ozet: aktarim
      ? `Bugün ${olcum!.net ?? 0} netten ${aktarim.net ?? 0} nete ${fark > 0 ? 'çıktınız' : fark < 0 ? 'indiniz' : 'geldiniz'}. Tek günün farkı dalgalanma olabilir; haftalık ortancanıza bakın.`
      : `${adimlar.filter((a) => a.durum === 'bitti').length} / 3 adım tamam`,
    hafta: {
      gun: new Set(haftalik.map((k) => gunKimligi(Date.parse(k.tarih)))).size,
      ortancaNet: ortanca(haftalik.map((k) => k.net ?? 0)),
    },
  };
}

export function hedefMetni(hedef: SinavHedefi, ortancaNet: number, simdi = Date.now()): string {
  const parca: string[] = [];
  if (hedef.tarih) {
    const kalan = Math.round((Date.parse(hedef.tarih) - Date.parse(gunKimligi(simdi))) / GUN);
    if (kalan > 0) parca.push(`Sınava ${kalan} gün`);
    else if (kalan === 0) parca.push('Sınav bugün');
  }
  if (hedef.net) {
    parca.push(`Hedef ${hedef.net} net`);
    if (ortancaNet) parca.push(ortancaNet >= hedef.net ? 'haftalık ortancanız hedefte' : `${hedef.net - ortancaNet} net kaldı`);
  }
  return parca.join(' · ');
}
