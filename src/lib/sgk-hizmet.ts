// SGK Uzun Vade Hizmet Dökümü (e-Devlet JasperReports XML) çözümleme ve özetleme.
// Kaynak: SgkAnaliz masaüstü sayfası. Bağımlılık yok; sayfa betiği ve test aynı fonksiyonları kullanır.
// Hiçbir veri sunucuya gitmez; çağıran kod yalnızca tarayıcıda çalıştırır.

export interface HizmetSatiri {
  kol: string;
  sicil: string;
  ad: string;
  statu: string;
  isyeriNo: string;
  sube: string;
  meslek: string;
  donem: string;
  belge: string;
  giris: string;
  gun: number;
  cikis: string;
  cikisKodu: string;
  kazanc: number;
}

/** İşyeri Ünvan Listesi satırı (e-Devlet PDF'inin son sayfası). */
export interface IsyeriBilgisi {
  ad: string;
  adres: string;
  isKolu: string;
  mahiyet: string;
}

export interface HizmetBelgesi {
  satirlar: HizmetSatiri[];
  isyeriAdlari: Record<string, string>;
  isyeriBilgileri: Record<string, IsyeriBilgisi>;
  kisi: { sicil: string; ad: string; kol: string; statu: string };
}

export interface IsyeriOzeti {
  anahtar: string;
  no: string;
  sube: string;
  ad: string;
  etiket: string;
  gun: number;
  kazanc: number;
  ilk: string;
  son: string;
  mahiyet: string;
  isKolu: string;
  adres: string;
  il: string;
}

export interface Hedef {
  gun4a: number;
  gun4b: number;
  gun4c: number;
  toplam: number;
  eksik: number;
  yuzde: number;
}

export interface Analiz {
  toplamGun: number;
  toplamKazanc: number;
  ilk: string | null;
  son: string | null;
  isyerleri: IsyeriOzeti[];
  mahiyetler: { mahiyet: string; gun: number; isyeri: number }[];
  isKollari: { kod: string; gun: number; isyeri: number }[];
  iller: { il: string; gun: number; isyeri: number }[];
  meslekler: { kod: string; gun: number }[];
  yillar: { yil: string; gun: number }[];
  kollar: { kol: string; gun: number }[];
  asanAylar: { donem: string; gun: number; fazla: number; kayit: number }[];
  fazlaToplam: number;
  kesintiler: { once: string; sonra: string; ay: number }[];
  enUzunSeri: { ay: number; baslangic: string; bitis: string };
  hedef: Hedef;
  tamYil: number;
  eksikYil: number;
}

export const HEDEF_GUN = 7200;

const sayiOku = (s: string) => Number.parseFloat((s || '').replace(',', '.')) || 0;
const temiz = (s: string | undefined) => (s ?? '').trim();

export function donemKarsilastir(a: string, b: string) {
  const [ay, am = 0] = a.split('/').map(Number);
  const [by, bm = 0] = b.split('/').map(Number);
  return ay !== by ? ay - by : am - bm;
}

/** 360 günlük sistem: yıl 360, ay 30 gün. */
export function gunMetni(gun: number) {
  const g = Math.max(0, Math.floor(gun));
  const yil = Math.floor(g / 360);
  const ay = Math.floor((g % 360) / 30);
  const kalan = g % 30;
  const p: string[] = [];
  if (yil) p.push(`${yil} yıl`);
  if (ay) p.push(`${ay} ay`);
  if (kalan || !p.length) p.push(`${kalan} gün`);
  return p.join(' ');
}

interface Hucre {
  tur: string;
  deger: string;
  grup: string;
}

function hucreleriOku(icerik: string): Hucre[] {
  const hucreler: Hucre[] = [];
  for (const cerceve of icerik.match(/<frame>[\s\S]*?<\/frame>/g) ?? []) {
    const sinif = cerceve.match(/value="jrcel (cel_[^"]+)"/);
    const veri = cerceve.match(/<textContent><!\[CDATA\[([\s\S]*?)\]\]><\/textContent>/);
    if (!sinif || !veri) continue;
    const tam = sinif[1];
    const tur = tam.match(/^(cel_.+?)_[^_]+_[^_]+$/)?.[1] ?? tam;
    const eleman = cerceve.match(/<reportElement[^>]*origin="([^"]+)"[^>]*printId="([^"]+)"/);
    hucreler.push({ tur: tur === 'cel_7' ? 'cel_donem' : tur, deger: veri[1], grup: eleman ? `${eleman[1]}:${eleman[2]}` : '' });
  }
  return hucreler;
}

type Ham = Record<string, string>;

function gecerliMi(r: Ham) {
  const gun = temiz(r.cel_gun);
  return (
    temiz(r.cel_ekranSicilNo) !== '' &&
    /^\d+$/.test(gun) &&
    Number.parseInt(gun, 10) > 0 &&
    temiz(r.cel_sgkSigortalilikKolu) !== '' &&
    !(r.cel_sgkSigortalilikKolu ?? '').includes('Toplam')
  );
}

function satiraCevir(r: Ham): HizmetSatiri {
  return {
    kol: temiz(r.cel_sgkSigortalilikKolu),
    sicil: temiz(r.cel_ekranSicilNo),
    ad: temiz(r.cel_adi),
    statu: temiz(r.cel_sgkSigortalilikStatu),
    isyeriNo: temiz(r.cel_isYeriNo),
    sube: temiz(r.cel_subeKodu),
    meslek: temiz(r.cel_meslekKodu),
    donem: temiz(r.cel_donem),
    belge: temiz(r.cel_belgeKoduAdi),
    giris: temiz(r.cel_girisTarihi),
    gun: Number.parseInt(temiz(r.cel_gun), 10) || 0,
    cikis: temiz(r.cel_cikisTarihi),
    cikisKodu: temiz(r.cel_istenCikisKodu),
    kazanc: sayiOku(r.cel_kazanc ?? '0'),
  };
}

export function hizmetBelgesiOku(xml: string): HizmetBelgesi {
  const ham: Ham[] = [];
  const gruplar = new Map<string, Ham>();
  let simdiki: Ham | null = null;
  for (const { tur, deger, grup } of hucreleriOku(xml)) {
    if (tur === 'cel_sgkSigortalilikKolu') {
      if (simdiki && gecerliMi(simdiki)) ham.push(simdiki);
      simdiki = { cel_sgkSigortalilikKolu: deger };
    } else if (simdiki) {
      simdiki[tur] = deger;
    }
    if (grup) {
      const g = gruplar.get(grup) ?? {};
      g[tur] = deger;
      gruplar.set(grup, g);
    }
  }
  if (simdiki && gecerliMi(simdiki)) ham.push(simdiki);

  const isyeriAdlari: Record<string, string> = {};
  for (const g of gruplar.values()) {
    const no = temiz(g.cel_isYeriNo);
    const unvan = temiz(g.cel_isYeriUnvani);
    if (no && unvan && !isyeriAdlari[no]) isyeriAdlari[no] = unvan;
  }
  const satirlar = ham.map(satiraCevir);
  const ilk = satirlar[0];
  return { satirlar, isyeriAdlari, isyeriBilgileri: {}, kisi: { sicil: ilk?.sicil ?? '', ad: ilk?.ad ?? '', kol: ilk?.kol ?? '', statu: ilk?.statu ?? '' } };
}


// ---- e-Devlet barkodlu PDF ("SGK Tescil ve Hizmet Dökümü" + "İşyeri Ünvan Listesi") ----

export interface PdfParca {
  x: number;
  y: number;
  s: string;
}

// kol, statü, sicil, ad soyad, [meslek kodu], işyeri no, ünite, dönem, belge türü, belge kodu, [giriş], gün, PEK/ek gösterge, [çıkış]
const SATIR_KALIBI =
  /^(\(\*\))?(4[abc])\s+(.+?)\s+(\d{6,})\s+([^\d]+?)\s+(?:(\d{4}\.\d{2})\s+)?(\d+)\s+(\d+)\s+(\d{4}\/\d{1,2})\s+(\S+)\s+(.+?)\s+(?:(\d{2}\.\d{2}\.\d{4})\s+)?(\d+)\s+(\d[\d,]*\.\d{2})(?:\s*\/\s*\d+)?(?:\s+(\d{2}\.\d{2}\.\d{4}))?/;
const UNVAN_KALIBI = /^(\d+)\s+(\d+)\s+(\d+)\s+(Özel|Kamu)\s+(.*)$/;

function satirlaraBol(parcalar: PdfParca[]) {
  const sirali = [...parcalar].filter(p => p.s.trim()).sort((a, b) => b.y - a.y || a.x - b.x);
  const satirlar: PdfParca[][] = [];
  let y = Number.NaN;
  for (const p of sirali) {
    if (Number.isNaN(y) || Math.abs(p.y - y) > 3) {
      satirlar.push([]);
      y = p.y;
    }
    satirlar[satirlar.length - 1].push(p);
  }
  return satirlar.map(s => s.sort((a, b) => a.x - b.x));
}

const birlestir = (parcalar: PdfParca[]) => parcalar.map(p => p.s.trim()).join(' ').replace(/\s+/g, ' ').trim();

/** "İş Yeri Adresi" başlığının sol kenarı; başlık kelime kelime bölünmüş gelirse ilk kelimenin konumu alınır. */
function adresBasligi(sayfa: PdfParca[]) {
  const son = sayfa.find(p => /Adresi\s*$/.test(p.s.trim()));
  if (!son) return undefined;
  const ayni = sayfa.filter(p => Math.abs(p.y - son.y) < 2 && p.x <= son.x && p.x > son.x - 80 && /^(İş|Yeri|.*Adresi)\s*$/i.test(p.s.trim()));
  return { x: Math.min(son.x, ...ayni.map(p => p.x)), y: son.y };
}

interface TabloSatiri {
  no: string;
  bilgi: IsyeriBilgisi;
}

/**
 * İşyeri Ünvan Listesi tablosunu konuma göre okur. Uzun unvanlar iki satıra bölündüğünde sayılar satırların arasında
 * ortalandığından, satır birleştirme yerine her öğe y konumuna göre en yakın işyeri numarasına bağlanır.
 */
function unvanTablosunuOku(sayfa: PdfParca[]): TabloSatiri[] {
  const baslik = adresBasligi(sayfa);
  if (!baslik) return [];
  const adresX = baslik.x - 2;
  const altinda = sayfa.filter(p => p.y < baslik.y - 1 && p.s.trim());
  const notSatiri = altinda.find(p => /^Not\s*:?/.test(p.s.trim()));
  const govde = notSatiri ? altinda.filter(p => p.y > notSatiri.y + 1) : altinda;
  const sayilar = govde.filter(p => /^\d{4,}$/.test(p.s.trim()));
  if (!sayilar.length) return [];
  const solX = Math.min(...sayilar.map(p => p.x));
  const baglar = sayilar.filter(p => Math.abs(p.x - solX) < 6);
  // çok satırlı başlığın alt satırları ("Sandık No") ilk işyeri satırından yukarıda kalır; gövdeye katılmaz
  const ilkY = Math.max(...baglar.map(b => b.y));
  const govdeOgeleri = govde.filter(p => p.y <= ilkY + 6);
  const satirlar = new Map<PdfParca, PdfParca[]>(baglar.map(b => [b, []]));
  for (const oge of govdeOgeleri) {
    let en = baglar[0];
    for (const b of baglar) if (Math.abs(b.y - oge.y) < Math.abs(en.y - oge.y)) en = b;
    satirlar.get(en)!.push(oge);
  }
  const cikti: TabloSatiri[] = [];
  for (const [bag, ogeler] of satirlar) {
    const mahiyetOgesi = ogeler.find(p => /^(Özel|Kamu)$/i.test(p.s.trim()));
    if (!mahiyetOgesi) continue;
    const meta = ogeler.filter(p => p.x < mahiyetOgesi.x - 1 && p !== bag).sort((a, b) => a.x - b.x);
    const unvanOgeleri = ogeler.filter(p => p.x > mahiyetOgesi.x + 1 && p.x < adresX).sort((a, b) => b.y - a.y || a.x - b.x);
    const adresOgeleri = ogeler.filter(p => p.x >= adresX).sort((a, b) => b.y - a.y || a.x - b.x);
    cikti.push({
      no: bag.s.trim(),
      bilgi: {
        ad: birlestir(unvanOgeleri),
        adres: birlestir(adresOgeleri),
        isKolu: meta[1]?.s.trim() ?? '',
        mahiyet: mahiyetOgesi.s.trim(),
      },
    });
  }
  return cikti;
}

/**
 * Barkodlu belge PDF'inden çıkarılan metin parçalarından hizmet belgesi üretir.
 * Her sayfa ayrı verilir. Sütun adı olarak "Adresi" başlığının x konumu, işyeri unvanı ile adresi ayırmak için kullanılır.
 */
export function hizmetBelgesiPdfParcalarindan(sayfalar: PdfParca[][]): HizmetBelgesi {
  const satirlar: HizmetSatiri[] = [];
  const isyeriAdlari: Record<string, string> = {};
  const isyeriBilgileri: Record<string, IsyeriBilgisi> = {};
  for (const sayfa of sayfalar) {
    const adresX = adresBasligi(sayfa)?.x;
    const tablo = unvanTablosunuOku(sayfa);
    for (const { no, bilgi } of tablo) {
      if (!isyeriAdlari[no]) {
        isyeriAdlari[no] = bilgi.ad;
        isyeriBilgileri[no] = bilgi;
      }
    }
    for (const parcalar of satirlaraBol(sayfa)) {
      const metin = birlestir(parcalar);
      const unvan = tablo.length ? null : UNVAN_KALIBI.exec(metin);
      if (unvan) {
        const [, no, , isKolu, mahiyet] = unvan;
        const unvanParcalari = parcalar.filter(p => adresX === undefined || p.x < adresX - 2);
        const adresParcalari = adresX === undefined ? [] : parcalar.filter(p => p.x >= adresX - 2);
        const ad = birlestir(unvanParcalari).replace(/^\d+\s+\d+\s+\d+\s+(Özel|Kamu)\s*/, '');
        if (!isyeriAdlari[no]) {
          isyeriAdlari[no] = ad;
          isyeriBilgileri[no] = { ad, adres: birlestir(adresParcalari), isKolu, mahiyet };
        }
        continue;
      }
      const m = SATIR_KALIBI.exec(metin);
      if (!m) continue;
      const gun = Number.parseInt(m[13], 10);
      if (!(gun > 0)) continue;
      satirlar.push({
        kol: (m[1] ?? '') + m[2],
        statu: m[3].trim(),
        sicil: m[4],
        ad: m[5].trim(),
        meslek: m[6] ?? '',
        isyeriNo: m[7],
        sube: m[8],
        donem: m[9],
        belge: m[10],
        giris: m[12] ?? '',
        gun,
        kazanc: Number.parseFloat(m[14].replace(/,/g, '')) || 0,
        cikis: m[15] ?? '',
        cikisKodu: '',
      });
    }
  }
  const ilk = satirlar[0];
  return { satirlar, isyeriAdlari, isyeriBilgileri, kisi: { sicil: ilk?.sicil ?? '', ad: ilk?.ad ?? '', kol: ilk?.kol ?? '', statu: ilk?.statu ?? '' } };
}

const yilOku = (donem: string) => (donem.includes('/') ? donem.split('/')[0] : donem);
const kolGunu = (kollar: Record<string, number>, kol: string) => (kollar[kol] ?? 0) + (kollar[`(*)${kol}`] ?? 0);

function hedefHesapla(kollar: Record<string, number>): Hedef {
  const gun4a = Math.round(kolGunu(kollar, '4a'));
  const gun4b = Math.round(kolGunu(kollar, '4b'));
  const gun4c = Math.round(kolGunu(kollar, '4c'));
  const toplam = gun4a + gun4b + gun4c;
  return { gun4a, gun4b, gun4c, toplam, eksik: Math.max(0, HEDEF_GUN - toplam), yuzde: Math.min(100, (toplam / HEDEF_GUN) * 100) };
}

const ayNo = (d: string) => {
  const [y, m = 1] = d.split('/').map(Number);
  return y * 12 + m;
};

/**
 * Hizmet satırlarını özetler. `otuzaSinirla` açıkken her ayın toplamı en çok 30 gün sayılır
 * (aynı ayda birden fazla işyerinden bildirim olduğunda 360 günlük sisteme uyum için);
 * fazla günler o aydaki satırlara oransal dağıtılır.
 */
export function analizEt(belge: HizmetBelgesi, otuzaSinirla = false): Analiz {
  const { satirlar, isyeriAdlari, isyeriBilgileri } = belge;
  const donemGunu: Record<string, number> = {};
  const donemKayit: Record<string, number> = {};
  for (const r of satirlar) {
    if (!r.donem) continue;
    donemGunu[r.donem] = (donemGunu[r.donem] ?? 0) + r.gun;
    donemKayit[r.donem] = (donemKayit[r.donem] ?? 0) + 1;
  }

  const isyerleri = new Map<string, IsyeriOzeti>();
  const meslekler: Record<string, number> = {};
  const mahiyetler = new Map<string, { gun: number; isyerleri: Set<string> }>();
  const isKollari = new Map<string, { gun: number; isyerleri: Set<string> }>();
  const iller = new Map<string, { gun: number; isyerleri: Set<string> }>();
  const yillar: Record<string, number> = {};
  const kollar: Record<string, number> = {};
  let toplamGun = 0;
  let toplamKazanc = 0;
  let ilk: string | null = null;
  let son: string | null = null;

  for (const r of satirlar) {
    const oran = otuzaSinirla && r.donem && donemGunu[r.donem] > 30 ? 30 / donemGunu[r.donem] : 1;
    const gun = r.gun * oran;
    const meslek = r.meslek || 'Yok';
    const anahtar = r.isyeriNo || `__sube__${r.sube || 'bos'}`;
    toplamGun += gun;
    toplamKazanc += r.kazanc;
    if (r.donem) {
      if (!ilk || donemKarsilastir(r.donem, ilk) < 0) ilk = r.donem;
      if (!son || donemKarsilastir(r.donem, son) > 0) son = r.donem;
    }
    let i = isyerleri.get(anahtar);
    if (!i) {
      const bilgi = isyeriBilgileri[r.isyeriNo];
      i = {
        anahtar,
        mahiyet: bilgi?.mahiyet ?? '',
        isKolu: bilgi?.isKolu ?? '',
        adres: bilgi?.adres ?? '',
        il: bilgi?.ad.match(/_[^/_]+\/([^/_]+)$/)?.[1]?.trim() ?? '',
        no: r.isyeriNo,
        sube: r.sube,
        ad: r.isyeriNo ? isyeriAdlari[r.isyeriNo] ?? '' : 'Şube bazlı kayıt',
        etiket: r.isyeriNo || (r.sube ? `Şube ${r.sube}` : 'İşyeri no yok'),
        gun: 0,
        kazanc: 0,
        ilk: r.donem,
        son: r.donem,
      };
      isyerleri.set(anahtar, i);
    }
    i.gun += gun;
    i.kazanc += r.kazanc;
    if (r.donem) {
      if (!i.ilk || donemKarsilastir(r.donem, i.ilk) < 0) i.ilk = r.donem;
      if (!i.son || donemKarsilastir(r.donem, i.son) > 0) i.son = r.donem;
    }
    meslekler[meslek] = (meslekler[meslek] ?? 0) + gun;
    const ekle = (m: Map<string, { gun: number; isyerleri: Set<string> }>, anahtarAd: string) => {
      if (!anahtarAd) return;
      const k = m.get(anahtarAd) ?? { gun: 0, isyerleri: new Set<string>() };
      k.gun += gun;
      k.isyerleri.add(anahtar);
      m.set(anahtarAd, k);
    };
    ekle(mahiyetler, i.mahiyet);
    ekle(isKollari, i.isKolu);
    ekle(iller, i.il);
    const yil = yilOku(r.donem);
    if (yil) yillar[yil] = (yillar[yil] ?? 0) + gun;
    kollar[r.kol] = (kollar[r.kol] ?? 0) + gun;
  }

  const donemler = Object.keys(donemGunu).sort(donemKarsilastir);
  const asanAylar = donemler
    .filter(d => donemGunu[d] > 30)
    .map(d => ({ donem: d, gun: donemGunu[d], fazla: donemGunu[d] - 30, kayit: donemKayit[d] }));

  const kesintiler: Analiz['kesintiler'] = [];
  let enUzun = { ay: 0, baslangic: '', bitis: '' };
  let seri = 1;
  let seriBasi = donemler[0] ?? '';
  for (let i = 1; i < donemler.length; i++) {
    const fark = ayNo(donemler[i]) - ayNo(donemler[i - 1]);
    if (fark > 1) {
      kesintiler.push({ once: donemler[i - 1], sonra: donemler[i], ay: fark - 1 });
      if (seri > enUzun.ay) enUzun = { ay: seri, baslangic: seriBasi, bitis: donemler[i - 1] };
      seri = 1;
      seriBasi = donemler[i];
    } else {
      seri++;
    }
  }
  if (donemler.length && seri > enUzun.ay) enUzun = { ay: seri, baslangic: seriBasi, bitis: donemler[donemler.length - 1] };

  const yuvarla = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v)]));
  const yillarYuvarli = yuvarla(yillar);
  const yilListesi = Object.entries(yillarYuvarli)
    .map(([yil, gun]) => ({ yil, gun }))
    .sort((a, b) => Number(a.yil) - Number(b.yil));
  const kollarYuvarli = yuvarla(kollar);

  return {
    toplamGun: Math.round(toplamGun),
    toplamKazanc,
    ilk,
    son,
    isyerleri: [...isyerleri.values()].map(i => ({ ...i, gun: Math.round(i.gun) })).sort((a, b) => b.gun - a.gun),
    mahiyetler: [...mahiyetler].map(([mahiyet, v]) => ({ mahiyet, gun: Math.round(v.gun), isyeri: v.isyerleri.size })).sort((a, b) => b.gun - a.gun),
    isKollari: [...isKollari].map(([kod, v]) => ({ kod, gun: Math.round(v.gun), isyeri: v.isyerleri.size })).sort((a, b) => b.gun - a.gun),
    iller: [...iller].map(([il, v]) => ({ il, gun: Math.round(v.gun), isyeri: v.isyerleri.size })).sort((a, b) => b.gun - a.gun),
    meslekler: Object.entries(yuvarla(meslekler)).map(([kod, gun]) => ({ kod, gun })).sort((a, b) => b.gun - a.gun),
    yillar: yilListesi,
    kollar: Object.entries(kollarYuvarli).map(([kol, gun]) => ({ kol, gun })).sort((a, b) => b.gun - a.gun),
    asanAylar,
    fazlaToplam: asanAylar.reduce((t, a) => t + a.fazla, 0),
    kesintiler,
    enUzunSeri: enUzun,
    hedef: hedefHesapla(kollarYuvarli),
    tamYil: yilListesi.filter(y => y.gun >= 360).length,
    eksikYil: yilListesi.filter(y => y.gun > 0 && y.gun < 360).length,
  };
}

export function kolAdi(kol: string) {
  const adlar: Record<string, string> = {
    '4a': 'SSK / İşçi (4/a)',
    '4b': 'Bağ-Kur (4/b)',
    '4c': 'Emekli Sandığı (4/c)',
  };
  const temel = kol.replace('(*)', '');
  return (adlar[temel] ?? kol) + (kol.startsWith('(*)') ? ' · eksik gün' : '');
}

const csvHucre = (v: string | number) => `"${String(v).replace(/"/g, '""').replace(/[\r\n]+/g, ' ')}"`;

export function csvUret(belge: HizmetBelgesi, meslekAdi: (kod: string) => string) {
  const baslik = ['Sicil No', 'Ad', 'Sigorta Kolu', 'Statü', 'İşyeri No', 'İşyeri Unvanı', 'Mahiyet', 'İş Kolu', 'Adres', 'Ünite', 'Meslek Kodu', 'Meslek Adı', 'Dönem', 'Belge Türü', 'Giriş Tarihi', 'Gün', 'Çıkış Tarihi', 'Çıkış Kodu'];
  const satirlar = belge.satirlar.map(r =>
    [r.sicil, r.ad, r.kol, r.statu, r.isyeriNo, belge.isyeriAdlari[r.isyeriNo] ?? '', belge.isyeriBilgileri[r.isyeriNo]?.mahiyet ?? '', belge.isyeriBilgileri[r.isyeriNo]?.isKolu ?? '', belge.isyeriBilgileri[r.isyeriNo]?.adres ?? '', r.sube, r.meslek, meslekAdi(r.meslek), r.donem, r.belge, r.giris, r.gun, r.cikis, r.cikisKodu].map(csvHucre).join(';'),
  );
  return [baslik.map(csvHucre).join(';'), ...satirlar].join('\r\n');
}
