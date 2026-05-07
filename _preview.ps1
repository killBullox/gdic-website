$ErrorActionPreference = 'Continue'

# Apri firewall (idempotente)
$rule = Get-NetFirewallRule -DisplayName 'GDIC Preview Temp' -ErrorAction SilentlyContinue
if (-not $rule) {
  New-NetFirewallRule -DisplayName 'GDIC Preview Temp' -Direction Inbound -LocalPort 4321 -Protocol TCP -Action Allow -Profile Any | Out-Null
  Write-Output 'FW_OPENED'
} else {
  Write-Output 'FW_ALREADY_OPEN'
}

# Kill eventuali node sulla porta 4321
$existing = Get-NetTCPConnection -LocalPort 4321 -ErrorAction SilentlyContinue
if ($existing) {
  $existing | ForEach-Object {
    Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
  }
  Start-Sleep -Seconds 2
}

# Avvia preview detached via WMI (sopravvive alla disconnessione SSH)
$cmd = 'cmd /c "cd /d C:\gdic && npx astro preview --host 0.0.0.0 --port 4321 > C:\gdic\preview.log 2>&1"'
$r = ([wmiclass]'root\cimv2:Win32_Process').Create($cmd)
Write-Output ("PID=" + $r.ProcessId)

# Aspetta che parta
Start-Sleep -Seconds 12
Write-Output '--- preview.log ---'
Get-Content C:\gdic\preview.log -Tail 30

Write-Output '--- netstat ---'
netstat -an | Select-String ':4321' | Select-Object -First 4
