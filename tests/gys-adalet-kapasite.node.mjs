import {test} from 'node:test';
import assert from 'node:assert/strict';
import {kapasite} from '../scripts/gys-adalet-kapasite.mjs';

const q={dogru:['a'],yanlis:['b','c','d','e']};
const bank=new Map([['1',q],['2',q],['3',{...q,pasif:true}],['4',{...q,dogru:['a','b']}]]);
const p={target:2,units:[['A','',1,0],['B','',1,1]]};
test('Paylaşılan kimliği alternatifi olmayan derse bırakır',()=>{
  assert.deepEqual(kapasite(p,[['1','2'],['1']],bank),{adet:2,eksikler:[]});
});
test('Aynı kimliği iki defa, pasif veya çift cevaplı soruyu hiç saymaz',()=>{
  assert.equal(kapasite(p,[['1','3'],['1','4']],bank).adet,1);
});
test('Eksik kota veya tutarsız toplamda kapasite tahmin etmez',()=>{
  assert.equal(kapasite({...p,target:3},[],bank),null);
  assert.equal(kapasite({...p,units:[['A','',null,0]]},[],bank),null);
});
