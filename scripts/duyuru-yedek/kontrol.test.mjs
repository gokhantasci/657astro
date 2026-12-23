import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {gerekli,summary,validate,save} from './kontrol.mjs';
const names=['duyuru-ozeti','haber-akisi','haberler','personel-kaynaklari'];
const initial=names.map(n=>JSON.parse(readFileSync(new URL('./temel/'+n+'.json',import.meta.url))));
const s=initial[0],t=Date.parse(s.kontrolTarihi),min=60000;
test('Gerçek başlangıç listesi 297 kaynak ve 203 kurum',()=>{
 assert.equal(validate(initial).toplam,297);
 assert.equal(initial[3].kurumlar.length,203);
});
test('45 dakika gecikme sınırı ve yerel çoğaltma engeli',()=>{
 assert(!gerekli(s,null,t+45*min-1));
 assert(gerekli(s,null,t+45*min));
 assert(!gerekli(null,s,t+30*min-1));
 assert(gerekli(null,s,t+30*min));
 assert(gerekli(null,null,t));
});
test('283/297 geçer, 282/297 korunur',()=>{
 assert(summary({...s,adet:283}));
 assert.throws(()=>summary({...s,adet:282}));
 assert.throws(()=>summary({...s,adet:297,toplam:295}));
 assert.throws(()=>summary({...s,uygun:false}));
});
test('Eksik veya ileri tarih ve eski kopya reddedilir',()=>{
 assert.throws(()=>summary({...s,kontrolTarihi:'geçersiz'}));
 assert.throws(()=>summary(s,t-2*min));
 assert.throws(()=>validate(initial,initial));
});
for(const [name,fn]of Object.entries({
 'İlk beş uyuşmazlığı':([x])=>x.haberler.reverse(),
 'Arşiv değişti':([,x])=>x.haberler.pop(),
 'Katalog eksik':([,,,x])=>x.kurumlar.pop(),
 'Ölçüm zamanı tutarsız':([,x])=>x.kontrolTarihi='',
 'Başarı sayacı şişmiş':([x])=>x.adet++,
 'Tekil kayıt kaybı':([,a,h])=>{a.haberler[12]=a.haberler[13];h[12]=h[13]},
 'Kaynak düşüşü':([,a])=>a.kaynaklar.splice(0,8),
 'Resmî alan adı taklidi':([,a,h])=>{a.haberler[12].url=h[12].url='https://adalet.gov.tr.example.org/ilan'},
 'Yanıltıcı kullanıcı bilgisi':([,a,h])=>{a.haberler[12].url=h[12].url='https://fake@adalet.gov.tr/ilan'}
})){
 test(name,()=>{const copy=structuredClone(initial);fn(copy);assert.throws(()=>validate(copy))});
}
test('Daha yeni canlı veri ve kesik paket son sağlam adayı değiştirmez',()=>{
 const dir=mkdtempSync(join(tmpdir(),'k1157-'));
 const src=new URL('./temel/',import.meta.url);
 const input=fileURLToPath(src);
 const prior=structuredClone(initial);prior[0].kontrolTarihi=new Date(t-min).toISOString();
 const state=join(dir,'aday.json');
 assert.equal(save(dir,input,prior,null,s).durum,'CANLI_DAHA_YENI');
 assert(!existsSync(state));
 const first=save(dir,input,prior,null,null);
 assert.equal(first.slot,1);
 const bytes=readFileSync(state);
 writeFileSync(join(dir,'duyuru-ozeti.json'),'{');
 assert.throws(()=>save(dir,dir,prior,1,null));
 assert.deepEqual(readFileSync(state),bytes);
 assert.equal(save(dir,input,prior,null,null).durum,'YEREL_ADAY_GUNCEL');
 assert.deepEqual(readFileSync(state),bytes);
 const newer=structuredClone(initial);
 newer[0].kontrolTarihi=newer[1].kontrolTarihi=new Date(t+1000).toISOString();
 for(const [i,n] of names.entries())writeFileSync(join(dir,n+'.json'),JSON.stringify(newer[i]));
 assert.equal(save(dir,dir,prior,null,null).slot,0);
});
test('X haberleri varken onları düşüren aday reddedilir',()=>{
 const prior=structuredClone(initial);
 prior[0].kontrolTarihi=prior[1].kontrolTarihi=new Date(t-min).toISOString();
 prior[1].xHaberleri=[{url:'https://x.com/a/status/1'}];
 const aday=structuredClone(initial);
 delete aday[1].xHaberleri;
 assert.throws(()=>validate(aday,prior),/X haberleri kayboldu/);
 aday[1].xHaberleri=[];
 assert.throws(()=>validate(aday,prior),/X haberleri kayboldu/);
 aday[1].xHaberleri=prior[1].xHaberleri;
 assert(validate(aday,prior));
});
