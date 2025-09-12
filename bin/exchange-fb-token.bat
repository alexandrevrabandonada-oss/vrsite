@echo off
setlocal ENABLEDELAYEDEXPANSION
title FB Exchange User Token (Short -> Long-Lived)

echo === Facebook Graph: exchange de token curto (EAA...) para Long-Lived ===
set /p APP_ID=APP ID: 
set /p APP_SECRET=APP SECRET: 
set /p SHORT=Token curto (EAA...): 

if "%APP_ID%"=="" echo APP_ID vazio & pause & exit /b 1
if "%APP_SECRET%"=="" echo APP_SECRET vazio & pause & exit /b 1
if "%SHORT%"=="" echo Token vazio & pause & exit /b 1

set "URL=https://graph.facebook.com/v20.0/oauth/access_token?grant_type=fb_exchange_token&client_id=%APP_ID%&client_secret=%APP_SECRET%&fb_exchange_token=%SHORT%"
echo %URL%
echo Chamando API...
for /f "usebackq delims=" %%A in (`powershell -NoProfile -Command "try { $r=Invoke-RestMethod -Uri '%URL%'; if($r.access_token){$r.access_token}else{$r|ConvertTo-Json -Depth 5} } catch { $_.Exception.Message }"`) do (
  set RESPONSE=%%A
)
echo === RESPOSTA ===
echo %RESPONSE%
echo.
echo Se comecar com EAA... eh long-lived de usuario do Facebook (valido por ~60 dias).
echo Para IG Graph (business), use esse token no IG_ACCESS_TOKEN e forneca IG_USER_ID do Instagram business.
pause
endlocal
