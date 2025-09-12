Param(
  [string]$Message = "chore: trigger redeploy",
  [switch]$OnlyHook = $false
)
$ErrorActionPreference = 'Stop'

function Say($m){ Write-Host $m -ForegroundColor Cyan }
function Warn($m){ Write-Host $m -ForegroundColor Yellow }
function Fail($m){ Write-Host '[ERRO] ' + $m -ForegroundColor Red; exit 1 }

if (-not (Test-Path '.git')) { Fail 'Repo Git não encontrado. Execute na raiz do projeto.' }
git rev-parse --is-inside-work-tree *> $null

function DeployHook() {
  $hook = $env:VERCEL_DEPLOY_HOOK_URL
  if (-not $hook -and (Test-Path '.env.vercel')) {
    foreach ($l in Get-Content '.env.vercel') {
      if ($l -match '^\s*VERCEL_DEPLOY_HOOK_URL\s*=\s*(.+)$') { $hook = $Matches[1].Trim() }
    }
  }
  return $hook
}

$branch = (git rev-parse --abbrev-ref HEAD).Trim()
if (-not $branch) { Fail 'Não foi possível detectar a branch atual.' }
Say "Branch atual: $branch"

$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backupBranch = "safety-before-trigger-$stamp"
git branch $backupBranch | Out-Null
Say "=> Branch de segurança criado: $backupBranch"

$hook = DeployHook
if ($OnlyHook) {
  if ($hook) {
    Say '==> Chamando Deploy Hook do Vercel (OnlyHook)'
    try {
      Invoke-WebRequest -Method POST -Uri $hook -UseBasicParsing | Out-Null
      Say '=> Deploy Hook chamado.'
      exit 0
    } catch {
      Fail 'Falha ao chamar Deploy Hook.'
    }
  } else {
    Fail 'Não há Deploy Hook configurado (VERCEL_DEPLOY_HOOK_URL).'
  }
}

Say "=> Criando commit vazio"
git commit --allow-empty -m $Message | Out-Null
Say "=> Enviando para origin/$branch"
git push origin $branch | Out-Null

if ($hook) {
  Say '==> Chamando Deploy Hook do Vercel'
  try { Invoke-WebRequest -Method POST -Uri $hook -UseBasicParsing | Out-Null } catch { Warn 'Falha ao chamar Deploy Hook' }
} else {
  Warn 'Sem Deploy Hook - o Vercel vai redeployar pelo push.'
}

Say '==> Trigger de deploy concluído.'
