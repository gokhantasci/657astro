import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { aciklamaAtifli, dayanakMetni } from '../src/lib/gys-dayanak.ts';

const havuz = JSON.parse(readFileSync(new URL('../public/dosyalar/gys-sorular-havuz.json', import.meta.url), 'utf8'));
const agac = JSON.parse(readFileSync(new URL('../src/data/gys-agac.json', import.meta.url), 'utf8'));

test('hiçbir soruda arşiv kodu dayanak olarak görünmez', () => {
  assert.deepEqual(havuz.filter((s) => /[A-Z]+_[A-Z]+_\d+/.test(dayanakMetni(s))).map((s) => s.id), []);
  const bul = (id) => dayanakMetni(havuz.find((s) => s.id === id));
  assert.equal(bul('eh-adl-07818'), '5442 s.K. m.2'); // 25.12'de madde atfı eklendi
  assert.equal(bul('eh-adl-07415'), '5393 s.K. m.6');
  assert.equal(bul('eh-adl-08275'), '5302 sayılı Kanun m. 15');
});

test('492 yalnız Birinci ve Üçüncü Kısım maddeleriyle sınırlıdır', () => {
  const metin = JSON.parse(readFileSync(new URL('../public/dosyalar/gys-mevzuat/492.json', import.meta.url), 'utf8'));
  const dugumler = [];
  (function gez(d) { if (d.maddeAraliklari?.['492']) dugumler.push(d); d.cocuklar?.forEach(gez); })(agac.kok);
  assert.deepEqual(dugumler.map((d) => d.id).sort(), ['mub-492', 'yim-492', 'zk-492']);
  for (const d of dugumler) for (const m of metin.maddeler) {
    const no = /^\s*(\d+)(?:\/[A-Z])?\s*$/i.exec(m.no)?.[1];
    if (!no) continue;
    const kapsamda = d.maddeAraliklari['492'].some(([a, b]) => +no >= a && +no <= b);
    assert.equal(kapsamda, /(BİRİNCİ|ÜÇÜNCÜ) KISIM/.test(JSON.stringify(m)), `${d.id} m.${m.no}`);
  }
});

test('iç mevzuat kodu okura kanun adıyla gösterilir', () => {
  assert.equal(dayanakMetni({ madde: '1-cbk m. 50' }), '1 sayılı Cumhurbaşkanlığı Kararnamesi m. 50');
  assert.equal(dayanakMetni({ madde: '657 m. 125' }), '657 sayılı Kanun m. 125');
  assert.equal(dayanakMetni({ madde: '657 s.K. m. 125/E' }), '657 s.K. m. 125/E');
});

test('kanunsuz "İlgili madde" satırı dayanakla tamamlanır, başka maddeyse dokunulmaz', () => {
  const s = (aciklama) => aciklamaAtifli({ madde: '1-cbk m. 50', aciklama });
  assert.equal(s('İlgili madde: MADDE 50.\nÖz'), 'İlgili madde: 1 sayılı Cumhurbaşkanlığı Kararnamesi m. 50.\nÖz');
  assert.equal(s('İlgili madde: Madde 5.'), 'İlgili madde: Madde 5.');
});
