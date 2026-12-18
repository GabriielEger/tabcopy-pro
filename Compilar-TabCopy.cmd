@echo off
setlocal
cd /d "%~dp0"
echo ============================================================
echo   TabCopy PRO - Compilador Standalone (.exe com icone)
echo ============================================================
powershell -ExecutionPolicy Bypass -File "%~dp0Tools\Build-AhkExe.ps1"
if errorlevel 1 (
 echo.
 echo Falha na compilacao. Verifique se o AutoHotkey v2 com Ahk2Exe esta instalado.
 pause
 exit /b 1
)
echo.
echo Executaveis prontos em AutoHotkey\TabCopy.exe e AutoHotkey\ProofWorker.exe.
echo Agora basta executar AutoHotkey\TabCopy.exe ou Iniciar-TabCopy.cmd (sem precisar do AHK instalado).
pause
exit /b 0
