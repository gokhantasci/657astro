// ÜRETİLMİŞ DOSYA — node scripts/cloudflare-indirme-worker.mjs
const DOSYA = {"657.com.tr/dosyalar/uygulamalar/657-baslat.exe":"657-baslat-hub","dikte.657.com.tr/downloads/dikte.exe":"dikte-657-masaustu-uygulamasi","barkod.657.com.tr/downloads/barkod.exe":"barkod-657-masaustu-uygulamasi","657.com.tr/dosyalar/uygulamalar/terfi-cetveli-sihirbazi.exe":"terfi-cetveli-sihirbazi-masaustu-uygulamasi","657.com.tr/dosyalar/uygulamalar/yargilama-gideri.exe":"yargilama-gideri-masaustu-uygulamasi","657.com.tr/dosyalar/uygulamalar/kesinlesme.exe":"kesinlesme-hesapla-masaustu-uygulamasi","657.com.tr/dosyalar/uygulamalar/ceza-hesap.exe":"ceza-hesap-masaustu-uygulamasi","657.com.tr/dosyalar/uygulamalar/mevzuat-657.exe":"mevzuat-657-masaustu-uygulamasi","657.com.tr/dosyalar/uygulamalar/derdest.exe":"derdest-masaustu-uygulamasi","657.com.tr/dosyalar/uygulamalar/dolap.exe":"dolap-masaustu-uygulamasi","657.com.tr/dosyalar/uygulamalar/jrobot-657.exe":"jrobot-657-masaustu-uygulamasi","657.com.tr/dosyalar/uygulamalar/staj-defteri.exe":"staj-defteri-masaustu-uygulamasi","657.com.tr/dosyalar/uygulamalar/udf-belge-studyosu.exe":"udf-belge-studyosu-masaustu-uygulamasi","657.com.tr/dosyalar/uygulamalar/uyap-otomasyon.exe":"uyap-otomasyon-masaustu-uygulamasi"};
const indirmeyiOlc = async function indirmeyiOlc(req, yanit, id, env, ctx) {
  if (!id || req.method !== 'GET' || !env?.INDIRME_MAKBUZ_ANAHTARI || !ctx || !yanit.body) return yanit;
  if (new URL(req.url).searchParams.get('kaynak') === '657-baslat') return yanit;
  const adet = Number(yanit.headers.get('content-length'));
  const tur = yanit.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  const aralik = /^bytes 0-(\d+)\/(\d+)$/.exec(yanit.headers.get('content-range') || '');
  const tam = yanit.status === 200 || (yanit.status === 206 && aralik && Number(aralik[1]) + 1 === adet && Number(aralik[2]) === adet);
  if (!tam || !Number.isSafeInteger(adet) || adet <= 0 || tur !== 'application/octet-stream' || yanit.headers.has('content-encoding')) return yanit;
  const { readable, writable } = new FixedLengthStream(adet);
  const makbuz = crypto.randomUUID();
  const metadata = { id, makbuz };
  const kaydet = async () => {
    for (let i = 0; i < 2; i++) {
      try {
        const sonuc = await fetch('https://657.com.tr/_657-servis/api/indirme/teslim', {
          method: 'POST',
          redirect: 'manual',
          cf: { resolveOverride: 'kaynak.657.com.tr' },
          headers: { Authorization: 'Bearer ' + env.INDIRME_MAKBUZ_ANAHTARI, 'Content-Type': 'application/json' },
          body: JSON.stringify(metadata),
          signal: AbortSignal.timeout(3000),
        });
        if (sonuc.ok || sonuc.status < 500) return;
      } catch {
        // Aynı makbuzla bir kez yeniden dene.
      }
    }
  };
  ctx.waitUntil(yanit.body.pipeTo(writable).then(kaydet, () => {}));
  return new Response(readable, yanit);
};
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const secenek = url.hostname === '657.com.tr' ? { cf: { resolveOverride: 'kaynak.657.com.tr' } } : undefined;
    const yanit = await fetch(req, secenek);
    return indirmeyiOlc(req, yanit, DOSYA[url.host + url.pathname], env, ctx);
  },
};
