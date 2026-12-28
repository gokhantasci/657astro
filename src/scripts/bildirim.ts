const PUSH_API_BASE = '/_657-servis/veri/push';
const DISMISS_KEY = '657:push-erteleme';
const TOPICS_KEY = '657:push-konular';
const DISMISS_MS = 14 * 24 * 60 * 60 * 1000;
const AUTO_DELAY_MS = 18_000;
const EXCLUDED_PATHS = ['/gys', '/on-parmak', '/sinav', '/hiz-testi', '/dersler'];

function b64uToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const buffer = new ArrayBuffer(raw.length);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
}

function getSelectedTopics(dialog: HTMLDialogElement): string[] {
  const checked = [...dialog.querySelectorAll<HTMLInputElement>('input[name="konu"]:checked')].map((el) => el.value);
  return checked.length ? checked : ['sondakika'];
}

function applyStoredTopics(dialog: HTMLDialogElement) {
  try {
    const raw = localStorage.getItem(TOPICS_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved) || !saved.length) return;
    const set = new Set(saved.map(String));
    dialog.querySelectorAll<HTMLInputElement>('input[name="konu"]').forEach((el) => {
      el.checked = set.has(el.value);
    });
  } catch {}
}

function isDismissedRecently(): boolean {
  try {
    const ts = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return Number.isFinite(ts) && ts > 0 && Date.now() - ts < DISMISS_MS;
  } catch {
    return false;
  }
}

function setDismissed() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {}
}

function isPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    location.protocol === 'https:' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

function syncTriggerButtons(active: boolean) {
  document.querySelectorAll<HTMLButtonElement>('[data-bildirim-ac]').forEach((btn) => {
    btn.dataset.bildirimDurum = active ? 'acik' : 'kapali';
    btn.setAttribute('aria-label', active ? 'Bildirim ayarları (açık)' : 'Son dakika bildirimlerini aç');
    btn.setAttribute('title', active ? 'Bildirimler açık — ayarlar' : 'Son dakika bildirimleri');
  });
}

async function getCurrentSubscription(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.getRegistration('/sw.js');
    if (!reg) return null;
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

async function initBildirim() {
  const dialog = document.getElementById('bildirim-dialog') as HTMLDialogElement | null;
  if (!dialog) return;

  const durumEl = dialog.querySelector<HTMLElement>('[data-bildirim-durum]');
  const onaylaBtn = dialog.querySelector<HTMLButtonElement>('[data-bildirim-onayla]');
  const anaMetin = dialog.querySelector<HTMLElement>('[data-bildirim-ana-metin]');
  const ikincilMetin = dialog.querySelector<HTMLElement>('[data-bildirim-ikincil-metin]');
  if (!durumEl || !onaylaBtn || !anaMetin || !ikincilMetin) return;

  applyStoredTopics(dialog);

  const setStatus = (msg: string, tone: '' | 'ok' | 'hata' = '') => {
    durumEl.textContent = msg;
    if (tone) durumEl.dataset.durum = tone;
    else delete durumEl.dataset.durum;
  };

  let currentSub: PushSubscription | null = await getCurrentSubscription();
  syncTriggerButtons(Boolean(currentSub));

  const renderState = () => {
    if (!isPushSupported()) {
      anaMetin.textContent = 'Bu tarayıcıda desteklenmiyor';
      onaylaBtn.disabled = true;
      ikincilMetin.textContent = 'Kapat';
      setStatus('Anlık bildirimler HTTPS üzerinde güncel Chrome, Edge, Firefox ve Safari 16.4+ sürümlerinde çalışır.');
      return;
    }
    if (Notification.permission === 'denied') {
      anaMetin.textContent = 'Bildirimler Kapalı';
      onaylaBtn.disabled = true;
      ikincilMetin.textContent = 'Kapat';
      // Gizli pencere de 'denied' döner ve ayırt edilemez; orada izin açılamaz.
      setStatus('Bu pencerede bildirim açılamıyor. Gizli penceredeyseniz normal pencerede deneyin; değilseniz adres çubuğundaki site ayarlarından bildirime izin verin.', 'hata');
      return;
    }
    onaylaBtn.disabled = false;
    if (currentSub) {
      anaMetin.textContent = 'Tercihleri Güncelle';
      ikincilMetin.textContent = 'Bildirimleri Kapat';
      setStatus('Anlık bildirimleriniz açık. Konuları değiştirip kaydedebilir veya kapatabilirsiniz.', 'ok');
    } else {
      anaMetin.textContent = 'Son Dakika Bildirimlerini Aç';
      ikincilMetin.textContent = 'Şimdilik Değil';
      setStatus("Tarayıcınızın onay penceresinde 'İzin Ver'e tıklamanız istenebilir.");
    }
  };

  const openModal = () => {
    renderState();
    if (!dialog.open) dialog.showModal();
  };

  // Safari fallback for closedby="any" light dismiss
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e); });
    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && isOutside(e)) dialog.close(); });
  }

  dialog.addEventListener('close', async () => {
    const action = dialog.returnValue;
    dialog.returnValue = '';
    if (action === 'ertele') {
      if (currentSub) {
        try {
          const ep = currentSub.endpoint;
          await currentSub.unsubscribe();
          await fetch(`${PUSH_API_BASE}/cik`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ endpoint: ep }),
          }).catch(() => {});
          currentSub = null;
          syncTriggerButtons(false);
        } catch {}
      } else {
        setDismissed();
      }
    }
  });

  onaylaBtn.addEventListener('click', async () => {
    if (!isPushSupported()) return;
    const konular = getSelectedTopics(dialog);
    onaylaBtn.disabled = true;
    try {
      setStatus('Bildirim servisi hazırlanıyor…');
      const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (permission !== 'granted') {
        renderState();
        if (permission === 'denied') setDismissed();
        return;
      }

      const keyRes = await fetch(`${PUSH_API_BASE}/public-key`, { cache: 'no-store' });
      if (!keyRes.ok) throw new Error('Sunucu bildirim anahtarı alınamadı.');
      const { publicKey } = await keyRes.json();
      if (!publicKey) throw new Error('Geçersiz bildirim anahtarı.');

      const reg = (await navigator.serviceWorker.getRegistration('/sw.js')) || (await navigator.serviceWorker.register('/sw.js'));
      await navigator.serviceWorker.ready;

      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: b64uToUint8Array(publicKey),
        });
      }

      const saveRes = await fetch(`${PUSH_API_BASE}/abone`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...sub.toJSON(), konular }),
      });
      if (!saveRes.ok) throw new Error('Abonelik kaydedilemedi.');

      try { localStorage.setItem(TOPICS_KEY, JSON.stringify(konular)); } catch {}
      currentSub = sub;
      syncTriggerButtons(true);
      setStatus('Bildirimler açıldı! Önemli gelişmeler anında size ulaşacak.', 'ok');
      setTimeout(() => { if (dialog.open) dialog.close(); }, 1100);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Bildirimler açılamadı, lütfen tekrar deneyin.', 'hata');
    } finally {
      onaylaBtn.disabled = false;
    }
  });

  document.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement | null)?.closest('[data-bildirim-ac]');
    if (!target) return;
    e.preventDefault();
    openModal();
  });

  // Nazik otomatik istem: sadece destekli, izin verilmemiş, ertelenmemiş ve odaklı sınav dışı sayfalarda 1 kez.
  const excluded = EXCLUDED_PATHS.some((p) => location.pathname.startsWith(p));
  if (!excluded && isPushSupported() && !currentSub && Notification.permission === 'default' && !isDismissedRecently()) {
    let triggered = false;
    const maybeOpen = () => {
      if (triggered || dialog.open) return;
      triggered = true;
      window.removeEventListener('scroll', onScroll);
      openModal();
    };
    const timer = window.setTimeout(maybeOpen, AUTO_DELAY_MS);
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 400 && window.scrollY / h >= 0.45) {
        window.clearTimeout(timer);
        maybeOpen();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { void initBildirim(); }, { once: true });
} else {
  void initBildirim();
}
