param(
  [ValidateSet('complete','reply','failed')][string]$Kind = 'complete',
  [ValidateRange(250, 60000)][int]$HoldMs = 5000
)
# Visual preview only. Does not install a plugin or modify the active profile.
$ErrorActionPreference = 'Stop'
$scriptPath = Join-Path $PSScriptRoot '..\assets\bundle\notify.ps1'
& "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $scriptPath -TitleB64 'VGVzdA==' -DetailB64 'IA==' -KickerB64 'VGVzdA==' -DurationMs 83400 -Kind $Kind -HoldMs $HoldMs
exit $LASTEXITCODE
