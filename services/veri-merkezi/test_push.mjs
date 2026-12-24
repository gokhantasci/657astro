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

// Tur sınırını aşan haber kaybolmaz; resmî duyuru X gönderisinden önce çıkar.
const gonderilenler = [];
const cok = { haberler: [
  ...Array.from({ length: 6 }, (_, i) => ({ title: `UYAP gönderi ${i}`, source: 'X · Kurumlar', url: `https://x.com/a/status/${i}`, date: nowIso })),
  { title: 'UYAP geç gelen duyuru', source: 'Personel', url: 'https://pgm.adalet.gov.tr/gec', date: new Date(Date.now() - 60 * 3600_000).toISOString().slice(0, 10) },
  { title: 'UYAP eski gönderi', source: 'X · Kurumlar', url: 'https://x.com/a/status/eski', date: new Date(Date.now() - 60 * 3600_000).toISOString() },
  ...next.haberler,
] };
const tamam = async () => { gonderilenler.push(1); return { status: 201 }; };
const tur1 = await dispatchNewNewsPushes(next, cok, { fetchImpl: tamam });
assert.deepEqual([tur1.yeniDuyuru, tur1.gonderilen, tur1.bekleyen], [7, 5, 2]);
const kayit = JSON.parse(await fs.readFile(path.join(tmpDir, 'push-gonderilen.json'), 'utf8'));
assert.ok(kayit.kuyruk.every((b) => b.item.source.startsWith('X')), 'resmî duyuru kuyrukta kalmamalı');
const tur2 = await dispatchNewNewsPushes(cok, cok, { fetchImpl: tamam });
assert.deepEqual([tur2.gonderilen, tur2.bekleyen], [2, 0]);
assert.equal(gonderilenler.length, 7);

// Ağ hatasında kuyrukta kalır, sonraki turda bir kez gider.
const hatali = { haberler: [{ title: 'Kesinti anındaki duyuru', source: 'UYAP', url: 'https://657.com.tr/kesinti/', date: nowIso }, ...cok.haberler] };
const kesik = await dispatchNewNewsPushes(cok, hatali, { fetchImpl: async () => { throw new Error('ağ'); } });
assert.deepEqual([kesik.gonderilen, kesik.bekleyen], [0, 1]);
const duzeldi = await dispatchNewNewsPushes(hatali, hatali, { fetchImpl: tamam });
assert.deepEqual([duzeldi.gonderilen, duzeldi.bekleyen], [1, 0]);

// Eğri üzerinde olmayan anahtar kabul edilmez.
const { normalizeSubscription } = await import('./push.mjs');
assert.throws(() => normalizeSubscription({ endpoint: ep1, keys: { p256dh: Buffer.concat([Buffer.from([4]), Buffer.alloc(64, 1)]).toString('base64url'), auth: uaAuth } }), /p256dh/);

await removeSubscription(ep1);
assert.equal((await getPushPublicStatus()).aboneSayisi, 0);

await fs.rm(tmpDir, { recursive: true, force: true });
console.log('PUSH TESTS PASS (8/8)');
