$ErrorActionPreference='Stop'
$name='657-GYS-K882-Passive'
$python=py -3 -c "import sys;print(sys.executable)"
$action=New-ScheduledTaskAction -Execute $python -Argument ('-X utf8 "' + (Join-Path $PSScriptRoot 'worker.py') + '"') -WorkingDirectory $PSScriptRoot
$trigger=New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(30) -RepetitionInterval (New-TimeSpan -Minutes 30)
$settings=New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 10) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
$principal=New-ScheduledTaskPrincipal -UserId ([System.Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited
if (-not (Get-ScheduledTask -TaskName $name -ErrorAction SilentlyContinue)) {
 Register-ScheduledTask -TaskName $name -Action $action -Trigger $trigger -Settings $settings -Principal $principal | Out-Null
}
$t=Get-ScheduledTask -TaskName $name
if ($t.Actions.Arguments -ne $action.Arguments -or $t.Actions.Execute -ne $python) {throw 'Task conflict'}
$t.State
$t.Triggers.Repetition.Interval
Get-ScheduledTaskInfo -TaskName $name | Select-Object NextRunTime,LastTaskResult
