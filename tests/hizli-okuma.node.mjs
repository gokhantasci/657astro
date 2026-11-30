import test from 'node:test';
import assert from 'node:assert/strict';
import { bloklar, kelimeler, karsilastirmaMetni, okumaSonucu } from '../src/lib/hizli-okuma/hesap.ts';
import { okumaKutuphanesi, okumaMetinleri } from '../src/lib/hizli-okuma/metinler.ts';
import { egzersizler, okumaAraclari, okumaCalismalari, okumaSayacAnahtari, okumaYolu } from '../src/lib/hizli-okuma/rehber.ts';
import { sekilBoyutu, takipNoktalari, turSorusu } from '../src/lib/hizli-okuma/egzersiz.ts';
import katalog from '../src/data/araclar.json' with { type:'json' };
import sayaçlar from '../services/oneriler/arac-sayaclari.json' with { type:'json' };

test('Bütün alıştırmaların yolu ve sayacı birbirinden ayrıdır',()=>{
  assert.equal(egzersizler.length,20);
  assert.equal(okumaCalismalari.length,4);
  assert.equal(new Set(okumaAraclari.map(okumaYolu)).size,24);
  for(const arac of okumaAraclari){
    const path=okumaYolu(arac),id=okumaSayacAnahtari(arac);
    assert.equal(katalog.araclar.filter(x=>x.path===path&&x.id===id).length,1);
    assert.equal(sayaçlar.filter(x=>x.yol===path&&x.anahtar===id).length,1);
  }
});
test('Okuma aracı ham hız, anlama oranı ve düzeltilmiş hızı ayrı hesaplar',()=>{
  assert.deepEqual(okumaSonucu(120,40000,2,3),{saniye:40,hiz:180,anlama:67,etkin:120});
  assert.equal(okumaSonucu(120,40000,0,3).etkin,0);
  assert.deepEqual(bloklar('  ilk  ikinci\n üçüncü dördüncü beşinci ',2),[['ilk','ikinci'],['üçüncü','dördüncü'],['beşinci']]);
  assert.equal(karsilastirmaMetni('  AÇIK  PENCERE '),'açık pencere');
});
test('Kütüphanede iki tema, 12 ayrı metin ve üçer geçerli cevap bulunur',()=>{
  assert.deepEqual(okumaKutuphanesi.map(g=>g.metinler.length),[6,6]);
  assert.equal(new Set(okumaMetinleri.map(x=>x.id)).size,12);
  for(const m of okumaMetinleri){
    assert.ok(kelimeler(m.metin).length>=65);
    assert.equal(m.sorular.length,3);
    for(const s of m.sorular)assert.ok(s.secenekler[s.dogru]);
  }
});
test('Takip yolları ve şekiller sahneye sığar, 13 noktanın konumu ayrıdır',()=>{
  const yollar=egzersizler.filter(x=>x.tur==='takip');
  for(const arac of yollar)for(let i=0;i<26;i++){
    const c=takipNoktalari(arac.kip,i);
    assert.ok(c.length===1||c.length===2);
    for(const [x,y] of c)assert.ok(x>=0&&x<=100&&y>=0&&y<=100);
    assert.ok(sekilBoyutu(i)>=22&&sekilBoyutu(i)<=70);
  }
  const noktalar=Array.from({length:13},(_,i)=>takipNoktalari('on-uc',i)[0].join('|'));
  assert.equal(new Set(noktalar).size,13);
});
test('Eşleştirme ve arama turları yanıtı isteme göre üretir',()=>{
  for(let i=0;i<30;i++){
    const c=turSorusu('benzer',i);
    assert.equal(c.secenekler.filter(x=>x.dogru).length,2);
    for(const {metin,dogru} of c.secenekler){const [a,b]=metin.split(' · ');assert.equal(a!==b,dogru);}
    const p=turSorusu('parite',i);
    assert.equal(p.secenekler.find(x=>x.dogru).metin,Number(p.istem)%2===0?'Çift':'Tek');
    assert.equal(turSorusu('kelime',i).secenekler.filter(x=>x.dogru).length,1);
    assert.ok(turSorusu('metin',i).secenekler.filter(x=>x.dogru).length>=2);
  }
});
