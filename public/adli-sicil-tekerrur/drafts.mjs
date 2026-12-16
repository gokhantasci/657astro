function cleanRef(ref){
  const court=String(ref?.court??'').normalize('NFKC').replace(/\s+/g,' ').trim();
  const esas=String(ref?.esas??'').trim(), karar=String(ref?.karar??'').trim();
  if(court.length<7||court.length>100||!/^[\p{L}\d .()’'\-]+$/u.test(court)||!/MAHKEMESI|CEZA DAIRESI/.test(court.toLocaleUpperCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'')))return null;
  if(!/^(?:19|20)\d{2}\/[1-9]\d{0,7}$/.test(esas)||!/^(?:19|20)\d{2}\/[1-9]\d{0,7}$/.test(karar))return null;
  return {court,esas,karar};
}
const hold=reason=>({ok:false,reason,text:''});
export function draftRecidivism(input){
  if(input.rank?.stage!=='unique'||input.selected!==input.rank.ordinal)return hold('Seçilen ilâm, karşılaştırılabilir ve en ağır doğrulanmış ilâm değil. Taslak üretilmez.');
  if(!input.selected||input.verdict?.level!=='possible'||input.verdict.provisional||!input.confirmed)return hold('Doğrulanmış tekerrür ön adayı ve seçili önceki ilâm gerekir.');
  if(input.prison!=='yes')return hold('Şimdiki hükümde hapis cezası verildiği ayrı doğrulanmadı.');
  if(!['first','second'].includes(input.degree))return hold('Tekerrür derecesini ilâmlardan doğrulayıp seçin; fiş adedinden çıkarılmaz.');
  if(input.degree==='second'&&(!input.verdict.secondReview||!input.confirmSecond))return hold('İkinci tekerrürün önceki uygulaması ve sırası yeterince doğrulanmadı. Metin üretilmez.');
  const ref=cleanRef(input.ref);
  if(!ref)return hold('Doğrulanmış mahkeme, E. ve K. numaraları gerekir (ör. 2020/1).');
  const level=input.degree==='second'?'2. KEZ':'1. KEZ';
  return {ok:true,text:`Sanığın ${ref.court}’nin ${ref.esas} Esas ve ${ref.karar} Karar sayılı ilâmı ile mükerrir olduğu değerlendirilerek, hükmolunan hapis cezasının TCK’nın 58/6. maddesi gereğince ${level} MÜKERRİRLERE ÖZGÜ İNFAZ REJİMİNE GÖRE ÇEKTİRİLMESİNE, CEZANIN İNFAZINDAN SONRA TCK’NIN 58/7. MADDESİ UYARINCA DENETİMLİ SERBESTLİK TEDBİRİNİN UYGULANMASINA,`};
}
export function draftHagb(input){
  if(!input.confirmed||input.judgment!=='final'||!Array.isArray(input.items)||!input.items.length)return hold('Kesinleşmiş yeni mahkûmiyet, seçili HAGB fişi ve dosya teyidi gerekir.');
  if(input.items.some(x=>x.type!=='hagb'||x.verdict?.level!=='possible'||x.reported!=='no'||!x.confirmed))return hold('Her seçili dosya ayrı doğrulanmış HAGB adayı olmalı ve önceki ihbar olmadığı doğrulanmalı.');
  const refs=input.items.map(x=>cleanRef(x.ref));
  if(refs.some(x=>!x))return hold('Her HAGB dosyasının mahkeme, E. ve K. numarasını doğrulayın.');
  const map=new Map();
  for(const r of refs)map.set([r.court.toLocaleUpperCase('tr-TR'),r.esas,r.karar].join('|'),r);
  const unique=[...map.values()];
  const labels=unique.map(r=>`${r.court}’nin ${r.esas} Esas ve ${r.karar} Karar`);
  const target=labels.length===1?labels[0]+' sayılı dosyasına':labels.slice(0,-1).join(', ')+' ve '+labels.at(-1)+' sayılı dosyalarına AYRI AYRI';
  return {ok:true,text:`Karar kesinleştiğinde, sanığın adlî sicil kaydında yer alan HAGB ilâmı konusunda gereğinin takdiri için ${target} İHBARDA BULUNULMASINA;`};
}
export function parseFineAmount(s){
  const t=String(s??'').trim();
  if(!/^(?:[1-9]\d*|[1-9]\d{0,2}(?:\.\d{3})+|0)(?:,\d{1,2})?$/.test(t))return null;
  const [l,r='']=t.replace(/\./g,'').split(',');
  const cents=Number(l)*100+Number(r.padEnd(2,'0'));
  return Number.isSafeInteger(cents)&&cents>0?cents:null;
}
const manual=(reason,ordinals=[])=>({stage:'manual',reason,ordinals});
export function rankEligible(candidates,degree){
  if(!['first','second'].includes(degree))return manual('İlk veya ikinci tekerrür derecesi ayrı doğrulanmalı.');
  // Provisionally negative dates never decide eligibility; unclear rows can be heavier.
  const unresolved=candidates.filter(x=>!x.prior.confirmed||x.verdict.level==='review'||x.verdict.provisional);
  if(unresolved.length)return manual('Tekerrür yönünden henüz elenmemiş fişler var. Daha ağır olabilecek fişler doğrulanmadan ilâm seçilemez.',unresolved.map(x=>x.prior.ordinal));
  let eligible=candidates.filter(x=>x.verdict.level==='possible');
  if(degree==='second'){
    const unknown=eligible.filter(x=>!['applied58-6-7','only58-9','none'].includes(x.prior.recStatus)||x.prior.recStatus==='applied58-6-7'&&x.prior.chainVerified!=='yes');
    if(unknown.length)return manual('İkinci tekerrür için önceki uygulama ve kesinleşme zinciri doğrulanmalı.',unknown.map(x=>x.prior.ordinal));
    eligible=eligible.filter(x=>x.verdict.secondReview&&x.prior.chainVerified==='yes');
  }
  if(!eligible.length)return {stage:'none',reason:'Bu derecede doğrulanmış, tekerrüre elverişli ilâm bulunmadı.',ordinals:[]};
  if(eligible.length===1)return {stage:'unique',ordinal:eligible[0].prior.ordinal,reason:'Bu derecede tek doğrulanmış elverişli ilâm; açık seçim yine gerekli.'};
  const types=new Set(eligible.map(x=>x.prior.penalty));
  if(types.size!==1)return manual('Hapis ve adlî para cezası birlikte; otomatik ağırlık karşılaştırması yapılmaz.',eligible.map(x=>x.prior.ordinal));
  const type=eligible[0].prior.penalty;
  const weighted=eligible.map(x=>{
    const p=x.prior;
    const w=type==='prison'?[p.years,p.months,p.days]:type==='fine'?[parseFineAmount(p.fineAmount)]:[null];
    return {w,id:p.ordinal};
  });
  if(weighted.some(x=>x.w.some(v=>!Number.isSafeInteger(v)||v<0)||!x.w.some(Boolean)))return manual('Kesin yaptırım süresi veya doğrulanmış para miktarı eksik; otomatik kıyas yok.',weighted.map(x=>x.id));
  const cmp=(a,b)=>{for(let i=0;i<a.w.length;i++)if(a.w[i]!==b.w[i])return a.w[i]-b.w[i];return 0;};
  weighted.sort((a,b)=>cmp(b,a));
  const first=weighted[0],ties=weighted.filter(x=>cmp(first,x)===0);
  if(ties.length>1)return manual('En ağır ağırlıkta eşit fişler var; hukuki inceleme gerekir, otomatik seçim yok.',ties.map(x=>x.id));
  return {stage:'unique',ordinal:first.id,reason:'Yalnız doğrulanmış elverişli ilâmlar içinde aynı tür en ağır sonuç ceza. Ayrı ceza süreleri toplanmadı.'};
}
function cleanProsecutor(ref){
  const office=String(ref?.office??'').normalize('NFKC').replace(/\s+/g,' ').trim();
  const investigation=String(ref?.investigation??'').trim(), deferral=String(ref?.deferral??'').trim();
  if(office.length<14||office.length>100||!/^[\p{L}\d .()’'\-]+$/u.test(office)||!office.toLocaleUpperCase('tr-TR').includes('BAŞSAVCILIĞI'))return null;
  if(!/^(?:19|20)\d{2}\/[1-9]\d{0,7}$/.test(investigation)||!(/^(?:19|20)\d{2}\/[1-9]\d{0,7}$/.test(deferral)))return null;
  return {office,investigation,deferral};
}
export function draftAllNotices(input){
  const omitted=[], groups={hagb:[],tck51:[],tck191:[]}, keys=new Set();
  if(!input.confirmed)return {...hold('Dosya numaralarını ve bildirim durumunu açıkça doğrulayın.'),omitted,counts:{}};
  for(const row of [...(input.items||[])].sort((a,b)=>a.ordinal-b.ordinal)){
    const label='Fiş '+row.ordinal;
    if(!Object.hasOwn(groups,row.type)||row.verdict?.level!=='possible'||row.reported!=='no'||!row.confirmed){
      omitted.push(label+' · kararı, süreyi veya önceki bildirim durumunu doğrulayın; dahil edilmedi.');continue;
    }
    if((row.type==='hagb'||row.type==='tck51')&&input.judgment!=='final'){omitted.push(label+' · yeni kasıtlı fiil hakkında kesinleşmiş mahkûmiyet doğrulanmadı; dahil edilmedi.');continue;}
    const ref=row.type==='tck191'?cleanProsecutor(row.ref):cleanRef(row.ref);
    if(!ref||!row.refConfirmed){omitted.push(label+' · kurum ve dosya numarası doğrulanmadı; dahil edilmedi.');continue;}
    const id=row.type+'|'+Object.values(ref).join('|').toLocaleUpperCase('tr-TR');
    if(keys.has(id)){omitted.push(label+' · aynı türde aynı dosya tekrar yazılmadı.');continue;}
    keys.add(id);groups[row.type].push({...row,ref});
  }
  const texts=[];
  if(groups.hagb.length){
    const value=draftHagb({items:groups.hagb,judgment:'final',confirmed:true});
    if(value.ok)texts.push(value.text);
  }
  if(groups.tck51.length){
    const labels=groups.tck51.map(({ref:r})=>`${r.court}’nin ${r.esas} Esas ve ${r.karar} Karar sayılı ilâmı`);
    texts.push(`Karar kesinleştiğinde, ${labels.join(' ve ')} bakımından TCK’nın 51/7. maddesi uyarınca gereğinin takdiri için yetkili infaz hâkimliğine ${labels.length>1?'AYRI AYRI ':''}BİLDİRİMDE BULUNULMASINA;`);
  }
  if(groups.tck191.length){
    const labels=groups.tck191.map(({ref:r})=>`${r.office}’nın ${r.investigation} Soruşturma ve ${r.deferral} Erteleme sayılı dosyası`);
    texts.push(`TCK’nın 191/4 ve 191/5. maddeleri bakımından ileri sürülen tekrar fiilinin değerlendirilmesi için ${labels.join(' ve ')} yönünden ilgili Cumhuriyet başsavcılığına ${labels.length>1?'AYRI AYRI ':''}BİLDİRİMDE BULUNULMASINA;`);
  }
  const counts=Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.length]));
  return texts.length?{ok:true,text:texts.join('\n\n'),omitted,counts}:{...hold('Tüm şartları ve dosya bilgileri doğrulanmış ihbar kaydı yok.'),omitted,counts};
}
