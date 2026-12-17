(() => {
  const source = document.currentScript.src;
  if (document.querySelector('[data-instagram657]')) return;
  const week = 604800;
  const domain = /(^|\.)657\.com\.tr$/.test(location.hostname) ? '; Domain=657.com.tr' : '';
  const channels = [
    { key: 'instagram657Shown', legacy: '657:ig-davet-son', name: 'Instagram', handle: '@657comtr',
      url: 'https://www.instagram.com/657comtr/', image: 'qr.png', action: 'Instagram’da aç',
      text: 'Soru, öneri ve görüşlerinizi Instagram’dan iletebilirsiniz. Hesabımızı takip ederek bize destek olun.' },
    { key: 'youtube657Shown', name: 'YouTube', handle: '@657Mulakat',
      url: 'https://www.youtube.com/@657Mulakat', image: 'youtube.png', action: 'YouTube’da aç',
      text: 'Yeni eğitim videolarını takip etmek ve bize destek olmak için 657Mülakat kanalına abone olabilirsiniz.' }
  ];

  const social = document.createElement('aside');
  social.dataset.instagram657 = '';
  social.setAttribute('aria-label', '657 sosyal medya hesapları');
  social.innerHTML = '<div class="social657-shortcuts"></div><section class="social657-panel" id="social657-panel" aria-labelledby="social657-title" hidden><header><h2 id="social657-title" tabindex="-1"></h2><button class="social657-close" type="button" aria-label="QR kartını kapat">×</button></header><div class="social657-content"><img width="124" height="124"><div><p></p><a target="_blank" rel="noopener noreferrer"></a></div></div></section>';
  const shortcuts = social.querySelector('.social657-shortcuts');
  const panel = social.querySelector('.social657-panel');
  const title = panel.querySelector('h2');
  const image = panel.querySelector('img');
  const link = panel.querySelector('a');
  const copy = panel.querySelector('p');
  const closeButton = panel.querySelector('button');
  let current;
  let manual = false;

  const controls = channels.map(channel => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = channel.name;
    button.title = channel.handle + ' QR kodu';
    button.setAttribute('aria-controls', panel.id);
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
      manual = true;
      if (current === channel && !panel.hidden) close();
      else show(channel, true);
    });
    shortcuts.append(button);
    return button;
  });

  function show(channel, focus) {
    current = channel;
    title.textContent = channel.name + ' · ' + channel.handle;
    image.src = new URL(channel.image, source).href;
    image.alt = channel.handle + ' hesabının QR kodu';
    link.href = channel.url;
    link.textContent = channel.action;
    copy.textContent = channel.text;
    controls.forEach((button, index) => button.setAttribute('aria-expanded', String(channels[index] === channel)));
    panel.hidden = false;
    if (focus) title.focus();
  }

  function close() {
    const hadFocus = panel.contains(document.activeElement);
    panel.hidden = true;
    const previous = channels.indexOf(current);
    current = undefined;
    controls.forEach(button => button.setAttribute('aria-expanded', 'false'));
    if (hadFocus && previous >= 0) controls[previous].focus({ preventScroll: true });
  }

  closeButton.addEventListener('click', close);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden && !document.querySelector('dialog[open]')) close();
  });

  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('davet-v2.css', source).href;
  document.head.append(css);
  const footer = document.querySelector('footer');
  if (footer) footer.after(social);
  else document.body.append(social);

  if (!['/', '/gys-app/', '/on-parmak-app/'].includes(location.pathname) ||
      /[?&](baslat|oda|join|pair|code)=/i.test(location.search)) return;

  const attempt = () => {
    if (manual || !panel.hidden || document.hidden ||
        document.querySelector('[data-cerez]:not([hidden]), dialog[open], [aria-modal="true"]:not([hidden])') ||
        document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')) return;
    try {
      const cookies = new Set(document.cookie.split(';').map(value => value.trim().split('=')[0]));
      const now = Date.now();
      const channel = channels.find(item => !cookies.has(item.key) &&
        now - Number(localStorage.getItem(item.key) || (item.legacy && localStorage.getItem(item.legacy)) || 0) >= week * 1000);
      if (!channel) return;
      document.cookie = channel.key + '=1; Max-Age=' + week + '; Path=/; SameSite=Lax' + domain
        + (location.protocol === 'https:' ? '; Secure' : '');
      localStorage.setItem(channel.key, String(now));
      show(channel, false);
    } catch { return; }
  };

  setTimeout(() => {
    const consent = document.querySelector('[data-cerez]:not([hidden])');
    if (!consent) return attempt();
    const observer = new MutationObserver(() => {
      if (!consent.hidden) return;
      observer.disconnect();
      attempt();
    });
    observer.observe(consent, { attributes: true, attributeFilter: ['hidden'] });
  }, 3500);
})();
