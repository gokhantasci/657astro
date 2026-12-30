import { aracKullanildi } from './hesaplama-sayaci';
import { GECMIS_KAYIT_SINIRI } from '../lib/onparmak-gecmis-yedek';
import { EN_SIK_TURKCE_KELIMELER, TURKCE_ALINTILAR } from '../lib/klavye-calisma-modlari';
import { KELIME_GRUPLARI, grupAkisi, kelimeGrubu, yanlisKelimeSayisi } from '../lib/klavye-kelime-gruplari';
import { gunlukMetinGirisiniOlc } from '../lib/onparmak-gunluk';
import { metinHazirla, type YazimModu } from '../lib/klavye-degerlendirme';
import { beklenenHarf, dogruVurusSay } from '../lib/klavye-dogru-vurus';
import {
  type KlavyeDuzeni,
  type TusVurusu,
} from '../lib/klavye-analiz';
import {
  aktifTemaOku,
  gorunumAyarOku,
  gorunumAyarUygula,
  temaUygula,
  tercihKaydet,
  tercihOku,
  zayifTuslarV2Kaydet,
  type OnParmakTema,
} from '../lib/onparmak-depo';
import { hataliCalismaKaydet } from '../lib/klavye-hatali-kelimeler';
import {
  kronometreSesiCal,
  metronomOlustur,
  sesProfiliKaydet,
  sesProfiliOku,
  SES_SECENEKLERI,
  yeniYaziSesi,
  tusVurusSesiCal,
  type SesProfili,
} from '../lib/onparmak-ses';
import {
  telemetriVuruslariKaydet,
  tutarlilikVePatlamaHesapla,
} from '../lib/onparmak-telemetri';
import {
  donemOrtalamalariHesapla,
  donemOrtalamalariKartHTML,
  yazmaBaslangicKaydet,
  yazmaSonucGuncelle,
} from '../lib/onparmak-istatistik';

type SpeedMode = 'time' | 'count' | 'grup' | 'quotes' | 'text' | 'custom' | 'free';
type WritingStyle =
  | 'klasik'
  | 'satirici'
  | 'akis'
  | 'tek-kelime'
  | 'kayan-satir'
  | 'rehberli'
  | 'kor'
  | 'zen';

const STIL_LISTESI: [WritingStyle, string][] = [
  ['klasik', '657 Klasik'],
  ['satirici', 'Satır Üzerinde'],
  ['akis', 'Kelime Akışı'],
  ['kayan-satir', 'Kayan Satır'],
  ['tek-kelime', 'Tek Kelime (Odak)'],
  ['rehberli', 'Rehberli'],
  ['kor', 'Kör Yazma'],
  ['zen', 'Zen (Serbest)'],
];

const stilEtiketi = (st: WritingStyle) => STIL_LISTESI.find(([k]) => k === st)?.[1] || st;

const ALINTILAR = TURKCE_ALINTILAR;

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c)
  );

import { sinavAyari } from '../lib/onparmak-sinav-ayari';
import { elRehberi } from './on-parmak-eller';
import { sahneOlustur } from '../lib/onparmak-sahne';
import { hizala, netHiz, standartNotu, tekrarBolumu, type Kare } from '../lib/onparmak-tekrar-video';
import { metinAlaniAyarla } from '../lib/onparmak-metin-alani';
const root = document.querySelector<HTMLElement>('[data-op-hiz-root]');
if (root) {
  let arsivVeri: { metinler: string[]; gruplar: { id: string; baslik: string; ogeler: { ad: string; t: number; k: number }[] }[] } | null = null;
  const kayitli = tercihOku();
  const eller = elRehberi(root.parentElement!,()=>root.querySelector<HTMLInputElement|HTMLTextAreaElement>('#htInput,#htCapture'));
  const metronom = metronomOlustur();
  const kayitliSesProfili = sesProfiliOku();
  let state = {
    mode: kayitli.hizMod as SpeedMode,
    durSelect: kayitli.hizSure,
    customDur: 90,
    cntSelect: '25',
    customCnt: 40,
    wordGroup: kelimeGrubu(kayitli.hizGrup).id,
    quoteIdx: 0,
    quoteLen: 'tumu' as 'tumu' | 'kisa' | 'orta' | 'uzun',
    groupId: kayitli.grupId || 'pgm-2026',
    textIdx: kayitli.metinIdx || 0,
    customText: '',
    imla: kayitli.imla as YazimModu,
    diff: kayitli.hizZorluk as 'temel' | 'karma' | 'zor',
    kb: kayitli.klavye as KlavyeDuzeni,
    style: kayitli.stil as WritingStyle,
    numbers: false,
    punct: false,
    turkish: true,
    sound: kayitli.ses,
    soundProfile: (kayitliSesProfili === 'kapali' ? 'klasik' : kayitliSesProfili) as SesProfili,
    metronomeBpm: 0,
    clockSound: kayitli.kronometreSesi,
    failMode: 'normal' as 'normal' | 'sudden' | 'master',
    paceWpm: 0,
    vk: kayitli.hizVk as 'auto' | 'always' | 'off',
  };

  let run = {
    active: false,
    target: '',
    /** Süre bitmeden metin biterse sonuna eklenen, tek turluk metin. */
    turMetni: '',
    typed: '',
    started: 0,
    timer: null as number | null,
    backspaces: 0,
    odakTekrari: false,
    hataliKelimeler: new Map<string, number>(),
    hataliTuslar: new Map<string, number>(),
    vuruslar: [] as TusVurusu[],
    kayit: [] as Kare[],
    sonVurusMs: 0,
    secBuckets: {} as Record<number, number>,
    composing: false,
    wordsState: null as { words: string[]; statuses: boolean[]; idx: number; pageStart: number; typedWords: string[] } | null,
    beepCtx: null as AudioContext | null,
    result: null as any,
    istekId: null as string | null,
    sonTikSn: -1,
  };

  function hizTestiKimligi(): string {
    if (run.odakTekrari) return `hiz-odak-tekrari:${state.kb}`;
    if (state.mode === 'text') return `hiz-metin:${state.groupId}:${state.textIdx + 1}`;
    if (state.mode === 'grup') return `hiz-grup:${state.wordGroup}:${state.durSelect}`;
    if (state.mode === 'quotes') return `hiz-alinti:${state.quoteIdx + 1}`;
    return `hiz-${state.mode}:${state.durSelect}`;
  }

  const gorunum = typeof localStorage !== 'undefined' ? gorunumAyarOku(localStorage) : { fontFamily: 'sans' as const, cursorStyle: 'line' as const, errStyle: 'bg' as const };
  gorunumAyarUygula(gorunum);

  function fmt(sn: number) {
    const n = Math.max(0, Math.ceil(sn));
    return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  }

  function hasTimeLimit() {
    return !run.odakTekrari && state.durSelect !== '0';
  }
  function currentDur() {
    if (state.durSelect === '0') return 0;
    return state.durSelect === 'custom' ? Math.max(10, state.customDur) : Number(state.durSelect || 60);
  }
  function currentCnt() {
    return state.cntSelect === 'custom' ? Math.max(5, state.customCnt) : Number(state.cntSelect || 25);
  }
  function effectiveStyle(): WritingStyle {
    return state.mode === 'free' ? 'zen' : state.style;
  }

  function beep(ok: boolean, tur: 'normal' | 'bosluk' | 'sil' = 'normal') {
    if (!state.sound && effectiveStyle() !== 'rehberli') return;
    tusVurusSesiCal(ok, state.soundProfile, tur);
  }

  function filtreliAlintilar() {
    if (state.quoteLen === 'tumu') return ALINTILAR.map((q, i) => ({ ...q, idx: i }));
    return ALINTILAR.map((q, i) => ({ ...q, idx: i })).filter((q) => q.boyut === state.quoteLen);
  }

  function secilenMetin() {
    const grp = arsivVeri?.gruplar.find((g) => g.id === state.groupId) || arsivVeri?.gruplar[0];
    const oge = grp?.ogeler[state.textIdx] || grp?.ogeler[0];
    return (oge && arsivVeri?.metinler[oge.t]) || '';
  }

  function buildTarget() {
    if (effectiveStyle() === 'zen') return '';
    if (state.mode === 'custom') return metinHazirla(state.customText.trim() || 'Lütfen kendi metninizi yazın.', state.imla);
    if (state.mode === 'grup') {
      const adet = Math.max(70, (currentDur() || 60) * 2);
      return metinHazirla(grupAkisi(kelimeGrubu(state.wordGroup).kelimeler, adet), state.imla);
    }
    if (state.mode === 'quotes') return metinHazirla((ALINTILAR[state.quoteIdx] || ALINTILAR[0]).metin, state.imla);
    if (state.mode === 'text' && secilenMetin()) return metinHazirla(secilenMetin(), state.imla);
    let pool = [...EN_SIK_TURKCE_KELIMELER];
    if (state.diff === 'temel') pool = pool.filter((w) => w.length <= 5);
    else if (state.diff === 'zor') pool = pool.filter((w) => w.length >= 6 || /[ğşçöü]/i.test(w));
    if (state.turkish) pool.push('ağaç', 'çağdaş', 'özgürlük', 'şikâyet', 'şüpheli', 'öğle');
    if (state.numbers) pool.push('2026', '657', '90', '180', '86');
    const n = state.mode === 'count' ? currentCnt() : Math.max(70, (currentDur() || 60) * 2);
    const raw = Array.from({ length: n }, (_, i) => {
      let w = pool[(i * 7 + Math.floor(Math.random() * pool.length)) % pool.length];
      if (state.punct && i % 5 === 4) w += i % 10 === 9 ? '.' : ',';
      return w;
    }).join(' ');
    return state.imla === 'imlali' ? raw : metinHazirla(raw, state.imla);
  }

  const MOD_LISTESI: [SpeedMode, string][] = [
    ['time', 'Karışık kelimeler'],
    ['text', 'Arşivden metin'],
    ['grup', 'Kelime grubu'],
    ['quotes', 'Alıntı'],
    ['custom', 'Kendi metnim'],
    ['count', 'Kelime sayısı'],
    ['free', 'Serbest yazma'],
  ];

  const SURE_SECENEKLERI: [string, string][] = [
    ['15', '15 saniye'],
    ['30', '30 saniye'],
    ['60', '1 dakika'],
    ['120', '2 dakika'],
    ['180', '3 dakika (Resmî)'],
    ['300', '5 dakika'],
    ['600', '10 dakika'],
    ['0', 'Süresiz'],
    ['custom', 'Özel süre…'],
  ];

  const IMLA_SECENEKLERI: [YazimModu, string][] = [
    ['imlasiz', 'İmlasız (Resmî PGM/CTE)'],
    ['imlasiz-ozel', 'İmlasız (Özel)'],
    ['imlali', 'İmlalı (Yargıtay / Danıştay / HSK)'],
  ];

  let sonSecim = '';
  function renderSetup() {
    eller.yenile();
    const secim = state.mode==='text' ? state.groupId+':'+state.textIdx : '';
    const ayar = secim && sinavAyari(state.groupId);
    if (ayar && secim!==sonSecim) {
      state.durSelect=String(ayar.sure);
      state.imla=ayar.imla;
    }
    sonSecim=secim;
    const m = state.mode;
    const showWordOpts = m === 'time' || m === 'count';
    const tema = aktifTemaOku();
    const groups = arsivVeri?.gruplar || [];
    const curGrp = groups.find((g) => g.id === state.groupId) || groups[0];

    root!.innerHTML = `
      <section class="panel op-ayarlar" data-solid>
        <div class="op-ph">
          <span>◷ Hız testi ayarları</span>
          <small>Kelime/dk ve doğruluk</small>
        </div>
        <div class="op-card-body">
          <div class="ht-hizli" role="group" aria-label="Hemen başla">
            <span>Karışık kelimelerle hemen başlayın:</span>
            ${[['15', '15 sn'], ['30', '30 sn'], ['60', '1 dakika'], ['180', '3 dakika']].map(([v, l]) => `<button type="button" class="btn" data-ht-hizli="${v}">${l}</button>`).join('')}
          </div>
          <div class="op-alan">
            <label id="htModeBaslik">Ne yazacaksınız?</label>
            <div class="op-kb-row" role="group" aria-labelledby="htModeBaslik">
              ${MOD_LISTESI.map(([k, l]) => `<button type="button" class="op-kb-btn" data-ht-mode="${k}" aria-pressed="${m === k}">${l}</button>`).join('')}
            </div>
          </div>
          <div class="op-two">
            ${showWordOpts ? `
              <div class="op-alan">
                <label for="htRight">Kelime zorluğu</label>
                <select id="htRight" data-ht-set="diff">
                  <option value="temel" ${state.diff==='temel'?'selected':''}>Temel kelimeler</option>
                  <option value="karma" ${state.diff==='karma'?'selected':''}>Karma (Önerilen)</option>
                  <option value="zor" ${state.diff==='zor'?'selected':''}>Zor kelimeler</option>
                </select>
              </div>` : (m === 'grup' ? `
              <div class="op-alan">
                <label for="htWordGroup">Kelime grubu</label>
                <select id="htWordGroup" data-ht-set="wordGroup">
                  ${KELIME_GRUPLARI.map((g) => `<option value="${g.id}" ${state.wordGroup === g.id ? 'selected' : ''}>${esc(g.ad)}</option>`).join('')}
                </select>
              </div>` : m === 'quotes' ? `
              <div class="op-alan">
                <label for="htQuoteLen">Alıntı uzunluğu (${filtreliAlintilar().length} alıntı)</label>
                <select id="htQuoteLen" data-ht-set="quoteLen">
                  <option value="tumu" ${state.quoteLen==='tumu'?'selected':''}>Tümü (${ALINTILAR.length} alıntı)</option>
                  <option value="kisa" ${state.quoteLen==='kisa'?'selected':''}>Kısa (15–30 kelime)</option>
                  <option value="orta" ${state.quoteLen==='orta'?'selected':''}>Orta (30–50 kelime)</option>
                  <option value="uzun" ${state.quoteLen==='uzun'?'selected':''}>Uzun (50+ kelime)</option>
                </select>
              </div>` : '')}
          </div>

          ${m === 'quotes' ? `
            <div class="op-alan">
              <label for="htQuote">Alıntı seçimi (Anayasa, Mevzuat ve Türk Edebiyatı)</label>
              <div style="display:flex;gap:8px;align-items:center">
                <select id="htQuote" data-ht-set="quoteIdx" style="flex:1">
                  ${filtreliAlintilar().map((q) => `<option value="${q.idx}" ${state.quoteIdx === q.idx ? 'selected' : ''}>${esc(q.kaynak)} (${q.boyut})</option>`).join('')}
                </select>
                <button type="button" class="op-kb-btn" data-ht-rand-quote>Rastgele</button>
              </div>
            </div>` : ''}

          ${m === 'count' ? `
            <div class="op-alan">
              <label for="htCnt">Kelime sayısı</label>
              <select id="htCnt" data-ht-set="cntSelect">
                ${[['10','10 kelime'],['25','25 kelime'],['50','50 kelime'],['100','100 kelime'],['200','200 kelime'],['custom','Özel sayı…']].map(([v,l]) => `<option value="${v}" ${state.cntSelect===v?'selected':''}>${l}</option>`).join('')}
              </select>
            </div>` : ''}

          ${m === 'text' ? `
            <div class="op-two">
              <div class="op-alan">
                <label for="htGrp">Metin grubu</label>
                <select id="htGrp" data-ht-set="groupId">
                  ${groups.map((g) => `<option value="${esc(g.id)}" ${g.id === state.groupId ? 'selected' : ''}>${esc(g.baslik)}</option>`).join('')}
                </select>
              </div>
              <div class="op-alan">
                <label for="htTxt">Çalışma metni</label>
                <select id="htTxt" data-ht-set="textIdx">
                  ${(curGrp?.ogeler || []).map((o, i) => `<option value="${i}" ${state.textIdx === i ? 'selected' : ''}>${esc(o.ad)} (${o.k} kelime)</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="ht-onizleme">
              <p>${esc(secilenMetin().split(/\s+/).slice(0, 45).join(' ')) || 'Metinler yükleniyor…'}…</p>
              <button type="button" class="op-kb-btn" data-ht-rand-text>Rastgele metin</button>
            </div>` : ''}

          ${m === 'custom' ? `
            <div class="op-alan">
              <label for="htCustom">Kendi metnin</label>
              <textarea id="htCustom" data-ht-set="customText" rows="4" placeholder="Metninizi girin…">${esc(state.customText)}</textarea>
            </div>` : ''}

          <div class="op-two">
            <div class="op-alan">
              <label for="htDur">Süre</label>
              <select id="htDur" data-ht-set="durSelect">
                ${SURE_SECENEKLERI.filter(([v]) => !(m === 'time' && v === '0')).map(([v, l]) => `<option value="${v}" ${state.durSelect===v?'selected':''}>${l}</option>`).join('')}
              </select>
            </div>
            <div class="op-alan">
              <label for="htImla">Yazım biçimi</label>
              <select id="htImla" data-ht-set="imla" ${m === 'free' ? 'disabled' : ''}>
                ${IMLA_SECENEKLERI.map(([v, l]) => `<option value="${v}" ${state.imla===v?'selected':''}>${l}</option>`).join('')}
              </select>
            </div>
          </div>

          ${state.durSelect === 'custom' ? `
            <div class="op-alan"><label for="htCustomDur">Özel süre (sn)</label><input id="htCustomDur" type="number" min="10" max="1800" value="${state.customDur}" data-ht-set="customDur" style="width:100%"></div>` : ''}
          ${m === 'count' && state.cntSelect === 'custom' ? `
            <div class="op-alan"><label for="htCustomCnt">Özel kelime sayısı</label><input id="htCustomCnt" type="number" min="5" max="500" value="${state.customCnt}" data-ht-set="customCnt" style="width:100%"></div>` : ''}

          <div class="op-alan">
            <label>Yazım stili</label>
            <div class="op-kb-row" role="group" aria-label="Yazım stili seçimi">
              ${STIL_LISTESI.map(([k, lbl]) => {
                const aktif = effectiveStyle() === k;
                const dis = m === 'free' && k !== 'zen' ? 'disabled' : '';
                return `<button type="button" class="op-kb-btn" data-ht-style="${k}" aria-pressed="${aktif}" ${dis}>${esc(lbl)}</button>`;
              }).join('')}
            </div>
          </div>

          <div class="op-alan">
            <label>Klavye düzeni</label>
            <div class="op-kb-row" role="group" aria-label="Klavye düzeni">
              ${(['f','q','e'] as KlavyeDuzeni[]).map((k) => `<button type="button" class="op-kb-btn" data-ht-kb="${k}" aria-pressed="${state.kb===k}">${k.toUpperCase()} Klavye</button>`).join('')}
            </div>
          </div>

          <details>
            <summary style="cursor:pointer;color:var(--op-accent);font-size:13px;font-weight:550">Diğer seçenekler · Tema, sanal klavye ve ekler</summary>
            <div style="padding-top:12px;display:grid;gap:12px">
              <div class="op-two">
                <div class="op-alan">
                  <label for="htVkAdv">Sanal klavye</label>
                  <select id="htVkAdv" data-ht-set="vk">
                    <option value="auto" ${state.vk==='auto'?'selected':''}>Otomatik (Rehberli modda açık)</option>
                    <option value="always" ${state.vk==='always'?'selected':''}>Her zaman göster</option>
                    <option value="off" ${state.vk==='off'?'selected':''}>Gizle</option>
                  </select>
                </div>
                <div class="op-alan">
                  <label for="htThemeAdv">Tema</label>
                  <select id="htThemeAdv" data-ht-theme>
                    <option value="light" ${tema==='light'?'selected':''}>657 Açık</option>
                    <option value="dark" ${tema==='dark'?'selected':''}>Koyu</option>
                    <option value="nord" ${tema==='nord'?'selected':''}>Nord</option>
                  </select>
                </div>
              </div>
              <div class="op-two">
                <div class="op-alan">
                  <label for="htFailMode">Hata kuralı</label>
                  <select id="htFailMode" data-ht-set="failMode">
                    <option value="normal" ${state.failMode==='normal'?'selected':''}>Normal (serbest devam)</option>
                    <option value="sudden" ${state.failMode==='sudden'?'selected':''}>İlk hatada bitir (Sudden Death)</option>
                    <option value="master" ${state.failMode==='master'?'selected':''}>Hatasız kelime (Master)</option>
                  </select>
                </div>
                <div class="op-alan">
                  <label for="htPaceWpm">Hedef tempo (Pace)</label>
                  <select id="htPaceWpm" data-ht-set="paceWpm">
                    <option value="0" ${state.paceWpm===0?'selected':''}>Kapalı</option>
                    <option value="30" ${state.paceWpm===30?'selected':''}>30 kelime/dk (90 net barajı)</option>
                    <option value="40" ${state.paceWpm===40?'selected':''}>40 kelime/dk (120 net hedefi)</option>
                    <option value="50" ${state.paceWpm===50?'selected':''}>50 kelime/dk (150 net ileri)</option>
                    <option value="60" ${state.paceWpm===60?'selected':''}>60 kelime/dk (180 net şampiyon)</option>
                  </select>
                </div>
              </div>
              <div class="op-two">
                <div class="op-alan">
                  <label for="htSoundProfile">Klavye ses profili</label>
                  <select id="htSoundProfile" data-ht-set="soundProfile">
                    ${SES_SECENEKLERI.map(([id, ad]) => `<option value="${id}" ${state.soundProfile === id ? 'selected' : ''}>${ad}</option>`).join('')}
                    <option value="rastgele" ${state.soundProfile==='rastgele'?'selected':''}>Rastgele (her yazıda başka ses)</option>
                  </select>
                </div>
                <div class="op-alan">
                  <label for="htMetronome">Intersteno ritim metronomu</label>
                  <select id="htMetronome" data-ht-set="metronomeBpm">
                    <option value="0" ${state.metronomeBpm===0?'selected':''}>Kapalı</option>
                    <option value="150" ${state.metronomeBpm===150?'selected':''}>dakikada 150 vuruş (~30 kelime/dk)</option>
                    <option value="200" ${state.metronomeBpm===200?'selected':''}>dakikada 200 vuruş (~40 kelime/dk)</option>
                    <option value="250" ${state.metronomeBpm===250?'selected':''}>dakikada 250 vuruş (~50 kelime/dk)</option>
                    <option value="300" ${state.metronomeBpm===300?'selected':''}>dakikada 300 vuruş (~60 kelime/dk)</option>
                    <option value="350" ${state.metronomeBpm===350?'selected':''}>dakikada 350 vuruş (~70 kelime/dk)</option>
                    <option value="400" ${state.metronomeBpm===400?'selected':''}>dakikada 400 vuruş (~80 kelime/dk)</option>
                  </select>
                </div>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:10px 18px">
                ${showWordOpts ? `
                  <label style="display:flex;gap:8px;align-items:center;font-size:13px;color:var(--op-fg)"><input type="checkbox" data-ht-set="numbers" ${state.numbers?'checked':''}> Sayılar</label>
                  <label style="display:flex;gap:8px;align-items:center;font-size:13px;color:var(--op-fg)"><input type="checkbox" data-ht-set="punct" ${state.punct?'checked':''}> Noktalama işaretleri</label>
                  <label style="display:flex;gap:8px;align-items:center;font-size:13px;color:var(--op-fg)"><input type="checkbox" data-ht-set="turkish" ${state.turkish?'checked':''}> Türkçe karakterler</label>` : ''}
                <label style="display:flex;gap:8px;align-items:center;font-size:13px;color:var(--op-fg)"><input type="checkbox" data-ht-set="sound" ${state.sound?'checked':''}> Klavye tuş sesi</label>
                <label style="display:flex;gap:8px;align-items:center;font-size:13px;color:var(--op-fg)"><input type="checkbox" data-ht-set="clockSound" ${state.clockSound?'checked':''}> Kronometre saati sesi</label>
              </div>
            </div>
          </details>

          <div class="op-sep"></div>
          <div class="op-card-foot">
            <small style="color:var(--op-muted)">Kelime/dk hesabı kâtiplik resmî puanından ayrı sunulur.</small>
            <button type="button" class="op-btn-primary" data-ht-start>Çalışmayı başlat →</button>
          </div>
        </div>
      </section>`;
  }

  function startRun(keep = false, tekrarMetni = '') {
    if (!keep) yeniYaziSesi();
    eller.sifirla();
    if (run.timer) window.clearInterval(run.timer);
    metronom.durdur();
    run.active = true;
    if (!keep) {
      run.odakTekrari = Boolean(tekrarMetni);
      run.turMetni = tekrarMetni || buildTarget();
    }
    run.target = run.turMetni;
    run.typed = '';
    run.istekId = null;
    run.started = 0;
    run.backspaces = 0;
    run.hataliKelimeler.clear();
    run.hataliTuslar.clear();
    run.vuruslar = [];
    run.kayit = [];
    run.sonVurusMs = 0;
    run.secBuckets = {};
    run.result = null;
    const st = effectiveStyle();
    run.wordsState = st === 'akis'
      ? { words: run.target.split(/\s+/), statuses: [], idx: 0, pageStart: 0, typedWords: [] }
      : null;
    renderStage();
    // Metin, yazı kutusu ve klavye tek ekranda: yazma kartı üst şeridin hemen altına gelir.
    // Klavye çizilip sayfa uzadıktan sonra kaydırılır; yoksa kaydırma yarım kalır.
    window.setTimeout(() => {
      const kart = root!.querySelector<HTMLElement>('.panel:not(.op-ayarlar)');
      if (!kart) return;
      const ust = (document.querySelector<HTMLElement>('header.sub-bar')?.offsetHeight ?? 0) + 18;
      window.scrollTo({ top: kart.getBoundingClientRect().top + window.scrollY - ust });
    }, 150);
  }

  /** Süre varken metin biterse aynı metin baştan eklenir; yazı kesilmez. */
  function tekrarEdilirMi() {
    return hasTimeLimit() && state.mode !== 'count' && effectiveStyle() !== 'zen';
  }

  function denemedekiHatalariKaydet(onceki: string, yazilan: string) {
    const hedef = run.wordsState ? run.wordsState.words[run.wordsState.idx] ?? '' : run.target;
    if (!hedef || effectiveStyle() === 'zen') return;
    let bas = 0;
    while (bas < onceki.length && bas < yazilan.length && onceki[bas] === yazilan[bas]) bas++;
    let son = yazilan.length;
    let eskiSon = onceki.length;
    while (son > bas && eskiSon > bas && yazilan[son - 1] === onceki[eskiSon - 1]) {
      son--;
      eskiSon--;
    }
    const etkilenenKelimeler = new Set<string>();
    for (let i = bas; i < son; i++) {
      const { harf: beklenen, kelime } = beklenenHarf(hedef, yazilan, i);
      if (!beklenen || beklenen === yazilan[i]) continue;
      etkilenenKelimeler.add(kelime);
      const tus = beklenen.toLocaleLowerCase('tr-TR');
      if (/^\p{L}$/u.test(tus)) run.hataliTuslar.set(tus, (run.hataliTuslar.get(tus) ?? 0) + 1);
    }
    for (const kelime of etkilenenKelimeler) {
      if (kelime && kelime.length <= 40) run.hataliKelimeler.set(kelime, (run.hataliKelimeler.get(kelime) ?? 0) + 1);
    }
  }

  let sahne: ReturnType<typeof sahneOlustur> | null = null;

  /** Tekrar oynatma için o ana kadar yazılan metin ve zamanı. */
  function kareEkle() {
    const input = root!.querySelector<HTMLInputElement>('#htInput,#htCapture');
    const v = run.wordsState ? [...run.wordsState.typedWords, input?.value ?? ''].join(' ') : run.typed;
    if (run.started && v !== (run.kayit.at(-1)?.v ?? '') && run.kayit.length < 6000) run.kayit.push({ t: performance.now() - run.started, v });
  }

  function renderStage() {
    const st = effectiveStyle();
    const showVK = state.vk !== 'off';
    let stageBody = '';
    if (st === 'satirici') {
      stageBody = `
        <div class="ht-inline-stage" id="htInlineStage" tabindex="0" style="position:relative;padding:16px;border:1px solid var(--op-line);border-radius:6px;background:var(--op-bg);cursor:text;min-height:150px;max-height:220px;overflow-y:auto">
          <div id="htPaceCaret" class="ht-pace-caret" hidden aria-hidden="true"></div>
          <div id="htInlineTarget" style="font-family:var(--op-type-font);font-size:1.3rem;line-height:1.85"></div>
          <input id="htCapture" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Satır içi yazma alanı" style="position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;border:0;padding:0;pointer-events:none">
        </div>
        <small style="display:block;margin-top:6px;color:var(--op-muted)">Doğrudan metin üzerine yazın.${state.paceWpm > 0 ? ` Hayalet hedef imleci: ${state.paceWpm} kelime/dk.` : ''}</small>`;
    } else if (st === 'akis') {
      stageBody = `
        <div id="htWordStream" style="display:flex;flex-wrap:wrap;gap:6px 10px;padding:14px;border:1px solid var(--op-line);border-radius:6px;background:var(--op-bg);margin-bottom:12px"></div>
        <input id="htInput" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Kelimeyi yazıp boşluğa basın…" style="width:100%;font-size:1.15rem;padding:11px 13px">`;
    } else if (st === 'tek-kelime') {
      stageBody = `
        <div style="text-align:center;padding:32px 14px;border:1px solid var(--op-line);border-radius:6px;background:var(--op-bg);margin-bottom:12px">
          <div id="htFocusMain" style="font-size:2.2rem;font-weight:750;color:var(--op-heading)"></div>
          <div id="htFocusNext" style="font-size:0.95rem;color:var(--op-muted);margin-top:6px"></div>
        </div>
        <textarea id="htInput" rows="4" spellcheck="false" autocomplete="off" style="width:100%;font-size:1.15rem" placeholder="Kelimeyi yazın…"></textarea>`;
    } else if (st === 'kayan-satir') {
      stageBody = `
        <div id="htScrollTrack" style="padding:16px;border:1px solid var(--op-line);border-radius:6px;background:var(--op-bg);font-family:var(--font-mono,monospace);font-size:1.45rem;white-space:nowrap;overflow:hidden;margin-bottom:12px"></div>
        <textarea id="htInput" rows="4" spellcheck="false" autocomplete="off" style="width:100%;font-size:1.15rem" placeholder="Kayan satırı izleyin…"></textarea>`;
    } else if (st === 'kor') {
      stageBody = `
        <div id="htSource" style="padding:15px;border:1px solid var(--op-line);border-radius:6px;background:var(--op-bg);font-size:1.2rem;line-height:1.8;margin-bottom:12px">${esc(run.target)}</div>
        <textarea id="htInput" rows="4" spellcheck="false" autocomplete="off" style="width:100%;font-size:1.15rem;-webkit-text-security:disc" placeholder="Yazılan karakterler gizlenir…"></textarea>`;
    } else if (st === 'zen') {
      stageBody = `
        <div style="padding:10px 12px;border:1px solid var(--op-line);border-radius:6px;background:var(--op-bg);font-size:13px;color:var(--op-muted);margin-bottom:10px">Serbest yazma (Zen) — referans metin yoktur, doğruluk oranı hesaplanmaz.</div>
        <textarea id="htInput" rows="6" spellcheck="false" autocomplete="off" style="width:100%;font-size:1.15rem" placeholder="Serbestçe yazmaya başlayın…"></textarea>`;
    } else {
      stageBody = `
        <div id="htSource" style="max-height:min(200px,17vh);overflow-y:auto;padding:15px;border:1px solid var(--op-line);border-radius:6px;background:var(--op-bg);font-size:1.2rem;line-height:1.85;margin-bottom:12px"></div>
        <textarea id="htInput" rows="5" spellcheck="false" autocomplete="off" style="width:100%;font-size:1.15rem;height:min(190px,13vh);min-height:64px" placeholder="Yazmaya başlayınız…"></textarea>`;
    }

    const timed = hasTimeLimit();
    const stageDurOpts = SURE_SECENEKLERI.filter(([v]) => v !== 'custom' && !(state.mode === 'time' && v === '0'));
    const curDurVal = state.durSelect === 'custom' ? 'custom' : state.durSelect;

    root!.innerHTML = `
      <div>
        <div class="panel op-ayarlar" data-solid style="margin-bottom:14px">
          <div class="op-card-body" style="padding:12px 16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <div class="op-kb-row" role="group" aria-label="Klavye düzeni" style="margin:0">
                ${(['f','q','e'] as KlavyeDuzeni[]).map((k) => `<button type="button" class="op-kb-btn" data-ht-stage-kb="${k}" aria-pressed="${state.kb===k}">${k.toUpperCase()}</button>`).join('')}
              </div>
              ${run.odakTekrari ? '<span>Hatalı kelime tekrarı · Süresiz</span>' : `<select aria-label="Süre seçimi" data-ht-stage-dur style="border:1px solid var(--op-line);border-radius:6px;background:var(--op-panel);color:var(--op-fg);padding:7px 10px;font-size:13.5px">
                ${stageDurOpts.map(([v, lbl]) => `<option value="${v}" ${curDurVal===v?'selected':''}>${esc(lbl)}</option>`).join('')}
                ${curDurVal === 'custom' ? `<option value="custom" selected>${currentDur()} sn (Özel)</option>` : ''}
              </select>`}
              <select aria-label="Yazım biçimi" data-ht-stage-imla style="border:1px solid var(--op-line);border-radius:6px;background:var(--op-panel);color:var(--op-fg);padding:7px 10px;font-size:13.5px" ${state.mode === 'free' || run.odakTekrari ? 'disabled' : ''}>
                ${IMLA_SECENEKLERI.map(([v, lbl]) => `<option value="${v}" ${state.imla===v?'selected':''}>${esc(lbl)}</option>`).join('')}
              </select>
              <select aria-label="Yazım stilini değiştir" data-ht-stage-style style="border:1px solid var(--op-line);border-radius:6px;background:var(--op-panel);color:var(--op-fg);padding:7px 10px;font-size:13.5px" ${state.mode === 'free' || run.odakTekrari ? 'disabled' : ''}>
                ${STIL_LISTESI.map(([k, lbl]) => `<option value="${k}" ${st===k?'selected':''}>${esc(lbl)}</option>`).join('')}
              </select>
              <button type="button" class="op-kb-btn" data-ht-vk-toggle aria-pressed="${showVK}" title="Sanal klavyeyi göster/gizle (Alt+V)">${showVK ? 'Klavye: Açık' : 'Klavye: Gizli'}</button>
            </div>
            <div id="htClock" style="font-size:1.85rem;font-weight:750;color:var(--op-accent);font-variant-numeric:tabular-nums">${fmt(timed ? currentDur() : 0)}</div>
          </div>
        </div>
        <div class="panel" data-solid>
          <div class="op-ph">
            <span>${st === 'zen' ? 'Serbest alan (Zen)' : esc(stilEtiketi(st))}</span>
            <small id="htLive">${st === 'kor' || st === 'zen' ? 'Canlı skor gizli' : 'İlk tuşla süre başlar'}</small>
          </div>
          <div style="padding:18px 20px">
            ${stageBody}
            <div id="htVk"></div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px">
          <button type="button" class="btn btn--quiet" data-ht-back>← Ayarlara dön</button>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn--quiet" data-ht-retry>↻ Yeniden başlat</button>
            <button type="button" class="btn" data-ht-finish>Bitir →</button>
          </div>
        </div>
      </div>`;

    const input = (document.getElementById('htInput') || document.getElementById('htCapture')) as HTMLInputElement | HTMLTextAreaElement | null;
    if (!input) return;
    input.value = run.typed;
    const vkKap = document.getElementById('htVk')!;
    sahne = showVK ? sahneOlustur(vkKap, state.kb) : null;
    sahne?.goster(run.target[run.typed.length] || '');
    const metinKutusu = root!.querySelector<HTMLElement>('#htSource,#htInlineStage,#htWordStream,#htScrollTrack,#htFocusMain');
    if (metinKutusu) metinAlaniAyarla(vkKap.closest<HTMLElement>('.panel')!, [metinKutusu]);
    root!.querySelector('[data-ht-vk-toggle]')?.after(eller.dugme);
    eller.yenile();
    if (st === 'satirici') {
      document.getElementById('htInlineStage')?.addEventListener('click', () => input.focus());
    }
    input.addEventListener('compositionstart', () => { run.composing = true; });
    input.addEventListener('compositionend', () => { run.composing = false; onInput(); });
    gunlukMetinGirisiniOlc(input, () => !input.disabled && !run.composing, () => {
      if (st === 'zen') return '';
      const kelime = run.wordsState?.words[run.wordsState.idx];
      return kelime === undefined ? run.target : kelime + ' ';
    }, (tus, sinif) => {
      eller.say(tus,sinif,state.kb);
      const simdi = performance.now();
      const dtMs = run.sonVurusMs > 0 ? simdi - run.sonVurusMs : 0;
      const sn = run.started ? Math.floor((simdi - run.started) / 1000) : 0;
      if (tus === 'Backspace') {
        run.backspaces++;
        beep(true, 'sil');
        run.vuruslar.push({ key: tus, dtMs: dtMs >= 15 && dtMs <= 2000 ? dtMs : 0, sn });
      } else if (dtMs >= 15 && dtMs <= 2000) {
        run.vuruslar.push({ key: tus, dtMs, sn, dogru: typeof sinif === 'boolean' ? sinif : undefined });
      }
      run.sonVurusMs = simdi;
    });
    input.addEventListener('keydown', (e: Event) => {
      const ke = e as KeyboardEvent;
      if (ke.isComposing || run.composing) return;
      if (st === 'akis' && run.wordsState && ke.key === ' ') {
        ke.preventDefault();
        if (!run.started) startTimer();
        const ws = run.wordsState;
        const val = input.value.trim();
        if (!val) return;
        ws.typedWords.push(val);
        ws.statuses[ws.idx] = val === ws.words[ws.idx];
        ws.idx++;
        if (ws.idx >= ws.words.length && tekrarEdilirMi()) {
          ws.words.push(...run.turMetni.split(/\s+/));
          run.target += ` ${run.turMetni}`;
        }
        if (ws.idx >= ws.pageStart + 24) ws.pageStart = ws.idx;
        run.typed = '';
        input.value = '';
        paintStage();
        if (ws.idx >= ws.words.length) finishRun();
      }
    });
    function onInput() {
      if (run.composing) return;
      if (!run.started) startTimer();
      const onceki = run.typed;
      run.typed = input!.value;
      denemedekiHatalariKaydet(onceki, run.typed);
      const prev = onceki.length;
      const sn = (performance.now() - run.started) / 1000;
      const b = Math.floor(sn / 5);
      if (run.typed.length > prev) {
        run.secBuckets[b] = (run.secBuckets[b] || 0) + (run.typed.length - prev);
        const sonChar = run.typed[run.typed.length - 1];
        const sonOk = sonChar === beklenenHarf(run.wordsState?.words[run.wordsState.idx] ?? run.target, run.typed, run.typed.length - 1).harf;
        beep(sonOk, sonChar === ' ' ? 'bosluk' : 'normal');
        if (st !== 'zen' && state.failMode === 'sudden' && !sonOk) {
          finishRun();
          return;
        }
        if (st !== 'zen' && state.failMode === 'master' && run.typed.endsWith(' ')) {
          const tw = run.target.split(/\s+/);
          const uw = run.typed.trim().split(/\s+/);
          const sonIdx = uw.length - 1;
          if (uw[sonIdx] && tw[sonIdx] && uw[sonIdx] !== tw[sonIdx]) {
            finishRun();
            return;
          }
        }
      }
      if (run.target && st !== 'zen' && st !== 'akis') {
        const kalan = run.target.split(/\s+/).length - (run.typed.trim() ? run.typed.trim().split(/\s+/).length : 0);
        if (kalan <= 0 && tekrarEdilirMi()) run.target += ` ${run.turMetni}`;
        else if (run.typed === run.target || (kalan <= 0 && /\s$/.test(run.typed))) {
          paintStage();
          finishRun();
          return;
        }
      }
      paintStage();
    }
    input.addEventListener('input', onInput);
    paintStage();
    setTimeout(() => { try { input.focus(); } catch {} }, 0);
  }

  function startTimer() {
    if (run.started) return;
    run.started = performance.now();
    run.sonTikSn = -1;
    if (state.metronomeBpm > 0) metronom.baslat(state.metronomeBpm);
    run.istekId = yazmaBaslangicKaydet(hizTestiKimligi());
    const timed = hasTimeLimit();
    const limit = currentDur();
    run.timer = window.setInterval(() => {
      const sec = (performance.now() - run.started) / 1000;
      const tamSn = Math.floor(sec);
      const kalan = timed ? Math.max(0, limit - sec) : sec;
      const clk = document.getElementById('htClock');
      if (clk) clk.textContent = fmt(kalan);
      if (state.clockSound && tamSn !== run.sonTikSn) {
        run.sonTikSn = tamSn;
        kronometreSesiCal({
          kalanSn: timed ? Math.max(0, limit - tamSn) : tamSn,
          toplamSn: limit,
          gecenSn: tamSn,
          artan: !timed,
        });
      }
      paintLive();
      updatePaceCaret();
      if (timed && sec >= limit) finishRun();
    }, 150);
  }

  function updatePaceCaret() {
    if (state.paceWpm <= 0 || !run.started || !run.active) return;
    const elapsedSec = (performance.now() - run.started) / 1000;
    const st = effectiveStyle();
    if (st === 'satirici') {
      const caret = document.getElementById('htPaceCaret');
      const stage = document.getElementById('htInlineStage');
      if (!caret || !stage) return;
      const charIdx = Math.min(Math.max(0, run.target.length - 1), Math.floor((elapsedSec / 60) * state.paceWpm * 5));
      const hedefSpan = stage.querySelector<HTMLElement>(`[data-ht-ci="${charIdx}"]`);
      if (!hedefSpan) return;
      const x = hedefSpan.offsetLeft;
      const y = hedefSpan.offsetTop;
      caret.hidden = false;
      caret.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    } else if (st === 'akis' || st === 'klasik' || st === 'rehberli') {
      const paceWordIdx = Math.floor((elapsedSec / 60) * state.paceWpm);
      const container = document.getElementById(st === 'akis' ? 'htWordStream' : 'htSource');
      if (!container) return;
      container.querySelectorAll<HTMLElement>('.ht-word--pace').forEach((el) => el.classList.remove('ht-word--pace'));
      const hedefEl = container.querySelector<HTMLElement>(`[data-ht-wi="${paceWordIdx}"]`);
      if (hedefEl) hedefEl.classList.add('ht-word--pace');
    }
  }

  function metrics() {
    const sec = run.started ? Math.max(1, (performance.now() - run.started) / 1000) : 1;
    const typedText = effectiveStyle() === 'akis' && run.wordsState
      ? [...run.wordsState.typedWords, run.typed].join(' ').trim()
      : run.typed;
    const chars = [...typedText];
    const correctChars = run.target ? dogruVurusSay(run.target, typedText) : chars.length;
    const wpm = Math.round((correctChars / 5) * 60 / sec);
    const rawWpm = Math.round((chars.length / 5) * 60 / sec);
    const cpm = Math.round((correctChars * 60) / sec);
    const acc = effectiveStyle() === 'zen' || !run.target
      ? null
      : (chars.length ? Number(((correctChars / chars.length) * 100).toFixed(1)) : 100);
    return { sec: Math.round(sec), typedText, chars: chars.length, correctChars, wrongChars: Math.max(0, chars.length - correctChars), wpm, rawWpm, cpm, acc };
  }

  function paintLive() {
    const el = document.getElementById('htLive');
    const st = effectiveStyle();
    if (!el || st === 'kor' || st === 'zen') return;
    if (!run.started) { el.textContent = 'İlk tuşla süre başlar'; return; }
    const m = metrics();
    const paceNot =
      state.paceWpm > 0
        ? ` · Hedef ${state.paceWpm}: <strong style="color:${m.wpm >= state.paceWpm ? 'var(--op-good)' : 'var(--op-bad)'}">${m.wpm >= state.paceWpm ? `+${m.wpm - state.paceWpm}` : m.wpm - state.paceWpm}</strong>`
        : '';
    el.innerHTML = `<strong>${m.wpm}</strong> kelime/dk · <strong>${m.cpm}</strong> karakter/dk · ${m.acc === null ? '—' : `%${m.acc}`}${paceNot}`;
  }

  function paintStage() {
    const st = effectiveStyle();
    if (st === 'satirici') {
      const box = document.getElementById('htInlineTarget');
      if (box) {
        const tw = run.target.split(' '), uw = run.typed.split(' ');
        const aw = Math.min(uw.length - 1, tw.length - 1);
        let globalCi = 0;
        box.innerHTML = tw.map((w, wi) => {
          const u = uw[wi] || '', cur = wi === aw;
          let inner = [...w].map((ch, ci) => {
            const idxAttr = globalCi++;
            let color = '';
            if (wi < aw) color = u[ci] === ch ? 'color:var(--op-good)' : 'color:var(--op-bad);background:rgba(200,70,85,.12)';
            else if (cur) {
              if (ci < u.length) color = u[ci] === ch ? 'color:var(--op-good)' : 'color:var(--op-bad);background:rgba(200,70,85,.12)';
              else if (ci === u.length) color = 'box-shadow:-2px 0 0 var(--op-accent)';
            }
            return `<span data-ht-ci="${idxAttr}" style="${color}">${esc(ch)}</span>`;
          }).join('');
          globalCi++; // space
          if ((wi < aw || cur) && u.length > w.length) {
            inner += `<span style="color:var(--op-bad);text-decoration:underline">${esc(u.slice(w.length))}</span>`;
          }
          return `<span style="display:inline-block;margin-right:.42em">${inner}</span>`;
        }).join('');
        updatePaceCaret();
      }
    } else if (st === 'akis' && run.wordsState) {
      const ws = run.wordsState, box = document.getElementById('htWordStream');
      if (box) {
        box.innerHTML = ws.words.slice(ws.pageStart, ws.pageStart + 24).map((w, j) => {
          const i = ws.pageStart + j;
          const sty = i === ws.idx ? 'background:var(--op-tint);color:var(--op-accent);outline:1px solid var(--op-accent)' : (i < ws.idx ? (ws.statuses[i] ? 'color:var(--op-good)' : 'color:var(--op-bad)') : '');
          return `<span data-ht-wi="${i}" style="padding:2px 7px;border-radius:4px;font-size:1.25rem;${sty}">${esc(w)}</span>`;
        }).join('');
        updatePaceCaret();
      }
    } else if (st === 'tek-kelime') {
      const tw = run.target.split(/\s+/), uw = run.typed.split(/\s+/);
      const idx = Math.min(uw.length - 1, tw.length - 1);
      const m = document.getElementById('htFocusMain'), n = document.getElementById('htFocusNext');
      if (m) m.textContent = tw[idx] || '✓';
      if (n) n.textContent = tw[idx + 1] ? `Sonraki: ${tw[idx + 1]}` : '';
    } else if (st === 'kayan-satir') {
      const tr = document.getElementById('htScrollTrack');
      if (tr) {
        const pos = run.typed.length, begin = Math.max(0, pos - 14);
        tr.innerHTML = [...run.target].slice(begin, pos + 44).map((c, j) => {
          const p = begin + j;
          const sty = p < pos ? (run.typed[p] === c ? 'color:var(--op-good)' : 'color:var(--op-bad)') : (p === pos ? 'box-shadow:-2px 0 0 var(--op-accent)' : '');
          return `<span style="${sty}">${esc(c)}</span>`;
        }).join('');
      }
    } else if (st !== 'kor' && st !== 'zen') {
      const src = document.getElementById('htSource');
      if (src) {
        const tw = run.target.split(/\s+/), uw = run.typed.split(/\s+/);
        const idx = Math.min(Math.max(0, uw.length - 1), tw.length - 1);
        src.innerHTML = tw.map((w, i) => {
          const sty = i === idx ? 'background:var(--op-tint);color:var(--op-accent);outline:1px solid var(--op-accent)' : (i < idx ? (uw[i] === w ? 'color:var(--op-good)' : 'color:var(--op-bad)') : '');
          return `<span data-ht-wi="${i}" style="display:inline-block;padding:1px 4px;border-radius:4px;margin:0 1px;${sty}">${esc(w)}</span>`;
        }).join(' ');
        // Kutu kendiliğinden kaymaz: yazılan kelimenin satırı üstten ikinci sırada tutulur.
        const simdiki = src.querySelector<HTMLElement>(`[data-ht-wi="${idx}"]`);
        if (simdiki) src.scrollTop += simdiki.getBoundingClientRect().top - src.getBoundingClientRect().top - simdiki.offsetHeight * 1.5;
        updatePaceCaret();
      }
    }
    const ws = run.wordsState;
    let hedef = ws ? (ws.words[ws.idx] || '')+' ' : run.target, yeri = run.typed.length;
    // Kelime kelime gösterilen stillerde el rehberi de kelimeyi izler; kısa ya da uzun yazım onu kaydırmaz.
    if (!ws && !['kayan-satir', 'zen', 'kor'].includes(effectiveStyle())) {
      const yazilan = run.typed.split(' ');
      hedef = `${run.target.split(' ')[yazilan.length - 1] ?? ''} `;
      yeri = Math.min(yazilan[yazilan.length - 1].length, hedef.length - 1);
    }
    const sonraki = hedef[yeri] || '';
    eller.goster(sonraki,state.kb);
    sahne?.goster(sonraki);
    kareEkle();
    paintLive();
  }

  function finishRun() {
    eller.yenile();
    if (!run.active) return;
    if (run.timer) window.clearInterval(run.timer);
    metronom.durdur();
    run.active = false;
    const m = metrics();
    const yazilanKelime = m.typedText.split(/\s+/).filter(Boolean).length;
    if (!yazilanKelime) {
      renderSetup();
      return;
    }
    if (yazilanKelime > 0) void aracKullanildi('on-parmak-hiz-testi');
    // Kelime akışı stilinde her kelime boşlukla onaylanır; onaylananlar kendi sonucuyla sayılır.
    const yanlisKelime = m.acc === null ? null : run.wordsState
      ? run.wordsState.statuses.filter((dogru) => !dogru).length + (run.typed && !(run.wordsState.words[run.wordsState.idx] || '').startsWith(run.typed) ? 1 : 0)
      : yanlisKelimeSayisi(run.target, run.typed);
    const buckets = Object.keys(run.secBuckets).sort((a, b) => Number(a) - Number(b)).map((k) => Math.round((run.secBuckets[Number(k)] / 5) * 60 / 5));
    const series = buckets.length ? buckets : [m.wpm];
    const ritim = tutarlilikVePatlamaHesapla(series);
    const consistency = effectiveStyle() === 'zen' ? null : ritim.tutarlilik;
    const peakBurst = ritim.patlamaDks || m.wpm;
    const st = effectiveStyle();
    if (run.vuruslar.length) {
      try {
        telemetriVuruslariKaydet(localStorage, state.kb, run.vuruslar);
      } catch {}
    }
    const hataliKelimeler = [...run.hataliKelimeler].sort((a, b) => b[1] - a[1]).slice(0, 12);
    const hataliTuslar = [...run.hataliTuslar].sort((a, b) => b[1] - a[1]);
    if (hataliTuslar.length) {
      try {
        zayifTuslarV2Kaydet(localStorage, state.kb, hataliTuslar.map(([tus, hata]) => ({ tus, hata })));
      } catch { /* depolama kapalı olsa da oturum içi tekrar çalışır */ }
    }
    try {
      const hataSet = new Set(hataliKelimeler.map(([k]) => k));
      const detay = m.typedText
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => ({
          hedef: w,
          yazilan: w,
          durum: hataSet.has(w.toLocaleLowerCase('tr-TR')) ? 'yanlis' : 'dogru',
        }));
      for (const [k] of hataliKelimeler) {
        if (!detay.some((d) => d.hedef.toLocaleLowerCase('tr-TR') === k && d.durum === 'yanlis')) {
          detay.push({ hedef: k, yazilan: '', durum: 'yanlis' });
        }
      }
      hataliCalismaKaydet(localStorage, detay, undefined, state.kb);
    } catch {}
    const egzersizUrl = `${location.pathname.startsWith('/on-parmak-app/') ? '/on-parmak-app' : ''}/sinav/?yontem=zayif-tus&klavye=${state.kb}&sure=60`;

    try {
      const cur = JSON.parse(localStorage.getItem('657:onparmak:gecmis') || '[]');
      cur.unshift({
        tarih: new Date().toISOString(),
        grup: 'Hız Testi',
        metin: run.odakTekrari ? 'Hatalı Kelime Tekrarı' : state.mode === 'free' ? 'Serbest Yazma (Zen)' : state.mode === 'grup' ? `Kelime Grubu · ${kelimeGrubu(state.wordGroup).ad}` : state.mode === 'quotes' ? `Alıntı · ${ALINTILAR[state.quoteIdx]?.kaynak || 'Türkçe'}` : `Hız Testi (${state.mode})`,
        sure: m.sec,
        net: Math.round(m.typedText.split(/\s+/).filter(Boolean).length * ((m.acc ?? 100) / 100)),
        dogru: yazilanKelime - (yanlisKelime ?? 0),
        hatali: yanlisKelime ?? 0,
        atlanan: 0,
        dks: m.wpm,
        dogruluk: m.acc ?? 0,
        basarili: true,
        klavye: state.kb,
        stil: st,
        tur: 'hiz',
        imla: state.imla,
        rawWpm: m.rawWpm,
        cpm: m.cpm,
        dogruKrk: m.correctChars,
        hataliKrk: m.wrongChars,
        geriSilme: run.backspaces,
        tutarlilik: consistency,
        patlamaDks: peakBurst,
        hataliKelimeler: hataliKelimeler.map(([kelime]) => ({ beklenen: kelime, yazilan: '' })),
      });
      localStorage.setItem('657:onparmak:gecmis', JSON.stringify(cur.slice(0, GECMIS_KAYIT_SINIRI)));
    } catch {}

    const mid = hizTestiKimligi();
    const netKelime = Math.round(m.typedText.split(/\s+/).filter(Boolean).length * ((m.acc ?? 100) / 100));
    yazmaSonucGuncelle(run.istekId, mid, {
      dks: m.wpm,
      net: netKelime,
      dogruluk: m.acc,
      hataOrani: m.acc === null ? 0 : Number((100 - m.acc).toFixed(1)),
      basarili: true,
    });
    const donemKart = donemOrtalamalariKartHTML(
      { dks: m.wpm, net: netKelime, dogruluk: m.acc },
      donemOrtalamalariHesapla(mid),
      'Bu Hız Testindeki Dönemsel Ortalamaların ve Yorum',
      'Kelime/dk'
    );

    const sahnePaneli = [...root!.children] as HTMLElement[];
    const sonDurum = { typed: run.typed, ws: run.wordsState && { ...run.wordsState, typedWords: [...run.wordsState.typedWords], statuses: [...run.wordsState.statuses] } };
    const tekrarSahnesi = document.createElement('div');

    const maxY = Math.max(80, ...series);
    const poly = series.length > 1
      ? series.map((v, i) => `${(i / (series.length - 1)) * 540},${125 - (v / maxY) * 105}`).join(' ')
      : `0,${125 - (series[0] / maxY) * 105} 540,${125 - (series[0] / maxY) * 105}`;

    root!.innerHTML = `
      <div class="panel" data-solid>
        <div class="op-ph"><h2 class="ht-sonuc-baslik" tabindex="-1" data-ht-result-heading>${run.odakTekrari ? 'Hatalı Kelime Tekrarı Sonucu' : 'Hız Testi Sonucu'}</h2><small>${state.kb.toUpperCase()} Klavye · ${esc(stilEtiketi(st))}</small></div>
        <div style="padding:18px 20px;display:grid;gap:14px">
          <div class="ht-sonuc-metrikler">
            <div style="padding:12px;border:1px solid var(--op-line);border-radius:6px;text-align:center"><small>Net Kelime/Dk</small><strong style="display:block;font-size:24px;color:var(--op-heading)">${run.target ? netHiz(hizala(run.target, m.typedText).dogruKelime, m.sec * 1000) : m.wpm}</strong>${run.target ? `<small style="display:block;font-size:11px;color:var(--op-muted)">${standartNotu(m.wpm)}</small>` : ''}</div>
            <div style="padding:12px;border:1px solid var(--op-line);border-radius:6px;text-align:center"><small>Ham Kelime/Dk</small><strong style="display:block;font-size:24px;color:var(--op-heading)">${m.rawWpm}</strong></div>
            <div style="padding:12px;border:1px solid var(--op-line);border-radius:6px;text-align:center"><small>Karakter/Dk</small><strong style="display:block;font-size:24px;color:var(--op-heading)">${m.cpm}</strong></div>
            <div style="padding:12px;border:1px solid var(--op-line);border-radius:6px;text-align:center"><small>Doğruluk</small><strong data-ht-res-acc style="display:block;font-size:24px;color:var(--op-heading)">${m.acc === null ? '—' : `%${m.acc}`}</strong></div>
          </div>
          <div class="ht-sonuc-metrikler" data-ht-res-kelime>
            <div style="padding:10px;border:1px solid var(--op-line);border-radius:6px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px"><small>Toplam Kelime</small><strong data-ht-res-toplam>${yazilanKelime}</strong></div>
            <div style="padding:10px;border:1px solid var(--op-line);border-radius:6px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px"><small>Doğru Kelime</small><strong data-ht-res-dogru>${yanlisKelime === null ? '—' : yazilanKelime - yanlisKelime}</strong></div>
            <div style="padding:10px;border:1px solid var(--op-line);border-radius:6px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px"><small>Yanlış Kelime</small><strong data-ht-res-yanlis>${yanlisKelime ?? '—'}</strong></div>
            <div style="padding:10px;border:1px solid var(--op-line);border-radius:6px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px"><small>Süre</small><strong data-ht-res-sure>${fmt(m.sec)}</strong></div>
          </div>
          <div class="ht-sonuc-metrikler">
            <div style="padding:10px;border:1px solid var(--op-line);border-radius:6px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px"><small>Doğru Karakter</small><strong>${m.correctChars}</strong></div>
            <div style="padding:10px;border:1px solid var(--op-line);border-radius:6px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px"><small>Hatalı Karakter</small><strong>${m.wrongChars}</strong></div>
            <div style="padding:10px;border:1px solid var(--op-line);border-radius:6px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px"><small>Geri Silme</small><strong>${run.backspaces}</strong></div>
            <div style="padding:10px;border:1px solid var(--op-line);border-radius:6px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px"><small>Tutarlılık</small><strong>${consistency === null ? '—' : `%${consistency}`}</strong></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:13px;color:var(--op-muted)">
            <span>Tepe Patlama Hızı: <strong style="color:var(--op-heading)">${peakBurst} kelime/dk</strong></span>
            <span>·</span>
            <span>Ölçülen vuruş geçişi: <strong style="color:var(--op-heading)">${run.vuruslar.length}</strong></span>
          </div>
          <svg viewBox="0 0 560 140" style="width:100%;height:135px;display:block;overflow:visible" role="img" aria-label="Hız grafiği">
            <line x1="0" y1="125" x2="540" y2="125" stroke="var(--op-line)" stroke-width="1"/>
            <polyline fill="none" stroke="var(--op-accent)" stroke-width="2.5" points="${poly}"/>
          </svg>
          ${hataliKelimeler.length ? `<section class="ht-odak" aria-labelledby="ht-odak-baslik">
            <h3 id="ht-odak-baslik">Bu denemede takıldığın kelimeler</h3>
            <ul>${hataliKelimeler.map(([kelime, adet]) => `<li>${esc(kelime)} <small>· ${adet}</small></li>`).join('')}</ul>
            <div class="ht-odak-eylemler">
              <button type="button" class="op-btn-primary" data-ht-odak>Bu Kelimeleri Çalış</button>
              ${hataliTuslar.length ? `<a class="op-kb-btn" href="${esc(egzersizUrl)}">Zayıf Tuşları Çalış</a>` : ''}
            </div>
          </section>` : ''}
          <section data-ht-tekrar></section>
          ${donemKart}
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="op-btn-primary" data-ht-retry>Tekrarla</button>
            <button type="button" class="op-kb-btn" data-ht-back>Ayarları değiştir</button>
            <a class="op-kb-btn" style="text-decoration:none" href="/gecmis/">Çalışma Geçmişi →</a>
          </div>
        </div>
      </div>`;
    root!.querySelector<HTMLElement>('[data-ht-result-heading]')?.focus();
    tekrarBolumu(root!.querySelector<HTMLElement>('[data-ht-tekrar]')!, {
      kayit: run.kayit,
      hedef: st === 'zen' ? '' : run.wordsState ? run.wordsState.words.join(' ') : run.target,
      duzen: state.kb,
      wpm: m.wpm,
      net: run.target ? netHiz(hizala(run.target, m.typedText).dogruKelime, m.sec * 1000) : undefined,
      dogruluk: m.acc,
    }, { ekran: {
      ac: () => {
        tekrarSahnesi.replaceChildren(...sahnePaneli);
        tekrarSahnesi.inert = true; // Yalnız izlenir; eski sahnenin düğmeleri çalışmaz.
        root!.prepend(tekrarSahnesi);
        run.started = 0;
        tekrarSahnesi.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
      ciz: (kare) => {
        const ws = run.wordsState;
        if (ws) {
          const yazilan = kare.v.split(' ');
          run.typed = yazilan.pop() ?? '';
          ws.typedWords = yazilan;
          ws.statuses = yazilan.map((k, n) => k === ws.words[n]);
          ws.idx = yazilan.length;
          ws.pageStart = Math.floor(ws.idx / 24) * 24;
        } else run.typed = kare.v;
        const giris = root!.querySelector<HTMLInputElement>('#htInput,#htCapture');
        if (giris) giris.value = run.typed;
        paintStage();
      },
      kapat: () => {
        run.typed = sonDurum.typed;
        run.wordsState = sonDurum.ws;
        tekrarSahnesi.remove();
      },
    } });
  }

  function tercihSenkronla() {
    tercihKaydet({
      klavye: state.kb,
      imla: state.imla,
      stil: state.style,
      grupId: state.groupId,
      metinIdx: state.textIdx,
      ses: state.sound,
      kronometreSesi: state.clockSound,
      hizMod: state.mode,
      hizSure: state.durSelect,
      hizZorluk: state.diff,
      hizGrup: state.wordGroup,
      hizVk: state.vk,
    });
  }

  root.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('button');
    if (!btn) return;
    if (btn.dataset.htKb) {
      state.kb = btn.dataset.htKb as KlavyeDuzeni;
      tercihSenkronla();
      renderSetup();
    } else if (btn.dataset.htStageKb) {
      state.kb = btn.dataset.htStageKb as KlavyeDuzeni;
      tercihSenkronla();
      startRun(true);
    } else if (btn.hasAttribute('data-ht-vk-toggle')) {
      const suAnAcik = state.vk !== 'off';
      state.vk = suAnAcik ? 'off' : 'always';
      tercihKaydet({ sanalKlavye: !suAnAcik, hizVk: state.vk });
      renderStage();
    } else if (btn.dataset.htHizli) {
      state.mode = 'time';
      state.durSelect = btn.dataset.htHizli;
      tercihSenkronla();
      startRun(false);
    } else if (btn.dataset.htMode) {
      state.mode = btn.dataset.htMode as SpeedMode;
      if (state.mode === 'time' && state.durSelect === '0') state.durSelect = '60';
      tercihSenkronla();
      renderSetup();
      root!.querySelector<HTMLElement>(`[data-ht-mode="${state.mode}"]`)?.focus();
    } else if (btn.hasAttribute('data-ht-rand-text')) {
      const gruplar = arsivVeri?.gruplar.filter((g) => g.ogeler.length) ?? [];
      const adet = gruplar.reduce((n, g) => n + g.ogeler.length, 0);
      let sira = Math.floor(Math.random() * adet);
      for (const g of gruplar) {
        if (sira < g.ogeler.length) {
          state.groupId = g.id;
          state.textIdx = sira;
          break;
        }
        sira -= g.ogeler.length;
      }
      tercihSenkronla();
      renderSetup();
      root!.querySelector<HTMLElement>('[data-ht-rand-text]')?.focus();
    } else if (btn.dataset.htStyle) {
      state.style = btn.dataset.htStyle as WritingStyle;
      tercihSenkronla();
      renderSetup();
    } else if (btn.hasAttribute('data-ht-start')) {
      startRun(false);
    } else if (btn.hasAttribute('data-ht-retry')) {
      startRun(true);
    } else if (btn.hasAttribute('data-ht-odak')) {
      const kelimeler = [...run.hataliKelimeler].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([kelime]) => kelime);
      if (kelimeler.length) startRun(false, [...kelimeler, ...kelimeler, ...kelimeler].join(' '));
    } else if (btn.hasAttribute('data-ht-rand-quote')) {
      const liste = filtreliAlintilar();
      if (liste.length) {
        const sec = liste[Math.floor(Math.random() * liste.length)];
        state.quoteIdx = sec.idx;
        renderSetup();
      }
    } else if (btn.hasAttribute('data-ht-back')) {
      if (run.timer) window.clearInterval(run.timer);
      metronom.durdur();
      run.active = false;
      renderSetup();
    } else if (btn.hasAttribute('data-ht-finish')) {
      finishRun();
    }
  });

  root.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    if (el.hasAttribute('data-ht-stage-style')) {
      state.style = (el.value as WritingStyle) || 'klasik';
      tercihSenkronla();
      startRun(true);
      return;
    }
    if (el.hasAttribute('data-ht-stage-dur')) {
      state.durSelect = el.value || '60';
      tercihSenkronla();
      startRun(false);
      return;
    }
    if (el.hasAttribute('data-ht-stage-imla')) {
      state.imla = (el.value as YazimModu) || 'imlasiz';
      tercihSenkronla();
      startRun(false);
      return;
    }
    if (el.hasAttribute('data-ht-theme')) {
      temaUygula((el.value as OnParmakTema) || 'light');
      return;
    }
    const k = el.dataset.htSet;
    if (!k) return;
    if (k === 'customText') {
      state.customText = el.value;
      return;
    }
    if (el instanceof HTMLInputElement && el.type === 'checkbox') {
      (state as any)[k] = el.checked;
    } else if (['quoteIdx', 'textIdx', 'customDur', 'customCnt', 'paceWpm', 'metronomeBpm'].includes(k)) {
      (state as any)[k] = Number(el.value);
    } else {
      (state as any)[k] = el.value;
    }
    if (k === 'soundProfile') {
      sesProfiliKaydet(state.soundProfile);
      if (state.sound) tusVurusSesiCal(true, state.soundProfile, 'normal');
    }
    if (k === 'quoteLen') {
      const liste = filtreliAlintilar();
      if (liste.length && !liste.some((q) => q.idx === state.quoteIdx)) {
        state.quoteIdx = liste[0].idx;
      }
    }
    if (k === 'groupId') state.textIdx = 0;
    tercihSenkronla();
    if (!run.active) renderSetup();
  });

  root.addEventListener('input', (e) => {
    const el = e.target;
    if (el instanceof HTMLTextAreaElement && el.dataset.htSet === 'customText') state.customText = el.value;
  });

  // Metin arşivinden ya da paylaşılan bağlantıdan: ?grup=…&metin=… (sınav sayfasıyla aynı)
  const adres = new URLSearchParams(location.search);
  if (adres.get('grup')) {
    state.mode = 'text';
    state.groupId = adres.get('grup')!;
    state.textIdx = Math.max(0, Number(adres.get('metin') || 1) - 1) || 0;
  }

  fetch('/veri/klavye-metinleri.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data) arsivVeri = data;
      if (!run.active && state.mode === 'text') renderSetup();
    })
    .catch(() => {});
  window.addEventListener('pagehide', () => metronom.durdur());
  renderSetup();
}
