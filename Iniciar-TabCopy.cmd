@echo off
setlocal
set "SCRIPT=%~dp0AutoHotkey\TabCopy.ahk"
for %%F in (TabCopy.ahk TabStrip.ahk ProofWire.ahk ProofSupervisor.ahk ProofWorker.ahk) do if not exist "%~dp0AutoHotkey\%%F" (
 echo Pacote AutoHotkey incompleto. Extraia a pasta inteira da versao 0.9.9.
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
 echo AutoHotkey v2 nao localizado. Instale de https://www.autohotkey.com/ ou execute AutoHotkey\TabCopy.ahk diretamente com o v2.
 pause
 exit /b 1
)
echo Iniciando TabCopy 0.9.9...
rem AHK verifies ABI internally and reports startup errors in a dialog.
rem Do not launch a separate self-test process or depend on console handles.
start "TabCopy 0.9.9" "%AHK%" "%SCRIPT%"
if errorlevel 1 (
 echo Nao foi possivel iniciar o AutoHotkey.
 pause
 exit /b 1
)
exit /b 0
