const rowStart=/^\s*(\d{1,4})[.)]?\s+([CYT])\s*:\s*/i;
const cap=s=>s.toLocaleUpperCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'I');
const clamp=(n,m)=>Math.min(m,Math.max(0,n));
const finite=n=>typeof n==='number'&&Number.isFinite(n);
export function validBox(b,w,h){
  if(!b||!finite(w)||!finite(h)||w<=0||h<=0)return null;
  if(!['x0','y0','x1','y1'].every(k=>finite(b[k])))return null;
  const x0=clamp(b.x0,w),x1=clamp(b.x1,w),y0=clamp(b.y0,h),y1=clamp(b.y1,h);
  if(x1<=x0||y1<=y0)return null;
  return {x:x0/w,y:y0/h,w:(x1-x0)/w,h:(y1-y0)/h};
}
export function makeBands(blocks,w,h){
  if(!Array.isArray(blocks))return [];
  const lines=blocks.flatMap(b=>Array.isArray(b?.paragraphs)?b.paragraphs:[])
    .flatMap(p=>Array.isArray(p?.lines)?p.lines:[])
    .filter(l=>l?.bbox&&typeof l.text==='string');
  const groups=[];
  let current=null;
  for(const line of lines.slice(0,1600)){
    const s=line.text.trim().normalize('NFKC');
    const g=validBox(line.bbox,w,h);
    if(!g)continue;
    const m=s.match(rowStart);
    if(m){
      current={number:Number(m[1]),kind:m[2].toUpperCase(),geometry:g,count:1,confidence:finite(line.confidence)?line.confidence:null};
      groups.push(current);
      if(groups.length>=250)break;
      continue;
    }
    if(!current)continue;
    const end=/^(?:ADLI SICIL KAYDI|(?:ADLI SICIL )?ARSIV KAYDI)\s*:?$|^(?:T\.\s*C\.|ADL[Iİ]YE\s*BARKOD|SORGULAMA)/.test(cap(s));
    const old=current.geometry;
    // Preserve only adjoining lines; don't swallow a new unrelated column or big vertical gap.
    if(end||current.count>=5||g.y<old.y-0.006||g.y-(old.y+old.h)>0.066||Math.min(g.x+g.w,old.x+old.w)-Math.max(g.x,old.x)<-0.04){current=null;continue}
    const x0=Math.min(old.x,g.x),x1=Math.max(old.x+old.w,g.x+g.w);
    const y0=Math.min(old.y,g.y),y1=Math.max(old.y+old.h,g.y+g.h);
    current.geometry={x:x0,y:y0,w:x1-x0,h:y1-y0};
    if(finite(line.confidence))current.confidence=current.confidence==null?line.confidence:Math.min(current.confidence,line.confidence);
    current.count++;
  }
  return groups.map(({number,kind,geometry,confidence})=>({number,kind,geometry,confidence}));
}
export function linkBands(bands,rows){
  const key=x=>String(x.number??x.sourceOrdinal)+':'+x.kind;
  const onlyPageOne=rows.filter(r=>r.page===1);
  return bands.map(b=>{
    const k=key(b), matches=onlyPageOne.filter(r=>key(r)===k);
    return {...b,ordinal:matches.length===1&&bands.filter(x=>key(x)===k).length===1?matches[0].ordinal:null};
  });
}
export const rearOnly = Object.freeze({audio:false,video:Object.freeze({facingMode:Object.freeze({exact:'environment'}),width:Object.freeze({ideal:1920}),height:Object.freeze({ideal:1080}),frameRate:Object.freeze({ideal:15,max:24})})});
export function stopTracks(stream){
  let tracks=[];
  try{tracks=stream?.getTracks()||[]}catch{}
  for(const t of tracks)try{t.stop()}catch{}
}
export function rearStream(stream){
  const tracks=stream?.getVideoTracks?.()||[];
  const audio=stream?.getAudioTracks?.()||[];
  // The constraints promise a rear camera. Defend against an explicitly reported mismatch.
  return tracks.length===1&&audio.length===0&&(!tracks[0].getSettings?.().facingMode||tracks[0].getSettings().facingMode==='environment');
}
