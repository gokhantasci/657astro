'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const PORT = Number(process.env.PORT || 3025);
const STATS_FILE = process.env.DUELLO_STATS_FILE || path.join(__dirname, 'duello-stats.json');
const ALLOWED_ORIGINS = [
  'https://onparmak.657.com.tr',
  'https://657.com.tr',
  'http://127.0.0.1:4399',
  'http://localhost:4399',
];

const app = express();
const token = () => require('node:crypto').randomBytes(24).toString('hex');
if (process.env.DUELLO_YEREL === '1') ALLOWED_ORIGINS.push('http://127.0.0.1:48127','http://localhost:48127');
// Sayfa kapanırken gönderilen ayrılma bildirimi (sendBeacon) ayrı alan adına yalnız düz metin olarak ulaşır.
app.use(express.json({ limit: '64kb', type: (req) => /^application\/json/i.test(req.headers['content-type'] || '')
  || (/\/leave\/?$/.test(req.url) && /^text\/plain/i.test(req.headers['content-type'] || '')) }));

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Room-Token');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

require('./sohbet').sohbetKur(app);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: ALLOWED_ORIGINS, methods: ['GET', 'POST'] },
});

/** @type {Map<string, any>} */
const rooms = new Map();
const { oyuncu, meydanKur } = require('./meydan');
const meydan = meydanKur(app, rooms);

function istanbulDayKey(ts = Date.now()) {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date(ts));
  } catch {
    return new Date(ts).toISOString().slice(0, 10);
  }
}

function loadStats() {
  try {
    const raw = JSON.parse(fs.readFileSync(STATS_FILE, 'utf8'));
    const daily = raw && typeof raw.daily === 'object' && raw.daily ? raw.daily : {};
    const total = Number.isFinite(Number(raw?.total)) ? Math.max(0, Math.floor(Number(raw.total))) : 0;
    return { daily, total };
  } catch {
    return { daily: {}, total: 0 };
  }
}

const duelStats = loadStats();

function saveStats() {
  try {
    const cutoff = istanbulDayKey(Date.now() - 90 * 86400 * 1000);
    const pruned = {};
    for (const [k, v] of Object.entries(duelStats.daily)) {
      if (k >= cutoff && Number(v) > 0) pruned[k] = Math.floor(Number(v));
    }
    duelStats.daily = pruned;
    const tmp = `${STATS_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({ daily: duelStats.daily, total: duelStats.total }, null, 2));
    fs.renameSync(tmp, STATS_FILE);
  } catch (err) {
    console.error('duello-stats save failed:', err && err.message ? err.message : err);
  }
}

function recordCompletedDuel(r) {
  if (!r || r.counted || !r.startedAt) return;
  r.counted = true;
  const day = istanbulDayKey();
  duelStats.daily[day] = (Number(duelStats.daily[day]) || 0) + 1;
  duelStats.total = (Number(duelStats.total) || 0) + 1;
  saveStats();
}

function getDuelStats() {
  const today = istanbulDayKey();
  return {
    bugun: Number(duelStats.daily[today] || 0),
    toplam: Number(duelStats.total || 0),
    gun: today,
    gunluk: { ...duelStats.daily },
    saatDilimi: 'Europe/Istanbul',
  };
}

const BOT_NAMES = ['Katip Bot', 'F-Usta Bot', 'Hızır Bot', 'Zabıt Bot', 'Ritim Bot', 'Kalem Bot'];
const BOT_AVATARS = ['⚡', '⌨️', '🦅', '🎯', '🚀', '🛡️'];
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeCode() {
  let out = '';
  for (let i = 0; i < 6; i++) out += CHARS[Math.floor(Math.random() * CHARS.length)];
  return rooms.has(out) ? makeCode() : out;
}

function parseMaxPlayers(val) {
  const n = Number(val);
  if (n === 0) return 200;
  return Math.max(2, Math.min(200, n || 6));
}

function isRoomFull(r) {
  return r.settings.maxPlayers > 0 && r.players.size >= r.settings.maxPlayers;
}

function normalizeImlasiz(s) {
  return String(s ?? '')
    .toLocaleLowerCase('tr-TR')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .replace(/['’‘"“”`.,;:!?()\[\]{}…/\\*#%&+=<>|~^_]/g, ' ')
    .replace(/[-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const renk = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : '#1389B8';

// Oyuncu adı serbest yazılamaz: ya sitenin imzalı sıralama adı (bilet) ya da sunucunun verdiği misafir adı.
const misafirAdi = () => 'Misafir Kâtip ' + (100 + Math.floor(Math.random() * 900));

function clean(s, max = 80) {
  return String(typeof s === 'string' || typeof s === 'number' ? s : '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
}

function publicRoomSummary(r) {
  return {
    code: r.code,
    title: r.title,
    hostName: r.players.get(r.hostId)?.name || 'Kurucu',
    hasPin: Boolean(r.pin),
    status: r.status, // waiting | countdown | racing | finished
    playerCount: r.players.size,
    maxPlayers: r.settings.maxPlayers,
    durationSec: r.settings.durationSec,
    layout: r.settings.layout,
    punctuation: r.settings.punctuation,
    autoStart: r.settings.autoStart,
    textTitle: r.settings.textTitle,
    createdAt: r.createdAt,
  };
}

function serializeRoom(r) {
  return {
    ...publicRoomSummary(r),
    hostId: r.hostId,
    settings: r.settings,
    countdownLeft: r.countdownLeft,
    startedAt: r.startedAt,
    endsAt: r.endsAt,
    players: Array.from(r.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      color: renk(p.color),
      isBot: Boolean(p.isBot),
      botTier: p.botTier || null,
      team: p.team || null,
      ready: Boolean(p.ready),
      ...(r.settings.showLive === false && r.status !== 'finished' ? {} : {
        progress: p.progress || 0,
        wpm: p.wpm || 0,
        rawWpm: p.rawWpm || 0,
        acc: p.acc ?? 100,
        errors: p.errors || 0,
        words: p.words || 0,
        wrongWords: p.wrongWords ?? null,
        finishedAt: p.finishedAt || null,
        timeline: r.status === 'finished' ? (p.timeline || []) : undefined,
      }),
    })),
    chat: r.chat.slice(-60),
  };
}

function emitRoom(r) {
  io.to(r.code).emit('room:state', serializeRoom(r));
}

// Takım yarışında yeni oyuncu kalabalık olmayan takıma girer.
function takimSec(r) {
  if (!r.settings.teams) return null;
  const sayi = (t) => Array.from(r.players.values()).filter((p) => p.team === t).length;
  return sayi('A') <= sayi('B') ? 'A' : 'B';
}
function scheduleClose(r, ms) {
  if (r.closeTimer) clearTimeout(r.closeTimer);
  r.closeTimer = setTimeout(() => {
    const reason = 'Oda otomatik kapatma süresi dolduğu için kapatıldı.';
    r.chat.push({ id: Date.now() + Math.random(), name: 'Sistem', avatar: '⏰', text: reason, at: Date.now() });
    if (r.chat.length > 80) r.chat.shift();
    emitRoom(r);
    io.to(r.code).emit('room:closed', { code: r.code, reason });
    if (r.tickTimer) clearInterval(r.tickTimer);
    if (r.countdownTimer) clearInterval(r.countdownTimer);
    rooms.delete(r.code);
  }, ms);
}

function startCountdown(r) {
  if (r.status !== 'waiting') return;
  if (r.closeTimer) { clearTimeout(r.closeTimer); r.closeTimer = null; }
  r.status = 'countdown';
  r.countdownLeft = r.settings.startAt ? Math.max(1, Math.ceil((r.settings.startAt - Date.now()) / 1000)) : Math.max(3, Math.min(180, Number(r.settings.waitSec) || 15));
  emitRoom(r);

  if (r.countdownTimer) clearInterval(r.countdownTimer);
  r.countdownTimer = setInterval(() => {
    r.countdownLeft--;
    io.to(r.code).emit('room:countdown', { left: r.countdownLeft });
    if (r.countdownLeft <= 0) {
      clearInterval(r.countdownTimer);
      r.countdownTimer = null;
      startRace(r);
    }
  }, 1000);
}

function startRace(r) {
  if (r.closeTimer) { clearTimeout(r.closeTimer); r.closeTimer = null; }
  r.status = 'racing';
  r.startedAt = Date.now();
  r.endsAt = r.startedAt + r.settings.durationSec * 1000;
  for (const p of r.players.values()) {
    p.progress = 0; p.wpm = 0; p.rawWpm = 0; p.acc = 100; p.errors = 0; p.words = 0; p.wrongWords = null; p.finishedAt = null;
    p.timeline = [{ t: 0, pos: 0, wpm: 0, err: 0, acc: 100 }];
  }
  emitRoom(r);

  if (r.tickTimer) clearInterval(r.tickTimer);
  r.tickTimer = setInterval(() => {
    const elapsedSec = Math.max(0, (Date.now() - r.startedAt) / 1000);
    const totalLen = Math.max(1, r.settings.text.length);

    // Gerçekçi bot ilerleyişi
    for (const p of r.players.values()) {
      if (!p.isBot || p.finishedAt) continue;
      const baseCps = (p.botWpm * 5) / 60;
      const jitter = 0.85 + Math.random() * 0.3;
      // Klon kendi izini yazar; hazır botlar ortalama hız etrafında dalgalanır.
      const chars = Math.min(totalLen, p.botIz ? p.botIz[Math.min(p.botIz.length, Math.floor(elapsedSec)) - 1] || 0 : Math.round(elapsedSec * baseCps * jitter));
      const pct = Math.min(100, Math.round((chars / totalLen) * 100));
      p.progress = pct;
      p.words = Math.round(chars / 5);
      p.rawWpm = elapsedSec > 1 ? Math.round((chars / 5) / (elapsedSec / 60)) : p.botWpm;
      if (Math.random() < (p.botErrRate || 0.08)) p.errors += 1;
      p.wrongWords = Math.min(p.errors, p.words);
      p.acc = chars > 0 ? Math.max(60, Math.round(((chars - p.errors) / chars) * 1000) / 10) : 100;
      p.wpm = Math.max(0, Math.round(p.rawWpm * (p.acc / 100)));
      p.timeline.push({ t: Math.round(elapsedSec * 10) / 10, pos: pct, wpm: p.wpm, err: p.errors, acc: p.acc });
      if (pct >= 100) p.finishedAt = Date.now();
    }

    if (r.settings.showLive !== false) io.to(r.code).emit('room:tick', {
      elapsedSec,
      players: Array.from(r.players.values()).map((p) => ({
        id: p.id, progress: p.progress, wpm: p.wpm, rawWpm: p.rawWpm, acc: p.acc, errors: p.errors, words: p.words, wrongWords: p.wrongWords ?? null, finishedAt: p.finishedAt,
      })),
    });

    const allDone = Array.from(r.players.values()).every((p) => Boolean(p.finishedAt));
    if (Date.now() >= r.endsAt || allDone) {
      finishRace(r);
    }
  }, 500);
}

function finishRace(r) {
  if (r.status === 'finished') return;
  if (r.tickTimer) { clearInterval(r.tickTimer); r.tickTimer = null; }
  r.status = 'finished';
  recordCompletedDuel(r);
  emitRoom(r);
  scheduleClose(r, Math.max(60, Number(r.settings.autoCloseSec) || 300) * 1000);
}

// REST Endpoints
app.get('/healthz', (_req, res) => res.json({ ok: true, rooms: rooms.size, stats: getDuelStats() }));
app.get('/api/stats', (_req, res) => res.json({ ok: true, ...getDuelStats() }));
app.get('/api/rooms', (_req, res) => {
  const list = Array.from(rooms.values())
    .filter((r) => !r.meydan && (r.status === 'waiting' || r.status === 'countdown'))
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(publicRoomSummary);
  res.json({ ok: true, rooms: list, stats: getDuelStats() });
});

app.post('/api/rooms', (req, res) => {
  try {
    const body = req.body || {};
    if (rooms.size >= 200) return res.status(503).json({ok:false,error:'Oda sınırına ulaşıldı.'});
    res.set('Cache-Control','no-store');
    const memberToken = token();
    const p = oyuncu(body.bilet);
    const code = body.hedef ? makeCode() : clean(body.code, 10).toUpperCase() || makeCode();
    if (rooms.has(code)) return res.status(409).json({error:'Oda kodu kullanımda.'});
    const s = body.settings || {};
    const rawText = clean(s.text || '', 5000);
    const punct = Boolean(s.punctuation);
    const text = punct ? rawText : normalizeImlasiz(rawText);
    const room = {
      code,
      title: clean(body.title || 'On Parmak Düello', 48),
      pin: clean(body.pin || '', 12),
      hostId: 'rest_' + code,
      status: 'waiting',
      createdAt: Date.now(),
      startedAt: null,
      endsAt: null,
      countdownLeft: 0,
      countdownTimer: null,
      tickTimer: null,
      closeTimer: null,
      settings: {
        maxPlayers: parseMaxPlayers(s.maxPlayers),
        waitSec: Math.max(5, Math.min(180, Number(s.waitSec) || 15)),
        durationSec: Math.max(30, Math.min(300, Number(s.durationSec) || 180)),
        layout: ['F', 'Q', 'E', 'Serbest'].includes(s.layout) ? s.layout : 'F',
        punctuation: punct,
        autoStart: Boolean(s.autoStart),
        teams: Boolean(s.teams),
        startAt: Number(s.startInSec) >= 60 ? Date.now() + Math.min(1800, Number(s.startInSec)) * 1000 : null,
        showLive: s.showLive !== false,
        showColors: s.showColors !== false,
        autoCloseSec: Math.max(60, Math.min(1800, Number(s.autoCloseSec) || 300)),
        textTitle: clean(s.textTitle || 'Seçili Metin', 80),
        text: text.length >= 20 ? text : 'On Parmak Düello metni.',
      },
      players: new Map([
        ['rest_' + code, {
          id: 'rest_' + code, memberToken,
          clientId: clean(body.clientId || '', 40) || null,
          name: p?.ad || misafirAdi(),
          avatar: clean(body.hostAvatar || '⌨️', 16) || '⌨️',
          color: renk(body.hostColor),
          isBot: false,
          ready: true,
          lastSeen: Date.now(),
          progress: 0, wpm: 0, rawWpm: 0, acc: 100, errors: 0, words: 0,
          timeline: [],
        }],
      ]),
      chat: [{ id: Date.now(), name: 'Sistem', avatar: 'ℹ️', text: 'Oda oluşturuldu. Davet kodu veya linki ile katılım bekleniyor.', at: Date.now() }],
    };
    if (body.hedef) {
      Object.assign(room.settings, {maxPlayers:2,teams:false,startAt:null,autoStart:false,autoCloseSec:300});
      room.pin = '';
      const error = meydan.gonder(p,body.hedef,room);
      if (error) return res.status(409).json({error});
    }
    meydan.ayril(p);
    if (room.settings.teams) room.players.get('rest_' + code).team = 'A';
    rooms.set(code, room);
    const planMs = room.settings.startAt ? room.settings.startAt - Date.now() : 0;
    scheduleClose(room, planMs + room.settings.autoCloseSec * 1000);
    if (planMs > 0) {
      // Yarış planlanan saatte başlasın diye geri sayım bekleme süresi kadar önce açılır.
      setTimeout(() => { if (rooms.get(code) === room) startCountdown(room); }, Math.max(0, planMs - room.settings.waitSec * 1000)).unref();
    }
    res.json({ ok: true, code, playerId: 'rest_' + code, memberToken, room: serializeRoom(room) });
  } catch {
    res.status(400).json({ ok: false, error: 'Oda kaydedilemedi.' });
  }
});

app.use('/api/rooms/:code', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'POST' && req.path === '/join') return next();
  const room = rooms.get(clean(req.params.code, 10).toUpperCase());
  if (!room) return next();
  const id = req.method === 'GET' ? req.query.playerId : req.body?.playerId;
  const member = room.players.get(id);
  if (!member?.memberToken || member.memberToken !== (req.get('X-Room-Token') || req.body?.memberToken))
    return res.status(403).json({ok:false, error:'Oda üyeliği doğrulanamadı.'});
  next();
});

app.get('/api/rooms/:code', (req, res) => {
  const code = clean(req.params.code, 10).toUpperCase();
  const room = rooms.get(code);
  if (!room) return res.status(404).json({ ok: false, error: 'Oda bulunamadı veya kapatıldı.' });
  const pid = clean(req.query?.playerId || '', 40);
  if (pid && room.players.has(pid)) {
    room.players.get(pid).lastSeen = Date.now();
  }
  res.json({ ok: true, room: serializeRoom(room) });
});

app.post('/api/rooms/:code/join', (req, res) => {
  const code = clean(req.params.code, 10).toUpperCase();
  const room = rooms.get(code);
  if (!room) return res.status(404).json({ ok: false, error: 'Oda bulunamadı veya kapatıldı.' });
  if (room.pin && room.pin !== clean(req.body?.pin, 12)) return res.status(403).json({ ok: false, error: 'PIN kodu hatalı.' });

  const clientId = clean(req.body?.clientId || '', 40) || null;
  const kisi = oyuncu(req.body?.bilet);
  if (room.meydan && !meydan.katil(kisi,room)) return res.status(403).json({error:'Bu davet geçerli değil veya süresi doldu.'});
  const name = kisi?.ad || misafirAdi();
  const avatar = clean(req.body?.avatar || '👨🏻‍💼', 16) || '👨🏻‍💼';
  const color = renk(req.body?.color);

  if (room.status === 'racing' || room.status === 'finished') return res.status(409).json({ ok: false, error: 'Bu düello zaten başladı.' });
  if (isRoomFull(room)) return res.status(409).json({ ok: false, error: 'Oda dolu.' });

  const memberToken = token();
  const playerId = 'p_' + token().slice(0, 24);
  meydan.ayril(kisi);
  room.players.set(playerId, {
    id: playerId, memberToken, clientId, name, avatar, color,
    isBot: false, ready: true, lastSeen: Date.now(), team: takimSec(room),
    progress: 0, wpm: 0, rawWpm: 0, acc: 100, errors: 0, words: 0,
    timeline: [],
  });
  room.chat.push({ id: Date.now() + Math.random(), name: 'Sistem', avatar: '👋', text: `${name} odaya katıldı.`, at: Date.now() });
  if (room.chat.length > 80) room.chat.shift();
  if (room.settings.autoStart && !room.settings.startAt && isRoomFull(room)) startCountdown(room);
  else emitRoom(room);
  res.json({ ok: true, code, playerId, memberToken, room: serializeRoom(room) });
});

app.post('/api/rooms/:code/leave', (req, res) => {
  const code = clean(req.params.code, 10).toUpperCase();
  const room = rooms.get(code);
  if (!room) return res.json({ ok: true });
  const playerId = clean(req.body?.playerId, 40);
  const leaving = playerId ? room.players.get(playerId) : null;
  if (playerId) room.players.delete(playerId);
  const humans = Array.from(room.players.values()).filter((p) => !p.isBot);
  if (humans.length === 0) {
    if (room.tickTimer) clearInterval(room.tickTimer);
    if (room.countdownTimer) clearInterval(room.countdownTimer);
    if (room.closeTimer) clearTimeout(room.closeTimer);
    rooms.delete(code);
  } else {
    if (leaving) {
      room.chat.push({ id: Date.now() + Math.random(), name: 'Sistem', avatar: '🚪', text: `${leaving.name} odadan ayrıldı.`, at: Date.now() });
    }
    if (room.hostId === playerId) {
      room.hostId = humans[0].id;
      room.chat.push({ id: Date.now() + Math.random(), name: 'Sistem', avatar: '👑', text: `Yeni oda sahibi: ${humans[0].name}`, at: Date.now() });
    }
    if (room.chat.length > 80) room.chat.shift();
    emitRoom(room);
  }
  res.json({ ok: true });
});

app.post('/api/rooms/:code/chat', (req, res) => {
  const code = clean(req.params.code, 10).toUpperCase();
  const room = rooms.get(code);
  if (!room) return res.status(404).json({ ok: false, error: 'Oda bulunamadı.' });
  const p = room.players.get(clean(req.body?.playerId, 40));
  const text = clean(req.body?.text, 240);
  if (!text) return res.status(400).json({ ok: false });
  room.chat.push({
    id: Date.now() + Math.random(),
    name: p?.name || 'Oyuncu',
    avatar: p?.avatar || clean(req.body?.avatar || '👤', 16),
    color: renk(p?.color),
    text,
    at: Date.now(),
  });
  if (room.chat.length > 80) room.chat.shift();
  emitRoom(room);
  res.json({ ok: true, room: serializeRoom(room) });
});

app.post('/api/rooms/:code/bot', (req, res) => {
  const code = clean(req.params.code, 10).toUpperCase();
  const room = rooms.get(code);
  if (!room || room.status !== 'waiting') return res.status(404).json({ ok: false });
  if (req.body?.playerId !== room.hostId) return res.status(403).json({ ok: false, error: 'Yalnızca oda sahibi bot ekleyebilir.' });
  if (isRoomFull(room)) return res.status(409).json({ ok: false, error: 'Oda dolu.' });
  // Klon: oda sahibinin kendi tuş ritmiyle saniye saniye ulaştığı harf sayısı.
  const iz = req.body?.tier === 'klon' && Array.isArray(req.body.iz) && req.body.iz.length >= 30 && req.body.iz.length <= 600
    && req.body.iz.every((n, i, a) => Number.isInteger(n) && n >= (a[i - 1] || 0) && n <= (i + 1) * 40) ? req.body.iz : null;
  const tier = iz ? 'klon' : ['yavas', 'orta', 'hizli', 'usta'].includes(req.body?.tier) ? req.body.tier : 'orta';
  const wpmMap = { yavas: 38, orta: 58, hizli: 82, usta: 108 };
  const errMap = { yavas: 0.16, orta: 0.1, hizli: 0.06, usta: 0.03 };
  const botId = 'bot_' + Math.random().toString(36).slice(2, 8);
  const idx = room.players.size;
  room.players.set(botId, {
    id: botId,
    name: iz ? `${(room.players.get(room.hostId)?.name || 'Oyuncu').slice(0, 24)} (klon)` : BOT_NAMES[idx % BOT_NAMES.length] + ' (' + tier + ')',
    avatar: iz ? '👥' : BOT_AVATARS[idx % BOT_AVATARS.length],
    color: '#475569',
    isBot: true,
    botTier: tier,
    botIz: iz,
    botWpm: iz ? Math.round((iz.at(-1) / 5) / (iz.length / 60)) : wpmMap[tier] + Math.floor(Math.random() * 10 - 5),
    botErrRate: iz ? 0.03 : errMap[tier],
    ready: true,
    team: takimSec(room),
    progress: 0, wpm: 0, rawWpm: 0, acc: 100, errors: 0, words: 0,
    timeline: [],
  });
  if (room.settings.autoStart && !room.settings.startAt && isRoomFull(room)) startCountdown(room);
  else emitRoom(room);
  res.json({ ok: true, room: serializeRoom(room) });
});

app.post('/api/rooms/:code/team', (req, res) => {
  const room = rooms.get(clean(req.params.code, 10).toUpperCase());
  if (!room || room.status !== 'waiting' || !room.settings.teams) return res.status(404).json({ ok: false });
  const p = room.players.get(clean(req.body?.playerId, 40));
  if (!p) return res.status(403).json({ ok: false });
  p.team = p.team === 'A' ? 'B' : 'A';
  emitRoom(room);
  res.json({ ok: true, room: serializeRoom(room) });
});
app.post('/api/rooms/:code/settings', (req, res) => {
  const code = clean(req.params.code, 10).toUpperCase();
  const room = rooms.get(code);
  if (!room || room.status !== 'waiting') return res.status(404).json({ ok: false });
  if (req.body?.playerId !== room.hostId) return res.status(403).json({ ok: false, error: 'Yalnızca oda sahibi ayarları değiştirebilir.' });
  const s = req.body?.settings || {};
  if (s.maxPlayers !== undefined) room.settings.maxPlayers = parseMaxPlayers(s.maxPlayers);
  if (s.waitSec !== undefined) room.settings.waitSec = Math.max(3, Math.min(180, Number(s.waitSec) || 15));
  if (s.durationSec !== undefined) room.settings.durationSec = Math.max(30, Math.min(300, Number(s.durationSec) || 180));
  if (s.layout && ['F', 'Q', 'E', 'Serbest'].includes(s.layout)) room.settings.layout = s.layout;
  if (s.punctuation !== undefined) room.settings.punctuation = Boolean(s.punctuation);
  if (s.autoStart !== undefined) room.settings.autoStart = Boolean(s.autoStart);
  if (s.showLive !== undefined) room.settings.showLive = Boolean(s.showLive);
  if (s.showColors !== undefined) room.settings.showColors = Boolean(s.showColors);
  if (s.text !== undefined && clean(s.text, 5000).length >= 20) {
    const rt = clean(s.text, 5000);
    room.settings.text = room.settings.punctuation ? rt : normalizeImlasiz(rt);
  }
  const summary = `Ayarlar güncellendi: ${Math.round(room.settings.durationSec / 60)} dk · ${room.settings.layout} Klavye · ${room.settings.punctuation ? 'İmlalı' : 'İmlasız'} · Canlı ilerleme: ${room.settings.showLive === false ? 'Gizli' : 'Açık'}`;
  room.chat.push({ id: Date.now() + Math.random(), name: 'Sistem', avatar: '⚙️', text: summary, at: Date.now() });
  if (room.chat.length > 80) room.chat.shift();
  emitRoom(room);
  res.json({ ok: true, room: serializeRoom(room) });
});

app.post('/api/rooms/:code/start', (req, res) => {
  const code = clean(req.params.code, 10).toUpperCase();
  const room = rooms.get(code);
  if (!room || room.status !== 'waiting') return res.status(404).json({ ok: false });
  if (req.body?.playerId !== room.hostId) return res.status(403).json({ ok: false, error: 'Yalnızca oda sahibi düelloyu başlatabilir.' });
  if (req.body?.waitSec) room.settings.waitSec = Math.max(3, Math.min(180, Number(req.body.waitSec) || 5));
  room.chat.push({ id: Date.now() + Math.random(), name: 'Sistem', avatar: '⏱️', text: `Düello ${room.settings.waitSec} saniye içinde başlıyor! Hazır olun.`, at: Date.now() });
  startCountdown(room);
  res.json({ ok: true, room: serializeRoom(room) });
});

// İstemci metni göndermez. Sayımlar beyana bağlıdır, hız ve süre sunucuda hesaplanır.
function updateProgress(room, p, data) {
  const { chars, errors, words, wrongWords } = data || {};
  const now = Date.now();
  const ms = now - room.startedAt;
  const length = room.settings.text.length;
  if (now >= room.endsAt || ![chars, errors, words, wrongWords].every(n => Number.isSafeInteger(n) && n >= 0)
      || chars > length || errors > chars || words > Math.ceil(chars / 2) || wrongWords > words
      || chars > 5 + ms / 40 || (chars < length && now - (p.lastSample || 0) < 200)) return false;
  p.lastSample = now;
  p.progress = Math.floor(chars * 100 / length);
  p.rawWpm = Math.round(chars * 12000 / Math.max(3000, ms));
  p.wpm = Math.round((chars - errors) * 12000 / Math.max(3000, ms));
  p.acc = chars ? Math.round((chars - errors) * 1000 / chars) / 10 : 100;
  Object.assign(p, { errors, words, wrongWords });
  if (p.timeline.length >= 600) p.timeline.shift();
  p.timeline.push({ t: Math.round(ms / 100) / 10, pos: p.progress, wpm: p.wpm, err: errors, acc: p.acc });
  if (chars === length) p.finishedAt = now;
  return true;
}

app.post('/api/rooms/:code/progress', (req, res) => {
  const code = clean(req.params.code, 10).toUpperCase();
  const room = rooms.get(code);
  if (!room || room.status !== 'racing') return res.json({ ok: false });
  const p = room.players.get(clean(req.body?.playerId, 40));
  if (!p || p.finishedAt) return res.json({ ok: false });
  res.json({ ok: updateProgress(room, p, req.body) });
});

io.on('connection', (socket) => {
  // Bozuk istemci verisi süreci düşürmesin: geri çağrı yalnız fonksiyonsa geçer, hata yakalanır.
  const dinle = socket.on.bind(socket);
  socket.on = (olay, isle) => dinle(olay, (...args) => {
    if (args.length > 1 && typeof args[1] !== 'function') args[1] = undefined;
    try { isle(...args); } catch (e) { console.error('soket hatası', olay, e.message); }
  });
  let activeCode = null;

  socket.on('room:create', (payload, cb) => {
    try {
      if (activeCode || rooms.size >= 200) return cb?.({ok:false});
      const code = makeCode();
      const s = payload?.settings || {};
      const punct = Boolean(s.punctuation);
      const rawText = clean(s.text, 5000);
      const text = punct ? rawText : normalizeImlasiz(rawText);
      if (text.length < 30) return cb?.({ ok: false, error: 'Lütfen en az 30 karakterlik bir metin seçin.' });

      const room = {
        code,
        title: clean(payload?.title || 'On Parmak Düello', 48),
        pin: clean(payload?.pin || '', 12),
        hostId: socket.id,
        status: 'waiting',
        createdAt: Date.now(),
        startedAt: null,
        endsAt: null,
        countdownLeft: 0,
        countdownTimer: null,
        tickTimer: null,
        closeTimer: null,
        settings: {
          maxPlayers: parseMaxPlayers(s.maxPlayers),
          waitSec: Math.max(5, Math.min(180, Number(s.waitSec) || 20)),
          durationSec: Math.max(30, Math.min(300, Number(s.durationSec) || 180)),
          layout: ['F', 'Q', 'E', 'Serbest'].includes(s.layout) ? s.layout : 'F',
          punctuation: punct,
          autoStart: Boolean(s.autoStart),
          showLive: s.showLive !== false,
          showColors: s.showColors !== false,
          autoCloseSec: Math.max(60, Math.min(1800, Number(s.autoCloseSec) || 300)),
          textTitle: clean(s.textTitle || 'Seçili Metin', 80),
          text,
        },
        players: new Map(),
        chat: [],
      };
      room.players.set(socket.id, {
        id: socket.id,
        name: misafirAdi(),
        avatar: clean(payload?.player?.avatar || '⌨️', 4) || '⌨️',
        isBot: false,
        ready: true,
        timeline: [],
      });
      rooms.set(code, room);
      activeCode = code;
      socket.join(code);
      scheduleClose(room, 10 * 60 * 1000);
      cb?.({ ok: true, code, room: serializeRoom(room) });
      emitRoom(room);
    } catch (e) {
      cb?.({ ok: false, error: 'Oda oluşturulamadı.' });
    }
  });

  socket.on('room:join', (payload, cb) => {
    if (activeCode) return cb?.({ok:false});
    const code = clean(payload?.code, 10).toUpperCase();
    const room = rooms.get(code);
    if (!room) return cb?.({ ok: false, error: 'Oda bulunamadı veya kapatıldı.' });
    if (room.meydan) return cb?.({ok:false,error:'Bu oda kişiye özel.'});
    if (room.pin && room.pin !== clean(payload?.pin, 12)) return cb?.({ ok: false, error: 'PIN kodu hatalı.' });
    if (isRoomFull(room)) return cb?.({ ok: false, error: 'Oda dolu.' });
    if (room.status === 'racing' || room.status === 'finished') return cb?.({ ok: false, error: 'Bu düello zaten başladı.' });

    room.players.set(socket.id, {
      id: socket.id,
      name: misafirAdi(),
      avatar: clean(payload?.player?.avatar || '👤', 4) || '👤',
      isBot: false,
      ready: false,
      timeline: [],
    });
    activeCode = code;
    socket.join(code);
    cb?.({ ok: true, code, room: serializeRoom(room) });
    emitRoom(room);

    if (room.settings.autoStart && !room.settings.startAt && room.settings.maxPlayers > 0 && room.players.size >= room.settings.maxPlayers) {
      startCountdown(room);
    }
  });

  socket.on('room:addBot', (payload, cb) => {
    const room = rooms.get(activeCode);
    if (!room || room.hostId !== socket.id || room.status !== 'waiting') return cb?.({ ok: false });
    if (isRoomFull(room)) return cb?.({ ok: false, error: 'Oda dolu.' });
    const tier = ['yavas', 'orta', 'hizli', 'usta'].includes(payload?.tier) ? payload.tier : 'orta';
    const wpmMap = { yavas: 38, orta: 58, hizli: 82, usta: 108 };
    const errMap = { yavas: 0.16, orta: 0.1, hizli: 0.06, usta: 0.03 };
    const botId = 'bot_' + Math.random().toString(36).slice(2, 8);
    const idx = room.players.size;
    room.players.set(botId, {
      id: botId,
      name: BOT_NAMES[idx % BOT_NAMES.length] + ' (' + tier + ')',
      avatar: BOT_AVATARS[idx % BOT_AVATARS.length],
      isBot: true,
      botTier: tier,
      botWpm: wpmMap[tier] + Math.floor(Math.random() * 10 - 5),
      botErrRate: errMap[tier],
      ready: true,
      timeline: [],
    });
    emitRoom(room);
    cb?.({ ok: true });
    if (room.settings.autoStart && !room.settings.startAt && room.settings.maxPlayers > 0 && room.players.size >= room.settings.maxPlayers) startCountdown(room);
  });

  socket.on('room:removeBot', (payload) => {
    const room = rooms.get(activeCode);
    if (!room || room.hostId !== socket.id || room.status !== 'waiting') return;
    if (payload?.botId && String(payload.botId).startsWith('bot_')) {
      room.players.delete(payload.botId);
      emitRoom(room);
    }
  });

  socket.on('room:chat', (payload) => {
    const room = rooms.get(activeCode);
    if (!room) return;
    const p = room.players.get(socket.id);
    if (!p) return;
    const msg = clean(payload?.text, 240);
    if (!msg) return;
    room.chat.push({ id: Date.now() + Math.random(), name: p.name, avatar: p.avatar, text: msg, at: Date.now() });
    if (room.chat.length > 80) room.chat.shift();
    emitRoom(room);
  });

  socket.on('room:updateSettings', (payload, cb) => {
    const room = rooms.get(activeCode);
    if (!room || room.hostId !== socket.id || room.status !== 'waiting') return cb?.({ ok: false, error: 'Yalnızca oda sahibi bekleme aşamasında ayar değiştirebilir.' });
    const s = payload?.settings || {};
    if (s.maxPlayers !== undefined) room.settings.maxPlayers = parseMaxPlayers(s.maxPlayers);
    if (s.waitSec !== undefined) room.settings.waitSec = Math.max(3, Math.min(180, Number(s.waitSec) || 15));
    if (s.durationSec !== undefined) room.settings.durationSec = Math.max(30, Math.min(300, Number(s.durationSec) || 180));
    if (s.layout && ['F', 'Q', 'E', 'Serbest'].includes(s.layout)) room.settings.layout = s.layout;
    if (s.punctuation !== undefined) room.settings.punctuation = Boolean(s.punctuation);
    if (s.autoStart !== undefined) room.settings.autoStart = Boolean(s.autoStart);
    if (s.showLive !== undefined) room.settings.showLive = Boolean(s.showLive);
  if (s.showColors !== undefined) room.settings.showColors = Boolean(s.showColors);
    if (s.textTitle !== undefined) room.settings.textTitle = clean(s.textTitle, 80);
    if (s.text !== undefined && clean(s.text, 5000).length >= 20) room.settings.text = clean(s.text, 5000);
    if (payload?.title !== undefined) room.title = clean(payload.title, 48) || room.title;
    if (payload?.pin !== undefined) room.pin = clean(payload.pin, 12);

    const summary = clean(payload?.note || `Ayarlar güncellendi: ${Math.round(room.settings.durationSec / 60)} dk · ${room.settings.layout} · ${room.settings.punctuation ? 'İmlalı' : 'İmlasız'}`, 160);
    room.chat.push({ id: Date.now() + Math.random(), name: 'Sistem', avatar: '⚙️', text: summary, at: Date.now() });
    if (room.chat.length > 80) room.chat.shift();
    emitRoom(room);
    cb?.({ ok: true, room: serializeRoom(room) });
  });

  socket.on('room:start', () => {
    const room = rooms.get(activeCode);
    if (!room || room.hostId !== socket.id || room.status !== 'waiting') return;
    startCountdown(room);
  });

  socket.on('race:progress', (payload) => {
    const room = rooms.get(activeCode);
    if (!room || room.status !== 'racing') return;
    const p = room.players.get(socket.id);
    if (!p || p.finishedAt) return;
    updateProgress(room, p, payload);
  });

  socket.on('disconnect', () => {
    if (!activeCode) return;
    const room = rooms.get(activeCode);
    if (!room) return;
    room.players.delete(socket.id);
    const humans = Array.from(room.players.values()).filter((p) => !p.isBot);
    if (humans.length === 0) {
      if (room.tickTimer) clearInterval(room.tickTimer);
      if (room.countdownTimer) clearInterval(room.countdownTimer);
      if (room.closeTimer) clearTimeout(room.closeTimer);
      rooms.delete(activeCode);
    } else {
      if (room.hostId === socket.id) room.hostId = humans[0].id;
      emitRoom(room);
    }
  });
});

// Bağlantısı kopan/sayfayı kapatan REST katılımcılarını otomatik temizle (45 sn heartbeat; yarış sırasında düşürme)
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (room.status === 'racing' || room.status === 'countdown') continue;
    let changed = false;
    for (const [pid, p] of room.players.entries()) {
      // Planlı yarışı bekleyen arka plan sekmesi dakikada bir yoklayabilir.
      if (!p.isBot && p.lastSeen && (now - p.lastSeen > (room.settings.startAt ? 90000 : 45000))) {
        room.players.delete(pid);
        room.chat.push({ id: now + Math.random(), name: 'Sistem', avatar: '🚪', text: `${p.name} bağlantısı kesildi / ayrıldı.`, at: now });
        changed = true;
      }
    }
    if (!changed) continue;
    const humans = Array.from(room.players.values()).filter((p) => !p.isBot);
    if (humans.length === 0) {
      if (room.tickTimer) clearInterval(room.tickTimer);
      if (room.countdownTimer) clearInterval(room.countdownTimer);
      if (room.closeTimer) clearTimeout(room.closeTimer);
      rooms.delete(code);
    } else {
      if (!room.players.has(room.hostId)) {
        room.hostId = humans[0].id;
        room.chat.push({ id: now + Math.random(), name: 'Sistem', avatar: '👑', text: `Yeni oda sahibi: ${humans[0].name}`, at: now });
      }
      if (room.chat.length > 80) room.chat.shift();
      emitRoom(room);
    }
  }
}, 5000);

server.listen(PORT, '127.0.0.1', () => {
  console.log(`onparmak-duello listening on 127.0.0.1:${PORT}`);
});
