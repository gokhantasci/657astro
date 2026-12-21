// node --test tests/gys-soru-uyelik.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';

test('Soru sayfalarındaki sınavlar, aktif kapsam ve ilan tarihleriyle eşleşir', async () => {
  const server = await createServer({
    configFile: false, appType: 'custom', logLevel: 'error',
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { gysSinavlar, gysSorular, soruSinavlari, sinavYolu } =
      await server.ssrLoadModule('/src/lib/gys-yayin.ts');
    const { dugumSorulari, dugumBolumleri, ilanSurumuneUygun } =
      await server.ssrLoadModule('/src/lib/gys-motor.ts');
    const { gysProfilKapsami } = await server.ssrLoadModule('/src/lib/gys-profil-yolu.mjs');
    const beklenen = new Map(gysSorular.map(s => [s.id, []]));
    assert.equal(beklenen.size, gysSorular.length, 'Etkin soruların kimlikleri tekil olmalı');
    let dogrudan = 0, tarihDisi = 0, kapsamDisi = 0, pgm = 0, uyelik = 0;
    const ornekler = new Map();
    for (const { dugum } of gysSinavlar) {
      if (gysProfilKapsami(dugum.id)) pgm++;
      const bolumler = dugumBolumleri(dugum);
      const motor = new Set(dugumSorulari(dugum, gysSorular).map(s => s.id));
      for (const s of gysSorular) {
        const tarih = ilanSurumuneUygun(s, dugum.ilanSurumu);
        if (motor.has(s.id) && !tarih) {
          tarihDisi++;
          if (!ornekler.has('tarih')) ornekler.set('tarih', s.id);
        }
        if (!tarih) continue;
        if (!motor.has(s.id)) {
          if (bolumler.has(s.bolum)) kapsamDisi++;
          continue;
        }
        beklenen.get(s.id).push(dugum.id);
        uyelik++;
        if (!bolumler.has(s.bolum)) {
          dogrudan++;
          if (ornekler.size < 7) ornekler.set(dugum.id, s.id);
        }
      }
    }
    let fark = 0;
    for (const s of gysSorular) {
      const ids = soruSinavlari(s).map(x => x.dugum.id);
      const liste = beklenen.get(s.id);
      if (ids.length !== liste.length || ids.some((id, i) => id !== liste[i])) fark++;
      assert.equal(new Set(ids).size, ids.length, s.id);
    }
    console.log({ sinav: gysSinavlar.length, pgm, soru: beklenen.size, uyelik, dogrudan, tarihDisi, kapsamDisi, fark });
    if (process.env.GYS_UYELIK_ORNEKLERI === '1') {
      console.log('ORNEKLER ' + JSON.stringify([...new Set(ornekler.values())].map(id => ({
        id, yollar: beklenen.get(id).map(x => sinavYolu(x)),
      }))));
    }
    assert.equal(fark, 0);
    assert.ok(pgm >= 22 && dogrudan > 0 && tarihDisi > 0);
    const s = gysSorular.find(s => beklenen.get(s.id).length);
    assert.deepEqual(soruSinavlari({ ...s, pasif: true }), []);
    assert.deepEqual(soruSinavlari({ ...s, id: 'olmayan-kimlik' }), []);
    const ilk = soruSinavlari(s);
    ilk.pop();
    assert.equal(soruSinavlari(s).length, beklenen.get(s.id).length);
  } finally {
    await server.close();
  }
});
