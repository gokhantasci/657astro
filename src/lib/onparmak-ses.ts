// Web Audio tabanlı kronometre saati (tik-tak / geri sayım / bitiş zili) motoru
// Ses ayarı açıkken ayrılan süre ve kalan süreye göre ritim ve uyarı tonu üretir.

let ortakCtx: AudioContext | null = null;

function sesBaglamiAl(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ortakCtx) ortakCtx = new AC();
  if (ortakCtx.state === 'suspended') {
    void ortakCtx.resume().catch(() => {});
  }
  return ortakCtx;
}

function tonCal(
  ctx: AudioContext,
  frekans: number,
  sureSn: number,
  seviye: number,
  gecikmeSn = 0,
  tip: OscillatorType = 'triangle'
) {
  const t0 = ctx.currentTime + gecikmeSn;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = tip;
  osc.frequency.setValueAtTime(frekans, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(seviye, t0 + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + sureSn);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + sureSn + 0.01);
}

export interface KronometreSesiSecenek {
  kalanSn: number;
  toplamSn: number;
  gecenSn: number;
  artan?: boolean;
}

/**
 * Her tam saniyede bir çağrılır.
 * - Normal akış: sakin mekanik saat tik-tak'ı (çift/tek saniye tonu farklı)
 * - Kalan süre <= %25 veya <= 15 sn: hızlanan çift tik-tak uyarısı
 * - Son 5 saniye (1..5): net geri sayım bip'i
 * - Süre bitimi (0): çift notalı bitiş zili
 * - Artan kronometre (süresiz): her 60 saniyede dakika çanı + sakin tik-tak
 */
export function kronometreSesiCal({
  kalanSn,
  toplamSn,
  gecenSn,
  artan = false,
}: KronometreSesiSecenek): void {
  try {
    const ctx = sesBaglamiAl();
    if (!ctx) return;

    if (artan || toplamSn <= 0) {
      if (gecenSn > 0 && gecenSn % 60 === 0) {
        tonCal(ctx, 960, 0.09, 0.055, 0, 'sine');
        tonCal(ctx, 1280, 0.14, 0.055, 0.09, 'sine');
      } else {
        const tik = gecenSn % 2 === 0;
        tonCal(ctx, tik ? 840 : 680, 0.026, 0.024, 0, 'triangle');
      }
      return;
    }

    const k = Math.max(0, Math.ceil(kalanSn));
    if (k === 0) {
      tonCal(ctx, 880, 0.11, 0.075, 0, 'sine');
      tonCal(ctx, 1175, 0.12, 0.075, 0.11, 'sine');
      tonCal(ctx, 1320, 0.2, 0.07, 0.22, 'sine');
      return;
    }

    if (k <= 5) {
      const sonVurgu = k === 1 ? 0.075 : 0.055;
      tonCal(ctx, k === 1 ? 1320 : 1140, 0.07, sonVurgu, 0, 'sine');
      return;
    }

    const uyariEsigi = Math.min(20, Math.max(10, Math.round(toplamSn * 0.25)));
    if (k <= uyariEsigi) {
      // Hızlanan çift tik-tak (süre azalıyor hissi)
      tonCal(ctx, 980, 0.028, 0.036, 0, 'triangle');
      tonCal(ctx, 780, 0.024, 0.026, 0.22, 'triangle');
      return;
    }

    // Normal mekanik kronometre tik-tak
    const tik = k % 2 === 0;
    tonCal(ctx, tik ? 840 : 680, 0.026, 0.024, 0, 'triangle');
  } catch {
    /* Web Audio desteklenmiyorsa sessiz geç */
  }
}

export type SesProfili = 'kapali' | 'klasik' | 'mekanik' | 'daktilo' | 'yumusak' | 'rastgele';
const RASTGELE_HAVUZ = ['klasik', 'mekanik', 'daktilo', 'yumusak'] as const;

export const SES_PROFIL_KEY = '657:onparmak:ses-profili';

export function sesProfiliOku(): SesProfili {
  if (typeof localStorage === 'undefined') return 'klasik';
  try {
    const v = localStorage.getItem(SES_PROFIL_KEY);
    if (v === 'kapali' || v === 'klasik' || v === 'mekanik' || v === 'daktilo' || v === 'yumusak' || v === 'rastgele') return v;
  } catch {}
  return 'klasik';
}

export function sesProfiliKaydet(profil: SesProfili): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SES_PROFIL_KEY, profil);
  } catch {}
}

/**
 * Seçili mekanik/daktilo profiline göre sıfır gecikmeli Web Audio tuş vuruş sesi üretir.
 */
export function tusVurusSesiCal(
  dogru: boolean,
  profil: SesProfili = sesProfiliOku(),
  tur: 'normal' | 'bosluk' | 'sil' = 'normal',
): void {
  if (profil === 'kapali') return;
  try {
    const ctx = sesBaglamiAl();
    if (!ctx) return;
    if (!dogru) {
      tonCal(ctx, 185, 0.075, 0.06, 0, 'sawtooth');
      return;
    }
    if (profil === 'rastgele') profil = RASTGELE_HAVUZ[Math.floor(Math.random() * RASTGELE_HAVUZ.length)];
    const pitchMul = tur === 'bosluk' ? 0.62 : tur === 'sil' ? 0.8 : 1;
    const jitter = (Math.random() - 0.5) * 40;
    if (profil === 'mekanik') {
      tonCal(ctx, (2100 + jitter) * pitchMul, 0.014, 0.036, 0, 'square');
      tonCal(ctx, (480 + jitter * 0.4) * pitchMul, 0.022, 0.032, 0.004, 'triangle');
    } else if (profil === 'daktilo') {
      tonCal(ctx, (1350 + jitter) * pitchMul, 0.02, 0.045, 0, 'sawtooth');
      tonCal(ctx, 310 * pitchMul, 0.032, 0.045, 0.005, 'triangle');
    } else if (profil === 'yumusak') {
      tonCal(ctx, (340 + jitter * 0.3) * pitchMul, 0.03, 0.042, 0, 'sine');
      tonCal(ctx, (680 + jitter * 0.3) * pitchMul, 0.014, 0.018, 0, 'triangle');
    } else {
      tonCal(ctx, (760 + jitter) * pitchMul, 0.022, 0.028, 0, 'triangle');
    }
  } catch {}
}

export interface MetronomDenetleyici {
  baslat: (bpm: number) => void;
  durdur: () => void;
  bpmAyarla: (bpm: number) => void;
  calisiyorMu: () => boolean;
}

/**
 * Intersteno ritim metronomu: 90..500 vuruş/dk (≈18..100 DKS) aralığında
 * her 5 vuruşta (1 standart kelime ritmi) vurgulu tempo tıkı verir.
 */
export function metronomOlustur(): MetronomDenetleyici {
  let timer: number | null = null;
  let aktifBpm = 0;
  let vurusNo = 0;

  const tik = () => {
    try {
      const ctx = sesBaglamiAl();
      if (!ctx) return;
      const vurgulu = vurusNo % 5 === 0;
      vurusNo += 1;
      tonCal(ctx, vurgulu ? 1120 : 780, 0.024, vurgulu ? 0.05 : 0.026, 0, 'sine');
    } catch {}
  };

  const durdur = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
    aktifBpm = 0;
    vurusNo = 0;
  };

  const baslat = (bpm: number) => {
    durdur();
    const clamped = Math.max(90, Math.min(500, Math.round(bpm)));
    if (!Number.isFinite(clamped) || clamped <= 0) return;
    aktifBpm = clamped;
    vurusNo = 0;
    tik();
    timer = window.setInterval(tik, Math.round(60000 / clamped));
  };

  return {
    baslat,
    durdur,
    bpmAyarla: (bpm: number) => {
      if (bpm <= 0) durdur();
      else if (bpm !== aktifBpm) baslat(bpm);
    },
    calisiyorMu: () => timer !== null,
  };
}
