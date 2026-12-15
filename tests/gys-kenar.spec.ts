import { expect, test } from '@playwright/test';
import worker from '../cloudflare/alt-alan-hizlandir.js';

test('D7 · GYS kenar başlıkları, sürümlü önbellek ve PDF aralık isteği', async () => {
  const originalFetch = globalThis.fetch;
  const previousCaches = Object.getOwnPropertyDescriptor(globalThis, 'caches');
  const cache = new Map<string, Response>();
  const upstream: { url: string; init?: RequestInit }[] = [];
  const context = { waitUntil: (task: Promise<unknown>) => task };
  Object.defineProperty(globalThis, 'caches', { configurable: true, value: { default: {
    match: async (key: Request) => cache.get(key.url)?.clone(),
    put: async (key: Request, response: Response) => { cache.set(key.url, response); },
  } } });
  globalThis.fetch = async (source, init) => {
    const url = source instanceof Request ? source.url : String(source);
    upstream.push({ url, init });
    const path = new URL(url).pathname;
    const contentType = path.endsWith('.pdf') ? 'application/pdf' : path.endsWith('.json') ? 'application/json' : 'text/html';
    const status = path.includes('/silindi/') ? 404 : new Headers(init?.headers).has('Range') ? 206 : 200;
    return new Response('Sentetik staging yanıtı', { status, headers: { 'Content-Type': contentType } });
  };

  const request = (path: string, init?: RequestInit) => worker.fetch(new Request(`https://gys.657.com.tr${path}`, init), {}, context);
  try {
    const html = await request('/performans/');
    expect(html.headers.get('x-content-type-options')).toBe('nosniff');
    expect(html.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
    expect(html.headers.get('cache-control')).toContain('must-revalidate');
    const file = '/veri/gys-havuz/ders-7201.json';
    expect((await request(`${file}?v=a`)).headers.get('x-alt-alan')).toBe('MISS');
    expect((await request(`${file}?v=a`)).headers.get('x-alt-alan')).toBe('HIT');
    expect((await request(`${file}?v=b`)).headers.get('x-alt-alan')).toBe('MISS');
    for (let i = 0; i < 2; i++) {
      expect((await request('/veri/gys-etkin-surum.json')).headers.get('cache-control')).toBe('no-store');
    }
    expect(upstream.filter(({ url }) => url.endsWith('gys-etkin-surum.json')).map(({ init }) => init?.cache)).toEqual(['no-store', 'no-store']);
    const pdf = await request('/dosyalar/gys-fixture.pdf', { headers: { Range: 'bytes=0-11' } });
    expect(pdf.headers.get('content-type')).toBe('application/pdf');
    expect(pdf.status).toBe(206);
    expect((await request('/soru/silindi/')).headers.get('cache-control')).toBe('no-store');
  } finally {
    globalThis.fetch = originalFetch;
    if (previousCaches) Object.defineProperty(globalThis, 'caches', previousCaches);
    else Reflect.deleteProperty(globalThis, 'caches');
  }
});
