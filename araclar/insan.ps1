# Oyuncunun karakterini üretir: MakeHuman bedeni, yüzler, saçlar, giysiler -> src/insan.gen.js (köşeler) ve src/insan/*.webp (dokular).
# Kullanım: araclar/insan.ps1 [model|doku|model,doku]; "el" yalnız elin kalıbını çıkarır (blender/el_kalip.npz). Kaynakları blender/indirilen/mh içindedir (depoya girmez; nereden indiği LISANSLAR.txt'te).
param([string]$Ne = 'model,doku')
$kok = Split-Path $PSScriptRoot; $mh = "$kok\blender\indirilen\mh"
if (-not (Test-Path "$mh\varlik")) { Write-Error "MakeHuman kaynakları yok: $mh (bkz. LISANSLAR.txt)"; exit 1 }
$env:BLENDER_USER_RESOURCES = "$mh\kullanici"
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' -b --factory-startup -P "$kok\blender\$(if ($Ne -eq 'el') { 'el_kalip' } else { 'insan' }).py" -- $Ne.Split(',') | Where-Object { $_ -match '^(YAZ|SAC|ten )|Error|Traceback|File "' }