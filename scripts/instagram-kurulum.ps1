# Instagram paylaşımı için bir kerelik kurulum. Sırları siz girersiniz; hiçbiri ekrana yazılmaz ve sohbete gitmez.
#   powershell -ExecutionPolicy Bypass -File scripts\instagram-kurulum.ps1
# Önce Graph API Explorer'da "Generate Access Token" ile kısa ömürlü token'ı alıp kopyalayın (panoda dursun).
# Betik: App Secret'ı gizli ister, panodaki token'ı kullanır, süresiz Sayfa token'ını üretir,
# GitHub secret'larına (gh CLI) yazar. Önkoşul: gh auth login yapılmış olmalı.
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$panodanOkundu = $false
try {
  gh auth status 2>$null | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'GitHub CLI girişi yok. Önce "gh auth login" çalıştırın.' }
  $env:META_APP_ID = '1717388099780704'
  $env:IG_KISA_TOKEN = ([string](Get-Clipboard -Raw)).Trim()
  if ($env:IG_KISA_TOKEN -cnotmatch '^EAA[A-Za-z0-9]+$') { throw 'Panoda Meta token bulunamadı. Explorer''daki token''ı kopyalayıp yeniden çalıştırın.' }
  $panodanOkundu = $true
  $gizli = Read-Host 'App Secret (App settings > Basic)' -AsSecureString
  $gizliAdres = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($gizli)
  try { $env:META_APP_SECRET = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($gizliAdres) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($gizliAdres) }

  $sonuc = node (Join-Path $repo 'scripts\instagram-token.mjs')
  if ($LASTEXITCODE -ne 0) { throw 'Token dönüşümü başarısız.' }
  $sirlari = ConvertFrom-Json -InputObject ($sonuc -join "`n")

  foreach ($ad in 'IG_KULLANICI_ID', 'IG_TOKEN') {
    $sirlari.$ad | gh secret set $ad --repo gokhantasci/657astro
    if ($LASTEXITCODE -ne 0) { throw "GitHub secret yazılamadı: $ad" }
    Write-Host "GitHub secret yazıldı: $ad"
  }

  # Kasaya otomatik yazılmaz: secrets.ps1 -Action encrypt, kasanın tamamını verilen dosyayla değiştirir.
  # Kasaya eklemek için önce load ile açıp IG_KULLANICI_ID/IG_TOKEN satırlarını ekleyin, sonra encrypt edin.
  Write-Host '@657comtr doğrulandı ve GitHub sırları güncellendi.'
}
finally {
  Remove-Item Env:IG_KISA_TOKEN, Env:META_APP_SECRET -ErrorAction SilentlyContinue
  if ($panodanOkundu) { Set-Clipboard -Value ' ' }
}
