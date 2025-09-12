@echo off
setlocal ENABLEDELAYEDEXPANSION
title Instagram - Refresh LONG-LIVED (Windows)

echo === Renovar LONG-LIVED (IGQV...) ===
echo.

set /p LONG=Cole o token LONG-LIVED (IGQV...): 
if "%LONG%"=="" (
  echo Token vazio. Abortando.
  pause
  exit /b 1
)

set "URL=https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=%LONG%"

echo Chamando API (PowerShell)...
for /f "usebackq delims=" %%A in (`powershell -NoProfile -Command "try { $r=Invoke-RestMethod -Uri '%URL%'; if($r.access_token){$r.access_token}else{$r|ConvertTo-Json -Depth 5} } catch { $_.Exception.Message }"`) do (
  set RESPONSE=%%A
)

echo === RESPOSTA ===
echo %RESPONSE%
echo.

pause
endlocal
