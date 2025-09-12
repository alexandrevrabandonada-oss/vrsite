@echo off
setlocal ENABLEDELAYEDEXPANSION
title Instagram - Exchange SHORT -> LONG-LIVED (Windows)

echo === Trocar SHORT-LIVED por LONG-LIVED ===
echo.

set /p APP_SECRET=Digite seu APP SECRET: 
set /p SHORT=Cole o token SHORT-LIVED (EA...): 

if "%APP_SECRET%"=="" (
  echo APP SECRET vazio. Abortando.
  pause
  exit /b 1
)
if "%SHORT%"=="" (
  echo Token curto vazio. Abortando.
  pause
  exit /b 1
)

set "URL=https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=%APP_SECRET%&access_token=%SHORT%"

echo Chamando API (PowerShell)...
for /f "usebackq delims=" %%A in (`powershell -NoProfile -Command "try { $r=Invoke-RestMethod -Uri '%URL%'; if($r.access_token){$r.access_token}else{$r|ConvertTo-Json -Depth 5} } catch { $_.Exception.Message }"`) do (
  set RESPONSE=%%A
)

echo === RESPOSTA ===
echo %RESPONSE%
echo.

pause
endlocal
