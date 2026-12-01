import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'src', 'data', 'mevzuat');
const OUT_FILE = path.join(ROOT, 'public', 'dosyalar', '657-ceza-mevzuati.html');

const katalog = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'katalog.json'), 'utf8'));
const kanunlar = katalog.kanunlar.map((k) =>
  JSON.parse(fs.readFileSync(path.join(DATA_DIR, `${k.no}.json`), 'utf8')),
);

const bundleData = {
  surumTarihi: katalog.guncellemeTarihi,
  kaynak: katalog.kaynak,
  surumJsonUrl: 'https://657.com.tr/mevzuat/surum.json',
  indirmeUrl: 'https://657.com.tr/dosyalar/657-ceza-mevzuati.html',
  kanunlar,
};

const safeJson = JSON.stringify(bundleData).replace(/</g, '\\u003c');
const guncellemeTr = new Date(katalog.guncellemeTarihi).toLocaleDateString('tr-TR', {
  timeZone: 'Europe/Istanbul',
});

const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>657.com.tr Ceza Mevzuatı — Çevrimdışı Tek Dosya (${guncellemeTr})</title>
<style>
:root{
 --bg:#f3f5f8;--card:#ffffff;--soft:#eef1f5;--ink:#132036;--ink2:#34425a;--muted:#59657a;--rule:#dfe3ea;
 --banner:#132036;--accent:#c8102e;--accent-text:#b00d27;--accent-soft:#fdecee;
 --info:#03658d;--info-soft:#e0f2fe;--warn:#855500;--warn-soft:#fff5de;--green:#1f6b46;--green-soft:#e5f3eb;
 --font:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
}
:root[data-theme="dark"]{
 --bg:#0d1420;--card:#141d2c;--soft:#1b2537;--ink:#edf1f7;--ink2:#c7cfdc;--muted:#a8b3c5;--rule:#27324a;
 --banner:#0a101b;--accent:#d7263d;--accent-text:#ff8a98;--accent-soft:#3a1a22;
 --info:#8ed4f3;--info-soft:#142f40;--warn:#f3cc79;--warn-soft:#332b1b;--green:#7fd0a5;--green-soft:#16332a;
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 var(--font)}
a{color:var(--accent-text)}
.topbar{position:sticky;top:0;z-index:20;background:var(--banner);color:#fff;border-bottom:3px solid var(--accent);padding:10px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:17px}
.brand mark{background:var(--accent);color:#fff;padding:2px 8px;border-radius:4px}
.top-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:8px;border:1px solid var(--rule);background:var(--card);color:var(--ink);font:600 13px/1.2 var(--font);cursor:pointer;text-decoration:none}
.btn:hover{filter:brightness(0.97)}
.btn--primary{background:var(--accent);border-color:var(--accent);color:#fff}
.btn--dark{background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.28);color:#fff}
.wrap{max-width:1420px;margin:0 auto;padding:16px;display:grid;gap:14px}
.panel{background:var(--card);border:1px solid var(--rule);border-radius:10px;overflow:hidden}
.tabs{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;padding:10px 12px;background:var(--soft);border-bottom:1px solid var(--rule)}
.tab{flex:none;border:1px solid var(--rule);background:var(--card);color:var(--ink2);border-radius:8px;padding:5px 10px;font:500 12px/1.3 var(--font);cursor:pointer;white-space:nowrap}
.tab.active{background:var(--banner);color:#fff;border-color:var(--banner)}
.controls{padding:12px;display:grid;gap:10px}
.search-row{display:flex;flex-wrap:wrap;gap:8px}
.search-row input{min-height:38px;padding:6px 12px;border:1px solid var(--rule);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit}
.search-row input[type="search"]{flex:1 1 260px}
.search-row input.jump{width:130px}
.filters{display:flex;flex-wrap:wrap;gap:6px}
.chip{border:1px solid var(--rule);background:var(--soft);color:var(--ink2);border-radius:999px;padding:4px 10px;font:500 12px/1.3 var(--font);cursor:pointer}
.chip.active{background:var(--ink);color:var(--card);border-color:var(--ink)}
.update-box{padding:10px 14px;background:var(--soft);border-top:1px solid var(--rule);font-size:13px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px}
.layout{display:grid;grid-template-columns:310px minmax(0,1fr);gap:16px;align-items:start}
.sidebar{position:sticky;top:72px;max-height:calc(100vh - 90px);overflow-y:auto;padding:10px}
.sidebar h3{margin:8px 4px 4px;font-size:12px;text-transform:uppercase;color:var(--muted)}
.tree-list{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.tree-btn{width:100%;text-align:left;border:0;background:transparent;color:var(--ink2);padding:5px 8px;border-radius:6px;font:12.5px/1.35 var(--font);cursor:pointer;display:flex;justify-content:space-between;gap:6px}
.tree-btn:hover{background:var(--soft);color:var(--ink)}
.tree-no{color:var(--accent-text);font-weight:700;min-width:26px}
.tree-title{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.content{display:grid;gap:12px}
.law-head{padding:14px 16px}
.law-head h1{margin:0 0 6px;font-size:20px}
.meta{font-size:12.5px;color:var(--muted);display:flex;flex-wrap:wrap;gap:12px}
.article{padding:14px 16px;display:grid;gap:8px}
.article-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:start;gap:8px;border-bottom:1px solid var(--rule);padding-bottom:6px}
.article-head h2{margin:0;font-size:16px}
.scope{font-size:12px;color:var(--muted);margin-bottom:2px}
.badges{display:flex;flex-wrap:wrap;gap:6px}
.badge{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:6px;font-size:12px;border:1px solid var(--rule);background:var(--soft);color:var(--ink2)}
.badge.seri{background:var(--info-soft);color:var(--info)}
.badge.basit{background:var(--warn-soft);color:var(--warn)}
.badge.uzlasma{background:var(--green-soft);color:var(--green)}
.badge.onodeme{background:var(--accent-soft);color:var(--accent-text)}
.para{margin:0}
@media(max-width:900px){.layout{grid-template-columns:1fr}.sidebar{position:static;max-height:300px}}
</style>
</head>
<body>
<header class="topbar">
 <div class="brand"><mark>657</mark><span>Ceza Mevzuatı (Çevrimdışı)</span></div>
 <div class="top-actions">
  <button type="button" class="btn btn--dark" id="btn-guncelle">🔄 Güncellemeleri Kontrol Et</button>
  <button type="button" class="btn btn--dark" id="btn-tema">🌓 Tema</button>
  <a class="btn btn--dark" href="https://657.com.tr/mevzuat/" target="_blank" rel="noopener">🌐 Çevrimiçi Sürüm</a>
 </div>
</header>
<main class="wrap">
 <section class="panel">
  <div class="tabs" id="law-tabs"></div>
  <div class="controls">
   <div class="search-row">
    <input type="search" id="inp-search" placeholder="Bu kanunda ara veya 'tümünde' kutusunu işaretleyin…">
    <input type="text" class="jump" id="inp-jump" placeholder="Md. git (ör. 86)">
    <button type="button" class="btn" id="btn-jump">Git</button>
    <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" id="chk-all"> Tüm kanunlarda ara</label>
   </div>
   <div class="filters" id="filter-bar"></div>
  </div>
  <div class="update-box">
   <span id="update-status">Yerel sürüm tarihi: <strong>${guncellemeTr}</strong> · 18 temel ceza kanunu gömülü (Kurulumsuz · Engeli Kaldır gerekmez)</span>
   <span id="update-link"></span>
  </div>
 </section>

 <div class="layout">
  <aside class="panel sidebar">
   <h3>Sık Kullanılan Hükümler</h3>
   <ul class="tree-list" id="bookmarks"></ul>
   <h3 id="tree-law-title">Madde Dizini</h3>
   <ul class="tree-list" id="tree-list"></ul>
  </aside>
  <section class="content">
   <div class="panel law-head" id="law-head"></div>
   <div id="articles" style="display:grid;gap:12px"></div>
  </section>
 </div>
</main>
<script type="application/json" id="mev-data">${safeJson}</script>
<script>
(function(){
 const data = JSON.parse(document.getElementById('mev-data').textContent);
 const ICONS = {
  seri: { ad: 'Seri Muhakeme (CMK 250)', ikon: '⚡' },
  basit: { ad: 'Basit Yargılama (CMK 251)', ikon: '⚖' },
  uzlasma: { ad: 'Uzlaşma (CMK 253)', ikon: '🤝' },
  onodeme: { ad: 'Önödeme (TCK 75)', ikon: '💳' },
  sikayet: { ad: 'Şikâyete Tabi', ikon: '📝' }
 };
 const BOOKMARKS = [
  ['5237','m29','Haksız Tahrik (TCK 29)'],['5237','m31','Yaş Küçüklüğü (TCK 31)'],['5237','m51','Erteleme (TCK 51)'],
  ['5237','m75','Önödeme (TCK 75)'],['5237','m86','Kasten Yaralama (TCK 86)'],['5237','m106','Tehdit (TCK 106)'],
  ['5237','m125','Hakaret (TCK 125)'],['5237','m141','Hırsızlık (TCK 141)'],['5271','m250','Seri Muhakeme (CMK 250)'],
  ['5271','m251','Basit Yargılama (CMK 251)'],['5271','m253','Uzlaştırma (CMK 253)'],['5271','m231','HAGB (CMK 231)'],
  ['5275','m107','Koşullu Salıverilme (5275/107)']
 ];
 let activeNo = '5237', activeFilter = 'hepsi';
 const tabsEl = document.getElementById('law-tabs');
 const filterEl = document.getElementById('filter-bar');
 const searchEl = document.getElementById('inp-search');
 const jumpEl = document.getElementById('inp-jump');
 const chkAll = document.getElementById('chk-all');
 const articlesEl = document.getElementById('articles');
 const treeEl = document.getElementById('tree-list');
 const headEl = document.getElementById('law-head');
 const bmEl = document.getElementById('bookmarks');

 const savedTheme = localStorage.getItem('657:mev-tema');
 if (savedTheme === 'dark') document.documentElement.dataset.theme = 'dark';
 document.getElementById('btn-tema').onclick = () => {
  const dark = document.documentElement.dataset.theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('657:mev-tema', dark ? 'light' : 'dark'); } catch(e){}
 };

 bmEl.innerHTML = BOOKMARKS.map(([no,id,label]) =>
  '<li><button type="button" class="tree-btn" data-bm="' + no + ':' + id + '"><span>' + label + '</span></button></li>'
 ).join('');
 bmEl.onclick = e => {
  const btn = e.target.closest('[data-bm]');
  if (!btn) return;
  const [no,id] = btn.dataset.bm.split(':');
  activeNo = no; activeFilter = 'hepsi'; searchEl.value = ''; chkAll.checked = false;
  render(id);
 };

 function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

 function renderTabs(){
  tabsEl.innerHTML = data.kanunlar.map(k =>
   '<button type="button" class="tab' + (k.no === activeNo ? ' active' : '') + '" data-no="' + k.no + '"><strong>' + k.no + '</strong> ' + esc(k.kisaAd) + '</button>'
  ).join('');
 }
 tabsEl.onclick = e => {
  const b = e.target.closest('[data-no]');
  if (!b) return;
  activeNo = b.dataset.no; activeFilter = 'hepsi';
  render();
 };

 function renderFilters(law){
  const btns = [['hepsi', 'Tümü (' + law.maddeler.length + ')']];
  Object.keys(ICONS).forEach(tur => {
   const n = law.maddeler.filter(m => m.isaretler.some(x => x.tur === tur)).length;
   if (n) btns.push([tur, ICONS[tur].ikon + ' ' + ICONS[tur].ad + ' (' + n + ')']);
  });
  filterEl.innerHTML = btns.map(([id, label]) =>
   '<button type="button" class="chip' + (activeFilter === id ? ' active' : '') + '" data-f="' + id + '">' + esc(label) + '</button>'
  ).join('');
 }
 filterEl.onclick = e => {
  const b = e.target.closest('[data-f]');
  if (!b) return;
  activeFilter = b.dataset.f;
  render();
 };

 function render(scrollToId){
  const law = data.kanunlar.find(k => k.no === activeNo) || data.kanunlar[0];
  renderTabs();
  renderFilters(law);
  headEl.innerHTML = '<h1>' + esc(law.no) + ' sayılı ' + esc(law.ad) + '</h1><div class="meta"><span>Kabul: ' + esc(law.kabulTarihi || '—') + '</span><span>RG: ' + esc(law.rgTarih ? law.rgTarih + ' / ' + law.rgSayi : '—') + '</span><span>Sürüm: <code>' + esc(law.surumHash) + '</code></span><a href="' + esc(law.mevzuatUrl) + '" target="_blank" rel="noopener">mevzuat.gov.tr ↗</a></div>';

  const q = searchEl.value.trim().toLocaleLowerCase('tr-TR');
  const pool = chkAll.checked
   ? data.kanunlar.flatMap(k => k.maddeler.map(m => ({ law: k, m })))
   : law.maddeler.map(m => ({ law, m }));

  const filtered = pool.filter(({ m }) => {
   const okF = activeFilter === 'hepsi' || m.isaretler.some(x => x.tur === activeFilter);
   const okQ = !q || (m.no + ' ' + m.baslik + ' ' + m.fikralar.join(' ')).toLocaleLowerCase('tr-TR').includes(q);
   return okF && okQ;
  });

  treeEl.innerHTML = law.maddeler.map(m =>
   '<li><button type="button" class="tree-btn" data-jump="' + m.id + '"><span class="tree-no">' + esc(m.no) + '</span><span class="tree-title">' + esc(m.baslik) + '</span><span>' + m.isaretler.map(x => ICONS[x.tur].ikon).join('') + '</span></button></li>'
  ).join('');

  const visible = chkAll.checked && !q && activeFilter === 'hepsi' ? filtered.slice(0, 100) : filtered;
  articlesEl.innerHTML = visible.length ? visible.map(({ law: k, m }) => {
   const badges = m.isaretler.map(x => '<span class="badge ' + x.tur + '">' + ICONS[x.tur].ikon + ' <strong>' + esc(x.ad) + ':</strong> ' + esc(x.not) + '</span>').join('');
   const paras = m.fikralar.map(p => '<p class="para">' + esc(p) + '</p>').join('');
   return '<article class="panel article" id="art-' + k.no + '-' + m.id + '"><div class="article-head"><div>' +
    (m.kapsam ? '<div class="scope">' + esc(k.kisaAd + ' · ' + m.kapsam) + '</div>' : '') +
    '<h2>Madde ' + esc(m.no) + (m.baslik !== 'Madde ' + m.no ? ' · ' + esc(m.baslik) : '') + '</h2></div>' +
    '<button type="button" class="btn" data-copy="' + k.no + ':' + m.id + '">Kopyala</button></div>' +
    (badges ? '<div class="badges">' + badges + '</div>' : '') +
    paras + '</article>';
  }).join('') : '<div class="panel article">Eşleşen madde bulunamadı.</div>';

  if (scrollToId) {
   const el = document.getElementById('art-' + law.no + '-' + scrollToId);
   if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
 }

 treeEl.onclick = e => {
  const b = e.target.closest('[data-jump]');
  if (!b) return;
  const el = document.getElementById('art-' + activeNo + '-' + b.dataset.jump);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
 };

 articlesEl.onclick = e => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  const [no, id] = b.dataset.copy.split(':');
  const card = document.getElementById('art-' + no + '-' + id);
  if (!card) return;
  const txt = card.querySelector('h2').textContent + '\\n' + [...card.querySelectorAll('.para')].map(p => p.textContent).join('\\n');
  if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => { b.textContent = 'Kopyalandı'; setTimeout(() => b.textContent = 'Kopyala', 1200); });
 };

 function jumpToMadde(){
  const raw = jumpEl.value.trim().toLocaleLowerCase('tr-TR').replace(/^madde\\s+/i, '');
  if (!raw) return;
  const law = data.kanunlar.find(k => k.no === activeNo) || data.kanunlar[0];
  const m = law.maddeler.find(x => x.no.toLocaleLowerCase('tr-TR') === raw || x.id === 'm' + raw || x.id === raw);
  if (m) {
   activeFilter = 'hepsi'; searchEl.value = ''; chkAll.checked = false;
   render(m.id);
  }
 }
 document.getElementById('btn-jump').onclick = jumpToMadde;
 jumpEl.onkeydown = e => { if (e.key === 'Enter') jumpToMadde(); };

 let t = 0;
 searchEl.oninput = () => { clearTimeout(t); t = setTimeout(() => render(), 150); };
 chkAll.onchange = () => render();

 document.getElementById('btn-guncelle').onclick = async () => {
  const st = document.getElementById('update-status');
  const lk = document.getElementById('update-link');
  st.textContent = '657.com.tr sunucusundan sürüm bilgisi kontrol ediliyor…';
  try {
   const res = await fetch(data.surumJsonUrl, { cache: 'no-store' });
   if (!res.ok) throw new Error('HTTP ' + res.status);
   const remote = await res.json();
   const yerelHarita = Object.fromEntries(data.kanunlar.map(k => [k.no, k.surumHash]));
   const degisenler = (remote.kanunlar || []).filter(k => yerelHarita[k.no] !== k.surumHash);
   if (!degisenler.length) {
    st.innerHTML = '<strong>Güncelsiniz:</strong> Tüm 18 kanun 657.com.tr üzerindeki en son mevzuat.gov.tr sürümüyle aynıdır.';
    lk.innerHTML = '';
   } else {
    st.innerHTML = '<strong>Yeni güncelleme var:</strong> ' + degisenler.map(k => esc(k.no + ' ' + k.kisaAd)).join(', ');
    lk.innerHTML = '<a class="btn btn--primary" href="' + esc(remote.indirmeUrl || data.indirmeUrl) + '" download="657-ceza-mevzuati.html">⬇ Güncel Tek Dosyayı İndir</a>';
   }
  } catch (err) {
   st.innerHTML = 'Doğrudan bağlantı kurulamadı (çevrimdışı veya kurum güvenlik duvarı). Güncel sürümü kontrol etmek için çevrimiçi sayfayı açın:';
   lk.innerHTML = '<a class="btn btn--primary" href="https://657.com.tr/mevzuat/" target="_blank" rel="noopener">657.com.tr/mevzuat ↗</a>';
  }
 };

 render();
})();
</script>
</body>
</html>
`;

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, html, 'utf8');
const mb = (Buffer.byteLength(html, 'utf8') / (1024 * 1024)).toFixed(2);
console.log(`[mevzuat paket] ${kanunlar.length} kanun -> ${OUT_FILE} (${mb} MB)`);
