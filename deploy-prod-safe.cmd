@echo off
chcp 65001 >nul
setlocal

echo ==========================================
echo VR Deploy - Production (HEAD)
echo ==========================================
echo.

REM Check tools
where npx >nul 2>nul || (echo [ERROR] npx not found in PATH. Install Node.js. & goto :PAUSE)
where git >nul 2>nul || (echo [ERROR] git not found in PATH. Install Git. & goto :PAUSE)

REM Check repo root
if not exist ".git" (
  echo [ERROR] Run this in the REPO ROOT (folder containing .git)
  goto :PAUSE
)

REM Current branch
for /f "usebackq tokens=*" %%a in (`git rev-parse --abbrev-ref HEAD`) do set BRANCH=%%a
echo Branch: %BRANCH%
echo.

echo Checking Vercel auth...
call npx vercel whoami
if errorlevel 1 (
  echo Not logged in. Starting login...
  call npx vercel login || goto :PAUSE
)

echo.
echo == vercel pull --environment=production ==
call npx vercel pull --yes --environment=production || goto :PAUSE

echo.
echo == vercel deploy --prod ==
call npx vercel deploy --prod --yes || goto :PAUSE

echo.
echo ==========================================
echo Production deploy requested successfully.
echo Check Vercel dashboard for progress.
echo ==========================================

:PAUSE
echo.
echo Press any key to exit...
pause >nul
