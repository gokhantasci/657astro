param([Parameter(Mandatory)]$Session,[Parameter(Mandatory)][ValidateSet('a','b')]$Slot)
$ErrorActionPreference='Stop'
$dir=Join-Path $PSScriptRoot "../.astro/k899/$Slot"
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$headers=@{'Cache-Control'='no-cache'}
$api='https://soru-denetim.657.com.tr/api/v1'
$start=[DateTimeOffset]::UtcNow.ToString('o')
$export=Invoke-RestMethod "$api/export" -WebSession $Session -Headers $headers -MaximumRedirection 0
$selected=@($export.files.psobject.Properties.Value | ForEach-Object {$_} | Where-Object {$_.pasif -or $_.id -match '^eh-adl-073(00|14|5[5-9]|6[0-7])$'})
$detail=Invoke-RestMethod "$api/questions/eh-adl-07362" -WebSession $Session -Headers $headers -MaximumRedirection 0
if ($detail.question.id -ne 'eh-adl-07362') {throw 'API identity'}
@{at=$start;count=$export.count;questions=$selected;detail=$detail.question;score=$detail.reviews[0].score}|ConvertTo-Json -Depth 20|Set-Content "$dir/api.json" -Encoding utf8
foreach($path in 'dosyalar/gys-sorular-havuz.json','veri/gys-soru-havuzu.json','veri/gys-havuz/kimlik.json','veri/gys-havuz/ders-ortak.json'){
    $name=Split-Path $path -Leaf
    Invoke-WebRequest "https://657.com.tr/$path" -Headers $headers -OutFile "$dir/$name" -TimeoutSec 100
}
foreach($n in @(7300,7314)+(7355..7367)){
    $id='eh-adl-{0:D5}' -f $n
    Invoke-WebRequest "https://gys.657.com.tr/soru/$id/" -Headers $headers -OutFile "$dir/$id.html" -TimeoutSec 25 -MaximumRedirection 0
}
Write-Output "$Slot $start export=$($export.count) selected=$($selected.Count)"
