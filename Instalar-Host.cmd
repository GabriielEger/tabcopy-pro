@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0NativeHost\Install-Host.ps1"
if errorlevel 1 echo Falha ao instalar host. Consulte a mensagem acima.
pause
