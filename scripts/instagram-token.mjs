// Graph API Explorer'dan alınan kısa ömürlü kullanıcı token'ını süresiz Sayfa token'ına çevirir
// ve @657comtr'nin Instagram kimliğini bulur. Sırlar ekrana yazılmaz; dosyaya yazılır.
//   $env:IG_KISA_TOKEN='...'; $env:META_APP_ID='1717388099780704'; $env:META_APP_SECRET='...'
//   node scripts/instagram-token.mjs <cikti-dosyasi>
// Çıktı dosyası IG_KULLANICI_ID=... ve IG_TOKEN=... satırlarını içerir. Kasaya (secrets.ps1 -Action encrypt) ve
// GitHub secret'larına koyduktan sonra dosyayı silin. Instagram hesabının bağlı olduğu Sayfa adı: SAYFA_ADI (varsayılan 657.com.tr).
import { writeFileSync } from 'node:fs';

const { IG_KISA_TOKEN, META_APP_ID, META_APP_SECRET } = process.env;
const SAYFA_ADI = process.env.SAYFA_ADI || '657.com.tr';
const cikti = process.argv[2];
if (!IG_KISA_TOKEN || !META_APP_ID || !META_APP_SECRET || !cikti) {
  console.error('Gerekli: IG_KISA_TOKEN, META_APP_ID, META_APP_SECRET ve çıktı dosyası yolu.');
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

writeFileSync(cikti, `IG_KULLANICI_ID=${sayfa.instagram_business_account.id}\nIG_TOKEN=${sayfa.access_token}\n`, { mode: 0o600 });
console.log(`Yazıldı: ${cikti} (Sayfa: ${sayfa.name}, Instagram kimliği: ${sayfa.instagram_business_account.id})`);
