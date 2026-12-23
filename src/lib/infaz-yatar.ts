// 5275 sayılı Ceza ve Güvenlik Tedbirlerinin İnfazı Hakkında Kanun ve Açık Ceza İnfaz Kurumlarına Ayrılma Yönetmeliği
// kapsamında süreli ve müebbet hapis cezası infaz, koşullu salıverilme, açık cezaevi ve denetimli serbestlik hesaplama motoru.

export const INFAZ_ESIK_TARIHLERI = {
  CINSEL_UYUSTURUCU_34: '2014-06-28',
  GECICI_6: '2020-03-30',
  GECICI_10: '2023-07-31',
  ONDA_BIR: '2025-06-04',
  COCUK_GUN_ISTISNA: '2026-08-18',
} as const;

export type InfazSucTuruId =
  | 'genel'
  | 'hirsizlik-yagma'
  | 'yakina-yaralama'
  | 'kasten-oldurme'
  | 'kasten-oldurme-82def'
  | 'agir-yaralama'
  | 'iskence'
  | 'cinsel-saldiri-temel'
  | 'cinsel-diger'
  | 'cinsel-nitelikli'
  | 'uyusturucu-ticareti'
  | 'ozel-hayat'
  | 'orgut'
  | 'devlet-sirlari'
  | 'mit'
  | 'deprem-oldurme'
  | 'teror';

export interface InfazSucTuru {
  id: InfazSucTuruId;
  ad: string;
  oran: readonly [number, number];
  oncekiOran?: readonly [number, number];
  gecici6: boolean;
  gecici6Ozel: boolean;
  gecici10: boolean;
  acikYil?: number;
  acikAz?: boolean;
  acikEsYil?: number;
  dogrudanAcikYok?: boolean;
  acikIstisna?: boolean;
  hakimOnayi?: boolean;
  /** Suçun kendisi taksirlidir. */
  taksirli?: boolean;
  /** m. 108/9: birinci fıkradaki (tekerrür) süreleri uygulanır; çocuklar hariçtir. */
  m108?: boolean;
}

export const INFAZ_SUC_TURLERI: readonly InfazSucTuru[] = [
  { id: 'genel', ad: 'Diğer suçlar (genel kural)', oran: [1, 2], gecici6: true, gecici6Ozel: true, gecici10: true },
  {
    id: 'hirsizlik-yagma',
    ad: 'Nitelikli hırsızlık (TCK 142), yağma (TCK 148, 149), uyuşturucu kullanımını kolaylaştırma (TCK 190)',
    oran: [1, 2],
    gecici6: true,
    gecici6Ozel: true,
    gecici10: true,
    acikYil: 5,
    acikAz: true,
  },
  {
    id: 'yakina-yaralama',
    ad: 'Üstsoy, altsoy, eş veya kardeşe ya da kendini savunamayacak kişiye karşı kasten yaralama',
    oran: [1, 2],
    gecici6: false,
    gecici6Ozel: true,
    gecici10: true,
    acikEsYil: 3,
  },
  { id: 'kasten-oldurme', ad: 'Kasten öldürme (TCK 81, 82, 83)', oran: [2, 3], gecici6: false, gecici6Ozel: false, gecici10: true, hakimOnayi: true },
  {
    id: 'kasten-oldurme-82def',
    ad: 'Kasten öldürme: TCK 82/1-d, e, f (yakınlara, çocuğa, kadına karşı)',
    oran: [2, 3],
    gecici6: false,
    gecici6Ozel: false,
    gecici10: false,
    acikEsYil: 3,
    hakimOnayi: true,
  },
  { id: 'agir-yaralama', ad: 'Neticesi sebebiyle ağırlaşmış yaralama (TCK 87/2-d)', oran: [2, 3], gecici6: false, gecici6Ozel: true, gecici10: true },
  { id: 'iskence', ad: 'İşkence ve eziyet (TCK 94, 95, 96)', oran: [2, 3], gecici6: false, gecici6Ozel: true, gecici10: true, acikEsYil: 3 },
  {
    id: 'cinsel-saldiri-temel',
    ad: 'Cinsel saldırı, temel hal (TCK 102/1)',
    oran: [2, 3],
    gecici6: false,
    gecici6Ozel: false,
    gecici10: false,
    acikYil: 3,
    acikAz: true,
    dogrudanAcikYok: true,
    hakimOnayi: true,
  },
  {
    id: 'cinsel-diger',
    ad: 'Reşit olmayanla cinsel ilişki (TCK 104/1), cinsel taciz (TCK 105)',
    oran: [2, 3],
    gecici6: false,
    gecici6Ozel: false,
    gecici10: true,
    dogrudanAcikYok: true,
    hakimOnayi: true,
  },
  {
    id: 'cinsel-nitelikli',
    ad: 'Nitelikli cinsel saldırı (TCK 102/2), çocukların cinsel istismarı (TCK 103), TCK 104/2-3',
    oran: [3, 4],
    oncekiOran: [2, 3],
    m108: true,
    gecici6: false,
    gecici6Ozel: false,
    gecici10: false,
    acikYil: 3,
    acikAz: true,
    dogrudanAcikYok: true,
    hakimOnayi: true,
  },
  {
    id: 'uyusturucu-ticareti',
    ad: 'Uyuşturucu veya uyarıcı madde imal ve ticareti (TCK 188)',
    oran: [3, 4],
    oncekiOran: [2, 3],
    m108: true,
    gecici6: false,
    gecici6Ozel: true,
    gecici10: true,
    acikYil: 5,
    acikAz: true,
    hakimOnayi: true,
  },
  { id: 'ozel-hayat', ad: 'Özel hayata ve hayatın gizli alanına karşı suçlar (TCK 132–138)', oran: [2, 3], gecici6: false, gecici6Ozel: false, gecici10: true },
  {
    id: 'orgut',
    ad: 'Suç örgütü kurma, yönetme veya örgüt faaliyeti çerçevesinde işlenen suç',
    oran: [2, 3],
    gecici6: true,
    gecici6Ozel: true,
    gecici10: false,
    acikYil: 1,
    acikAz: true,
    dogrudanAcikYok: true,
    acikIstisna: true,
    hakimOnayi: true,
  },
  { id: 'devlet-sirlari', ad: 'Devlet sırlarına karşı suçlar ve casusluk (TCK 326–339)', oran: [2, 3], gecici6: false, gecici6Ozel: false, gecici10: false },
  { id: 'mit', ad: 'Devlet İstihbarat Hizmetleri ve MİT Kanunu (2937) kapsamındaki suçlar', oran: [2, 3], gecici6: true, gecici6Ozel: true, gecici10: true },
  { id: 'deprem-oldurme', ad: 'Deprem nedeniyle bina yıkılması sonucu taksirle öldürme', oran: [1, 2], gecici6: true, gecici6Ozel: true, gecici10: false, taksirli: true },
  {
    id: 'teror',
    ad: 'Terörle Mücadele Kanunu kapsamındaki suçlar',
    oran: [3, 4],
    gecici6: false,
    gecici6Ozel: false,
    gecici10: false,
    acikYil: 1,
    acikAz: true,
    dogrudanAcikYok: true,
    acikIstisna: true,
    hakimOnayi: true,
  },
];

export type InfazTekerrur = 'yok' | 'birinci' | 'ikinci';
export type InfazOzelDurum = 'yok' | 'kadin-cocuk' | 'yasli' | 'agir-hasta' | 'agir-hasta-65';
export type InfazCezaTuru = 'sureli' | 'muebbet' | 'agirlastirilmis';

/** Toplama kararına giren her hüküm kendi oranıyla hesaplanır (m. 99, 107). */
export interface InfazHukum {
  cezaTuru?: InfazCezaTuru;
  ceza?: { yil?: number; ay?: number; gun?: number };
  sucTuru?: InfazSucTuruId;
  sucTarihi: string;
  taksirli?: boolean;
}

export interface InfazTutukluluk {
  baslangic: string;
  bitis: string;
}

export interface InfazGirdi {
  cezaTuru?: InfazCezaTuru;
  ceza?: { yil?: number; ay?: number; gun?: number };
  sucTuru?: InfazSucTuruId;
  sucTarihi: string;
  tekerrur?: InfazTekerrur;
  tekerrureEsasGun?: number;
  ozelDurum?: InfazOzelDurum;
  mahsupGun?: number;
  infazBaslangic?: string;
  gecici10Uygula?: boolean;
  taksirli?: boolean;
  eseKarsi?: boolean;
  /** Suç, örgütün faaliyeti çerçevesinde işlendi (m. 107/4). */
  orgutFaaliyeti?: boolean;
  /** Müebbet hapiste mağdur çocuk (m. 108/8). */
  cocugaKarsi?: boolean;
  /** Suç tarihinde 18 yaşından küçük olanlar için (m. 107/2, 107/5, 15/4, Geçici 6/4). */
  dogumTarihi?: string;
  /** Tarihi bilinen gözaltı ve tutukluluk dönemleri; mahsupGun üzerine eklenir. */
  tutukluluk?: InfazTutukluluk[];
  ekCezalar?: InfazHukum[];
}

export interface InfazHukumSonuc {
  ad: string;
  sucAdi: string;
  toplamGun: number | null;
  oran: readonly [number, number] | null;
  kosulluGun: number;
  dayanak: string;
}

export interface InfazSonuc {
  /** Müebbet ve ağırlaştırılmış müebbet hapiste hak ederek tahliye yoktur; toplamGun 0 döner. */
  omurBoyu: boolean;
  cezaAdi: string;
  hukumler: InfazHukumSonuc[];
  adimlar: { baslik: string; islem: string; dayanak: string }[];
  /** Yaş nedeniyle bir günün iki veya üç gün sayılmasından doğan kazanım. */
  yasKazanimGun: number;
  toplamGun: number;
  oran: readonly [number, number];
  oranDayanak: string;
  kosulluGun: number;
  tekerrurSiniri: boolean;
  ds: {
    temelGun: number;
    ekGun: number;
    toplamGun: number;
    kullanilanEkGun: number;
    temelYil: number;
    gecici6: boolean;
    aciklamalar: string[];
  };
  acik: {
    durum: 'dogrudan' | 'kapalidan' | 'istisna' | 'egitimevi' | 'yok';
    gun: number;
    normalGun: number;
    kapaliEnAzGun: number;
    kalaYil: number;
    kalaAz: boolean;
    gecici10: boolean;
    hakimOnayi: boolean;
    aciklamalar: string[];
  };
  kurumGun: number;
  kapaliGun: number;
  acikGun: number;
  denetimliGun: number;
  mahsupGun: number;
  kalanKurumGun: number;
  denetimSuresiGun: number;
  ondaBirGun: number;
  notlar: string[];
  tarihler: {
    baslangic: string;
    acigaAyrilma: string;
    acikGiriste: boolean;
    denetimliSerbestlik: string;
    kosulluSaliverilme: string;
    hakederekTahliye: string | null;
  } | null;
}

export const cezaGunSayisi = (c: { yil?: number; ay?: number; gun?: number }) =>
  365 * (Number(c.yil) || 0) + 30 * (Number(c.ay) || 0) + (Number(c.gun) || 0);

export function gunMetni(g: number): string {
  const n = Math.max(0, Math.round(g));
  const yil = Math.floor(n / 365);
  const kalan = n % 365;
  const ay = kalan >= 360 ? 0 : Math.floor(kalan / 30);
  const gun = kalan - 30 * ay;
  const parcalar: string[] = [];
  if (yil) parcalar.push(`${yil} yıl`);
  if (ay) parcalar.push(`${ay} ay`);
  if (gun || parcalar.length === 0) parcalar.push(`${gun} gün`);
  return parcalar.join(' ');
}

function tarihEkle(iso: string, gunFark: number) {
  const [y, a, g] = iso.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, a - 1, g) + 86400000 * gunFark).toISOString().slice(0, 10);
}

const buyukOran = (a: readonly [number, number], b: readonly [number, number]) =>
  a[0] / a[1] >= b[0] / b[1] ? a : b;

const TARIH = /^\d{4}-\d{2}-\d{2}$/;
const YIL = 365;
const gunFarki = (a: string, z: string) => Math.round((Date.parse(z) - Date.parse(a)) / 86400000);

/** Doğum gününden itibaren n yılın dolduğu tarih. */
function yasDolumu(dogum: string, yas: number) {
  const [y, a, g] = dogum.split('-').map(Number);
  return new Date(Date.UTC(y + yas, a - 1, g)).toISOString().slice(0, 10);
}

/** Dönemin gün sayısı: çıkış günü sayılmaz, aynı gün bırakılan için 1 gün sayılır. */
export function tutuklulukGunu(d: InfazTutukluluk): number {
  if (!TARIH.test(d.baslangic) || !TARIH.test(d.bitis)) throw new Error('Tutukluluk döneminin başlangıç ve bitiş tarihini girin.');
  const fark = gunFarki(d.baslangic, d.bitis);
  if (fark < 0) throw new Error('Tutukluluk bitiş tarihi başlangıçtan önce olamaz.');
  return Math.max(1, fark);
}

const CEZA_ADI: Record<Exclude<InfazCezaTuru, 'sureli'>, string> = {
  muebbet: 'Müebbet hapis',
  agirlastirilmis: 'Ağırlaştırılmış müebbet hapis',
};

/** Birden fazla hükümde açığa ayrılma ve denetimli serbestlik için en sınırlayıcı koşullar (Yönetmelik m. 6/3). */
function birlesikSuc(suclar: InfazSucTuru[]): InfazSucTuru {
  if (suclar.length === 1) return suclar[0];
  const enKisa = [...suclar].sort((a, b) => (a.acikYil || 7) - (b.acikYil || 7))[0];
  return {
    ...suclar[0],
    gecici6: suclar.every((s) => s.gecici6),
    gecici6Ozel: suclar.every((s) => s.gecici6Ozel),
    gecici10: suclar.every((s) => s.gecici10),
    acikYil: enKisa.acikYil,
    acikAz: enKisa.acikAz,
    dogrudanAcikYok: suclar.some((s) => s.dogrudanAcikYok),
    acikIstisna: suclar.some((s) => s.acikIstisna),
    hakimOnayi: suclar.some((s) => s.hakimOnayi),
    taksirli: suclar.every((s) => s.taksirli),
  };
}

/** 5275 sayılı Kanuna göre infaz, koşullu salıverilme, açık cezaevi ve denetimli serbestlik hesaplar. */
export function infazYatarHesapla(g: InfazGirdi): InfazSonuc {
  const ozelDurum = g.ozelDurum || 'yok';
  const gecici10Uygula = g.gecici10Uygula ?? true;
  const eseKarsi = Boolean(g.eseKarsi);
  const notlar: string[] = [];
  const adimlar: InfazSonuc['adimlar'] = [];

  if (g.dogumTarihi && !TARIH.test(g.dogumTarihi)) throw new Error('Geçerli bir doğum tarihi girin.');
  const girilen: InfazHukum[] = [
    { cezaTuru: g.cezaTuru, ceza: g.ceza, sucTuru: g.sucTuru, sucTarihi: g.sucTarihi, taksirli: g.taksirli },
    ...(g.ekCezalar || []),
  ];

  // 1) Her hüküm kendi koşullu salıverilme oranıyla
  const hukumler = girilen.map((h, sira) => {
    const kacinci = girilen.length > 1 ? `${sira + 1}. ceza: ` : '';
    const cezaTuru = h.cezaTuru || 'sureli';
    const gunSayisi = cezaTuru === 'sureli' ? cezaGunSayisi(h.ceza || {}) : 0;
    if (cezaTuru === 'sureli' && !(gunSayisi > 0)) throw new Error(`${kacinci}Hapis cezası süresi sıfırdan büyük olmalıdır.`);
    if (!h.sucTarihi || !TARIH.test(h.sucTarihi)) throw new Error(`${kacinci}Geçerli bir suç tarihi girin.`);
    const temelSuc = INFAZ_SUC_TURLERI.find((x) => x.id === (h.sucTuru || 'genel')) || INFAZ_SUC_TURLERI[0];
    const orgutlu = temelSuc.id === 'orgut' || temelSuc.id === 'teror' || (sira === 0 && Boolean(g.orgutFaaliyeti));
    const suc: InfazSucTuru = {
      ...temelSuc,
      taksirli: !orgutlu && Boolean(temelSuc.taksirli || (h.taksirli && temelSuc.id === 'genel')),
      ...(orgutlu ? { gecici10: false, acikYil: 1, acikAz: true, dogrudanAcikYok: true, acikIstisna: true, hakimOnayi: true } : {}),
    };
    const cocuk = Boolean(g.dogumTarihi) && h.sucTarihi < yasDolumu(g.dogumTarihi!, 18);
    if (cocuk && h.sucTarihi < yasDolumu(g.dogumTarihi!, 12)) {
      throw new Error(`${kacinci}Suç tarihinde 12 yaşını doldurmamış çocuklara ceza verilmez (TCK m. 31/1). Tarihleri kontrol edin.`);
    }
    if (cocuk && cezaTuru !== 'sureli') {
      throw new Error(`${kacinci}Suç tarihinde 18 yaşını doldurmamış olanlara müebbet hapis yerine süreli hapis verilir (TCK m. 31). Hükümdeki süreyi girin.`);
    }
    // Çocukların suçlarında tekerrür uygulanmaz (TCK m. 58/5); ek cezalara tekerrür işlenmez.
    const tekerrur: InfazTekerrur = sira === 0 && !cocuk ? g.tekerrur || 'yok' : 'yok';

    let oran = suc.oran;
    let dayanak = '5275 s.K. m.107/2';
    if (suc.id === 'genel' || suc.id === 'hirsizlik-yagma' || suc.id === 'yakina-yaralama' || suc.id === 'deprem-oldurme') {
      dayanak = '5275 s.K. m.107/2 (genel kural)';
    } else if (suc.id === 'orgut') dayanak = '5275 s.K. m.107/4';
    else if (suc.id === 'teror') dayanak = '3713 s.K. m.17';
    else if (suc.m108) {
      dayanak = '5275 s.K. m.108/9';
      if (h.sucTarihi < INFAZ_ESIK_TARIHLERI.CINSEL_UYUSTURUCU_34 && suc.oncekiOran) {
        oran = suc.oncekiOran;
        dayanak = '5275 s.K. Geçici m.9/4 (28.06.2014 öncesi suç)';
      }
    }
    if (orgutlu && oran[0] / oran[1] < 2 / 3) {
      oran = [2, 3];
      dayanak = '5275 s.K. m.107/4 (örgüt faaliyeti)';
    }
    if (cocuk && (orgutlu || suc.m108)) {
      oran = [2, 3];
      dayanak = '5275 s.K. m.107/2 (çocuk hükümlü)';
    }
    return { cezaTuru, gunSayisi, suc, temelSuc, orgutlu, cocuk, tekerrur, oran, dayanak, sucTarihi: h.sucTarihi, m108: Boolean(suc.m108) && !cocuk && h.sucTarihi >= INFAZ_ESIK_TARIHLERI.CINSEL_UYUSTURUCU_34 };
  });

  const ana = hukumler[0];
  const tekerrur = ana.tekerrur;
  if (ana.cocuk && g.tekerrur && g.tekerrur !== 'yok') {
    notlar.push('Suç tarihinde 18 yaşını doldurmamış olanların suçlarında tekerrür uygulanmaz (TCK m. 58/5).');
  } else if (ana.suc.taksirli && tekerrur !== 'yok') {
    notlar.push('Kasıtlı suçlarla taksirli suçlar arasında tekerrür uygulanmaz (TCK m. 58/4). Tekerrürü yalnız hükümde yazıyorsa seçin.');
  }
  const oncekiGun = Math.floor(Number(g.tekerrureEsasGun) || 0);
  let tekerrurSiniri = false;
  const sinirNotu = () => {
    tekerrurSiniri = true;
    notlar.push('Tekerrür nedeniyle eklenen süre, tekerrüre esas önceki cezayla sınırlandı (5275 s.K. m.108/2).');
  };

  const hukumSonuclari: InfazHukumSonuc[] = hukumler.map((h) => {
    if (h.cezaTuru !== 'sureli') {
      const agir = h.cezaTuru === 'agirlastirilmis';
      const cocugaKarsi = h === ana && Boolean(g.cocugaKarsi);
      let yil = agir ? 30 : 24;
      let dayanak = '5275 s.K. m.107/2';
      if (h.orgutlu) {
        yil = agir ? 36 : 30;
        dayanak = '5275 s.K. m.107/4 (örgüt faaliyeti veya terör)';
      }
      if (cocugaKarsi || h.m108) {
        yil = agir ? 39 : 33;
        dayanak = cocugaKarsi ? '5275 s.K. m.108/8 (çocuğa karşı işlenen suç)' : '5275 s.K. m.108/9';
      }
      let kosullu = yil * YIL;
      if (h.tekerrur !== 'yok') {
        const tekerrurlu = (agir ? 39 : 33) * YIL;
        if (tekerrurlu > kosullu) {
          const sinirli = h.tekerrur === 'birinci' && oncekiGun > 0 && kosullu + oncekiGun < tekerrurlu;
          kosullu = sinirli ? kosullu + oncekiGun : tekerrurlu;
          dayanak = h.tekerrur === 'ikinci' ? '5275 s.K. m.108/3 (ikinci defa tekerrür)' : '5275 s.K. m.108/1 (tekerrür)';
          if (sinirli) sinirNotu();
        }
      }
      return { ad: CEZA_ADI[h.cezaTuru], sucAdi: h.temelSuc.ad, toplamGun: null, oran: null, kosulluGun: kosullu, dayanak };
    }
    let { oran, dayanak } = h;
    const temelOran = oran;
    if (h.tekerrur !== 'yok') {
      const yeni = buyukOran(oran, h.tekerrur === 'birinci' ? [2, 3] : [3, 4]);
      if (yeni !== oran) dayanak = h.tekerrur === 'birinci' ? '5275 s.K. m.108/1 (tekerrür)' : '5275 s.K. m.108/3 (ikinci defa tekerrür)';
      oran = yeni;
    }
    let kosullu = Math.floor((h.gunSayisi * oran[0]) / oran[1]);
    if (h.tekerrur === 'birinci' && oncekiGun > 0 && oran[0] / oran[1] > temelOran[0] / temelOran[1]) {
      const ustSinir = Math.floor((h.gunSayisi * temelOran[0]) / temelOran[1]) + oncekiGun;
      if (ustSinir < kosullu) {
        kosullu = ustSinir;
        sinirNotu();
      }
    }
    return { ad: gunMetni(h.gunSayisi), sucAdi: h.temelSuc.ad, toplamGun: h.gunSayisi, oran, kosulluGun: kosullu, dayanak };
  });

  const agirSay = hukumler.filter((h) => h.cezaTuru === 'agirlastirilmis').length;
  const muebbetSay = hukumler.filter((h) => h.cezaTuru === 'muebbet').length;
  const omurBoyu = agirSay + muebbetSay > 0;
  const cokluCeza = hukumler.length > 1;
  const toplamGun = omurBoyu ? 0 : hukumler.reduce((t, h) => t + h.gunSayisi, 0);
  const sureliToplam = hukumler.reduce((t, h) => t + h.gunSayisi, 0);
  const cezaAdi = cokluCeza
    ? omurBoyu
      ? [agirSay && `${agirSay > 1 ? `${agirSay} kez ağırlaştırılmış` : 'Ağırlaştırılmış'} müebbet`, muebbetSay && `${muebbetSay > 1 ? `${muebbetSay} kez müebbet` : 'müebbet'}`, sureliToplam && gunMetni(sureliToplam)].filter(Boolean).join(' + ').replace(/^m/, 'M')
      : gunMetni(sureliToplam)
    : hukumSonuclari[0].ad;

  const oran = hukumSonuclari[0].oran ?? ([1, 1] as const);
  const oranDayanak = hukumSonuclari[0].dayanak;
  let kosulluGun = hukumSonuclari.reduce((t, h) => t + h.kosulluGun, 0);
  hukumSonuclari.forEach((h, k) => {
    const onek = cokluCeza ? `${k + 1}. ceza: ` : '';
    adimlar.push({
      baslik: `${onek}koşullu salıverilme süresi`.replace(/^k/, 'K'),
      islem: h.oran
        ? `${h.toplamGun!.toLocaleString('tr-TR')} gün × ${h.oran[0]}/${h.oran[1]}${tekerrurSiniri && k === 0 ? ' (önceki cezayla sınırlı)' : ''} = ${h.kosulluGun.toLocaleString('tr-TR')} gün`
        : `${h.ad} için ${gunMetni(h.kosulluGun)} = ${h.kosulluGun.toLocaleString('tr-TR')} gün`,
      dayanak: h.dayanak,
    });
  });

  // Birden fazla cezada üst sınırlar (m. 107/3, 107/4, 108/1)
  if (cokluCeza) {
    const orgutlu = hukumler.some((h) => h.orgutlu && !h.cocuk);
    const m108 = tekerrur !== 'yok' || hukumler.some((h) => h.m108) || (omurBoyu && Boolean(g.cocugaKarsi));
    const [genel, orgut, tekrar] =
      agirSay > 1 || (agirSay && muebbetSay) || agirSay ? [36, 40, 39] : muebbetSay ? [30, 34, 33] : [28, 32, 32];
    const sinirYil = Math.max(genel, orgutlu ? orgut : 0, m108 ? tekrar : 0);
    const sinirDayanak = orgutlu && sinirYil === orgut ? '5275 s.K. m.107/4' : m108 && sinirYil === tekrar ? '5275 s.K. m.108/1' : '5275 s.K. m.107/3';
    const ham = kosulluGun;
    kosulluGun = agirSay + muebbetSay > 1 ? sinirYil * YIL : Math.min(ham, sinirYil * YIL);
    adimlar.push({
      baslik: 'Cezaların toplanması',
      islem:
        ham > kosulluGun
          ? `Toplam ${ham.toLocaleString('tr-TR')} gün, üst sınır olan ${sinirYil} yıla (${kosulluGun.toLocaleString('tr-TR')} gün) indirildi`
          : `Toplam ${kosulluGun.toLocaleString('tr-TR')} gün (üst sınır ${sinirYil} yıl)`,
      dayanak: `5275 s.K. m.99; ${sinirDayanak.replace('5275 s.K. ', '')}`,
    });
    notlar.push(
      'Birden fazla cezada açığa ayrılma ve denetimli serbestlik için en sınırlayıcı suç ve en yeni suç tarihi esas alındı (Yönetmelik m. 6/3). Toplama kararını infaz hâkimliği verir (5275 s.K. m.99).',
    );
    if (tekerrur !== 'yok') notlar.push('Tekerrür yalnız ilk sıradaki cezaya uygulandı.');
  }

  const suc = birlesikSuc(hukumler.map((h) => h.suc));
  const sucTarihi = hukumler.map((h) => h.sucTarihi).sort().at(-1)!;
  const taksirli = Boolean(suc.taksirli);
  const agirMuebbet = agirSay > 0;

  // Gözaltı ve tutukluluk (TCK m. 63)
  const donemler = g.tutukluluk || [];
  const tarihliMahsup = donemler.reduce((t, x) => t + tutuklulukGunu(x), 0);
  const mahsupGun = Math.max(0, Math.floor(Number(g.mahsupGun) || 0)) + tarihliMahsup;
  const baslangicVar = Boolean(g.infazBaslangic && TARIH.test(g.infazBaslangic));
  const kurumdaCocuk = Boolean(g.dogumTarihi) && (baslangicVar ? g.infazBaslangic! : sucTarihi) < yasDolumu(g.dogumTarihi!, 18);

  // 2) Denetimli serbestlik süresi
  const g6Donemi = sucTarihi <= INFAZ_ESIK_TARIHLERI.GECICI_6;
  const g10Donemi = sucTarihi <= INFAZ_ESIK_TARIHLERI.GECICI_10;
  const dsAciklamalar: string[] = [];
  let temelYil = 1;
  let gecici6 = false;
  let temelAciklama = '5275 s.K. m.105/A/1: koşullu salıverilmeye 1 yıl kala';

  if (g6Donemi && suc.gecici6) {
    temelYil = 3;
    gecici6 = true;
    temelAciklama = "5275 s.K. Geçici m.6/1: 30.03.2020'ye kadar işlenen suçlarda 3 yıl";
  }
  if (ozelDurum === 'kadin-cocuk') {
    const yilAday = g6Donemi && suc.gecici6Ozel ? 4 : 2;
    if (yilAday > temelYil) {
      temelYil = yilAday;
      if (yilAday === 4) gecici6 = true;
      temelAciklama =
        yilAday === 4
          ? '5275 s.K. Geçici m.6/2-a: 0–6 yaş çocuğu olan kadın hükümlüde 4 yıl'
          : '5275 s.K. m.105/A/3-a: 0–6 yaş çocuğu olan kadın hükümlüde 2 yıl';
    }
  } else if (ozelDurum === 'yasli') {
    if (g6Donemi && suc.gecici6Ozel && temelYil < 4) {
      temelYil = 4;
      gecici6 = true;
      temelAciklama = '5275 s.K. Geçici m.6/2-a: 70 yaşını bitirmiş hükümlüde 4 yıl';
    }
  } else if ((ozelDurum === 'agir-hasta' || ozelDurum === 'agir-hasta-65') && temelYil < 3) {
    temelYil = 3;
    temelAciklama = '5275 s.K. m.105/A/3-b: ağır hastalık, engellilik veya kocama halinde 3 yıl';
  }
  // Geçici m. 6/2-b: 65 yaşını bitirmiş ağır hasta hükümlüde azami süre sınırı aranmaz.
  const sinirsizDs = ozelDurum === 'agir-hasta-65' && g6Donemi && suc.gecici6Ozel;
  if (sinirsizDs) {
    gecici6 = true;
    temelAciklama = '5275 s.K. Geçici m.6/2-b: ağır hastalık, engellilik veya kocama nedeniyle hayatını yalnız idame ettiremeyen 65 yaşını bitirmiş hükümlüde süre sınırı aranmaz';
  } else if (ozelDurum === 'agir-hasta-65') {
    notlar.push('65 yaşını bitirmiş ağır hasta hükümlüler için süre sınırı aranmaması kuralı yalnız 30.03.2020 ve öncesinde işlenen, istisna dışındaki suçlarda geçerlidir (5275 s.K. Geçici m.6/2-b).');
  }
  if (agirMuebbet) temelAciklama = 'Ağırlaştırılmış müebbet hükümlüsü açık kuruma ayrılamadığından (Yönetmelik m. 8/1-a) denetimli serbestlik hesaplanmadı';
  dsAciklamalar.push(temelAciklama);

  let ekGun = 0;
  if (gecici10Uygula && g10Donemi && suc.gecici10 && !agirMuebbet && !kurumdaCocuk && !sinirsizDs) {
    ekGun = 1095;
    dsAciklamalar.push(
      '5275 s.K. Geçici m.10/6: 31.07.2023 ve öncesinde işlenen suçlarda 3 yıl erken denetimli serbestlik (en az 3 ay açık ceza infaz kurumunda kalma şartıyla)',
    );
  }
  if (kurumdaCocuk && gecici10Uygula && g10Donemi && suc.gecici10) {
    notlar.push('Geçici m.10/6’daki 3 yıl erken denetimli serbestlik en az 3 ay açık ceza infaz kurumunda kalma şartına bağlı olduğundan çocuk eğitimevi için hesaba katılmadı.');
  }
  const temelGun = agirMuebbet ? 0 : sinirsizDs ? kosulluGun : 365 * temelYil;

  // Yaş nedeniyle gün sayımı (m. 107/5; Geçici m. 6/4). Tarihi bilinmeyen mahsup günleri bir gün sayılır.
  const yasalKosulluGun = kosulluGun;
  let yasKazanimGun = 0;
  if (g.dogumTarihi) {
    const on5 = yasDolumu(g.dogumTarihi, 15);
    const on8 = yasDolumu(g.dogumTarihi, 18);
    const istisnaSuc = hukumler.some(
      (h) => h.sucTarihi >= INFAZ_ESIK_TARIHLERI.COCUK_GUN_ISTISNA && (h.orgutlu || ['kasten-oldurme', 'kasten-oldurme-82def', 'cinsel-saldiri-temel', 'cinsel-nitelikli', 'uyusturucu-ticareti'].includes(h.suc.id)),
    );
    const agirlik = (t: string) => (g6Donemi ? (t < on5 ? 3 : t < on8 ? 2 : 1) : t < on5 && !istisnaSuc ? 2 : 1);
    const kazanim: number[] = [0];
    const isle = (bas: string, adet: number) => {
      for (let k = 0; k < adet; k++) kazanim.push(kazanim[kazanim.length - 1] + agirlik(tarihEkle(bas, k)) - 1);
    };
    donemler.forEach((x) => isle(x.baslangic, tutuklulukGunu(x)));
    for (let k = mahsupGun - tarihliMahsup; k > 0; k--) kazanim.push(kazanim[kazanim.length - 1]);
    if (baslangicVar && g.infazBaslangic! < on8) isle(g.infazBaslangic!, Math.min(kosulluGun, gunFarki(g.infazBaslangic!, on8)));
    const kazanimAt = (n: number) => kazanim[Math.min(Math.max(0, n), kazanim.length - 1)];
    // Yalnız kurumda geçen günler sayılır; denetimli serbestlik dönemi bir gün üzerinden kalır.
    let fiili = 0;
    while (fiili + kazanimAt(Math.max(Math.min(fiili, mahsupGun), fiili - temelGun)) < yasalKosulluGun) fiili++;
    yasKazanimGun = yasalKosulluGun - fiili;
    if (yasKazanimGun > 0) {
      kosulluGun = fiili;
      adimlar.push({
        baslik: 'Yaşa göre gün sayımı',
        islem: `Kurumda geçen günlerin fazla sayılmasıyla ${yasalKosulluGun.toLocaleString('tr-TR')} − ${yasKazanimGun.toLocaleString('tr-TR')} = ${kosulluGun.toLocaleString('tr-TR')} gün`,
        dayanak: g6Donemi ? '5275 s.K. Geçici m.6/4' : '5275 s.K. m.107/5',
      });
    } else if (istisnaSuc && ((baslangicVar && g.infazBaslangic! < on5) || donemler.some((x) => x.baslangic < on5))) {
      notlar.push('Bu suç türünde, 18.08.2026 ve sonrasında işlenen suçlar için 15 yaşına kadar bir günün iki gün sayılması kuralı uygulanmaz (5275 s.K. m.107/5).');
    }
    if (!baslangicVar && kurumdaCocuk) notlar.push('Yaşa göre gün sayımının tam yapılması için kuruma giriş tarihini de girin.');
  }
  const ds = { temelGun, ekGun, toplamGun: temelGun + ekGun, temelYil, gecici6, aciklamalar: dsAciklamalar };

  // 3) Açık ceza infaz kurumuna ayrılma
  const onYilVeUstu = omurBoyu || toplamGun >= 3650;
  const hakimOnayi = Boolean(suc.hakimOnayi) || onYilVeUstu;
  const acikAciklamalar: string[] = [];
  let acik: InfazSonuc['acik'];

  if (agirMuebbet) {
    acikAciklamalar.push('Ağırlaştırılmış müebbet hapis cezasına mahkûm olanlar açık ceza infaz kurumuna ayrılamaz (Yönetmelik m. 8/1-a)');
    acik = {
      durum: 'yok',
      gun: kosulluGun,
      normalGun: kosulluGun,
      kapaliEnAzGun: kosulluGun,
      kalaYil: 0,
      kalaAz: false,
      gecici10: false,
      hakimOnayi: false,
      aciklamalar: acikAciklamalar,
    };
  } else if (kurumdaCocuk) {
    acikAciklamalar.push(
      toplamGun <= (taksirli ? 5 : 3) * 365
        ? `${taksirli ? 'Taksirli suçlardan toplam 5 yıl' : 'Kasıtlı suçlardan toplam 3 yıl'} veya daha az hapis cezası doğrudan çocuk eğitimevinde infaz edilir (5275 s.K. m.15/4)`
        : 'Çocuk kapalı ceza infaz kurumundan çocuk eğitimevine ayrılmaya, en geç üç ayda bir yapılan değerlendirmeyle idare ve gözlem kurulu karar verir (5275 s.K. m.15/3); kanunda sabit bir süre olmadığından kapalı kurum süresi ayrıca hesaplanmadı',
      'Eğitime devam etmeyenler 18, devam edenler 21 yaşını bitirince suç türüne bakılmaksızın açık kuruma gönderilir (Yönetmelik m. 7)',
    );
    acik = {
      durum: 'egitimevi',
      gun: 0,
      normalGun: 0,
      kapaliEnAzGun: 0,
      kalaYil: 0,
      kalaAz: false,
      gecici10: false,
      hakimOnayi: false,
      aciklamalar: acikAciklamalar,
    };
  } else if (!omurBoyu && !suc.dogrudanAcikYok && tekerrur !== 'ikinci' && toplamGun <= (taksirli ? 5 : 3) * 365) {
    acikAciklamalar.push(
      taksirli
        ? 'Taksirli suçlardan toplam 5 yıl veya daha az hapis cezası doğrudan açık ceza infaz kurumunda infaz edilir (5275 s.K. m.14/2-b)'
        : 'Kasıtlı suçlardan toplam 3 yıl veya daha az hapis cezası doğrudan açık ceza infaz kurumunda infaz edilir (5275 s.K. m.14/2-a)',
    );
    acik = {
      durum: 'dogrudan',
      gun: 0,
      normalGun: 0,
      kapaliEnAzGun: 0,
      kalaYil: 0,
      kalaAz: false,
      gecici10: false,
      hakimOnayi: false,
      aciklamalar: acikAciklamalar,
    };
  } else {
    // Müebbet hapiste Yönetmelik m. 6/1-b yalnız koşullu salıverilmeye beş yıl kalmasını arar.
    const kapaliEnAzGun = omurBoyu ? 0 : onYilVeUstu ? Math.ceil(toplamGun / 10) : 30;
    let kalaYil = Math.min(suc.acikYil || 7, omurBoyu ? 5 : 7);
    let kalaAz = Boolean(suc.acikAz) && kalaYil === suc.acikYil;
    if (eseKarsi && suc.acikEsYil) {
      kalaYil = suc.acikEsYil;
      kalaAz = true;
    }
    const normalGun = Math.min(kosulluGun, Math.max(kapaliEnAzGun, kosulluGun - (365 * kalaYil - Number(kalaAz)), 0));
    const kalaMetin = `koşullu salıverilme tarihine ${kalaYil} ${kalaAz ? 'yıldan az' : 'yıl veya daha az'} süre kalması`;
    const tabanMetin = onYilVeUstu ? 'toplam cezanın onda birinin' : '1 ayın';
    const kosulMetin = omurBoyu ? kalaMetin : `${tabanMetin} kurumda geçirilmesi ve ${kalaMetin}`;

    if (suc.acikIstisna) {
      acikAciklamalar.push(
        `Terör ve örgütlü suçlardan hükümlü olanlar kural olarak açık ceza infaz kurumuna ayrılamaz (Yönetmelik m.8/1-ç). Örgütten ayrıldığı idare ve gözlem kurulu kararıyla tespit edilenler, ${kosulMetin} şartıyla ayrılabilir (m.6/2-ç)`,
      );
      acik = {
        durum: 'istisna',
        gun: normalGun,
        normalGun,
        kapaliEnAzGun,
        kalaYil,
        kalaAz,
        gecici10: false,
        hakimOnayi: true,
        aciklamalar: acikAciklamalar,
      };
    } else {
      if (tekerrur === 'ikinci' && !omurBoyu && toplamGun <= 1095 && !suc.dogrudanAcikYok) {
        acikAciklamalar.push('İkinci defa mükerrirler, ceza 3 yıl veya daha az olsa da doğrudan açık kuruma alınmaz (5275 s.K. m.14/2-a)');
      }
      const yonMadde = omurBoyu ? (suc.acikYil && suc.acikYil <= 5 ? 'm.6/1-b ve m.6/2' : 'm.6/1-b') : kalaYil === 7 ? 'm.6/1-a' : kalaYil === 5 ? 'm.6/1-a ve m.6/2-a' : 'm.6/1-a ve m.6/2-b';
      acikAciklamalar.push(`Kapalı kurumdan açığa ayrılma: ${kosulMetin} (Yönetmelik ${yonMadde})`);
      let acikGunHedef = normalGun;
      let acikG10 = false;
      if (gecici10Uygula && g10Donemi && suc.gecici10) {
        const aday = Math.min(kosulluGun, Math.max(onYilVeUstu ? 90 : 30, normalGun - 1095));
        if (aday < normalGun) {
          acikGunHedef = aday;
          acikG10 = true;
          acikAciklamalar.push(
            `31.07.2023 ve öncesinde işlenen suçlarda, ${onYilVeUstu ? '3 ayını' : '1 ayını'} kapalı kurumda geçirip açığa ayrılmasına 3 yıl veya daha az kalanlar açığa ayrılabilir (5275 s.K. Geçici m.10/6)`,
          );
        }
      }
      if (hakimOnayi) acikAciklamalar.push('Açığa ayırma kararı infaz hâkiminin onayından sonra uygulanır (5275 s.K. m.14/4)');
      if (suc.id === 'cinsel-nitelikli') {
        acikAciklamalar.push('TCK 104/2 ve 104/3 bakımından Yönetmelik m.6/2-b uygulanmaz; bu suçlarda genel kural (7 yıl veya daha az) geçerlidir');
      }
      acik = {
        durum: 'kapalidan',
        gun: acikGunHedef,
        normalGun,
        kapaliEnAzGun,
        kalaYil,
        kalaAz,
        gecici10: acikG10,
        hakimOnayi,
        aciklamalar: acikAciklamalar,
      };
    }
  }

  // 4) Kurum süresi ve denetimli serbestlik dengesi
  const temelKurum = Math.max(0, kosulluGun - ds.temelGun);
  let kurumGun = temelKurum;
  let kullanilanEkGun = 0;

  if (ds.ekGun > 0 && temelKurum > 0) {
    const girisAcik = Math.max(acik.gun, mahsupGun);
    const ucAyAcik = Math.min(temelKurum, girisAcik + 90);
    kurumGun = Math.max(temelKurum - ds.ekGun, ucAyAcik);
    kullanilanEkGun = temelKurum - kurumGun;
    if (kurumGun === ucAyAcik && temelKurum - ds.ekGun < ucAyAcik && kullanilanEkGun > 0) {
      notlar.push(
        girisAcik > 0
          ? `3 yıl erken denetimli serbestlikten yararlanmak için en az 3 ay açık ceza infaz kurumunda kalmış olmak gerekir; kurumda geçecek süre açığa ayrılmaya kadar ${gunMetni(girisAcik)}${mahsupGun >= girisAcik ? ' (mahsup edilen süre)' : ''} ve açıkta 3 ay olarak alındı.`
          : '3 yıl erken denetimli serbestlikten yararlanmak için en az 3 ay açık ceza infaz kurumunda kalmış olmak gerekir; kurumda geçecek süre buna göre en az 3 ay alındı.',
      );
    }
  }

  if ((acik.durum === 'kapalidan' || acik.durum === 'istisna') && !ds.gecici6) {
    const minAcik = Math.min(acik.gun, kosulluGun);
    if (kurumGun < minAcik) {
      kurumGun = minAcik;
      kullanilanEkGun = Math.max(0, Math.min(kullanilanEkGun, temelKurum - kurumGun));
      if (acik.durum === 'kapalidan') {
        notlar.push(
          'Denetimli serbestlik için açık ceza infaz kurumuna ayrılma şartlarının oluşması gerekir (5275 s.K. m.105/A/1-2); kurumda geçecek süre açığa ayrılma tarihine göre alındı.',
        );
      }
    }
  }

  if (acik.durum === 'istisna') {
    notlar.push(
      'Terör ve örgütlü suçlarda denetimli serbestlik de açık kuruma ayrılma şartlarının oluşmasına, yani örgütten ayrıldığının idare ve gözlem kurulunca tespitine bağlıdır.',
    );
  }

  let ondaBirGun = 0;
  if (!agirMuebbet && sucTarihi >= INFAZ_ESIK_TARIHLERI.ONDA_BIR) {
    ondaBirGun = Math.min(kosulluGun, Math.max(5, Math.ceil(kosulluGun / 10)));
    if (kurumGun < ondaBirGun) {
      kurumGun = ondaBirGun;
      notlar.push(
        '4 Haziran 2025 ve sonrasında işlenen suçlarda, denetimli serbestlikten önce koşullu salıverilmeye kadar geçirilecek sürenin en az onda biri (en az 5 gün) kurumda geçirilmelidir (5275 s.K. m.105/A/1).',
      );
    }
  }

  const denetimliGun = kosulluGun - kurumGun;
  const kalanKurumGun = Math.max(0, kurumGun - mahsupGun);
  if (mahsupGun > 0 && mahsupGun >= kurumGun) {
    notlar.push('Mahsup edilen süre, kurumda geçirilmesi gereken süreyi karşılıyor.');
  }

  const kapaliGun =
    acik.durum === 'istisna' || acik.durum === 'yok'
      ? kurumGun
      : Math.min(kurumGun, Math.max(acik.gun, mahsupGun));
  const acikGun = kurumGun - kapaliGun;

  if (agirMuebbet) {
    adimlar.push({ baslik: 'Denetimli serbestlik', islem: 'Uygulanmaz; koşullu salıverilmeye kadar kapalı kurumda kalınır', dayanak: 'Yönetmelik m. 8/1-a' });
  } else {
    adimlar.push({
      baslik: 'Denetimli serbestlik',
      islem: sinirsizDs
        ? 'Süre sınırı aranmadan denetimli serbestlik uygulanabilir'
        : `${kosulluGun.toLocaleString('tr-TR')} − ${(kosulluGun - kurumGun).toLocaleString('tr-TR')} = ${kurumGun.toLocaleString('tr-TR')} gün kurumda${kosulluGun - kurumGun < Math.min(kosulluGun, ds.toplamGun) ? ' (açığa ayrılma, asgari kalış veya 3 ay şartı nedeniyle sınırlandı)' : ''}`,
      dayanak: temelAciklama.split(':')[0] + (kullanilanEkGun > 0 ? '; Geçici m.10/6' : ''),
    });
  }
  adimlar.push({
    baslik: 'Gözaltı ve tutukluluğun düşülmesi',
    islem: `${kurumGun.toLocaleString('tr-TR')} − ${mahsupGun.toLocaleString('tr-TR')} = ${kalanKurumGun.toLocaleString('tr-TR')} gün${mahsupGun > kurumGun ? ' (mahsup süresi daha uzun)' : ''}`,
    dayanak: '5237 s.K. (TCK) m.63',
  });
  if (ana.orgutlu && agirMuebbet) {
    notlar.push('Devletin güvenliğine, anayasal düzene ve millî savunmaya karşı suçların örgüt faaliyeti çerçevesinde işlenmesi nedeniyle verilen ağırlaştırılmış müebbette koşullu salıverilme uygulanmaz (5275 s.K. m.107/16).');
  }

  let tarihler: InfazSonuc['tarihler'] = null;
  if (baslangicVar) {
    const giris = g.infazBaslangic!;
    const baslangic = tarihEkle(giris, -mahsupGun);
    const dsHam = tarihEkle(baslangic, kurumGun);
    const acikHam = tarihEkle(baslangic, acik.gun);
    tarihler = {
      baslangic,
      acigaAyrilma: acikHam < giris ? giris : acikHam,
      acikGiriste: (acik.durum === 'kapalidan' || acik.durum === 'istisna') && acikHam <= giris,
      denetimliSerbestlik: dsHam < giris ? giris : dsHam,
      kosulluSaliverilme: tarihEkle(baslangic, kosulluGun),
      hakederekTahliye: omurBoyu ? null : tarihEkle(baslangic, toplamGun),
    };
  }

  return {
    omurBoyu,
    cezaAdi,
    hukumler: hukumSonuclari,
    adimlar,
    yasKazanimGun,
    toplamGun,
    oran,
    oranDayanak,
    kosulluGun,
    tekerrurSiniri,
    ds: { ...ds, kullanilanEkGun },
    acik,
    kurumGun,
    kapaliGun,
    acikGun,
    denetimliGun,
    mahsupGun,
    kalanKurumGun,
    // m. 107/6: kurumda geçirilmesi gereken süre kadar; süreli hapiste hak ederek tahliyeyi geçemez.
    denetimSuresiGun: omurBoyu ? yasalKosulluGun : Math.min(yasalKosulluGun, toplamGun - kosulluGun),
    ondaBirGun,
    notlar,
    tarihler,
  };
}
