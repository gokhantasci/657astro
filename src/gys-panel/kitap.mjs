const embedded=''
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function formatExam(html,{baslik,count,sureDk,font,size,layout,sheet}){
 const single=layout==='single'||(layout!=='double'&&size>=13)
 const heading=baslik.toLocaleUpperCase('tr-TR').replace(/[^\p{L}\p{N} ,.·()/-]/gu,' ')
 const css=`${font.startsWith('Public')?embedded:''}
 @page{size:A4;margin:62pt 40pt 50pt;
 @top-center{content:"${heading}";color:#1d8fd1;font:bold ${heading.length>60?8:11}pt Arial}
 @top-right{content:"A";font:bold 18pt Arial;color:#1d8fd1}
 @bottom-left{content:"gys.657.com.tr";color:#1d8fd1;font:bold 8pt Arial}
 @bottom-center{content:counter(page);font:bold 10pt Arial}
 @bottom-right{content:"657.com.tr | GYS";font:8pt Arial}}
 @page :first{margin:0;@top-center{content:none}@top-right{content:none}@bottom-left{content:none}@bottom-center{content:none}@bottom-right{content:none}}
 *{box-sizing:border-box;print-color-adjust:exact}
 body{margin:0;color:#000;font:${size}pt/1.32 ${font};overflow-wrap:anywhere}
 a{color:inherit;text-decoration:none}
 .dk-kapak{font:9pt/1.38 Arial,sans-serif;display:flex;flex-direction:column;min-height:838pt;padding:0 40pt 28pt;break-after:page}
 .dk-ust{margin:0 -40pt;background:#e3f2fb;border-bottom:1pt solid #1d8fd1;display:grid;grid-template-columns:102pt 1fr 102pt;align-items:center;text-align:center;padding:0 40pt;height:152pt}
 .dk-tur,.dk-grup{background:white;border:.7pt solid #1d8fd1;border-radius:50%;color:#1d8fd1;height:81pt;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8pt;font-size:9pt}
 .dk-grup{font-size:${heading.length>30?7:9}pt;line-height:1.1}
 .dk-tur b{font-size:30pt;line-height:1}.dk-tur small{font-size:8pt}
 .dk-marka{font-size:10pt;font-weight:bold}.dk-marka b{font-weight:700;display:block;color:#8e1b30;font-size:13pt}
 .dk-ad{text-align:center;font-size:12pt;font-weight:bold;color:#1d8fd1;margin:14pt 0 16pt}
 .dk-ad p{margin:0}.dk-ad .dk-tarih{font-size:14pt;margin-top:3pt}
 .dk-aday{display:grid;grid-template-columns:125pt 1fr;row-gap:9pt;margin:0 16pt 16pt;font-weight:bold}
 .dk-aday span:nth-child(even){border-bottom:.6pt solid #888}
 table{border-collapse:collapse;width:100%}
 th,td{border:.6pt solid #646464;padding:3pt 6pt;font-weight:bold}
 th,.summary{background:#e3f2fb}th:last-child,td:last-child{width:44pt;white-space:nowrap;text-align:center}
 .summary{display:flex;justify-content:space-around;border:.6pt solid #646464;margin:6pt 0 0;padding:5pt;font-size:10pt}
 .dk-kutu{background:#f1f8fd;border:.6pt solid #646464;margin-top:11pt;padding:8pt 10pt}
 .dk-kutu h2{font-size:9pt;margin:0 0 4pt;text-align:center}
 .dk-kutu ol{margin:0;padding-left:13pt}.dk-kutu li{padding-left:3pt}
 .dk-qr{margin:11pt auto 0;display:flex;gap:12pt;align-items:center;max-width:100%;border:.65pt solid #1d8fd1;padding:6pt 12pt 6pt 6pt;color:#1d8fd1;font-weight:bold}
 .dk-qr svg{width:65pt;height:65pt;flex:none}.dk-qr small{color:#333;display:block;font-weight:400;margin-top:4pt;text-decoration:underline}
 .examIndex{display:flex;justify-content:center;gap:12pt;font:9pt Arial;margin-top:12pt}
 .examIndex a{white-space:nowrap}.examIndex .pageRef{width:auto;margin-left:4pt;color:#1377ae}
 .dk-note,.dk-alt{text-align:center;font-weight:bold;margin:auto 0 0}
 .dk-alt small{display:block;font-weight:400;font-size:8pt;margin-top:4pt}
 .dk-sorular,.dk-aciklama div{column-count:${single?1:2};column-gap:34pt;column-rule:.65pt solid #1d8fd1;column-fill:auto}
 .dk-soru,.dk-aciklama p{break-inside:avoid;margin:0 0 21pt}
 .dk-kok,.dk-siklar li{display:grid;grid-template-columns:2em 1fr;align-items:baseline}
 .dk-kok,.dk-kok strong{font-weight:700}.dk-kok p{margin:0}
 .dk-kok p,.dk-siklar li>span:last-child,.dk-aciklama p{min-width:0;text-align:justify;text-align-last:start}
 .dk-kok .gys-oncul{display:block;font-weight:400}
 .dk-kok .gys-kok-satir{display:block;margin-block-start:1lh}
 .dk-siklar{list-style:none;padding:0;margin:7pt 0 0 2em}
 .dk-siklar li{grid-template-columns:1.7em 1fr;margin:2.5pt 0;break-inside:avoid}
 .dk-ders,.dk-site,.printDoc{display:none!important}
 .dk-anahtar,.dk-aciklama,.sheet{break-before:page}
 h2{font:bold 11pt/1.45 Arial;text-align:center;margin:0 0 22pt}
 .dk-anahtar ol{list-style:none;padding:0;display:grid;grid-auto-flow:column;grid-template-rows:repeat(${Math.max(20,Math.ceil(count/5))},auto);grid-auto-columns:18%;gap:0 2%;margin:0}
 .dk-anahtar li{font:bold 11pt Arial;border-bottom:.6pt solid #c8dfeb;padding:5pt 0}
 .dk-anahtar li span{display:inline-block;width:25pt;font-weight:400}
 .dk-aciklama div{font-size:${Math.max(8,size*.88)}pt;line-height:1.36}
 .dk-aciklama p{margin-bottom:12pt;white-space:pre-line}
 .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:5pt 12pt;font:10pt Arial}
 .grid div{display:flex;justify-content:space-between;align-items:center;padding:4pt 0;border-bottom:1px solid #c8dfeb}
 .grid span{border:.5pt solid #789;border-radius:50%;width:15pt;text-align:center}
 @media screen{
 html{background:#d8dfe3}body{max-width:595pt;margin:14pt auto}
 .dk-kapak,main,section{background:white;margin-bottom:14pt}
 main,section:not(.dk-kapak){padding:40pt}
 .dk-sorular,.dk-aciklama div{column-fill:balance}
 .dk-sorular:before{content:"${heading}";display:block;column-span:all;text-align:center;color:#1d8fd1;font:bold 11pt Arial;margin-bottom:20pt}
 }`
 const table=`<table><thead><tr><th>KONULAR</th><th>SORU</th></tr></thead><tbody><tr><td>${safe(baslik)}</td><td>${count}</td></tr></tbody></table><div class="summary"><b>TOPLAM SORU SAYISI: ${count}</b><b>SINAV SÜRESİ: ${sureDk} DAKİKA</b></div>`
 const answers=sheet?'<section id="cevaplar" class="sheet"><h2>CEVAP KÂĞIDI</h2><div class="grid">'+Array.from({length:count},(_,i)=>'<div><b>'+(i+1)+'.</b><span>A</span><span>B</span><span>C</span><span>D</span><span>E</span></div>').join('')+'</div></section>':''
 const index=`<nav class="examIndex"><a href="#sorular">Sorular</a>${sheet?'<a href="#cevaplar">Cevap kâğıdı</a>':''}<a href="#anahtar">Cevap anahtarı</a><a href="#aciklama">Açıklamalar</a></nav><p class="dk-note">Konu denemesi. Soru dağılımı sınav ilanındaki dağılımdan farklı olabilir.</p>`
 return html.replace(/<style>.*?<\/style>/s,()=>'<style>'+css+'</style>')
 .replace(/<table class="dk-tablo">.*?<\/table>/s,()=>table)
 .replace('Cevaplarınızı ayrı bir kâğıda',sheet?'Cevaplarınızı ekli cevap kâğıdına':'Cevaplarınızı ayrı bir kâğıda')
 .replace('son sayfadaki cevap anahtarıyla','cevap anahtarıyla')
 .replace('kitapçığın son sayfasındadır','soruların ardından verilmiştir')
 .replace('Sorular 20.08.2025 PGM ilanındaki mevzuat sürümüne göre hazırlanmıştır. ','')
 .replace('<p class="dk-alt">',index+'<p class="dk-alt">')
 .replace('<main class="dk-sorular">','<main class="dk-sorular" id="sorular">')
 .replace('<section class="dk-anahtar">',answers+'<section class="dk-anahtar" id="anahtar">')
 .replace('<section class="dk-aciklama">','<section class="dk-aciklama" id="aciklama">')
 .replace(/<li>(\d+)\.&nbsp; /g,'<li><span>$1.</span>')
}

export function prepareIndex(html){
 return html.replace('</head>',`<style>
 .icindekiler .toc-aralik{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 5mm}
 .icindekiler .toc-aralik li{display:block;break-inside:avoid;border-bottom:1px solid #dde5e3}
 .icindekiler .toc-aralik li:has(.toc-ek){grid-column:1/-1}
 .icindekiler .toc-aralik a,.icindekiler ol>li>a{display:flex;align-items:baseline;justify-content:space-between;gap:2mm;border:none;background:none;color:#172f3d;text-decoration:none;padding:1.5mm 0;font-size:9pt}
 .icindekiler .toc-aralik a.toc-ek,.icindekiler li::before{color:#12695f}
 .icindekiler ol>li>span{display:none}
 .icindekiler ol>li{grid-template-columns:7mm 1fr}
 .pageRef{display:inline-block;white-space:nowrap;text-align:right;width:14mm;flex:none;color:#12695f;font:600 8.5pt Arial}
 .mk-not{border-left:0;padding-left:0}
 body[data-kitap] .toc-aralik [data-no],body[data-kitap] .toc-ad [data-no]{color:#12695f}
 @media screen{
  body[data-kitap]{background:#d7dee2}
  .sayfa{box-shadow:0 1px 6px #102a3730}
 }
 @media print{html,body[data-kitap]{height:auto!important;overflow:visible!important}.sayfa{box-shadow:none}}
 </style></head>`)
}
