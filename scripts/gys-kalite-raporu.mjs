import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';

const args = process.argv.slice(2);
const kapida = args.includes('--gate');
const yollar = args.filter((arg) => arg !== '--gate');
if (!yollar.length || yollar.some((arg) => arg.startsWith('--'))) {
  throw new Error('Kullanım: node scripts/gys-kalite-raporu.mjs [--gate] playwright.json [ek-rapor.json]');
}

const oku = (yol) => JSON.parse(readFileSync(yol, 'utf8').replace(/^\uFEFF/, ''));
const islevler = oku(new URL('../tests/gys-kalite-islevleri.json', import.meta.url));
const sonucSirasi = ['PASS', 'NOT RUN', 'FAIL'];
const agir = (durumlar) => sonucSirasi[Math.max(...durumlar.map((durum) => sonucSirasi.indexOf(durum)))];
const yurutmeler = yollar.map((yol) => ({ dosya: basename(yol), rapor: oku(yol) }));
const kanitlar = new Map();

function kayitlariEkle(suiteler, raporDosyasi) {
  for (const grup of suiteler) {
    for (const spec of grup.specs ?? []) {
      const dosya = (spec.file ?? grup.file).split(/[\\/]/).at(-1);
      const anahtar = [dosya, spec.title].join('\u0000');
      if (!kanitlar.has(anahtar)) kanitlar.set(anahtar, { dosya, baslik: spec.title, oturumlar: [] });
      for (const test of spec.tests) {
        const denemeler = test.results.map(({ status }) => status);
        const sonDurum = denemeler.at(-1);
        const hata = test.status === 'unexpected' || test.status === 'flaky' ||
          denemeler.some((durum) => durum === 'failed' || durum === 'timedOut');
        const durum = hata ? 'FAIL' : sonDurum === 'passed' && test.expectedStatus === 'passed' ? 'PASS' : 'NOT RUN';
        const ek = test.results.at(-1)?.attachments?.find(({ name, contentType }) =>
          name === 'rota-kaniti' && contentType === 'application/json');
        let rotaKaniti;
        if (ek?.body) rotaKaniti = JSON.parse(Buffer.from(ek.body, 'base64').toString('utf8'));
        const sonHata = test.results.at(-1)?.error?.message;
        kanitlar.get(anahtar).oturumlar.push({ proje: test.projectName || 'varsayilan', durum,
          rapor: raporDosyasi, satir: spec.line, kosular: denemeler,
          ...(rotaKaniti ? { rotaKaniti } : {}),
          ...(sonHata ? { ilkHataSatiri: sonHata.replace(/\x1b\[[0-9;]*m/g, '').split(/\r?\n/, 1)[0] } : {}) });
      }
    }
    kayitlariEkle(grup.suites ?? [], raporDosyasi);
  }
}

for (const { dosya, rapor } of yurutmeler) {
  if (!Array.isArray(rapor.suites) || !rapor.stats) throw new Error('Geçersiz Playwright JSON raporu: ' + dosya);
  kayitlariEkle(rapor.suites, dosya);
}

const satirlar = islevler.map(({ id, panel, oncelik, islev, testler, neden }) => {
  const beklenen = [];
  for (const [dosya, baslik, sayi = 1, kip, proje = 'varsayilan'] of testler ?? []) {
    const eslesmeler = [...kanitlar.values()].filter((kanit) => kanit.dosya === dosya &&
      (kip === 'icerir' ? kanit.baslik.includes(baslik) : kanit.baslik.startsWith(baslik)))
      .map((kanit) => ({ ...kanit, oturumlar: kanit.oturumlar.filter((oturum) => oturum.proje === proje) }))
      .filter(({ oturumlar }) => oturumlar.length);
    const durumlar = eslesmeler.flatMap(({ oturumlar }) => oturumlar.map((oturum) => oturum.durum));
    if (eslesmeler.length !== sayi || !durumlar.length) durumlar.push('NOT RUN');
    beklenen.push({ dosya, baslik, proje, beklenenTest: sayi, eslesenTest: eslesmeler.length,
      durum: agir(durumlar), kanit: eslesmeler });
  }
  return { id, oncelik, islev, durum: beklenen.length ? agir(beklenen.map((olcum) => olcum.durum)) : 'NOT RUN',
    ...(panel ? { panel } : {}),
    ...(neden ? { neden } : {}), testler: beklenen };
});

const toplam = Object.fromEntries(sonucSirasi.map((durum) => [durum, satirlar.filter((satir) => satir.durum === durum).length]));
const yayiniDurduran = satirlar.filter((satir) => ['P0', 'P1'].includes(satir.oncelik) && satir.durum !== 'PASS')
  .map(({ id, durum }) => ({ id, durum }));
const git = (arg) => execFileSync('git', arg, { encoding: 'utf8' }).trim();
const commit = git(['rev-parse', 'HEAD']);
const surumYolu = new URL('../dist/veri/gys-etkin-surum.json', import.meta.url);
const surum = process.env.GYS_QA_SURUM || (existsSync(surumYolu) ? oku(surumYolu).surum : null);
const kapsanan = toplam.PASS + toplam.FAIL;
const calistiriciHatalari = yurutmeler.flatMap(({ dosya, rapor }) => (rapor.errors ?? [])
  .map(({ message }) => ({ dosya, hata: message?.split(/\r?\n/, 1)[0] ?? 'Playwright çalıştırıcı hatası' })));
const bulguTaslaklari = satirlar.filter(({ durum }) => durum === 'FAIL').map(({ id, oncelik, islev, testler }) => ({
  fingerprint: createHash('sha256').update(`gys:kalite:${id}`).digest('hex'),
  durum: 'FAIL', islev, oncelik, commit, surum,
  kanit: testler.filter(({ durum }) => durum === 'FAIL'),
}));
console.log(JSON.stringify({
  olcumTarihi: new Date().toISOString(), commit,
  calismaAgaciDegisik: !!git(['status', '--porcelain', '--', 'tests', 'scripts', 'src', '.github', 'playwright.config.ts']), surum,
  islevSayisi: satirlar.length, toplam, kapsanan, yuzde: +(100 * kapsanan / satirlar.length).toFixed(1),
  yayiniDurduran, calistiriciHatalari, bulguTaslaklari,
  kaynakRaporlar: yurutmeler.map(({ dosya, rapor }) => ({ dosya, stats: rapor.stats })), satirlar,
}, null, 2));
if (kapida && (yayiniDurduran.length || calistiriciHatalari.length)) process.exitCode = 1;
