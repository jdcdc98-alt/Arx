# Dibuja una escena con varios Blender a la vez y monta el video. Desde la raiz del repositorio:
#   .\anime_paint\dibujar.ps1 duelo -Mundo dia -Ancho 1080
param([string]$Escena = "duelo", [string]$Mundo = "dia", [int]$Ancho = 1080, [int]$Procesos = 2,
      [string]$Blender = "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe")
$C = "salida\${Escena}_${Mundo}_$Ancho"
New-Item -ItemType Directory -Force $C | Out-Null
$C = (Resolve-Path $C).Path
$j = 0..($Procesos - 1) | ForEach-Object {
  Start-Process $Blender -PassThru -WindowStyle Hidden -RedirectStandardOutput "$C\p$_.txt" -RedirectStandardError "$C\e$_.txt" `
    -ArgumentList "-b --factory-startup -P `"$PSScriptRoot\motor.py`" -- $Escena `"$C`" --mundo $Mundo --ancho $Ancho --parte $_/$Procesos"
}
$j | Wait-Process
Get-ChildItem "$C\e*.txt" | ForEach-Object { Get-Content $_ | Select-String "Error" | Select-Object -Last 3 }
python "$PSScriptRoot\montar.py" $C "$C.mp4" --escena $Escena
