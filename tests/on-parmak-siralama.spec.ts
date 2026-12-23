import { expect, test } from '@playwright/test';
import { harmanZorlukPuani } from '../src/lib/klavye-zorluk';

test('az çalışmada sabit puan korunur, çok çalışmada performans katılır', () => {
  const metin = { toplam: 29, ortalamaNet: 50, ortalamaHataOrani: 10 };
  expect(harmanZorlukPuani(60, metin, 100, 5)).toBe(60);
  // kullanıcı puanı 50 + 50 + 10 = 100 (üst sınır), ağırlık %60 → 0,4·60 + 0,6·100 = 84
  expect(harmanZorlukPuani(60, { ...metin, toplam: 200 }, 100, 5)).toBe(84);
});

test('eski sıralama adresi Onparmak ana sayfasına kalıcı yönlenir', async ({ request }) => {
  const yanit = await request.get('/on-parmak-app/siralama/', { maxRedirects: 0 });
  expect(yanit.status()).toBe(301);
  expect(yanit.headers().location).toBe('https://onparmak.657.com.tr/');
});
