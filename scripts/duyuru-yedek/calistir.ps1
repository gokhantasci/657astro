$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
if (Test-Path -LiteralPath 'ilk-kosu.json') {
  $ilk=Get-Content -LiteralPath 'ilk-kosu.json' -Raw | ConvertFrom-Json
  $tarama=Get-Process -Id $ilk.id -ErrorAction SilentlyContinue
  if ($tarama -and $tarama.StartTime.ToFileTimeUtc().ToString() -eq $ilk.start) {
    Write-Output 'ONCEKI_TARAMA_SURUYOR'
    exit 0
  }
}
$node=Join-Path $env:ProgramFiles 'nodejs\node.exe'
if (-not (Test-Path -LiteralPath $node -PathType Leaf)) {throw 'Node.js bulunamadı'}
& $node (Join-Path $PSScriptRoot 'kontrol.mjs')
exit $LASTEXITCODE
