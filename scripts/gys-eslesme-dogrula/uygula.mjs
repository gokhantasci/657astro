import fs from 'node:fs';
const F='src/data/gys-sorular-kamusinav-resmi-eslesme.json';
const d=JSON.parse(fs.readFileSync(F,'utf8'));
const by=new Map(d.map(x=>[x.id,x]));
const eski=/Çevre ve Şehircilik Bakanlığ|Devlet Personel Başkanlığ|Bilim,? Sanayi ve Teknoloji Bakanlığ|Devlet İstatistik Enstitüsü|Çalışma, Sosyal Hizmetler ve Aile|Bayındırlık ve İskân Bakanlığ|Sağlık ve Sosyal Yardım Bakanlığ/;
let a=0,p=0,dem=0;
for(let i=1;i<=4;i++){
  const c=JSON.parse(fs.readFileSync(`scripts/gys-eslesme-dogrula/cikti-${i}.json`,'utf8'));
  for(const k of c){
    const r=by.get(k.id); if(!r){console.log('yok',k.id);continue;}
    if(k.duzeltme) Object.assign(r,k.duzeltme);
    let karar=k.karar;
    const metin=JSON.stringify([r.soru,r.dogru,r.yanlis]);
    if(karar==='aktif' && eski.test(metin)){karar='pasif';k.neden='güncelliği şüpheli kurum adı (otomatik demote)';dem++;}
    if(karar==='aktif'){r.pasif=false;delete r.pasifNeden;r.guven=88;a++;}
    else{r.pasif=true;r.pasifNeden='guven-esigi-altinda: '+(k.neden||'doğrulanamadı');p++;}
  }
}
fs.writeFileSync(F,JSON.stringify(d,null,2)+'\n');
console.log({aktif:a,pasif:p,demote:dem});
