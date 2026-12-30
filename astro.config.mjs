import { defineConfig } from 'astro/config';
import {archiveSalaryBuild} from './scripts/archive-unvan-build.mjs';
import {hataSayfalariniHazirla} from './scripts/hata-sayfalari.mjs';
import {paylasimPlugin, devMiddlewareKur} from './scripts/paylasim-yollari.mjs';
import {kirikBaglantilar} from './scripts/seo-denetim/kirik-baglanti.mjs';
import {ogGorselleriniUret} from './scripts/og-gorselleri.mjs';
import {fileURLToPath} from 'node:url';
import {createReadStream} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
// Yerel geliştirmede On Parmak dikte kayıtlarını depo dışındaki klasörden sunar.
const dikteSesi = {name:'657-dikte-ses', configureServer(sunucu){
 const dizin = process.env.DIKTE_SES_DIZINI || join(homedir(),'onparmak-dikte-ses','ses');
 sunucu.middlewares.use('/_dikte-ses', (istek, yanit) => {
  const ad = (istek.url || '').split('?')[0].slice(1);
  const yok = () => { yanit.statusCode = 404; yanit.end(); };
  if (!/^[0-9a-f]{16}\.mp3$/.test(ad)) return yok();
  createReadStream(join(dizin, ad)).on('open', () => yanit.setHeader('Content-Type','audio/mpeg')).on('error', yok).pipe(yanit);
 });
}};
export default defineConfig({
 site: 'https://657.com.tr',
 base: process.env.BASE_PATH || '/',
 output: 'static',
 // Servis uçları eğik çizgisizdir; yerel deneme kipinde yönlendirme kapatılır.
 trailingSlash: process.env.YEREL_SERVIS ? 'ignore' : 'always',
 build: { format: 'directory', inlineStylesheets: 'auto' },
 devToolbar: { enabled: false },
 // Dosya araçlarının gecikmeli importları sonradan yeniden optimizasyon başlatmasın.
 // Böylece açık geliştirme sekmesinde XLSX/UDF/Word yüklemesi eski hash ile 504 almaz.
 vite: { cacheDir: fileURLToPath(new URL('./.astro/vite-cache', import.meta.url)), server: { // Yerelde sıralama denemek için: YEREL_SERVIS=http://127.0.0.1:8799 (services/oneriler)
 ...(process.env.YEREL_SERVIS ? {proxy: {'/_657-servis/api': {target: process.env.YEREL_SERVIS, rewrite: (yol) => yol.replace('/_657-servis', '')}}} : {}), watch: { ignored: ['**/.claude/**', '**/.git/**', '**/dist/**', '**/test-results/**', '**/playwright-report/**'] } }, optimizeDeps: { include: ['xlsx','fflate','docx','@mlc-ai/web-llm','@bwip-js/browser','pdfmake/build/pdfmake','html2canvas-pro'] }, plugins: [paylasimPlugin(), dikteSesi] },
 integrations: [{name:'657-maas-arsivi',hooks:{
  'astro:config:setup': ({command, updateConfig}) => {
   // Windows'ta farklı bir diske bağlı node_modules yolu rota URL'sine dönüşemez.
   if (command === 'dev' && process.platform === 'win32') {
    updateConfig({ image: { endpoint: { entrypoint: './scripts/astro-dev-image.mjs' } } });
   }
  },
  'astro:server:setup': ({server}) => devMiddlewareKur(server),
  'astro:build:done':async({dir})=>{await archiveSalaryBuild(dir);await hataSayfalariniHazirla(dir);
  // Sayfaya özel paylaşım görselleri (yol haritası P2-3); yalnız dist/og/ altında üretilir.
  await ogGorselleriniUret(fileURLToPath(dir));
  // Kırık iç bağlantı yayına çıkmasın (yol haritası P0-4).
  const kirik=kirikBaglantilar(fileURLToPath(dir));if(kirik.length)throw new Error(`${kirik.length} kırık iç bağlantı: `+kirik.slice(0,10).map(k=>`${k.hedef} ← ${k.kaynaklar[0]}`).join('; '));}}}],
});
