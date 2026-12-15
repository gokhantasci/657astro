import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { test } from 'node:test';

const betik = fileURLToPath(new URL('../scripts/gys-kalite-raporu.mjs', import.meta.url));

function raporla(t, specs, gate = false) {
  const klasor = mkdtempSync(join(tmpdir(), 'gys-kalite-'));
  const dosya = join(klasor, 'playwright.json');
  t.after(() => { unlinkSync(dosya); rmdirSync(klasor); });
  writeFileSync(dosya, JSON.stringify({ stats: { expected: 0 }, suites: [{ specs }] }));
  const sonuc = spawnSync(process.execPath, [betik, dosya, ...(gate ? ['--gate'] : [])], { encoding: 'utf8' });
  assert.ok(sonuc.stdout, sonuc.stderr);
  return { sonuc: JSON.parse(sonuc.stdout), cikis: sonuc.status };
}

function senaryo(file, title, { projectName = '', status = 'expected', runs = ['passed'] } = {}) {
  return { file, title, line: 3, tests: [{ projectName, status, expectedStatus: 'passed',
    results: runs.map((status) => ({ status, attachments: [] })) }] };
}

const mobil = [
  'D5 · soru metni çalışma ve denemede şıklarla aynı genişliği kullanır',
  'D7 · çevrimdışı ve güncelliğini yitiren denemede puan üretilmez',
];

test('Çalışmayan zorunlu işlevi PASS saymaz ve yayın kapısına bildirir', (t) => {
  const { sonuc, cikis } = raporla(t, [senaryo('gys-teslim.spec.ts', 'D5 · dört mobil genişlikte')], true);
  assert.equal(cikis, 1);
  assert.equal(sonuc.satirlar.find(({ id }) => id === 'mobil-kontroller').durum, 'PASS');
  assert.equal(sonuc.satirlar.find(({ id }) => id === 'staging-surumu').durum, 'NOT RUN');
  assert.ok(sonuc.yayiniDurduran.some(({ id }) => id === 'staging-surumu'));
  assert.deepEqual(sonuc.bulguTaslaklari, []);
});

test('Masaüstü sonuçları mobil WebKit gereksinimini karşılamaz', (t) => {
  const specs = mobil.map((baslik) => senaryo('gys-teslim.spec.ts', baslik));
  const { sonuc } = raporla(t, specs);
  assert.equal(sonuc.satirlar.find(({ id }) => id === 'webkit-mobil').durum, 'NOT RUN');
});

test('WebKit kanıtını eşleştirir ve yeniden denemede geçen kararsız sonucu FAIL sayar', (t) => {
  const specs = [
    ...mobil.map((baslik) => senaryo('gys-teslim.spec.ts', baslik, { projectName: 'webkit-mobile' })),
    senaryo('gys-teslim.spec.ts', 'D5 · dört mobil genişlikte', { status: 'flaky', runs: ['failed', 'passed'] }),
  ];
  const { sonuc } = raporla(t, specs);
  assert.equal(sonuc.satirlar.find(({ id }) => id === 'webkit-mobil').durum, 'PASS');
  assert.equal(sonuc.satirlar.find(({ id }) => id === 'mobil-kontroller').durum, 'FAIL');
  const [bulgu] = sonuc.bulguTaslaklari;
  assert.match(bulgu.fingerprint, /^[a-f0-9]{64}$/);
  const { sonuc: tekrar } = raporla(t, [senaryo('gys-teslim.spec.ts', 'D5 · dört mobil genişlikte', {
    status: 'unexpected', runs: ['failed'],
  })]);
  assert.equal(tekrar.bulguTaslaklari[0].fingerprint, bulgu.fingerprint);
});
