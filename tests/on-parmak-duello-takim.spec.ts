import { expect, test } from '@playwright/test';

// Sunucu yanıtları taklit edilir: takım rozetleri, takım değiştirme ve takım sonucu.
test('takım yarışı: rozet, takım değiştirme, planlı başlangıç ve takım sonucu', async ({ page }) => {
  const oyuncu = (id: string, name: string, team: string, words: number, wrongWords: number, wpm: number) =>
    ({ id, name, team, words, wrongWords, wpm, rawWpm: wpm, acc: 98, errors: wrongWords, progress: 60, isBot: false, avatar: '⌨️', color: '#1389B8' });
  let takim = 'A', bitti = false, gonderilen: any = null;
  const oda = () => ({
    code: 'TAKIM1', title: 'Deneme', status: bitti ? 'finished' : 'waiting', hostId: 'rest_TAKIM1', durationSec: 60,
    settings: { teams: true, startAt: Date.now() + 120_000, durationSec: 60, maxPlayers: 6, text: 'bir iki üç dört beş altı yedi sekiz', layout: 'F' },
    players: [oyuncu('rest_TAKIM1', 'Kurucu', takim, 40, 2, 38), oyuncu('p2', 'Rakip', 'B', 30, 5, 25)], chat: [],
  });
  await page.route('http://127.0.0.1:3025/**', async r => {
    const istek = r.request(), yol = new URL(istek.url()).pathname;
    const h = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' };
    const json = (b: unknown) => r.fulfill({ contentType: 'application/json', headers: h, body: JSON.stringify(b) });
    if (istek.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h });
    if (yol === '/api/sohbet') return json({ ok: true, mesajlar: [] });
    if (yol === '/api/rooms' && istek.method() === 'POST') { gonderilen = istek.postDataJSON(); return json({ ok: true, code: 'TAKIM1', playerId: 'rest_TAKIM1', room: oda() }); }
    if (yol.endsWith('/team')) { takim = takim === 'A' ? 'B' : 'A'; return json({ ok: true, room: oda() }); }
    if (yol === '/api/rooms/TAKIM1') return json({ ok: true, room: oda() });
    return json({ ok: true, rooms: [], stats: {} });
  });
  await page.goto('/on-parmak-app/duello/');
  await page.locator('#duTeams').check();
  await page.locator('#duStartIn').selectOption('120');
  await page.locator('#duCreateBtn').click();
  expect(gonderilen.settings).toMatchObject({ teams: true, startInSec: 120 });
  await expect(page.locator('#rmStatus')).toContainText('Planlı başlangıç');
  await expect(page.locator('#rmTrack .du-takim')).toHaveText(['Takım A', 'Takım B']);
  await page.locator('[data-du-takim]').click();
  await expect(page.locator('#rmTrack .du-takim')).toHaveText(['Takım B', 'Takım B']);
  await page.locator('[data-du-takim]').click();
  await expect(page.locator('#rmTrack .du-takim')).toHaveText(['Takım A', 'Takım B']);
  bitti = true;
  const sonuc = page.locator('[data-du-takim-sonuc]');
  await expect(sonuc).toContainText('Kazanan: Takım A', { timeout: 10_000 });
  await expect(sonuc).toContainText('Takım A (1 kişi): 38 doğru kelime · ortalama 38 net kelime/dk');
  await expect(sonuc).toContainText('Takım B (1 kişi): 25 doğru kelime');
  await sonuc.screenshot({ path: 'test-results/takim-sonuc.png' });
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
