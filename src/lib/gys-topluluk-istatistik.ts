export interface ToplulukSoruVeri {
  cozum: number;
  dogru: number;
  yanlis?: number;
  oran?: number | null;
  sonucuBilinmeyen?: number;
}

export interface PlatformGysSayac {
  bugun: number;
  buHafta: number;
  buAy: number;
  buYil: number;
  buYilDogru?: number;
  buYilOran?: number | null;
  buYilSonucuBilinmeyen?: number;
  toplam: number;
  toplamDogru?: number;
  toplamOran?: number | null;
  yil?: number;
  saatDilimi?: string;
}

export interface KategoriToplulukCiktisi {
  yil: number;
  kategoriTumZamanlar: { cozum: number; dogru: number; yanlis: number; oran: number | null };
  kategoriBuYil: { cozum: number; dogru: number; yanlis: number; oran: number | null } | null;
  kategoriMetni: string;
  yillikMetni: string;
  platformMetni: string;
  tutarsizPlatformToplami: boolean;
}

const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString('tr-TR') : '0');

/** Verilen anın Europe/Istanbul (TSİ) tarihini (YYYY-MM-DD) ve yılını döndürür. */
export function istanbulTarihBilgisi(simdi: Date = new Date()): { gun: string; yil: number; yilBaslangic: string } {
  try {
    const gun = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(simdi);
    const yil = Number(gun.slice(0, 4)) || simdi.getUTCFullYear();
    return { gun, yil, yilBaslangic: `${yil}-01-01` };
  } catch {
    const gun = simdi.toISOString().slice(0, 10);
    const yil = Number(gun.slice(0, 4));
    return { gun, yil, yilBaslangic: `${yil}-01-01` };
  }
}

export function soruKumesiTopla(
  soruIds: readonly string[],
  kaynak?: Record<string, ToplulukSoruVeri> | null,
): { cozum: number; dogru: number; yanlis: number; oran: number | null } {
  let cozum = 0;
  let dogru = 0;
  let yanlis = 0;
  let sonucuBilinmeyen = 0;
  if (kaynak && typeof kaynak === 'object') {
    for (const id of soruIds) {
      const g = kaynak[id];
      if (!g || !(Number(g.cozum) > 0)) continue;
      const c = Number(g.cozum) || 0;
      const d = Math.min(c, Math.max(0, Number(g.dogru) || 0));
      const bilinmeyen = Math.min(c - d, Math.max(0, Number(g.sonucuBilinmeyen) || 0));
      const y = g.yanlis !== undefined ? Math.max(0, Number(g.yanlis) || 0) : c - d - bilinmeyen;
      cozum += c;
      dogru += d;
      yanlis += y;
      sonucuBilinmeyen += bilinmeyen;
    }
  }
  const payda = dogru + yanlis || cozum;
  const oran = payda > 0 && sonucuBilinmeyen === 0 ? Math.round((dogru / payda) * 100) : null;
  return { cozum, dogru, yanlis, oran };
}

/**
 * İki ayrı beslemeyi (kategori bazlı tüm zamanlar/bu yıl ile tüm GYS platform sayaçları)
 * kapsam ve zaman penceresi karışmadan hesaplar; ağ hatasında asla 0 üretmez ("Bilinmiyor").
 */
export function kategoriToplulukOzetiHesapla(girdi: {
  soruIds: readonly string[];
  soruYuklendi: boolean;
  tumZamanlarSorular?: Record<string, ToplulukSoruVeri> | null;
  buYilSorular?: Record<string, ToplulukSoruVeri> | null;
  platformYuklendi: boolean;
  platformGys?: PlatformGysSayac | null;
  yil?: number;
}): KategoriToplulukCiktisi {
  const yil = girdi.yil ?? girdi.platformGys?.yil ?? istanbulTarihBilgisi().yil;
  const kategoriTumZamanlar = soruKumesiTopla(girdi.soruIds, girdi.soruYuklendi ? girdi.tumZamanlarSorular : null);
  const buYilMevcut = girdi.soruYuklendi && girdi.buYilSorular !== undefined && girdi.buYilSorular !== null;
  const kategoriBuYil = buYilMevcut ? soruKumesiTopla(girdi.soruIds, girdi.buYilSorular) : null;

  let kategoriMetni: string;
  if (!girdi.soruYuklendi) {
    kategoriMetni = 'Kategori (tüm zamanlar): Bilinmiyor (ağ hatası)';
  } else if (kategoriTumZamanlar.cozum > 0) {
    const payda = kategoriTumZamanlar.dogru + kategoriTumZamanlar.yanlis || kategoriTumZamanlar.cozum;
    kategoriMetni = `Kategori tüm zamanlar: ${fmt(kategoriTumZamanlar.cozum)} çözüm, %${kategoriTumZamanlar.oran ?? 0} doğru (${fmt(kategoriTumZamanlar.dogru)}/${fmt(payda)})`;
  } else {
    kategoriMetni = 'Kategori tüm zamanlar: henüz çözüm yok';
  }

  let yillikMetni: string;
  if (!girdi.soruYuklendi && !girdi.platformYuklendi) {
    yillikMetni = 'Bilinmiyor';
  } else if (kategoriBuYil !== null) {
    if (kategoriBuYil.cozum > 0) {
      const oran = kategoriBuYil.oran === null ? 'doğruluk verisi eksik' : `%${kategoriBuYil.oran} doğru`;
      yillikMetni = `Kategori (${yil}): ${fmt(kategoriBuYil.cozum)} çözüm, ${oran}`;
    } else {
      yillikMetni = `Kategori (${yil}): 0 çözüm`;
    }
  } else if (girdi.platformYuklendi && girdi.platformGys) {
    yillikMetni = `Tüm GYS (${yil}): ${fmt(girdi.platformGys.buYil)} çözüm`;
  } else {
    yillikMetni = 'Bilinmiyor';
  }

  let platformMetni: string;
  let tutarsizPlatformToplami = false;
  if (!girdi.platformYuklendi || !girdi.platformGys) {
    platformMetni = 'Tüm GYS platformu: Bilinmiyor (bağlantı hatası)';
  } else {
    const p = girdi.platformGys;
    const altSinir = girdi.soruYuklendi ? kategoriTumZamanlar.cozum : 0;
    if (altSinir > 0 && p.toplam < altSinir) {
      tutarsizPlatformToplami = true;
      platformMetni = `Tüm GYS platformu (${yil}, TSİ): Bu yıl ${fmt(p.buYil)}, Bugün ${fmt(p.bugun)}, Hafta ${fmt(p.buHafta)}, Ay ${fmt(p.buAy)}, Tüm zamanlar bilinmiyor (senkron bekliyor)`;
    } else {
      const yilOran = typeof p.buYilOran === 'number' ? ` (%${Math.round(p.buYilOran)})`
        : p.buYilSonucuBilinmeyen ? ' (doğruluk verisi eksik)' : '';
      platformMetni = `Tüm GYS platformu (${yil}, TSİ): Bu yıl ${fmt(p.buYil)}${yilOran}, Bugün ${fmt(p.bugun)}, Hafta ${fmt(p.buHafta)}, Ay ${fmt(p.buAy)}, Tüm zamanlar ${fmt(p.toplam)}`;
    }
  }

  return {
    yil,
    kategoriTumZamanlar,
    kategoriBuYil,
    kategoriMetni,
    yillikMetni,
    platformMetni,
    tutarsizPlatformToplami,
  };
}
