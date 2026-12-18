@echo off
setlocal
set "EXE=%~dp0AutoHotkey\TabCopy.exe"
set "WORKER_EXE=%~dp0AutoHotkey\ProofWorker.exe"
if exist "%EXE%" if exist "%WORKER_EXE%" (
 echo Iniciando TabCopy PRO Companion 1.1.3 (executavel independente)...
 start "TabCopy PRO 1.1.3" "%EXE%"
 if errorlevel 1 (
  echo Nao foi possivel iniciar AutoHotkey\TabCopy.exe.
  pause
  exit /b 1
 )
 exit /b 0
)

set "SCRIPT=%~dp0AutoHotkey\TabCopy.ahk"
for %%F in (TabCopy.ahk TabStrip.ahk ProofWire.ahk ProofSupervisor.ahk ProofWorker.ahk) do if not exist "%~dp0AutoHotkey\%%F" (
 echo Pacote AutoHotkey incompleto. Extraia a pasta inteira da versao 1.1.3.
 pause
 exit /b 1
)
set "AHK="
if exist "%ProgramFiles%\AutoHotkey\v2\AutoHotkey64.exe" set "AHK=%ProgramFiles%\AutoHotkey\v2\AutoHotkey64.exe"
if not defined AHK if exist "%ProgramFiles%\AutoHotkey\v2\AutoHotkey32.exe" set "AHK=%ProgramFiles%\AutoHotkey\v2\AutoHotkey32.exe"
if not defined AHK if exist "%LocalAppData%\Programs\AutoHotkey\v2\AutoHotkey64.exe" set "AHK=%LocalAppData%\Programs\AutoHotkey\v2\AutoHotkey64.exe"
if not defined AHK if exist "%LocalAppData%\Programs\AutoHotkey\v2\AutoHotkey32.exe" set "AHK=%LocalAppData%\Programs\AutoHotkey\v2\AutoHotkey32.exe"
if not defined AHK for /f "delims=" %%I in ('where AutoHotkey64.exe 2^>nul') do if not defined AHK set "AHK=%%I"
if not defined AHK if exist "%ProgramFiles(x86)%\AutoHotkey\v2\AutoHotkey32.exe" set "AHK=%ProgramFiles(x86)%\AutoHotkey\v2\AutoHotkey32.exe"
if not defined AHK (
 echo AutoHotkey v2 nao localizado e TabCopy.exe nao compilado.
 echo Execute Tools\Build-AhkExe.ps1 em uma maquina com AutoHotkey v2 ou instale em https://www.autohotkey.com/
 pause
 exit /b 1
)
echo Iniciando TabCopy PRO Companion 1.1.3 (via AutoHotkey v2)...
start "TabCopy PRO 1.1.3" "%AHK%" "%SCRIPT%"
if errorlevel 1 (
 echo Nao foi possivel iniciar o AutoHotkey.
 pause
 exit /b 1
)
exit /b 0
