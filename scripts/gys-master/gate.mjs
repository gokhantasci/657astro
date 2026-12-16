import {kapsamIhlalleri} from '../gys-kapsam-denetim.mjs';
import {readFileSync} from 'node:fs';
const rows=JSON.parse(readFileSync(0,'utf8'));
const result=rows.map(q=>q.category==='657:temel' && !kapsamIhlalleri({
  havuz:'gys', bolum:q.category, maddeler:q.reference.split(',').map(s=>({kanun:'657',madde:s.split('/')[0]}))
}).length);
console.log(JSON.stringify(result));
