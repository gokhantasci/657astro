import test from 'node:test';
import assert from 'node:assert/strict';
import { xHaberleriniTara, haberSec } from '../scripts/x-haberler.mjs';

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

test('X haberleri yalnız tanımlı haber hesaplarını alır, tekilleştirir ve gönderi numarasına göre sıralar', () => {
  const medya = { ad:'X · AA', handle:'AAcanli', grup:'haber' };
  const kurum = { ad:'X · Kurum', handle:'kurum' };
  const ilk = { source:medya.ad, url:'https://x.com/AACanli/status/2135031168554652060', date:'2026-12-21' };
  const son = { ...ilk, url:'https://x.com/AACanli/status/2135031168554652061' };
  const baska = { ...ilk, url:'https://x.com/kurum/status/2135031168554652062' };
  assert.deepEqual(haberSec([ilk,son,ilk,baska,{...baska,source:kurum.ad}], [medya,kurum], '2026-12-20'), [son,ilk]);
  assert.deepEqual(haberSec([ilk], [medya], '2026-12-22'), []);
});

test('Daha penceresi için X metni 700 karakterde kesilmez', async t => {
  const id='2132044588051206404';
  const text='Uzun gönderi. '.repeat(100)+'Son satır.';
  t.mock.method(globalThis,'fetch',async ()=> Response.json({tweet:{
    id,text,author:{screen_name:'test'},created_timestamp:1780000000
  }}));
  const sonuc=await xHaberleriniTara({feedUrl:'',kaynaklar:[{handle:'test',durumIds:[id]}]});
  assert.equal(sonuc.haberler[0]?.summary,text);
});
