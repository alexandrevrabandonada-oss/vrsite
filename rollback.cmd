@echo off
setlocal

REM ---- Configurável: commit alvo ----
set COMMIT=f4fdc43

REM ---- Não edite abaixo ----
where git >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Git nao encontrado no PATH. Instale o Git e tente novamente.
  pause
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0rollback.ps1" -Commit %COMMIT%
if errorlevel 1 (
  echo.
  echo [ERRO] Falha ao executar rollback. Veja mensagens acima.
  pause
  exit /b 1
)

echo.
echo [OK] Rollback executado com sucesso.
pause
