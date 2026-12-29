import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
const root=resolve(process.argv[2]);
const server=createServer(async(req,res)=>{
  const name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const file=resolve(root,'.'+name+(name.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+sep)) return res.writeHead(403).end();
  try {
    const data=await readFile(file);
    res.setHeader('Content-Type',({'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.html':'text/html; charset=utf-8'})[extname(file)]||'application/octet-stream');
    res.end(data);
  }catch{res.writeHead(404).end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const local='http://127.0.0.1:'+server.address().port;
try{
for(const [engine,name,opts] of [[chromium,'Chromium',{}],[webkit,'WebKit',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]){
  const browser=await engine.launch({});
  try{
    for(const n of [21,22]){
      const p=await browser.newPage(opts);
      p.setDefaultTimeout(18000);
      await p.route('**/*',route=>route.request().url().startsWith(local+'/')&&route.request().method()==='GET'?route.continue():route.abort());
      await p.clock.install();
      await p.goto(local+'/on-parmak-app/sinav/?grup=pgm-2026&metin=1&sure=180&mod=imlasiz&klavye=f&baslat=1');
      const dialog=p.locator('[data-op-tamekran-onay]');
      await dialog.locator('input[value=sinav]').check();
      await dialog.locator('[data-op-sinav-tamekran-sec]').selectOption('0');
      await dialog.locator('[data-op-ortam-ses-sec]').selectOption('0');
      await dialog.locator('[data-op-modal-sinav-btn]').click();
      await p.locator('[data-op-perde]').waitFor({state:'hidden'});
      const words=await p.locator('[data-op-hedef] .op-w').allTextContents();
      const input=p.locator('[data-op-giris]');
      const typed=words.slice(0,35).concat(words.slice(35+n,90+n));
      assert.equal(typed.length,90);
      await input.click();
      for (const word of typed) await p.keyboard.insertText(word+' ');
      await p.clock.fastForward(182000);
      await p.locator('[data-op-sonuc]').waitFor({state:'visible'});
      const s=await p.evaluate(()=>JSON.parse(localStorage.getItem('657:onparmak:gecmis'))[0]);
      console.log(JSON.stringify({name,n,net:s.net,wrong:s.hatali,skip:s.atlanan,pass:s.basarili}));
      assert.equal(s.atlanan,n); assert.equal(s.net,90); assert.equal(s.basarili,n===21);
      await p.close();
    }
  }finally{await browser.close()}
}
}finally{server.close()}
