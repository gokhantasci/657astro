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
  const api = async (yol, govde, uye) => (await fetch(`http://127.0.0.1:${port}/api/rooms${yol}${uye ? '?playerId=' + uye.playerId : ''}`, govde ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(govde) } : uye ? {headers:{'X-Room-Token':uye.memberToken}} : undefined)).json();
  const metin = 'bir iki üç dört beş altı yedi sekiz dokuz on';

  const takimli = await api('', { settings: { teams: true, text: metin, maxPlayers: 6 } });
  const kod = takimli.code;
  assert.strictEqual(takimli.room.players[0].team, 'A');
  const ikinci = await api(`/${kod}/join`, { name: 'İkinci' });
  assert.equal((await api('/'+kod)).ok, false);
  assert.equal((await api('/'+kod, null, {playerId:takimli.playerId, memberToken:ikinci.memberToken})).ok, false);
  assert.equal((await api('/'+kod+'/chat',{playerId:takimli.playerId,text:'test'})).ok, false);
  assert.ok(!JSON.stringify(ikinci.room).includes(takimli.memberToken));
  const ucuncu = await api(`/${kod}/join`, { name: 'Üçüncü' });
  await api(`/${kod}/bot`, { memberToken: takimli.memberToken, playerId: takimli.playerId, tier: 'orta' });
  let { room } = await api(`/${kod}`, null, takimli);
  assert.deepStrictEqual(room.players.map((p) => p.team), ['A', 'B', 'A', 'B']);
  ({ room } = await api(`/${kod}/team`, { memberToken: ucuncu.memberToken, playerId: ucuncu.playerId }));
  assert.strictEqual(room.players.find((p) => p.id === ucuncu.playerId).team, 'B');
  assert.strictEqual((await api(`/${kod}/team`, { playerId: 'yok' })).ok, false);

  const takimsiz = await api('', { settings: { text: metin } });
  assert.strictEqual(takimsiz.room.players[0].team, null);
  assert.strictEqual(takimsiz.room.settings.startAt, null);
  assert.strictEqual((await api(`/${takimsiz.code}/team`, { memberToken: takimsiz.memberToken, playerId: takimsiz.playerId })).ok, false);

  const auth = { playerId: takimli.playerId, memberToken: takimli.memberToken };
  assert.equal((await api('/'+kod+'/start',{ playerId:ikinci.playerId, memberToken:ikinci.memberToken })).ok,false);
  await api('/'+kod+'/start',{ ...auth, waitSec:3 });
  await new Promise(r=>setTimeout(r,3300));
  const ilerle = data => api('/'+kod+'/progress',{...auth,...data});
  assert.equal((await ilerle({chars:5001,words:1,wrongWords:0,errors:0})).ok,false);
  assert.equal((await ilerle({chars:3,words:1,wrongWords:0,errors:0,wpm:300,progress:100})).ok,true);
  const sonuc = (await api('/'+kod,null,takimli)).room.players[0];
  assert.equal(sonuc.wpm,12);
  assert.ok(sonuc.progress < 100);
  const once = Date.now();
  const planli = await api('', { settings: { text: metin, startInSec: 60, waitSec: 180 } });
  assert.ok(planli.room.settings.startAt - once >= 59000);
  await new Promise((r) => setTimeout(r, 1500));
  // bekleme süresi plandan uzunsa geri sayım hemen açılır
  assert.strictEqual((await api(`/${planli.code}`, null, planli)).room.status, 'countdown');
  assert.ok((await api('/'+planli.code,null,planli)).room.countdownLeft <= 60);
  const gizli = await api('',{settings:{text:metin,showLive:false,autoStart:true,maxPlayers:2}});
  const son = await api('/'+gizli.code+'/join',{name:'Test'});
  assert.equal(son.room.status,'countdown');
  assert.ok(son.room.players.every(p=>!('wpm' in p)));
  const sinirli = await api('', { settings: { text: metin, startInSec: 999999 } });
  assert.ok(sinirli.room.settings.startAt - Date.now() <= 1801000);
  assert.strictEqual(sinirli.room.status, 'waiting');
  assert.strictEqual(ikinci.ok, true);
});

test('ayrılma: sayfa kapanışının düz metin bildirimi işlenir; sahiplik devredilir, boşalan oda dağılır', async (t) => {
  const port = 39252;
  const sunucu = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: String(port), DUELLO_STATS_FILE: path.join(os.tmpdir(), `duello-ayril-${process.pid}.json`) } });
  t.after(() => sunucu.kill());
  await new Promise((r) => sunucu.stdout.once('data', r));
  const kok = `http://127.0.0.1:${port}/api/rooms`;
  const gonder = async (yol, govde, tur = 'application/json') => (await fetch(kok + yol, { method: 'POST', headers: { 'Content-Type': tur }, body: JSON.stringify(govde) })).json();
  const ayril = (kod, u) => gonder(`/${kod}/leave`, { playerId: u.playerId, memberToken: u.memberToken }, 'text/plain;charset=UTF-8');
  const oku = (kod, u) => fetch(`${kok}/${kod}?playerId=${u.playerId}`, { headers: { 'X-Room-Token': u.memberToken } });
  const sahip = await gonder('', { settings: { text: 'bir iki üç' } });
  const konuk = await gonder(`/${sahip.code}/join`, { name: 'Konuk' });
  assert.equal((await ayril(sahip.code, sahip)).ok, true);
  const { room } = await (await oku(sahip.code, konuk)).json();
  assert.equal(room.hostId, konuk.playerId);
  assert.equal(room.players.length, 1);
  await ayril(sahip.code, konuk);
  assert.equal((await oku(sahip.code, konuk)).status, 404);
});
