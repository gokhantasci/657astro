import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { aciklamaHtml, aciklamaMetni, gorunenYanlisGerekceleri } from '../src/lib/gys-aciklama.ts';
import { soruyuHazirla } from '../src/lib/gys-motor.ts';

const eski = [
  'Doğru cevap: B',
  'Kural: Kurul başvuruyla veya kendiliğinden inceleyebilir.',
  'Neden doğru: B seçeneği iki yolu da içerir.',
  'Diğer seçenekler neden değil: A Yetkiyi daraltır. C Yetkiyi genişletir. D Yetkiyi yok sayar. E İncelemeyi mahkeme kararına bağlar.',
  'Akılda kalsın: Resen, kendiliğinden demektir.',
];

test('karışınca doğru E olur, eski E yanlış gerekçesi canlı metinden çıkartılır', () => {
  for (const ek of ['\n', '<br>', ' ']) {
    const metin = aciklamaMetni(eski.join(ek), 'E');
    assert.match(metin, /Doğru cevap: E/);
    assert.match(metin, /Neden doğru: E seçeneği/);
    assert.match(metin, /Aklınızda kalsın/);
    assert.doesNotMatch(metin, /Diğer seçenekler|mahkeme kararına bağlar/);
  }
});

test('harfsiz öğrenme notları, kaynak ifadeleri ve HTML güvenliği korunur', () => {
  const ham = 'Kural: 657 m. 48/A bir genel şart düzenler.<br>Diğer şıklar neden yanlış?: Süreyi hangi işlemin başlattığını ayırt edin.<br>Aklında kalsın: Bir kaynağa dayan.';
  const html = aciklamaHtml(ham, 'A');
  assert.match(html, /m\. 48\/A/);
  assert.match(html, /Süreyi hangi işlemin/);
  assert.match(html, /Aklınızda kalsın/);
  assert.doesNotMatch(aciklamaHtml('Kural: <script>x</script> & y', 'A'), /<script>/);
});

test('çok satırlı ve noktalı eski işaretler sonraki kuralı yutmaz', () => {
  for (const isaret of ['A) ', 'C. ', 'D: ', '(E) ', 'F ', 'A, C ']) {
    const m = aciklamaMetni('Diğer şıklar neden yanlış?\n' + isaret + 'Çağ dışı gerekçe.\nAklınızda kalsın: Kısa not.', 'E');
    assert.equal(m, 'Aklınızda kalsın: Kısa not.');
  }
});

const havuz = JSON.parse(readFileSync(new URL('../src/data/gys-sorular-eh-ortak.json', import.meta.url), 'utf8'));
const soru = havuz.find((q) => q.id === 'eh-adl-08945');

function* siralamalar(items) {
  if (!items.length) { yield []; return; }
  for (let i = 0; i < items.length; i++) {
    for (const rest of siralamalar(items.filter((_, j) => i !== j))) yield [items[i], ...rest];
  }
}

test('tam örnek: 120 sıralamanın hepsinde metne bağlı yanlış gerekçesi doğru harfe gider', () => {
  assert.ok(soru);
  assert.equal(soru.dogru.length, 1);
  assert.equal(soru.yanlis.length, 4);
  assert.doesNotMatch(soru.aciklama, /\b[A-E] seçeneği|Diğer seçenekler/);
  let sayi = 0;
  for (const metinler of siralamalar([...soru.dogru, ...soru.yanlis])) {
    const siklar = metinler.map((metin, i) => ({ metin, harf: 'ABCDE'[i], dogru: soru.dogru.includes(metin) }));
    const gerekceler = gorunenYanlisGerekceleri({ siklar, soru });
    const dogru = siklar.find((s) => s.dogru);
    assert.equal(gerekceler.length, 4);
    assert.ok(!gerekceler.some((g) => g.harf === dogru.harf));
    for (const g of gerekceler) {
      const s = siklar.find((s) => s.harf === g.harf);
      assert.equal(g.metin, soru.yanlisGerekceler[s.metin]);
    }
    sayi++;
  }
  assert.equal(sayi, 120);
});

test('iki, üç, dört ve beş şıklı seçimde yalnız gösterilen yanlışları döndürür', () => {
  for (const [mod, adet] of [['ikili', 1], ['uclu', 2], ['dortlu', 3], ['klasik', 4]]) {
    const hazir = soruyuHazirla(soru, mod, () => 0.57);
    assert.equal(gorunenYanlisGerekceleri(hazir).length, adet);
  }
  assert.deepEqual(gorunenYanlisGerekceleri({siklar:[{harf:'B',metin:'Cevap',dogru:true}],soru:{yanlisGerekceler:{Cevap:'eski yanlış kayıt', Başka:'gösterilmeyen'}}}), []);
});
