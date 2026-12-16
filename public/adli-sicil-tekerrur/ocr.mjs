const ROOT=new URL('./vendor/ocr/',import.meta.url);
const PIXELS=6000000, MAXSIDE=3300, MIN_SIDE=380;
export function clippedSize(w,h){
  if(!Number.isFinite(w)||!Number.isFinite(h)||w<10||h<10||w>100000||h>100000) throw Error('DIMENSIONS');
  const scale=Math.min(1,MAXSIDE/Math.max(w,h),Math.sqrt(PIXELS/(w*h)));
  return {width:Math.max(1,Math.round(w*scale)),height:Math.max(1,Math.round(h*scale)),low:Math.min(w,h)<MIN_SIDE};
}
export function inputFormat(b){
  if(b[0]===0x25&&b[1]===0x50&&b[2]===0x44&&b[3]===0x46&&b[4]===0x2D)return 'pdf';
  if(b[0]===0xFF&&b[1]===0xD8&&b[2]===0xFF)return 'image/jpeg';
  if([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A].every((x,i)=>b[i]===x))return 'image/png';
  if([0x52,0x49,0x46,0x46].every((x,i)=>b[i]===x)&&[0x57,0x45,0x42,0x50].every((x,i)=>b[8+i]===x))return 'image/webp';
  return '';
}
export function imageDimensions(b,format){
  if(b.length<26)return null;
  const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
  const pair=(width,height)=>width>=10&&height>=10&&width<=32768&&height<=32768?{width,height}:null;
  if(format==='image/png')return pair(dv.getUint32(16),dv.getUint32(20));
  if(format==='image/jpeg'){
    let i=2;
    const sof=new Set([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf]);
    while(i+4<b.length){
      if(b[i++]!==255)return null;
      while(b[i]===255)i++;
      const marker=b[i++];
      if(marker===0xd8||marker===0x01)continue;
      if(marker===0xda||marker===0xd9||i+2>b.length)return null;
      const length=dv.getUint16(i);
      if(length<2||i+length>b.length)return null;
      if(sof.has(marker)&&length>=7)return pair(dv.getUint16(i+5),dv.getUint16(i+3));
      i+=length;
    }
  }
  if(format==='image/webp'&&b.length>=30){
    const label=String.fromCharCode(...b.subarray(12,16));
    if(label==='VP8X'){
      if(b[20]&2)return null; // animation is outside the supported single-frame scope
      return pair(1+b[24]+(b[25]<<8)+(b[26]<<16),1+b[27]+(b[28]<<8)+(b[29]<<16));
    }
    if(label==='VP8 '&&b[23]===0x9d&&b[24]===1&&b[25]===0x2a)return pair(dv.getUint16(26,true)&0x3fff,dv.getUint16(28,true)&0x3fff);
    if(label==='VP8L'&&b[20]===0x2f){const p=dv.getUint32(21,true);return pair((p&0x3fff)+1,((p>>14)&0x3fff)+1)}
  }
  return null;
}
export function imageCanvas(source,w,h,rotation){
  const {width,height,low}=clippedSize(w,h), swap=rotation===90||rotation===270;
  const canvas=document.createElement('canvas');
  canvas.width=swap?height:width;canvas.height=swap?width:height;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw Error('CANVAS');
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(rotation*Math.PI/180);
  ctx.drawImage(source,-width/2,-height/2,width,height);
  return {canvas,low};
}
function asBytes(canvas) {
  return new Promise((resolve,reject)=>{
    canvas.toBlob(blob=>{if(!blob){reject(Error('CANVAS'));return}blob.arrayBuffer().then(x=>resolve(new Uint8Array(x)),reject);},'image/png');
  });
}
export function createOcr(onProgress=()=>{}){
  const worker=new Worker(new URL('worker-local.js',ROOT),{name:'657-local-ocr'});
  let waiting=null, seq=0, ended=false;
  function abort(){
    if(ended)return;
    ended=true;worker.terminate();
    if(waiting){const {reject,timer}=waiting;waiting=null;clearTimeout(timer);reject(Error('OCR_STOP'))}
  }
  worker.onerror=event=>{event.preventDefault();abort()};
  worker.onmessageerror=abort;
  worker.onmessage=({data})=>{
    if(!waiting||data?.jobId!==waiting.id)return;
    if(data.status==='progress'){onProgress(Number(data.data?.progress)||0);return}
    const {resolve,reject,timer}=waiting;waiting=null;clearTimeout(timer);
    if(data.status==='resolve')resolve(data.data);
    else reject(Error('OCR_ENGINE'));
  };
  function send(action,payload,time=120000,transfer=[]){
    return new Promise((resolve,reject)=>{
      if(ended||waiting){reject(Error('OCR_BUSY'));return}
      const id=String(++seq), timer=setTimeout(abort,time);
      waiting={id,timer,resolve,reject};
      worker.postMessage({workerId:'local-ocr',jobId:id,action,payload},transfer);
    });
  }
  const ready=(async()=>{
    await send('load',{options:{lstmOnly:true,corePath:new URL('tesseract-core-lstm.wasm.js',ROOT).href,logging:false}});
    await send('loadLanguage',{langs:['tur','eng'],options:{lstmOnly:true,langPath:new URL('in-memory',ROOT).href,cacheMethod:'none',gzip:true}});
    await send('initialize',{langs:'tur+eng',oem:1,config:{user_defined_dpi:200}});
    await send('setParameters',{params:{tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'}});
  })();
  return {ready,abort,async read(canvas,includeBoxes=false){
    await ready;
    const bytes=await asBytes(canvas);
    const r=await send('recognize',{image:bytes,options:{},output:{text:true,blocks:includeBoxes}},180000,[bytes.buffer]);
    return {text:typeof r?.text==='string'?r.text.slice(0,200001):'',confidence:Number.isFinite(r?.confidence)?Math.round(r.confidence):null,blocks:includeBoxes&&Array.isArray(r?.blocks)?r.blocks:null};
  }};
}
