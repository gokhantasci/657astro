(() => {
  const source = document.currentScript.src;
  const week = 604800;
  const domain = /(^|\.)657\.com\.tr$/.test(location.hostname) ? '; Domain=657.com.tr' : '';
  if (document.querySelector('[data-instagram657]')) return;
  const channels = [
    { key: 'instagram657Shown', legacy: '657:ig-davet-son', title: 'Instagram · @657comtr',
      url: 'https://www.instagram.com/657comtr/', image: 'qr.png', action: 'Instagram’da aç',
      text: 'Soru, öneri ve görüşlerinizi Instagram’dan iletebilirsiniz. Hesabımızı takip ederek bize destek olun.' },
    { key: 'youtube657Shown', title: 'YouTube · @657Mulakat',
      url: 'https://www.youtube.com/@657Mulakat', image: 'youtube.png', action: 'YouTube’da aç',
      text: '657Mülakat kanalına abone olarak yeni eğitim videolarını takip edebilir ve bize destek olabilirsiniz.' }
  ];
  const social = document.createElement('aside');
  social.dataset.instagram657 = '';
  social.setAttribute('aria-label', '657 sosyal medya hesapları');
  for (const channel of channels) {
    const panel = document.createElement('details');
    panel.innerHTML = '<summary></summary><div><img width="120" height="120"><section><p></p><a target="_blank" rel="noopener noreferrer"></a><button type="button">Kapat</button></section></div>';
    const summary = panel.querySelector('summary');
    summary.textContent = channel.title;
    const image = panel.querySelector('img');
    image.src = new URL(channel.image, source);
    image.alt = channel.title + ' hesabının QR kodu';
    const link = panel.querySelector('a');
    link.href = channel.url;
    link.textContent = channel.action;
    panel.querySelector('p').textContent = channel.text;
    const close = () => { panel.open = false; summary.focus(); };
    panel.querySelector('button').addEventListener('click', close);
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape' && panel.open) close();
    });
    panel.addEventListener('toggle', () => {
      if (!panel.open && panel.classList.contains('instagram657-active')) {
        panel.classList.remove('instagram657-active');
        social.classList.remove('instagram657-notice');
      }
    });
    channel.panel = panel;
    social.append(panel);
  }
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('davet.css', source);
  document.head.append(css);
  const footer = document.querySelector('footer');
  if (footer) footer.after(social);
  else document.body.append(social);
  if (!['/', '/gys-app/', '/on-parmak-app/'].includes(location.pathname) ||
      /[?&](baslat|oda|join|pair|code)=/i.test(location.search)) return;
  const attempt = () => {
    if (channels.some(channel => channel.panel.open) || document.hidden ||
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
      channel.panel.classList.add('instagram657-active');
      social.classList.add('instagram657-notice');
      channel.panel.open = true;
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
