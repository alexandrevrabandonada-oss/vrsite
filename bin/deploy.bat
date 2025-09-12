@echo off
echo === DEPLOY PARA VERCEL (PROD) ===
vercel login
vercel link --confirm
for /f "tokens=1,2 delims==" %%a in (.env) do (
  if not "%%a"=="" vercel env add %%a production < NUL
)
vercel --prod
pause
