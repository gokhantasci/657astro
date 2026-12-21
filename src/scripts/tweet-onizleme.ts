const POPOVER_ID = 'tweet-onizleme';

function mediaCandidates(source: string): string[] {
  if (!/^https:\/\//i.test(source)) return [];
  try {
    const url = new URL(source);
    if (url.hostname !== 'pbs.twimg.com' || !url.pathname.startsWith('/media/')) return [url.href];
    // Some X CDN originals return 404 even though the preview size is available.
    const preview = new URL(url);
    const extension = preview.pathname.match(/\.(jpe?g|png|webp)$/i);
    if (extension) {
      preview.pathname = preview.pathname.slice(0, -extension[0].length);
      if (!preview.searchParams.has('format')) {
        preview.searchParams.set('format', extension[1].toLowerCase().replace('jpeg', 'jpg'));
      }
    }
    preview.searchParams.set('name', 'medium');
    const direct = new URL(url);
    direct.searchParams.delete('name');
    return [...new Set([preview.href, direct.href, url.href])];
  } catch {
    return [];
  }
}

function bindTweetPreview(): void {
  const popover = document.getElementById(POPOVER_ID) as (HTMLElement & {
    showPopover?: (opts?: { source?: HTMLElement }) => void;
    hidePopover?: () => void;
  }) | null;
  if (!popover || popover.dataset.bound === '1') return;
  popover.dataset.bound = '1';

  const kaynakEl = popover.querySelector<HTMLElement>('[data-th-kaynak]');
  const kurumEl = popover.querySelector<HTMLElement>('[data-th-kurum]');
  const tarihEl = popover.querySelector<HTMLElement>('[data-th-tarih]');
  const metinEl = popover.querySelector<HTMLElement>('[data-th-metin]');
  const gorselEl = popover.querySelector<HTMLImageElement>('[data-th-gorsel]');
  if (!kaynakEl || !kurumEl || !tarihEl || !metinEl || !gorselEl) return;

  const nativeInterest = 'interestForElement' in HTMLButtonElement.prototype;
  const nativeAnchor = typeof CSS !== 'undefined' && CSS.supports('position-area', 'block-end');
  let activeTrigger: HTMLElement | null = null;
  let activeMedia = '';
  let openTimer: number | null = null;
  let closeTimer: number | null = null;

  const clearTimers = () => {
    if (openTimer !== null) {
      window.clearTimeout(openTimer);
      openTimer = null;
    }
    if (closeTimer !== null) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
  };

  const isOpen = () => {
    try {
      return popover.matches(':popover-open');
    } catch {
      return !popover.hidden;
    }
  };

  const populate = (trigger: HTMLElement) => {
    const kaynak = trigger.dataset.tweetKaynak || 'X';
    const kurum = trigger.dataset.tweetKurum || '';
    const tarih = trigger.dataset.tweetTarih || '';
    const ozet = trigger.dataset.tweetOzet || trigger.dataset.tweetBaslik || '';
    const gorsel = trigger.dataset.tweetGorsel || '';

    kaynakEl.textContent = kaynak;
    kurumEl.textContent = kurum;
    kurumEl.hidden = !kurum;
    tarihEl.textContent = tarih;
    tarihEl.hidden = !tarih;
    metinEl.textContent = ozet;

    if (gorsel === activeMedia) return;
    activeMedia = gorsel;
    gorselEl.hidden = true;
    gorselEl.onload = null;
    gorselEl.onerror = null;
    gorselEl.removeAttribute('src');
    const candidates = mediaCandidates(gorsel);
    if (!candidates.length) return;
    gorselEl.alt = kurum ? `${kurum} paylaşım görseli` : 'X paylaşım görseli';
    let index = 0;
    gorselEl.onload = () => {
      if (activeMedia !== gorsel || !gorselEl.naturalWidth) return;
      gorselEl.hidden = false;
      if (activeTrigger && isOpen()) positionFallback(activeTrigger);
    };
    gorselEl.onerror = () => {
      if (activeMedia !== gorsel) return;
      index++;
      if (index < candidates.length) {
        gorselEl.src = candidates[index];
      } else {
        gorselEl.hidden = true;
        gorselEl.removeAttribute('src');
      }
    };
    gorselEl.src = candidates[index];
  };

  const positionFallback = (trigger: HTMLElement) => {
    if (nativeAnchor) return;
    const rect = trigger.getBoundingClientRect();
    const pad = 12;
    const maxWidth = Math.min(440, window.innerWidth - pad * 2);
    popover.style.width = `${maxWidth}px`;
    const popRect = popover.getBoundingClientRect();
    const popHeight = popRect.height || 180;

    let top = rect.bottom + 8;
    if (top + popHeight > window.innerHeight - pad && rect.top - popHeight - 8 >= pad) {
      top = rect.top - popHeight - 8;
    } else {
      top = Math.min(top, window.innerHeight - popHeight - pad);
    }

    let left = rect.left;
    if (left + maxWidth > window.innerWidth - pad) {
      left = window.innerWidth - maxWidth - pad;
    }
    left = Math.max(pad, left);

    popover.style.position = 'fixed';
    popover.style.inset = 'auto';
    popover.style.margin = '0';
    popover.style.top = `${Math.round(top)}px`;
    popover.style.left = `${Math.round(left)}px`;
  };

  const showFor = (trigger: HTMLElement) => {
    activeTrigger = trigger;
    populate(trigger);
    if (typeof popover.showPopover === 'function') {
      try {
        popover.showPopover({ source: trigger });
      } catch {
        popover.showPopover();
      }
    } else {
      popover.hidden = false;
    }
    positionFallback(trigger);
  };

  const hideNow = () => {
    clearTimers();
    activeTrigger = null;
    if (typeof popover.hidePopover === 'function') {
      try {
        if (isOpen()) popover.hidePopover();
      } catch {
        // Ignore if already closed
      }
    } else {
      popover.hidden = true;
    }
  };

  const scheduleShow = (trigger: HTMLElement) => {
    clearTimers();
    const delay = isOpen() ? 0 : 180;
    openTimer = window.setTimeout(() => {
      showFor(trigger);
    }, delay);
  };

  const scheduleHide = () => {
    clearTimers();
    closeTimer = window.setTimeout(() => {
      hideNow();
    }, 120);
  };

  if (nativeInterest) {
    const syncFromInterest = (e: Event) => {
      const ev = e as Event & { source?: HTMLElement | null; newState?: string };
      if (e.type === 'beforetoggle' && ev.newState !== 'open') return;
      const src = ev.source || (e.target as HTMLElement | null);
      const trigger = src?.closest?.<HTMLElement>('[data-tweet-kart]') || activeTrigger;
      if (!trigger) return;
      activeTrigger = trigger;
      populate(trigger);
      window.requestAnimationFrame(() => {
        if (activeTrigger === trigger) positionFallback(trigger);
      });
    };
    popover.addEventListener('interest', syncFromInterest);
    popover.addEventListener('beforetoggle', syncFromInterest);
    document.addEventListener(
      'pointerenter',
      (e) => {
        const trigger = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-tweet-kart]');
        if (!trigger) return;
        activeTrigger = trigger;
        populate(trigger);
      },
      true,
    );
    document.addEventListener(
      'focusin',
      (e) => {
        const trigger = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-tweet-kart]');
        if (!trigger) return;
        activeTrigger = trigger;
        populate(trigger);
      },
      true,
    );
    document.addEventListener(
      'loseinterest',
      () => {
        activeTrigger = null;
      },
      true,
    );
    return;
  }

  document.addEventListener(
    'pointerenter',
    (e) => {
      if ((e as PointerEvent).pointerType === 'touch') return;
      const target = e.target as HTMLElement | null;
      if (target && popover.contains(target)) {
        if (closeTimer !== null) {
          window.clearTimeout(closeTimer);
          closeTimer = null;
        }
        return;
      }
      const trigger = target?.closest?.<HTMLElement>('[data-tweet-kart]');
      if (!trigger) return;
      scheduleShow(trigger);
    },
    true,
  );

  document.addEventListener(
    'pointerleave',
    (e) => {
      if ((e as PointerEvent).pointerType === 'touch') return;
      const target = e.target as HTMLElement | null;
      const related = (e as PointerEvent).relatedTarget as Node | null;
      if (target && popover.contains(target)) {
        if (related && (popover.contains(related) || (activeTrigger && activeTrigger.contains(related)))) return;
        scheduleHide();
        return;
      }
      const trigger = target?.closest?.<HTMLElement>('[data-tweet-kart]');
      if (!trigger) return;
      if (related && (trigger.contains(related) || popover.contains(related))) return;
      scheduleHide();
    },
    true,
  );

  document.addEventListener('focusin', (e) => {
    const trigger = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-tweet-kart]');
    if (!trigger) return;
    clearTimers();
    showFor(trigger);
  });

  document.addEventListener('focusout', (e) => {
    const trigger = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-tweet-kart]');
    if (!trigger) return;
    const related = e.relatedTarget as Node | null;
    if (related && trigger.contains(related)) return;
    scheduleHide();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      hideNow();
    }
  });

  window.addEventListener(
    'scroll',
    () => {
      if (activeTrigger && isOpen() && !nativeAnchor) {
        positionFallback(activeTrigger);
      }
    },
    { passive: true },
  );
}

bindTweetPreview();
document.addEventListener('astro:page-load', bindTweetPreview);
