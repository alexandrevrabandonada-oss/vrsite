@echo off
echo === Instalando Tailwind + PostCSS (dev) ===
npm i -D tailwindcss postcss autoprefixer

echo.
echo === Copiando configuracoes (nao sobrescrevemos se ja existirem) ===
if not exist postcss.config.cjs copy "%~dp0postcss.config.cjs" postcss.config.cjs >nul
if not exist tailwind.config.cjs copy "%~dp0tailwind.config.cjs" tailwind.config.cjs >nul

echo.
echo === Garantindo que app\globals.css tem diretivas do Tailwind ===
if not exist app mkdir app
if not exist app\globals.css (
  copy "%~dp0app_globals.css.example" app\globals.css >nul
  echo Copiado exemplo para app\globals.css
) else (
  echo Ja existe app\globals.css; verifique se contem:
  echo    @tailwind base; @tailwind components; @tailwind utilities;
)

echo.
echo === Pronto! Rode: npm run build ===
pause
