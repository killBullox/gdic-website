$r = Invoke-WebRequest -Uri 'https://gdiconsulting.it/' -UseBasicParsing -Headers @{ 'Cache-Control' = 'no-cache' }
$content = $r.Content
$markers = @('navToggle', 'mobileMenu', 'International Consulting')
foreach ($m in $markers) {
  $found = $content.Contains($m)
  Write-Output ("$m -> " + $found)
}
Write-Output ('--- Length: ' + $content.Length + ' ---')
$idx = $content.IndexOf('<header')
if ($idx -ge 0) {
  Write-Output $content.Substring($idx, [Math]::Min(800, $content.Length - $idx))
}
