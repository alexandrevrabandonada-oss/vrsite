@echo off
setlocal enabledelayedexpansion

echo ==========================================
echo    VR Deploy - Produção (HEAD atual)
echo ==========================================
echo.

REM Verifica Node/npx
where npx >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Node.js/NPM (npx) nao encontrado no PATH. Instale o Node.js.
  goto :ENDPAUSE
)

REM Verifica se eh repo
if not exist ".git" (
  echo [ERRO] Execute este comando na RAIZ do projeto (onde existe a pasta .git).
  goto :ENDPAUSE
)

REM Mostra branch atual
for /f "usebackq tokens=*" %%a in (`git rev-parse --abbrev-ref HEAD`) do set BRANCH=%%a
echo Branch atual: %BRANCH%
echo.

REM Checa login Vercel
echo Checando autenticacao no Vercel...
npx vercel whoami
if errorlevel 1 (
  echo [INFO] Voce nao esta logado no Vercel. Iniciando login...
  npx vercel login
)

echo.
echo == Sincronizando configuracoes (vercel pull --environment=production) ==
npx vercel pull --yes --environment=production
if errorlevel 1 (
  echo [ERRO] Falha no 'vercel pull'.
  goto :ENDPAUSE
)

echo.
echo == Disparando deploy de PRODUCAO (vercel deploy --prod) ==
npx vercel deploy --prod --yes
if errorlevel 1 (
  echo [ERRO] Falha no 'vercel deploy --prod'.
  goto :ENDPAUSE
)

echo.
echo ==========================================
echo   Deploy de producao solicitado com sucesso.
echo   Acompanhe no dashboard do Vercel.
echo ==========================================

:ENDPAUSE
echo.
echo (Janela mantida aberta. Pressione uma tecla para fechar.)
pause >nul
