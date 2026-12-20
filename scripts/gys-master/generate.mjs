import {openAntigravityCli} from '../../../denetim-merkezi/src/pilot/antigravity-cli.mjs';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
const cli=openAntigravityCli(fileURLToPath(new URL('../../../denetim-merkezi/.dot-pilot/',import.meta.url)));
const model='gemini-4-hydrogen-low';
const report=await cli.probe();
if(report.status!=='CONNECTED'|| !report.models.includes(model)||
   ![report.quota?.weeklyRemainingPct,report.quota?.fiveHourRemainingPct].every(x=>Number.isFinite(x)&&x>=5)){
  console.log(JSON.stringify({status:'PROVIDER_UNAVAILABLE'}));
  process.exit(0);
}
if(process.argv.includes('--check-only')){
  console.log(JSON.stringify({status:'CONNECTED'}));
  process.exit(0);
}
const rule=readFileSync(0,'utf8');
const properties={question:{type:'string'},correct:{type:'string'},wrong:{type:'array',items:{type:'string'}},explanation:{type:'string'}};
const result=await cli.runStructured({prompt:'Yalnız aşağıdaki 657 sayılı Kanun hükmünden kısa özgün Türkçe vaka sorusu yaz. question alanı soru işaretiyle biten tam vaka ve soru cümlesi olsun. correct alanına doğru cevabın tam metnini, wrong dizisine dört denk yanlış cevabın tam metinlerini yaz. Harf veya seçenek etiketi kullanma. explanation alanında eğitici gerekçe ver. Metni alıntılama. Araç kullanma. '+rule,
 schema:{type:'object',properties,required:Object.keys(properties),additionalProperties:false},preferredModel:model});
if(result.selectedModel!==model || result.status!=='PASSED')throw Error('model or quota unavailable');
console.log(JSON.stringify(result));
