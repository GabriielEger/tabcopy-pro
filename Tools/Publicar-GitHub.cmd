@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0.."

set "EXPECTED_REMOTE=https://github.com/GabriielEger/tabcopy-pro.git"
set "GIT_AUTHOR_NAME=GabriielEger"
set "GIT_AUTHOR_EMAIL=GabriielEger@users.noreply.github.com"

echo ============================================================
echo  TabCopy PRO - Publicar / Sincronizar no GitHub
echo ============================================================
echo.

where git >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Git nao encontrado no PATH.
    pause
    exit /b 1
)

if not exist ".git" (
    echo [ERRO] Pasta .git nao encontrada na raiz do repositorio.
    pause
    exit /b 1
)

if "%EXPECTED_REMOTE%"=="" (
    echo [ERRO] EXPECTED_REMOTE esta vazio.
    pause
    exit /b 1
)

git rev-parse --verify HEAD >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Nenhum commit encontrado no repositorio local.
    pause
    exit /b 1
)

set "CURRENT_BRANCH="
for /f "delims=" %%b in ('git branch --show-current') do set "CURRENT_BRANCH=%%b"
if /i not "%CURRENT_BRANCH%"=="main" (
    echo [ERRO] Branch atual e "%CURRENT_BRANCH%". Mude para "main" antes de publicar.
    pause
    exit /b 1
)

set "DIRTY_TREE="
for /f "delims=" %%i in ('git status --porcelain') do set "DIRTY_TREE=1"
if defined DIRTY_TREE (
    echo [ERRO] Arvore de trabalho suja. Faca commit ou limpe alteracoes antes de publicar.
    git status --short
    pause
    exit /b 1
)

git config user.name "%GIT_AUTHOR_NAME%"
git config user.email "%GIT_AUTHOR_EMAIL%"

git remote set-url origin "%EXPECTED_REMOTE%" >nul 2>&1
if errorlevel 1 (
    git remote add origin "%EXPECTED_REMOTE%"
    if errorlevel 1 (
        echo [ERRO] Nao foi possivel configurar o remoto origin.
        pause
        exit /b 1
    )
)

echo Enviando branch main e tags anotadas para %EXPECTED_REMOTE% ...
git push -u origin main --follow-tags
if errorlevel 1 (
    echo.
    echo [ERRO] Falha ao enviar para o GitHub.
    echo Verifique autenticacao do Git Credential Manager, se o repo remoto foi
    echo inicializado com README na web ou se ha protecao de branch ativa.
    pause
    exit /b 1
)

echo.
echo [OK] Branch main e tags sincronizados com sucesso em %EXPECTED_REMOTE%
echo.
pause
exit /b 0
