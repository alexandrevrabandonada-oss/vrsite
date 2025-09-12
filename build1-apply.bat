@echo off
chcp 65001 >nul
setlocal ENABLEDELAYEDEXPANSION
title BUILD 1 - Apply (gerador simples de artigos)

echo.
echo === BUILD 1 - APPLY ===
echo.

REM 0) Conferir se estamos na raiz do projeto (procura package.json e pasta public\)
if not exist "package.json" (
  echo [ERRO] package.json nao encontrado. Execute este .bat na raiz do seu projeto.
  pause
  exit /b 1
)
if not exist "public" (
  echo [INFO] Pasta public nao existe, criando...
  mkdir public
)

REM 1) Garantir pastas
if not exist "scripts" mkdir scripts
if not exist "public\data" mkdir public\data
if not exist "public\articles" mkdir public\articles

REM 2) Copiar o gerador para scripts\
echo Copiando scripts\generate-articles-from-pdfs.mjs ...
copy /Y "%~dp0scripts\generate-articles-from-pdfs.mjs" "scripts\generate-articles-from-pdfs.mjs" >nul
if errorlevel 1 (
  echo [ERRO] Falha ao copiar o gerador. Extraia o zip mantendo a estrutura de pastas e rode novamente.
  pause
  exit /b 1
)

REM 3) Garantir que o script prebuild existe no package.json
echo Ajustando package.json (script "prebuild") ...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$p='package.json';" ^
  "if(-not (Test-Path $p)){ throw 'package.json nao encontrado' }" ^
  ";$j=Get-Content $p -Raw|ConvertFrom-Json;" ^
  "if(-not $j.scripts){ $j|Add-Member -NotePropertyName scripts -NotePropertyValue (@{}) }" ^
  ";$j.scripts.prebuild='node scripts/generate-articles-from-pdfs.mjs';" ^
  "($j|ConvertTo-Json -Depth 10)|Set-Content $p -Encoding UTF8;" ^
  "Write-Host '-> prebuild atualizado'"
if errorlevel 1 (
  echo [ERRO] Nao foi possivel atualizar o package.json
  pause
  exit /b 1
)

REM 4) Rodar prebuild
echo Rodando npm run prebuild ...
call npm run prebuild
if errorlevel 1 (
  echo [ERRO] prebuild falhou.
  pause
  exit /b 1
)

REM 5) Mostrar contagem de itens
echo Conferindo public\data\articles.json ...
if exist "public\data\articles.json" (
  node -e "const f=require('fs');const j=JSON.parse(f.readFileSync('public/data/articles.json','utf8')); console.log('Itens no JSON:', j.count, 'itens');"
) else (
  echo [ERRO] public\data\articles.json nao encontrado.
)

echo.
echo === BUILD 1 - Concluida. Agora voce pode rodar:  npm run build  ou  npx vercel dev
echo.
pause
exit /b 0
