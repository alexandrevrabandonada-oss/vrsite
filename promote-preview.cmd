@echo off
setlocal enabledelayedexpansion

echo ==========================================
echo   VR Promote Preview -> Production
echo ==========================================

REM Pede URL
set /p PREVIEW_URL=Cole a URL do preview do Vercel: 
if "%PREVIEW_URL%"=="" (
  echo [ERRO] Nenhuma URL informada.
  goto :ENDPAUSE
)

where npx >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Node.js/NPM (npx) nao encontrado no PATH. Instale Node.js.
  goto :ENDPAUSE
)

echo Checando autenticacao no Vercel...
npx vercel whoami
if errorlevel 1 (
  echo [INFO] Voce nao esta logado no Vercel. Iniciando login...
  npx vercel login
)

echo.
echo ==> Executando promote: %PREVIEW_URL%
npx vercel promote %PREVIEW_URL%

:ENDPAUSE
echo.
echo (Janela mantida aberta. Pressione uma tecla para fechar.)
pause >nul
