// Kadro mahalleri PGM 18.05.2026 tercih duyurusundaki üç gruptan gelir.
const merkez = [
  'sube-muduru-merkez', 'koruma-guvenlik-sefi-merkez', 'memur-merkez',
  'uds-muhendis-insaat', 'uds-muhendis-makine', 'uds-muhendis-gida', 'uds-mimar', 'uds-tekniker-insaat',
];
const tasra = [
  'bilgi-islem-muduru-tasra', 'adli-destek-muduru', 'yazi-isleri-muduru',
  'adli-destek-mudur-yardimcisi', 'sef-bilgi-islem-tasra', 'zabit-katibi', 'mubasir',
  'uds-sosyal-calismaci', 'uds-psikolog', 'uds-pedagog', 'uds-tekniker-elektrik-elektronik',
  'uds-tekniker-makine', 'uds-tekniker-bilgisayar',
];
const kapsamlar = new Map([
  ...merkez.map((id) => [id, 'merkez']),
  ...tasra.map((id) => [id, 'tasra']),
  ['uds-muhendis-elektrik-elektronik', 'merkez-tasra'],
]);

export const gysProfilKapsami = (id) => kapsamlar.get(id);

export function gysProfilYolu(id, kategoriler = []) {
  const kapsam = gysProfilKapsami(id);
  const tur = id.startsWith('uds-') ? 'uds' : 'gys';
  const kok = kapsam ? ['adalet-bakanligi', tur, kapsam] : ['sinav'];
  return '/' + [...kok, id, ...kategoriler].join('/') + '/';
}

export function gysEskiProfilHedefi(yol) {
  const eslesme = /^\/sinav\/([a-z0-9-]+)((?:\/[a-z0-9-]+)*)\/?$/.exec(yol);
  if (!eslesme || !gysProfilKapsami(eslesme[1])) return null;
  return gysProfilYolu(eslesme[1], eslesme[2].split('/').filter(Boolean));
}

export const GYS_HIYERARSI_DIZINLERI = [
  '/adalet-bakanligi/',
  '/adalet-bakanligi/gys/',
  '/adalet-bakanligi/gys/merkez/',
  '/adalet-bakanligi/gys/tasra/',
  '/adalet-bakanligi/uds/',
  '/adalet-bakanligi/uds/merkez/',
  '/adalet-bakanligi/uds/tasra/',
  '/adalet-bakanligi/uds/merkez-tasra/',
];

const hiyerarsiSeti = new Set(GYS_HIYERARSI_DIZINLERI);

export function gysHiyerarsiDiziniMi(yol) {
  if (!yol) return false;
  const normal = yol.endsWith('/') ? yol : yol + '/';
  return hiyerarsiSeti.has(normal);
}

export function gysKanonikProfilMi(yol) {
  const eslesme = /^\/adalet-bakanligi\/(gys|uds)\/(merkez|tasra|merkez-tasra)\/([a-z0-9-]+)((?:\/[a-z0-9-]+)*)\/?$/.exec(yol);
  return !!eslesme && gysProfilKapsami(eslesme[3]) === eslesme[2] &&
    (eslesme[3].startsWith('uds-') ? 'uds' : 'gys') === eslesme[1];
}

export function gysAdaletYoluMu(yol) {
  return gysHiyerarsiDiziniMi(yol) || gysKanonikProfilMi(yol);
}

export function gysKisiselGirisMi(yol, sorgu) {
  return yol === '/' && ['secim', 'baslat', 'yontem', 'soru', 'konu', 'ders']
    .some((ad) => sorgu.has(ad));
}
