$ErrorActionPreference = 'Continue'
Set-Location C:\gdic

# 1. Stop preview server
$existing = Get-NetTCPConnection -LocalPort 4321 -ErrorAction SilentlyContinue
if ($existing) {
  $existing | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
  Write-Output 'PREVIEW_STOPPED'
} else {
  Write-Output 'PREVIEW_NOT_RUNNING'
}

# 2. Close firewall port 4321
$rule = Get-NetFirewallRule -DisplayName 'GDIC Preview Temp' -ErrorAction SilentlyContinue
if ($rule) {
  Remove-NetFirewallRule -DisplayName 'GDIC Preview Temp'
  Write-Output 'FW_CLOSED'
} else {
  Write-Output 'FW_RULE_ABSENT'
}

# 3. Commit + push
git add -A
git commit -m "Dark theme palette, wordmark logo, mobile hamburger menu, fixed FTP deploy for Aruba" 2>&1 | Select-Object -Last 3
git push origin main 2>&1 | Select-Object -Last 5
