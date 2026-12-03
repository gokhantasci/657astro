import { createHash } from 'node:crypto';
import { gysSorular } from './gys-yayin';

export const gysHavuzJson = JSON.stringify(gysSorular);
const surum = createHash('sha256').update(gysHavuzJson).digest('hex').slice(0, 12);
export const gysHavuzYolu = `/veri/gys-soru-havuzu.json?v=${surum}`;
