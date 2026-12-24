import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';

const dir='public/dosyalar/uygulamalar/';
const read=path=>readFileSync(path,'utf8').replace(/^\uFEFF/,'');
const json=path=>JSON.parse(read(path));
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
const catalog=json('src/data/dosyalar.json');
const file='udf-belge-studyosu.exe';
const card=catalog.find(item=>item.dosya===file);
const hub=json(dir+'manifest.json');
const meta=json(dir+'udf-belge-studyosu-version.json');
const mac=json('src/data/udf-macos.json');

test('UDF kartı, Başlat, güncelleme ve tek EXE aynı paketi gösterir',()=>{
  const item=hub.apps.find(item=>item.id===card.id);
  // EXE'yi sunucu dağıtır, depodaki kopya eski kalır; burada kart, Başlat ve sürüm dosyası karşılaştırılır.
  const {sha256:sha,bytes:size}=meta;
  assert.match(sha,/^[0-9a-f]{64}$/);
  assert.equal(item.fileName,file);
  assert.ok(card.baslik.includes('(v'+meta.version+')'));
  assert.equal(item.version,meta.version);
  for(const value of [card.sha256,item.sha256])assert.equal(value,sha);
  for(const value of [card.boyut,item.bytes])assert.equal(value,size);
  for(const href of [card.indirme,item.url,meta.downloadUrl]){
    const url=new URL(href);
    assert.equal(url.origin+url.pathname,'https://657.com.tr/dosyalar/uygulamalar/'+file);
    assert.equal(url.searchParams.get('v'),meta.version);
  }
  assert.equal(new URL(item.url).searchParams.get('kaynak'),'657-baslat');
});
test('Ziyaretçiye yönelik uygulama açıklamaları iç etiket taşımaz',()=>{
  for(const data of [catalog,hub,meta,json(dir+'657-baslat-version.json'),json(dir+'staj-defteri-version.json')])
    assert.doesNotMatch(JSON.stringify(data),/\bCAS\b/);
});
test('Mac paketleri mimari, sürüm ve özetle ayrılır',()=>{
  // Onaysız paket sitede gösterilmez (UdfSurum.astro); sürüm eşliği yalnız yayımlanan paket için aranır.
  if(mac.approved)assert.equal(mac.version,meta.version);
  assert.deepEqual(mac.packages.map(p=>p.arch).sort(),['arm64','x64']);
  for(const p of mac.packages){
    assert.equal(p.file,'UdfBelgeStudyosu-'+mac.version+'-macOS-'+p.arch+'.zip');
    assert.match(p.sha256,/^[a-f0-9]{64}$/);
    const path='.astro/udf-macos/'+p.file;
    if(existsSync(path)){
      assert.equal(hash(path),p.sha256);
      assert.equal(readFileSync(path).length,p.bytes);
    }
  }
});
