// 5275 sayılı Ceza ve Güvenlik Tedbirlerinin İnfazı Hakkında Kanun ve Açık Ceza İnfaz Kurumlarına Ayrılma Yönetmeliği
// kapsamında süreli hapis cezası infaz, koşullu salıverilme, açık cezaevi ve denetimli serbestlik hesaplama motoru.

export const INFAZ_ESIK_TARIHLERI = {
  CINSEL_UYUSTURUCU_34: '2014-06-28',
  GECICI_6: '2020-03-30',
  GECICI_10: '2023-07-31',
  ONDA_BIR: '2025-06-04',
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
export type InfazOzelDurum = 'yok' | 'kadin-cocuk' | 'yasli' | 'agir-hasta';

export interface InfazGirdi {
  ceza: { yil?: number; ay?: number; gun?: number };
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
}

export interface InfazSonuc {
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
    durum: 'dogrudan' | 'kapalidan' | 'istisna';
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
    hakederekTahliye: string;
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

/** 5275 sayılı Kanuna göre infaz, koşullu salıverilme, açık cezaevi ve denetimli serbestlik hesaplar. */
export function infazYatarHesapla(g: InfazGirdi): InfazSonuc {
  const toplamGun = cezaGunSayisi(g.ceza || {});
  if (!(toplamGun > 0)) throw new Error('Hapis cezası süresi sıfırdan büyük olmalıdır.');
  if (!g.sucTarihi || !/^\d{4}-\d{2}-\d{2}$/.test(g.sucTarihi)) throw new Error('Geçerli bir suç tarihi girin.');

  const sucTuruId = g.sucTuru || 'genel';
  const tekerrur = g.tekerrur || 'yok';
  const ozelDurum = g.ozelDurum || 'yok';
  const mahsupGun = Math.max(0, Math.floor(Number(g.mahsupGun) || 0));
  const gecici10Uygula = g.gecici10Uygula ?? true;
  const taksirli = Boolean(g.taksirli) && sucTuruId === 'genel';
  const eseKarsi = Boolean(g.eseKarsi);

  const suc = INFAZ_SUC_TURLERI.find((x) => x.id === sucTuruId) || INFAZ_SUC_TURLERI[0];

  // 1) Koşullu salıverilme oranı
  let oran = suc.oran;
  let oranDayanak = '5275 s.K. m.107/2';
  if (suc.id === 'genel' || suc.id === 'hirsizlik-yagma' || suc.id === 'yakina-yaralama') {
    oranDayanak = '5275 s.K. m.107/2 (genel kural)';
  } else if (suc.id === 'orgut') {
    oranDayanak = '5275 s.K. m.107/4';
  } else if (suc.id === 'teror') {
    oranDayanak = '3713 s.K. m.17';
  } else if (suc.id === 'cinsel-nitelikli' || suc.id === 'uyusturucu-ticareti') {
    oranDayanak = '5275 s.K. m.108/9';
    if (g.sucTarihi < INFAZ_ESIK_TARIHLERI.CINSEL_UYUSTURUCU_34 && suc.oncekiOran) {
      oran = suc.oncekiOran;
      oranDayanak = '5275 s.K. Geçici m.9/4 (28.06.2014 öncesi suç)';
    }
  }
  const temelOran = oran;
  if (tekerrur === 'birinci') {
    const yeniOran = buyukOran(oran, [2, 3]);
    if (yeniOran !== oran) oranDayanak = '5275 s.K. m.108/1 (tekerrür)';
    oran = yeniOran;
  } else if (tekerrur === 'ikinci') {
    const yeniOran = buyukOran(oran, [3, 4]);
    if (yeniOran !== oran) oranDayanak = '5275 s.K. m.108/3 (ikinci defa tekerrür)';
    oran = yeniOran;
  }

  const notlar: string[] = [];
  let kosulluGun = Math.floor((toplamGun * oran[0]) / oran[1]);
  let tekerrurSiniri = false;
  const oncekiGun = Math.floor(Number(g.tekerrureEsasGun) || 0);
  if (tekerrur === 'birinci' && oncekiGun > 0 && oran[0] / oran[1] > temelOran[0] / temelOran[1]) {
    const ustSinir = Math.floor((toplamGun * temelOran[0]) / temelOran[1]) + oncekiGun;
    if (ustSinir < kosulluGun) {
      kosulluGun = ustSinir;
      tekerrurSiniri = true;
      notlar.push('Tekerrür nedeniyle eklenen süre, tekerrüre esas önceki cezayla sınırlandı (5275 s.K. m.108/2).');
    }
  }

  // 2) Denetimli serbestlik süresi
  const g6Donemi = g.sucTarihi <= INFAZ_ESIK_TARIHLERI.GECICI_6;
  const g10Donemi = g.sucTarihi <= INFAZ_ESIK_TARIHLERI.GECICI_10;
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
  } else if (ozelDurum === 'agir-hasta' && temelYil < 3) {
    temelYil = 3;
    temelAciklama = '5275 s.K. m.105/A/3-b: ağır hastalık, engellilik veya kocama halinde 3 yıl';
  }
  dsAciklamalar.push(temelAciklama);

  let ekGun = 0;
  if (gecici10Uygula && g10Donemi && suc.gecici10) {
    ekGun = 1095;
    dsAciklamalar.push(
      '5275 s.K. Geçici m.10/6: 31.07.2023 ve öncesinde işlenen suçlarda 3 yıl erken denetimli serbestlik (en az 3 ay açık ceza infaz kurumunda kalma şartıyla)',
    );
  }
  const temelGun = 365 * temelYil;
  const ds = { temelGun, ekGun, toplamGun: temelGun + ekGun, temelYil, gecici6, aciklamalar: dsAciklamalar };

  // 3) Açık ceza infaz kurumuna ayrılma
  const onYilVeUstu = toplamGun >= 3650;
  let hakimOnayi = Boolean(suc.hakimOnayi) || onYilVeUstu;
  const acikAciklamalar: string[] = [];
  let acik: InfazSonuc['acik'];

  if (!suc.dogrudanAcikYok && tekerrur !== 'ikinci' && toplamGun <= (taksirli ? 5 : 3) * 365) {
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
    const kapaliEnAzGun = onYilVeUstu ? Math.ceil(toplamGun / 10) : 30;
    let kalaYil = suc.acikYil || 7;
    let kalaAz = Boolean(suc.acikAz);
    if (eseKarsi && suc.acikEsYil) {
      kalaYil = suc.acikEsYil;
      kalaAz = true;
    }
    const normalGun = Math.min(kosulluGun, Math.max(kapaliEnAzGun, kosulluGun - (365 * kalaYil - Number(kalaAz)), 0));
    const kalaMetin = `koşullu salıverilme tarihine ${kalaYil} ${kalaAz ? 'yıldan az' : 'yıl veya daha az'} süre kalması`;
    const tabanMetin = onYilVeUstu ? 'toplam cezanın onda birinin' : '1 ayın';

    if (suc.acikIstisna) {
      acikAciklamalar.push(
        `Terör ve örgütlü suçlardan hükümlü olanlar kural olarak açık ceza infaz kurumuna ayrılamaz (Yönetmelik m.8/1-ç). Örgütten ayrıldığı idare ve gözlem kurulu kararıyla tespit edilenler, ${tabanMetin} kurumda geçirilmesi ve ${kalaMetin} şartıyla ayrılabilir (m.6/2-ç)`,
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
      if (tekerrur === 'ikinci' && toplamGun <= 1095 && !suc.dogrudanAcikYok) {
        acikAciklamalar.push('İkinci defa mükerrirler, ceza 3 yıl veya daha az olsa da doğrudan açık kuruma alınmaz (5275 s.K. m.14/2-a)');
      }
      const yonMadde = kalaYil === 7 ? 'm.6/1-a' : kalaYil === 5 ? 'm.6/1-a ve m.6/2-a' : 'm.6/1-a ve m.6/2-b';
      acikAciklamalar.push(`Kapalı kurumdan açığa ayrılma: ${tabanMetin} kurumda geçirilmesi ve ${kalaMetin} (Yönetmelik ${yonMadde})`);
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
    const girisAcik = Math.max(acik.durum === 'dogrudan' ? 0 : acik.gun, mahsupGun);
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

  if (acik.durum !== 'dogrudan' && !ds.gecici6) {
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
  if (g.sucTarihi >= INFAZ_ESIK_TARIHLERI.ONDA_BIR) {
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
    acik.durum === 'istisna'
      ? kurumGun
      : Math.min(kurumGun, Math.max(acik.durum === 'dogrudan' ? 0 : acik.gun, mahsupGun));
  const acikGun = kurumGun - kapaliGun;

  let tarihler: InfazSonuc['tarihler'] = null;
  if (g.infazBaslangic && /^\d{4}-\d{2}-\d{2}$/.test(g.infazBaslangic)) {
    const baslangic = tarihEkle(g.infazBaslangic, -mahsupGun);
    const dsHam = tarihEkle(baslangic, kurumGun);
    const acikHam = tarihEkle(baslangic, acik.gun);
    tarihler = {
      baslangic,
      acigaAyrilma: acikHam < g.infazBaslangic ? g.infazBaslangic : acikHam,
      acikGiriste: acik.durum !== 'dogrudan' && acikHam <= g.infazBaslangic,
      denetimliSerbestlik: dsHam < g.infazBaslangic ? g.infazBaslangic : dsHam,
      kosulluSaliverilme: tarihEkle(baslangic, kosulluGun),
      hakederekTahliye: tarihEkle(baslangic, toplamGun),
    };
  }

  return {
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
    denetimSuresiGun: toplamGun - kosulluGun,
    ondaBirGun,
    notlar,
    tarihler,
  };
}
