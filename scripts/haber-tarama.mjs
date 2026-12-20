import { setTimeout as bekle } from 'node:timers/promises';

// Arşivler farklı alan adlarıyla aynı sunucuya gidiyor. Üç tarama aşaması
// sırayla çalışır. HTTP gövdesi bitene dek çalışanın yuvası bırakılmaz.
export const BAGLANTI_SINIRI = 3;

export async function tekrarDene(islem, uyu = bekle) {
  for (let i = 0; ; i++) {
    try {
      return await islem();
    } catch (hata) {
      const durum = hata.status;
      if (i >= 2 || hata.name === 'KaynakHatasi' ||
          (durum && durum < 500 && ![408, 429].includes(durum))) throw hata;
      const ms = Math.max(1000 * 2 ** i, hata.bekleMs || 0);
      if (ms > 60000) throw hata;
      await uyu(ms + Math.floor(Math.random() * 250));
    }
  }
}

export async function yanitDogrula(r) {
  if (r.ok) return;
  const tekrar = r.headers?.get('retry-after');
  const bekleMs = tekrar && !/^\d+$/.test(tekrar)
    ? Date.parse(tekrar) - Date.now() : Number(tekrar) * 1000;
  await r.body?.cancel();
  throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status, bekleMs });
}

// Kaybolan kurumlar ve aynı URL'nin yinelenmesi oranı yapay olarak yükseltemez.
export function kaynakKontrol(durumlar, onceki) {
  const kimlik = k => k.kaynak === 'Personel' && k.url ? new URL(k.url).origin : k.url;
  const adresler = new Set(onceki.map(kimlik).filter(Boolean));
  const basarili = new Set();
  for (const k of durumlar) {
    if (!k.url) continue;
    adresler.add(kimlik(k));
    if (k.basarili === true && !k.hata) basarili.add(kimlik(k));
  }
  const toplam = adresler.size;
  const adet = basarili.size;
  return { toplam, adet, uygun: toplam > 0 && adet * 100 >= toplam * 95 };
}
