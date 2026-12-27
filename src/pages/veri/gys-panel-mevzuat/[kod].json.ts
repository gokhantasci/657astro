import type { APIRoute } from 'astro';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Aynı kaynak dosyalarını GYS alt alanında, üçüncü taraf istekleri olmadan sun.
const dir = join(process.cwd(), 'public', 'dosyalar', 'gys-mevzuat');
export function getStaticPaths() {
  return readdirSync(dir).filter(name => /^[a-z0-9-]+\.json$/.test(name))
    .map(name => ({ params: { kod: name.slice(0, -5) } }));
}
export const GET: APIRoute = ({ params }) => {
  if (!params.kod || !/^[a-z0-9-]+$/.test(params.kod)) return new Response(null, {status:404});
  return new Response(readFileSync(join(dir, params.kod + '.json'), 'utf8'), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
