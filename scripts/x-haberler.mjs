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
  if (!temiz || temiz.length <= 700) return temiz;
  const kisalt = temiz.slice(0, 697);
  const bosluk = kisalt.lastIndexOf(' ');
  return `${(bosluk > 400 ? kisalt.slice(0, bosluk) : kisalt).trim()}…`;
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
      signal: AbortSignal.timeout(10000),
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
  const summary = ozetCikar(t.text);
  const media = t.media?.photos?.[0]?.url || t.media?.videos?.[0]?.thumbnail_url || '';
  return {
    date,
    title,
    ...(summary && summary !== title ? { summary } : {}),
    ...(media ? { media } : {}),
    url: `https://x.com/${handle}/status/${id}`,
  };
}

export async function xHaberleriniTara({ onceki = [], kaynaklar = [], sinirTarih = '2000-01-01', feedUrl = process.env.X_HABER_FEED_URL } = {}) {
  const beslemeHarita = await beslemeIdleriniAl(feedUrl);
  if (feedUrl && !beslemeHarita.size) throw new Error('X duyuru akışı alınamadı');
  const haberler = [];
  const durumlar = [];

  for (const k of kaynaklar) {
    const handle = String(k.handle || '').replace(/^@/, '').trim();
    if (!handle) continue;
    const ad = k.ad || `X · @${handle}`;
    const kurum = k.kurum || `@${handle}`;
    const mevcutlar = onceki.filter((h) => h.source === ad);
    const idKumesi = new Set([
      ...(Array.isArray(k.durumIds) ? k.durumIds.map(String) : []),
      ...(beslemeHarita.get(handle.toLowerCase()) ?? []),
    ]);

    const tazeListe = [];
    let hata = null;
    for (const id of idKumesi) {
      const url = `https://x.com/${handle}/status/${id}`;
      const varOlan = mevcutlar.find((h) => h.url === url);
      if (varOlan) {
        tazeListe.push(varOlan);
        continue;
      }
      try {
        const detay = await tweetDetayGetir(handle, id);
        if (detay.date >= sinirTarih) {
          tazeListe.push({
            source: ad,
            institution: kurum,
            date: detay.date,
            title: detay.title,
            ...(detay.summary ? { summary: detay.summary } : {}),
            ...(detay.media ? { media: detay.media } : {}),
            url: detay.url,
          });
        }
      } catch (e) {
        hata = e.message;
      }
    }

    const birlesik = new Map();
    for (const h of tazeListe) birlesik.set(h.url, h);
    for (const h of mevcutlar) if (!birlesik.has(h.url)) birlesik.set(h.url, h);
    const liste = [...birlesik.values()];
    haberler.push(...liste);

    durumlar.push({
      kaynak: ad,
      kurum,
      url: `https://x.com/${handle}`,
      basarili: !hata || liste.length > 0,
      adet: liste.length,
      ...(hata ? { hata } : {}),
    });
  }

  return { haberler, durumlar };
}
