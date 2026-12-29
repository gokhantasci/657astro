import { platformSayacYenile } from '../scripts/platform-sayac';

export const STATS_STORAGE_KEY = '657:onparmak:metin-istatistik';
const KLAVYE_API = '/_657-servis/api/klavye-istatistik/';

export interface YerelIstatistikKaydi {
  id?: string;
  gun: string;
  metinId: string;
  hataOrani: number;
  net: number;
  dks?: number;
  dogruluk?: number;
  basarili: boolean;
  tamamlandi?: boolean;
}

export interface DonemOrtalama {
  adet: number;
  olcumAdet: number;
  ortDks: number | null;
  ortNet: number | null;
  ortDogruluk: number | null;
  ortHata: number | null;
  basariOrani: number | null;
}

export interface TumDonemOrtalamalari {
  metinId: string;
  bugun: DonemOrtalama;
  hafta: DonemOrtalama;
  ay: DonemOrtalama;
  yil: DonemOrtalama;
  toplam: DonemOrtalama;
}

export function istanbulBugun(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function yeniIstekId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function yerelKayitlariOku(): YerelIstatistikKaydi[] {
  try {
    return JSON.parse(localStorage.getItem(STATS_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function yerelKayitlariYaz(kayitlar: YerelIstatistikKaydi[]) {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(kayitlar.slice(-800)));
  } catch {
    /* depolama doluysa geç */
  }
}

/**
 * Sitedeki herhangi bir yazma eylemi (Sınav, Hız Testi, Dersler, Oyunlar) başladığında
 * anasitedeki platform sayacını ve metin istatistiğini tek seferlik artırır.
 */
export function yazmaBaslangicKaydet(metinId: string): string {
  const istekId = yeniIstekId();
  const kayitlar = yerelKayitlariOku();
  kayitlar.push({
    id: istekId,
    gun: istanbulBugun(),
    metinId,
    hataOrani: 0,
    net: 0,
    basarili: false,
    tamamlandi: false,
  });
  yerelKayitlariYaz(kayitlar);
  void platformSayacYenile();

  fetch(KLAVYE_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ istekId, metinId, hataOrani: 0, net: 0, basarili: false }),
    signal: AbortSignal.timeout(4000),
  })
    .then((r) => {
      if (r.ok) void platformSayacYenile();
    })
    .catch(() => {
      /* çevrimdışıysa yerel kayıt yeterlidir */
    });

  return istekId;
}

/**
 * Yazma eylemi bittiğinde mevcut başlangıç kaydını gerçek sonuç puanlarıyla günceller
 * (sayaç çift artmaz; ortalamalar gerçek sonuçlarla hesaplanır).
 */
export function yazmaSonucGuncelle(
  istekId: string | null,
  metinId: string,
  sonuc: {
    dks: number;
    net: number;
    dogruluk: number | null;
    hataOrani: number;
    basarili: boolean;
  }
): void {
  const kayitlar = yerelKayitlariOku();
  const idx = istekId ? kayitlar.findIndex((k) => k.id === istekId) : -1;
  if (idx >= 0) {
    kayitlar[idx] = {
      ...kayitlar[idx],
      dks: sonuc.dks,
      net: sonuc.net,
      dogruluk: sonuc.dogruluk ?? undefined,
      hataOrani: sonuc.hataOrani,
      basarili: sonuc.basarili,
      tamamlandi: true,
    };
  } else {
    kayitlar.push({
      id: istekId || yeniIstekId(),
      gun: istanbulBugun(),
      metinId,
      dks: sonuc.dks,
      net: sonuc.net,
      dogruluk: sonuc.dogruluk ?? undefined,
      hataOrani: sonuc.hataOrani,
      basarili: sonuc.basarili,
      tamamlandi: true,
    });
  }
  yerelKayitlariYaz(kayitlar);
  void platformSayacYenile();
}

function kovaHesapla(liste: YerelIstatistikKaydi[]): DonemOrtalama {
  const adet = liste.length;
  // Gerçek sonucu olan kayıtlar (tamamlandi === true veya net/dks > 0)
  const olcumler = liste.filter(
    (k) => k.tamamlandi === true || (k.dks != null && k.dks > 0) || k.net > 0
  );
  const olcumAdet = olcumler.length;
  if (!olcumAdet) {
    return {
      adet,
      olcumAdet: 0,
      ortDks: null,
      ortNet: null,
      ortDogruluk: null,
      ortHata: null,
      basariOrani: null,
    };
  }

  let dksTop = 0;
  let dksSay = 0;
  let netTop = 0;
  let dogTop = 0;
  let dogSay = 0;
  let hataTop = 0;
  let basarili = 0;

  for (const k of olcumler) {
    netTop += k.net || 0;
    hataTop += k.hataOrani || 0;
    if (k.basarili) basarili++;
    if (typeof k.dks === 'number' && Number.isFinite(k.dks)) {
      dksTop += k.dks;
      dksSay++;
    }
    if (typeof k.dogruluk === 'number' && Number.isFinite(k.dogruluk)) {
      dogTop += k.dogruluk;
      dogSay++;
    }
  }

  return {
    adet,
    olcumAdet,
    ortDks: dksSay ? Number((dksTop / dksSay).toFixed(1)) : null,
    ortNet: Number((netTop / olcumAdet).toFixed(1)),
    ortDogruluk: dogSay ? Number((dogTop / dogSay).toFixed(1)) : null,
    ortHata: Number((hataTop / olcumAdet).toFixed(1)),
    basariOrani: Number(((basarili / olcumAdet) * 100).toFixed(0)),
  };
}

export function donemOrtalamalariHesapla(metinId: string): TumDonemOrtalamalari {
  const kayitlar = yerelKayitlariOku().filter((k) => k.metinId === metinId);
  const bugunStr = istanbulBugun();
  const bugunDate = new Date(`${bugunStr}T00:00:00Z`);
  const haftaGunu = (bugunDate.getUTCDay() + 6) % 7;
  const haftaBasi = new Date(bugunDate);
  haftaBasi.setUTCDate(bugunDate.getUTCDate() - haftaGunu);
  const haftaStr = haftaBasi.toISOString().slice(0, 10);
  const ayStr = bugunStr.slice(0, 8) + '01';
  const yilStr = bugunStr.slice(0, 5) + '01-01';

  return {
    metinId,
    bugun: kovaHesapla(kayitlar.filter((k) => k.gun === bugunStr)),
    hafta: kovaHesapla(kayitlar.filter((k) => k.gun >= haftaStr)),
    ay: kovaHesapla(kayitlar.filter((k) => k.gun >= ayStr)),
    yil: kovaHesapla(kayitlar.filter((k) => k.gun >= yilStr)),
    toplam: kovaHesapla(kayitlar),
  };
}

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c)
  );

export function ortalamaYorumuUret(
  mevcut: { dks: number; net: number; dogruluk: number | null },
  donemler: TumDonemOrtalamalari,
  birim: 'DKS' | 'Kelime/dk' = 'DKS'
): string {
  const t = donemler.toplam;
  const b = donemler.bugun;
  const h = donemler.hafta;

  if (t.olcumAdet <= 1) {
    return `Bu çalışma için ilk ölçümlü kaydın oluşturuldu (${mevcut.dks} ${birim}${mevcut.dogruluk != null ? `, %${mevcut.dogruluk} doğruluk` : ''}). Bundan sonraki denemelerinde günlük, haftalık, aylık, yıllık ve tüm zamanlar ortalamalarına göre gelişimin karşılaştırılacak.`;
  }

  const bazDks = t.ortDks ?? t.ortNet ?? 0;
  const fark = Number((mevcut.dks - bazDks).toFixed(1));
  const yuzde = bazDks > 0 ? Math.round((fark / bazDks) * 100) : 0;

  let anaCumle = '';
  if (fark >= 3) {
    anaCumle = `Bu çalışmada tüm zamanlar ortalamanın (${bazDks} ${birim}) <strong>+${fark} ${birim} (%${Math.abs(yuzde)}) üzerindesin</strong> — belirgin bir yükseliş var.`;
  } else if (fark <= -3) {
    anaCumle = `Bu deneme tüm zamanlar ortalamanın (${bazDks} ${birim}) <strong>${Math.abs(fark)} ${birim} (%${Math.abs(yuzde)}) gerisinde</strong> kaldı.`;
  } else {
    anaCumle = `Tüm zamanlar ortalamanla (${bazDks} ${birim}) paralel, dengeli bir performans sergiledin.`;
  }

  let trendCumle = '';
  if (b.olcumAdet >= 2 && h.olcumAdet >= 2 && b.ortDks != null && h.ortDks != null) {
    if (b.ortDks > h.ortDks + 1.5) {
      trendCumle = ` Bugünkü ortalaman (${b.ortDks} ${birim}) haftalık ortalamanın (${h.ortDks} ${birim}) üzerinde; formun yukarı yönlü.`;
    } else if (b.ortDks < h.ortDks - 1.5) {
      trendCumle = ` Bugünkü ortalaman (${b.ortDks} ${birim}) haftalık ortalamanın (${h.ortDks} ${birim}) biraz altında; kısa bir mola veya ritim çalışması iyi gelebilir.`;
    }
  }

  let oneri = '';
  if (mevcut.dogruluk != null) {
    if (mevcut.dogruluk < 94) {
      oneri = ' Hızı biraz düşürüp doğruluğu %95 üzerine taşıdığında net ortalaman hızla artacaktır.';
    } else if (mevcut.dogruluk >= 98) {
      oneri = ' Doğruluğun çok yüksek; bir sonraki denemede tempoyu bir kademe artırabilirsin.';
    }
  }

  return `${anaCumle}${trendCumle}${oneri}`;
}

export function donemOrtalamalariKartHTML(
  mevcut: { dks: number; net: number; dogruluk: number | null },
  donemler: TumDonemOrtalamalari,
  baslik: string,
  birim: 'DKS' | 'Kelime/dk' = 'DKS'
): string {
  const satirlar: [string, DonemOrtalama][] = [
    ['Günlük', donemler.bugun],
    ['Haftalık', donemler.hafta],
    ['Aylık', donemler.ay],
    ['Yıllık', donemler.yil],
    ['Tüm Zamanlar', donemler.toplam],
  ];
  const yorum = ortalamaYorumuUret(mevcut, donemler, birim);

  return `
    <div style="border:1px solid var(--op-line,var(--color-rule));border-radius:8px;padding:14px 16px;background:var(--op-bg,var(--color-paper-2));display:grid;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px">
        <strong style="font-size:14px;color:var(--op-heading,var(--color-ink))">${esc(baslik)}</strong>
        <small style="font-size:12px;color:var(--op-muted,var(--color-muted))">Günlük · Haftalık · Aylık · Yıllık · Tüm Zamanlar</small>
      </div>
      <div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;font-size:13px">
          <thead>
            <tr style="border-bottom:1px solid var(--op-line,var(--color-rule));color:var(--op-muted,var(--color-muted));text-align:left">
              <th style="padding:5px 8px">Dönem</th>
              <th style="padding:5px 8px">Deneme</th>
              <th style="padding:5px 8px">Ort. ${birim}</th>
              <th style="padding:5px 8px">Ort. Net</th>
              <th style="padding:5px 8px">Ort. Doğruluk</th>
            </tr>
          </thead>
          <tbody>
            ${satirlar
              .map(
                ([ad, d]) => `
              <tr style="border-bottom:1px solid var(--op-line,var(--color-rule))">
                <td style="padding:5px 8px;font-weight:600">${ad}</td>
                <td style="padding:5px 8px">${d.adet}</td>
                <td style="padding:5px 8px"><strong>${d.ortDks != null ? d.ortDks : '—'}</strong></td>
                <td style="padding:5px 8px">${d.ortNet != null ? d.ortNet : '—'}</td>
                <td style="padding:5px 8px">${d.ortDogruluk != null ? `%${d.ortDogruluk}` : '—'}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <p style="margin:0;padding:9px 12px;border-radius:6px;background:var(--op-tint,var(--color-accent-soft));color:var(--op-fg,var(--color-ink));font-size:13px;line-height:1.55;max-width:none">${yorum}</p>
    </div>`;
}
