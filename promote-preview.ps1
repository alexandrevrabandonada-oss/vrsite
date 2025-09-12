
Param(
  [string]$PreviewUrl = ""
)
$ErrorActionPreference = 'Stop'
function Say($m){ Write-Host $m -ForegroundColor Cyan }
function Fail($m){ Write-Host "[ERRO] $m" -ForegroundColor Red; exit 1 }

if ([string]::IsNullOrWhiteSpace($PreviewUrl)) {
  $PreviewUrl = Read-Host "Cole a URL do deployment de Preview do Vercel (ex: https://myapp-xyz.vercel.app)"
}
if ([string]::IsNullOrWhiteSpace($PreviewUrl)) { Fail "URL do Preview não informada." }

Say "==> Promovendo Preview para Produção: $PreviewUrl"
# O vercel promote aceita a URL completa.
# Requer VERCEL_TOKEN ou estar logado no vercel CLI.
# --yes para não interagir; --scope (opcional) se você usar times específicos.
$npx = "npx"
$cmd = "$npx vercel promote `"$PreviewUrl`" --yes"
Write-Host $cmd
cmd /c $cmd
Say "==> Solicitação de promoção enviada. Verifique o dashboard do Vercel."
