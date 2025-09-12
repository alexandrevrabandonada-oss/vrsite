@echo off
echo === VR SITE PACK - SETUP ===
where vercel >NUL 2>&1
IF %ERRORLEVEL% NEQ 0 (
  echo Instalando Vercel CLI...
  npx --yes vercel@latest --version >NUL
)
IF NOT EXIST ".env" ( copy ".env.example" ".env" )
echo Pronto. Edite o arquivo .env com seu IG_USER_ID e IG_ACCESS_TOKEN.
pause
