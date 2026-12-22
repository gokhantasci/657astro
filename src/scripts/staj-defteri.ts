import {
  DEFAULT_KOMISYON_ADI,
  DEFAULT_SABLON,
  applyTemplateToAllRecords,
  buildDayPlan,
  buildEffectiveHolidays,
  clampSure,
  diffDaysIso,
  fmtDateTr,
  generateStajXlsx,
  getBitisIso,
  holidayKey,
  normalizeState,
  parseIsoDate,
  suggestFileName,
  todayIso,
  type Holiday,
  type SablonAyarlari,
  type StajKaydi,
  type StajState,
} from '../lib/staj-defteri';
import { dosyaIndir } from '../lib/belge-indir';
import { aracKullanildi } from './arac-kullanim';
import { yerelYol } from '../lib/site-yolu';

const STORAGE_KEY = 'staj-defteri-657-v1';

const app = document.querySelector<HTMLElement>('[data-staj-app]');
if (app) {
  const seedEl = document.getElementById('staj-tatil-veri');
  let officialHolidays: Holiday[] = [];
  try {
    officialHolidays = JSON.parse(seedEl?.textContent || '[]');
  } catch {
    officialHolidays = [];
  }
  let holidaySource = 'Gömülü 657.com.tr listesi';
  let activeHolidays: Holiday[] = [];
  let activeFilter: 'all' | 'unsent' | 'active' | 'upcoming' | 'done' = 'all';
  let editingId: string | null = null;
  let editingHolidayKey: string | null = null;
  let editingHolidayIsCustom = false;
  let expandedIds = new Set<string>();
  let toastTimer: ReturnType<typeof setTimeout> | undefined;

  const qs = <T extends HTMLElement>(sel: string) => app.querySelector<T>(sel)!;
  const qsa = <T extends HTMLElement>(sel: string) => Array.from(app.querySelectorAll<T>(sel));

  const toastEl = qs<HTMLElement>('[data-staj-toast]');
  const sablonPanel = qs<HTMLElement>('[data-staj-sablon-panel]');
  const sablonToggle = document.querySelector<HTMLButtonElement>('[data-staj-sablon-toggle]');
  const tatilPanel = qs<HTMLElement>('[data-staj-tatil-panel]');
  const tatilToggle = document.querySelector<HTMLButtonElement>('[data-staj-tatil-toggle]');
  const tatilSayiBadge = document.querySelector<HTMLElement>('[data-staj-tatil-sayi]');
  const tatilDurumEl = qs<HTMLElement>('[data-staj-tatil-durum]');
  const tatilDetayEl = qs<HTMLElement>('[data-staj-tatil-detay]');
  const tatilGeriAlBtn = qs<HTMLButtonElement>('[data-staj-tatil-geri-al]');
  const gizliSayiEl = qs<HTMLElement>('[data-staj-gizli-sayi]');
  const tatilListeEl = qs<HTMLElement>('[data-staj-tatil-liste]');

  const formEl = qs<HTMLFormElement>('[data-staj-form]');
  const formBaslikEl = qs<HTMLElement>('[data-staj-form-baslik]');
  const adInput = qs<HTMLInputElement>('[data-staj-ad]');
  const dogumInput = qs<HTMLInputElement>('[data-staj-dogum]');
  const telInput = qs<HTMLInputElement>('[data-staj-tel]');
  const baslangicInput = qs<HTMLInputElement>('[data-staj-baslangic]');
  const sureInput = qs<HTMLInputElement>('[data-staj-sure]');
  const kaydetBtn = qs<HTMLButtonElement>('[data-staj-kaydet]');
  const vazgecBtn = qs<HTMLButtonElement>('[data-staj-vazgec]');
  const editSablonPanel = qs<HTMLElement>('[data-staj-edit-sablon]');
  const onizlemeEl = qs<HTMLElement>('[data-staj-onizleme]');
  const sablonOzetEl = qs<HTMLElement>('[data-staj-sablon-ozet]');
  const araInput = qs<HTMLInputElement>('[data-staj-ara]');
  const bosEl = qs<HTMLElement>('[data-staj-bos]');
  const satirlarEl = qs<HTMLElement>('[data-staj-satirlar]');

  const tatilForm = qs<HTMLFormElement>('[data-staj-tatil-form]');
  const tatilTarihInput = qs<HTMLInputElement>('[data-tatil-tarih]');
  const tatilAciklamaInput = qs<HTMLInputElement>('[data-tatil-aciklama]');
  const tatilTurSelect = qs<HTMLSelectElement>('[data-tatil-tur]');
  const tatilKaydetBtn = qs<HTMLButtonElement>('[data-tatil-kaydet]');
  const tatilVazgecBtn = qs<HTMLButtonElement>('[data-tatil-vazgec]');

  function loadState(): StajState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeState(JSON.parse(raw));
    } catch {
      /* ignore corrupt storage */
    }
    return normalizeState(null);
  }

  let state: StajState = loadState();

  function saveState(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('Tarayıcı belleği dolu veya kapalı; kayıt kalıcı saklanamadı.', true);
    }
  }

  function showToast(message: string, isError = false): void {
    toastEl.textContent = message;
    toastEl.classList.toggle('is-error', isError);
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 4500);
  }

  function newId(): string {
    return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function loadSablonInputs(): void {
    const map: Record<string, string> = {
      komisyonAdi: state.komisyonAdi,
      ...state.sablon,
    };
    for (const input of qsa<HTMLInputElement>('[data-sablon]')) {
      const key = input.dataset.sablon ?? '';
      if (key in map) input.value = map[key];
    }
    const s = state.sablon;
    const amirAlt = [s.amirUnvan, s.amirSicilNo].filter(Boolean).join(' - ');
    sablonOzetEl.textContent = [s.birimAdi, [s.amirAdSoyad, amirAlt].filter(Boolean).join(' · ')].filter(Boolean).join(' · ');
  }

  function readSablonInputs(): { komisyonAdi: string; sablon: SablonAyarlari; prevDogum: string; prevTel: string } {
    const prevDogum = state.sablon.dogumTarihiYeri;
    const prevTel = state.sablon.telefon;
    const val = (name: string) =>
      app!.querySelector<HTMLInputElement>(`[data-sablon="${name}"]`)?.value.trim() ?? '';

    return {
      komisyonAdi: val('komisyonAdi') || DEFAULT_KOMISYON_ADI,
      sablon: {
        dogumTarihiYeri: state.sablon.dogumTarihiYeri || DEFAULT_SABLON.dogumTarihiYeri,
        telefon: state.sablon.telefon || DEFAULT_SABLON.telefon,
        birimAdi: val('birimAdi') || DEFAULT_SABLON.birimAdi,
        amirUnvan: val('amirUnvan') || DEFAULT_SABLON.amirUnvan,
        amirAdSoyad: val('amirAdSoyad') || DEFAULT_SABLON.amirAdSoyad,
        amirSicilNo: val('amirSicilNo') || DEFAULT_SABLON.amirSicilNo,
      },
      prevDogum,
      prevTel,
    };
  }

  function applyEffectiveHolidays(): void {
    activeHolidays = buildEffectiveHolidays(
      officialHolidays,
      state.customHolidays,
      state.removedHolidayKeys,
    );
    const customCount = state.customHolidays.length;
    const removedCount = state.removedHolidayKeys.length;
    const extra = customCount || removedCount ? ` (+${customCount} / -${removedCount})` : '';
    tatilDurumEl.textContent = `${activeHolidays.length} tatil${extra}`;
    if (tatilSayiBadge) tatilSayiBadge.textContent = String(activeHolidays.length);
    gizliSayiEl.textContent = String(removedCount);
    tatilGeriAlBtn.hidden = removedCount === 0;
    tatilDetayEl.textContent = `Kaynak: ${holidaySource} · Etkin: ${activeHolidays.length} tatil${extra}. Hafta sonları ve tam gün tatiller iki sütuna, yarım gün tatiller ikinci sütuna TATİL yazar.`;
    updatePreview();
    if (!tatilPanel.hidden) renderHolidays();
  }

  async function syncHolidays(notify = false): Promise<void> {
    tatilDurumEl.textContent = 'Güncelleniyor…';
    try {
      const resp = await fetch(`${yerelYol('/dosyalar/uygulamalar/tatiller.json')}?t=${Math.floor(Date.now() / 60000)}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const list = (await resp.json()) as Holiday[];
      if (Array.isArray(list) && list.length >= 10) {
        officialHolidays = list;
        holidaySource = '657.com.tr/dosyalar/uygulamalar/tatiller.json';
        applyEffectiveHolidays();
        if (notify) showToast(`Tatiller güncellendi (${list.length} kayıt).`);
        return;
      }
    } catch {
      /* fall back to seeded list */
    }
    applyEffectiveHolidays();
    if (notify) showToast('Çevrimdışı: gömülü tatil listesi kullanılıyor.');
  }

  function renderHolidays(): void {
    const customKeys = new Set(state.customHolidays.map(h => holidayKey(h).toLowerCase()));
    const cutoff = todayIso();
    const visible = activeHolidays
      .filter(h => customKeys.has(holidayKey(h).toLowerCase()) || h.iso >= cutoff.slice(0, 4) + '-01-01')
      .slice(0, 120);

    tatilListeEl.replaceChildren();
    if (!visible.length) {
      const p = document.createElement('p');
      p.className = 'staj-yardim';
      p.textContent = 'Gösterilecek tatil kaydı yok.';
      tatilListeEl.appendChild(p);
      return;
    }

    for (const h of visible) {
      const key = holidayKey(h);
      const isCustom = customKeys.has(key.toLowerCase());
      const row = document.createElement('div');
      row.className = 'staj-tatil-satir';

      const dateSpan = document.createElement('strong');
      dateSpan.className = 'num';
      dateSpan.textContent = fmtDateTr(h.iso);

      const descSpan = document.createElement('span');
      descSpan.textContent = `${h.aciklama}${isCustom ? ' (Özel)' : ''}`;

      const turSpan = document.createElement('span');
      turSpan.className = h.tur === 2 ? 'staj-tatil-satir__tur--yarim' : 'staj-tatil-satir__tur--tam';
      turSpan.textContent = h.tur === 2 ? 'Yarım gün' : 'Tam gün';

      const actions = document.createElement('div');
      actions.className = 'staj-baslik-btnler';

      const edBtn = document.createElement('button');
      edBtn.type = 'button';
      edBtn.className = 'btn btn--quiet btn--kucuk';
      edBtn.textContent = 'Düzenle';
      edBtn.addEventListener('click', () => {
        editingHolidayKey = key;
        editingHolidayIsCustom = isCustom;
        tatilTarihInput.value = h.iso;
        tatilAciklamaInput.value = h.aciklama;
        tatilTurSelect.value = h.tur === 2 ? '2' : '1';
        tatilKaydetBtn.textContent = 'Güncelle';
        tatilVazgecBtn.hidden = false;
        tatilAciklamaInput.focus();
      });

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn btn--quiet btn--kucuk';
      rmBtn.textContent = 'Kaldır';
      rmBtn.addEventListener('click', () => {
        if (isCustom) {
          state.customHolidays = state.customHolidays.filter(
            x => holidayKey(x).toLowerCase() !== key.toLowerCase(),
          );
        } else if (!state.removedHolidayKeys.some(k => k.toLowerCase() === key.toLowerCase())) {
          state.removedHolidayKeys.push(key);
        }
        if (editingHolidayKey === key) clearHolidayForm();
        saveState();
        applyEffectiveHolidays();
        showToast(`Tatil kaldırıldı: ${fmtDateTr(h.iso)} - ${h.aciklama}`);
      });

      actions.append(edBtn, rmBtn);
      row.append(dateSpan, descSpan, turSpan, actions);
      tatilListeEl.appendChild(row);
    }
  }

  function clearHolidayForm(): void {
    editingHolidayKey = null;
    editingHolidayIsCustom = false;
    tatilTarihInput.value = '';
    tatilAciklamaInput.value = '';
    tatilTurSelect.value = '1';
    tatilKaydetBtn.textContent = '+ Tatil ekle';
    tatilVazgecBtn.hidden = true;
  }

  function updatePreview(): void {
    const iso = baslangicInput.value.trim();
    const sure = Number(sureInput.value);
    if (!parseIsoDate(iso) || !Number.isFinite(sure) || sure < 1 || sure > 30) {
      onizlemeEl.textContent =
        'Stajyer adı, başlama tarihi ve süre (1–30 gün) girildiğinde bitiş tarihi ile tatil günleri burada hesaplanır.';
      return;
    }
    const plan = buildDayPlan(iso, sure, activeHolidays);
    const bitis = plan[plan.length - 1].iso;
    const tam = plan.filter(p => p.durum === 'tam').length;
    const yarim = plan.filter(p => p.durum === 'yarim').length;
    onizlemeEl.textContent = `Önizleme: ${fmtDateTr(iso)} – ${fmtDateTr(bitis)} (${plan.length} gün) · ${tam} tam gün tatil (iki sütun TATİL), ${yarim} yarım gün tatil (ikinci sütun TATİL).`;
  }

  function clearForm(): void {
    editingId = null;
    adInput.value = '';
    dogumInput.value = '';
    telInput.value = '';
    baslangicInput.value = todayIso();
    sureInput.value = String(state.varsayilanSure);
    formBaslikEl.textContent = 'Stajyer bilgileri ve planla';
    kaydetBtn.textContent = 'Planla';
    vazgecBtn.hidden = true;
    editSablonPanel.hidden = true;
    updatePreview();
  }

  function renderAll(): void {
    const today = todayIso();
    const all = state.stajlar;

    // KPI 1: En yakın bitecek
    const biten = all
      .filter(s => getBitisIso(s) >= today)
      .sort((a, b) => getBitisIso(a).localeCompare(getBitisIso(b)))[0];
    qs('[data-kpi-biten]').textContent = biten ? biten.adayAdiSoyadi : 'Kayıt yok';
    if (biten) {
      const bitIso = getBitisIso(biten);
      const d = diffDaysIso(today, bitIso);
      qs('[data-kpi-biten-alt]').textContent = `${fmtDateTr(bitIso)} · ${d === 0 ? 'Bugün bitiyor' : `${d} gün kaldı`}`;
    } else {
      qs('[data-kpi-biten-alt]').textContent = 'Aktif staj bulunmuyor';
    }

    // KPI 2: En yakın başlayacak
    const baslayan = all
      .filter(s => s.baslangic > today)
      .sort((a, b) => a.baslangic.localeCompare(b.baslangic))[0];
    qs('[data-kpi-baslayan]').textContent = baslayan ? baslayan.adayAdiSoyadi : 'Kayıt yok';
    if (baslayan) {
      const d = diffDaysIso(today, baslayan.baslangic);
      qs('[data-kpi-baslayan-alt]').textContent = `${fmtDateTr(baslayan.baslangic)} · ${d} gün sonra`;
    } else {
      qs('[data-kpi-baslayan-alt]').textContent = 'Planlanmış staj bulunmuyor';
    }

    // KPI 3: Gönderilmemiş
    const unsent = all.filter(s => !s.komisyonaGonderildi);
    const unsentDone = unsent.filter(s => today > getBitisIso(s));
    const unsentCard = qs('[data-kpi-gonderilmeyen-kart]');
    unsentCard.classList.remove('is-warn', 'is-danger', 'is-ok');
    unsentCard.classList.add(unsentDone.length > 0 ? 'is-danger' : unsent.length > 0 ? 'is-warn' : 'is-ok');
    qs('[data-kpi-gonderilmeyen]').textContent = `${unsent.length} staj`;
    qs('[data-kpi-gonderilmeyen-alt]').textContent =
      unsent.length === 0
        ? 'Tüm stajlar gönderildi'
        : unsentDone.length > 0
          ? `${unsentDone.length} tamamlandı, gönderilmedi!`
          : 'Komisyona gönderilmeyi bekliyor';

    // KPI 4: Genel durum
    const doneCount = all.filter(s => today > getBitisIso(s)).length;
    const activeCount = all.filter(s => today >= s.baslangic && today <= getBitisIso(s)).length;
    qs('[data-kpi-toplam]').textContent = `${all.length} toplam`;
    qs('[data-kpi-toplam-alt]').textContent = `${activeCount} devam · ${doneCount} tamamlanan`;

    // Filtreleme ve arama
    const q = araInput.value.trim().toLocaleLowerCase('tr-TR');
    const filtered = all.filter(s => {
      const bit = getBitisIso(s);
      if (activeFilter === 'unsent' && s.komisyonaGonderildi) return false;
      if (activeFilter === 'active' && !(today >= s.baslangic && today <= bit)) return false;
      if (activeFilter === 'upcoming' && !(today < s.baslangic)) return false;
      if (activeFilter === 'done' && !(today > bit)) return false;
      if (q) {
        const hay = `${s.adayAdiSoyadi} ${s.birimAdi} ${s.amirAdSoyad} ${s.telefon}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const rank = (s: StajKaydi) => {
      const bit = getBitisIso(s);
      if (s.komisyonaGonderildi) return 3;
      if (today > bit) return 0;
      if (today >= s.baslangic) return 1;
      return 2;
    };

    const sorted = [...filtered].sort((a, b) => {
      const dr = rank(a) - rank(b);
      if (dr !== 0) return dr;
      const aKey = today < a.baslangic ? a.baslangic : getBitisIso(a);
      const bKey = today < b.baslangic ? b.baslangic : getBitisIso(b);
      return aKey.localeCompare(bKey);
    });

    satirlarEl.replaceChildren();
    bosEl.hidden = sorted.length > 0;
    if (!sorted.length) {
      bosEl.textContent =
        all.length === 0
          ? 'Henüz planlanmış stajyer yok. Yukarıdan ad, başlama tarihi ve süre girip "Planla"ya tıklayın.'
          : 'Seçili filtre veya aramaya uygun kayıt bulunamadı.';
      return;
    }

    for (const s of sorted) {
      const bit = getBitisIso(s);
      const tamam = today > bit;
      const devam = today >= s.baslangic && today <= bit;
      const urgent = !s.komisyonaGonderildi && tamam;

      const card = document.createElement('article');
      card.className = `staj-satir${urgent ? ' is-urgent' : ''}`;
      card.dataset.stajId = s.id;

      const main = document.createElement('div');
      main.className = 'staj-satir__ana';

      const badge = document.createElement('span');
      if (s.komisyonaGonderildi) {
        badge.className = 'staj-rozet staj-rozet--ok';
        badge.textContent = '✓ Gönderildi';
      } else if (tamam) {
        badge.className = 'staj-rozet staj-rozet--danger';
        badge.textContent = '! Gönderilmedi';
      } else {
        badge.className = 'staj-rozet staj-rozet--warn';
        badge.textContent = 'Bekliyor';
      }

      const stajyerCell = document.createElement('div');
      stajyerCell.className = 'staj-hucre';
      const stajyerName = document.createElement('strong');
      stajyerName.textContent = s.adayAdiSoyadi;
      const stajyerSub = document.createElement('span');
      stajyerSub.textContent = s.telefon || s.dogumTarihiYeri;
      stajyerCell.append(stajyerName, stajyerSub);

      const sablonCell = document.createElement('div');
      sablonCell.className = 'staj-hucre';
      const birimName = document.createElement('strong');
      birimName.textContent = `${clampSure(s.stajSuresi)} gün · ${s.birimAdi}`;
      const amirSub = document.createElement('span');
      amirSub.textContent = [s.amirAdSoyad, s.amirUnvan, s.amirSicilNo].filter(Boolean).join(' · ');
      sablonCell.append(birimName, amirSub);

      const dateCell = document.createElement('div');
      dateCell.className = 'staj-hucre';
      const dateStrong = document.createElement('strong');
      dateStrong.className = 'num';
      dateStrong.textContent = `${fmtDateTr(s.baslangic)} – ${fmtDateTr(bit)}`;
      const dateSub = document.createElement('span');
      dateSub.textContent = s.komisyonaGonderildi && s.gonderimTarihi ? `${fmtDateTr(s.gonderimTarihi)} gönd.` : 'Defter hazır';
      dateCell.append(dateStrong, dateSub);

      const kalanCell = document.createElement('div');
      kalanCell.className = 'staj-hucre';
      const kalanTop = document.createElement('strong');
      const kalanSub = document.createElement('span');
      if (tamam) {
        kalanTop.textContent = 'Tamamlandı';
        kalanSub.textContent = s.komisyonaGonderildi ? 'Teslim edildi' : 'Defter bekleniyor';
      } else if (devam) {
        const k = diffDaysIso(today, bit);
        kalanTop.textContent = k === 0 ? 'Bugün bitiyor' : `${k} gün kaldı`;
        kalanSub.textContent = 'Devam ediyor';
      } else {
        const k = diffDaysIso(today, s.baslangic);
        kalanTop.textContent = `${k} gün sonra`;
        kalanSub.textContent = 'Başlayacak';
      }
      kalanCell.append(kalanTop, kalanSub);

      const btnWrap = document.createElement('div');
      btnWrap.className = 'staj-satir__btnler';

      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'btn btn--kucuk';
      dlBtn.textContent = 'Excel indir';
      dlBtn.addEventListener('click', async () => {
        dlBtn.disabled = true;
        try {
          const bytes = await generateStajXlsx(state.komisyonAdi, s, activeHolidays);
          const fileName = suggestFileName(s);
          dosyaIndir(
            new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], {
              type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            }),
            fileName,
          );
          void aracKullanildi('staj-defteri');
          showToast(`Excel oluşturuldu: ${fileName}`);
        } catch (err) {
          showToast(`Excel oluşturulamadı: ${err instanceof Error ? err.message : String(err)}`, true);
        } finally {
          dlBtn.disabled = false;
        }
      });

      const dayBtn = document.createElement('button');
      dayBtn.type = 'button';
      dayBtn.className = 'btn btn--quiet btn--kucuk';
      dayBtn.textContent = expandedIds.has(s.id) ? 'Gizle' : 'Günler';
      dayBtn.addEventListener('click', () => {
        if (expandedIds.has(s.id)) expandedIds.delete(s.id);
        else expandedIds.add(s.id);
        renderAll();
      });

      const sendBtn = document.createElement('button');
      sendBtn.type = 'button';
      sendBtn.className = 'btn btn--quiet btn--kucuk';
      sendBtn.textContent = s.komisyonaGonderildi ? 'Geri al' : 'Gönderildi';
      sendBtn.addEventListener('click', () => {
        s.komisyonaGonderildi = !s.komisyonaGonderildi;
        s.gonderimTarihi = s.komisyonaGonderildi ? todayIso() : null;
        saveState();
        renderAll();
        showToast(
          s.komisyonaGonderildi
            ? `${s.adayAdiSoyadi} gönderildi olarak işaretlendi.`
            : `${s.adayAdiSoyadi} için gönderildi işareti kaldırıldı.`,
        );
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn--quiet btn--kucuk';
      editBtn.textContent = 'Düzenle';
      editBtn.addEventListener('click', () => {
        editingId = s.id;
        adInput.value = s.adayAdiSoyadi;
        dogumInput.value = s.dogumTarihiYeri;
        telInput.value = s.telefon;
        baslangicInput.value = s.baslangic;
        qs<HTMLInputElement>('[data-edit="stajSuresi"]').value = String(clampSure(s.stajSuresi));
        qs<HTMLInputElement>('[data-edit="birimAdi"]').value = s.birimAdi;
        qs<HTMLInputElement>('[data-edit="amirUnvan"]').value = s.amirUnvan;
        qs<HTMLInputElement>('[data-edit="amirAdSoyad"]').value = s.amirAdSoyad;
        qs<HTMLInputElement>('[data-edit="amirSicilNo"]').value = s.amirSicilNo;
        formBaslikEl.textContent = 'Stajyer düzenle';
        kaydetBtn.textContent = 'Güncelle';
        vazgecBtn.hidden = false;
        editSablonPanel.hidden = false;
        updatePreview();
        adInput.focus();
        formEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn--quiet btn--kucuk';
      delBtn.textContent = 'Sil';
      delBtn.addEventListener('click', () => {
        state.stajlar = state.stajlar.filter(x => x.id !== s.id);
        expandedIds.delete(s.id);
        if (editingId === s.id) clearForm();
        saveState();
        renderAll();
        showToast(`Staj kaydı silindi: ${s.adayAdiSoyadi}`);
      });

      btnWrap.append(dlBtn, dayBtn, sendBtn, editBtn, delBtn);
      main.append(badge, stajyerCell, sablonCell, dateCell, kalanCell, btnWrap);
      card.appendChild(main);

      if (expandedIds.has(s.id)) {
        const grid = document.createElement('div');
        grid.className = 'staj-gun-tablo';
        const plan = buildDayPlan(s.baslangic, s.stajSuresi, activeHolidays);
        for (const p of plan) {
          const item = document.createElement('div');
          item.className = `staj-gun-kart${p.durum === 'tam' ? ' is-tam' : p.durum === 'yarim' ? ' is-yarim' : ''}`;
          const top = document.createElement('div');
          top.className = 'staj-gun-kart__ust';
          const left = document.createElement('span');
          left.textContent = `${p.sira}. ${p.tarih}`;
          const right = document.createElement('span');
          right.textContent = p.durum === 'tam' ? 'TATİL' : p.durum === 'yarim' ? '½ TATİL' : 'İmza';
          top.append(left, right);

          const sub = document.createElement('div');
          sub.className = 'staj-gun-kart__alt';
          sub.textContent = p.tatilAciklama ? `${p.gunAdi} · ${p.tatilAciklama}` : p.gunAdi;
          item.append(top, sub);
          grid.appendChild(item);
        }
        card.appendChild(grid);
      }

      satirlarEl.appendChild(card);
    }
  }

  // Olay bağlama
  sablonToggle?.addEventListener('click', () => {
    sablonPanel.hidden = !sablonPanel.hidden;
    sablonToggle.setAttribute('aria-expanded', String(!sablonPanel.hidden));
    if (!sablonPanel.hidden) loadSablonInputs();
  });
  qs('[data-staj-sablon-kapat]').addEventListener('click', () => {
    sablonPanel.hidden = true;
    sablonToggle?.setAttribute('aria-expanded', 'false');
  });

  qs('[data-staj-sablon-kaydet]').addEventListener('click', () => {
    const r = readSablonInputs();
    state.komisyonAdi = r.komisyonAdi;
    state.sablon = r.sablon;
    loadSablonInputs();
    saveState();
    showToast('Şablon metinleri kaydedildi. Yeni kayıtlara otomatik uygulanır.');
  });

  qs('[data-staj-sablon-tumune]').addEventListener('click', () => {
    const r = readSablonInputs();
    state.komisyonAdi = r.komisyonAdi;
    state.sablon = r.sablon;
    applyTemplateToAllRecords(state, r.prevDogum, r.prevTel);
    loadSablonInputs();
    saveState();
    renderAll();
    showToast(`Şablon metinleri ${state.stajlar.length} kayda uygulandı.`);
  });

  qs('[data-staj-sablon-sifirla]').addEventListener('click', () => {
    state.komisyonAdi = DEFAULT_KOMISYON_ADI;
    state.sablon = { ...DEFAULT_SABLON };
    loadSablonInputs();
    saveState();
    showToast('Şablon metinleri varsayılana döndürüldü.');
  });

  tatilToggle?.addEventListener('click', () => {
    tatilPanel.hidden = !tatilPanel.hidden;
    tatilToggle.setAttribute('aria-expanded', String(!tatilPanel.hidden));
    if (!tatilPanel.hidden) renderHolidays();
  });
  qs('[data-staj-tatil-kapat]').addEventListener('click', () => {
    tatilPanel.hidden = true;
    tatilToggle?.setAttribute('aria-expanded', 'false');
  });
  qs('[data-staj-tatil-sync]').addEventListener('click', () => void syncHolidays(true));
  tatilGeriAlBtn.addEventListener('click', () => {
    const n = state.removedHolidayKeys.length;
    state.removedHolidayKeys = [];
    saveState();
    applyEffectiveHolidays();
    showToast(`${n} gizlenen resmî tatil geri yüklendi.`);
  });
  tatilVazgecBtn.addEventListener('click', clearHolidayForm);

  tatilForm.addEventListener('submit', e => {
    e.preventDefault();
    const iso = tatilTarihInput.value.trim();
    if (!parseIsoDate(iso)) {
      showToast('Geçerli bir tatil tarihi seçin.', true);
      return;
    }
    const aciklama = tatilAciklamaInput.value.trim() || 'Özel Tatil';
    const tur: 1 | 2 = tatilTurSelect.value === '2' ? 2 : 1;
    const item: Holiday = { iso, aciklama, tur };
    const key = holidayKey(item);

    if (editingHolidayKey) {
      if (editingHolidayIsCustom) {
        state.customHolidays = state.customHolidays.filter(
          x => holidayKey(x).toLowerCase() !== editingHolidayKey!.toLowerCase(),
        );
      } else if (
        editingHolidayKey.toLowerCase() !== key.toLowerCase() &&
        !state.removedHolidayKeys.some(k => k.toLowerCase() === editingHolidayKey!.toLowerCase())
      ) {
        state.removedHolidayKeys.push(editingHolidayKey);
      }
    }

    state.removedHolidayKeys = state.removedHolidayKeys.filter(k => k.toLowerCase() !== key.toLowerCase());
    state.customHolidays = state.customHolidays.filter(x => holidayKey(x).toLowerCase() !== key.toLowerCase());
    state.customHolidays.push(item);
    saveState();
    clearHolidayForm();
    applyEffectiveHolidays();
    showToast(`Tatil kaydedildi: ${fmtDateTr(iso)} (${tur === 2 ? 'Yarım gün' : 'Tam gün'}) - ${aciklama}`);
  });

  qs('[data-staj-bugun]').addEventListener('click', () => {
    baslangicInput.value = todayIso();
    updatePreview();
  });
  baslangicInput.addEventListener('input', updatePreview);
  sureInput.addEventListener('input', updatePreview);
  vazgecBtn.addEventListener('click', clearForm);

  formEl.addEventListener('submit', e => {
    e.preventDefault();
    const ad = adInput.value.trim();
    if (!ad) {
      showToast('Stajyer adı soyadı boş bırakılamaz.', true);
      adInput.focus();
      return;
    }
    const baslangic = baslangicInput.value.trim();
    if (!parseIsoDate(baslangic)) {
      showToast('Geçerli bir başlama tarihi girin.', true);
      baslangicInput.focus();
      return;
    }
    const sureRaw = editingId ? Number(qs<HTMLInputElement>('[data-edit="stajSuresi"]').value) : Number(sureInput.value);
    if (!Number.isFinite(sureRaw) || sureRaw < 1 || sureRaw > 30) {
      showToast('Staj süresi 1 ile 30 gün arasında olmalıdır.', true);
      (editingId ? qs<HTMLInputElement>('[data-edit="stajSuresi"]') : sureInput).focus();
      return;
    }

    const dogumVal = dogumInput.value.trim();
    const telVal = telInput.value.trim();
    const sureVal = clampSure(sureRaw);
    if (!editingId) state.varsayilanSure = sureVal;
    if (editingId) {
      const existing = state.stajlar.find(s => s.id === editingId);
      if (existing) {
        existing.adayAdiSoyadi = ad;
        existing.baslangic = baslangic;
        existing.stajSuresi = sureVal;
        existing.dogumTarihiYeri = dogumVal || existing.dogumTarihiYeri;
        existing.telefon = telVal || existing.telefon;
        existing.birimAdi = qs<HTMLInputElement>('[data-edit="birimAdi"]').value.trim();
        existing.amirUnvan = qs<HTMLInputElement>('[data-edit="amirUnvan"]').value.trim();
        existing.amirAdSoyad = qs<HTMLInputElement>('[data-edit="amirAdSoyad"]').value.trim();
        existing.amirSicilNo = qs<HTMLInputElement>('[data-edit="amirSicilNo"]').value.trim();
      }
      showToast(`Staj kaydı güncellendi: ${ad}`);
    } else {
      const tpl = state.sablon;
      state.stajlar.push({
        id: newId(),
        adayAdiSoyadi: ad,
        dogumTarihiYeri: dogumVal || tpl.dogumTarihiYeri,
        telefon: telVal || tpl.telefon,
        birimAdi: tpl.birimAdi,
        stajSuresi: sureVal,
        amirUnvan: tpl.amirUnvan,
        amirAdSoyad: tpl.amirAdSoyad,
        amirSicilNo: tpl.amirSicilNo,
        baslangic,
        komisyonaGonderildi: false,
        gonderimTarihi: null,
        createdAt: new Date().toISOString(),
      });
      showToast(`Staj planlandı: ${ad} (${sureVal} gün)`);
    }

    saveState();
    clearForm();
    renderAll();
  });

  for (const btn of qsa<HTMLButtonElement>('[data-filtre]')) {
    btn.addEventListener('click', () => {
      activeFilter = (btn.dataset.filtre as typeof activeFilter) || 'all';
      for (const b of qsa<HTMLButtonElement>('[data-filtre]')) {
        b.classList.toggle('is-active', b === btn);
      }
      renderAll();
    });
  }

  araInput.addEventListener('input', renderAll);

  const DRAFT_KEY = 'staj-defteri-657-taslak-v1';
  function saveDraft(): void {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          ad: adInput.value,
          baslangic: baslangicInput.value,
          sure: sureInput.value,
          filtre: activeFilter,
          ara: araInput.value,
          sablonAcik: !sablonPanel.hidden,
          tatilAcik: !tatilPanel.hidden,
        }),
      );
    } catch { /* ignore */ }
  }

  function restoreDraft(): void {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw) as Record<string, unknown>;
      if (typeof d.ad === 'string') adInput.value = d.ad;
      if (typeof d.baslangic === 'string' && parseIsoDate(d.baslangic)) baslangicInput.value = d.baslangic;
      if (typeof d.sure === 'string' && Number(d.sure) >= 1 && Number(d.sure) <= 30) sureInput.value = d.sure;
      if (typeof d.ara === 'string') araInput.value = d.ara;
      if (typeof d.filtre === 'string' && ['all', 'unsent', 'active', 'upcoming', 'done'].includes(d.filtre)) {
        activeFilter = d.filtre as typeof activeFilter;
        for (const b of qsa<HTMLButtonElement>('[data-filtre]')) {
          b.classList.toggle('is-active', b.dataset.filtre === activeFilter);
        }
      }
      if (d.sablonAcik === false) {
        sablonPanel.hidden = true;
        sablonToggle?.setAttribute('aria-expanded', 'false');
      } else {
        sablonPanel.hidden = false;
        sablonToggle?.setAttribute('aria-expanded', 'true');
      }
      if (d.tatilAcik === true) {
        tatilPanel.hidden = false;
        tatilToggle?.setAttribute('aria-expanded', 'true');
      }
    } catch { /* ignore */ }
  }

  // Şablon alanlarını yazarken otomatik sakla
  for (const input of qsa<HTMLInputElement>('[data-sablon]')) {
    input.addEventListener('input', () => {
      const r = readSablonInputs();
      state.komisyonAdi = r.komisyonAdi;
      state.sablon = r.sablon;
      const s = state.sablon;
      const amirAlt = [s.amirUnvan, s.amirSicilNo].filter(Boolean).join(' - ');
      sablonOzetEl.textContent = [s.birimAdi, [s.amirAdSoyad, amirAlt].filter(Boolean).join(' · ')].filter(Boolean).join(' · ');
      saveState();
    });
  }

  adInput.addEventListener('input', saveDraft);
  baslangicInput.addEventListener('input', saveDraft);
  sureInput.addEventListener('input', saveDraft);
  araInput.addEventListener('input', saveDraft);
  sablonToggle?.addEventListener('click', saveDraft);
  tatilToggle?.addEventListener('click', saveDraft);
  for (const b of qsa<HTMLButtonElement>('[data-filtre]')) {
    b.addEventListener('click', saveDraft);
  }

  // İlk yükleme
  baslangicInput.value = todayIso();
  sureInput.value = String(state.varsayilanSure);
  loadSablonInputs();
  restoreDraft();
  applyEffectiveHolidays();
  renderAll();
  void syncHolidays(false);
}
