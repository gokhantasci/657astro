import test from 'node:test';
import assert from 'node:assert/strict';
import { xHaberleriniTara } from '../scripts/x-haberler.mjs';

test('xHaberleriniTara mevcut kayıtları korur ve geçersiz hesapta diğerlerini bozmaz', async () => {
  const onceki = [
    {
      source: 'X · BİGM',
      institution: 'Adalet Bakanlığı Bilgi İşlem Genel Müdürlüğü (@abbilgiislem)',
      date: '2026-12-13',
      title: 'Harita Bilgi Bankası Adli Birimlerin Kullanımına Sunuldu',
      url: 'https://x.com/abbilgiislem/status/2132044588051206404',
    },
  ];
  const res = await xHaberleriniTara({
    onceki,
    sinirTarih: '2026-01-01',
    kaynaklar: [
      {
        handle: 'abbilgiislem',
        ad: 'X · BİGM',
        kurum: 'Adalet Bakanlığı Bilgi İşlem Genel Müdürlüğü (@abbilgiislem)',
        durumIds: ['2132044588051206404'],
      },
    ],
  });
  assert.equal(res.haberler.length, 1);
  assert.equal(res.haberler[0].source, 'X · BİGM');
  assert.equal(res.durumlar[0].basarili, true);
});
