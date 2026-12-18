@echo off
setlocal
cd /d "%~dp0"
echo ============================================================
echo   TabCopy PRO - Empacotador Universal de Release (dist\)
echo ============================================================
python -B "Tools\Build-Release.py"
if errorlevel 1 (
    echo.
    echo Falha ao empacotar a release. Verifique se o Python 3 esta instalado.
    pause
    exit /b 1
)
echo.
echo Pacotes gerados com sucesso em dist\
pause
