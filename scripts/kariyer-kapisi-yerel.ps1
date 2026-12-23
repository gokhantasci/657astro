# Kariyer Kapısı taraması. API yalnız Türkiye'den açıldığı için GitHub yerine bu bilgisayarda saat başı çalışır.
# Kendi çalışma ağacını kullanır; yalnız yeni ilan yazılarını ve durum dosyasını main dalına gönderir.
# Kurulum: pwsh -File scripts/kariyer-kapisi-yerel.ps1 -Kur     Kaldırma: Unregister-ScheduledTask 657-Kariyer-Kapisi
param([switch]$Kur, [switch]$Deneme)
$ErrorActionPreference = 'Stop'
$agac = Join-Path $env:USERPROFILE '.codex\worktrees\kariyer-kapisi'
$kayit = Join-Path $env:LOCALAPPDATA '657\kariyer-kapisi.log'
New-Item -ItemType Directory -Force (Split-Path $kayit) | Out-Null
function Yaz($m) { "$(Get-Date -Format 'yyyy-MM-dd HH:mm') $m" | Tee-Object -FilePath $kayit -Append }
function Git { & git.exe -C $agac @args 2>&1 | Out-String; if ($LASTEXITCODE) { throw "git $($args -join ' ') başarısız" } }

if ($Kur) {
  $hedef = Join-Path (Split-Path $kayit) 'kariyer-kapisi-yerel.ps1'
  Copy-Item $PSCommandPath $hedef -Force
  if (-not (Test-Path $agac)) { & git.exe -C (Split-Path $PSScriptRoot) worktree add --detach $agac origin/main | Out-Null }
  $eylem = New-ScheduledTaskAction -Execute 'conhost.exe' -Argument "--headless pwsh.exe -NoProfile -NonInteractive -File `"$hedef`""
  $zaman = New-ScheduledTaskTrigger -Once -At '07:07' -RepetitionInterval (New-TimeSpan -Hours 1)
  $ayar = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 15) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
  Register-ScheduledTask '657-Kariyer-Kapisi' -Action $eylem -Trigger $zaman -Settings $ayar -Force -Description '657.com.tr: Kariyer Kapısı yeni ilanlarını haberleştirir ve yayımlar.' | Out-Null
  Yaz 'Görev kuruldu.'; return
}
try {
  Git fetch -q origin main | Out-Null
  Git checkout -q --detach -f origin/main | Out-Null
  Push-Location $agac
  try {
    & node --test tests/kariyer-kapisi.node.mjs | Out-Null
    if ($LASTEXITCODE) { throw 'birim testi başarısız' }
    $cikti = & node scripts/kariyer-kapisi.mjs --sinir 5 2>&1 | Out-String
    if ($LASTEXITCODE) { throw "tarama başarısız: $($cikti.Trim())" }
  } finally { Pop-Location }
  Git add src/data/kariyer-kapisi-durum.json src/content/yazilar | Out-Null
  $dosyalar = (Git diff --cached --name-only).Trim()
  if (-not $dosyalar) { Yaz 'Yeni ilan yok.'; return }
  if ($Deneme) { Yaz "Deneme, gönderilmedi: $dosyalar"; Git reset -q --hard origin/main | Out-Null; return }
  $haberVar = $dosyalar -match 'src/content/yazilar/'
  Git commit -q -m $(if ($haberVar) { 'haber: Kariyer Kapısı yeni kamu alım ilanı' } else { 'Kariyer Kapısı kontrol durumu [skip ci]' }) | Out-Null
  Git fetch -q origin main | Out-Null
  Git rebase -q origin/main | Out-Null
  Git push -q origin HEAD:main | Out-Null
  Yaz "Gönderildi: $($dosyalar -replace '\s+', ', ')"
} catch { Yaz "HATA: $($_.Exception.Message)"; exit 1 }
