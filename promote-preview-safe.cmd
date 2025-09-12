@echo off
chcp 65001 >nul
setlocal

echo ==========================================
echo Promote Vercel Preview -> Production
echo ==========================================
echo.

set /p PREVIEW_URL=Paste preview URL (e.g. https://yourapp-xyz.vercel.app): 

if "%PREVIEW_URL%"=="" (
  echo [ERROR] No URL provided.
  goto :PAUSE
)

where npx >nul 2>nul || (echo [ERROR] npx not found in PATH. Install Node.js. & goto :PAUSE)

echo Checking Vercel auth...
call npx vercel whoami
if errorlevel 1 (
  echo Not logged in. Starting login...
  call npx vercel login || goto :PAUSE
)

echo.
echo ==> Running: vercel promote %PREVIEW_URL%
call npx vercel promote %PREVIEW_URL% || goto :PAUSE

echo.
echo ==========================================
echo Promote command sent. Verify on Vercel.
echo ==========================================

:PAUSE
echo.
echo Press any key to exit...
pause >nul
