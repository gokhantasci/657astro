// Graph API Explorer'dan alınan kısa ömürlü kullanıcı token'ını süresiz Sayfa token'ına çevirir
// ve @657comtr'nin Instagram kimliğini bulur. Yalnız instagram-kurulum.ps1
// üzerinden çağırın: betik JSON çıktısını bellekte yakalar ve ekrana basmaz.

const { IG_KISA_TOKEN, META_APP_ID, META_APP_SECRET } = process.env;
const SAYFA_ADI = process.env.SAYFA_ADI || '657.com.tr';
if (!IG_KISA_TOKEN || !META_APP_ID || !META_APP_SECRET) {
  console.error('Gerekli: IG_KISA_TOKEN, META_APP_ID ve META_APP_SECRET.');
  process.exit(1);
}
const G = 'https://graph.facebook.com/v21.0';
const al = async (yol, token, ek = '') => {
  const r = await fetch(`${G}${yol}${ek}`, { headers: { Authorization: `Bearer ${token}` } });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(`${yol}: ${j.error?.message || r.status}`);
  return j;
};

const uzun = await fetch(`${G}/oauth/access_token`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'fb_exchange_token', client_id: META_APP_ID, client_secret: META_APP_SECRET, fb_exchange_token: IG_KISA_TOKEN }),
}).then(r => r.json());
if (!uzun.access_token) throw new Error(`Uzun ömürlü token alınamadı: ${uzun.error?.message}`);

// Uzun ömürlü kullanıcı token'ıyla alınan Sayfa token'ları süresizdir.
const sayfalar = await al('/me/accounts', uzun.access_token, '?fields=name,access_token,instagram_business_account');
const sayfa = sayfalar.data.find(s => s.name === SAYFA_ADI);
if (!sayfa) throw new Error(`"${SAYFA_ADI}" Sayfası bulunamadı. Bulunanlar: ${sayfalar.data.map(s => s.name).join(', ')}`);
if (!sayfa.instagram_business_account) throw new Error('Bu Sayfa\'ya bağlı Instagram profesyonel hesabı yok.');
const instagramId = sayfa.instagram_business_account.id;
if (!/^\d+$/.test(instagramId) || !sayfa.access_token) throw new Error('Meta, geçerli bir Instagram kimliği ve Sayfa token’ı döndürmedi.');
const hesap = await al(`/${instagramId}`, sayfa.access_token, '?fields=username');
if (hesap.username !== '657comtr') throw new Error('Sayfa token’ı @657comtr hesabını doğrulamadı. GitHub sırları güncellenmedi.');
const sinir = await al(`/${instagramId}/content_publishing_limit`, sayfa.access_token, '?fields=quota_usage');
if (!Number.isInteger(sinir.data?.[0]?.quota_usage)) throw new Error('Meta, Instagram yayın erişimini doğrulamadı. GitHub sırları güncellenmedi.');

console.log(JSON.stringify({ IG_KULLANICI_ID: instagramId, IG_TOKEN: sayfa.access_token }));
