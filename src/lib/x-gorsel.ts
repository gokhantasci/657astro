export function mediaCandidates(source: string): string[] {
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

export function xGorseli(source?: string) {
  if (!source || !/^https:\/\/pbs\.twimg\.com\//i.test(source)) return;
  return mediaCandidates(source)[0];
}

export function xAvatar(source?: string) {
  return source && /^https:\/\/pbs\.twimg\.com\/profile_images\/[\w./-]+$/.test(source) ? source : undefined;
}

export function xHesap(kurum: string, url: string) {
  const hesap = url.match(/^https:\/\/(?:www\.)?x\.com\/(\w+)\/status\//i)?.[1];
  const isim = kurum.replace(/\s*\(@\w+\)$/, '') || hesap || 'X';
  return { isim, kullanici: hesap ? '@' + hesap : '', harf: isim.substring(0,1).toLocaleUpperCase('tr') };
}

export function xSayi(n?: number) {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 ? n.toLocaleString('tr-TR') : '';
}

export function xZaman(iso?: string) {
  return iso && Number.isFinite(Date.parse(iso)) ? new Date(iso).toLocaleString('tr-TR', {
    timeZone:'Europe/Istanbul', dateStyle:'short', timeStyle:'short'
  }) + ' TSİ' : '';
}

export function xTarihSaat(date: string, createdAt?: string) {
  if (createdAt && Number.isFinite(Date.parse(createdAt))) {
    return new Date(createdAt).toLocaleString('tr-TR', {
      timeZone: 'Europe/Istanbul',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((date ?? '').trim());
  return m ? `${m[3]}.${m[2]}.${m[1]}` : date;
}

// Uzun bağlantılar yerine metni göster. Yalnız bağlantı içeren gönderiyi boş bırakma.
export function xMetni(h: { title: string; summary?: string }) {
  const metin = h.summary || h.title;
  return metin.replace(/https?:\/\/\S+/gi, '').replace(/[ \t]+\n/g, '\n').trim() || metin;
}
