@echo off
setlocal ENABLEDELAYEDEXPANSION
REM Executa o PowerShell com política de execução ignora restrições locais para este script
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0trigger-deploy.ps1"
if %ERRORLEVEL% NEQ 0 (
  echo.
  echo [ERRO] Ocorreu uma falha ao disparar o deploy. Veja as mensagens acima.
  pause
) else (
  echo.
  echo [OK] Deploy disparado com sucesso. Aguarde o Vercel finalizar.
  pause
)
