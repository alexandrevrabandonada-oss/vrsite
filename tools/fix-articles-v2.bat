@echo off
setlocal ENABLEDELAYEDEXPANSION
echo === FIX ARTICLES v2 (instala + copia + prebuild) ===

REM 1) Instalar dependencias necessárias (dev) de forma idempotente
call npm install --save-dev fast-glob slugify pdf-parse pdf-lib pdfjs-dist

REM 2) Garantir pastas
if not exist scripts mkdir scripts
if not exist app\api\artigos mkdir app\api\artigos
if not exist app\artigos mkdir app\artigos
if not exist app\artigos\[slug] mkdir app\artigos\[slug]
if not exist src\components mkdir src\components
if not exist public\data mkdir public\data
if not exist public\articles mkdir public\articles

REM 3) Copiar arquivos do pacote (mantém backups .bak se já existir)
for %%F in (
  "scripts\generate-articles-from-pdfs.mjs"
  "app\api\artigos\route.ts"
  "app\artigos\page.tsx"
  "app\artigos\[slug]\page.tsx"
  "src\components\PdfViewer.tsx"
) do (
  if exist "%%F" (
    copy /Y "%%F" "%%F.bak" >nul
  )
)

copy /Y "%~dp0..\scripts\generate-articles-from-pdfs.mjs" "scripts\generate-articles-from-pdfs.mjs" >nul
copy /Y "%~dp0..\app\api\artigos\route.ts" "app\api\artigos\route.ts" >nul
copy /Y "%~dp0..\app\artigos\page.tsx" "app\artigos\page.tsx" >nul
if not exist "app\artigos\[slug]" mkdir "app\artigos\[slug]"
copy /Y "%~dp0..\app\artigos\[slug]\page.tsx" "app\artigos\[slug]\page.tsx" >nul
copy /Y "%~dp0..\src\components\PdfViewer.tsx" "src\components\PdfViewer.tsx" >nul

REM 4) Ajustar script prebuild no package.json (adiciona se não existir)
powershell -NoProfile -Command ^
  "$p='package.json';" ^
  "$j=Get-Content $p -Raw | ConvertFrom-Json;" ^
  "if(-not $j.scripts){$j | Add-Member -NotePropertyName scripts -NotePropertyValue @{} }" ^
  "$j.scripts.prebuild = 'node scripts/generate-articles-from-pdfs.mjs';" ^
  "$j | ConvertTo-Json -Depth 100 | Out-File $p -Encoding UTF8;" ^
  "Write-Host 'package.json atualizado';"

REM 5) Rodar prebuild
call npm run prebuild

echo === PRONTO! PDFs em public\articles -> JSON em public\data\articles.json ===
echo Execute:  npx vercel dev
pause
