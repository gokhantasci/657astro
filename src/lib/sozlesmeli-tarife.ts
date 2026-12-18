/** Tam ay 4/B ücret cetveli. Kaynakta bulunmayan yıl/koşul için ücret uydurulmaz. */
export interface SozlesmeliUcret {ucret:number;ekOdemeOran:number}
export interface SozlesmeliVaryant {id:string;ad:string;yillar:(SozlesmeliUcret|null)[];kaynakAylik?:number;kaynakNotu?:string;kaynakUrl?:string;gorevYeriArtis?:number}
export interface SozlesmeliUnvan {id:string;ad:string;varyantlar:SozlesmeliVaryant[];otomatikEngel?:string}
// HMB mali ve sosyal haklar genelgelerindeki brüt sözleşme ücreti artışları.
const donemler=[{aylik:0.165786,artis:1},{aylik:0.179797,artis:1.0845},{aylik:0.235445,artis:1.3095},{aylik:0.333603,artis:1.4169},{aylik:0.433684,artis:1.30},{aylik:0.509796,artis:1.1755},{aylik:0.760871,artis:1.4925},{aylik:0.907796,artis:1.1931},{aylik:1.012556,artis:1.1154},{aylik:1.170211,artis:1.1557},{aylik:1.387871,artis:1.1860},{aylik:1.575512,artis:1.1352}];
const kurus=(tutar:number)=>Math.round((tutar+Number.EPSILON)*100)/100;
export function sozlesmeliUcretiDonemeTasi(ucret:number,kaynak:number,hedef:number):number{
 if(!(kaynak>0&&hedef>0))throw new Error('Sözleşmeli ücret katsayısı bulunamadı.');
 const once=donemler.findIndex(d=>d.aylik===kaynak),son=donemler.findIndex(d=>d.aylik===hedef);
 if(once<0||son<0)return kurus(ucret*hedef/kaynak); // varsayımsal dönem
 for(let i=once+1;i<=son;i++)ucret=kurus(ucret*donemler[i].artis);
 for(let i=once;i>son;i--)ucret=kurus(ucret/donemler[i].artis);
 return ucret;
}
/** Arşiv karşılaştırması yalnız HMB zincirinin iki ucu da doğrulanınca yapılır. */
export function sozlesmeliArsivReferansi(ucret: number, kaynak: number | null, hedef: number): number | null {
 if (kaynak === null || kaynak >= hedef) return null;
 if (!donemler.some(d => d.aylik === kaynak) || !donemler.some(d => d.aylik === hedef)) return null;
 return sozlesmeliUcretiDonemeTasi(ucret, kaynak, hedef);
}

export function sozlesmeliUcretTavani(aylik:number):number|undefined{
 return aylik===1.575512?76873.55:aylik===1.387871?67718.06:undefined;
}
export function sozlesmeliTarife(unvan:SozlesmeliUnvan,varyantId:string,hizmetYili:number,aylik:number,kaynakAylik:number):SozlesmeliUcret{
 if(!Number.isInteger(hizmetYili)||hizmetYili<0||hizmetYili>50)throw new Error('Hizmet yılını 0–50 arasında tam sayı olarak girin.');
 if(unvan.otomatikEngel)throw new Error(unvan.otomatikEngel);
 const varyant=unvan.varyantlar.find(v=>v.id===varyantId);
 if(!varyant)throw new Error('Unvanın öğrenim / kurum seçeneğini seçin.');
 const satir=varyant.yillar[Math.min(25,hizmetYili)];
 if(!satir)throw new Error('Bu unvan, öğrenim ve hizmet yılı için kaynakta ücret bulunamadı. Sözleşmedeki ücret ve oranı elle girme seçeneğini kullanın.');
 if(!(aylik>0&&kaynakAylik>0))throw new Error('Sözleşmeli ücret katsayısı bulunamadı.');
 const ucret=sozlesmeliUcretiDonemeTasi(satir.ucret,varyant.kaynakAylik??kaynakAylik,aylik);
 const tavan=sozlesmeliUcretTavani(aylik);
 if(tavan!==undefined&&ucret>tavan)throw new Error('Bu tutar olağan 4/B brüt sözleşme ücreti tavanını aşıyor. Kurumunuzdaki istihdam statüsünü kontrol edin.');
 return {ucret,ekOdemeOran:satir.ekOdemeOran};
}
