// Anlamı ayıran son bölüm (soru, görüş tarihi/sayısı) 65 karakterlik
// ortak bir öneke indirgenmez. Görünen H1'e dokunulmaz.
export function metaBaslik(title:string){
 const temiz=markaKisalt(title.replace(/\s+/g,' ').trim());if(temiz.length<=150)return temiz;
 const suffix=temiz.endsWith(' | 657.com.tr')?' | 657.com.tr':'';
 const core=suffix?temiz.slice(0,-suffix.length):temiz;
 return core.slice(0,85).replace(/\s+\S*$/,'')+'… '+core.slice(-48).replace(/^\S*\s/,'')+suffix;
}

// Arama sonucunda yer kalmayan başlıkta marka eki düşer; site adı sonuçta zaten ayrıca gösterilir.
export function markaKisalt(title:string,sinir=65){
 return title.length<=sinir?title:title.replace(/ \| 657\.com\.tr \| GYS$/,' | GYS').replace(/ \| (?:onparmak\.)?657\.com\.tr$/,'');
}

// "… Kanununa göre," girişi yüzlerce soruda aynıdır. Başlık ve açıklama ayırt edici kısımdan başlar.
export function mevzuatGirisiniAt(metin:string){
 const kalan=metin.replace(/^[^?]{8,220}?(?:göre|uyarınca|gereğince|kapsamında|bakımından)(?:,\s*|\s+)/u,'');
 return kalan!==metin&&kalan.length>=25?kalan.charAt(0).toLocaleUpperCase('tr')+kalan.slice(1):metin;
}
