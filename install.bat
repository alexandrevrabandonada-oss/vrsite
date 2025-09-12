@echo off
echo === Instalando Tailwind v4 + PostCSS ===
npm i -D @tailwindcss/postcss tailwindcss postcss autoprefixer

echo.
echo === Copiando configuracoes ===
copy /Y "%~dp0postcss.config.cjs" postcss.config.cjs >nul
copy /Y "%~dp0tailwind.config.cjs" tailwind.config.cjs >nul

echo.
echo === Garantindo app\globals.css ===
if not exist app mkdir app
if not exist app\globals.css (
  copy "%~dp0app.globals.css.sample" app\globals.css >nul
  echo Copiado exemplo para app\globals.css
) else (
  echo Ja existe app\globals.css. Verifique as diretivas @tailwind no topo.
)

echo.
echo === Limpando cache do Next e build ===
if exist .next rmdir /S /Q .next
npm run build || echo (Se falhar, apenas rode "npm run build" manualmente)

echo.
echo === Pronto! Inicie o dev com: npx vercel dev ===
pause
