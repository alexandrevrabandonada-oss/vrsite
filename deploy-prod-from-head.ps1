
$ErrorActionPreference = 'Stop'
function Say($m){ Write-Host $m -ForegroundColor Cyan }
function Fail($m){ Write-Host "[ERRO] $m" -ForegroundColor Red; exit 1 }

# Deploy de produção a partir do HEAD atual do repo
# 1) vercel pull (sincroniza envs)
# 2) vercel deploy --prod
# Requer login/token

if (-not (Test-Path ".git")) { Fail "Execute na raiz do projeto (onde existe .git)." }

# Sincronizar config/env do projeto (production)
$npx = "npx"
$cmd1 = "$npx vercel pull --yes --environment=production"
Write-Host $cmd1
cmd /c $cmd1

# Produção direto
$cmd2 = "$npx vercel deploy --prod --yes"
Write-Host $cmd2
cmd /c $cmd2

Say "==> Deploy de produção solicitado."
