import {parseFineAmount} from './drafts.mjs';
import {headings} from './headings.mjs';
const dateRE = /\b(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})\b/g;
export function valid(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false;
  const d = new Date(s + 'T00:00:00Z');
  return Number.isFinite(+d) && d.toISOString().slice(0,10) === s;
}
function iso(m) { const s = m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'); return valid(s) ? s : null; }
const names = {
  81:'Kasten öldürme', 85:'Taksirle öldürme', 86:'Kasten yaralama', 87:'Neticesi sebebiyle ağırlaşmış yaralama',
  89:'Taksirle yaralama', 106:'Tehdit', 107:'Şantaj', 108:'Cebir', 109:'Kişiyi hürriyetinden yoksun kılma',
  116:'Konut dokunulmazlığının ihlali', 123:'Kişilerin huzur ve sükûnunu bozma', 125:'Hakaret',
  141:'Hırsızlık', 142:'Nitelikli hırsızlık', 148:'Yağma', 149:'Nitelikli yağma',
  151:'Mala zarar verme', 155:'Güveni kötüye kullanma', 157:'Dolandırıcılık', 158:'Nitelikli dolandırıcılık',
  165:'Suç eşyasının satın alınması veya kabul edilmesi', 179:'Trafik güvenliğini tehlikeye sokma',
  180:'Trafik güvenliğini taksirle tehlikeye sokma', 188:'Uyuşturucu veya uyarıcı madde imal ve ticareti',
  190:'Uyuşturucu veya uyarıcı madde kullanılmasını kolaylaştırma', 191:'Kullanmak için uyuşturucu veya uyarıcı madde satın almak, kabul etmek veya bulundurmak ya da kullanmak',
  204:'Resmî belgede sahtecilik', 206:'Resmî belgenin düzenlenmesinde yalan beyan', 207:'Özel belgede sahtecilik',
  265:'Görevi yaptırmamak için direnme', 267:'İftira', 281:'Suç delillerini yok etme, gizleme veya değiştirme',
};
export function articleLabel(law,tokens) {
  const codes=Array.isArray(tokens)?tokens:String(tokens||'').trim().split(/\s+/);
  const entries=codes.map(code=>({code,n:code.split('/')[0]}));
  const dataset=headings[law]?.articles;
  if(law==='5237'){
    const classic=entries.find(x=>names[x.n]&&!dataset?.[x.n]?.repealed);
    if(classic)return {code:classic.code,title:names[classic.n],kind:'offense'};
    const special=entries.find(x=>Number(x.n)>=76&&Number(x.n)<=343&&dataset?.[x.n]?.title&&!dataset[x.n].repealed);
    if(special)return {code:special.code,title:dataset[special.n].title,kind:'heading'};
  }
  const known=entries.find(x=>dataset?.[x.n]?.title);
  if(!known)return {};
  return {code:known.code,title:dataset[known.n].title,kind:dataset[known.n].repealed?'repealed':'heading'};
}
export function offenseTitle(law, articles) { return articleLabel(law,articles).title||''; }
const recordSecrets=new WeakMap();
const typeRE = /^\s*(\d{1,4})[.)]?\s+([CYT])\s*:\s*(.*)$/i;
const labels = /^(?:[-=*_+|\s]+$|ADL[İI]\s+S[İI]C[İI]L|.*K[İI]ML[İI]K|SORGULAMA\s|BELGE\s|[0-9]+\/[0-9]+$|T\.\s*C\.$|ADALET BAKANLIĞI)/iu;
const fold = s=>s.normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/g,'').trim();
const cap = s=>s.toLocaleUpperCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'I');
export function parseText(pages) {
  const result = [];
  let pending = null, section='';
  for (const [i, page] of pages.entries()) {
    for (const line of page.split(/[\r\n]+/).map(fold)) {
      if (!line) continue;
      const head=cap(line).trim();
      if(/^(?:SAYFA(?:\s+(?:NO|NUMARASI))?\s*[:.]?\s*)?\d{1,3}\s*(?:\/|OF)\s*\d{1,3}\s*$|^SAYFA(?:\s+(?:NO|NUMARASI))?\s*[:.]?\s*\d{1,3}$/u.test(head))continue;
      const archiveHeading=/^(?:ADLI )?SICIL ARSIV KAYDI(?:\s*:)?$|^ARSIV KAYDI(?:\s*:)?$/u.test(head);
      const longArchive=/^(?:[A-Z0-9 .’']{0,65}\s+)?(?:ADLI SICIL )?ARSIV KAYDI(?: VARDIR| BULUNMAKTADIR|(?: OLAN)? BILGILERI(?: ASAGIDADIR)?)?\s*[:.]?$/u.test(head)&&!/(?:SICIL VE|YOKTUR|BULUNMAMAKTADIR)/.test(head);
      const sicilHeading=/^ADLI SICIL KAYDI(?:\s*:)?$/u.test(head);
      if(archiveHeading||longArchive||sicilHeading){section=archiveHeading||longArchive?'archive':'sicil';continue}
      // Belgenin kapanış yazıları açık fişi bitirir; sayfa alt/üst bilgisi fişe eklenmez.
      if(/^(?:\+-{3,}|NOT\s*:|DUZENLEYEN )/u.test(head)){if(pending){result.push(pending);pending=null}continue}
      if(/^\d{4}-\d{4}-\d{6,}\s*\/\s*\d{1,2}:\d{2}$/.test(head))continue;
      const m = line.match(typeRE);
      if (m) {
        if (pending) result.push(pending);
        if (result.length>=250) throw new Error('LIMIT');
        pending = { ordinal:result.length+1,page:i+1,kind:m[2].toUpperCase(),sourceOrdinal:Number(m[1]),section,parts:[m[3]] };
      } else if (pending && !labels.test(line) && pending.parts.length < 8 && line.length <= 1200) {
        // Keep continuation only until the existing terminal date/asterisks pattern.
        const last = pending.kind==='T' ? pending.parts.at(-1) : pending.parts.join(' ');
        if (!/\b\d{4}\/\d{1,7}\s+\d{4}\/\d{1,7}\s+(?:\d{1,2}[.\/-]\d{1,2}[.\/-]\d{4}|\*{3,})\s*$/.test(last)) pending.parts.push(line);
      }
    }
  }
  if (pending) result.push(pending);
  const rows = result.map(({ordinal,page,kind,sourceOrdinal,section,parts}) => {
    const compact=(raw)=>raw.replace(/(^[A-Z0-9.\/-]{5,40}\s+|(?:\bH\.|\bA?P\.?|\bTL\s+ADLI\s+P\.?|\bTL)\s+|\b\d{2,4}\/\d{1,7}\s+\d{2,4}\/\d{1,7}\s+)(\d{2})(\d{2})(\d{4})(?=\s|$)/giu,(whole,p,d,m,y)=>valid(y+'-'+m+'-'+d)?p+d+'.'+m+'.'+y:whole);
    const line = compact(parts.join(' ').replace(/\s+/g,' ').replace(/\b(5237\s*SA)\s*;\s*CK\s*:/gi,'$1 ').replace(/(\d{2}\.\d{2}\.\d{4}\s+)CK\s*:/i,'$15237SA ').replace(/\b(\d{2,4}\/\d{1,7})\s*E\.?\s+(\d{2,4}\/\d{1,7})\s*K\.?(?=\s|$)/gi,'$1 $2'));
    const allDates = [...line.matchAll(dateRE)];
    const dates = allDates.map(iso);
    const leading=line.match(/^([A-Z0-9.\/-]{5,40})\s+\d{1,2}[.\/-]\d{1,2}[.\/-]\d{4}\b/iu);
    const sourceId=leading?cap(leading[1]).replace(/[.\/-]/g,''):'';
    const id = sourceId&&/[0-9]/.test(sourceId)?sourceId:'';
    const firstEnd = allDates[0] ? allDates[0].index+allDates[0][0].length : 0;
    const spans = line.slice(firstEnd);
    const law = spans.match(/^\s*(\d{3,5})(?!\d)\s*(?:SAYILI(?:\s+KANUN)?|S\.?\s*[AK]\.?|T?C\.?\s*K\.?)\s*[:;]?\s*([^.;]{1,150})/iu)||spans.match(/^\s*(5237)\s+(?=\d{1,3}(?:\/|\s))([^.;]{1,150})/u);
    const tokens = law ? (law[2].trim().match(/^(?:\d{1,3}(?:\/[0-9A-Za-zÇĞİÖŞÜçğıöşü,-]+)?\s*){1,16}/)?.[0].trim() || '').split(/\s+/).filter(Boolean) : [];
    const prevTitle = offenseTitle(law?.[1], tokens);
    const caseMatches = [...line.matchAll(/\b\d{4}\/\d{1,7}\b/g)];
    let cases='', court='', courtRaw='', judgement=null, finality=null;
    const end = line.match(/\b(\d{2,4}\/\d{1,7})\s+((?:\d{2,4}\/)?\d{1,7})\s+(\d{1,2}[.\/-]\d{1,2}[.\/-]\d{4}|\*{3,})\s*$/);
    if (end && allDates.length >= 2) {
      // Keep short years for linking only; do not guess century or pre-fill draft reference.
      cases=end[1]+' '+end[2];
      const mid = allDates.filter(x=>x.index>firstEnd && x.index<end.index);
      if (mid.length===1) judgement=iso(mid[0]);
      if (judgement && dates.length===3) finality=dates[2];
      if (mid.length===1) {
        const text = line.slice(firstEnd,mid[0].index).replace(/\s+\d[\d.,]*\s*(?:TL\s+ADL[İI]\s+P(?:ARA)?|A?P|TL)\s*\.?\s*$/iu,'');
        const cm = text.match(/([\p{L}\d\s]{1,70})\s*;\s*([\p{L}\d\s.]{1,90})/u);
        // Yer adının önüne önceki madde numarası ("62/1"in "1"i) ya da karar türü, mahkemenin
        // ardına da kanun kısaltması ("CMK;231/8") karışmamalı.
        const yer=cm ? cm[1].trim().replace(/^.*(?:BIRAKILMASI|ERTELENMES[Iİ]|GER[Iİ] ALINMASI)\s+/iu,'').replace(/^(?:(?:\d+|SK|SA|SAYILI KANUN)(?=\s)\s*)+/iu,'') : '';
        const mahkeme=cm ? cm[2].split(/\s+\d+\s*[YAG](?=\d|\s|$)|\s+(?:CMU?K|TCK)(?=\s|$)/iu)[0].trim() : '';
        courtRaw=cm ? yer+';'+mahkeme : '';
        court=cm ? cap(courtRaw).replace(/\s+/g,' ') : '';
      }
    }
    // Use final sanction marker to infer candidate duration only, not final legal metadata.
    const sanc = line.match(/(?:^|\s)((?:\d+\s*[YAG]\s*){1,3})\s*H\s*\./iu);
    const durations = { years:0,months:0,days:0 };
    if (sanc) for (const [,n,u] of sanc[1].matchAll(/(\d+)\s*([YAG])/gi)) durations[{Y:'years',A:'months',G:'days'}[u.toUpperCase()]]=Number(n);
    const upper=cap(line);
    if(court)court=court.replace(/\bASLCM\b/g,'ASLIYE CEZA MAHKEMESI').replace(/\bACM\b/g,'AGIR CEZA MAHKEMESI').replace(/\bSCM\b/g,'SULH CEZA MAHKEMESI');
    const fineAmount=upper.match(/(?:^|\s)(\d[\d.,]*)\s*(?:TL\s+ADLI\s+P(?:ARA)?|A?P|TL)\s*\.?\s*(?=\d{1,2}[.\/-]\d{1,2}[.\/-]\d{4}\b)/)?.[1]||'';
    const fineMark = /\bADLI PARA\b|(?:^|\s)\d[\d.,]*\s*(?:TL\s+ADLI\s+P(?:ARA)?|A?P|TL)\s*\.?\s*(?=\d{1,2}[.\/-]\d{1,2}[.\/-]\d{4}\b)/.test(upper);
    const penalty = kind==='C' ? sanc&&!fineMark ? 'prison' : !sanc&&fineMark ? 'fine' : '' : '';
    const hagb = kind==='T' && /HUKMUN\s+ACIKLANMASININ\s+GERI\s+BIRAKILMASI|\bHAGB\b/.test(upper);
    const hagbHint=kind==='T'&&!hagb&&/\bCMU?K\s*[:;]?\s*231\s*\/\s*8\b/.test(upper);
    const special191=hagb&&/\b191\s*\/\s*8\b/.test(upper);
    const noticeType = kind==='T' ? (hagb ? (special191?'hagb191':'hagb') : /KAMU DAVASININ ACILMASININ ERTELENMESI/.test(upper) ? (/\b191(?:\/\d+)?\b/.test(upper)?'tck191':'cmk171') : /HAPIS CEZASININ ERTELENMESI/.test(upper)?'tck51':'') : '';
    const ksM=upper.match(/KOSULLU SALIVERILME\s+(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/);
    const ks=ksM?iso(ksM)||'':'', geriAlma=/SALIVERILMENIN GERI ALINMASI/.test(upper);
    return {ks,geriAlma,ordinal,page,kind,sourceOrdinal,sourceId:id,fineAmount,section,noticeType,hagbHint,law:law?.[1]||'',articles:tokens.slice(0,16),title:prevTitle,first:dates[0]||'',judgement:judgement||'',last:finality||'',dates:dates.filter(Boolean),cases,court,courtRaw,satir:parts.join(' ').replace(/\s+/g,' '),caseCount:caseMatches.length,penalty,hagb,durations};
  });
  for (const row of rows) {
    const same = other=>row.cases && other.cases===row.cases && row.court && other.court===row.court && (/^\d{4}\//.test(row.cases)||(!!row.first&&row.first===other.first&&!!row.judgement&&row.judgement===other.judgement));
    if (row.kind==='C') {
      const siblings=rows.filter(x=>x.kind==='C'&&same(x));
      const execs=rows.filter(x=>x.kind==='Y'&&same(x));
      row.relatedY=siblings.length===1 && execs.length===1 ? execs[0].ordinal : null;
      row.relatedT=rows.filter(x=>x.kind==='T'&&same(x)).map(x=>x.ordinal);
      row.reviewLink=rows.some(x=>x.kind!=='C' && row.cases && x.cases===row.cases);
    }
  }
  // Matching material never leaves working memory; do not expose it to UI or serialization.
  return rows.map(({satir,courtRaw,cases,court,caseCount,sourceId,fineAmount,...r})=>{
    const signature=JSON.stringify([r.kind,court,cases,r.law,r.articles,r.dates,r.penalty,r.durations,fineAmount,r.hagb,r.noticeType]);
    const evidence=!!(r.first && cases && court && (r.kind==='T'||r.law&&r.articles.length));
    recordSecrets.set(r,{sourceId,signature,evidence,cases,court,courtRaw,satir,fineAmount});
    return r;
  });
}
// Mahkeme ve dosya numaraları yalnız kullanıcının kendi ekranında gösterilir.
export function recordRef(row){
  const s=recordSecrets.get(row);
  const [esas='',karar='']=(s?.cases||'').split(' ');
  return {court:(s?.court||'').replace(/;/g,' '),courtRaw:s?.courtRaw||'',satir:s?.satir||'',esas,karar,fineAmount:s?.fineAmount||''};
}
export function compareReadRecord(a,b){
  const x=recordSecrets.get(a),y=recordSecrets.get(b);
  if(!x?.sourceId||!y?.sourceId||a.kind!==b.kind||x.sourceId!==y.sourceId)return '';
  if(x.signature===y.signature&&x.evidence&&y.evidence)return 'same';
  if(x.signature!==y.signature)return 'conflict';
  return '';
}
export function possibleDraftRef(row){
  const s=recordSecrets.get(row);
  if(!s?.court||!s.cases||!/^(?:19|20)\d{2}\/\d+ (?:19|20)\d{2}\/\d+$/.test(s.cases)||row.ocr&&(!(row.ocr.confidence>=85)||row.ocr.low))return null;
  const court=s.court.trim();
  if(!/^[\p{L}\d .;()’'\-]{8,100}$/u.test(court)||!/(?:MAHKEMESI|CEZA DAIRESI)$/.test(court)||/BIRAKILMASI|ERTELENMESI|\bCMK\b|TCK/.test(court))return null;
  const [esas,karar]=s.cases.split(' ');
  return {court:court.replace(/;/g,' '),esas,karar};
}
export function provisionalPrior(prior,act){
  const review=(reason,next='')=>({level:'review',provisional:true,reason,next});
  if(!valid(act.date))return review('Ön tarama için yeni fiilin suç tarihini girin.');
  if(prior.conflict&&!prior.conflictReviewed)return review('Aynı fiş kimliği için çelişkili okumalar var; iki satır da korundu. İlâmdan ayırın.','Çelişkili ilâm bilgileri');
  if(!valid(prior.first)||!valid(prior.finality))return review('Geçerli önceki suç ve kesinleşme tarihi olmadan sırayı doğrulayamayız.','Önceki suç ve kesinleşme tarihleri');
  if(prior.first>prior.finality)return review('Okunan tarihler çelişiyor.','Önceki suç ve kesinleşme tarihleri');
  if(prior.finality>act.date||prior.first>act.date)return {level:'no',provisional:true,reason:'Okunan tarihe göre önceki kesinleşme ya da fiil, yeni fiilden sonra. Bu tarih ilâmdan doğrulanmalı.'};
  if(prior.finality===act.date||prior.first===act.date)return review('Aynı gün; olay sırası tarih etiketinden çıkarılamaz.','Kesinleşme ve fiilin saat sırası');
  const next=prior.age===''||act.age===''||!act.age?'Suç tarihlerindeki 18 yaş durumu':!prior.nature||!act.nature?'Her iki fiilin kast/taksir niteliği':prior.penalty==='fine'&&!prior.fineBasis?'Para cezasının doğrudan veya çevrilmiş oluşu':prior.penalty==='fine'&&!prior.fineUnappealable?'Para cezasının kanun yolu durumu':!prior.execution?'Tam infaz durumu/tarihi':'İlâmın güncel durumu ve doğrulaması';
  return {...review('Tarihe göre ön inceleme adayı: olası kesinleşme yeni fiilden önce. Bu sıralama tek başına yeterli değildir.',next),dateCandidate:true};
}
function afterYears(s,n) {
  const [y,m,d]=s.split('-').map(Number);
  const ny=y+n;
  const last=new Date(Date.UTC(ny,m,0)).getUTCDate();
  const day=Math.min(d,last);
  return {value:[ny,String(m).padStart(2,'0'),String(day).padStart(2,'0')].join('-'),clamped:day!==d};
}
// Thresholds are screening prompts, not legal findings. Use the judgment date.
export function fineAppealScreen(p){
 const d=p.judgement, amount=parseFineAmount(p.fineAmount), b=p.fineBasis;
 if(!valid(d))return {level:'review',reason:'Para cezasının hüküm tarihi eksik. Kesinleşme tarihi eşik tarihi değildir.'};
 if(p.finality&&valid(p.finality)&&d>p.finality)return {level:'review',reason:'Hüküm ve kesinleşme tarihi sırası çelişkili; ilâmı inceleyin.'};
 if(d<'2004-07-21'||p.fineSpecial==='yes'||p.displayLaw==='765'||(p.first&&p.first<'2005-06-01'&&b==='converted'))
   return {level:'review',reason:'Eski 765/647, kanun yolu veya yeniden hüküm istisnası: ilâm ve uygulanacak usul ayrıca incelenmeli.'};
 const threshold=d<'2010-10-07'?(d<'2005-06-01'&&b==='converted'?0:2000):d<'2011-04-14'?0:b==='converted'?0:d<'2024-06-01'?3000:15000;
 const source=d<'2010-10-07'?'1412 CMUK m.305 ve 5219':d<'2011-04-14'?'AYM E.2006/65, K.2009/114':d<'2016-07-20'?'6217 ve 5320 geçici m.2':d<'2024-06-01'?'CMK m.272/3 ve 7242':'CMK m.272/3 ve 7499';
 const below=threshold>0&&amount!==null&&amount<=threshold*100;
 const prompt=threshold>0?source+' · dönemsel '+threshold+' TL eşiği (dâhil). İlâmdaki kanun yolunu doğrulayın.':source+' · bu ceza türü için bu tabloda parasal kesinlik eşiği yok. Başka usul nedeni varsa ayrıca inceleyin.';
 if(threshold>0&&amount===null)return {level:'review',reason:'Doğrulanmış ceza tutarı eksik. '+prompt};
 if(p.fineUnappealable==='actual-appeal'||(p.fineUnappealable==='no'&&below)||(p.fineUnappealable==='yes'&&!below))return {level:'review',reason:'Kanun yolu bilgisi ile dönemsel kural çelişkili veya fiilî kanun yolu başvurusu/kararı var. '+prompt};
 if(p.fineUnappealable==='yes'&&below)return {level:'no',reason:'İlâmdan kanunen kesin olduğu doğrulanan para cezası tekerrüre esas olmaz. '+source+'.'};
 if(p.fineUnappealable==='no'&&p.fineSpecial==='no')return {level:'continue',reason:prompt};
 if(p.fineUnappealable==='no')return {level:'review',reason:'Eski usul, yeniden hüküm veya birden fazla yaptırım ihtimalini ilâmdan doğrulayın. '+prompt};
 return {level:'review',reason:prompt+' Başvuru yapılmamış olması kanunen kesin olduğu anlamına gelmez.'};
}
export const natureClass=n=>({intentional:'intentional',possibleIntent:'intentional',negligent:'negligent',consciousNegligence:'negligent',military:'military'})[n]||'';
export function militaryRegime(code,article,militaryPerson){
 if(String(code)!=='1632'||militaryPerson!=='yes')return 'review';
 return [60,62,65,66,67,68,70,79,81,82,85,87,88,89,90,91,97,98,100,101,102,136].includes(Number(article))?'solely-military':'not-verified-solely-military';
}
export function drug191NeedsReview(p){
 return String(p.displayLaw)==='5237'&&/(?:^|\s)191(?:[/,\s]|$)/.test(p.displayArticles||'')&&(!valid(p.judgement)||p.first<'2014-06-28'||p.judgement<'2014-06-28')&&p.adapt191!=='yes';
}
export function evaluate(prior,newOffense) {
  const no = reason => ({level:'no',reason});
  const wait = reason => ({level:'review',reason});
  const marker=prior.recStatus==='applied58-6-7';
  const documented=prior.predicateDocumented!==false&&(prior.chainVerified==='yes'||prior.predicateDocumented===true);
  const yes = (reason,end='')=>({level:'possible',reason,end,secondReview:marker&&documented,secondEvidenceMissing:marker&&!documented});
  if (prior.kind!=='C') return no(prior.hagb?'HAGB kaydı tek başına kesin mahkûmiyet değildir.':'Y/T fişi bağımsız mahkûmiyet değildir.');
  if (prior.conflict&&!prior.conflictReviewed)return wait('Aynı fişin çelişkili okumasını ilâmdan çözmeden değerlendirme yapılamaz.');
  if (!prior.confirmed) return wait('Önce ilâm, infaz bilgisi ve varsa Y/T ilişkisini belgeyle doğrulayın.');
  if (prior.status==='not-conviction') return no('Kontrol edilen kayıt geçerli kesin mahkûmiyet değil.');
  if (prior.status!=='valid') return wait('İlâmın hukuki durumu ve varsa tâli kararın etkisi doğrulanmalı.');
  const {first,finality,executed}=prior;
  const next=newOffense.date;
  if (![first,finality,next].every(valid)) return wait('Önceki suç ve kesinleşme ile yeni suç tarihleri gerekli.');
  if (first<'2005-06-01'||next<'2005-06-01'||prior.displayLaw==='765') return wait('Eski kanun ve lehe kanun karşılaştırması gerekir. İlk suçun 01.06.2005 öncesi olması tek başına engel değildir; çevrilmiş ceza için 647 m.4 ve kanun yolu incelenmeli.');
  if (first>finality || first>=next) return wait('Tarih sırası tutarsız veya aynı gün; kaynak belgeleri kontrol edin.');
  if (next<finality) return no('Yeni fiil, önceki hükmün kesinleşmesinden önce.');
  if (next===finality) return wait('Aynı gün: fiil ve kesinleşme sırası ayrıca doğrulanmalı.');
  if (prior.age==='under18'||newOffense.age==='under18') return no('Suç tarihinde 18 yaşından küçük olma engeli (m.58/5).');
  if (prior.age!=='adult'||newOffense.age!=='adult') return wait('Her iki suç bakımından suç tarihindeki 18 yaş durumu gerekli.');
  if (prior.regime==='foreign' && prior.foreignCategory==='excluded')return no('Doğrulanan yabancı ilâm, TCK m.58/4’teki suç istisnaları dışında.');
  if (prior.regime!=='domestic' || prior.lawVersion!=='current') return wait('Yabancı ilâm istisnaları/eşdeğerliği veya önceki/özel kanun için ayrıca hukuki kontrol.');
  if(drug191NeedsReview(prior))return wait('Eski TCK m.191 ilâmında 6545 değişikliği, geçiş rejimi ve uyarlama ilâmı doğrulanmalı.');
  const a=natureClass(prior.nature), b=natureClass(newOffense.nature);
  if (!a||!b) return wait('Her iki suçun kast/taksir ve askerî niteliği doğrulanmalı.');
  if ((a==='military') !== (b==='military')) return no('Sırf askerî suç ile diğer suç arasında tekerrür uygulanmaz (m.58/4).');
  if (a==='military'||b==='military') return wait('Sırf askerî suçlar ve AsCK özel rejimi uzman incelemesi gerektirir.');
  if (a!==b) return no('Kasıtlı suç ile taksirli suç arasında tekerrür uygulanmaz (m.58/4).');
  let n=3;
  if (prior.penalty==='prison') {
    const values=[prior.years,prior.months,prior.days];
    if (values.some(x=>typeof x!=='number'||!Number.isInteger(x)||x<0)||!values.some(Boolean)) return wait('Kesinleşmiş hapis cezasının süresi eksik.');
    const [y,m,d]=values;
    if (m>=12||d>=30) return wait('Ay/gün biçimini ve toplam ceza süresini ilâmdan doğrulayın.');
    if (y>5||(y===5&&(m>0||d>0))) n=5;
  } else if (prior.penalty==='fine') {
    if(!['direct','converted'].includes(prior.fineBasis))return wait('Adlî para cezası doğrudan mı verildi, hapisten mi çevrildi? Hüküm fıkrasından doğrulayın.');
    const appeal=fineAppealScreen(prior);
    if(appeal.level!=='continue')return appeal;
  } else return wait('Kesinleşmiş cezanın türü ve özel infaz durumu incelenmeli.');
  if (prior.execution==='not-complete' && prior.executionCheckedOn!==next) return wait('İnfazın tamamlanmadığı bilgisi bu yeni suç tarihi için ayrıca doğrulanmalı.');
  if (prior.execution==='not-complete') return yes('İnfaz yeni suç tarihinde tamamlanmamış olarak doğrulandı. m.58/1 uyarınca infazın tamamlanması şart değil. Nihai değerlendirme yetkili mercie aittir.');
  if (prior.execution!=='completed' || !valid(executed)) return wait('İnfaz bilgisi bilinmiyor; kayıt yokluğu, infaz edilmediğini göstermez.');
  if (executed<finality) return wait('İnfaz bitişi kesinleşmeden önce görünüyor; ilâmı ve infaz fişini karşılaştırın.');
  if (next<executed) return yes('Doğrulanan tam infaz tarihi yeni suçtan sonra. m.58/1 uyarınca infazın tamamlanması şart değil.');
  if (next===executed) return wait('Aynı gün: infaz bitişinin fiilden önce/sonra olduğu kontrol edilmeli.');
  const end=afterYears(executed,n);
  if (next===end.value || (end.clamped && next===end.value.slice(0,4)+'-03-01')) return wait('Takvim süresinin sınır günü; süre hesabını ve saat sırasını uzman doğrulamalı.');
  if (next>end.value) return no('Doğrulanan infaz bitişinden itibaren '+n+' yıllık süre geçmiş. Karşılaştırma tarihi: '+end.value+'.');
  return yes('Doğrulanan infaz bitişinden itibaren '+n+' yıllık süre içinde. Nihai değerlendirme yetkili mercie aittir.',end.value);
}

export function pairCandidates(priors,later) {
  const selected=priors.find(x=>x.ordinal===later);
  if (!selected) return [];
  const laterDate=valid(selected.first)?selected.first:'';
  return priors
    .filter(x=>x.kind==='C' && x.ordinal!==later && (!selected.confirmed || !laterDate || !x.confirmed || !valid(x.first) || x.first<=laterDate))
    .sort((a,b)=>(a.first||'9999').localeCompare(b.first||'9999')||a.ordinal-b.ordinal);
}

export function screenNotice(d,act) {
  const no=reason=>({level:'no',reason});
  const review=reason=>({level:'review',reason});
  const candidate=reason=>({level:'possible',reason});
  if (d.kind!=='T'&&d.kind!=='notice') return review('Bu denetim için ayrı bir tâli karar / denetim kaydı gerekir.');
  if (!d.confirmed) return review('Karar türü, kararın usulüne uygun kesinleşmesi, denetim aralığı ve dosyanın durumu belgelerle doğrulanmalı.');
  if (d.type==='hagb191')return review('TCK 191/8 özel HAGB: CMK 231’in genel yeni suç filtresi uygulanmaz; dosya ve özel erteleme hükümleri ayrı incelenmeli.');
  if (!['hagb','cmk171','tck191','tck51'].includes(d.type)) return review('Tâli kararın türü ve dayanağı belirsiz.');
  if (d.reported==='yes')return review('Daha önce ihbar/inceleme yapılmış. Mükerrer bildirim önerilmez; önceki dosya işlemini ve sonucu kontrol edin.');
  if (d.state==='closed') return review('Düşme, kovuşturmaya yer olmadığı, kaldırma veya önceki ihbar kararı varsa etkisi ve kesinleşmesi ayrıca denetlenmeli.');
  if (d.state!=='active') return review('Karar ve dosyanın devam durumu doğrulanmadı.');
  if (![d.finality,d.start,d.end,act.date].every(valid)||d.finality!==d.start||d.start>=d.end) return review('Kesinleşme, başlangıç, bitiş ve yeni fiil tarihlerinde eksik veri veya sıra çelişkisi var.');
  if (act.date===d.start||act.date===d.end) return review('Fiil denetim başlangıcı veya bitişiyle aynı gün. Sınır günü uzman tarafından kontrol edilmeli.');
  if (act.date<d.start||act.date>d.end) return no('Girilen fiil tarihi doğrulanan denetim aralığının dışında. Bu yalnız süre karşılaştırmasıdır.');
  if (d.type==='tck191') {
    if (d.firstRepeat!=='first') return review('İlk tekrar, önceki ihlal ve kamu davası durumu belgelerle belirlenmeli. TCK 191/6 olasılığı otomatik taranmaz.');
    if (act.noticeEvent==='other') return no('Doğrulanan farklı yeni fiil, TCK 191/4-b,c kapsamındaki özel tekrar fiili olarak işaretlenmedi.');
    if (act.noticeEvent!=='repeat191') return review('TCK 191/1 kapsamındaki tekrar fiili ve belgesi doğrulanmalı. Yükümlülükte ısrar/tedavi ihlali ayrı uzman incelemesidir.');
    if(d.reported!=='no')return review('Önceki ihbar/inceleme veya ihlal kaydını doğrulayın; mükerrer bildirim önerilmez.');
    return candidate('İlk tekrar ve TCK 191/1 kapsamındaki fiil belgeli aralığa düşüyor. m.191/4-b,c ve 191/5 ihlal yönü yetkili merci tarafından incelenebilir; ayrı soruşturma veya mahkûmiyet sayılmaz.');
  }
  const nature=natureClass(act.nature);
  if (!nature||nature==='military') return review('Fiilin kasıt/taksir niteliği ayrıca doğrulanmalı.');
  if (nature==='negligent') return no('Doğrulanan fiil taksirli; kasten yeni suç dalı açısından işaretlenmedi. Başka ihlal nedenleri incelenmedi.');
  if (nature!=='intentional') return review('Fiilin niteliği doğrulanmalı.');
  if (act.judgment!=='final') return review('Yeni fiil süre içinde görünüyor; kesinleşmiş mahkûmiyet doğrulanmadan kasten yeni suç nedeniyle ihbar/sonuç önerilmez.');
  if (d.reported!=='no')return review('İlgili fiil bu denetim dosyasında daha önce ihbar veya inceleme konusu olmuş mu?');
  if(d.type==='tck51') return candidate('Doğrulanmış kasten yeni fiil TCK 51 denetim aralığında. İnfaz hâkimliği incelemesine aday; erteleme kendiliğinden kalkmış sayılmaz. Yükümlülükte ısrar dalı ayrıca incelenir.');
  if(d.type==='cmk171')return review('CMK 171 kapsamındaki genel erteleme bakımından doğrulanan kasıtlı fiil süre içinde görünüyor; karar, geçiş hükümleri ve dosya durumu Cumhuriyet savcılığınca ayrıca incelenmeli.');
  return candidate(d.type==='hagb'?'Doğrulanmış kasten yeni fiil denetim aralığında; CMK 231 bakımından ihbar yönü yetkili merci tarafından incelenebilir. Hüküm açıklanmış sayılmaz.':'Doğrulanmış kasten yeni fiil erteleme aralığında; CMK 171 yönünden Cumhuriyet savcılığının incelemesine aday. Kamu davası açılmış sayılmaz.');
}

// Diagnostics contain no document content or timestamps. No generic metadata input is serialised.
const diagnosticCodes=['UNREADABLE_LINE','DATE_AMBIGUOUS','C_Y_NO_MATCH','UNKNOWN_FORMAT','UNKNOWN_LAW','OCR_LOW_CONFIDENCE'];
export function diagnosticSummary(initial={}){
 const counts=Object.create(null);
 const add=(code,n=1)=>{
   if(!diagnosticCodes.includes(code)||!Number.isSafeInteger(n)||n<0)return;
   counts[code]=Math.min(250,(counts[code]||0)+n);
 };
 for(const code of diagnosticCodes)if(Object.hasOwn(initial,code))add(code,initial[code]);
 return {
   add,
   json:()=>JSON.stringify({version:'657-sicil-v3',counts:Object.fromEntries(diagnosticCodes.filter(k=>counts[k]>0).map(k=>[k,counts[k]]))},null,2),
   clear:()=>{for(const code of diagnosticCodes)delete counts[code]}
 };
}
