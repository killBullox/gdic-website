$ErrorActionPreference = 'Stop'
Set-Location C:\gdic

# Scrivi .env.deploy (UTF8 senza BOM)
$envContent = @"
FTP_HOST=ftp.gdiconsulting.it
FTP_USER=5511982@aruba.it
FTP_PASSWORD=EliasMoran2022!
FTP_PORT=21
FTP_REMOTE_DIR=/
FTP_SECURE=false
"@
[System.IO.File]::WriteAllText('C:\gdic\.env.deploy', $envContent, (New-Object System.Text.UTF8Encoding $false))
Write-Output 'ENV_WRITTEN'

# Lancia il deploy (build incluso nello script npm)
npm run deploy 2>&1 | Select-Object -Last 40
