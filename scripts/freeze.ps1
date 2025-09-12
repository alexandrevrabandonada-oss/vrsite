# Usa: .\scripts\freeze.ps1
$ErrorActionPreference = "Stop"

function Ok($m){ Write-Host $m -ForegroundColor Green }
function Warn($m){ Write-Host $m -ForegroundColor Yellow }
function Err($m){ Write-Host $m -ForegroundColor Red }

if (-not (Test-Path ".\package.json")) { Err "Rode na RAIZ do projeto"; exit 1 }

# 1) Backup do .env.local
if (Test-Path ".\.env.local") {
  $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  Copy-Item ".\.env.local" ".\.env.local.bak-$stamp" -Force
  Ok "Backup do .env.local criado (.env.local.bak-$stamp)"
} else {
  Warn ".env.local não encontrado (ok em dev, mas a API do Instagram pode falhar)"
}

# 2) Garante .npmrc de versão exata
$npmrc = ".npmrc"
if (-not (Test-Path $npmrc)) {
  Set-Content -Path $npmrc -Value "save-exact=true`nengine-strict=true" -Encoding Ascii
  Ok ".npmrc criado (save-exact=true, engine-strict=true)"
} else {
  Ok ".npmrc já existe"
}

# 3) Limpa cache do Next (opcional)
if (Test-Path ".\.next") { Remove-Item ".\.next" -Recurse -Force; Warn "Cache .next limpo" }

# 4) Git commit + tag
if (-not (Test-Path ".\.git")) {
  git init | Out-Null
  Warn "Repo git inicializado."
}
git add -A
git commit -m "Baseline estável: feed Instagram v23" | Out-Null
$tag = "v0.3-feed-stable"
git tag -f $tag
Ok "Commit e tag '$tag' criados/atualizados."

Ok "Concluído. Use 'npm ci' para instalações reprodutíveis. Para checar, rode: node scripts/sanity.mjs"
