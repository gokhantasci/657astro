import test from 'node:test';
import assert from 'node:assert/strict';
import {
  eimzaHaberiOlustur,
  surumKarsilastir,
  uyapEditorAyristir,
  uyapEditorHaberiOlustur,
} from '../scripts/uyap-surum-izle.mjs';

test('surumKarsilastir noktalı sürümleri doğru sıralar', () => {
  assert.equal(surumKarsilastir('1.0.17', '1.0.15'), 1);
  assert.equal(surumKarsilastir('5.4.21', '5.4.20'), 1);
  assert.equal(surumKarsilastir('1.0.17', '1.0.17'), 0);
  assert.equal(surumKarsilastir('1.0.9', '1.0.10'), -1);
});

test('uyapEditorAyristir tüm platform bağlantı ve sürümlerini okur', () => {
  const html = `
    <a href=//rayp.adalet.gov.tr/resimler/2/dosya/UKI_V5.4.20.exe>EXE</a>
    <a href=//rayp.adalet.gov.tr/resimler/2/dosya/UKI_V5.4.20.msi>MSI</a>
    <a href=//rayp.adalet.gov.tr/resimler/2/dosya/UyapDokumanEditoru-Intel-5.4.21.zip>Intel</a>
    <a href=//rayp.adalet.gov.tr/resimler/2/dosya/UyapDokumanEditoru-AppleSilicon-5.4.21.zip>ARM</a>
    <a href=//rayp.adalet.gov.tr/resimler/2/dosya/UyapDokumanEditoru.zip>UYAP Editör v5.4.20 (x86_64/Intel–Big Sur 11 ve öncesi)</a>
    <a href=//rayp.adalet.gov.tr/resimler/2/dosya/uyapeditor_5.4.20_amd64.zip>Pardus</a>
  `;
  const r = uyapEditorAyristir(html);
  assert.equal(r.enYuksek, '5.4.21');
  assert.equal(r.surumler.windowsExe, '5.4.20');
  assert.equal(r.surumler.macArm, '5.4.21');
  assert.equal(r.surumler.pardus, '5.4.20');
  assert.equal(r.linkler.windowsExe, 'https://rayp.adalet.gov.tr/resimler/2/dosya/UKI_V5.4.20.exe');
});

test('eimzaHaberiOlustur ve uyapEditorHaberiOlustur geçerli ön bilgi ve içerik üretir', () => {
  const eh = eimzaHaberiOlustur({
    guncelSurum: '1.0.18',
    changelog: 'Test sürüm notu.',
    mandatory: true,
    releases: {
      windows: { latestVersion: '1.0.18', downloadUrl: 'https://cdn.uyap.gov.tr/framework/public/adalet-eimza-tray-1.0.18.msi' },
    },
    gecmis: [{ surum: '1.0.17', changelog: 'Önceki not.' }],
  }, { tarih: '2026-12-21', guncelleme: true, oncekiSurum: '1.0.17' });
  assert.equal(eh.slug, 'adalet-e-imza-guncellendi-v-1-0-18');
  assert.match(eh.markdown, /zorunlu olarak işaretlenmiştir/);
  assert.match(eh.markdown, /yardimmasasi@adalet\.gov\.tr/);

  const uh = uyapEditorHaberiOlustur({
    enYuksek: '5.4.22',
    surumler: { windowsExe: '5.4.22', windowsMsi: '5.4.22', macIntel: '5.4.22', macArm: '5.4.22', macLegacy: '5.4.20', pardus: '5.4.22' },
    linkler: { windowsExe: 'https://rayp.adalet.gov.tr/resimler/2/dosya/UKI_V5.4.22.exe', android: 'https://play.google.com/store/apps/details?id=tr.gov.uyap.editor', ios: 'https://apps.apple.com/tr/app/uyap-dok%C3%BCman-edit%C3%B6r/id1481849944' },
  }, { tarih: '2026-12-21', guncelleme: true, degisenler: ['windowsExe: 5.4.20 → 5.4.22'] });
  assert.equal(uh.slug, 'uyap-dokuman-editoru-guncellendi-v-5-4-22');
  assert.match(uh.markdown, /cups-bsd/);
  assert.match(uh.markdown, /acilisdegerleri\.xml/);
});
