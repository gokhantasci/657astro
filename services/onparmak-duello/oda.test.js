'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const os = require('os');
const path = require('path');

test('takım ataması, takım değiştirme ve planlı başlangıç', async (t) => {
  const port = 39251;
  const sunucu = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: String(port), DUELLO_STATS_FILE: path.join(os.tmpdir(), `duello-test-${process.pid}.json`) } });
  t.after(() => sunucu.kill());
  await new Promise((r) => sunucu.stdout.once('data', r));
  const api = async (yol, govde) => (await fetch(`http://127.0.0.1:${port}/api/rooms${yol}`, govde ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(govde) } : undefined)).json();
  const metin = 'bir iki üç dört beş altı yedi sekiz dokuz on';

  const takimli = await api('', { settings: { teams: true, text: metin, maxPlayers: 6 } });
  const kod = takimli.code;
  assert.strictEqual(takimli.room.players[0].team, 'A');
  const ikinci = await api(`/${kod}/join`, { name: 'İkinci' });
  const ucuncu = await api(`/${kod}/join`, { name: 'Üçüncü' });
  await api(`/${kod}/bot`, { playerId: takimli.playerId, tier: 'orta' });
  let { room } = await api(`/${kod}`);
  assert.deepStrictEqual(room.players.map((p) => p.team), ['A', 'B', 'A', 'B']);
  ({ room } = await api(`/${kod}/team`, { playerId: ucuncu.playerId }));
  assert.strictEqual(room.players.find((p) => p.id === ucuncu.playerId).team, 'B');
  assert.strictEqual((await api(`/${kod}/team`, { playerId: 'yok' })).ok, false);

  const takimsiz = await api('', { settings: { text: metin } });
  assert.strictEqual(takimsiz.room.players[0].team, null);
  assert.strictEqual(takimsiz.room.settings.startAt, null);
  assert.strictEqual((await api(`/${takimsiz.code}/team`, { playerId: takimsiz.playerId })).ok, false);

  const once = Date.now();
  const planli = await api('', { settings: { text: metin, startInSec: 60, waitSec: 180 } });
  assert.ok(planli.room.settings.startAt - once >= 59000);
  await new Promise((r) => setTimeout(r, 1500));
  // bekleme süresi plandan uzunsa geri sayım hemen açılır
  assert.strictEqual((await api(`/${planli.code}`)).room.status, 'countdown');
  const sinirli = await api('', { settings: { text: metin, startInSec: 999999 } });
  assert.ok(sinirli.room.settings.startAt - Date.now() <= 1801000);
  assert.strictEqual(sinirli.room.status, 'waiting');
  assert.strictEqual(ikinci.ok, true);
});
