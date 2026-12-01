import type { HataKaydi, SoruKisiselIstatistik } from '../lib/gys-motor';

const STORE_KEY = '657:gys:durum';
const GYS_SORU_API = '/_657-servis/api/gys/soru';
const PLATFORM_SAYAC_API = '/_657-servis/api/platform-sayac';

interface YerelDurum {
  hatalar?: Record<string, HataKaydi>;
  soruGecmisi?: Record<string, SoruKisiselIstatistik>;
}

interface ToplulukSoruVeri {
  cozum: number;
  dogru: number;
  yanlis: number;
  oran?: number | null;
}

interface PlatformGysSayac {
  bugun: number;
  buHafta: number;
  buAy: number;
  buYil: number;
  toplam: number;
}

const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString('tr-TR') : '0');

function yerelDurumOku(): YerelDurum {
  try {
    const ham = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    return ham && typeof ham === 'object' ? (ham as YerelDurum) : {};
  } catch {
    return {};
  }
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
      tCozum += Number(g.cozum) || 0;
      tDogru += Number(g.dogru) || 0;
      tYanlis += Number(g.yanlis) || 0;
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
      const hataNotu = ozet.kBekleyenHata > 0 ? ` · ${fmt(ozet.kBekleyenHata)} bekleyen hata` : '';
      elDetay.textContent = `${fmt(ozet.kBenzersiz)} / ${fmt(soruIds.length)} soru (%${ozet.kKapsam}) · ${fmt(ozet.kDogru)}D / ${fmt(ozet.kYanlis)}Y${hataNotu}`;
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
    const parcalar: string[] = [];
    if (ozet.kCozum > 0) {
      parcalar.push(`Sen: ${fmt(ozet.kCozum)} çözüm · %${ozet.kOran}`);
    }
    if (genelSorular && ozet.tCozum > 0) {
      parcalar.push(`Topluluk: ${fmt(ozet.tCozum)} çözüm · %${ozet.tOran}`);
    }
    if (parcalar.length > 0) {
      el.textContent = parcalar.join(' · ');
      el.hidden = false;
    } else {
      el.textContent = '';
      el.hidden = true;
    }
  });
}

async function kategoriIstatistikleriniYukle() {
  const kok = document.querySelector<HTMLElement>('[data-gys-kat-ist]');
  if (!kok) return;

  const veriEl = kok.querySelector<HTMLScriptElement>('[data-gys-kat-veri]');
  let soruIds: string[] = [];
  try {
    const veri = JSON.parse(veriEl?.textContent || '{}') as { soruIds?: string[] };
    if (Array.isArray(veri.soruIds)) soruIds = veri.soruIds.map(String);
  } catch {
    soruIds = [];
  }

  const durum = yerelDurumOku();
  kisiselCiz(kok, soruIds, durum);
  altKartlariCiz(durum);

  const [sayacSonuc, soruSonuc] = await Promise.allSettled([
    fetch(PLATFORM_SAYAC_API, { cache: 'no-store', signal: AbortSignal.timeout(6000) }).then(async (r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return (await r.json()) as { gys?: PlatformGysSayac };
    }),
    fetch(GYS_SORU_API, { cache: 'no-store', signal: AbortSignal.timeout(6000) }).then(async (r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return (await r.json()) as { sorular?: Record<string, ToplulukSoruVeri> };
    }),
  ]);

  const elYil = kok.querySelector<HTMLElement>('[data-gki-t-yil]');
  const elKategori = kok.querySelector<HTMLElement>('[data-gki-t-kategori]');
  const elDonem = kok.querySelector<HTMLElement>('[data-gki-t-donem]');
  let herhangiBasarili = false;

  if (sayacSonuc.status === 'fulfilled' && sayacSonuc.value?.gys) {
    herhangiBasarili = true;
    const gys = sayacSonuc.value.gys;
    if (elYil) elYil.textContent = `${fmt(gys.buYil)} bu yıl`;
    if (elDonem) {
      elDonem.textContent = `Bugün ${fmt(gys.bugun)} · Hafta ${fmt(gys.buHafta)} · Ay ${fmt(gys.buAy)} · Toplam ${fmt(gys.toplam)}`;
    }
  } else if (elYil) {
    elYil.textContent = 'Canlı veri alınamadı';
  }

  let genelSorular: Record<string, ToplulukSoruVeri> | undefined;
  if (soruSonuc.status === 'fulfilled' && soruSonuc.value?.sorular && typeof soruSonuc.value.sorular === 'object') {
    herhangiBasarili = true;
    genelSorular = soruSonuc.value.sorular;
    const ozet = kategoriOzetiHesapla(soruIds, durum, genelSorular);
    if (elKategori) {
      elKategori.textContent =
        ozet.tCozum > 0
          ? `Bu kategoride ${fmt(ozet.tCozum)} çözüm · %${ozet.tOran} doğru`
          : 'Bu kategoride henüz topluluk verisi yok';
    }
    altKartlariCiz(durum, genelSorular);
  } else if (elKategori) {
    elKategori.textContent = herhangiBasarili
      ? 'Kategori bazlı topluluk verisi alınamadı'
      : 'Canlı topluluk istatistiği şu an alınamadı.';
  }
}

if (typeof window !== 'undefined' && document.querySelector('[data-gys-kat-ist]')) {
  const calistir = () => void kategoriIstatistikleriniYukle();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', calistir, { once: true });
  } else {
    calistir();
  }
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) calistir();
  });
}
