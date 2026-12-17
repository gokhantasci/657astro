import type { HataKaydi, SoruKisiselIstatistik } from '../lib/gys-motor';
import {
  kategoriToplulukOzetiHesapla,
  type PlatformGysSayac,
  type ToplulukSoruVeri,
} from '../lib/gys-topluluk-istatistik';

const DEPO_KEY = '657:gys:v2';
const V1_STORE_KEY = '657:gys:durum';
const GYS_SORU_API = '/_657-servis/api/gys/soru';
const PLATFORM_SAYAC_API = '/_657-servis/api/platform-sayac';

interface YerelDurum {
  hatalar?: Record<string, HataKaydi>;
  soruGecmisi?: Record<string, SoruKisiselIstatistik>;
}

interface V2SinavVerisi {
  hatalar?: Record<string, HataKaydi>;
  gecmis?: Record<string, SoruKisiselIstatistik>;
}

interface V2Depo {
  surum?: number;
  sinavlar?: Record<string, V2SinavVerisi>;
}

const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString('tr-TR') : '0');

function jsonOku(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
}

function v2SinavlariBirlestir(sinavlar: Record<string, V2SinavVerisi>): YerelDurum {
  const soruGecmisi: Record<string, SoruKisiselIstatistik> = {};
  const hatalar: Record<string, HataKaydi> = {};

  for (const s of Object.values(sinavlar)) {
    if (!s || typeof s !== 'object') continue;
    for (const [id, g] of Object.entries(s.gecmis ?? {})) {
      if (!g || typeof g !== 'object') continue;
      const mevcut = soruGecmisi[id] ?? { cozum: 0, dogru: 0, yanlis: 0 };
      mevcut.cozum += Number(g.cozum) || 0;
      mevcut.dogru += Number(g.dogru) || 0;
      mevcut.yanlis += Number(g.yanlis) || 0;
      soruGecmisi[id] = mevcut;
    }
    for (const [id, h] of Object.entries(s.hatalar ?? {})) {
      if (!h || typeof h !== 'object') continue;
      const mevcut = hatalar[id];
      const hataSayisi = (mevcut?.hataSayisi ?? 0) + (Number(h.hataSayisi) || 0);
      const yeniTarih = typeof h.tarih === 'string' ? h.tarih : '';
      const guncelDahaYeni = !mevcut || yeniTarih >= mevcut.tarih;
      hatalar[id] = {
        soruId: id,
        tarih: guncelDahaYeni ? yeniTarih : mevcut.tarih,
        hataSayisi,
        sonDogru: guncelDahaYeni ? Boolean(h.sonDogru) : mevcut.sonDogru,
      };
    }
  }

  return { soruGecmisi, hatalar };
}

function yerelDurumOku(depoAnahtari?: string): YerelDurum {
  const v2 = jsonOku(DEPO_KEY) as V2Depo | null;
  if (v2 && typeof v2 === 'object' && v2.surum === 2 && v2.sinavlar && typeof v2.sinavlar === 'object') {
    if (typeof depoAnahtari === 'string' && depoAnahtari.trim().length > 0) {
      const s = v2.sinavlar[depoAnahtari];
      return {
        soruGecmisi: s?.gecmis ?? {},
        hatalar: s?.hatalar ?? {},
      };
    }
    return v2SinavlariBirlestir(v2.sinavlar);
  }

  const v1 = jsonOku(V1_STORE_KEY);
  return v1 && typeof v1 === 'object' ? (v1 as YerelDurum) : {};
}

function kategoriOzetiHesapla(
  soruIds: readonly string[],
  durum: YerelDurum,
  genelSorular?: Record<string, ToplulukSoruVeri>
) {
  const gecmis = durum.soruGecmisi ?? {};
  const hatalar = durum.hatalar ?? {};

  let kCozum = 0;
  let kBenzersiz = 0;
  let kDogru = 0;
  let kYanlis = 0;
  let kBekleyenHata = 0;
  let tCozum = 0;
  let tDogru = 0;
  let tYanlis = 0;

  for (const id of soruIds) {
    const k = gecmis[id];
    if (k && k.cozum > 0) {
      kCozum += Number(k.cozum) || 0;
      kBenzersiz += 1;
      kDogru += Number(k.dogru) || 0;
      kYanlis += Number(k.yanlis) || 0;
    }
    const h = hatalar[id];
    if (h && !h.sonDogru && h.hataSayisi > 0) {
      kBekleyenHata += 1;
    }
    const g = genelSorular?.[id];
    if (g && g.cozum > 0) {
      const c = Number(g.cozum) || 0;
      const d = Math.min(c, Math.max(0, Number(g.dogru) || 0));
      const y = g.yanlis !== undefined ? Math.max(0, Number(g.yanlis) || 0) : Math.max(0, c - d);
      tCozum += c;
      tDogru += d;
      tYanlis += y;
    }
  }

  const toplamCevap = kDogru + kYanlis;
  const kOran = toplamCevap > 0 ? Math.round((kDogru / toplamCevap) * 100) : 0;
  const kKapsam = soruIds.length > 0 ? Math.min(100, Math.round((kBenzersiz / soruIds.length) * 100)) : 0;
  const tToplam = tDogru + tYanlis || tCozum;
  const tOran = tToplam > 0 ? Math.round((tDogru / tToplam) * 100) : 0;

  return { kCozum, kBenzersiz, kDogru, kYanlis, kOran, kKapsam, kBekleyenHata, tCozum, tDogru, tYanlis, tOran };
}

function kisiselCiz(kok: HTMLElement, soruIds: readonly string[], durum: YerelDurum) {
  const ozet = kategoriOzetiHesapla(soruIds, durum);
  const elCozum = kok.querySelector<HTMLElement>('[data-gki-k-cozum]');
  const elOran = kok.querySelector<HTMLElement>('[data-gki-k-oran]');
  const elDetay = kok.querySelector<HTMLElement>('[data-gki-k-detay]');
  const elIlerleme = kok.querySelector<HTMLProgressElement>('[data-gki-k-ilerleme]');

  if (elCozum) {
    elCozum.textContent = ozet.kCozum > 0 ? `${fmt(ozet.kCozum)} çözüm` : 'Henüz çözülmedi';
  }
  if (elOran) {
    elOran.textContent = ozet.kCozum > 0 ? `%${ozet.kOran} başarı` : `0 / ${fmt(soruIds.length)} soru`;
  }
  if (elIlerleme) {
    elIlerleme.value = ozet.kKapsam;
  }
  if (elDetay) {
    if (ozet.kCozum > 0) {
      const hataNotu = ozet.kBekleyenHata > 0 ? `, ${fmt(ozet.kBekleyenHata)} bekleyen hata` : '';
      elDetay.textContent = `${fmt(ozet.kBenzersiz)} / ${fmt(soruIds.length)} soru (%${ozet.kKapsam}), ${fmt(ozet.kDogru)}D / ${fmt(ozet.kYanlis)}Y${hataNotu}`;
    } else {
      elDetay.textContent = 'Bu tarayıcıda bu kategoriden henüz soru çözülmedi.';
    }
  }
}

function altKartlariCiz(durum: YerelDurum, genelSorular?: Record<string, ToplulukSoruVeri>) {
  document.querySelectorAll<HTMLElement>('[data-gys-alt-ids]').forEach((el) => {
    let ids: string[] = [];
    try {
      const parsed = JSON.parse(el.dataset.gysAltIds || '[]');
      if (Array.isArray(parsed)) ids = parsed.map(String);
    } catch {
      ids = [];
    }
    if (!ids.length) {
      el.hidden = true;
      return;
    }

    const ozet = kategoriOzetiHesapla(ids, durum, genelSorular);
    // Satırdaki baloncuklar, havuzda çözülen soru oranı kadar soldan sağa dolar.
    const baloncuklar = [...(el.closest('a')?.querySelectorAll<HTMLElement>('.gys-bal') ?? [])];
    const dolu = Math.min(1, ozet.kCozum / ids.length) * baloncuklar.length;
    baloncuklar.forEach((b, i) => b.style.setProperty('--d', Math.max(0, Math.min(1, dolu - i)).toFixed(2)));
    const parcalar: string[] = [];
    if (ozet.kCozum > 0) {
      parcalar.push(`Siz: ${fmt(ozet.kCozum)} çözüm, %${ozet.kOran}`);
    }
    if (genelSorular && ozet.tCozum > 0) {
      parcalar.push(`Topluluk: ${fmt(ozet.tCozum)} çözüm, %${ozet.tOran}`);
    }
    if (parcalar.length > 0) {
      el.textContent = parcalar.join(', ');
      el.hidden = false;
    } else {
      el.textContent = '';
      el.hidden = true;
    }
  });
}

function kategoriVerisiOku(kok: HTMLElement): { soruIds: string[]; depoAnahtari?: string } {
  const veriEl = kok.querySelector<HTMLScriptElement>('[data-gys-kat-veri]');
  try {
    const veri = JSON.parse(veriEl?.textContent || '{}') as { soruIds?: unknown; depoAnahtari?: unknown };
    const soruIds = Array.isArray(veri.soruIds) ? veri.soruIds.map(String) : [];
    const depoAnahtari = typeof veri.depoAnahtari === 'string' && veri.depoAnahtari ? veri.depoAnahtari : undefined;
    return { soruIds, depoAnahtari };
  } catch {
    return { soruIds: [] };
  }
}

let sonGenelSorular: Record<string, ToplulukSoruVeri> | undefined;

function kisiselVeriyiGuncelle() {
  const kok = document.querySelector<HTMLElement>('[data-gys-kat-ist]');
  if (!kok) return;
  const { soruIds, depoAnahtari } = kategoriVerisiOku(kok);
  const durum = yerelDurumOku(depoAnahtari);
  kisiselCiz(kok, soruIds, durum);
  altKartlariCiz(durum, sonGenelSorular);
}

async function kategoriIstatistikleriniYukle() {
  const kok = document.querySelector<HTMLElement>('[data-gys-kat-ist]');
  if (!kok) return;

  const { soruIds, depoAnahtari } = kategoriVerisiOku(kok);
  const durum = yerelDurumOku(depoAnahtari);
  kisiselCiz(kok, soruIds, durum);
  altKartlariCiz(durum, sonGenelSorular);

  const [sayacSonuc, soruSonuc] = await Promise.allSettled([
    fetch(PLATFORM_SAYAC_API, { cache: 'no-store', signal: AbortSignal.timeout(6000) }).then(async (r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return (await r.json()) as { gys?: PlatformGysSayac };
    }),
    fetch(GYS_SORU_API, { cache: 'no-store', signal: AbortSignal.timeout(6000) }).then(async (r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return (await r.json()) as {
        sorular?: Record<string, ToplulukSoruVeri>;
        buYilSorular?: Record<string, ToplulukSoruVeri>;
        yil?: number;
      };
    }),
  ]);

  const elYil = kok.querySelector<HTMLElement>('[data-gki-t-yil]');
  const elKategori = kok.querySelector<HTMLElement>('[data-gki-t-kategori]');
  const elDonem = kok.querySelector<HTMLElement>('[data-gki-t-donem]');

  const platformYuklendi = sayacSonuc.status === 'fulfilled' && Boolean(sayacSonuc.value?.gys);
  const soruYuklendi =
    soruSonuc.status === 'fulfilled' && Boolean(soruSonuc.value?.sorular && typeof soruSonuc.value.sorular === 'object');

  if (soruYuklendi) {
    sonGenelSorular = soruSonuc.value.sorular;
    const guncelDurum = yerelDurumOku(depoAnahtari);
    altKartlariCiz(guncelDurum, sonGenelSorular);
  }

  const ozet = kategoriToplulukOzetiHesapla({
    soruIds,
    soruYuklendi,
    tumZamanlarSorular: soruYuklendi ? soruSonuc.value.sorular : null,
    buYilSorular: soruYuklendi ? soruSonuc.value.buYilSorular : null,
    platformYuklendi,
    platformGys: platformYuklendi ? sayacSonuc.value.gys : null,
    yil: soruYuklendi ? soruSonuc.value.yil : platformYuklendi ? sayacSonuc.value.gys?.yil : undefined,
  });

  if (elKategori) elKategori.textContent = ozet.kategoriMetni;
  if (elYil) elYil.textContent = ozet.yillikMetni;
  if (elDonem) elDonem.textContent = ozet.platformMetni;
}

if (typeof window !== 'undefined' && document.querySelector('[data-gys-kat-ist]')) {
  const calistir = () => void kategoriIstatistikleriniYukle();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', calistir, { once: true });
  } else {
    calistir();
  }
  window.addEventListener('pageshow', (e) => {
    kisiselVeriyiGuncelle();
    if (e.persisted) calistir();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') kisiselVeriyiGuncelle();
  });
  window.addEventListener('storage', (e) => {
    if (e.key === DEPO_KEY || e.key === V1_STORE_KEY || e.key === null) {
      kisiselVeriyiGuncelle();
    }
  });
}
