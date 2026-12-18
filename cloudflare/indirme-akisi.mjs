// Akış tam teslim edildiğinde aynı sayaca bir kez makbuz gönderir.
export async function indirmeyiOlc(req, yanit, id, env, ctx) {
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
}
