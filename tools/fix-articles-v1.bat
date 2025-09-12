@echo off
echo === FIX ARTICLES v1 ===

:: Instala dependencias
call npm install fast-glob slugify pdf-parse pdf-lib pdfjs-dist --save-dev

:: Garante pastas
if not exist scripts mkdir scripts
if not exist public\data mkdir public\data

:: Ajusta package.json (prebuild)
powershell -Command "(Get-Content package.json) -replace '"prebuild":.*', '"prebuild": "node scripts/generate-articles-from-pdfs.mjs",' | Set-Content package.json"

:: Roda prebuild
npm run prebuild

echo === PRONTO! Agora rode: npx vercel dev ===
pause
