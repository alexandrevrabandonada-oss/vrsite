@echo off
title VR Deploy - Production (HEAD)
echo ==========================================
echo   VR Deploy - Production (HEAD)
echo ==========================================
echo.

set LOGFILE=vercel_deploy_debug.log

:: Executa o deploy e salva log
vercel --prod > %LOGFILE% 2>&1

echo.
echo [OK] Deploy finalizado. Log salvo em %LOGFILE%
echo.

:: Abre o log no Notepad automaticamente
start notepad %LOGFILE%

:: Procurar URL de deploy no log e abrir no navegador
for /f "tokens=*" %%i in ('findstr /r "https://.*vercel.app" %LOGFILE%') do (
    set DEPLOY_URL=%%i
    goto :found
)

:found
if defined DEPLOY_URL (
    echo Abrindo URL de deploy: %DEPLOY_URL%
    start %DEPLOY_URL%
)

pause
