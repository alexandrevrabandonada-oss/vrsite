@echo on
setlocal ENABLEDELAYEDEXPANSION
title Fix Next + Tailwind + PostCSS (ESM) - Verbose

REM 0) Descobrir a raiz do projeto a partir deste .bat
REM Esperado: este arquivo fica em <projeto>\bin\fix-css-config.bat
set THIS=%~dp0
echo Script em: %THIS%
set ROOT=%THIS%\..
echo Tentando raiz: %ROOT%

REM Normalizar caminho (cd /d) e confirmar
cd /d "%ROOT%"
set ROOT=%CD%
echo Raiz confirmada: %ROOT%
echo.
echo Conteudo da raiz:
dir /b
echo.
pause

REM 1) Garantir que existe pasta FIX
if exist "%ROOT%\fix" (
  echo Pasta FIX encontrada.
) else (
  echo ERRO: Pasta FIX NAO encontrada em %ROOT%\fix
  echo Copie a pasta "fix" para a raiz do projeto.
  pause
  goto :end
)

REM 2) Instalar dependencias se necessario
if exist "%ROOT%\package.json" (
  echo package.json encontrado.
) else (
  echo ERRO: Nao achei package.json em %ROOT%.
  echo Execute este script dentro da pasta do seu projeto.
  pause
  goto :end
)

if exist "%ROOT%\node_modules" (
  echo node_modules encontrado (npm install sera pulado).
) else (
  echo Rodando npm install...
  call npm install || (echo ERRO no npm install & pause & goto :end)
)
echo.
pause

REM 3) Renomear configs .js -> .cjs (se existirem)
if exist "%ROOT%\postcss.config.js" (
  echo Renomeando postcss.config.js -> postcss.config.cjs
  ren "%ROOT%\postcss.config.js" "postcss.config.cjs"
) else (
  echo postcss.config.js nao existe (ok).
)
if exist "%ROOT%\tailwind.config.js" (
  echo Renomeando tailwind.config.js -> tailwind.config.cjs
  ren "%ROOT%\tailwind.config.js" "tailwind.config.cjs"
) else (
  echo tailwind.config.js nao existe (ok).
)
echo.
pause

REM 4) Copiar configs padrao se faltarem
if not exist "%ROOT%\postcss.config.cjs" (
  echo Copiando fix\postcss.config.cjs -> postcss.config.cjs
  copy "%ROOT%\fix\postcss.config.cjs" "%ROOT%\postcss.config.cjs" || (echo ERRO ao copiar postcss.config.cjs & pause & goto :end)
) else (
  echo postcss.config.cjs ja existe, nao copiamos.
)
if not exist "%ROOT%\tailwind.config.cjs" (
  echo Copiando fix\tailwind.config.cjs -> tailwind.config.cjs
  copy "%ROOT%\fix\tailwind.config.cjs" "%ROOT%\tailwind.config.cjs" || (echo ERRO ao copiar tailwind.config.cjs & pause & goto :end)
) else (
  echo tailwind.config.cjs ja existe, nao copiamos.
)
echo.
pause

REM 5) Limpar cache do Next
if exist "%ROOT%\.next" (
  echo Limpando .next ...
  rmdir /S /Q "%ROOT%\.next"
) else (
  echo Cache .next nao encontrado (ok).
)
echo.
pause

REM 6) Iniciar ambiente local com vercel dev via npx
echo Iniciando "npx vercel dev"...
npx vercel dev
echo "npx vercel dev" terminou.
pause

:end
endlocal
