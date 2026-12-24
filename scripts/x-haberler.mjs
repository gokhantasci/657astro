import { tekrarDene, yanitDogrula } from './haber-tarama.mjs';
// Seçili resmî X/Twitter hesaplarının duyurularını api.fxtwitter.com ve isteğe bağlı X_HABER_FEED_URL üzerinden çeker.
// Bir hesap veya ağ isteği başarısız olursa haberler.json içindeki önceki kayıtlar korunur.

const TR_TARIH = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Istanbul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function baslikCikar(metin) {
  const temizMetin = String(metin || '')
    .replace(/https?:\/\/t\.co\/\S+/g, '')
    .replace(/\r/g, '');
  const ilkSatir = temizMetin
    .split('\n')
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .find(Boolean);
  if (!ilkSatir) return '';
  if (ilkSatir.length <= 160) return ilkSatir;
  const kisalt = ilkSatir.slice(0, 157);
  const bosluk = kisalt.lastIndexOf(' ');
  return `${(bosluk > 80 ? kisalt.slice(0, bosluk) : kisalt).trim()}…`;
}

function ozetCikar(metin) {
  const temiz = String(metin || '')
    .replace(/https?:\/\/t\.co\/\S+/g, '')
    .replace(/\r/g, '')
    .split('\n')
    .map((s) => s.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return temiz;
}

async function beslemeIdleriniAl(feedUrl) {
  if (!feedUrl) return new Map();
  try {
    const veri = await tekrarDene(async () => {
      const r = await fetch(feedUrl, {
        headers: { Accept: 'application/json', 'User-Agent': '657.com.tr x-haberler' },
        signal: AbortSignal.timeout(10000),
      });
      await yanitDogrula(r);
      return r.json();
    });
    const harita = new Map();
    if (veri && typeof veri === 'object' && veri.handles && typeof veri.handles === 'object') {
      for (const [handle, ids] of Object.entries(veri.handles)) {
        if (Array.isArray(ids)) {
          harita.set(handle.toLowerCase(), ids.map((x) => String(x).trim()).filter(Boolean));
        }
      }
    }
    return harita;
  } catch {
    return new Map();
  }
}

async function tweetDetayGetir(handle, id) {
  const veri = await tekrarDene(async () => {
    const r = await fetch(`https://api.fxtwitter.com/${encodeURIComponent(handle)}/status/${encodeURIComponent(id)}`, {
      headers: { Accept: 'application/json', 'User-Agent': '657.com.tr haber okuyucu' },
      signal: AbortSignal.timeout(6000),
    });
    await yanitDogrula(r);
    return r.json();
  });
  const t = veri?.tweet;
  if (!t || !t.text) throw new Error('tweet metni boş');
  const title = baslikCikar(t.text);
  if (!title) throw new Error('başlık üretilemedi');
  const tsMs = t.created_timestamp ? Number(t.created_timestamp) * 1000 : Date.parse(t.created_at || '');
  const date = Number.isFinite(tsMs) ? TR_TARIH.format(new Date(tsMs)) : new Date().toISOString().slice(0, 10);
  const createdAt = Number.isFinite(tsMs) ? new Date(tsMs).toISOString() : undefined;
  if (String(t.id) !== id || t.author?.screen_name?.toLowerCase() !== handle.toLowerCase())
    throw new Error('X gönderisi veya hesap eşleşmedi');
  const summary = ozetCikar(t.text);
  const media = t.media?.photos?.[0]?.url || t.media?.videos?.[0]?.thumbnail_url || '';
  return {
    date,
    ...(createdAt ? { createdAt } : {}),
    title,
    ...(summary && summary !== title ? { summary } : {}),
    ...(media ? { media } : {}),
    ...(/^https:\/\/pbs\.twimg\.com\/profile_images\//.test(t.author.avatar_url) ? { avatar: t.author.avatar_url } : {}),
    ...(Number.isSafeInteger(t.views) && t.views >= 0 ? { views: t.views } : {}),
    ...(Number.isSafeInteger(t.replies) && t.replies >= 0 ? { replies: t.replies } : {}),
    ...(Number.isSafeInteger(t.likes) && t.likes >= 0 ? { likes: t.likes } : {}),
    ...(Number.isSafeInteger(t.retweets) && t.retweets >= 0 ? { retweets: t.retweets } : {}),
    metricsAt: new Date().toISOString(),
    url: `https://x.com/${handle}/status/${id}`,
  };
}

function eksikDetay(h) {
  return !h.avatar || !h.createdAt || !h.metricsAt ||
    !Number.isSafeInteger(h.views) || !Number.isSafeInteger(h.replies) ||
    !Number.isSafeInteger(h.likes) || !Number.isSafeInteger(h.retweets);
}

async function esZamanli(liste, sinir, islem) {
  const sonuc = new Array(liste.length);
  let sira = 0;
  const isciler = Array.from({ length: Math.min(sinir, liste.length) }, async () => {
    while (true) {
      const i = sira++;
      if (i >= liste.length) return;
      sonuc[i] = await islem(liste[i]);
    }
  });
  await Promise.all(isciler);
  return sonuc;
}

export async function xHaberleriniTara({ onceki = [], kaynaklar = [], sinirTarih = '2000-01-01', feedUrl = process.env.X_HABER_FEED_URL } = {}) {
  const beslemeHarita = await beslemeIdleriniAl(feedUrl);
  if (feedUrl && !beslemeHarita.size) throw new Error('X duyuru akışı alınamadı');

  const sonuclar = await esZamanli(kaynaklar, 6, async (k) => {
    const handle = String(k.handle || '').replace(/^@/, '').trim();
    if (!handle) return null;
    const ad = k.ad || `X · @${handle}`;
    const kurum = k.kurum || `@${handle}`;
    const mevcutlar = onceki.filter((h) => h.source === ad);
    const idKumesi = new Set([
      ...(Array.isArray(k.durumIds) ? k.durumIds.map(String) : []),
      ...(beslemeHarita.get(handle.toLowerCase()) ?? []),
    ]);

    const tazeListe = [];
    let hata = null;
    // Her taramada hesap başına en fazla bir eski kaydın etkileşimlerini yenile;
    // avatar, yayın tarih-saati veya etkileşim sayısı eksik kayıtları kademeli tamamla.
    let yenilendi = false;
    let eksikYenilenen = 0;
    for (const id of idKumesi) {
      const url = `https://x.com/${handle}/status/${id}`;
      const varOlan = mevcutlar.find((h) => h.url === url);
      const eksik = varOlan ? eksikDetay(varOlan) : false;
      const tazeMi = varOlan && Date.now() - Date.parse(varOlan.metricsAt) < 6 * 3600_000;
      if (varOlan && (eksik ? eksikYenilenen >= 1 : (yenilendi || tazeMi))) {
        tazeListe.push(varOlan);
        continue;
      }
      try {
        if (varOlan) {
          if (eksik) eksikYenilenen++;
          else yenilendi = true;
        }
        const detay = await tweetDetayGetir(handle, id);
        if (detay.date >= sinirTarih) {
          tazeListe.push({
            source: ad,
            institution: kurum,
            ...detay,
          });
        }
      } catch (e) {
        if (varOlan) tazeListe.push(varOlan);
        else hata = e.message;
      }
    }

    const birlesik = new Map();
    for (const h of tazeListe) birlesik.set(h.url, h);
    for (const h of mevcutlar) if (!birlesik.has(h.url)) birlesik.set(h.url, h);
    const liste = [...birlesik.values()];
    return {
      liste,
      durum: {
        kaynak: ad,
        kurum,
        url: `https://x.com/${handle}`,
        basarili: !hata || liste.length > 0,
        adet: liste.length,
        ...(hata ? { hata } : {}),
      },
    };
  });

  const haberler = [];
  const durumlar = [];
  for (const s of sonuclar) {
    if (!s) continue;
    haberler.push(...s.liste);
    durumlar.push(s.durum);
  }
  return { haberler, durumlar };
}

// Aynı gün içindeki X gönderi numaraları kronolojiktir. Sayıya çevirince hassasiyet kaybolur.
export function haberSec(kayitlar, kaynaklar, sinir) {
  const hesaplar = new Map(kaynaklar.filter(k => k.grup === 'haber').map(k => [k.ad,k.handle.toLowerCase()]));
  const tekil = new Map();
  for (const h of kayitlar) {
    const m = /^https:\/\/x\.com\/(\w+)\/status\/(\d{15,22})$/.exec(h.url);
    if (!m || !h.date || h.date < sinir || hesaplar.get(h.source) !== m[1].toLowerCase()) continue;
    tekil.set(m[2], h);
  }
  const sirali = [...tekil].sort(([a],[b]) => b.length - a.length || b.localeCompare(a)).map(([,h])=>h);
  // Ajanslar gün içinde listeyi doldurur; az paylaşan kurumların son üç gönderisi yine de kalır.
  const adet = new Map(), korunan = new Set();
  for (const h of sirali) { const n = adet.get(h.source) ?? 0; adet.set(h.source, n + 1); if (n < 3) korunan.add(h); }
  let bos = Math.max(0, 80 - korunan.size);
  return sirali.filter(h => korunan.has(h) || bos-- > 0);
}
