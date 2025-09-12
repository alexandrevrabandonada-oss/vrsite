@echo off
chcp 65001 >nul
setlocal
echo ===== QUICK DIAGNOSTICS =====
echo Dir: %cd%
echo.
echo Git:
where git
echo.
echo Node / npx:
where node
where npx
echo.
echo Vercel CLI via npx (version):
npx vercel --version
echo.
if exist ".git" (
  echo Branch:
  git rev-parse --abbrev-ref HEAD
)
echo.
echo Press any key to exit...
pause >nul
