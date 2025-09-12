@echo off
setlocal
echo ===== DIAGNOSTICO RAPIDO =====
echo Data/hora: %date% %time%
echo Pasta atual: %cd%
echo.
echo Verificando Git...
where git
echo.
echo Verificando Node/npx...
where node
where npx
echo.
echo Versao do Vercel CLI (via npx)...
npx vercel --version
echo.
echo Branch atual (se repo)...
if exist ".git" git rev-parse --abbrev-ref HEAD
echo.
echo Se alguma das linhas acima falhou, revise PATH/instalacoes.
echo (Pressione tecla para fechar)
pause >nul
