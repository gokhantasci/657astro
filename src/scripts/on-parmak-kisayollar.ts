import type { KlavyeDuzeni } from '../lib/klavye-analiz';
import { tercihKaydet, tercihOku } from '../lib/onparmak-depo';

const DUZEN_SIRASI: KlavyeDuzeni[] = ['f', 'q', 'e'];

const ROTA_KISAYOLLARI: Record<string, { yol: string; ad: string }> = {
  '1': { yol: '/', ad: 'Ana Sayfa' },
  '2': { yol: '/sinav/', ad: 'Klavye Sınavı' },
  '3': { yol: '/hiz-testi/', ad: 'Hız Testi' },
  '4': { yol: '/dersler/', ad: 'Dersler' },
  '5': { yol: '/egzersizler/', ad: 'Egzersizler' },
  '6': { yol: '/arsiv/', ad: 'Metin Arşivi' },
  '7': { yol: '/gecmis/', ad: 'Geçmiş' },
  '8': { yol: '/duello/', ad: 'Canlı Düello' },
};

function yazmaAlanindaMi(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return el.isContentEditable;
}

let toastTimer: number | null = null;
function toastGoster(mesaj: string) {
  let el = document.getElementById('op-shortcut-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'op-shortcut-toast';
    el.className = 'op-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = mesaj;
  el.classList.add('is-visible');
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el?.classList.remove('is-visible');
  }, 1500);
}

function kokPrefix(): string {
  return window.location.pathname.startsWith('/on-parmak-app') ? '/on-parmak-app' : '';
}

function tiklaIlk(seciciler: string[]): boolean {
  for (const s of seciciler) {
    const el = document.querySelector<HTMLButtonElement>(s);
    if (el && !el.disabled && !el.hidden && el.offsetParent !== null) {
      el.click();
      return true;
    }
  }
  return false;
}

function klavyeDongusu() {
  const mevcut = tercihOku().klavye;
  const sonraki = DUZEN_SIRASI[(DUZEN_SIRASI.indexOf(mevcut) + 1) % DUZEN_SIRASI.length];
  tercihKaydet({ klavye: sonraki });

  const tiklandi = tiklaIlk([
    `[data-op-hizli-klavye="${sonraki}"]`,
    `[data-ana-kb="${sonraki}"]`,
    `[data-ht-stage-kb="${sonraki}"]`,
    `[data-ht-kb="${sonraki}"]`,
    `[data-d-duzen="${sonraki}"]`,
    `[data-ex-kb="${sonraki}"]`,
    `[data-g-kb="${sonraki}"]`,
  ]);
  toastGoster(`Klavye: ${sonraki.toUpperCase()} Klavye${tiklandi ? '' : ' (kaydedildi)'}`);
}

function initOnParmakKisayollar() {
  if (document.documentElement.dataset.subTema !== 'onparmak') return;
  if ((window as unknown as { __opKisayolInit?: boolean }).__opKisayolInit) return;
  (window as unknown as { __opKisayolInit?: boolean }).__opKisayolInit = true;

  const modal = document.getElementById('op-kisayol-modal') as HTMLDialogElement | null;
  const openBtn = document.querySelector<HTMLButtonElement>('[data-op-kisayol-btn]');
  const closeBtn = modal?.querySelector<HTMLButtonElement>('[data-op-kisayol-kapat]');

  function modalAcKapat() {
    if (!modal) return;
    if (modal.open) modal.close();
    else modal.showModal();
  }

  openBtn?.addEventListener('click', modalAcKapat);
  closeBtn?.addEventListener('click', () => modal?.close());
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });

  // Hız Testi ve Dersler için de Tab -> Enter hızlı yeniden başlatma
  let tabZaman = 0;

  document.addEventListener('keydown', (e: KeyboardEvent) => {
    // Sınav modunda aktif geri sayım veya tam ekran sınavda dikkat dağıtıcı kısayolları engelle
    const sinavAktif =
      document.querySelector('[data-op-sahne]')?.getAttribute('data-oturum-modu') === 'sinav';

    // Tab -> Enter (Sınav, Hız Testi ve Dersler için tek merkezden IME güvenli hızlı yeniden başlatma)
    if (e.key === 'Tab' && !e.altKey && !e.ctrlKey && !e.metaKey && !sinavAktif) {
      if (document.querySelector('[data-op-sahne], [data-op-hiz-root], [data-dersler]')) {
        tabZaman = performance.now();
      }
      return;
    }
    if (e.key === 'Enter' && !e.altKey && !e.ctrlKey && !e.metaKey && tabZaman && performance.now() - tabZaman < 900) {
      if (e.isComposing || e.keyCode === 229) return;
      tabZaman = 0;
      if (tiklaIlk(['[data-op-sifirla]', '[data-ht-retry]', '[data-d-sifirla]'])) {
        e.preventDefault();
        toastGoster('Yeniden başlatıldı (Tab → Enter)');
        return;
      }
    }

    // Ctrl + Enter: Testi / çalışmayı bitir
    if (e.ctrlKey && !e.altKey && !e.metaKey && e.key === 'Enter') {
      if (tiklaIlk(['[data-op-bitir]', '[data-ht-finish]'])) {
        e.preventDefault();
        toastGoster('Çalışma bitirildi');
        return;
      }
    }

    // Alt + H: Kısayol rehberi (her yerde)
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLocaleLowerCase('tr-TR') === 'h') {
      e.preventDefault();
      modalAcKapat();
      return;
    }

    // Yazma alanı dışındayken "?" -> Kısayol rehberi
    if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey && !yazmaAlanindaMi(e.target)) {
      e.preventDefault();
      modalAcKapat();
      return;
    }

    // Alt + ... site geneli kısayollar (yazma alanındayken bile güvenli)
    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      const k = e.key.toLocaleLowerCase('tr-TR');

      // Alt + 1..7 -> Sayfa geçişi (aktif sınav modunda değilse)
      if (ROTA_KISAYOLLARI[k] && !sinavAktif) {
        e.preventDefault();
        const hedef = ROTA_KISAYOLLARI[k];
        const tamYol = `${kokPrefix()}${hedef.yol}`;
        if (window.location.pathname !== tamYol) {
          window.location.href = tamYol;
        } else {
          toastGoster(`Zaten ${hedef.ad} sayfasındasınız`);
        }
        return;
      }

      // Alt + K -> Klavye düzeni (F -> Q -> E)
      if (k === 'k' && !sinavAktif) {
        e.preventDefault();
        klavyeDongusu();
        return;
      }

      // Alt + V -> Sanal klavyeyi göster / gizle
      if (k === 'v' && !sinavAktif) {
        e.preventDefault();
        const tiklandi = tiklaIlk(['[data-op-kb-toggle]', '[data-d-kb-toggle]', '[data-ht-vk-toggle]']);
        if (!tiklandi) {
          const yeni = !tercihOku().sanalKlavye;
          tercihKaydet({ sanalKlavye: yeni });
          toastGoster(yeni ? 'Sanal klavye: Açık' : 'Sanal klavye: Gizli');
        } else {
          toastGoster(tercihOku().sanalKlavye ? 'Sanal klavye: Açık' : 'Sanal klavye: Gizli');
        }
        return;
      }

      // Alt + T -> Tema döngüsü (Açık -> Koyu -> Nord)
      if (k === 't') {
        e.preventDefault();
        const temaBtn = document.querySelector<HTMLButtonElement>('[data-sub-tema-btn]');
        if (temaBtn) {
          temaBtn.click();
          toastGoster(`Tema: ${temaBtn.textContent?.trim() || ''}`);
        }
        return;
      }

      // Alt + R -> Yeniden başlat / Sıfırla
      if (k === 'r' && !sinavAktif) {
        if (tiklaIlk(['[data-op-sifirla]', '[data-ht-retry]', '[data-d-sifirla]'])) {
          e.preventDefault();
          toastGoster('Yeniden başlatıldı');
          return;
        }
      }

      // Alt + N -> Sonraki metin / rastgele
      if (k === 'n' && !sinavAktif) {
        if (tiklaIlk(['[data-op-sonraki-metin]', '[data-ana-sonraki]', '[data-op-baska-metin]'])) {
          e.preventDefault();
          toastGoster('Sonraki metin');
          return;
        }
      }

      // Alt + P -> Önceki metin
      if (k === 'p' && !sinavAktif) {
        if (tiklaIlk(['[data-op-onceki-metin]', '[data-ana-onceki]'])) {
          e.preventDefault();
          toastGoster('Önceki metin');
          return;
        }
      }

      // Alt + S -> Hemen odaklan / başlat
      if (k === 's' && !sinavAktif) {
        e.preventDefault();
        const inp = document.querySelector<HTMLElement>('[data-op-giris], #htInput, #htCapture, [data-d-giris]');
        if (inp) {
          inp.focus();
          toastGoster('Yazma alanına odaklanıldı');
        } else {
          tiklaIlk(['[data-ana-baslat]', '[data-ht-start]']);
        }
        return;
      }
    }
  });
}

initOnParmakKisayollar();
