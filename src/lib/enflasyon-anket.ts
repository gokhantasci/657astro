import type { EnflasyonGirdi, EnflasyonSonuc, KatsayiSeti, Sabitler } from './enflasyon';

export interface TcmbPkaKayit {
  kaynak: 'tcmb-pka';
  yil: number;
  ay: number;
  donemEtiket: string;
  yayinTarihi: string;
  anketTarihleri?: string;
  katilimci: number | null;
  kaynakUrl: string;
  pdfSha256?: string;
  cariAy: number;
  birAySonra: number;
  ikiAySonra: number;
  cariYilSonu: number;
  onIkiAySonra: number;
  gelecekYilSonu: number | null;
  yirmiDortAySonra: number;
  besYilSonra: number | null;
  dolarCariAy: number | null;
  dolarYilSonu: number | null;
  dolar12Ay: number | null;
  repoFaizi: number | null;
  politikaFaizi: number | null;
  buyumeCariYil: number | null;
  buyumeGelecekYil: number | null;
}

export interface AaFinansKayit {
  kaynak: 'aa-finans';
  yil: number;
  ay: number;
  donemEtiket: string;
  yayinTarihi: string;
  haberBasligi: string;
  kaynakUrl: string;
  katilimci: number | null;
  aylikOrtalama: number;
  aylikMin: number | null;
  aylikMax: number | null;
  yillikBeklenti: number | null;
  yilSonuOrtalama: number | null;
}

export interface BeklentiAySatiri {
  yil: number;
  ay: number;
  degisim: number | null;
}

export interface BirlestirilmisBeklenti {
  aciklama: string;
  kaynak: string;
  tarih: string;
  aylar: BeklentiAySatiri[];
  kaynakDetaylari: {
    yil: number;
    ay: number;
    etiket: string;
    degisim: number;
    kaynakAd: string;
    kaynakUrl: string;
    yayinTarihi: string;
  }[];
}

export interface EnflasyonAktifDonem {
  kayitTarihi: string;
  kaynakUrl: string;
  endeksTabani: string;
  baslik: string;
  kisa: string;
  baz_endeks: { yil: number; ay: number; deger: number };
  toplu_sozlesme: { ad: string; yil: number; ay: number; zam: number };
  sonraki_zam: { yil: number; ay: number; zam: number };
  aylar: { yil: number; ay: number; degisim?: number; endeks?: number }[];
  kaynak: string;
}

export interface EnflasyonAnketDepo {
  guncellemeTarihi: string;
  aktifHaberSlug: string;
  tcmb: TcmbPkaKayit | null;
  aa: AaFinansKayit | null;
  gecmis: {
    tcmb: TcmbPkaKayit[];
    aa: AaFinansKayit[];
  };
}

export interface BeklentiHaberCikti {
  slug: string;
  dosyaAdi: string;
  markdown: string;
  title: string;
  date: string;
  updated?: string;
}

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const AY_SLUGLAR = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'];

const norm = (s: string) =>
  s.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const normAylar = AYLAR.map(norm);

export const ayEkle = (yil: number, ay: number, fark: number): { yil: number; ay: number } => {
  const toplam = yil * 12 + (ay - 1) + fark;
  return { yil: Math.floor(toplam / 12), ay: (toplam % 12) + 1 };
};

export const ayEtiketi = (yil: number, ay: number) => `${AYLAR[ay - 1]} ${yil}`;

const trSayi = (ham: string): number => {
  const temiz = ham.trim().replace(/\./g, '').replace(',', '.');
  const n = Number(temiz);
  if (!Number.isFinite(n)) throw new Error(`Geçersiz sayısal değer: "${ham}"`);
  return n;
};

const ondalikliSayilar = (parca: string): number[] => {
  const eslesmeler = parca.match(/-?\d{1,4},\d+/g) ?? [];
  return eslesmeler.map(trSayi);
};

const yuzdeFmt = (n: number) => `%${n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const ondalikFmt = (n: number) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const tlFmt = (n: number) => `${n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL`;

export function ayAdiIndeks(metin: string): number {
  const n = norm(metin);
  for (let i = 0; i < normAylar.length; i++) {
    if (n.includes(normAylar[i])) return i + 1;
  }
  return 0;
}

export function tcmbPkaMetniniCoz(
  metin: string,
  kaynakUrl: string,
  yayinTarihi?: string,
  pdfSha256?: string,
): TcmbPkaKayit {
  const birlesik = metin.replace(/\r/g, '');
  const donemM =
    birlesik.match(/Piyasa Katılımcıları Anketi\s*\|\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+(20\d{2})/i) ||
    birlesik.match(/(20\d{2})\s+yılı\s+([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+ayı\s+Piyasa Katılımcıları Anketi/i);

  let ay = 0;
  let yil = 0;
  if (donemM) {
    if (/^\d{4}$/.test(donemM[1])) {
      yil = Number(donemM[1]);
      ay = ayAdiIndeks(donemM[2]);
    } else {
      ay = ayAdiIndeks(donemM[1]);
      yil = Number(donemM[2]);
    }
  }
  if (!ay || !yil) {
    throw new Error('TCMB PKA PDF metninde anket dönemi (ay ve yıl) bulunamadı.');
  }

  const katilimciM = birlesik.match(/(\d+)\s+katılımcı\s+tarafından\s+yanıtlanmış/i);
  const anketTarihleriM = birlesik.match(/(\d{1,2}\s*[–-]\s*\d{1,2}\s+[A-Za-zÇĞİÖŞÜçğıöşü]+\s+20\d{2})\s+tarihleri/i);
  const temizAnketTarihi = anketTarihleriM?.[1]?.replace(/\s*[–-]\s*/g, '–').replace(/\s+/g, ' ').trim();

  const tufeBas = birlesik.search(/Tüketici enflasyonu beklentiniz nedir\?/i);
  if (tufeBas < 0) throw new Error('TCMB PKA PDF son sayfasında TÜFE beklenti satırı bulunamadı.');
  const tufeSon = birlesik.indexOf('Bankalararası döviz piyasası', tufeBas);
  const tufeBlok = birlesik.slice(tufeBas, tufeSon > tufeBas ? tufeSon : tufeBas + 600);
  const tufeSayilar = ondalikliSayilar(tufeBlok);
  if (tufeSayilar.length < 7) {
    throw new Error(`TCMB PKA TÜFE beklenti satırından yeterli değer çıkmadı (${tufeSayilar.length}).`);
  }

  const [cariAy, birAySonra, ikiAySonra, cariYilSonu, onIkiAySonra] = tufeSayilar;
  const gelecekYilSonu = tufeSayilar.length >= 8 ? tufeSayilar[5] : null;
  const yirmiDortAySonra = tufeSayilar.length >= 8 ? tufeSayilar[6] : tufeSayilar[5];
  const besYilSonra = tufeSayilar.length >= 8 ? tufeSayilar[7] : (tufeSayilar[6] ?? null);

  const dolarBas = tufeSon > 0 ? tufeSon : birlesik.search(/Bankalararası döviz piyasası/i);
  const dolarSon = birlesik.indexOf('Yıllık cari işlemler', Math.max(0, dolarBas));
  const dolarSayilar = dolarBas >= 0 ? ondalikliSayilar(birlesik.slice(dolarBas, dolarSon > dolarBas ? dolarSon : dolarBas + 350)) : [];

  const gsyhBas = birlesik.search(/Yıllık GSYH büyüme beklentiniz nedir\?/i);
  const gsyhSon = birlesik.indexOf('Cari Ay Sonu', Math.max(0, gsyhBas));
  const gsyhSayilar = gsyhBas >= 0 ? ondalikliSayilar(birlesik.slice(gsyhBas, gsyhSon > gsyhBas ? gsyhSon : gsyhBas + 250)) : [];

  const repoBas = birlesik.search(/gecelik faiz oranı beklentiniz nedir\?/i);
  const repoSon = birlesik.indexOf('İlk Toplantı', Math.max(0, repoBas));
  const repoSayilar = repoBas >= 0 ? ondalikliSayilar(birlesik.slice(repoBas, repoSon > repoBas ? repoSon : repoBas + 200)) : [];

  const politikaBas = birlesik.search(/politika faiz oranı beklentiniz/i);
  const ilkToplantiBas = repoBas >= 0 ? birlesik.indexOf('İlk Toplantı', repoBas) : -1;
  const politikaSayilar =
    politikaBas >= 0
      ? ondalikliSayilar(
          birlesik.slice(ilkToplantiBas >= 0 ? ilkToplantiBas : Math.max(0, politikaBas - 180), politikaBas + 300),
        )
      : [];

  // pdftotext sütunları sürüme göre farklı sırayla verir: dolar kurları kendi başlığından önce
  // (TÜFE değerlerinin ardından), cari denge ile GSYH değerleri ise tek blokta gelebilir.
  const dolar = dolarSayilar.length >= 3 ? dolarSayilar : tufeSayilar.slice(8, 11);
  // Dört değer varsa ilk ikisi cari denge (milyar USD), son ikisi büyümedir (%).
  const buyume = gsyhSayilar.length >= 4 ? gsyhSayilar.slice(2, 4) : gsyhSayilar;

  const sonYayin =
    yayinTarihi && /^\d{4}-\d{2}-\d{2}$/.test(yayinTarihi)
      ? yayinTarihi
      : `${yil}-${String(ay).padStart(2, '0')}-15`;

  return {
    kaynak: 'tcmb-pka',
    yil,
    ay,
    donemEtiket: ayEtiketi(yil, ay),
    yayinTarihi: sonYayin,
    anketTarihleri: temizAnketTarihi,
    katilimci: katilimciM ? Number(katilimciM[1]) : null,
    kaynakUrl,
    pdfSha256,
    cariAy,
    birAySonra,
    ikiAySonra,
    cariYilSonu,
    onIkiAySonra,
    gelecekYilSonu,
    yirmiDortAySonra,
    besYilSonra,
    dolarCariAy: dolar[0] ?? null,
    dolarYilSonu: dolar[1] ?? null,
    dolar12Ay: dolar[2] ?? null,
    repoFaizi: repoSayilar[0] ?? null,
    politikaFaizi: politikaSayilar[0] ?? null,
    buyumeCariYil: buyume[0] ?? null,
    buyumeGelecekYil: buyume[1] ?? null,
  };
}

function entityCoz(s: string): string {
  return s
    .replace(/&#x27;|&#39;|&apos;/gi, "'")
    .replace(/&rsquo;|&lsquo;/gi, '’')
    .replace(/&quot;/gi, '"')
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, kod) => String.fromCharCode(Number(kod)));
}

export function aaFinansHtmlCoz(html: string, kaynakUrl: string): AaFinansKayit {
  const temizHtml = html;
  const baslik = entityCoz(
    temizHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '') ||
      temizHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, '') ||
      '',
  )
    .replace(/\s+/g, ' ')
    .trim();

  const yayinRaw =
    temizHtml.match(/article:published_time[^>]*content="([^"]+)"/i)?.[1] ||
    temizHtml.match(/datePublished"\s*:\s*"([^"]+)"/i)?.[1] ||
    '';
  const yayinM = yayinRaw.match(/(\d{4}-\d{2}-\d{2})/);
  const metin = entityCoz(
    temizHtml
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();

  let yayinTarihi = yayinM?.[1] ?? '';
  if (!yayinTarihi) {
    const trTarihM = metin.match(/(\d{1,2})\s+([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+(20\d{2})/);
    const tAy = trTarihM ? ayAdiIndeks(trTarihM[2]) : 0;
    if (trTarihM && tAy) {
      yayinTarihi = `${trTarihM[3]}-${String(tAy).padStart(2, '0')}-${trTarihM[1].padStart(2, '0')}`;
    }
  }
  if (!yayinTarihi) throw new Error('AA Finans haberinin yayın tarihi tespit edilemedi.');

  const baslikAy = ayAdiIndeks(baslik);
  const govdeAyM = metin.match(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+ayı\s+(?:aylık\s+)?enflasyon\s+beklenti/i);
  const ay = baslikAy || (govdeAyM ? ayAdiIndeks(govdeAyM[1]) : 0);
  if (!ay) throw new Error('AA Finans anketinin hedef ayı tespit edilemedi.');

  const yayinYil = Number(yayinTarihi.slice(0, 4));
  const yayinAy = Number(yayinTarihi.slice(5, 7));
  const yil = ay === 1 && yayinAy === 12 ? yayinYil + 1 : ay === 12 && yayinAy === 1 ? yayinYil - 1 : yayinYil;

  const katilimciM = metin.match(/(\d+)\s+ekonomistin\s+katılımıyla/i);
  const aylikOrtM =
    metin.match(/aylık\s+enflasyon\s+beklentilerinin\s+ortalaması\s+yüzde\s+(-?\d{1,3},\d+)/i) ||
    metin.match(/TÜFE['’]?nin\s+[A-Za-zÇĞİÖŞÜçğıöşü]+(?:da|de|ta|te)\s+yüzde\s+(-?\d{1,3},\d+)\s+artacağ/i);
  if (!aylikOrtM) throw new Error('AA Finans haberinde aylık enflasyon beklenti ortalaması bulunamadı.');

  const aralikM = metin.match(/yüzde\s+(-?\d{1,3},\d+)\s+ile\s+yüzde\s+(-?\d{1,3},\d+)\s+arasında/i);
  const yillikM = metin.match(/yıllık\s+enflasyonun\s+[A-Za-zÇĞİÖŞÜçğıöşü]+(?:da|de|ta|te)\s+yüzde\s+(-?\d{1,3},\d+)/i);
  const yilSonuM = metin.match(/yıl\s+sonu\s+enflasyon\s+beklentilerinin\s+ortalaması\s+yüzde\s+(-?\d{1,3},\d+)/i);

  return {
    kaynak: 'aa-finans',
    yil,
    ay,
    donemEtiket: ayEtiketi(yil, ay),
    yayinTarihi,
    haberBasligi: baslik || `AA Finans ${ayEtiketi(yil, ay)} Enflasyon Beklenti Anketi`,
    kaynakUrl,
    katilimci: katilimciM ? Number(katilimciM[1]) : null,
    aylikOrtalama: trSayi(aylikOrtM[1]),
    aylikMin: aralikM ? trSayi(aralikM[1]) : null,
    aylikMax: aralikM ? trSayi(aralikM[2]) : null,
    yillikBeklenti: yillikM ? trSayi(yillikM[1]) : null,
    yilSonuOrtalama: yilSonuM ? trSayi(yilSonuM[1]) : null,
  };
}

export function beklentileriBirlestir(
  enflasyonAktif: EnflasyonAktifDonem,
  tcmb: TcmbPkaKayit | null,
  aa: AaFinansKayit | null,
): BirlestirilmisBeklenti {
  const anahtar = (y: number, a: number) => `${y}-${String(a).padStart(2, '0')}`;
  const tcmbHarita = new Map<string, { degisim: number; tarih: string; url: string; ad: string }>();
  if (tcmb) {
    const a1 = ayEkle(tcmb.yil, tcmb.ay, 1);
    const a2 = ayEkle(tcmb.yil, tcmb.ay, 2);
    const ad = `TCMB Piyasa Katılımcıları Anketi (${tcmb.donemEtiket})`;
    tcmbHarita.set(anahtar(tcmb.yil, tcmb.ay), { degisim: tcmb.cariAy, tarih: tcmb.yayinTarihi, url: tcmb.kaynakUrl, ad });
    tcmbHarita.set(anahtar(a1.yil, a1.ay), { degisim: tcmb.birAySonra, tarih: tcmb.yayinTarihi, url: tcmb.kaynakUrl, ad });
    tcmbHarita.set(anahtar(a2.yil, a2.ay), { degisim: tcmb.ikiAySonra, tarih: tcmb.yayinTarihi, url: tcmb.kaynakUrl, ad });
  }

  const aaHarita = new Map<string, { degisim: number; tarih: string; url: string; ad: string }>();
  if (aa) {
    aaHarita.set(anahtar(aa.yil, aa.ay), {
      degisim: aa.aylikOrtalama,
      tarih: aa.yayinTarihi,
      url: aa.kaynakUrl,
      ad: `AA Finans Enflasyon Beklenti Anketi (${aa.donemEtiket}${aa.katilimci ? `, ${aa.katilimci} ekonomist` : ''})`,
    });
  }

  const aciklanmayan = enflasyonAktif.aylar.filter((a) => a.endeks === undefined);
  const aylar: BeklentiAySatiri[] = [];
  const kaynakDetaylari: BirlestirilmisBeklenti['kaynakDetaylari'] = [];

  for (const a of aciklanmayan) {
    const k = anahtar(a.yil, a.ay);
    const tKayit = tcmbHarita.get(k);
    const aaKayit = aaHarita.get(k);
    let secilen = tKayit ?? aaKayit ?? null;
    if (tKayit && aaKayit) {
      secilen = aaKayit.tarih >= tKayit.tarih ? aaKayit : tKayit;
    }
    aylar.push({ yil: a.yil, ay: a.ay, degisim: secilen ? secilen.degisim : null });
    if (secilen) {
      kaynakDetaylari.push({
        yil: a.yil,
        ay: a.ay,
        etiket: ayEtiketi(a.yil, a.ay),
        degisim: secilen.degisim,
        kaynakAd: secilen.ad,
        kaynakUrl: secilen.url,
        yayinTarihi: secilen.tarih,
      });
    }
  }

  const enYeni = [...kaynakDetaylari].sort((x, y) => y.yayinTarihi.localeCompare(x.yayinTarihi))[0];
  const tarih = enYeni?.yayinTarihi ?? tcmb?.yayinTarihi ?? aa?.yayinTarihi ?? null;
  const kaynak = enYeni?.kaynakUrl ?? aa?.kaynakUrl ?? tcmb?.kaynakUrl ?? null;
  const ozetParcalari = kaynakDetaylari.map((d) => `${d.etiket} oranı (${yuzdeFmt(d.degisim)}) ${d.kaynakAd}`);
  const aciklama = ozetParcalari.length
    ? `Yalnız açıklanmayan ayların ortak beklentileri. ${ozetParcalari.join('; ')} verisinden otomatik alınmıştır. Resmî TÜİK verisine yazılmaz.`
    : 'Açıklanmayan aylar için güncel beklenti kaydı bulunmuyor.';

  if (!tarih || !kaynak) {
    throw new Error('Beklenti verisi birleştirilemedi: geçerli tarih ve kaynak URL bulunamadı.');
  }

  return { aciklama, kaynak, tarih, aylar, kaynakDetaylari };
}

export function beklentiHaberSlug(hedefYil: number, hedefAy: number): string {
  if (hedefYil === 2026 && hedefAy === 11) {
    return 'kasim-2026-enflasyon-beklentisi-aciklandi-memura-ocakta-yuzde-8-50-zam';
  }
  return `${hedefYil}-${AY_SLUGLAR[hedefAy - 1]}-ayi-enflasyon-beklentisi`;
}

export function beklentiHaberiUret(param: {
  enflasyonAktif: EnflasyonAktifDonem;
  beklentiVeri: BirlestirilmisBeklenti;
  tcmb: TcmbPkaKayit | null;
  aa: AaFinansKayit | null;
  katsayi: KatsayiSeti;
  sabitler: Sabitler;
  hesapla: (g: EnflasyonGirdi, k: KatsayiSeti, s: Sabitler) => EnflasyonSonuc;
  oncekiTarih?: string;
}): BeklentiHaberCikti {
  const { enflasyonAktif, beklentiVeri, tcmb, aa, katsayi, sabitler, hesapla, oncekiTarih } = param;
  const sonrakiAd = ayEtiketi(enflasyonAktif.sonraki_zam.yil, enflasyonAktif.sonraki_zam.ay);
  const beklentiHarita = new Map(beklentiVeri.aylar.map((a) => [`${a.yil}-${a.ay}`, a.degisim ?? 0]));

  const tamAylar = enflasyonAktif.aylar.map((a) => ({
    degisim: a.degisim ?? beklentiHarita.get(`${a.yil}-${a.ay}`) ?? 0,
    endeks: a.endeks,
  }));
  const sonuc = hesapla(
    {
      bazEndeks: enflasyonAktif.baz_endeks.deger,
      topluSozlesmeZam: enflasyonAktif.toplu_sozlesme.zam,
      sonrakiZam: enflasyonAktif.sonraki_zam.zam,
      aylar: tamAylar,
    },
    katsayi,
    sabitler,
  );

  const ilkBeklenti = beklentiVeri.kaynakDetaylari[0];
  const hedefYil = ilkBeklenti?.yil ?? aa?.yil ?? tcmb?.yil ?? enflasyonAktif.aylar[enflasyonAktif.aylar.length - 1].yil;
  const hedefAy = ilkBeklenti?.ay ?? aa?.ay ?? tcmb?.ay ?? enflasyonAktif.aylar[enflasyonAktif.aylar.length - 1].ay;
  const hedefEtiket = ayEtiketi(hedefYil, hedefAy);
  const slug = beklentiHaberSlug(hedefYil, hedefAy);

  const kaynakDetayHaritasi = new Map(beklentiVeri.kaynakDetaylari.map((d) => [`${d.yil}-${d.ay}`, d]));
  const kaynakAciklamasi = (y: number, a: number) => {
    const d = kaynakDetayHaritasi.get(`${y}-${a}`);
    if (!d) return 'Beklenti girilmedi';
    return d.kaynakAd.startsWith('AA Finans') ? 'Beklenti (AA Finans)' : 'Beklenti (TCMB PKA)';
  };

  const tabloSatirlari = enflasyonAktif.aylar.map((a) => {
    const etik = ayEtiketi(a.yil, a.ay);
    if (a.endeks !== undefined && a.degisim !== undefined) {
      return `| ${etik} | ${yuzdeFmt(a.degisim)} | Resmî (TÜİK) |`;
    }
    const val = beklentiHarita.get(`${a.yil}-${a.ay}`);
    return `| ${etik} | ${val !== undefined ? yuzdeFmt(val) : '—'} | ${kaynakAciklamasi(a.yil, a.ay)} |`;
  });

  const memurZamMetin = yuzdeFmt(sonuc.kumulatifZam);
  const farkMetin = yuzdeFmt(sonuc.fark);
  const sskZamMetin = yuzdeFmt(sonuc.endeksArtisi);

  const title = `${hedefEtiket} Enflasyon Beklentisi Açıklandı: Memura ${sonrakiAd} Döneminde ${memurZamMetin} Zam Görünümü`;
  const description = `${beklentiVeri.kaynakDetaylari.map((d) => `${d.etiket}: ${yuzdeFmt(d.degisim)}`).join(' · ')}. Güncel TCMB ve AA Finans anketleriyle ${sonrakiAd} memur zammı ${memurZamMetin} (${farkMetin} fark), SSK ve Bağ-Kur zammı ${sskZamMetin} olarak hesaplanıyor.`;

  const date = oncekiTarih && /^\d{4}-\d{2}-\d{2}$/.test(oncekiTarih) ? oncekiTarih : beklentiVeri.tarih;
  const updated = oncekiTarih && oncekiTarih !== beklentiVeri.tarih ? beklentiVeri.tarih : undefined;

  const front = {
    title,
    description,
    date,
    ...(updated ? { updated } : {}),
    kategori: ['Ekonomi', 'Enflasyon', 'Maaş'],
    odakAnahtar: `${norm(AYLAR[hedefAy - 1])} ${hedefYil} enflasyon beklentisi`,
    hedefAnahtarlar: ['enflasyon beklentisi', 'enflasyon farkı', 'memur zammı'],
    etiketler: ['enflasyon farkı', 'emekli maaşı', 'toplu sözleşme'],
    kaynak: beklentiVeri.kaynak,
    gorsel: './gorseller/kapak-enflasyon.jpg',
    gorselAlt: `${hedefEtiket} enflasyon beklentisi ve ${sonrakiAd} maaş zammı görünümünü temsil eden 657.com.tr kapak görseli`,
  };

  const bolumler: string[] = [];
  if (aa && aa.yil === hedefYil && aa.ay === hedefAy) {
    bolumler.push(
      `**AA Finans Enflasyon Beklenti Anketi**${aa.katilimci ? `’ne katılan **${aa.katilimci} ekonomist**` : ''}, ${hedefEtiket} ayında TÜFE’nin aylık bazda **${yuzdeFmt(aa.aylikOrtalama)}** artacağını öngörüyor.${aa.aylikMin !== null && aa.aylikMax !== null ? ` Tahminler **${yuzdeFmt(aa.aylikMin)} – ${yuzdeFmt(aa.aylikMax)}** aralığında dağıldı.` : ''}${aa.yillikBeklenti !== null ? ` Bu beklenti gerçekleşirse yıllık enflasyon **${yuzdeFmt(aa.yillikBeklenti)}** seviyesine ulaşıyor.` : ''}${aa.yilSonuOrtalama !== null ? ` Ekonomistlerin yıl sonu enflasyon beklentisi ortalaması ise **${yuzdeFmt(aa.yilSonuOrtalama)}** oldu.` : ''}`,
    );
  }
  if (tcmb) {
    const t1 = ayEkle(tcmb.yil, tcmb.ay, 1);
    const t2 = ayEkle(tcmb.yil, tcmb.ay, 2);
    bolumler.push(
      `**TCMB Piyasa Katılımcıları Anketi (${tcmb.donemEtiket})**${tcmb.katilimci ? ` (${tcmb.katilimci} katılımcı)` : ''} ise aylık TÜFE artışını **${ayEtiketi(tcmb.yil, tcmb.ay)} için ${yuzdeFmt(tcmb.cariAy)}**, **${ayEtiketi(t1.yil, t1.ay)} için ${yuzdeFmt(tcmb.birAySonra)}** ve **${ayEtiketi(t2.yil, t2.ay)} için ${yuzdeFmt(tcmb.ikiAySonra)}** olarak tahmin etti. TCMB anketine göre cari yıl sonu TÜFE beklentisi **${yuzdeFmt(tcmb.cariYilSonu)}**, 12 ay sonrası beklenti **${yuzdeFmt(tcmb.onIkiAySonra)}** düzeyindedir.`,
    );
  }

  const resmiSayisi = enflasyonAktif.aylar.filter((a) => a.endeks !== undefined).length;
  const tcmbEkSatirlari = tcmb
    ? [
        `| Gösterge | Beklenti |`,
        `|---|---:|`,
        `| Cari yıl sonu TÜFE beklentisi | ${yuzdeFmt(tcmb.cariYilSonu)} |`,
        `| 12 ay sonrası TÜFE beklentisi | ${yuzdeFmt(tcmb.onIkiAySonra)} |`,
        `| 24 ay sonrası TÜFE beklentisi | ${yuzdeFmt(tcmb.yirmiDortAySonra)} |`,
        ...(tcmb.dolarYilSonu !== null ? [`| Cari yıl sonu ABD Doları/TL | ${ondalikFmt(tcmb.dolarYilSonu)} TL |`] : []),
        ...(tcmb.dolar12Ay !== null ? [`| 12 ay sonrası ABD Doları/TL | ${ondalikFmt(tcmb.dolar12Ay)} TL |`] : []),
        ...(tcmb.politikaFaizi !== null ? [`| TCMB politika faizi beklentisi (ilk toplantı) | ${yuzdeFmt(tcmb.politikaFaizi)} |`] : []),
        ...(tcmb.buyumeCariYil !== null ? [`| Cari yıl GSYH büyüme beklentisi | ${yuzdeFmt(tcmb.buyumeCariYil)} |`] : []),
      ]
    : [];
  const tcmbEkTablo = tcmb
    ? `## TCMB Piyasa Katılımcıları Anketi Makro Beklentileri (${tcmb.donemEtiket})\n\n${tcmbEkSatirlari.join('\n')}`
    : '';

  const govde = [
    ...bolumler,
    `Bu verilerle [Enflasyon Farkı Hesaplama Robotu](/enflasyon-farki-hesaplama-robotu/) ve tüm maaş tahmin araçları otomatik olarak güncellendi.`,
    `## ${enflasyonAktif.baslik} Tablosu`,
    `Açıklanan ilk **${resmiSayisi} ay** resmî TÜİK verisi ile kalan aylara ait güncel piyasa anket beklentileri birleştirildiğinde ortaya çıkan tablo şöyledir:`,
    `| Ay | Aylık TÜFE | Durum / Kaynak |\n|---|---:|---|\n${tabloSatirlari.join('\n')}`,
    `## ${sonrakiAd} Memur ve Emekli Zammı Hesabı`,
    `${enflasyonAktif.toplu_sozlesme.ad} uyarınca mevcut dönem başında **${yuzdeFmt(enflasyonAktif.toplu_sozlesme.zam)}**, **${sonrakiAd}** döneminde ise **${yuzdeFmt(enflasyonAktif.sonraki_zam.zam)}** toplu sözleşme zammı uygulanıyor:`,
    `- **6 aylık bileşik enflasyon (SSK ve Bağ-Kur zammı):** **${sskZamMetin}** (dönem sonu beklenen endeks: ${ondalikFmt(sonuc.sonEndeks)})\n- **Memur enflasyon farkı:** **${farkMetin}**\n- **${sonrakiAd} toplam memur ve memur emeklisi zammı:** **${memurZamMetin}**`,
    `| Gösterge | Mevcut | Beklenen (${sonrakiAd}) |\n|---|---:|---:|\n| Memur aylık katsayısı | ${katsayi.memur_maas_aylik_katsayi.toFixed(6)} | ${sonuc.yeni.aylik.toFixed(6)} |\n| Taban aylık katsayısı | ${katsayi.taban_aylik_katsayi.toFixed(6)} | ${sonuc.yeni.taban.toFixed(6)} |\n| Yan ödeme katsayısı | ${katsayi.yan_odeme_katsayi.toFixed(6)} | ${sonuc.yeni.yanOdeme.toFixed(6)} |\n| Bedelli askerlik (${sabitler.bedelli_askerlik_gosterge.toLocaleString('tr-TR')} gösterge) | ${tlFmt(sonuc.mevcut.bedelli)} | ${tlFmt(sonuc.yeni.bedelli)} |\n| Seyyanen ilave ödeme | ${tlFmt(sonuc.mevcut.seyyanen)} | ${tlFmt(sonuc.yeni.seyyanen)} |\n| Muhtar aylığı | ${tlFmt(sonuc.mevcut.muhtar)} | ${tlFmt(sonuc.yeni.muhtar)} |`,
    ...(tcmbEkTablo ? [tcmbEkTablo] : []),
    `## Kendi Senaryonuzu ve Net Maaşınızı Hesaplayın`,
    `Güncel anket tahminlerini değiştirerek kendi beklenti senaryonuzu denemek için [Enflasyon Farkı Hesaplama Robotu](/enflasyon-farki-hesaplama-robotu/) sayfasını; yeni katsayılarla net maaşınızı görmek için [Kadrolu Memur Maaş Hesaplama](/memur-maas-hesaplama/), [4/B Sözleşmeli Maaş Hesaplama](/sozlesmeli-memur-maas-hesaplama/) ve [Emekli Memur Maaş Hesaplama](/emekli-memur-maas-hesaplama/) araçlarını kullanabilirsiniz.`,
    `## Resmî Kaynaklar`,
    [
      tcmb ? `[TCMB Piyasa Katılımcıları Anketi (${tcmb.donemEtiket})](${tcmb.kaynakUrl})` : null,
      aa ? `[AA Finans Enflasyon Beklenti Anketi (${aa.donemEtiket})](${aa.kaynakUrl})` : null,
      `[TÜİK Enflasyon Verisi](${enflasyonAktif.kaynakUrl})`,
    ]
      .filter(Boolean)
      .join(' · '),
  ].join('\n\n');

  const frontLines = Object.entries(front).map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
  const markdown = `---\n${frontLines.join('\n')}\n---\n<!-- 657:enflasyon-beklenti-otomatik -->\n\n${govde.trimEnd()}\n`;

  return {
    slug,
    dosyaAdi: `${slug}.md`,
    markdown,
    title,
    date,
    updated,
  };
}
