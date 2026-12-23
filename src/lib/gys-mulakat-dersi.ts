// Sözlü mülakat, GYS'de ayrı bir bölüm değil her unvanın altındaki bir derstir (kullanıcı kararı 17.12.2026).
// Yalnız derlemede kullanılır; tarayıcıya sayılar #gys-mulakat-sayilari ile gider.
import { tekilTestSorulari } from './mulakat';
import { mulakatUnvanlari, soruUnvanlari } from './mulakat-unvanlari';

const kategori = new Map(mulakatUnvanlari.map((u) => [u.id, tekilTestSorulari.filter((s) => soruUnvanlari(s).includes(u.id)).length]));

/** Unvan başına soru; `genel`, ayrı listesi olmayan unvanlarda görünen ortak sorular. */
export const mulakatSayilari: Record<string, number> = {
  ...Object.fromEntries(kategori),
  genel: tekilTestSorulari.filter((s) => soruUnvanlari(s).length === mulakatUnvanlari.length).length,
  tumu: tekilTestSorulari.length,
};

export function mulakatDersi(unvanId: string) {
  const ozgu = kategori.has(unvanId);
  return { adet: mulakatSayilari[ozgu ? unvanId : 'genel'], yol: ozgu ? `/mulakat/${unvanId}/` : '/mulakat/' };
}
