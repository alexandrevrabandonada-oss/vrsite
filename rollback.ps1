Param(
  [string]$Commit = "f4fdc43",
  [switch]$DryRun = $false
)

$ErrorActionPreference = "Stop"

function Say($m)  { Write-Host $m -ForegroundColor Cyan }
function Warn($m) { Write-Host $m -ForegroundColor Yellow }
function Fail($m) { Write-Host "[ERRO] $m" -ForegroundColor Red; exit 1 }

# Garantir execução na raiz do repo
if (-not (Test-Path ".git")) { Fail "Repo Git não encontrado. Execute este programa na RAIZ do projeto." }
git rev-parse --is-inside-work-tree *> $null

# Validar commit alvo
try { git cat-file -e "$Commit^{commit}" } catch { Fail "Commit $Commit não existe no repositório." }

Say "==> Rollback para commit estável $Commit"

if ($DryRun) {
  Say "[DryRun] Checagens OK. Nada será alterado."
  exit 0
}

# Branch de backup
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupBranch = "safety-before-rollback-$stamp"
git branch $backupBranch | Out-Null
Say "=> Branch de segurança criado: $backupBranch"

# Reset hard
git reset --hard $Commit
Say "=> Resetado para $Commit"

# Push forçado
$branch = (git rev-parse --abbrev-ref HEAD).Trim()
git push origin $branch --force
Say "=> Push forçado feito para {" + "$branch" + "}"

# Tagar
$tag = "stable-$Commit-$stamp"
git tag -a $tag -m "Rollback para $Commit"
git push origin $tag
Say "=> Tag criada e enviada: $tag"

# Descobrir Deploy Hook do Vercel
function Get-DeployHook {
  $hook = $env:VERCEL_DEPLOY_HOOK_URL
  if (-not $hook -and (Test-Path ".env.vercel")) {
    foreach ($l in Get-Content ".env.vercel") {
      if ($l -match "^\s*VERCEL_DEPLOY_HOOK_URL\s*=\s*(.+)$") { $hook = $Matches[1].Trim() }
    }
  }
  return $hook
}

$hook = Get-DeployHook
if ($hook) {
  Say "Chamando Deploy Hook do Vercel..."
  try { Invoke-WebRequest -Method POST -Uri $hook -UseBasicParsing | Out-Null } catch { Warn "Falha ao chamar Deploy Hook: $($_.Exception.Message)" }
} else {
  Warn "Sem Deploy Hook - o Vercel deve redeployar automaticamente pelo push."
}

Say "==> Rollback concluído."
