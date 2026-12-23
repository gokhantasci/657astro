import araclar from '../../../../services/oneriler/arac-sayaclari.json';
/** 657 Başlat'taki "bugün en çok kullanılan" şeridi için araç adları. */
export function GET(){
 return new Response(JSON.stringify(araclar.map(a=>({yol:a.yol,baslik:a.baslik}))),{headers:{'Content-Type':'application/json; charset=utf-8'}});
}
