// Adalet E-İmza (https://eimza.adalet.gov.tr/) ve UYAP Doküman Editörü
// (https://www.uyap.gov.tr/UYAP-Editor) sürümlerini takip eder.
// Yeni bir sürüm artışı algılandığında 657.com.tr için özgün Markdown haber üretir.
//
// Kullanım:
//   node scripts/uyap-surum-izle.mjs              # kontrol et, sürüm arttıysa haber yaz + durumu güncelle
//   node scripts/uyap-surum-izle.mjs --kurulum    # mevcut sürümlerin durumunu kaydet (ilk haber yoksa --ilk-haber ile yaz)
//   node scripts/uyap-surum-izle.mjs --ilk-haber  # başlangıç/kapsamlı rehber haberlerini üret ve durumu kaydet
//   node scripts/uyap-surum-izle.mjs --kuru       # yazmadan konsola özet bas
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = fileURLToPath(new URL('../', import.meta.url));
const DURUM_YOLU = join(KOK, 'src/data/uyap-surum-durum.json');
const YAZI_DIZINI = join(KOK, 'src/content/yazilar');

export const EIMZA_SITE = 'https://eimza.adalet.gov.tr/';
export const EIMZA_API = 'https://cdn.uyap.gov.tr/framework/public/latest.json';
export const EIMZA_CDN = 'https://cdn.uyap.gov.tr/framework/public';
export const UYAP_EDITOR_SITE = 'https://www.uyap.gov.tr/UYAP-Editor';

const UA = '657.com.tr resmi surum izleyicisi (+https://657.com.tr/iletisim/)';
const AYLAR_TR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export function bugunIso(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

export function tarihTr(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return '';
  return `${Number(m[3])} ${AYLAR_TR[Number(m[2]) - 1]} ${m[1]}`;
}

/** İki noktalı sürüm dizesini karşılaştırır: a > b → 1, a === b → 0, a < b → -1 */
export function surumKarsilastir(a, b) {
  const pa = String(a || '').split('.').map(n => Number(n) || 0);
  const pb = String(b || '').split('.').map(n => Number(n) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const da = pa[i] || 0;
    const db = pb[i] || 0;
    if (da !== db) return da > db ? 1 : -1;
  }
  return 0;
}

function escapeYaml(s) {
  return String(s || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\s+/g, ' ').trim();
}

function slugSurum(prefix, surum) {
  const s = String(surum || '').replace(/[^0-9a-z]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase();
  return `${prefix}-${s}`;
}

/** https://www.uyap.gov.tr/UYAP-Editor HTML sayfasından tüm güncel platform sürümlerini ve indirme bağlantılarını ayrıştırır. */
export function uyapEditorAyristir(html) {
  const tamUrl = href => {
    const h = String(href || '').trim();
    if (h.startsWith('//')) return 'https:' + h;
    if (h.startsWith('http://')) return 'https://' + h.slice(7);
    return h;
  };
  const bul = re => {
    const m = String(html || '').match(re);
    return m ? { url: tamUrl(m[1]), ver: m[2] } : null;
  };

  const winExe = bul(/href=["']?([^"'\s>]*UKI_V?(\d+\.\d+\.\d+)\.exe)["']?/i);
  const winMsi = bul(/href=["']?([^"'\s>]*UKI_V?(\d+\.\d+\.\d+)\.msi)["']?/i);
  const macIntel = bul(/href=["']?([^"'\s>]*UyapDokumanEditoru-Intel-(\d+\.\d+\.\d+)\.zip)["']?/i);
  const macArm = bul(/href=["']?([^"'\s>]*UyapDokumanEditoru-AppleSilicon-(\d+\.\d+\.\d+)\.zip)["']?/i);
  const macLegacyRaw = String(html || '').match(/href=["']?([^"'\s>]*UyapDokumanEditoru\.zip)["']?/i);
  const macLegacyVer = String(html || '').match(/v(\d+\.\d+\.\d+)\s*\(x86_64\/Intel[–\-]Big Sur/i);
  const pardus = bul(/href=["']?([^"'\s>]*uyapeditor_(\d+\.\d+\.\d+)_amd64\.zip)["']?/i);

  const surumler = {
    windowsExe: winExe?.ver || '',
    windowsMsi: winMsi?.ver || '',
    macIntel: macIntel?.ver || '',
    macArm: macArm?.ver || '',
    macLegacy: macLegacyVer?.[1] || '',
    pardus: pardus?.ver || '',
  };
  const linkler = {
    windowsExe: winExe?.url || '',
    windowsMsi: winMsi?.url || '',
    macIntel: macIntel?.url || '',
    macArm: macArm?.url || '',
    macLegacy: macLegacyRaw ? tamUrl(macLegacyRaw[1]) : '',
    pardus: pardus?.url || '',
    android: 'https://play.google.com/store/apps/details?id=tr.gov.uyap.editor',
    ios: 'https://apps.apple.com/tr/app/uyap-dok%C3%BCman-edit%C3%B6r/id1481849944',
  };

  const gecerli = Object.values(surumler).filter(Boolean);
  const enYuksek = gecerli.sort((a, b) => surumKarsilastir(b, a))[0] || '';
  return { enYuksek, surumler, linkler };
}

export async function eimzaVerisiGetir(gecmisIle = true) {
  const r = await fetch(EIMZA_API, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`E-İmza API HTTP ${r.status}`);
  const data = await r.json();
  const rels = data?.releases || {};
  const guncelSurum = rels.windows?.latestVersion || Object.values(rels)[0]?.latestVersion || '';
  const changelog = rels.windows?.changelog || Object.values(rels)[0]?.changelog || '';
  const mandatory = Boolean(rels.windows?.mandatory);

  const gecmis = [];
  if (gecmisIle && Array.isArray(data?.pastReleases)) {
    for (const v of data.pastReleases) {
      try {
        const pr = await fetch(`${EIMZA_CDN}/latest-${encodeURIComponent(v)}.json`, {
          headers: { 'User-Agent': UA, Accept: 'application/json' },
          signal: AbortSignal.timeout(10000),
        });
        if (!pr.ok) continue;
        const pd = await pr.json();
        const first = Object.values(pd?.releases || {})[0];
        if (first?.changelog) {
          gecmis.push({ surum: first.latestVersion || v, changelog: String(first.changelog).trim() });
        }
      } catch {
        // Geçmiş not alınamazsa ana sürüm akışı engellenmez.
      }
    }
  }

  return {
    guncelSurum,
    changelog: String(changelog).trim(),
    mandatory,
    releases: rels,
    pastReleases: Array.isArray(data?.pastReleases) ? data.pastReleases : [],
    gecmis,
  };
}

export async function uyapEditorVerisiGetir() {
  const r = await fetch(UYAP_EDITOR_SITE, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`UYAP Editör HTTP ${r.status}`);
  const html = await r.text();
  return uyapEditorAyristir(html);
}

const EIMZA_OS_ETIKET = {
  windows: ['Windows', 'Windows 10 ve üzeri (MSI)'],
  mac_intel: ['macOS (Intel)', 'macOS 12 ve üzeri (x86_64 ZIP)'],
  mac_arm: ['macOS (M Serisi)', 'macOS 12 ve üzeri (ARM64 ZIP)'],
  ubuntu: ['Ubuntu', 'Ubuntu 20.04 ve üzeri (DEB)'],
  linux: ['Linux (Diğer)', 'AppImage'],
};

/** Adalet E-İmza kapsamlı haber ve sürüm güncelleme yazısı üretir. */
export function eimzaHaberiOlustur(veri, { tarih = bugunIso(), guncelleme = false, oncekiSurum = '' } = {}) {
  const v = veri.guncelSurum;
  const slug = guncelleme ? slugSurum('adalet-e-imza-guncellendi-v', v) : 'adalet-e-imza-uygulamasi-indirme-kurulum-ve-hata-cozumleri';
  const title = guncelleme
    ? `Adalet E-İmza v${v} yayımlandı: sürüm notları ve indirme bağlantıları`
    : `Adalet E-İmza v${v}: tüm platformlar için indirme, kurulum ve hata çözümleri`;
  const description = guncelleme
    ? `Adalet Bakanlığı Adalet E-İmza uygulaması ${oncekiSurum ? `v${oncekiSurum} sürümünden ` : ''}v${v} sürümüne güncellendi. Değişiklik notları, indirme bağlantıları ve kurulum adımları.`
    : `Adalet E-İmza v${v} Windows, macOS, Ubuntu ve Linux indirme bağlantıları, gömülü Java bilgisi, 8 adımlı kurulum rehberi, sürüm geçmişi ve sık karşılaşılan hata çözümleri.`;

  const platformSatirlari = Object.entries(EIMZA_OS_ETIKET)
    .filter(([k]) => veri.releases?.[k]?.downloadUrl)
    .map(([k, [ad, not]]) => {
      const rel = veri.releases[k];
      return `| ${ad} | \`${rel.latestVersion || v}\` | ${not} | [İndir](${rel.downloadUrl}) |`;
    });

  const govde = [
    guncelleme
      ? `Adalet Bakanlığı Bilgi İşlem Genel Müdürlüğü, tarayıcı tabanlı UYAP sistemlerinde kullanılan **Adalet E-İmza** aracını **v${v}** sürümüne${oncekiSurum ? ` (önceki: v${oncekiSurum})` : ''} güncelledi.${veri.mandatory ? ' **Bu güncelleme zorunlu olarak işaretlenmiştir.**' : ''}`
      : `Adalet Bakanlığı Bilgi İşlem Genel Müdürlüğü tarafından geliştirilen **Adalet E-İmza** uygulaması, tarayıcı tabanlı UYAP sistemlerinde nitelikli elektronik imza işlemlerinin güvenli biçimde yapılmasını sağlayan aracı servistir. Güncel sürüm **v${v}** olarak yayımlanmaktadır.`,
    '',
    '## Bu sürümde ne değişti? (v' + v + ')',
    '',
    veri.changelog ? `> ${veri.changelog}` : 'Resmî değişiklik notu paylaşılmamıştır.',
    '',
    '## İşletim sistemine göre indirme bağlantıları',
    '',
    '| İşletim Sistemi | Sürüm | Paket / Gereksinim | Bağlantı |',
    '| --- | --- | --- | --- |',
    ...platformSatirlari,
    '',
    '**Harici Java kurulumu gerekmez:** Adalet E-İmza, çalışması için gereken optimize edilmiş Java çalışma ortamını (Runtime) kendi içinde barındırır.',
    '',
    '## 8 adımda kurulum',
    '',
    '1. Yukarıdaki tablodan işletim sisteminize uygun kurulum dosyasını indirin.',
    '2. Akıllı kart okuyucunuzun sürücüsünün bilgisayarda kurulu olduğundan emin olun.',
    '3. Harici bir Java kurulumu yapmanız gerekmez; gerekli sürüm paket içindedir.',
    '4. Kurulum dosyasını çalıştırıp kurulumu tamamlayın.',
    '5. Kurulum sonrasında uygulama genellikle **10–15 saniye** içinde otomatik başlar.',
    '6. Uygulamanın arka planda çalıştığını **Sistem Tepsi Menüsü**’ndeki Adalet E-İmza simgesinden doğrulayın.',
    '7. Tarayıcı üzerinden UYAP imza işleminizi başlatın.',
    '8. PIN kodunuzu girerek imzalama işlemini tamamlayın.',
    '',
    '## Sık karşılaşılan hatalar ve çözümleri',
    '',
    '- **Uygulama başlamıyor / bağlantı hatası:** Arka plandaki süreci kontrol edip yeniden başlatın; güvenlik duvarı veya antivirüsün engellemediğinden emin olun ve uygulamayı **yönetici olarak çalıştırın**.',
    '- **Kart / token algılanmıyor:** Kart okuyucuyu farklı bir USB portuna takıp uygulamayı yeniden başlatın; sistem tepsisindeki **Sertifikaları Göster** menüsünü kontrol edin.',
    '- **Tarayıcıda imza ekranı açılmıyor:** Uygulamanın sistem tepsisinde açık olduğunu doğrulayın, tarayıcıda `localhost` erişimine izin verin ve önbelleği (`Ctrl + Shift + Delete`) temizleyin.',
    '- **Güncelleme sonrası çalışmıyor:** Eski sürümü tamamen kaldırıp bilgisayarı yeniden başlatın; yeni kurulumdan sonra **Sistem Bilgisi** menüsünden sürüm numarasını teyit edin.',
    '',
    '## Hata kaydı (log) oluşturma ve destek',
    '',
    '1. Uygulamada **Hata Kaydı** menüsünü açın.',
    '2. **Başlat** düğmesine tıklayıp hatanın yaşandığı işlemi yeniden deneyin.',
    '3. **Durdur** düğmesine basın, **Kopyala / Kaydet** ile log dosyasını alın.',
    '4. Log dosyasını ve **Sistem Bilgisi** sürüm numaranızı kısa bir açıklamayla `yardimmasasi@adalet.gov.tr` adresine gönderin.',
    '',
    '## Sıkça sorulan sorular',
    '',
    '- **Adalet E-İmza ne işe yarar?** Tarayıcı tabanlı UYAP sistemlerinde kart okuyucu veya USB token üzerindeki nitelikli elektronik sertifikayı tarayıcıya güvenli biçimde aktaran arka plan servisidir.',
    '- **Bilgisayarımda Java kurulu olmalı mı?** Hayır; uygulama optimize edilmiş Java çalışma ortamını (Runtime) kendi içinde taşır.',
    '- **Uygulamayı kurmadan e-imza atabilir miyim?** Hayır; tarayıcının kart okuyucu donanımıyla haberleşebilmesi için uygulamanın yüklü ve çalışır durumda olması gerekir.',
    '',
  ];

  if (Array.isArray(veri.gecmis) && veri.gecmis.length > 0) {
    govde.push('## Önceki sürümler ve değişiklik günlüğü', '');
    govde.push('| Sürüm | Değişiklik Özeti |');
    govde.push('| --- | --- |');
    for (const g of veri.gecmis) {
      govde.push(`| \`v${g.surum}\` | ${String(g.changelog).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim()} |`);
    }
    govde.push('');
  }

  govde.push(
    `*Kaynak: [Adalet E-İmza Resmî Sayfası](${EIMZA_SITE}). Yeni sürümler 657.com.tr tarafından düzenli olarak takip edilmektedir.*`,
  );

  const frontmatter = [
    '---',
    `title: "${escapeYaml(title)}"`,
    `description: "${escapeYaml(description)}"`,
    `date: "${tarih}"`,
    'kategori: ["Haberler", "Adalet"]',
    `odakAnahtar: "Adalet E-İmza v${v}"`,
    `hedefAnahtarlar: ["Adalet E-İmza indir", "UYAP e-imza kurulum", "Adalet E-İmza v${v}"]`,
    'etiketler: ["e-imza", "uyap", "adalet bakanlığı", "uygulama rehberi"]',
    `kaynak: "${EIMZA_SITE}"`,
    '---',
  ].join('\n');

  return { slug, title, surum: v, markdown: `${frontmatter}\n\n${govde.join('\n')}\n` };
}

/** UYAP Doküman Editörü kapsamlı haber ve sürüm güncelleme yazısı üretir. */
export function uyapEditorHaberiOlustur(veri, { tarih = bugunIso(), guncelleme = false, degisenler = [] } = {}) {
  const { enYuksek, surumler, linkler } = veri;
  const slug = guncelleme ? slugSurum('uyap-dokuman-editoru-guncellendi-v', enYuksek) : 'uyap-dokuman-editoru-guncel-surumler-ve-kurulum-rehberi';
  const title = guncelleme
    ? `UYAP Doküman Editörü güncellendi: v${enYuksek} indirme bağlantıları`
    : `UYAP Doküman Editörü güncel sürümleri (Windows v${surumler.windowsExe || enYuksek}, macOS v${surumler.macIntel || enYuksek}) ve sorun çözümleri`;
  const description = guncelleme
    ? `UYAP Doküman Editörü için yeni sürüm algılandı (${degisenler.join(', ') || `v${enYuksek}`}). Windows, macOS, Pardus, Android ve iOS resmî indirme bağlantıları.`
    : `UYAP Doküman Editörü Windows, macOS (Intel ve Apple Silicon), Pardus/Debian, Android ve iOS güncel resmî indirme bağlantıları, Java notları ve siyah ekran / imzalama sorun çözümleri.`;

  const satirlar = [];
  if (linkler.windowsExe) satirlar.push(`| Windows (EXE) | \`v${surumler.windowsExe}\` | Windows kurulum paketi | [İndir](${linkler.windowsExe}) |`);
  if (linkler.windowsMsi) satirlar.push(`| Windows (MSI) | \`v${surumler.windowsMsi}\` | Toplu/kurumsal MSI paketi | [İndir](${linkler.windowsMsi}) |`);
  if (linkler.macIntel) satirlar.push(`| macOS (Intel / x86_64) | \`v${surumler.macIntel}\` | Harici Java gerekmez | [İndir](${linkler.macIntel}) |`);
  if (linkler.macArm) satirlar.push(`| macOS (Apple Silicon / ARM64) | \`v${surumler.macArm}\` | Harici Java gerekmez | [İndir](${linkler.macArm}) |`);
  if (linkler.macLegacy) satirlar.push(`| macOS (Big Sur 11 ve öncesi) | \`v${surumler.macLegacy || '5.4.20'}\` | Uyumlu Java gerekir | [İndir](${linkler.macLegacy}) |`);
  if (linkler.pardus) satirlar.push(`| Pardus ve Debian (amd64) | \`v${surumler.pardus}\` | Yazdırma için \`cups-bsd\` gerekir | [İndir](${linkler.pardus}) |`);
  satirlar.push(`| Android | Mağaza sürümü | Google Play | [Google Play](${linkler.android}) |`);
  satirlar.push(`| iOS | Mağaza sürümü | App Store | [App Store](${linkler.ios}) |`);

  const govde = [
    guncelleme
      ? `Adalet Bakanlığı **UYAP Doküman Editörü** indirme sayfasında sürüm değişikliği algılandı${degisenler.length ? `: **${degisenler.join(', ')}**` : ''}. Aşağıda tüm işletim sistemleri için güncel resmî indirme bağlantıları ve kurulum notları yer alıyor.`
      : `Adalet Bakanlığı **UYAP Doküman Editörü** (Kelime İşlemci) için Windows, macOS, Pardus/Debian ve mobil cihazlara ait tüm güncel resmî sürümler tek tabloda toplandı. Ayrıca tarayıcıda kurulum gerektirmeden UDF belgelerini görüntülemek ve dönüştürmek için [657 UDF Editörü](https://udf.657.com.tr/) aracını da kullanabilirsiniz.`,
    '',
    '## Platforma göre güncel sürümler ve indirme bağlantıları',
    '',
    '| Platform | Sürüm | Önemli Not | Bağlantı |',
    '| --- | --- | --- | --- |',
    ...satirlar,
    '',
    '## İşletim sistemine özel bilgilendirmeler',
    '',
    '- **macOS (Intel / Apple Silicon):** Güncel x86_64 ve ARM64 sürümleri indirildiğinde **harici Java kurulumuna gerek yoktur**. Yalnızca **Big Sur 11 ve öncesi** macOS cihazlarda uyumlu Java sürümü ayrıca kurulmalıdır.',
    '- **Pardus ve Debian tabanlı sistemler:** Yazıcıdan çıktı alabilmek için bilgisayarda `cups-bsd` paketinin yüklü olması gerekir. Pardus 17.2 için ilgili paket resmî ZIP dosyasının içine eklenmiştir.',
    '',
    '## Siyah ekran, açılmama ve imzalama sorunu nasıl çözülür?',
    '',
    'Resmî duyuruda paylaşılan 3 adımlı çözüm sırası şöyledir:',
    '',
    '1. **Son sürümü doğrulayın:** E-imza ve mobil imza işlemlerinin çalışması için bilgisayarınızda UYAP Doküman Editörü’nün en güncel sürümünün kurulu olduğundan emin olun.',
    '2. **`.uki` önbellek dosyalarını temizleyin:**',
    '   - **Windows 7 ve üzeri:** `C:\\Kullanıcılar\\<KullanıcıAdınız>\\.uki` klasöründeki `acilisdegerleri.xml` ve `tercihler.xml` dosyalarını silin.',
    '   - **macOS:** Finder’da `Git → Ana Klasör` yolundan gizli `.uki` klasörünü görünür yapıp (`Cmd + Shift + .`), içindeki `acilisdegerleri.xml`, `lastOpened.xml` ve `tercihler.xml` dosyalarını silin; ardından programı yönetici olarak çalıştırın.',
    '3. **Temiz yeniden kurulum:** Sorun sürerse Denetim Masası’ndan UYAP Kelime İşlemci’yi kaldırıp bilgisayarı yeniden başlatın. `C:\\Uyap` içindeki kişisel yedeklerinizi aldıktan sonra klasörü silin ve yukarıdaki tablodan güncel kurulumu yeniden yapın.',
    '',
    `## İlgili 657 araçları`,
    '',
    '- [657 UDF Editörü (tarayıcıda aç, dönüştür, KVKK incele)](https://udf.657.com.tr/)',
    '- [657 Dosyalar (masaüstü araçları)](/dosyalar/)',
    '',
    `*Kaynak: [UYAP Doküman Editörü Resmî İndirme Sayfası](${UYAP_EDITOR_SITE}). Yeni sürümler 657.com.tr tarafından düzenli olarak takip edilmektedir.*`,
  ];

  const frontmatter = [
    '---',
    `title: "${escapeYaml(title)}"`,
    `description: "${escapeYaml(description)}"`,
    `date: "${tarih}"`,
    'kategori: ["Haberler", "Adalet"]',
    'odakAnahtar: "UYAP Doküman Editörü indir"',
    `hedefAnahtarlar: ["UYAP Doküman Editörü indir", "UYAP Editör v${enYuksek}", "UDF editörü"]`,
    'etiketler: ["uyap", "udf editörü", "e-imza", "adalet bakanlığı"]',
    `kaynak: "${UYAP_EDITOR_SITE}"`,
    '---',
  ].join('\n');

  return { slug, title, surum: enYuksek, markdown: `${frontmatter}\n\n${govde.join('\n')}\n` };
}

async function durumOku() {
  if (!existsSync(DURUM_YOLU)) return null;
  return JSON.parse(await readFile(DURUM_YOLU, 'utf8'));
}

async function durumYaz(durum) {
  await mkdir(dirname(DURUM_YOLU), { recursive: true });
  await writeFile(DURUM_YOLU, JSON.stringify(durum, null, 2) + '\n', 'utf8');
}

async function ana() {
  const args = process.argv.slice(2);
  const kurulum = args.includes('--kurulum');
  const ilkHaber = args.includes('--ilk-haber');
  const kuru = args.includes('--kuru');
  const bugun = bugunIso();
  const simdiIso = new Date().toISOString();

  const [eimza, editor] = await Promise.all([
    eimzaVerisiGetir(true),
    uyapEditorVerisiGetir(),
  ]);

  console.log(`[uyap-surum] Adalet E-İmza: v${eimza.guncelSurum} | UYAP Editör: en yüksek v${editor.enYuksek} (${JSON.stringify(editor.surumler)})`);

  let durum = await durumOku();
  if (!durum || kurulum || ilkHaber) {
    if (ilkHaber) {
      await mkdir(YAZI_DIZINI, { recursive: true });
      const eh = eimzaHaberiOlustur(eimza, { tarih: bugun, guncelleme: false });
      const uh = uyapEditorHaberiOlustur(editor, { tarih: bugun, guncelleme: false });
      if (kuru) {
        console.log('DRY EIMZA:', eh.slug, '|', eh.title);
        console.log('DRY EDITOR:', uh.slug, '|', uh.title);
      } else {
        await writeFile(join(YAZI_DIZINI, `${eh.slug}.md`), eh.markdown, 'utf8');
        await writeFile(join(YAZI_DIZINI, `${uh.slug}.md`), uh.markdown, 'utf8');
        console.log(`[uyap-surum] İlk kapsamlı haberler yazıldı: ${eh.slug}.md, ${uh.slug}.md`);
      }
    }
    const yeni = {
      aciklama: 'Adalet E-İmza ve UYAP Doküman Editörü resmî sürüm izleme durumu. Sürüm arttığında yeni haber otomatik üretilir.',
      sonKontrol: simdiIso,
      eimza: {
        sonSurum: eimza.guncelSurum,
        pastReleases: eimza.pastReleases,
      },
      uyapEditor: {
        enYuksek: editor.enYuksek,
        surumler: editor.surumler,
      },
    };
    if (!kuru) await durumYaz(yeni);
    return;
  }

  let yazilan = 0;

  // 1. Adalet E-İmza sürüm artışı kontrolü
  const eskiEimza = durum.eimza?.sonSurum || '';
  if (eimza.guncelSurum && surumKarsilastir(eimza.guncelSurum, eskiEimza) > 0) {
    const haber = eimzaHaberiOlustur(eimza, { tarih: bugun, guncelleme: true, oncekiSurum: eskiEimza });
    const hedef = join(YAZI_DIZINI, `${haber.slug}.md`);
    if (!existsSync(hedef)) {
      if (kuru) console.log(`[uyap-surum] (kuru) E-İmza yeni haber: ${haber.slug}.md`);
      else await writeFile(hedef, haber.markdown, 'utf8');
      yazilan++;
    }
    durum.eimza = { sonSurum: eimza.guncelSurum, pastReleases: eimza.pastReleases };
  }

  // 2. UYAP Doküman Editörü platform bazlı sürüm artışı kontrolü
  const eskiEd = durum.uyapEditor?.surumler || {};
  const degisenler = [];
  for (const [k, yeniV] of Object.entries(editor.surumler)) {
    const eskiV = eskiEd[k] || '';
    if (yeniV && surumKarsilastir(yeniV, eskiV) > 0) {
      degisenler.push(`${k}: ${eskiV || 'yok'} → ${yeniV}`);
    }
  }
  if (degisenler.length > 0) {
    const haber = uyapEditorHaberiOlustur(editor, { tarih: bugun, guncelleme: true, degisenler });
    const hedef = join(YAZI_DIZINI, `${haber.slug}.md`);
    if (!existsSync(hedef)) {
      if (kuru) console.log(`[uyap-surum] (kuru) UYAP Editör yeni haber: ${haber.slug}.md (${degisenler.join(', ')})`);
      else await writeFile(hedef, haber.markdown, 'utf8');
      yazilan++;
    }
    durum.uyapEditor = { enYuksek: editor.enYuksek, surumler: editor.surumler };
  }

  durum.sonKontrol = simdiIso;
  if (!kuru) await durumYaz(durum);
  console.log(`[uyap-surum] Tamamlandı. Yazılan güncelleme haberi: ${yazilan}`);
}

const dogrudanCalisti = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (dogrudanCalisti) {
  ana().catch(err => {
    console.error('[uyap-surum] FATAL:', err);
    process.exit(1);
  });
}
