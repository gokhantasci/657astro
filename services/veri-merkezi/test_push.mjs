import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), '657-push-test-'));
process.env.VERI_PUSH_DIR = tmpDir;

const {
  generateVapidKeys,
  buildVapidAuthHeader,
  encryptWebPushPayload,
  decryptWebPushPayload,
  isAllowedPushEndpoint,
  classifyNewsTopics,
  upsertSubscription,
  removeSubscription,
  dispatchNewNewsPushes,
  getPushPublicStatus,
} = await import('./push.mjs');

// 1. VAPID ES256 signature round-trip
const vapid = generateVapidKeys();
const authHeader = buildVapidAuthHeader('https://fcm.googleapis.com/fcm/send/abc123', vapid, 1797960000);
assert.match(authHeader, /^vapid t=[^,]+, k=/);
const jwt = authHeader.match(/^vapid t=([^,]+),/)[1];
const [hdr, pay, sig] = jwt.split('.');
const pubObj = crypto.createPublicKey({ key: vapid.publicJwk, format: 'jwk' });
assert.equal(
  crypto.verify('sha256', Buffer.from(`${hdr}.${pay}`), { key: pubObj, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url')),
  true,
  'VAPID ES256 imzası doğrulanamadı',
);

// 2. RFC 8291 aes128gcm encrypt -> decrypt round-trip
const ua = crypto.createECDH('prime256v1');
ua.generateKeys();
const uaAuth = crypto.randomBytes(16).toString('base64url');
const msg = JSON.stringify({ title: '657.com.tr Test', body: 'Türkçe içerik: ğüşiöç İĞÜŞÖÇ', url: 'https://657.com.tr/' });
const packet = encryptWebPushPayload(msg, ua.getPublicKey().toString('base64url'), uaAuth);
const decoded = decryptWebPushPayload(packet, ua.getPrivateKey(), uaAuth).toString('utf8');
assert.equal(decoded, msg);

// 3. SSRF endpoint allowlist
assert.equal(isAllowedPushEndpoint('https://fcm.googleapis.com/fcm/send/x'), true);
assert.equal(isAllowedPushEndpoint('https://updates.push.services.mozilla.com/wpush/v2/x'), true);
assert.equal(isAllowedPushEndpoint('https://web.push.apple.com/x'), true);
assert.equal(isAllowedPushEndpoint('http://fcm.googleapis.com/fcm/send/x'), false);
assert.equal(isAllowedPushEndpoint('https://127.0.0.1/internal'), false);
assert.equal(isAllowedPushEndpoint('https://evil.example/push'), false);

// 4. Topic classification
assert.ok(classifyNewsTopics({ title: '2027 KPSS başvuruları ve zabıt kâtibi alımı' }).includes('kpss'));
assert.ok(classifyNewsTopics({ title: '2027 asgari ücret ve memur maaş katsayısı' }).includes('maas'));
assert.ok(classifyNewsTopics({ title: 'UYAP Avukat Portal yeni güncelleme' }).includes('uyap'));

// 5. Subscription upsert / remove + dedup & dead cleanup
const ep1 = 'https://fcm.googleapis.com/fcm/send/live-sub';
const ep2 = 'https://fcm.googleapis.com/fcm/send/dead-sub';
await upsertSubscription({ endpoint: ep1, keys: { p256dh: ua.getPublicKey().toString('base64url'), auth: uaAuth }, konular: ['uyap'] });
await upsertSubscription({ endpoint: ep2, keys: { p256dh: ua.getPublicKey().toString('base64url'), auth: uaAuth }, konular: ['uyap'] });
assert.equal((await getPushPublicStatus()).aboneSayisi, 2);

const nowIso = new Date().toISOString();
const prev = { haberler: [{ title: 'Eski haber', url: 'https://657.com.tr/eski/', date: nowIso }] };
const seedRes = await dispatchNewNewsPushes(null, prev, { fetchImpl: async () => ({ status: 201 }) });
assert.equal(seedRes.seeded, true);
assert.equal(seedRes.gonderilen, 0);

const next = { haberler: [{ title: 'UYAP Mobil İmza Duyurusu', source: 'Bakanlık', url: 'https://657.com.tr/yeni/', date: nowIso }, ...prev.haberler] };
const sentUrls = [];
const pushRes = await dispatchNewNewsPushes(prev, next, {
  fetchImpl: async (url) => {
    sentUrls.push(url);
    return { status: url === ep2 ? 410 : 201 };
  },
});
assert.equal(pushRes.gonderilen, 1);
assert.equal(pushRes.silinenOlu, 1);
assert.equal((await getPushPublicStatus()).aboneSayisi, 1);
assert.deepEqual(sentUrls.sort(), [ep1, ep2].sort());

// Second run with same news sends 0
const dupRes = await dispatchNewNewsPushes(prev, next, { fetchImpl: async () => ({ status: 201 }) });
assert.equal(dupRes.gonderilen, 0);

await removeSubscription(ep1);
assert.equal((await getPushPublicStatus()).aboneSayisi, 0);

await fs.rm(tmpDir, { recursive: true, force: true });
console.log('PUSH TESTS PASS (5/5)');
