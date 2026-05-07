$ErrorActionPreference = 'Continue'
Set-Location C:\gdic

# Stop preview
$existing = Get-NetTCPConnection -LocalPort 4321 -ErrorAction SilentlyContinue
if ($existing) {
  $existing | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
  Start-Sleep 2
}

# Build
npm run build 2>&1 | Select-Object -Last 6

# Restart preview detached
$cmd = 'cmd /c "cd /d C:\gdic && npx astro preview --host 0.0.0.0 --port 4321 > C:\gdic\preview.log 2>&1"'
$r = ([wmiclass]'root\cimv2:Win32_Process').Create($cmd)
Write-Output ("PID=" + $r.ProcessId)
Start-Sleep -Seconds 8
Get-Content C:\gdic\preview.log -Tail 8
