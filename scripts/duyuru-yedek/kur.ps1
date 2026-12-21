$ErrorActionPreference='Stop'
$name='657-K1157-Duyuru-Yedek'
if(Get-ScheduledTask -TaskName $name -ErrorAction SilentlyContinue){throw 'Bu görev mevcut. Üzerine yazılmadı.'}
Set-Location -LiteralPath $PSScriptRoot
$launch=Join-Path $PSScriptRoot 'calistir.ps1'
$node=Join-Path $env:ProgramFiles 'nodejs\node.exe'
& $node --test kontrol.test.mjs *> kabul.log
if($LASTEXITCODE -ne 0){throw 'Kontrol testleri başarısız'}
$ps=Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$taskAction=New-ScheduledTaskAction -Execute $ps -Argument ('-NoLogo -NonInteractive -NoProfile -WindowStyle Hidden -File "'+$launch+'"') -WorkingDirectory $PSScriptRoot
$trigger=New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 15)
$settings=New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 14) -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
$principal=New-ScheduledTaskPrincipal -UserId ([Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName $name -Action $taskAction -Trigger $trigger -Settings $settings -Principal $principal -Description '657.com.tr duyuru zamanını izle. Gecikmede %95 eşiğini sağlayan yerel inceleme adayı hazırla. Yayın ve sosyal gönderim yok.' | Out-Null
$t=Get-ScheduledTask -TaskName $name
if ($t.Actions.Count -ne 1 -or $t.Triggers[0].Repetition.Interval -ne 'PT15M' -or $t.Principal.RunLevel -ne 'Limited'){throw 'Zamanlayıcı ayarları beklenenden farklı'}
Get-ScheduledTaskInfo -TaskName $name | Select-Object TaskName,NextRunTime
