(() => {
  const source = document.currentScript.src;
  if (!['/', '/gys-app/', '/on-parmak-app/'].includes(location.pathname) ||
      /[?&](baslat|oda|join|pair|code)=/i.test(location.search)) return;
  const week = 604800;
  const domain = /(^|\.)657\.com\.tr$/.test(location.hostname) ? '; Domain=657.com.tr' : '';
  const channels = [
    { key: 'instagram657Shown', legacy: '657:ig-davet-son', name: 'Instagram', handle: '@657comtr',
      url: 'https://www.instagram.com/657comtr/', image: 'qr.png', action: 'Instagram’da aç',
      text: 'Soru, öneri ve görüşlerinizi Instagram’dan iletebilirsiniz. Hesabımızı takip ederek bize destek olun.' },
    { key: 'youtube657Shown', name: 'YouTube', handle: '@657Mulakat',
      url: 'https://www.youtube.com/@657Mulakat', image: 'youtube.png', action: 'YouTube’da aç',
      text: 'Yeni eğitim videolarını takip etmek ve bize destek olmak için 657Mülakat kanalına abone olabilirsiniz.' },
    { key: 'x657Shown', name: 'X', handle: '@657comtr',
      url: 'https://x.com/657comtr', image: 'x.png', action: 'X’te aç',
      text: 'Haberleri, günlük piyasa ve deprem özetlerini X’ten takip ederek bize destek olabilirsiniz.' }
  ];

  function show(channel) {
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('davet-v3.css', source).href;

    const notice = document.createElement('aside');
    notice.dataset.instagram657 = '';
    notice.className = 'social657-panel';
    notice.setAttribute('aria-labelledby', 'social657-title');
    notice.innerHTML = '<header><h2 id="social657-title"></h2><button class="social657-close" type="button" aria-label="QR kartını kapat">×</button></header><div class="social657-content"><img width="124" height="124"><div><p></p><a target="_blank" rel="noopener noreferrer"></a></div></div>';
    const image = notice.querySelector('img');
    const link = notice.querySelector('a');
    const closeButton = notice.querySelector('button');
    notice.querySelector('h2').textContent = channel.name + ' · ' + channel.handle;
    notice.querySelector('p').textContent = channel.text;
    image.src = new URL(channel.image, source).href;
    image.alt = channel.handle + ' hesabının QR kodu';
    link.href = channel.url;
    link.textContent = channel.action;

    function close() {
      notice.remove();
      stylesheet.remove();
      document.removeEventListener('keydown', onEscape);
    }
    function onEscape(event) {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) close();
    }

    closeButton.addEventListener('click', close, { once: true });
    link.addEventListener('click', close, { once: true });
    document.addEventListener('keydown', onEscape);
    stylesheet.addEventListener('load', () => document.body.append(notice), { once: true });
    stylesheet.addEventListener('error', close, { once: true });
    document.head.append(stylesheet);
  }

  function hasOpenOverlay() {
    return Array.from(document.querySelectorAll('[data-cerez]:not([hidden]), dialog[open], [aria-modal="true"]:not([hidden])'))
      .some(element => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden');
  }

  function attempt() {
    if (document.querySelector('[data-instagram657]')) return true;
    try {
      const cookies = new Set(document.cookie.split(';').map(value => value.trim().split('=')[0]));
      const now = Date.now();
      const channel = channels.find(item => !cookies.has(item.key) &&
        now - Number(localStorage.getItem(item.key) || (item.legacy && localStorage.getItem(item.legacy)) || 0) >= week * 1000);
      if (!channel) return true;
      if (document.hidden ||
          hasOpenOverlay() ||
          document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')) return false;
      document.cookie = channel.key + '=1; Max-Age=' + week + '; Path=/; SameSite=Lax' + domain
        + (location.protocol === 'https:' ? '; Secure' : '');
      localStorage.setItem(channel.key, String(now));
      show(channel);
    } catch { return true; }
    return true;
  }

  setTimeout(() => {
    if (attempt()) return;
    const deadline = Date.now() + 60_000;
    const timer = setInterval(() => {
      if (Date.now() >= deadline || attempt()) clearInterval(timer);
    }, 1000);
  }, 3500);
})();
