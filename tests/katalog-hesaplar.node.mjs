import assert from 'node:assert/strict';
import test from 'node:test';
import { katalogGruplari, katalogHesaplari } from '../src/lib/katalog-hesaplar/index.ts';
import { krediPlani, kartFaizi } from '../src/lib/katalog-hesaplar/finans.ts';
import { issizlikOdenegi } from '../src/lib/katalog-hesaplar/muhasebe.ts';
import { agirlikliOrtalama } from '../src/lib/katalog-hesaplar/egitim.ts';
import { ortakBolen, siraliSecim } from '../src/lib/katalog-hesaplar/matematik.ts';
import { sinavOlcegi } from '../src/lib/katalog-hesaplar/sinav.ts';
import araclar from '../src/data/araclar.json' with { type:'json' };
import sayaclar from '../services/oneriler/arac-sayaclari.json' with { type:'json' };

const hesapla=(id,v)=>katalogHesaplari.find(a=>a.id===id).hesapla(v);

test('Yeni hesapların ayrı yolu, rehberi ve kullanım anahtarı vardır', () => {
  assert.deepEqual(katalogGruplari.map(g=>g.araclar.length),[3,5,7,9,12,3,2]);
  assert.equal(new Set(katalogHesaplari.map(a=>a.id)).size,41);
  for(const a of katalogHesaplari) {
    const path='/hesaplamalar/'+a.id+'/';
    assert.equal(araclar.araclar.filter(x=>x.id===a.id&&x.path===path).length,1);
    assert.equal(sayaclar.filter(x=>x.anahtar===a.id&&x.yol===path).length,1);
    assert.ok(a.yontem&&a.ornek&&a.alanlar.length);
  }
});

test('Geometri, tümleyen alanlar ve büyük tam sayılar', () => {
  assert.equal(hesapla('dikdortgen-cevre-alan',{a:'3',b:'4'}).ana,'12 birim²');
  assert.equal(ortakBolen(48n,18n),6n);
  assert.equal(siraliSecim(30,30),265252859812191058636308480000000n);
  assert.throws(()=>siraliSecim(5,6),RangeError);
  assert.equal(hesapla('okek',{a:'12',b:'18'}).ana,'36');
  assert.throws(()=>hesapla('logaritma',{a:'100',b:'1'}),RangeError);
});

test('Ay Yeni Yılı Çin burcunu değiştirir', () => {
  assert.equal(hesapla('cin-burcu',{dogum:'2024-02-09'}).ana,'Tavşan');
  assert.equal(hesapla('cin-burcu',{dogum:'2024-02-10'}).ana,'Ejderha');
  assert.equal(hesapla('doga-burcu',{dogum:'2024-01-01'}).ana,'Kaz');
});

test('Ağırlıklı ortalamada ondalık ayraç, takdir eşiği ve OBP tabanı', () => {
  assert.deepEqual(agirlikliOrtalama('4,00 3\n2.00 2',4),{ortalama:3.2,agirlik:5});
  assert.throws(()=>agirlikliOrtalama('4 0',4),RangeError);
  assert.equal(hesapla('takdir-tesekkur',{basarili:'evet',davranis:'100',ortalama:'84.99'}).ana,'Teşekkür');
  assert.equal(hesapla('takdir-tesekkur',{basarili:'evet',davranis:'100',ortalama:'85.00'}).ana,'Takdir');
  assert.equal(hesapla('obp',{not:'43'}).ana,'250 OBP');
});

test('ÖSYM ölçeği ve DGS ham puan sınırı korur', () => {
  assert.equal(sinavOlcegi(54,50,8,78),70);
  assert.equal(sinavOlcegi(78,50,8,78),100);
  assert.throws(()=>sinavOlcegi(78,75,10,78),RangeError);
  const dgs={sayNet:'12',sozNet:'1',say:'50',soz:'50',not:'80',obp:'.6'};
  assert.equal(hesapla('dgs-puani',dgs).ana,'218,4 DGS-EA');
  assert.equal(hesapla('dgs-puani',{...dgs,obp:'.45'}).ana,'208,8 DGS-EA');
  assert.throws(()=>hesapla('dgs-puani',{...dgs,sozNet:'.75'}),RangeError);
  assert.equal(hesapla('yds-puani',{dogru:'64'}).ana,'80 puan');
});

test('Kredi planında faiz, vergi ve anapara kalemleri tutarlı', () => {
  const p=krediPlani(12000,0,12);
  assert.equal(p.taksit,1000);
  assert.equal(p.toplam,12000);
  const q=krediPlani(12000,3,24,30);
  const pay=q.plan.reduce((s,r)=>s+r.anapara,0);
  assert.ok(Math.abs(pay-12000)<1e-8);
  assert.equal(q.plan.at(-1).kalan,0);
  assert.equal(q.plan[0].faiz,360);
  assert.equal(q.plan[0].vergi,108);
});

test('Gecikme faizi, tarife geçişi ve işsizlik tavanı doğru kalemi kullanır', () => {
  const kart=kartFaizi(10000,2000,1500,3,4,20,15,30);
  assert.deepEqual(kart,{kalan:8500,akdiFaiz:160,gecikmeFaizi:10,gecikmeMatrahi:500,ek:51,toplam:221});
  const ortak={onceki:'0',matrah:'1500000',yil:'2027'};
  assert.notEqual(hesapla('gelir-vergisi',{...ortak,tur:'ucret'}).ana,hesapla('gelir-vergisi',{...ortak,tur:'diger'}).ana);
  assert.match(hesapla('gelir-vergisi',{yil:'2026',tur:'ucret',onceki:'180000',matrah:'20000'}).ana,/3\.500,00/);
  assert.equal(issizlikOdenegi(500000,120,33030).brut,26424);
  assert.deepEqual(issizlikOdenegi(33030*4,120,33030),{brut:13212,damga:100.28,net:13111.72});
  assert.deepEqual(issizlikOdenegi(42965.88*4,120,42965.88),{brut:17186.35,damga:130.44,net:17055.91});
});
