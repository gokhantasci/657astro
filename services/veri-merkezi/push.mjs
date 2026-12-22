import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_ROOT = path.resolve(process.env.VERI_PUSH_DIR || path.dirname(path.resolve(process.env.VERI_STATUS_FILE || '/var/lib/657-veri-merkezi/_durum.json')));
const VAPID_FILE = path.resolve(process.env.VERI_VAPID_FILE || path.join(DATA_ROOT, 'push-vapid.json'));
const SUBS_FILE = path.resolve(process.env.VERI_PUSH_SUBS_FILE || path.join(DATA_ROOT, 'push-abonelikler.json'));
const SENT_FILE = path.resolve(process.env.VERI_PUSH_SENT_FILE || path.join(DATA_ROOT, 'push-gonderilen.json'));
const VAPID_SUBJECT = process.env.VERI_VAPID_SUBJECT || 'mailto:iletisim@657.com.tr';
const MAX_SUBS = 10_000;
const MAX_SENT_KEYS = 600;
const MAX_PUSH_PER_RUN = 3;

export const VALID_TOPICS = ['sondakika', 'kpss', 'maas', 'personel', 'uyap'];

const ALLOWED_PUSH_HOST_RE = /(?:^|\.)(?:fcm\.googleapis\.com|googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/i;

function b64u(buf) {
  return Buffer.from(buf).toString('base64url');
}

function unb64u(str) {
  return Buffer.from(String(str || ''), 'base64url');
}

async function writeAtomic(target, obj, mode = 0o600) {
  await fs.mkdir(path.dirname(target), { recursive: true });
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, Buffer.from(JSON.stringify(obj, null, 2) + '\n'), { mode });
  await fs.rename(tmp, target);
}

async function readJsonSafe(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
}

export function isAllowedPushEndpoint(rawUrl) {
  let u;
  try {
    u = new URL(String(rawUrl || ''));
  } catch {
    return false;
  }
  if (u.protocol !== 'https:') return false;
  if (u.username || u.password) return false;
  if (u.port && u.port !== '443') return false;
  return ALLOWED_PUSH_HOST_RE.test(u.hostname);
}

export function hashEndpoint(endpoint) {
  return crypto.createHash('sha256').update(String(endpoint)).digest('hex');
}

export function generateVapidKeys() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const pubJwk = publicKey.export({ format: 'jwk' });
  const privJwk = privateKey.export({ format: 'jwk' });
  const rawPub = Buffer.concat([Buffer.from([0x04]), unb64u(pubJwk.x), unb64u(pubJwk.y)]);
  return {
    publicKey: b64u(rawPub),
    privateJwk: privJwk,
    publicJwk: pubJwk,
    createdAt: new Date().toISOString(),
  };
}

export async function loadOrCreateVapidKeys() {
  const cur = await readJsonSafe(VAPID_FILE, null);
  if (cur?.publicKey && cur?.privateJwk && cur?.publicJwk) return cur;
  const fresh = generateVapidKeys();
  await writeAtomic(VAPID_FILE, fresh, 0o600);
  return fresh;
}

export function buildVapidAuthHeader(endpoint, vapid, nowSec = Math.floor(Date.now() / 1000)) {
  const aud = new URL(endpoint).origin;
  const header = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const payload = b64u(JSON.stringify({ aud, exp: nowSec + 12 * 3600, sub: VAPID_SUBJECT }));
  const signingInput = `${header}.${payload}`;
  const privKey = crypto.createPrivateKey({ key: vapid.privateJwk, format: 'jwk' });
  const sig = crypto.sign('sha256', Buffer.from(signingInput), { key: privKey, dsaEncoding: 'ieee-p1363' });
  const jwt = `${signingInput}.${b64u(sig)}`;
  return `vapid t=${jwt}, k=${vapid.publicKey}`;
}

function hmacSha256(key, data) {
  return crypto.createHmac('sha256', key).update(data).digest();
}

// RFC 8291 (aes128gcm) Web Push Message Encryption
export function encryptWebPushPayload(plaintext, p256dhB64u, authB64u, localKeyPair = null, salt = null) {
  const uaPublicRaw = unb64u(p256dhB64u);
  const authSecret = unb64u(authB64u);
  if (uaPublicRaw.length !== 65 || uaPublicRaw[0] !== 0x04) {
    throw new Error('Geçersiz p256dh anahtarı.');
  }
  if (authSecret.length !== 16) {
    throw new Error('Geçersiz auth sırrı.');
  }

  const asEcdh = crypto.createECDH('prime256v1');
  if (localKeyPair?.privateKey) {
    asEcdh.setPrivateKey(localKeyPair.privateKey);
  } else {
    asEcdh.generateKeys();
  }
  const asPublicRaw = asEcdh.getPublicKey();
  const sharedSecret = asEcdh.computeSecret(uaPublicRaw);

  const usedSalt = salt || crypto.randomBytes(16);
  const prkKey = hmacSha256(authSecret, sharedSecret);
  const keyInfo = Buffer.concat([Buffer.from('WebPush: info\0'), uaPublicRaw, asPublicRaw]);
  const ikm = hmacSha256(prkKey, Buffer.concat([keyInfo, Buffer.from([1])]));

  const prk = hmacSha256(usedSalt, ikm);
  const cekInfo = Buffer.from('Content-Encoding: aes128gcm\0');
  const cek = hmacSha256(prk, Buffer.concat([cekInfo, Buffer.from([1])])).subarray(0, 16);
  const nonceInfo = Buffer.from('Content-Encoding: nonce\0');
  const nonce = hmacSha256(prk, Buffer.concat([nonceInfo, Buffer.from([1])])).subarray(0, 12);

  const payloadBuf = Buffer.isBuffer(plaintext) ? plaintext : Buffer.from(String(plaintext), 'utf8');
  const padded = Buffer.concat([payloadBuf, Buffer.from([0x02])]);

  const cipher = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const ciphertext = Buffer.concat([cipher.update(padded), cipher.final(), cipher.getAuthTag()]);

  const rs = Buffer.alloc(4);
  rs.writeUInt32BE(4096, 0);
  const idlen = Buffer.from([asPublicRaw.length]);
  return Buffer.concat([usedSalt, rs, idlen, asPublicRaw, ciphertext]);
}

// Helper for tests: RFC 8291 decryptor
export function decryptWebPushPayload(packet, uaPrivateKey, authB64u) {
  const salt = packet.subarray(0, 16);
  const idlen = packet[20];
  const asPublicRaw = packet.subarray(21, 21 + idlen);
  const body = packet.subarray(21 + idlen);
  const ciphertext = body.subarray(0, body.length - 16);
  const tag = body.subarray(body.length - 16);

  const uaEcdh = crypto.createECDH('prime256v1');
  uaEcdh.setPrivateKey(uaPrivateKey);
  const uaPublicRaw = uaEcdh.getPublicKey();
  const sharedSecret = uaEcdh.computeSecret(asPublicRaw);

  const authSecret = unb64u(authB64u);
  const prkKey = hmacSha256(authSecret, sharedSecret);
  const keyInfo = Buffer.concat([Buffer.from('WebPush: info\0'), uaPublicRaw, asPublicRaw]);
  const ikm = hmacSha256(prkKey, Buffer.concat([keyInfo, Buffer.from([1])]));

  const prk = hmacSha256(salt, ikm);
  const cek = hmacSha256(prk, Buffer.from('Content-Encoding: aes128gcm\0\x01')).subarray(0, 16);
  const nonce = hmacSha256(prk, Buffer.from('Content-Encoding: nonce\0\x01')).subarray(0, 12);

  const decipher = crypto.createDecipheriv('aes-128-gcm', cek, nonce);
  decipher.setAuthTag(tag);
  const padded = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  if (padded[padded.length - 1] !== 0x02) throw new Error('Geçersiz dolgu.');
  return padded.subarray(0, padded.length - 1);
}

export function normalizeSubscription(raw) {
  const endpoint = String(raw?.endpoint || '').trim();
  const p256dh = String(raw?.keys?.p256dh || '').trim();
  const auth = String(raw?.keys?.auth || '').trim();
  if (!isAllowedPushEndpoint(endpoint)) {
    throw new Error('Desteklenmeyen veya geçersiz bildirim adresi.');
  }
  const pubRaw = unb64u(p256dh);
  const authRaw = unb64u(auth);
  if (pubRaw.length !== 65 || pubRaw[0] !== 0x04) {
    throw new Error('Geçersiz abonelik açık anahtarı (p256dh).');
  }
  if (authRaw.length !== 16) {
    throw new Error('Geçersiz abonelik doğrulama sırrı (auth).');
  }
  const rawTopics = Array.isArray(raw?.konular) ? raw.konular : VALID_TOPICS;
  const konular = [...new Set(rawTopics.map((x) => String(x).toLowerCase()).filter((x) => VALID_TOPICS.includes(x)))];
  return {
    id: hashEndpoint(endpoint),
    endpoint,
    keys: { p256dh, auth },
    konular: konular.length ? konular : [...VALID_TOPICS],
  };
}

export async function loadSubscriptions() {
  const d = await readJsonSafe(SUBS_FILE, { abonelikler: [], sonGonderim: null });
  return {
    abonelikler: Array.isArray(d?.abonelikler) ? d.abonelikler : [],
    sonGonderim: d?.sonGonderim || null,
  };
}

export async function upsertSubscription(raw) {
  const sub = normalizeSubscription(raw);
  const state = await loadSubscriptions();
  const now = new Date().toISOString();
  const idx = state.abonelikler.findIndex((x) => x.id === sub.id || x.endpoint === sub.endpoint);
  if (idx >= 0) {
    state.abonelikler[idx] = {
      ...state.abonelikler[idx],
      ...sub,
      sonGuncelleme: now,
    };
  } else {
    if (state.abonelikler.length >= MAX_SUBS) {
      throw new Error('Abonelik kapasitesi doldu.');
    }
    state.abonelikler.push({
      ...sub,
      olusturma: now,
      sonGuncelleme: now,
    });
  }
  await writeAtomic(SUBS_FILE, state, 0o600);
  return { toplam: state.abonelikler.length, konular: sub.konular, yeni: idx < 0 };
}

export async function removeSubscription(endpoint) {
  const clean = String(endpoint || '').trim();
  if (!clean) return { silindi: false, toplam: (await loadSubscriptions()).abonelikler.length };
  const id = hashEndpoint(clean);
  const state = await loadSubscriptions();
  const before = state.abonelikler.length;
  state.abonelikler = state.abonelikler.filter((x) => x.id !== id && x.endpoint !== clean);
  if (state.abonelikler.length !== before) {
    await writeAtomic(SUBS_FILE, state, 0o600);
  }
  return { silindi: state.abonelikler.length !== before, toplam: state.abonelikler.length };
}

export async function getPushPublicStatus() {
  const [state, vapid] = await Promise.all([loadSubscriptions(), loadOrCreateVapidKeys()]);
  return {
    aktif: true,
    aboneSayisi: state.abonelikler.length,
    sonGonderim: state.sonGonderim,
    konular: VALID_TOPICS,
    publicKey: vapid.publicKey,
  };
}

export function classifyNewsTopics(item) {
  const text = `${item?.source || ''} ${item?.institution || ''} ${item?.title || ''}`.toLocaleLowerCase('tr-TR');
  const topics = new Set();
  if (/kpss|sınav|ags|gys|mülakat|atama|tercih|sonuç/.test(text)) topics.add('kpss');
  if (/maaş|zam|asgari ücret|katsayı|enflasyon|ikramiye|ek gösterge|yolluk/.test(text)) topics.add('maas');
  if (/alım|ilan|kadrolu|sözleşmeli|kâtip|katip|mübaşir|ikm|memur alım|personel/.test(text)) topics.add('personel');
  if (/uyap|e-imza|udf|avukat portal|e-duruşma|esatış|e-tebligat/.test(text)) topics.add('uyap');
  if (/bakanlık|resmî gazete|resmi gazete|genelge|duyuru|hsk|son dakika|acil|önemli|karar/.test(text) || topics.size === 0) {
    topics.add('sondakika');
  }
  return [...topics];
}

export function newsItemKey(item) {
  const url = String(item?.url || '').trim();
  if (url) return url;
  return `${String(item?.institution || item?.source || '').trim()}|${String(item?.title || '').trim()}`;
}

export async function sendWebPush(sub, payloadObj, vapid, fetchImpl = fetch) {
  const body = encryptWebPushPayload(JSON.stringify(payloadObj), sub.keys.p256dh, sub.keys.auth);
  const authHeader = buildVapidAuthHeader(sub.endpoint, vapid);
  const res = await fetchImpl(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: '86400',
      Urgency: 'normal',
    },
    body,
    signal: AbortSignal.timeout(8000),
  });
  return res.status;
}

function isRecentItem(item) {
  const raw = item?.createdAt || item?.date || '';
  if (!raw) return false;
  const ms = Date.parse(String(raw));
  if (!Number.isFinite(ms)) return false;
  const ageMs = Date.now() - ms;
  return ageMs >= -3600_000 && ageMs <= 36 * 3600_000;
}

export async function dispatchNewNewsPushes(prevHaberAkisi, nextHaberAkisi, { fetchImpl = fetch } = {}) {
  const nextList = Array.isArray(nextHaberAkisi?.haberler) ? nextHaberAkisi.haberler : [];
  if (!nextList.length) return { gonderilen: 0, yeniDuyuru: 0, seeded: false };

  const sentState = await readJsonSafe(SENT_FILE, null);
  const firstSeed = !sentState || !Array.isArray(sentState.keys);
  const seen = new Set(firstSeed ? [] : sentState.keys);

  // İlk kurulumda eski haberlere bildirim yağdırma; yalnız görülmüş olarak kaydet.
  if (firstSeed) {
    const keys = nextList.slice(0, MAX_SENT_KEYS).map(newsItemKey);
    await writeAtomic(SENT_FILE, { keys, updatedAt: new Date().toISOString() }, 0o600);
    return { gonderilen: 0, yeniDuyuru: 0, seeded: true };
  }

  const prevKeys = new Set((Array.isArray(prevHaberAkisi?.haberler) ? prevHaberAkisi.haberler : []).map(newsItemKey));
  const candidates = nextList
    .filter((item) => {
      const k = newsItemKey(item);
      if (!k || seen.has(k) || prevKeys.has(k)) return false;
      return isRecentItem(item);
    })
    .slice(0, MAX_PUSH_PER_RUN);

  // Görülmemiş tüm anahtarları işaretle (spam koruması).
  for (const item of nextList) {
    const k = newsItemKey(item);
    if (k) seen.add(k);
  }
  const trimmedKeys = [...seen].slice(-MAX_SENT_KEYS);
  await writeAtomic(SENT_FILE, { keys: trimmedKeys, updatedAt: new Date().toISOString() }, 0o600);

  if (!candidates.length) return { gonderilen: 0, yeniDuyuru: 0, seeded: false };

  const subState = await loadSubscriptions();
  if (!subState.abonelikler.length) return { gonderilen: 0, yeniDuyuru: candidates.length, seeded: false };

  const vapid = await loadOrCreateVapidKeys();
  const deadIds = new Set();
  let gonderilen = 0;

  for (const item of candidates) {
    const topics = classifyNewsTopics(item);
    const title = String(item.institution || item.source || '657.com.tr Duyuru').replace(/^X\s*·\s*/i, '').trim().slice(0, 72);
    const body = String(item.title || '').trim().slice(0, 180);
    const rawUrl = String(item.url || '').trim();
    const url = /^https:\/\/(?:[^/]+\.)?657\.com\.tr\//.test(rawUrl) ? rawUrl : 'https://657.com.tr/#kurum-duyurulari';
    const payload = {
      title,
      body,
      url,
      tag: `657-${hashEndpoint(newsItemKey(item)).slice(0, 16)}`,
      konular: topics,
      icon: '/favicon.svg',
      badge: '/favicon.svg',
    };

    const targets = subState.abonelikler.filter((s) => {
      if (deadIds.has(s.id)) return false;
      const subTopics = Array.isArray(s.konular) && s.konular.length ? s.konular : VALID_TOPICS;
      return topics.some((t) => subTopics.includes(t));
    });

    await Promise.allSettled(targets.map(async (s) => {
      try {
        const status = await sendWebPush(s, payload, vapid, fetchImpl);
        if (status >= 200 && status < 300) gonderilen++;
        else if (status === 404 || status === 410) deadIds.add(s.id);
      } catch {
        // Tekil ağ hatası diğer aboneleri durdurmaz.
      }
    }));
  }

  if (deadIds.size > 0) {
    subState.abonelikler = subState.abonelikler.filter((s) => !deadIds.has(s.id));
  }
  subState.sonGonderim = new Date().toISOString();
  await writeAtomic(SUBS_FILE, subState, 0o600);

  return { gonderilen, silinenOlu: deadIds.size, yeniDuyuru: candidates.length, seeded: false };
}
