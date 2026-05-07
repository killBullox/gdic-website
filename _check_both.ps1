foreach ($url in @('https://gdiconsulting.it/', 'https://www.gdiconsulting.it/')) {
  Write-Output "=== $url ==="
  try {
    $r = Invoke-WebRequest -Uri $url -UseBasicParsing -Headers @{ 'Cache-Control' = 'no-cache'; 'Pragma' = 'no-cache' }
    Write-Output ("Length: " + $r.Content.Length)
    Write-Output ("Has navToggle: " + $r.Content.Contains('navToggle'))
    Write-Output ("Has International: " + $r.Content.Contains('International Consulting'))
    Write-Output ("Server: " + $r.Headers.Server)
    if ($r.Headers.ContainsKey('Last-Modified')) { Write-Output ("Last-Modified: " + $r.Headers['Last-Modified']) }
    if ($r.Headers.ContainsKey('ETag')) { Write-Output ("ETag: " + $r.Headers['ETag']) }
    if ($r.Headers.ContainsKey('Cache-Control')) { Write-Output ("Cache-Control: " + $r.Headers['Cache-Control']) }
  } catch { Write-Output ("ERR: " + $_.Exception.Message) }
  Write-Output ""
}
