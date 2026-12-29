// Dikte sesi: cihazdaki en anlaşılır Türkçe ses ya da tarayıcıda çalışan Piper sinir sesi.
const ANAHTAR = '657:onparmak:dikte-ses';
export const PIPER = 'piper';

export interface Konusma { bitti?: () => void; hata?: () => void; durum?: (yazi: string) => void }

const puan = (v: SpeechSynthesisVoice) => /natural|neural|online/i.test(v.name) ? 3 : /google/i.test(v.name) ? 2 : v.localService ? 0 : 1;
/** Türkçe sesler, en doğal olandan başlayarak. */
export const turkceSesler = (): SpeechSynthesisVoice[] =>
  (window.speechSynthesis?.getVoices?.() ?? []).filter((v) => v.lang.toLowerCase().startsWith('tr')).sort((a, b) => puan(b) - puan(a));

const secim = () => { try { return localStorage.getItem(ANAHTAR) || ''; } catch { return ''; } };

let sira = 0;
let worker: Worker | null = null;
let calan: HTMLAudioElement | null = null;

export function sus() {
  sira++;
  calan?.pause();
  calan = null;
  try { window.speechSynthesis?.cancel(); } catch { /* ses motoru yok */ }
}

export function konus(metin: string, hiz: number, k: Konusma = {}) {
  sus();
  const id = sira;
  if (secim() === PIPER) {
    worker ??= new Worker(new URL('../scripts/piper.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      if (e.data.id !== sira) return;
      if (e.data.type === 'progress') k.durum?.(`Sinir sesi hazırlanıyor: %${e.data.value}`);
      if (e.data.type === 'error') { k.durum?.('Sinir sesi yüklenemedi; ayarlardan cihaz sesini seçin.'); k.hata?.(); }
      if (e.data.type === 'audio') {
        const adres = URL.createObjectURL(e.data.wav);
        calan = new Audio(adres);
        calan.playbackRate = hiz;
        calan.onended = () => { URL.revokeObjectURL(adres); if (id === sira) k.bitti?.(); };
        void calan.play().catch(() => k.hata?.());
      }
    };
    worker.postMessage({ text: metin, id });
    return;
  }
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    k.durum?.('Tarayıcı sesli okuma desteklemiyor');
    k.hata?.();
    return;
  }
  const u = new SpeechSynthesisUtterance(metin);
  const sesler = turkceSesler();
  const ses = sesler.find((v) => v.name === secim()) ?? sesler[0];
  if (ses) u.voice = ses;
  u.lang = 'tr-TR';
  u.rate = hiz;
  u.onend = () => { if (id === sira) k.bitti?.(); };
  u.onerror = () => { if (id === sira) k.hata?.(); };
  window.speechSynthesis.speak(u);
}

/** Ayar penceresindeki ses seçici ve deneme düğmesi. */
export function sesSeciciKur(sec: HTMLSelectElement, dene: HTMLButtonElement, hiz: () => number) {
  const doldur = () => {
    const sesler = turkceSesler();
    sec.replaceChildren(
      ...sesler.map((v) => new Option(v.name.replace(/^Microsoft | - Turkish.*$| Online \(Natural\)/g, '') + (puan(v) === 3 ? ' · doğal' : ''), v.name)),
      new Option('Sinir sesi (Piper · ilk kullanımda indirilir)', PIPER),
    );
    const kayitli = secim();
    if ([...sec.options].some((o) => o.value === kayitli)) sec.value = kayitli;
  };
  doldur();
  window.speechSynthesis?.addEventListener?.('voiceschanged', doldur);
  sec.addEventListener('change', () => { sus(); try { localStorage.setItem(ANAHTAR, sec.value); } catch { /* gizli pencere */ } });
  dene.addEventListener('click', () => konus('Mahkemece gereği düşünüldü, duruşmanın ertelenmesine karar verildi.', hiz(), {
    durum: (yazi) => { dene.textContent = yazi; },
    bitti: () => { dene.textContent = '▶ Sesi dene'; },
    hata: () => { dene.textContent = '▶ Sesi dene'; },
  }));
}
