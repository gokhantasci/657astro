import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build as astroBuild } from 'astro';
import { build as viteBuild } from 'vite';
import { parse } from 'parse5';

const root = fileURLToPath(new URL('../', import.meta.url));
const tmpRoot = fs.realpathSync(os.tmpdir());
const tmp = fs.mkdtempSync(path.join(tmpRoot, '657-mevzuat-'));
const outDir = path.join(tmp, 'dist');
const target = path.join(root, 'public', 'dosyalar', '657-ceza-mevzuati.html');

try {
  await astroBuild({
    root,
    configFile: false,
    srcDir: path.join(root, 'src', 'mevzuat-tek-dosya'),
    publicDir: path.join(tmp, 'public'),
    outDir,
    cacheDir: path.join(tmp, 'cache'),
    logLevel: 'error',
    build: { inlineStylesheets: 'always' },
    devToolbar: { enabled: false },
  });

  // IIFE içine PNG kütüphanesi dahil tüm bağımlılıklar girer; file:// modül yüklemez.
  const bundle = await viteBuild({
    root,
    configFile: false,
    logLevel: 'error',
    build: {
      write: false,
      lib: { entry: path.join(root, 'src', 'mevzuat-tek-dosya', 'client.ts'), name: 'Mevzuat', formats: ['iife'] },
    },
  });
  const outputs = (Array.isArray(bundle) ? bundle : [bundle]).flatMap((result) => result.output);
  const chunks = outputs.filter((asset) => asset.type === 'chunk');
  if (chunks.length !== 1 || outputs.length !== 1) throw new Error('Mevzuat istemcisi tek parça üretilemedi.');

  let template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
  const document = parse(template, { sourceCodeLocationInfo: true });
  const body = document.childNodes.find((node) => node.tagName === 'html')
    ?.childNodes.find((node) => node.tagName === 'body');
  const kanunlar = body?.childNodes.filter((node) => node.tagName === 'template'
    && node.attrs.some(({ name }) => name === 'data-mev-tek-kanun')) ?? [];
  if (!kanunlar.length) throw new Error('Gömülecek kanun görünümü bulunamadı.');
  const gorunumler = {};
  for (const node of kanunlar.reverse()) {
    const no = node.attrs.find(({ name }) => name === 'data-mev-tek-kanun').value;
    const konum = node.sourceCodeLocation;
    const icerik = template.slice(konum.startTag.endOffset, konum.endTag.startOffset);
    gorunumler[no] = gzipSync(icerik).toString('base64');
    template = template.slice(0, konum.startOffset) + template.slice(konum.endOffset);
  }
  const html = template
    .replace(/<script\b[^>]*\bsrc=["'][^"']+["'][^>]*><\/script>/gi, '')
    .replace('</body>', () => '<script type="application/json" id="mev-gorunumler">' + JSON.stringify(gorunumler)
      + '</script><script>' + chunks[0].code.replace(/<\/script/gi, '<\\/script') + '</script></body>');
  if (!html.includes('id="mev-data"') || /<link\b[^>]*rel=["']stylesheet["']/i.test(html)) {
    throw new Error('Mevzuat belgesi gömülü veri ve stillerle üretilemedi.');
  }
  fs.writeFileSync(target, html, 'utf8');
  console.log('[mevzuat paket] ' + target + ' (' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MB)');
} finally {
  if (path.dirname(fs.realpathSync(tmp)) === tmpRoot) {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
