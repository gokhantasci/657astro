import { createHash } from 'node:crypto';
import { gysAciklamaYerTutucuMu } from './gys-soru-kalite.mjs';

const TARIH = /^\d{4}-\d{2}-\d{2}$/;
const SHA256 = /^[a-f0-9]{64}$/;
const HAKLAR = new Set(['resmi-norm', 'cc0', 'cc-by', 'yazili-izin']);
const ETMEN = '657-GYS-SourceReview';
const KALITE = { hukuk: 35, celdirici: 25, ogreticilik: 25, kaynak: 15 };
const HASSAS_YOL = /(?:^|\/)(?:report|feedback|complaint|sikayet|bildir(?:im)?|telif|iletisim|contact|login|giris|auth|uyelik)(?:[./_-]|$)/iu;

export const gysSha256 = (icerik) => createHash('sha256').update(icerik).digest('hex');
export const kaynakTaslagiMi = (soru) => !!soru?.normId || soru?.id?.startsWith('kaynak-pilot-') === true;
export const eskiUyarlamaHakkiBekliyor = (soru) => soru?.kaynakTuru === 'kamusinav-uyarlama';

function belgeUrl(adres) {
  try {
    const url = new URL(adres);
    const yol = decodeURIComponent(url.pathname).toLocaleLowerCase('tr-TR').normalize('NFKD')
      .replace(/\p{M}/gu, '').replaceAll('ı', 'i');
    if (url.protocol === 'https:' && !url.username && !url.password && !url.port &&
        !url.hash && !url.search && !HASSAS_YOL.test(yol)) return url;
  } catch {
    return undefined;
  }
  return undefined;
}

export function kaynakIzinKarari(kaynak, adres, tarih, islem = 'ozgun-taslak') {
  const url = belgeUrl(adres);
  if (!url) return 'guvensiz-veya-kapsam-disi-url';
  if (!gysTarihMi(tarih)) return 'kontrol-tarihi-gecersiz';
  if (!kaynak || kaynak.karar !== 'allow') return kaynak?.karar ?? 'unknown';
  const izin = kaynak.izin;
  if (!izin || !HAKLAR.has(izin.tur) || !belgeUrl(izin.kanit) ||
      !gysTarihMi(izin.dogrulamaTarihi) || izin.dogrulamaTarihi > tarih ||
      (izin.bitis !== undefined && (!gysTarihMi(izin.bitis) || izin.bitis < tarih))) return 'izin-gecersiz-veya-suresi-dolmus';
  if (!Array.isArray(izin.url) || !izin.url.includes(url.href) || !Array.isArray(izin.islem) || !izin.islem.includes(islem) ||
      (izin.tur === 'resmi-norm' && kaynak.tur !== 'mevzuat') ||
      (izin.tur === 'cc-by' && (typeof izin.atif !== 'string' || !izin.atif.trim()))) return 'izin-kapsami-disinda';
  return 'allow';
}

function gysTarihMi(tarih) {
  if (typeof tarih !== 'string' || !TARIH.test(tarih)) return false;
  const time = new Date(tarih);
  return !Number.isNaN(time.valueOf()) && time.toISOString().slice(0, 10) === tarih;
}

// Kendi istemcimize ve joker gruba ait kısıtları uygular. Bilinmeyen robots
// yanıtları bu dar kapsamlı toplayıcıda belge erişimine izin vermez.
function robotsIzinVerir(metin, url) {
  let ajanlar = [];
  let kuralGoruldu = false;
  const kurallar = [];
  for (const satir of metin.split(/\r?\n/)) {
    const eslesme = /^\s*([^:#]+)\s*:\s*([^#]*)/.exec(satir);
    if (!eslesme) continue;
    const satirTuru = eslesme[1].trim().toLowerCase();
    const deger = eslesme[2].trim();
    if (satirTuru === 'user-agent') {
      if (kuralGoruldu) ajanlar = [];
      ajanlar.push(deger.toLowerCase());
      kuralGoruldu = false;
    } else if (satirTuru === 'allow' || satirTuru === 'disallow') {
      kuralGoruldu = true;
      if (deger.startsWith('/') && ajanlar.some((a) => a === '*' || a === ETMEN.toLowerCase())) {
        kurallar.push({ deger, izin: satirTuru === 'allow' });
      }
    } else if (satirTuru === 'crawl-delay' && ajanlar.some((a) => a === '*' || a === ETMEN.toLowerCase()) && Number(deger) > 0) {
      return false;
    }
  }
  const yol = url.pathname + url.search;
  const uygun = kurallar.filter(({ deger }) => {
    const parcalar = deger.replace(/\$$/, '').split('*').map((parca) => parca.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return new RegExp('^' + parcalar.join('.*') + (deger.endsWith('$') ? '$' : '')).test(yol);
  }).sort((a, b) => b.deger.length - a.deger.length || Number(b.izin) - Number(a.izin));
  return uygun[0]?.izin ?? true;
}

async function govdeOku(yanit, sinir) {
  const uzunluk = Number(yanit.headers.get('content-length'));
  if (uzunluk > sinir) {
    await yanit.body?.cancel();
    throw new Error('boyut-siniri');
  }
  const parcalar = [];
  let bayt = 0;
  if (!yanit.body) throw new Error('bos-yanit');
  for await (const parca of yanit.body) {
    bayt += parca.length;
    if (bayt > sinir) throw new Error('boyut-siniri');
    parcalar.push(parca);
  }
  return Buffer.concat(parcalar);
}

export async function resmiBelgeGozle(kaynak, adres, { tarih, onceki, fetchFn = fetch }) {
  const karar = kaynakIzinKarari(kaynak, adres, tarih, 'anlik-goruntu');
  if (karar !== 'allow') return { durum: 'engellendi', neden: karar };
  const ilk = belgeUrl(adres);
  const temizEtag = onceki?.etag && /^"(?:[^"\r\n]{1,180})"$|^W\/"(?:[^"\r\n]{1,178})"$/.test(onceki.etag);
  const oncekiGecerli = onceki?.url === ilk.href && SHA256.test(onceki.sha256 ?? '') && temizEtag;
  const common = { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(12000) };
  try {
    const robots = await fetchFn(new URL('/robots.txt', ilk), { ...common, headers: { 'User-Agent': ETMEN, Accept: 'text/plain' } });
    if (robots.status !== 404 && robots.status !== 410 && !robots.ok) {
      await robots.body?.cancel();
      return { durum: 'engellendi', neden: 'robots-http-' + robots.status };
    }
    const robotsMetni = robots.ok ? (await govdeOku(robots, 128 * 1024)).toString('utf8') : '';
    if (!robots.ok) await robots.body?.cancel();
    if (robots.ok && (!/^text\/plain\b/i.test(robots.headers.get('content-type') ?? '') || !robotsIzinVerir(robotsMetni, ilk))) {
      return { durum: 'engellendi', neden: 'robots-izin-yok' };
    }
    let url = ilk;
    for (let adim = 0; adim < 3; adim += 1) {
      const headers = { 'User-Agent': ETMEN, Accept: 'application/pdf,text/html,application/json,text/plain' };
      const kosullu = oncekiGecerli && url.href === ilk.href;
      if (kosullu) headers['If-None-Match'] = onceki.etag;
      const yanit = await fetchFn(url, { ...common, headers });
      if (yanit.status === 304 && kosullu) return { durum: 'degismedi', url: ilk.href, tarih,
        sha256: onceki.sha256, etag: onceki.etag, mime: onceki.mime, bayt: onceki.bayt };
      if ([301, 302, 303, 307, 308].includes(yanit.status)) {
        await yanit.body?.cancel();
        const hedef = yanit.headers.get('location');
        const sonraki = hedef && belgeUrl(new URL(hedef, url).href);
        if (!sonraki || sonraki.origin !== ilk.origin || !robotsIzinVerir(robotsMetni, sonraki) ||
            kaynakIzinKarari(kaynak, sonraki.href, tarih, 'anlik-goruntu') !== 'allow') {
          return { durum: 'engellendi', neden: 'yonlendirme-izin-yok' };
        }
        url = sonraki;
        continue;
      }
      if (!yanit.ok) {
        await yanit.body?.cancel();
        return { durum: 'engellendi', neden: 'belge-http-' + yanit.status };
      }
      const mime = (yanit.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
      if (!['application/pdf', 'text/html', 'application/json', 'text/plain'].includes(mime)) {
        await yanit.body?.cancel();
        return { durum: 'engellendi', neden: 'belge-turu' };
      }
      const govde = await govdeOku(yanit, 5 * 1024 * 1024);
      if (!govde.length || (url.pathname.endsWith('.pdf') &&
          (mime !== 'application/pdf' || govde.subarray(0, 5).toString() !== '%PDF-'))) {
        return { durum: 'engellendi', neden: 'gecersiz-belge' };
      }
      const sha256 = gysSha256(govde);
      return { durum: sha256 === onceki?.sha256 ? 'degismedi' : 'incelenecek', url: ilk.href, tarih, sha256,
        etag: yanit.headers.get('etag'), mime, bayt: govde.length };
    }
    return { durum: 'engellendi', neden: 'yonlendirme-siniri' };
  } catch (hata) {
    return { durum: 'engellendi', neden: ['boyut-siniri', 'bos-yanit'].includes(hata.message) ? hata.message : 'kaynak-erisim-hatasi' };
  }
}

const normalize = (metin) => String(metin ?? '').normalize('NFKC').toLocaleLowerCase('tr-TR')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const sorununIcerigi = (soru) => [soru.id, soru.bolum, soru.soru, soru.dogru, soru.yanlis, soru.aciklama,
  soru.kaynak, soru.yazar, soru.onDegerlendirme, soru.hukukOnKontrol, soru.kaynakTuru];
const normKimligi = (norm) => [norm?.kanun, norm?.madde, norm?.fikra ?? null, norm?.bent ?? null];
const liste = (deger) => Array.isArray(deger) ? deger : [];
export const taslakOnayOzeti = (soru, norm) => gysSha256(JSON.stringify([
  sorununIcerigi(soru), normKimligi(norm), norm.kaynakId, norm.surum, norm.sha256, norm.yururluk, norm.sonGun ?? null, norm.kazanim,
]));

const belirtec = (govde) => new Set(govde.split(' ').filter((sozcuk) => sozcuk.length > 2));

export function soruKopyasiBul(soru, bankadakiler, normlar = new Map()) {
  const metin = normalize(soru.soru);
  const terimler = belirtec(metin);
  const cevaplar = new Set(liste(soru.dogru).map(normalize));
  for (const onceki of bankadakiler) {
    const eski = normalize(onceki.soru);
    if (soru.id === onceki.id || (metin && metin === eski)) return { id: onceki.id, tur: 'birebir' };
    const kazanim = normlar.get(soru.normId)?.kazanim;
    if (kazanim && kazanim === normlar.get(onceki.normId)?.kazanim) return { id: onceki.id, tur: 'ayni-kazanim' };
    if (!liste(onceki.dogru).some((dogru) => cevaplar.has(normalize(dogru)))) continue;
    const eskiTerimler = belirtec(eski);
    if (terimler.size < 6 || eskiTerimler.size < 6) continue;
    const ortak = [...terimler].filter((terim) => eskiTerimler.has(terim)).length;
    if (ortak / (terimler.size + eskiTerimler.size - ortak) >= 0.82) {
      return { id: onceki.id, tur: 'yakin-sozcuk' };
    }
  }
  return null;
}

export function taslakDegerlendir(soru, { normlar, kaynaklar, banka, tarih, kapsam, onaylar = [] }) {
  const nedenler = [];
  const norm = normlar.get(soru.normId);
  const kaynak = norm && kaynaklar.get(norm.kaynakId);
  const gozlem = norm && kaynak?.belgeler?.find((belge) => belge.url === soru.kaynak && belge.sha256 === norm.sha256 &&
    belge.surum === norm.surum && gysTarihMi(belge.dogrulamaTarihi) && belge.dogrulamaTarihi <= tarih);
  const normZamani = norm && gysTarihMi(norm.yururluk) && gysTarihMi(tarih) && norm.yururluk <= tarih &&
    (!norm.sonGun || (gysTarihMi(norm.sonGun) && norm.sonGun >= tarih));
  if (!normZamani || !gozlem || !norm.surum || !SHA256.test(norm.sha256) || !norm.kazanim?.trim() ||
      !/^[a-z0-9-]+$/i.test(soru.yazar ?? '') || soru.kaynakTuru !== 'ozgun' ||
      kaynakIzinKarari(kaynak, soru.kaynak, tarih) !== 'allow') nedenler.push('dayanak-veya-izin');
  if (!norm || !Array.isArray(soru.maddeler) || soru.maddeler.length !== 1 ||
      JSON.stringify(normKimligi(norm)) !== JSON.stringify(normKimligi(soru.maddeler[0])) || !kapsam(soru, norm)) {
    nedenler.push('k17-kapsam');
  }
  const dogru = liste(soru.dogru);
  const yanlis = liste(soru.yanlis);
  const secenekler = [...dogru, ...yanlis].map(normalize);
  if ((dogru.length !== 1 || yanlis.length < 4) && !(dogru.length >= 3 && dogru.length <= 10 && yanlis.length >= 6 && yanlis.length <= 12)) {
    nedenler.push('secenek-formati');
  }
  if (typeof soru.soru !== 'string' || !normalize(soru.soru) || [...dogru, ...yanlis].some((s) => typeof s !== 'string') ||
      secenekler.some((s) => !s) || new Set(secenekler).size !== secenekler.length || typeof soru.aciklama !== 'string' ||
      !normalize(soru.aciklama) || gysAciklamaYerTutucuMu(soru.aciklama)) nedenler.push('icerik-eksik-veya-yineleniyor');
  const puanlar = Object.entries(KALITE).map(([alan, enCok]) => ({ deger: soru.onDegerlendirme?.[alan], enCok }));
  const puanGecerli = puanlar.every(({ deger, enCok }) => Number.isInteger(deger) && deger >= 0 && deger <= enCok);
  const puan = puanGecerli ? puanlar.reduce((toplam, { deger }) => toplam + deger, 0) : null;
  if (puan === null || puan < 85 || soru.hukukOnKontrol !== true) nedenler.push('kalite-veya-hukuk');
  const kopya = soruKopyasiBul(soru, banka, normlar);
  if (kopya) nedenler.push(kopya.tur);
  const onayOzeti = norm ? taslakOnayOzeti(soru, norm) : null;
  const onay = gozlem && onaylar.some((karar) => karar.soruId === soru.id && karar.ozet === onayOzeti &&
    karar.rol === 'bagimsiz-denetci' && karar.actor !== soru.yazar && !!karar.actor &&
    karar.hukukiDogruluk === true && karar.ozgunluk === true && gysTarihMi(karar.tarih) &&
    karar.tarih >= gozlem.dogrulamaTarihi && karar.tarih <= tarih);
  return { id: soru.id, durum: nedenler.length ? 'karantina' : onay ? 'aktarima-uygun' : 'bagimsiz-onay-bekliyor',
    puan, nedenler, kopya, onayOzeti };
}
