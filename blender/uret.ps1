# Bütün modelleri gruplara bölüp paralel Blender süreçlerinde üretir.
# Kullanım: ./uret.ps1 [-Onizle] [-Grup tribun,saha]
param([switch]$Onizle, [string[]]$Grup = @('tribun', 'saha', 'satis', 'alet', 'el', 'makine', 'arac', 'bicme', 'koyun', 'keci', 'canli', 'esya', 'kisi', 'bas'))
$b = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
$kok = $PSScriptRoot
New-Item -ItemType Directory -Force "$kok\cikti" | Out-Null
$sur = foreach ($g in $Grup) {
  $a = @('-b', '--factory-startup', '-P', "`"$kok\modeller.py`"", '--', $g)
  if ($Onizle) { $a += '--onizle' }
  $p = Start-Process $b -ArgumentList $a -PassThru -NoNewWindow -RedirectStandardOutput "$kok\cikti\$g.log" -RedirectStandardError "$kok\cikti\$g.hata.log"
  $null = $p.Handle
  $p
}
$sur | Wait-Process
foreach ($g in $Grup) {
  Get-Content "$kok\cikti\$g.log" | Where-Object { $_ -match 'MODEL|Error|Traceback|line \d+|GPU yok' }
  Get-Content "$kok\cikti\$g.hata.log" | Where-Object { $_ -match 'Error|Traceback|line \d+' }
}
