export type SatirIciParca = {
  tur: 'duz' | 'kanun' | 'yaptirim' | 'sure' | 'maske' | 'alinti';
  metin: string;
};

export type KararBlogu =
  | { tur: 'antet'; kurul: string; belgeTuru?: string }
  | { tur: 'kunye'; alanlar: { etiket: string; deger: string }[] }
  | { tur: 'sayfa-ust'; metin: string }
  | { tur: 'baslik'; metin: string }
  | { tur: 'hukum'; baslik: string; maddeler: { no?: string; parcalar: SatirIciParca[] }[] }
  | { tur: 'alinti'; parcalar: SatirIciParca[] }
  | { tur: 'imza'; kararCumlesi?: SatirIciParca[]; satirlar: string[]; dogrulama?: string }
  | { tur: 'paragraf'; etiket?: string; parcalar: SatirIciParca[] };

export interface BicimlenmisKarar {
  sayfalar: KararBlogu[][];
  mevzuatlar: string[];
  hukumSayfasi?: number;
}

const ANONIM_MASKE = /\.{4,}|\*{3,}/;
const MEVZUAT_REGEX =
  /\b(?:6754\s+sayılı(?:\s+Bilirkişilik)?\s+Kanun(?:'?(?:unun|nun|nün|un|ün|u))?|6754\s+S\.?\s*K\.?(?:'?(?:unun|nun|nın|un|n))?|Bilirkişilik(?:\s+Kanun(?:u)?)?\s+Yönetmeliğ(?:i'nin|inin|i)|(?:6100\s+sayılı\s+)?HMK(?:'?(?:nın|nun|n))?|(?:5271\s+sayılı\s+)?CMK(?:'?(?:nın|nun|n))?|5070\s+sayılı\s+Elektronik\s+İmza\s+Kanunu)(?:\s+\d+(?:\/\d+(?:-[a-zçğıöşüA-ZÇĞIÖŞÜ]+)?)?(?:\s*(?:ve|,)\s*\d+(?:\/\d+(?:-[a-zçğıöşüA-ZÇĞIÖŞÜ]+)?)?)*\.?\s*(?:maddesi(?:nin|ne|nde|ni|'nin|'ne|'nde)?|madde(?:si)?|md\.?|m\.)?(?:\s+\d+\.?\s*(?:ve\s+\d+\.?\s*)?(?:fıkrası(?:nın|na)?|fıkraları|bendi(?:nin|ne)?|cümlesi(?:ni)?))?)?/gi;
const YAPTIRIM_REGEX =
  /\b(?:UYARILMASINA|GEÇİCİ\s+(?:OLARAK\s+)?(?:BİLİRKİŞİLİK\s+)?(?:SİCİLİNDEN\s+VE\s+|LİSTESİNDEN\s+VE\s+SİCİLİNDEN\s+)?(?:LİSTESİNDEN|SİCİLİNDEN)\s+ÇIKARILMASINA|(?:BİLİRKİŞİLİK\s+)?(?:LİSTESİNDEN\s+VE\s+SİCİLİNDEN|SİCİLİNDEN\s+VE\s+LİSTESİNDEN|LİSTESİNDEN|SİCİLİNDEN)\s+ÇIKARILMASINA|BİLİRKİŞİLİK\s+YAPMAKTAN\s+YASAKLANMASINA|YASAKLANMASINA|İTİRAZIN\s+REDDİNE|(?:HER\s*HANGİ\s+BİR\s+)?YAPTIRIM\s+UYGULANMASINA\s+YER\s+OLMADIĞINA|CEZA\s+TAYİNİNE\s+YER\s+OLMADIĞINA)\b/g;
const SURE_REGEX =
  /\b(?:\d+|bir|iki|üç|altı|on\s*iki|yirmi|otuz|altmış)\s+(?:ay|gün|yıl)(?:\s+(?:süreyle|süreliğine|kesin\s+süre|içinde|içerisinde))?\b/gi;
const ALINTI_REGEX = /["“][^"”]{35,450}["”]/g;

const BOLUM_ON_EKI: [RegExp, string][] = [
  [/^(?:Dosya\s+kapsamının|Dosyanın)\s+(?:incelenmesinde|tetkikinde)/i, 'Dosya İncelemesi'],
  [/^(?:Şikayetçi|Taraf\s+vekili|İhbar\s+eden)[\s\S]{0,60}(?:dilekçesinde|yazısında|ihbar)/i, 'Başvuru / İhbar'],
  [/^(?:Bilirkişi|İlgili\s+bilirkişi)[\s\S]{0,60}(?:savunma|yazılı\s+beyan)/i, 'Savunma'],
  [/^(?:Tüm\s+olgular|Kurulumuzca\s+yapılan|Kurulumuz\s+kayıtlarında|Sonuç\s+olarak)/i, 'Kurul Değerlendirmesi'],
];

const KUNYE_ETIKETLERI =
  /^(KONU(?:SU)?|TOPLANTI\s+(?:SIRA\s+)?NO|KARAR\s+NO|DİSİPLİN\s+NO|GÜNDEM\s+NO|ŞİKAYET\s+EDEN|ŞİKAYETÇİ(?:\s+VEKİLİ)?|ŞİKAYET\s+EDİLEN|İHBAR\s*EDEN|İLGİLİ(?:\s+BİLİRKİŞİ)?|BİLİRKİŞİ|HARİCİ\s+BİLİRKİŞİ|İHBAR\s+KONUSU|İHBAR\s+TARİHİ|GÜNDEM\s+TARİHİ|TOPLANTI\s+TARİHİ|KARAR\s+TARİHİ|KARAR\s+YAZIM\s+TARİHİ|GEREKÇELİ\s+KARAR\s+YAZIM\s+TARİHİ|ADRES(?:İ)?)\s*:/i;

const BOS_KURUL_TABLOSU = /^BAŞKAN\b[\s\S]*(?:KATİP|KÂTİP)\b/i;
const HUKUM_BASLANGICI = /^(?:K\s*A\s*R\s*A\s*R|H\s*Ü\s*K\s*Ü\s*M)\s*[:;]?\s*(.*)$/is;
const NUMARALI_MADDE = /^\s*(\d+\s*(?:\.\s*[A-ZÇĞİÖŞÜ]\s*\)|[-.)]+))\s*([\s\S]+)$/;
const HUKUM_SONUC_IPUCU =
  /UYARILMASINA|ÇIKARILMASINA|YASAKLANMASINA|İTİRAZIN\s+REDDİNE|YER\s+OLMADIĞINA|TEBLİĞİNE|GÖNDERİLMESİNE|İTİRAZ\s+YOLU|OYBİRLİĞİ|OY\s+BİRLİĞİ/i;
const IMZA_SATIRI =
  /^(?:Başkan(?:\s+V\.?)?(?:\s+\d+)?|Üye(?:\s+\d+|\s*\(Katılmadı\))?|Zabıt\s+K[aâ]tibi|Z\.\s*K[aâ]tibi|K[aâ]tip(?:\s+\d+)?|\(?E-[İi]mzalı(?:dır)?\)?|e-imzalı(?:dır)?\.?)\b/i;

/** Ham PDF paragrafındaki gereksiz boşluk ve satır içi tire/satırsonu kırılmalarını düzeltir. */
export function satirlariDuzenle(metin: string): string {
  return metin
    .replace(/\r/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n(?=\p{Ll})/gu, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Metni mevzuat atfı, yaptırım, süre, tırnak alıntısı ve anonim maske parçalarına ayırır. */
export function satirIciParcala(hamMetin: string): SatirIciParca[] {
  const metin = satirlariDuzenle(hamMetin);
  if (!metin) return [];

  const birlesik = new RegExp(
    `(${ANONIM_MASKE.source})|(${YAPTIRIM_REGEX.source})|(${MEVZUAT_REGEX.source})|(${SURE_REGEX.source})|(${ALINTI_REGEX.source})`,
    'giu',
  );

  const parcalar: SatirIciParca[] = [];
  let son = 0;

  for (const eslesme of metin.matchAll(birlesik)) {
    const bas = eslesme.index ?? 0;
    if (bas < son) continue;
    if (bas > son) {
      parcalar.push({ tur: 'duz', metin: metin.slice(son, bas) });
    }
    const parca = eslesme[0];
    let tur: SatirIciParca['tur'] = 'duz';
    if (eslesme[1]) tur = 'maske';
    else if (eslesme[2]) tur = 'yaptirim';
    else if (eslesme[3]) tur = 'kanun';
    else if (eslesme[4]) tur = 'sure';
    else if (eslesme[5]) tur = 'alinti';

    parcalar.push({ tur, metin: tur === 'maske' ? '••••' : parca });
    son = bas + parca.length;
  }

  if (son < metin.length) {
    parcalar.push({ tur: 'duz', metin: metin.slice(son) });
  }
  return parcalar;
}

function kunyeCiftleriniAyir(metin: string): { etiket: string; deger: string }[] {
  const temiz = metin.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n');
  const satirlar = temiz.split('\n').map(s => s.trim()).filter(Boolean);
  // PDF bazen "Etiket" ile ": Değer"i ayrı satıra böler; iki noktayla başlayan satırı birleştir.
  const birlesik: string[] = [];
  for (const s of satirlar) {
    if (s.startsWith(':') && birlesik.length > 0 && !birlesik[birlesik.length - 1].includes(':')) {
      birlesik[birlesik.length - 1] += ' ' + s;
    } else if (
      birlesik.length > 0 &&
      /:\s*$/.test(birlesik[birlesik.length - 1]) &&
      !KUNYE_ETIKETLERI.test(s)
    ) {
      birlesik[birlesik.length - 1] += ' ' + s;
    } else {
      birlesik.push(s);
    }
  }

  const alanlar: { etiket: string; deger: string }[] = [];
  for (const satir of birlesik) {
    const m = satir.match(/^([A-ZÇĞİÖŞÜa-zçğıöşü .]{2,42}?)\s*:\s*(.+)$/);
    if (!m) continue;
    const etiket = m[1].replace(/\s+/g, ' ').trim();
    const deger = m[2].replace(/\s+/g, ' ').replace(/\.{4,}|\*{3,}/g, '••••').trim();
    if (!deger || /^[.:*•\s-]+$/.test(deger)) continue;
    if (/^(BAŞKAN|ÜYE|KATİP|KÂTİP|Z\.\s*KÂTİBİ)$/i.test(etiket)) continue;
    alanlar.push({ etiket: baslikBicimle(etiket), deger });
  }
  return alanlar;
}

function baslikBicimle(s: string): string {
  if (s === s.toLocaleUpperCase('tr-TR') && s.length > 4) {
    return s
      .toLocaleLowerCase('tr-TR')
      .replace(/(^|\s)(\p{L})/gu, (_, b, h: string) => b + h.toLocaleUpperCase('tr-TR'));
  }
  return s;
}

function kuruluAyikla(blok: string): { kurul: string; belgeTuru?: string } | null {
  const temiz = blok.replace(/[ \t]{2,}/g, ' ').trim();
  const belgeEslesme = temiz.match(/\b(GEREKÇELİ\s+KARAR|KURUL\s+KARARI|K\s*A\s*R\s*A\s*R)\b/i);
  const belgeTuru = belgeEslesme
    ? belgeEslesme[1].replace(/\s+/g, ' ').replace(/K A R A R/i, 'KARAR')
    : undefined;
  const kurul = temiz
    .replace(/\b(GEREKÇELİ\s+KARAR|KURUL\s+KARARI|K\s*A\s*R\s*A\s*R)\b/gi, '')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!/^T\.?\s*C\.?(?:\s|$)/i.test(kurul) || !/BİLİRKİŞİLİK\s+BÖLGE\s+KURULU/i.test(kurul)) {
    return null;
  }
  return { kurul, belgeTuru };
}

function devamUstBilgisiniAyir(blok: string): { ust: string; kalan: string } | null {
  const temiz = blok.replace(/\r/g, '').trim();
  if (!/^T\.?\s*C\.?[\s\S]{0,160}(?:Toplantı|Karar|Disiplin|Gündem)\s*No/i.test(temiz)) {
    return null;
  }
  const satirlar = temiz.split('\n').map(s => s.replace(/[ \t]{2,}/g, ' ').trim()).filter(Boolean);
  const noIndeks = satirlar.findIndex(s => /(?:Karar\s*No|Toplantı\s*No)\s*:/i.test(s));
  if (noIndeks === -1) return null;
  return {
    ust: satirlar.slice(0, noIndeks + 1).join(' · '),
    kalan: satirlar.slice(noIndeks + 1).join('\n').trim(),
  };
}

function imzaBlokuMu(blok: string): boolean {
  const satirlar = blok
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);
  if (!satirlar.length) return false;
  return satirlar.every(s => IMZA_SATIRI.test(s));
}

function bolumEtiketiBul(metin: string): string | undefined {
  for (const [desen, etiket] of BOLUM_ON_EKI) {
    if (desen.test(metin)) return etiket;
  }
  return undefined;
}

function mevzuatAdiNormallestir(ham: string): string {
  return ham
    .replace(/\s+/g, ' ')
    .replace(/6754\s+S\.?\s*K\.?(?:'?(?:unun|nun|nın|un|n))?/i, '6754 s.K.')
    .replace(/6754\s+sayılı(?:\s+Bilirkişilik)?\s+Kanun(?:'?(?:unun|nun|nün|un|ün|u))?/i, '6754 s.K.')
    .replace(/Bilirkişilik\s+(?:Kanun(?:u|unun|un)?\s+)?Yönetmeliğ(?:i'nin|inin|i)/i, 'Bilirkişilik Yönetmeliği')
    .replace(/(\d)\.?\s*(?:maddesi(?:nin|ne|nde|ni|'nin|'ne|'nde)?|madde(?:si)?|md\.?|m\.)$/i, '$1 m.')
    .replace(/(\S)\s+([0-9][^ ]*)\s+m\.$/, '$1 m. $2')
    .trim();
}

function hukumMaddeleriniAyir(blok: string): string[] {
  // Tek blokta alt alta birden fazla numaralı bent varsa ayır.
  return blok
    .replace(/\r/g, '')
    .split(/\n(?=\s*\d+\s*(?:\.\s*[A-ZÇĞİÖŞÜ]\s*\)|[-.)]+)\s+)/)
    .map(s => s.trim())
    .filter(Boolean);
}

/**
 * Bir bilirkişi kararının ham PDF sayfa bloklarını okunabilir, vurgulanmış
 * yapısal bloklara (antet, künye, paragraf, hüküm fıkrası, imza) dönüştürür.
 */
export function karariBicimle(hamSayfalar: string[][]): BicimlenmisKarar {
  const sayfalar: KararBlogu[][] = [];
  const mevzuatKumesi = new Set<string>();
  let hukumSayfasi: number | undefined;
  let hukumAcik = false;

  for (let pi = 0; pi < hamSayfalar.length; pi++) {
    const hamBloklar = [...hamSayfalar[pi]];
    const cikti: KararBlogu[] = [];
    let antetTamam = false;
    const bekleyenImzaSatirlari: string[] = [];
    let bekleyenKararCumlesi: SatirIciParca[] | undefined;
    let bekleyenDogrulama: string | undefined;

    const imzaBosalt = () => {
      if (bekleyenKararCumlesi || bekleyenImzaSatirlari.length > 0 || bekleyenDogrulama) {
        cikti.push({
          tur: 'imza',
          kararCumlesi: bekleyenKararCumlesi,
          satirlar: [...bekleyenImzaSatirlari],
          dogrulama: bekleyenDogrulama,
        });
        bekleyenKararCumlesi = undefined;
        bekleyenImzaSatirlari.length = 0;
        bekleyenDogrulama = undefined;
      }
    };

    const mevzuatlariTopla = (metin: string) => {
      for (const m of metin.matchAll(MEVZUAT_REGEX)) {
        const temiz = mevzuatAdiNormallestir(m[0]);
        if (temiz.length >= 8 && !temiz.startsWith('5070')) {
          mevzuatKumesi.add(temiz);
        }
      }
    };

    for (let bi = 0; bi < hamBloklar.length; bi++) {
      const ham = hamBloklar[bi].trim();
      if (!ham) continue;

      mevzuatlariTopla(ham);

      // 1) Devam sayfalarındaki tekrar eden üst başlıkları ayır
      if (pi > 0 && bi === 0) {
        const ust = devamUstBilgisiniAyir(ham);
        if (ust) {
          cikti.push({ tur: 'sayfa-ust', metin: ust.ust });
          if (!ust.kalan) continue;
          // Kalan gerçek paragrafı aşağıda işlemeye devam et
          hamBloklar.splice(bi + 1, 0, ust.kalan);
          continue;
        }
      }

      // 2) İlk sayfanın kurum anteti
      if (pi === 0 && bi <= 2 && !antetTamam) {
        const antet = kuruluAyikla(ham);
        if (antet) {
          cikti.push({ tur: 'antet', ...antet });
          antetTamam = true;
          continue;
        }
        if (/^T\.?\s*C\.?$/i.test(ham)) continue;
      }

      // 3) Boş bırakılmış anonim üye cetvelini atla (yalnız anlamlı kayıt varsa göster)
      if (pi === 0 && bi <= 5 && BOS_KURUL_TABLOSU.test(ham)) {
        const anlamli = ham.replace(/BAŞKAN|ÜYE|Z\.\s*KÂTİBİ|KATİP|KÂTİP|V\.|:|\.|…|\s+/gi, '');
        if (!anlamli) continue;
      }

      // 4) Tek başına "K A R A R" / "GEREKÇELİ KARAR" / "KURUL KARARI" ara başlıkları
      if (/^(?:K\s*A\s*R\s*A\s*R|K\s*U\s*R\s*U\s*L\s+K\s*A\s*R\s*A\s*R\s*I|GEREKÇELİ\s+KARAR)$/i.test(ham)) {
        if (pi === 0 && bi <= 4) continue;
        cikti.push({ tur: 'baslik', metin: ham.replace(/\s+/g, ' ') });
        continue;
      }

      // 5) İlk sayfadaki künye çiftleri
      if (pi === 0 && bi <= 6 && KUNYE_ETIKETLERI.test(ham)) {
        const alanlar = kunyeCiftleriniAyir(ham);
        if (alanlar.length > 0) {
          const sonBlok = cikti[cikti.length - 1];
          if (sonBlok?.tur === 'kunye') {
            sonBlok.alanlar.push(...alanlar);
          } else {
            cikti.push({ tur: 'kunye', alanlar });
          }
          continue;
        }
      }

      // 6) UYAP / E-imza doğrulama alt notları ve imza cetveli
      if (/^(?:UYAP Bilişim Sistemindeki|Bu Karar 5070 sayılı Elektronik)/i.test(ham)) {
        bekleyenDogrulama = satirlariDuzenle(ham);
        continue;
      }
      if (imzaBlokuMu(ham)) {
        for (const s of ham.split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean)) {
          bekleyenImzaSatirlari.push(s);
        }
        continue;
      }

      // 7) KARAR / HÜKÜM fıkrası
      const hukumEslesme = ham.match(HUKUM_BASLANGICI);
      if (hukumEslesme && (!bi || ham.length < 180 || /gerekçe|aşağıdaki|karar/i.test(ham))) {
        hukumAcik = true;
        hukumSayfasi ??= pi + 1;
        cikti.push({
          tur: 'hukum',
          baslik: 'Karar ve Hüküm Fıkrası',
          maddeler: hukumEslesme[1].trim()
            ? [{ parcalar: satirIciParcala(hukumEslesme[1].trim()) }]
            : [],
        });
        continue;
      }

      // Numaralı hüküm maddesi mi?
      if (NUMARALI_MADDE.test(ham) && (hukumAcik || HUKUM_SONUC_IPUCU.test(ham))) {
        hukumAcik = true;
        hukumSayfasi ??= pi + 1;
        let sonBlok = cikti[cikti.length - 1];
        if (sonBlok?.tur !== 'hukum') {
          sonBlok = { tur: 'hukum', baslik: 'Karar ve Hüküm Fıkrası', maddeler: [] };
          cikti.push(sonBlok);
        }
        for (const parca of hukumMaddeleriniAyir(ham)) {
          const mm = parca.match(NUMARALI_MADDE);
          if (mm) {
            const noTemiz = mm[1].replace(/[-.)\s]+$/g, '').trim();
            const icerik = mm[2];
            // "OYBİRLİĞİ ile karar verildi" + imza satırı aynı blokta bitişikse imza olarak ayır
            const ayrim = icerik.match(
              /^([\s\S]*?(?:oy\s*birliği|oy\s*çokluğu)[\s\S]*?karar\s+verildi\.?(?:\s*\d{1,2}[./]\d{1,2}[./]\d{2,4})?)\s*\n([\s\S]+)$/i,
            );
            if (ayrim && imzaBlokuMu(ayrim[2])) {
              sonBlok.maddeler.push({ no: noTemiz, parcalar: satirIciParcala(ayrim[1]) });
              for (const s of ayrim[2].split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean)) {
                bekleyenImzaSatirlari.push(s);
              }
            } else {
              sonBlok.maddeler.push({ no: noTemiz, parcalar: satirIciParcala(icerik) });
            }
          } else {
            sonBlok.maddeler.push({ parcalar: satirIciParcala(parca) });
          }
        }
        continue;
      }

      // 8) "Oy birliği ile karar verildi" / "Dair, ... karar verildi" kapanış cümlesi
      if (/^(?:Dair[,\s]|Oy\s*(?:birliği|çokluğu)\s*ile\s*karar\s*verildi)/i.test(ham)) {
        bekleyenKararCumlesi = satirIciParcala(ham);
        hukumAcik = false;
        continue;
      }

      // Eğer imza bloğu açıkken araya farklı bir şey girdiyse boşalt
      imzaBosalt();

      // 9) Tek başına kısa kanun/yönetmelik alıntı bloğu
      const duzMetin = satirlariDuzenle(ham);
      if (/^["“][\s\S]+["”]$/.test(duzMetin) && duzMetin.length >= 40) {
        cikti.push({ tur: 'alinti', parcalar: satirIciParcala(duzMetin) });
        continue;
      }

      // 10) Standart anlatım paragrafı
      cikti.push({
        tur: 'paragraf',
        etiket: bolumEtiketiBul(duzMetin),
        parcalar: satirIciParcala(duzMetin),
      });
    }

    imzaBosalt();
    sayfalar.push(cikti);
  }

  const mevzuatListesi = [...mevzuatKumesi]
    .filter(m => /\d/.test(m.replace(/^6754|6100|5271|5070/, '')))
    .slice(0, 10);

  return {
    sayfalar,
    mevzuatlar: mevzuatListesi.length ? mevzuatListesi : [...mevzuatKumesi].slice(0, 6),
    hukumSayfasi,
  };
}
