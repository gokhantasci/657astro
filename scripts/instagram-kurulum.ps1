# Instagram paylaşımı için bir kerelik kurulum. Sırları siz girersiniz; hiçbiri ekrana yazılmaz ve sohbete gitmez.
#   powershell -ExecutionPolicy Bypass -File scripts\instagram-kurulum.ps1
# Önce Graph API Explorer'da "Generate Access Token" ile kısa ömürlü token'ı alıp kopyalayın (panoda dursun).
# Betik: App Secret'ı gizli ister, panodaki token'ı kullanır, süresiz Sayfa token'ını üretir,
# GitHub secret'larına (gh CLI) yazar ve geçici dosyaları siler. Önkoşul: gh auth login yapılmış olmalı.
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$gecici = Join-Path $env:TEMP ("ig-" + [guid]::NewGuid().ToString('N') + ".env")
try {
  gh auth status 2>$null | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'GitHub CLI girişi yok. Önce "gh auth login" çalıştırın.' }
  $env:META_APP_ID = '1717388099780704'
  $env:IG_KISA_TOKEN = (Get-Clipboard -Raw).Trim()
  if ($env:IG_KISA_TOKEN -notmatch '^EAA') { throw 'Panoda Meta token bulunamadı. Explorer''daki token''ı kopyalayıp yeniden çalıştırın.' }
  $gizli = Read-Host 'App Secret (App settings > Basic)' -AsSecureString
  $env:META_APP_SECRET = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($gizli))

  node (Join-Path $repo 'scripts\instagram-token.mjs') $gecici
  if ($LASTEXITCODE -ne 0) { throw 'Token dönüşümü başarısız.' }

  $satirlar = Get-Content $gecici | Where-Object { $_ -match '=' }
  foreach ($s in $satirlar) {
    $ad, $deger = $s -split '=', 2
    $deger | gh secret set $ad --repo gokhantasci/657astro
    if ($LASTEXITCODE -ne 0) { throw "GitHub secret yazılamadı: $ad" }
    Write-Host "GitHub secret yazıldı: $ad"
  }

  # Kasaya otomatik yazılmaz: secrets.ps1 -Action encrypt, kasanın tamamını verilen dosyayla değiştirir.
  # Kasaya eklemek için önce load ile açıp IG_KULLANICI_ID/IG_TOKEN satırlarını ekleyin, sonra encrypt edin.
  Write-Host 'Tamam. Sonraki "Derle ve yayımla" turundan sonra paylaşım başlar.'
}
finally {
  Remove-Item $gecici -Force -ErrorAction SilentlyContinue
  Remove-Item Env:IG_KISA_TOKEN, Env:META_APP_SECRET -ErrorAction SilentlyContinue
  Set-Clipboard -Value ' '
}
