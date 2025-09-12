@echo on
title Reset configs para ESM (.js) - Next + Tailwind + PostCSS

REM Ir para a raiz do projeto (este .bat deve estar na raiz)
cd /d "%~dp0"

echo Removendo variantes antigas .cjs (se existirem)...
IF EXIST postcss.config.cjs del /Q postcss.config.cjs
IF EXIST tailwind.config.cjs del /Q tailwind.config.cjs

echo Gravando arquivos ESM (.js) ...
copy /Y esm\postcss.config.js postcss.config.js
copy /Y esm\tailwind.config.js tailwind.config.js

echo Limpando cache do Next (.next)...
IF EXIST .next rmdir /S /Q .next

echo Iniciando vercel dev ...
npx vercel dev
pause
