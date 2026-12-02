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
  cekApiUrl: 'https://657.com.tr/_657-servis/api/mevzuat/cek',
  indirmeUrl: 'https://657.com.tr/dosyalar/657-ceza-mevzuati.html',
  kanunlar,
};

const safeJson = JSON.stringify(bundleData).replace(/</g, '\\u003c');
const guncellemeTr = new Date(katalog.guncellemeTarihi).toLocaleDateString('tr-TR', {
  timeZone: 'Europe/Istanbul',
});

const clientRuntime = String.raw`(function(){
 const data = JSON.parse(document.getElementById('mev-data').textContent);
 const ICONS = {
  seri: { ad: 'Seri Muhakeme', ikon: '⚡', not: 'CMK m. 250 kapsamında Cumhuriyet savcısının teklifi ve şüphelinin kabulüyle uygulanan seri muhakeme.' },
  basit: { ad: 'Basit Yargılama', ikon: '⚖', not: 'CMK m. 251 uyarınca üst sınırı 2 yıl veya daha az hapis / adlî para cezası gerektiren fıkralar.' },
  uzlasma: { ad: 'Uzlaşma', ikon: '🤝', not: 'CMK m. 253 uyarınca şikâyete bağlı veya katalog kapsamındaki suçlarda uzlaştırma.' },
  arabuluculuk: { ad: 'Arabuluculuk', ikon: '🤲', not: '6325 s. Kanun kapsamında dava şartı veya ihtiyari arabuluculuk.' },
  onodeme: { ad: 'Önödeme', ikon: '💳', not: 'TCK m. 75 kapsamında yalnız adlî para cezası veya 6 ayı aşmayan hapis.' },
  sikayet: { ad: 'Şikâyete Tabi', ikon: '📝', not: 'Soruşturulması veya kovuşturulması şikâyete bağlı hüküm içerir.' }
 };
 const QUICK_LAWS = ['5237','5271','5275','5326','5395','6136'];
 const BOOKMARKS = [
  ['5237','m29','Haksız Tahrik (TCK 29)'],['5237','m31','Yaş Küçüklüğü (TCK 31)'],['5237','m51','Erteleme (TCK 51)'],
  ['5237','m58','Tekerrür (TCK 58)'],['5237','m73','Şikâyet (TCK 73)'],['5237','m75','Önödeme (TCK 75)'],
  ['5237','m86','Kasten Yaralama (TCK 86)'],['5237','m106','Tehdit (TCK 106)'],['5237','m125','Hakaret (TCK 125)'],
  ['5237','m141','Hırsızlık (TCK 141)'],['5271','m250','Seri Muhakeme (CMK 250)'],['5271','m251','Basit Yargılama (CMK 251)'],
  ['5271','m253','Uzlaştırma (CMK 253)'],['5271','m231','HAGB (CMK 231)'],['5275','m107','Koşullu Salıverilme (5275/107)']
 ];
 const KANUN_HARITA = { TCK:'5237', CMK:'5271', 'CGTİK':'5275', 'CGTİHK':'5275', 'ÇKK':'5395', KABAHATLER:'5326' };
 const FAV_KEY = '657:mevzuat:favoriler';
 const OZEL_KEY = '657:mev-ozel';
 const VURGU_KEY = '657:mev-vurgu';

 function loadJson(k, def){ try{ const v = JSON.parse(localStorage.getItem(k) || 'null'); return v || def; }catch(e){ return def; } }
 function saveJson(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }

 let favoriler = loadJson(FAV_KEY, []);
 let ozel = loadJson(OZEL_KEY, { kanunlar: {}, duzenlemeler: {} });
 if (!ozel.kanunlar) ozel.kanunlar = {};
 if (!ozel.duzenlemeler) ozel.duzenlemeler = {};
 let activeNo = '5237', activeFilter = 'hepsi';

 const selEl = document.getElementById('law-select');
 const quickEl = document.getElementById('law-quick');
 const filterEl = document.getElementById('filter-bar');
 const searchEl = document.getElementById('inp-search');
 const treeSearchEl = document.getElementById('inp-tree-search');
 const jumpEl = document.getElementById('inp-jump');
 const chkAll = document.getElementById('chk-all');
 const articlesEl = document.getElementById('articles');
 const treeEl = document.getElementById('tree-list');
 const treeTitleEl = document.getElementById('tree-law-title');
 const headEl = document.getElementById('law-head');
 const bmEl = document.getElementById('bookmarks');
 const favSidebarEl = document.getElementById('fav-sidebar');
 const favListEl = document.getElementById('fav-list');
 const btnVurgu = document.getElementById('btn-vurgu');
 const btnGuncelle = document.getElementById('btn-guncelle');
 const btnEkle = document.getElementById('btn-ekle');
 const updBanner = document.getElementById('update-banner');
 const updText = document.getElementById('update-banner-text');
 const updProg = document.getElementById('update-progress');
 const updLink = document.getElementById('update-link');
 const hoverKart = document.getElementById('mev-atif-kart');
 const hoverBaslik = document.getElementById('mev-atif-baslik');
 const hoverGit = document.getElementById('mev-atif-git');
 const hoverGovde = document.getElementById('mev-atif-govde');
 const modal = document.getElementById('mev-modal');

 function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
 function tumKanunlarListesi(){ return [...data.kanunlar, ...Object.values(ozel.kanunlar)]; }

 function buildAtifLink(tam, kAd, madNo){
  const no = KANUN_HARITA[kAd.toLocaleUpperCase('tr-TR')] || '';
  if (!no) return esc(tam);
  const id = 'm' + madNo.toLowerCase().replace('/', '');
  return '<a class="mev-atif" href="https://657.com.tr/mevzuat/' + esc(no) + '/#' + esc(id) + '" data-mev-atif="' + esc(no + ':' + id) + '" data-mev-atif-etiket="' + esc(tam) + '">' + esc(tam) + '</a>';
 }

 function linkAtiflar(txt){
  const re = /\b(TCK|CMK|CGTİK|CGTİHK|ÇKK|Kabahatler)\s*(?:m\.|md\.|madde)\s*(\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?)(?:[\/\-][0-9A-Za-zÇĞİÖŞÜçğıöşü]+)*/gi;
  let out = '', last = 0, m;
  while((m = re.exec(txt)) !== null){
   if (m.index > last) out += esc(txt.slice(last, m.index));
   out += buildAtifLink(m[0], m[1], m[2]);
   last = m.index + m[0].length;
  }
  if (last < txt.length) out += esc(txt.slice(last));
  return out;
 }

 const SAYI_BIRIM = 'bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan|yüz|bin|milyon';
 const SAYI_KELIME = '(?:\\d{1,3}(?:\\.\\d{3})+|\\d+|(?:' + SAYI_BIRIM + ')(?:\\s*(?:' + SAYI_BIRIM + '))*)';
 const SAYI_DAGITIM = '(?:' + SAYI_KELIME + ')(?:er|ar|şer|şar)';
 const SAYI_SURE = '(?:yarım|' + SAYI_KELIME + '(?:\\s+buçuk)?)';
 const SURE_BIRIM = '(?:gün|hafta|ay|yıl|sene|saat)';
 const SURE_EK_IC = [
  'lar(?:d[ıiuü]r|[ıiuü]n[ıiuü]?)?',
  'ler(?:d[ıiuü]r|[ıiuü]n[ıiuü]?)?',
  'l[ıiuü]k',
  'l[ıiuü][ğg][ıiuü](?:n[ae])?',
  'larca',
  'lerce',
  'd[ıiuü]n',
  't[ıiuü]n',
  'd[ae]n',
  't[ae]n',
  'd[ıiuü]r',
  't[ıiuü]r',
  '[ıiuü]nd[ae]n',
  '[ıiuü]nd[ae]',
  'n[ıiuü]n',
  '[ıiuü]d[ıiuü]r',
  '[ıiuü]n[ıiuü]?',
  'y[ıiuü]',
  'y[ae]',
  'd[ıiuü]',
  't[ıiuü]',
  'd[ae]',
  't[ae]',
  '[ıiuü]',
  '[ae]'
 ].join('|');
 const SURE_EK = '(?:' + SURE_EK_IC + ')?';
 const SURE_SON = '(?:\\s+(?:veya\\s+)?daha\\s+(?:az|fazla)|\\s+(?:az|fazla))?(?:\\s+süre[a-zçğıöşü]*)?';
 const SURE_TEK = '(?<![a-zçğıöşü0-9])(?:en\\s+(?:az|fazla)\\s+|asgari\\s+|azami\\s+)?(?:' + SAYI_DAGITIM + '\\s+' + SURE_BIRIM + SURE_EK + '|' + SAYI_SURE + '\\s+' + SURE_BIRIM + SURE_EK + '|' + SURE_BIRIM + '(?:' + SURE_EK_IC + ')?)(?![a-zçğıöşü])';
 const SURE = SURE_TEK + SURE_SON;
 const FREKANS = SURE_BIRIM + '(?:' + SURE_EK_IC + ')\\s+(?:en\\s+(?:az|fazla)\\s+)?' + SAYI_KELIME + '\\s+(?:defa|kez)(?![a-zçğıöşü])';
 const MESAFE_BIRIM = '(?:kilometre|santimetre|metre)';
 const MESAFE = '(?<![a-zçğıöşü0-9])(?:' + SAYI_SURE + '\\s+)?' + MESAFE_BIRIM + '[a-zçğıöşü]*(?:\\s+(?:yakın|uzak))?(?:\\s+mesafe[a-zçğıöşü]*)?(?![a-zçğıöşü])';
 const HAPIS = 'hapis(?:\\s+cezas[ıiuüa-zçğıöşü]*)?';
 const CEZA = '(?:' + SURE_TEK + '(?:\\s+' + SURE_TEK + ')?(?:\\s+kadar)?' + SURE_SON + '\\s+(?:olan\\s+)?' + HAPIS + '|' + SURE_TEK + '\\s+az\\s+ol(?:a)?ma(?:z|mak(?:\\s+üzere)?)(?:\\s+(?:olan\\s+)?' + HAPIS + ')?|(?:ağırlaştırılmış\\s+)?müebbet\\s+' + HAPIS + ')';
 const PARA_TUTAR = '(?<![a-zçğıöşü0-9])' + SAYI_KELIME + '\\s+(?:Türk\\s+lirası|TL|lira)(?:ndan|nden|na|ne|n[ıi]|s[ıi]|ya|ye|y[ıi]|dan|den|dır|dir|lık|lik)?(?![a-zçğıöşü])';
 const GUN_ARALIK = '(?<![a-zçğıöşü0-9])(?:' + SAYI_KELIME + '\\s+)?günden\\s+(?:' + SAYI_KELIME + '\\s+)?güne\\s+kadar';
 const PARA_CEZASI = '(?:adl[îi]|idar[îi])\\s+para\\s+cezas[a-zçğıöşü]*';
 const PARA = '(?:' + GUN_ARALIK + '\\s+)?(?:' + PARA_TUTAR + '(?:\\s+' + PARA_TUTAR + ')?(?:\\s+kadar)?(?:\\s+(?:daha\\s+)?' + PARA_CEZASI + ')?|' + PARA_CEZASI + ')';
 const KESIR_EK = '(?:s[ıiuü]n[ıiuü]n|s[ıiuü]n[ıiuü]|s[ıiuü]nd[ae]n|s[ıiuü]n[ae]|s[ıiuü]|[ıiuü]s[ıiuü]|[ıiuü]n[ıiuü]n|[ıiuü]n[ıiuü]?|[ıiuü]nd[ae]n|[ıiuü]nd[ae]|[ıiuü]n[ae]|nd[ae]n|nd[ae]|n[ıiuü]n|n[ıiuü]|d[ae]n|d[ae]|t[ae]n|t[ae]|y[ae]|[ıiuü]|[ae])?';
 const KESIR_ALT = '(?:bir|iki|üç|dört|dörd|beş|altı|yedi|sekiz|dokuz)';
 const KESIR = '(?:(?<![a-zçğıöşü])yarı' + KESIR_EK + '|(?<![a-zçğıöşü])(?:üçte|dörtte|beşte|altıda|yedide|sekizde|dokuzda|onda|yüzde)\\s+(?:' + SAYI_KELIME + '|' + KESIR_ALT + ')' + KESIR_EK + ')(?![a-zçğıöşü])';
 const KAT = '(?<![a-zçğıöşü])' + SAYI_SURE + '\\s+kat(?:[ıiuü](?:n[ıiuü]n|n[ıiuü]|nd[ae]n|nd[ae]|n[ae])?|lar[ıiuü]?)?(?![a-zçğıöşü])';
 const ORAN_TEK = '(?:' + KESIR + '|' + KAT + ')';
 const ORAN = ORAN_TEK + '(?:\\s*(?:-|–|ile|veya)?\\s*' + ORAN_TEK + ')?(?:\\s+(?:kadar[ıiuü]?|oran[ıi](?:nda|na|n[ıi])?))?';
 const ORAN_EYLEM_ARASI = '[^.;:]{0,60}?';
 const ARTIRIM = ORAN + ORAN_EYLEM_ARASI + '(?:artırıl|arttırıl|artırım)[a-zçğıöşü]*';
 const INDIRIM = ORAN + ORAN_EYLEM_ARASI + '(?:indiril|azaltıl|tahsil)[a-zçğıöşü]*|ceza(?:ya|sına|sından|dan|da)?\\s+(?:hükmolunmaz|verilmez)|cezadan\\s+[^.;:]{0,30}?\\s+indirim';
 const FORMAT_TOKENS = [
  ['numara', /^(?:Madde|Ek\s+Madde|Geçici\s+Madde|Mükerrer\s+Madde)\s+\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?\s*[–—-]/],
  ['numara', /(?:^|(?<=[\s–—-]))\(\d+(?:\/[A-Za-z])?\)/],
  ['numara', /^[a-zçğıöşü]\)/],
  ['degisiklik', /\((?:Ek\s+fıkra|Ek\s+cümle|Değişik(?:\s+(?:fıkra|cümle|ibare|bent))?|Mülga(?:\s+(?:fıkra|cümle|ibare|bent))?|Ek)\s*:[^)]{2,240}\)/i],
  ['atif', /\b(?:TCK|CMK|CGTİK|CGTİHK|ÇKK|Kabahatler)\s*(?:m\.|md\.|madde)\s*\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?(?:[\/\-][0-9A-Za-zÇĞİÖŞÜçğıöşü]+)*/i],
  ['ceza', new RegExp(CEZA, 'i')],
  ['para', new RegExp(PARA, 'i')],
  ['artirim', new RegExp(ARTIRIM, 'i')],
  ['indirim', new RegExp(INDIRIM, 'i')],
  ['sure', new RegExp(FREKANS, 'i')],
  ['sure', new RegExp(MESAFE, 'i')],
  ['sure', new RegExp(SURE, 'i')],
  ['oran', new RegExp(ORAN, 'i')],
  ['sikayet', /(?:mağdurun\s+)?şik[âa]yeti\s+üzerine|şik[âa]yeti\s+h[âa]linde|şik[âa]yet\s+üzerine|şik[âa]yete\s+bağlı|şik[âa]yet\s+aranmaksızın/i]
 ];

 function formatMadde(txt){
  const hits = [];
  for (const [tip, re] of FORMAT_TOKENS){
   const gre = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
   let m;
   while((m = gre.exec(txt)) !== null){
    if (!m[0]){ gre.lastIndex++; continue; }
    hits.push({ s: m.index, e: m.index + m[0].length, tip, metin: m[0] });
   }
  }
  hits.sort((a,b) => a.s - b.s || b.e - a.e);
  const pick = [];
  let cur = 0;
  for (const h of hits){ if (h.s >= cur){ pick.push(h); cur = h.e; } }
  let out = '', pos = 0;
  for (const h of pick){
   if (h.s > pos) out += esc(txt.slice(pos, h.s));
   if (h.tip === 'numara') out += '<strong class="mev-numara">' + esc(h.metin) + '</strong>';
   else if (h.tip === 'degisiklik') out += '<span class="mev-degisiklik-not">' + esc(h.metin) + '</span>';
   else if (h.tip === 'atif'){
    const ma = /^(TCK|CMK|CGTİK|CGTİHK|ÇKK|Kabahatler)\s*(?:m\.|md\.|madde)\s*(\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?)/i.exec(h.metin);
    out += ma ? buildAtifLink(h.metin, ma[1], ma[2]) : esc(h.metin);
   } else out += '<mark class="mev-v mev-v--' + h.tip + '">' + esc(h.metin) + '</mark>';
   pos = h.e;
  }
  if (pos < txt.length) out += esc(txt.slice(pos));
  return out;
 }

 function wordDiff(eski, yeni){
  const a = eski.trim().split(/\s+/), b = yeni.trim().split(/\s+/);
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--){
   for (let j = n - 1; j >= 0; j--){
    dp[i][j] = a[i] === b[j] ? dp[i+1][j+1] + 1 : Math.max(dp[i+1][j], dp[i][j+1]);
   }
  }
  const out = [];
  let i = 0, j = 0;
  while (i < m && j < n){
   if (a[i] === b[j]){ out.push(esc(b[j])); i++; j++; }
   else if (dp[i+1][j] >= dp[i][j+1]){ out.push('<del class="mev-diff-sil">' + esc(a[i++]) + '</del>'); }
   else { out.push('<ins class="mev-diff-ekle">' + esc(b[j++]) + '</ins>'); }
  }
  while (i < m) out.push('<del class="mev-diff-sil">' + esc(a[i++]) + '</del>');
  while (j < n) out.push('<ins class="mev-diff-ekle">' + esc(b[j++]) + '</ins>');
  return out.join(' ');
 }

 function effectiveMadde(k, m){
  const ed = ozel.duzenlemeler[k.no + ':' + m.id];
  return ed ? Object.assign({}, m, ed) : m;
 }

 const savedTheme = localStorage.getItem('657:mev-tema');
 if (savedTheme === 'dark') document.documentElement.dataset.theme = 'dark';
 document.getElementById('btn-tema').onclick = () => {
  const dark = document.documentElement.dataset.theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('657:mev-tema', dark ? 'light' : 'dark'); } catch(e){}
 };

 function setVurgu(on){
  document.body.classList.toggle('mev-vurgusuz', !on);
  btnVurgu.setAttribute('aria-pressed', String(on));
  btnVurgu.textContent = on ? '🎨 Vurgular: Açık' : '🎨 Vurgular: Kapalı';
  try { localStorage.setItem(VURGU_KEY, on ? '1' : '0'); } catch(e){}
 }
 setVurgu(localStorage.getItem(VURGU_KEY) !== '0');
 btnVurgu.onclick = () => setVurgu(btnVurgu.getAttribute('aria-pressed') !== 'true');

 bmEl.innerHTML = BOOKMARKS.map(([no,id,label]) =>
  '<li><button type="button" class="tree-btn" data-bm="' + no + ':' + id + '"><span class="tree-title">' + esc(label) + '</span></button></li>'
 ).join('');
 bmEl.onclick = e => {
  const btn = e.target.closest('[data-bm]');
  if (!btn) return;
  const [no,id] = btn.dataset.bm.split(':');
  activeNo = no; activeFilter = 'hepsi'; searchEl.value = ''; chkAll.checked = false;
  render(id);
 };

 function renderFavSidebar(){
  favSidebarEl.hidden = favoriler.length === 0;
  favListEl.innerHTML = favoriler.map(f =>
   '<li><button type="button" class="tree-btn" data-fav-go="' + esc(f.key) + '"><span class="tree-no">' + esc(f.no) + '</span><span class="tree-title">' + esc(f.baslik) + '</span></button></li>'
  ).join('');
 }
 favListEl.onclick = e => {
  const b = e.target.closest('[data-fav-go]');
  if (!b) return;
  const [no,id] = b.dataset.favGo.split(':');
  activeNo = no; activeFilter = 'hepsi'; searchEl.value = ''; chkAll.checked = false;
  render(id);
 };

 function renderSelectors(){
  const tumu = tumKanunlarListesi();
  selEl.innerHTML = tumu.map(k =>
   '<option value="' + esc(k.no) + '"' + (k.no === activeNo ? ' selected' : '') + '>' + esc(k.no + ' · ' + k.kisaAd + ' — ' + k.ad + ' (' + k.maddeler.length + ' md.)') + '</option>'
  ).join('');
  quickEl.innerHTML = tumu.filter(k => QUICK_LAWS.includes(k.no) || ozel.kanunlar[k.no]).map(k =>
   '<button type="button" class="tab' + (k.no === activeNo ? ' active' : '') + '" data-no="' + esc(k.no) + '"><strong>' + esc(k.no) + '</strong> ' + esc(k.kisaAd) + '</button>'
  ).join('');
 }
 selEl.onchange = () => { activeNo = selEl.value; activeFilter = 'hepsi'; render(); };
 quickEl.onclick = e => {
  const b = e.target.closest('[data-no]');
  if (!b) return;
  activeNo = b.dataset.no; activeFilter = 'hepsi'; render();
 };

 function renderFilters(law){
  const favCount = law.maddeler.filter(m => favoriler.some(f => f.key === law.no + ':' + m.id)).length;
  const btns = [['hepsi', 'Tümü (' + law.maddeler.length + ')'], ['favori', '★ Sık Kullanılanlarım (' + favCount + ')']];
  Object.keys(ICONS).forEach(tur => {
   const n = law.maddeler.filter(m => effectiveMadde(law, m).isaretler.some(x => x.tur === tur)).length;
   if (n) btns.push([tur, ICONS[tur].ikon + ' ' + ICONS[tur].ad + ' (' + n + ')']);
  });
  filterEl.innerHTML = btns.map(([id, label]) =>
   '<button type="button" class="chip' + (activeFilter === id ? ' active' : '') + '" data-f="' + esc(id) + '">' + esc(label) + '</button>'
  ).join('');
 }
 filterEl.onclick = e => {
  const b = e.target.closest('[data-f]');
  if (!b) return;
  activeFilter = b.dataset.f;
  render();
 };

 function renderTree(law){
  treeTitleEl.textContent = 'Madde Dizini (' + law.maddeler.length + ')';
  const tq = (treeSearchEl.value || '').trim().toLocaleLowerCase('tr-TR');
  const liste = tq ? law.maddeler.filter(m => (m.no + ' ' + m.baslik).toLocaleLowerCase('tr-TR').includes(tq)) : law.maddeler;
  treeEl.innerHTML = liste.map(raw => {
   const m = effectiveMadde(law, raw);
   return '<li><button type="button" class="tree-btn" data-jump="' + esc(m.id) + '"><span class="tree-no">' + esc(m.no) + '</span><span class="tree-title">' + esc(m.baslik) + '</span><span>' + m.isaretler.map(x => ICONS[x.tur]?.ikon || '').join('') + '</span></button></li>';
  }).join('') || '<li class="tree-empty">Eşleşen madde yok</li>';
 }

 function render(scrollToId){
  const tumu = tumKanunlarListesi();
  const law = tumu.find(k => k.no === activeNo) || tumu[0];
  activeNo = law.no;
  renderFavSidebar();
  renderSelectors();
  renderFilters(law);
  renderTree(law);

  headEl.innerHTML = '<h1>' + esc(law.no) + ' sayılı ' + esc(law.ad) + '</h1><div class="meta"><span>Kabul: ' + esc(law.kabulTarihi || '—') + '</span><span>RG: ' + esc(law.rgTarih ? law.rgTarih + ' / ' + law.rgSayi : '—') + '</span><span>Sürüm: <code>' + esc(law.surumHash || 'yerel') + '</code></span><a href="' + esc(law.mevzuatUrl) + '" target="_blank" rel="noopener">mevzuat.gov.tr ↗</a></div>';

  const q = searchEl.value.trim().toLocaleLowerCase('tr-TR');
  const pool = chkAll.checked
   ? tumu.flatMap(k => k.maddeler.map(m => ({ law: k, m: effectiveMadde(k, m) })))
   : law.maddeler.map(m => ({ law, m: effectiveMadde(law, m) }));

  const filtered = pool.filter(({ law: k, m }) => {
   const isFav = favoriler.some(f => f.key === k.no + ':' + m.id);
   const okF = activeFilter === 'hepsi' || (activeFilter === 'favori' ? isFav : m.isaretler.some(x => x.tur === activeFilter));
   const okQ = !q || (m.no + ' ' + m.baslik + ' ' + (m.kapsam || '') + ' ' + m.fikralar.join(' ')).toLocaleLowerCase('tr-TR').includes(q);
   return okF && okQ;
  });

  const visible = chkAll.checked && !q && activeFilter === 'hepsi' ? filtered.slice(0, 100) : filtered;
  articlesEl.innerHTML = visible.length ? visible.map(({ law: k, m }) => {
   const isFav = favoriler.some(f => f.key === k.no + ':' + m.id);
   const badges = m.isaretler.map(x => '<span class="badge ' + esc(x.tur) + '">' + (ICONS[x.tur]?.ikon || '') + ' <strong>' + esc(x.ad) + ':</strong> <span>' + linkAtiflar(x.not) + '</span></span>').join('');
   const paras = m.fikralar.map(p => '<p class="para">' + formatMadde(p) + '</p>').join('');
   const hasExtra = Boolean(m.gerekce || (m.oncekiFikralar && m.oncekiFikralar.length) || (m.dipnotlar && m.dipnotlar.length));
   let extraHtml = '';
   if (hasExtra){
    const diff = m.oncekiFikralar && m.oncekiFikralar.length ? wordDiff(m.oncekiFikralar.join('\n'), m.fikralar.join('\n')) : '';
    extraHtml = '<details class="mev-ek-detay"><summary>📜 Gerekçe ve Değişiklik Geçmişi' + (diff ? ' (Önceki Hal ile Kıyasla)' : '') + '</summary><div class="mev-ek-detay__ic">' +
     (m.gerekce ? '<div class="mev-kutu"><strong>Madde Gerekçesi</strong><p class="para">' + esc(m.gerekce) + '</p></div>' : '') +
     (diff ? '<div class="mev-kutu"><strong>Önceki Hâli → Güncel Hâl Karşılaştırması</strong><p class="para">' + diff + '</p></div>' : '') +
     (m.dipnotlar && m.dipnotlar.length ? '<div class="mev-kutu"><strong>Değişiklik Dipnotları</strong><ul>' + m.dipnotlar.map(dn => '<li><strong>[' + dn.no + ']</strong> ' + esc(dn.metin) + '</li>').join('') + '</ul></div>' : '') +
     '</div></details>';
   }
   return '<article class="panel article" id="art-' + esc(k.no) + '-' + esc(m.id) + '"><div class="article-head"><div>' +
    (m.kapsam ? '<div class="scope">' + esc(k.kisaAd + ' · ' + m.kapsam) + '</div>' : '') +
    '<h2><span class="mev-madde__no">Madde ' + esc(m.no) + '</span>' + (m.baslik !== 'Madde ' + m.no ? ' · ' + esc(m.baslik) : '') + '</h2></div>' +
    '<div class="act-group">' +
    '<button type="button" class="btn fav-btn' + (isFav ? ' is-fav' : '') + '" data-fav="' + esc(k.no + ':' + m.id) + '" data-fav-ad="' + esc(k.kisaAd + ' m. ' + m.no) + '" title="Sık kullanılanlara ekle">' + (isFav ? '★' : '☆') + '</button>' +
    '<button type="button" class="btn" data-copy="' + esc(k.no + ':' + m.id) + '">Kopyala</button>' +
    '<button type="button" class="btn" data-perm="' + esc(k.no + ':' + m.id) + '" title="Kalıcı bağlantıyı kopyala ve git">#</button>' +
    '<button type="button" class="btn" data-edit="' + esc(k.no + ':' + m.id) + '" title="Düzenle">✎</button>' +
    '</div></div>' +
    (badges ? '<div class="badges">' + badges + '</div>' : '') +
    paras + extraHtml + '</article>';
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

 articlesEl.onclick = async e => {
  const copyBtn = e.target.closest('[data-copy]');
  if (copyBtn){
   const [no, id] = copyBtn.dataset.copy.split(':');
   const card = document.getElementById('art-' + no + '-' + id);
   if (!card) return;
   const txt = card.querySelector('h2').textContent + '\n' + [...card.querySelectorAll('.para')].map(p => p.textContent).join('\n');
   if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => { copyBtn.textContent = 'Kopyalandı'; setTimeout(() => copyBtn.textContent = 'Kopyala', 1200); });
   return;
  }
  const permBtn = e.target.closest('[data-perm]');
  if (permBtn){
   const [no, id] = permBtn.dataset.perm.split(':');
   const card = document.getElementById('art-' + no + '-' + id);
   const hash = '#' + no + ':' + id;
   try { history.replaceState(null, '', hash); } catch(err){}
   if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
   const siteUrl = 'https://657.com.tr/mevzuat/' + no + '/#' + id;
   try { if (navigator.clipboard) await navigator.clipboard.writeText(siteUrl); } catch(err){}
   permBtn.textContent = '# ✓';
   setTimeout(() => permBtn.textContent = '#', 1500);
   return;
  }
  const favBtn = e.target.closest('[data-fav]');
  if (favBtn){
   const key = favBtn.dataset.fav;
   const [no, id] = key.split(':');
   const idx = favoriler.findIndex(f => f.key === key);
   if (idx >= 0) favoriler.splice(idx, 1);
   else favoriler.unshift({ key, no, id, baslik: favBtn.dataset.favAd || (no + ' m. ' + id), yol: '/mevzuat/' + no + '/#' + id });
   saveJson(FAV_KEY, favoriler);
   render();
   return;
  }
  const editBtn = e.target.closest('[data-edit]');
  if (editBtn){
   const [no, id] = editBtn.dataset.edit.split(':');
   const law = tumKanunlarListesi().find(k => k.no === no);
   const raw = law?.maddeler.find(m => m.id === id);
   if (!raw) return;
   const m = effectiveMadde(law, raw);
   document.getElementById('duz-no').value = no;
   document.getElementById('duz-id').value = id;
   document.getElementById('duz-baslik').value = m.baslik;
   document.getElementById('duz-metin').value = m.fikralar.join('\n');
   document.getElementById('duz-gerekce').value = m.gerekce || '';
   const set = new Set(m.isaretler.map(x => x.tur));
   document.querySelectorAll('[name="duz-tur"]').forEach(c => { c.checked = set.has(c.value); });
   document.getElementById('duz-not').value = ozel.duzenlemeler[no + ':' + id]?.isaretler?.[0]?.not || '';
   if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
  }
 };

 function jumpToMadde(){
  const raw = jumpEl.value.trim().toLocaleLowerCase('tr-TR').replace(/^madde\s+/i, '');
  if (!raw) return;
  const law = tumKanunlarListesi().find(k => k.no === activeNo) || data.kanunlar[0];
  const m = law.maddeler.find(x => x.no.toLocaleLowerCase('tr-TR') === raw || x.id === 'm' + raw || x.id === raw);
  if (m) { activeFilter = 'hepsi'; searchEl.value = ''; chkAll.checked = false; render(m.id); }
 }
 document.getElementById('btn-jump').onclick = jumpToMadde;
 jumpEl.onkeydown = e => { if (e.key === 'Enter') jumpToMadde(); };

 let t = 0;
 searchEl.oninput = () => { clearTimeout(t); t = setTimeout(() => render(), 150); };
 treeSearchEl.oninput = () => { const law = tumKanunlarListesi().find(k => k.no === activeNo) || data.kanunlar[0]; renderTree(law); };
 chkAll.onchange = () => render();

 // Hovercard (gömülü 18 kanun üzerinden anlık)
 let hoverTimer = 0;
 function openHover(a){
  clearTimeout(hoverTimer);
  const key = a.dataset.mevAtif || '';
  const [no, id] = key.split(':');
  const law = tumKanunlarListesi().find(k => k.no === no);
  const mad = law?.maddeler.find(m => m.id === id);
  hoverBaslik.textContent = mad ? (law.kisaAd + ' Madde ' + mad.no + (mad.baslik !== 'Madde ' + mad.no ? ' · ' + mad.baslik : '')) : (a.dataset.mevAtifEtiket || key);
  hoverGit.href = a.getAttribute('href') || '#';
  hoverGovde.innerHTML = mad ? mad.fikralar.slice(0, 5).map(f => '<p class="para">' + formatMadde(f) + '</p>').join('') : '<p class="para">Madde gömülü pakette bulunamadı.</p>';
  hoverKart.hidden = false;
  const r = a.getBoundingClientRect();
  const w = Math.min(460, window.innerWidth - 24);
  hoverKart.style.left = Math.round(Math.max(12, Math.min(r.left, window.innerWidth - w - 12))) + 'px';
  hoverKart.style.top = Math.round(window.innerHeight - r.bottom > 220 ? r.bottom + 8 : Math.max(12, r.top - 220)) + 'px';
 }
 document.addEventListener('pointerover', e => { const a = e.target.closest('[data-mev-atif]'); if (a) openHover(a); });
 document.addEventListener('focusin', e => { const a = e.target.closest('[data-mev-atif]'); if (a) openHover(a); });
 document.addEventListener('pointerout', e => {
  if (e.relatedTarget && hoverKart.contains(e.relatedTarget)) return;
  if (e.target.closest('[data-mev-atif]')) hoverTimer = setTimeout(() => { hoverKart.hidden = true; }, 180);
 });
 hoverKart.addEventListener('pointerenter', () => clearTimeout(hoverTimer));
 hoverKart.addEventListener('pointerleave', () => { hoverTimer = setTimeout(() => { hoverKart.hidden = true; }, 180); });

 // Güncelleme kontrolü + progress & bildirim
 btnGuncelle.onclick = async () => {
  btnGuncelle.disabled = true;
  btnGuncelle.textContent = '⏳ Kontrol ediliyor…';
  updBanner.className = 'update-banner is-progress';
  updProg.hidden = false;
  updProg.value = 30;
  updText.textContent = '1/3 · 657.com.tr sunucusundan güncel mevzuat sürümü sorgulanıyor…';
  updLink.innerHTML = '';
  try {
   const res = await fetch(data.surumJsonUrl, { cache: 'no-store' });
   updProg.value = 70;
   updText.textContent = '2/3 · Sürüm kodları yerel 18 kanunla karşılaştırılıyor…';
   if (!res.ok) throw new Error('HTTP ' + res.status);
   const remote = await res.json();
   const yerelHarita = Object.fromEntries(data.kanunlar.map(k => [k.no, k.surumHash]));
   const degisenler = (remote.kanunlar || []).filter(k => yerelHarita[k.no] !== k.surumHash);
   updProg.value = 100;
   if (!degisenler.length) {
    updBanner.className = 'update-banner is-ok';
    updText.innerHTML = '<strong>3/3 · Güncelsiniz:</strong> Tüm 18 kanun 657.com.tr üzerindeki en son mevzuat.gov.tr sürümüyle eşleşmektedir.';
   } else {
    updBanner.className = 'update-banner is-warn';
    updText.innerHTML = '<strong>3/3 · Yeni güncelleme bulundu:</strong> ' + degisenler.map(k => esc(k.no + ' ' + k.kisaAd)).join(', ');
    updLink.innerHTML = '<a class="btn btn--primary" href="' + esc(remote.indirmeUrl || remote.indirmeYolu || data.indirmeUrl) + '" download="657-ceza-mevzuati.html">⬇ Güncel Tek Dosyayı İndir</a>';
   }
  } catch (err) {
   updProg.value = 100;
   updBanner.className = 'update-banner is-err';
   updText.innerHTML = '<strong>Bağlantı kurulamadı:</strong> Çevrimdışı ortamdasınız veya güvenlik duvarı engeli var. Çevrimiçi kontrol için bağlantıyı kullanın:';
   updLink.innerHTML = '<a class="btn btn--primary" href="https://657.com.tr/mevzuat/" target="_blank" rel="noopener">657.com.tr/mevzuat ↗</a>';
  } finally {
   btnGuncelle.disabled = false;
   btnGuncelle.textContent = '🔄 Güncellemeleri Kontrol Et';
   setTimeout(() => { updProg.hidden = true; }, 2000);
  }
 };

 // Modal: elle çekme & düzenleme & yapıştır
 btnEkle.onclick = () => {
  document.getElementById('duz-no').value = activeNo;
  if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
 };
 document.getElementById('btn-modal-kapat').onclick = () => { if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open'); };

 function parseCustomLaw(no, ad, htmlOrText){
  let lines = [];
  if (/<p\b|<div\b|<br\b/i.test(htmlOrText)){
   const doc = new DOMParser().parseFromString(htmlOrText, 'text/html');
   lines = [...doc.querySelectorAll('p, li')].map(p => p.textContent.replace(/\[\d+\]/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  }
  if (!lines.length) lines = htmlOrText.split(/\r?\n+/).map(s => s.trim()).filter(Boolean);
  const maddeler = [];
  const re = /^(Ek\s+Madde|Geçici\s+Madde|Mükerrer\s+Madde|Madde|MADDE)\s+(\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?)\s*[-–—:]?\s*(.*)$/;
  let cur = null;
  for (const s of lines){
   const mm = re.exec(s);
   if (mm){
    const id = (/ek/i.test(mm[1]) ? 'ek' : /geçici|gecici/i.test(mm[1]) ? 'gecici' : 'm') + mm[2].toLowerCase().replace('/', '');
    cur = { id, no: mm[2], baslik: 'Madde ' + mm[2], kapsam: '', fikralar: mm[3] ? ['Madde ' + mm[2] + ' – ' + mm[3]] : [], isaretler: [] };
    maddeler.push(cur);
   } else if (cur) cur.fikralar.push(s);
  }
  for (const m of maddeler){
   const g = m.fikralar.join(' ');
   if (/arabulucu/i.test(g)) m.isaretler.push({ tur:'arabuluculuk', ad:'Arabuluculuk', not:'Arabuluculuk süreci içerir (6325 s. Kanun).' });
   if (/şik[âa]yet(?:i|ine)?\s+(?:üzerine|bağlı)/i.test(g)) m.isaretler.push({ tur:'sikayet', ad:'Şikâyete Tabi', not:'Şikâyet şartı aranır.' });
   if (/uzlaşma/i.test(g)) m.isaretler.push({ tur:'uzlasma', ad:'Uzlaşma', not:'Uzlaşmaya atıf içerir (CMK m. 253).' });
  }
  return { no, kisaAd: ad || no + ' SK', ad: no + ' sayılı Mevzuat', mevzuatUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=' + no + '&MevzuatTur=1&MevzuatTertip=5', surumHash: 'ozel', maddeler };
 }

 document.getElementById('cek-form').onsubmit = async e => {
  e.preventDefault();
  const no = document.getElementById('cek-no').value.trim();
  const ad = document.getElementById('cek-ad').value.trim();
  const st = document.getElementById('cek-st');
  st.hidden = false; st.textContent = 'mevzuat.gov.tr üzerinden çekiliyor…';
  try {
   const r = await fetch(data.cekApiUrl + '?no=' + encodeURIComponent(no) + '&tur=1&tertip=5');
   const v = await r.json();
   if (!r.ok || !v.html) throw new Error();
   const kObj = parseCustomLaw(no, ad, v.html);
   if (!kObj.maddeler.length) throw new Error('Madde bulunamadı');
   ozel.kanunlar[no] = kObj; saveJson(OZEL_KEY, ozel);
   activeNo = no; render();
   if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
  } catch(err){
   st.textContent = 'Çevrimiçi proxy erişimi sağlanamadı; aşağıya metni/HTML yapıştırarak ekleyebilirsiniz.';
  }
 };

 document.getElementById('btn-yapistir').onclick = () => {
  const no = document.getElementById('cek-no').value.trim() || '9999';
  const ad = document.getElementById('cek-ad').value.trim() || (no + ' Özel');
  const txt = document.getElementById('yapistir-txt').value.trim();
  if (!txt) return;
  const kObj = parseCustomLaw(no, ad, txt);
  if (!kObj.maddeler.length) return;
  ozel.kanunlar[no] = kObj; saveJson(OZEL_KEY, ozel);
  activeNo = no; render();
  if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
 };

 document.getElementById('duz-form').onsubmit = e => {
  e.preventDefault();
  const no = document.getElementById('duz-no').value.trim();
  const id = document.getElementById('duz-id').value.trim();
  const fikralar = document.getElementById('duz-metin').value.split(/\r?\n+/).map(s => s.trim()).filter(Boolean);
  const secili = [...document.querySelectorAll('[name="duz-tur"]:checked')].map(c => ({
   tur: c.value, ad: ICONS[c.value].ad, not: document.getElementById('duz-not').value.trim() || ICONS[c.value].not
  }));
  ozel.duzenlemeler[no + ':' + id] = {
   baslik: document.getElementById('duz-baslik').value.trim() || undefined,
   fikralar: fikralar.length ? fikralar : undefined,
   gerekce: document.getElementById('duz-gerekce').value.trim() || undefined,
   isaretler: secili
  };
  saveJson(OZEL_KEY, ozel);
  render(id);
  if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
 };

 render();
})();`;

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
body{margin:0;padding-bottom:44px;background:var(--bg);color:var(--ink);font:15px/1.6 var(--font)}
a{color:var(--accent-text)}
.topbar{position:sticky;top:0;z-index:20;background:var(--banner);color:#fff;border-bottom:3px solid var(--accent);padding:10px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:17px}
.brand mark{background:var(--accent);color:#fff;padding:2px 8px;border-radius:4px}
.top-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.btn{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:8px;border:1px solid var(--rule);background:var(--card);color:var(--ink);font:600 12.5px/1.2 var(--font);cursor:pointer;text-decoration:none}
.btn:hover{filter:brightness(0.97)}
.btn--primary{background:var(--accent);border-color:var(--accent);color:#fff}
.btn--dark{background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.28);color:#fff}
.wrap{max-width:1420px;margin:0 auto;padding:16px;display:grid;gap:14px}
.panel{background:var(--card);border:1px solid var(--rule);border-radius:10px;overflow:hidden}
.selector-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;background:var(--soft);border-bottom:1px solid var(--rule)}
.law-select{flex:1 1 320px;min-width:0;max-width:100%;min-height:36px;padding:6px 10px;border:1px solid var(--rule);border-radius:8px;background:var(--card);color:var(--ink);font:inherit;font-size:13px}
.quick-laws{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.tab{border:1px solid var(--rule);background:var(--card);color:var(--ink2);border-radius:999px;padding:5px 10px;font:500 12px/1.3 var(--font);cursor:pointer;white-space:nowrap}
.tab.active{background:var(--banner);color:#fff;border-color:var(--banner)}
.controls{padding:12px;display:grid;gap:10px}
.search-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.search-row input{min-height:38px;padding:6px 12px;border:1px solid var(--rule);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit}
.search-row input[type="search"]{flex:1 1 260px}
.search-row input.jump{width:130px}
.filters{display:flex;flex-wrap:wrap;gap:6px}
.chip{border:1px solid var(--rule);background:var(--soft);color:var(--ink2);border-radius:999px;padding:4px 10px;font:500 12px/1.3 var(--font);cursor:pointer}
.chip.active{background:var(--ink);color:var(--card);border-color:var(--ink)}
.update-banner{padding:10px 14px;background:var(--soft);border-top:1px solid var(--rule);font-size:13px;display:grid;gap:6px}
.update-banner__row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px}
.update-banner.is-ok{background:var(--green-soft);color:var(--green)}
.update-banner.is-warn{background:var(--warn-soft);color:var(--warn)}
.update-banner.is-err{background:var(--accent-soft);color:var(--accent-text)}
progress{width:100%;height:6px;accent-color:var(--accent)}
.layout{display:grid;grid-template-columns:310px minmax(0,1fr);gap:16px;align-items:start}
.sidebar{position:sticky;top:72px;max-height:calc(100vh - 115px);overflow-y:auto;overflow-x:hidden;padding:10px;display:grid;gap:8px;align-content:start}
.sidebar h3{margin:6px 4px 2px;font-size:11.5px;text-transform:uppercase;color:var(--muted)}
.tree-search{width:100%;min-height:34px;padding:4px 10px;border:1px solid var(--rule);border-radius:8px;background:var(--bg);color:var(--ink);font:12.5px var(--font)}
.tree-list{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.tree-btn{width:100%;text-align:left;border:0;background:transparent;color:var(--ink2);padding:5px 8px;border-radius:6px;font:12.5px/1.35 var(--font);cursor:pointer;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:start;gap:6px;overflow-wrap:anywhere}
.tree-btn:hover{background:var(--soft);color:var(--ink)}
.tree-no{color:var(--accent-text);font-weight:700;white-space:nowrap}
.tree-title{min-width:0;overflow-wrap:anywhere}
.tree-empty{font-size:12px;color:var(--muted);padding:6px}
.content{display:grid;gap:12px}
.law-head{padding:14px 16px}
.law-head h1{margin:0 0 6px;font-size:20px}
.meta{font-size:12.5px;color:var(--muted);display:flex;flex-wrap:wrap;gap:12px}
.article{padding:14px 16px;display:grid;gap:8px;scroll-margin-top:80px}
.article-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:start;gap:8px;border-bottom:1px solid var(--rule);padding-bottom:6px}
.article-head h2{margin:0;font-size:16px}
.mev-madde__no{color:var(--accent-text)}
.act-group{display:inline-flex;flex-wrap:wrap;gap:6px}
.fav-btn.is-fav{background:var(--warn-soft);color:var(--warn);border-color:color-mix(in oklab,var(--warn) 40%,transparent)}
.scope{font-size:12px;color:var(--muted);margin-bottom:2px}
.badges{display:flex;flex-wrap:wrap;gap:6px}
.badge{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px;padding:3px 9px;border-radius:6px;font-size:12px;border:1px solid var(--rule);background:var(--soft);color:var(--ink2)}
.badge.seri{background:var(--info-soft);color:var(--info)}
.badge.basit{background:var(--warn-soft);color:var(--warn)}
.badge.uzlasma{background:var(--green-soft);color:var(--green)}
.badge.arabuluculuk{background:color-mix(in oklab,var(--info-soft) 55%,var(--green-soft));color:var(--ink)}
.badge.onodeme{background:var(--accent-soft);color:var(--accent-text)}
.para{margin:0;max-width:none;width:100%;text-align:justify;text-justify:inter-word;hyphens:auto}
.mev-numara{font-weight:700;color:var(--ink)}
.mev-degisiklik-not{color:var(--muted);font-size:0.88em}
.mev-atif{color:var(--accent-text);font-weight:600;text-decoration:underline dotted}
.mev-v{padding:1px 4px;border-radius:4px;color:inherit;font-weight:600}
.mev-v--ceza{background:rgba(245,158,11,0.22);border-bottom:1.5px solid #d97706}
.mev-v--para{background:rgba(2,132,199,0.18);border-bottom:1.5px solid #0369a1}
.mev-v--artirim{background:rgba(220,38,38,0.16);border-bottom:1.5px solid #b91c1c}
.mev-v--indirim{background:rgba(22,163,74,0.18);border-bottom:1.5px solid #15803d}
.mev-v--sure{background:rgba(13,148,136,0.18);border-bottom:1.5px solid #0f766e}
.mev-v--oran{background:rgba(99,102,241,0.16);border-bottom:1.5px solid #4338ca}
.mev-v--sikayet{background:rgba(124,58,237,0.16);border-bottom:1.5px solid #6d28d9}
body.mev-vurgusuz .mev-v{background:transparent;border-bottom:0;font-weight:inherit;padding:0}
.mev-ek-detay{border-top:1px dashed var(--rule);padding-top:6px}
.mev-ek-detay summary{cursor:pointer;font-size:12px;font-weight:600;color:var(--ink2)}
.mev-ek-detay__ic{display:grid;gap:8px;padding-top:8px}
.mev-kutu{padding:10px;border-radius:8px;background:var(--soft);border:1px solid var(--rule);display:grid;gap:4px;font-size:13px}
.mev-diff-sil{background:rgba(220,38,38,0.2);text-decoration:line-through;padding:0 3px;border-radius:3px}
.mev-diff-ekle{background:rgba(22,163,74,0.22);text-decoration:none;padding:0 3px;border-radius:3px;font-weight:600}
.hover-kart{position:fixed;z-index:60;width:min(460px,calc(100vw - 24px));max-height:300px;overflow-y:auto;padding:10px 12px;background:var(--card);border:1px solid var(--muted);box-shadow:0 12px 30px rgba(0,0,0,0.2)}
.hover-kart[hidden]{display:none}
.hover-kart__ust{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid var(--rule);padding-bottom:6px;margin-bottom:6px;font-size:12px}
dialog{width:min(740px,calc(100vw - 24px));max-height:88vh;border:1px solid var(--rule);border-radius:10px;background:var(--card);color:var(--ink);padding:0}
dialog::backdrop{background:rgba(10,16,27,0.65)}
.modal-ic{padding:14px 16px;display:grid;gap:12px;max-height:calc(88vh - 54px);overflow-y:auto}
.modal-form{display:grid;gap:8px;padding:10px;border:1px solid var(--rule);border-radius:8px;background:var(--soft)}
.modal-form label{display:grid;gap:4px;font-size:12px;font-weight:600}
.modal-form input,.modal-form textarea{padding:6px 8px;border:1px solid var(--rule);border-radius:6px;background:var(--card);color:var(--ink);font:inherit;font-weight:400}
.offline-imza{position:fixed;right:12px;bottom:10px;z-index:25;padding:5px 12px;border-radius:999px;background:var(--banner);color:#fff;font-size:11.5px;border:1px solid rgba(255,255,255,0.2);box-shadow:0 4px 14px rgba(0,0,0,0.2)}
.offline-imza a{color:#fff;font-weight:700;text-decoration:none}
@media(max-width:900px){.layout{grid-template-columns:1fr}.sidebar{position:static;max-height:320px}.offline-imza{position:static;margin:12px 16px;text-align:center}}
</style>
</head>
<body>
<header class="topbar">
 <div class="brand"><mark>657</mark><span>Ceza Mevzuatı (Çevrimdışı Tek Dosya)</span></div>
 <div class="top-actions">
  <button type="button" class="btn btn--dark" id="btn-vurgu" aria-pressed="true">🎨 Vurgular: Açık</button>
  <button type="button" class="btn btn--dark" id="btn-ekle">+ Mevzuat Çek / Ekle</button>
  <button type="button" class="btn btn--dark" id="btn-guncelle">🔄 Güncellemeleri Kontrol Et</button>
  <button type="button" class="btn btn--dark" id="btn-tema">🌓 Tema</button>
  <a class="btn btn--dark" href="https://657.com.tr/mevzuat/" target="_blank" rel="noopener">🌐 Çevrimiçi Sürüm</a>
 </div>
</header>
<main class="wrap">
 <section class="panel">
  <div class="selector-bar">
   <select class="law-select" id="law-select" aria-label="Kanun seçiniz"></select>
   <div class="quick-laws" id="law-quick"></div>
  </div>
  <div class="controls">
   <div class="search-row">
    <input type="search" id="inp-search" placeholder="Bu kanunda ara veya 'Tüm kanunlarda ara' kutusunu işaretleyin…">
    <input type="text" class="jump" id="inp-jump" placeholder="Md. git (ör. 86)">
    <button type="button" class="btn" id="btn-jump">Git</button>
    <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" id="chk-all"> Tüm kanunlarda ara</label>
   </div>
   <div class="filters" id="filter-bar"></div>
  </div>
  <div class="update-banner" id="update-banner" role="status" aria-live="polite">
   <div class="update-banner__row">
    <span id="update-banner-text">Yerel sürüm tarihi: <strong>${guncellemeTr}</strong> · 18 temel ceza kanunu gömülü (Kurulumsuz · Engeli Kaldır gerekmez)</span>
    <span id="update-link"></span>
   </div>
   <progress id="update-progress" max="100" value="0" hidden></progress>
  </div>
 </section>

 <div class="layout">
  <aside class="panel sidebar">
   <div id="fav-sidebar" hidden>
    <h3>★ Sık Kullanılanlarım</h3>
    <ul class="tree-list" id="fav-list"></ul>
   </div>
   <h3>Sık Kullanılan Hükümler</h3>
   <ul class="tree-list" id="bookmarks"></ul>
   <h3 id="tree-law-title">Madde Dizini</h3>
   <input type="search" class="tree-search" id="inp-tree-search" placeholder="Dizinde ara (madde no veya başlık)…" aria-label="Madde dizininde ara">
   <ul class="tree-list" id="tree-list"></ul>
  </aside>
  <section class="content">
   <div class="panel law-head" id="law-head"></div>
   <div id="articles" style="display:grid;gap:12px"></div>
  </section>
 </div>
</main>

<div id="mev-atif-kart" role="tooltip" class="panel hover-kart" hidden>
 <div class="hover-kart__ust">
  <strong id="mev-atif-baslik">Atıf Önizleme</strong>
  <a id="mev-atif-git" href="https://657.com.tr/mevzuat/" target="_blank" rel="noopener">Aç ↗</a>
 </div>
 <div id="mev-atif-govde" style="font-size:12.5px;display:grid;gap:5px"></div>
</div>

<dialog id="mev-modal">
 <div class="topbar" style="position:static">
  <strong>Mevzuat Çek / Düzenle</strong>
  <button type="button" class="btn btn--dark" id="btn-modal-kapat">Kapat</button>
 </div>
 <div class="modal-ic">
  <form class="modal-form" id="cek-form">
   <strong>1. mevzuat.gov.tr’den Numara ile Çek</strong>
   <div style="display:flex;flex-wrap:wrap;gap:8px">
    <label style="flex:1 1 120px">Mevzuat No <input type="text" id="cek-no" placeholder="Ör. 6325" required></label>
    <label style="flex:1 1 140px">Kısa Ad <input type="text" id="cek-ad" placeholder="Ör. HUAK"></label>
   </div>
   <button type="submit" class="btn btn--primary">mevzuat.gov.tr’den Çek</button>
   <p id="cek-st" style="margin:0;font-size:12px" hidden></p>
   <label>Veya HTML / Metni Yapıştır <textarea rows="4" id="yapistir-txt" placeholder="Madde 1 – ..."></textarea></label>
   <button type="button" class="btn" id="btn-yapistir">Yapıştırılan Metni Ayrıştır ve Aç</button>
  </form>
  <form class="modal-form" id="duz-form">
   <strong>2. Madde Metnini, Gerekçesini ve İşaretleri Düzenle</strong>
   <div style="display:flex;flex-wrap:wrap;gap:8px">
    <label style="flex:1">Kanun No <input type="text" id="duz-no" readonly></label>
    <label style="flex:1">Madde ID <input type="text" id="duz-id" required></label>
    <label style="flex:2">Başlık <input type="text" id="duz-baslik"></label>
   </div>
   <label>Metin <textarea rows="4" id="duz-metin"></textarea></label>
   <label>Gerekçe <textarea rows="2" id="duz-gerekce"></textarea></label>
   <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:12px">
    <label><input type="checkbox" name="duz-tur" value="seri"> ⚡ Seri Muhakeme</label>
    <label><input type="checkbox" name="duz-tur" value="basit"> ⚖ Basit Yargılama</label>
    <label><input type="checkbox" name="duz-tur" value="uzlasma"> 🤝 Uzlaşma</label>
    <label><input type="checkbox" name="duz-tur" value="arabuluculuk"> 🤲 Arabuluculuk</label>
    <label><input type="checkbox" name="duz-tur" value="onodeme"> 💳 Önödeme</label>
    <label><input type="checkbox" name="duz-tur" value="sikayet"> 📝 Şikâyete Tabi</label>
   </div>
   <label>İşaret Açıklaması <input type="text" id="duz-not"></label>
   <button type="submit" class="btn btn--primary">Kaydet (Bu Tarayıcı)</button>
  </form>
 </div>
</dialog>

<footer class="offline-imza">
 <a href="https://657.com.tr/mevzuat/" target="_blank" rel="noopener">657.com.tr</a> · <span>Gökhan TAŞÇI - Sakarya Yazı İşleri Müdürü</span>
</footer>

<script type="application/json" id="mev-data">${safeJson}</script>
<script>
${clientRuntime}
</script>
</body>
</html>
`;

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, html, 'utf8');
const mb = (Buffer.byteLength(html, 'utf8') / (1024 * 1024)).toFixed(2);
console.log(`[mevzuat paket] ${kanunlar.length} kanun -> ${OUT_FILE} (${mb} MB)`);
