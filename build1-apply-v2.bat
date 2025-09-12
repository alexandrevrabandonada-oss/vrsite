\
  @echo off
  chcp 65001 >nul
  setlocal ENABLEDELAYEDEXPANSION
  title BUILD 1 - APPLY v2

  echo.
  echo ===== BUILD 1 - APPLY v2 =====
  echo Este script deve ser executado na RAIZ do projeto (onde existe package.json).
  echo.

  if not exist "package.json" (
    echo [ERRO] package.json nao encontrado na pasta atual: %cd%
    echo Abra o Explorer na pasta do projeto (vr-site-starter) e rode novamente.
    pause
    exit /b 1
  )

  rem 1) Garantir pastas destino
  if not exist "scripts" mkdir scripts
  if not exist "public" mkdir public
  if not exist "public\data" mkdir public\data
  if not exist "public\articles" mkdir public\articles

  rem 2) Copiar gerador para scripts\
  set SRC_MJS=%~dp0scripts\generate-articles-from-pdfs.mjs
  if not exist "%SRC_MJS%" (
    echo [ERRO] Nao encontrei %SRC_MJS%
    echo Extraia o ZIP mantendo a estrutura de pastas e rode este .bat novamente.
    pause
    exit /b 1
  )
  copy /Y "%SRC_MJS%" "scripts\generate-articles-from-pdfs.mjs" >nul
  if errorlevel 1 (
    echo [ERRO] Falha ao copiar o gerador para scripts\ .
    pause
    exit /b 1
  )
  echo [OK] scripts\generate-articles-from-pdfs.mjs copiado.
  echo.

  rem 3) Ajustar package.json: adicionar/atualizar "prebuild"
  powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$p='package.json';" ^
    "$txt = Get-Content -Raw $p;" ^
    "if($txt.StartsWith([char]0xFEFF)){ $txt = $txt.Substring(1) }" ^
    "$o = $txt | ConvertFrom-Json;" ^
    "if(-not $o.scripts){ $o | Add-Member -Name scripts -MemberType NoteProperty -Value (@{}) }" ^
    "if(-not $o.scripts.prebuild){ $o.scripts | Add-Member -Name prebuild -MemberType NoteProperty -Value 'node scripts/generate-articles-from-pdfs.mjs' } else { $o.scripts.prebuild = 'node scripts/generate-articles-from-pdfs.mjs' }" ^
    "$o | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $p;" ^
    "Write-Host '[OK] package.json atualizado (prebuild)'"
  if errorlevel 1 (
    echo [ERRO] Falha ao atualizar package.json
    pause
    exit /b 1
  )
  echo.

  rem 4) Limpar cache do Next
  if exist ".next" (
    echo Limpando .next ...
    rmdir /S /Q ".next"
  )

  rem 5) Executar prebuild e build
  echo Rodando: npm run build
  call npm run build
  if errorlevel 1 (
    echo [ERRO] Build falhou.
    pause
    exit /b 1
  )

  echo.
  echo [OK] BUILD 1 aplicado com sucesso.
  echo Agora voce pode rodar: npx vercel dev
  echo.
  pause
  exit /b 0
