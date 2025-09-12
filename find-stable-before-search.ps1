Param(
  [switch]$DryRun = $false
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

# 1) Tentar encontrar commit que adicionou a página search
$searchPage = 'src/app/search/page.tsx'
$commitIntro = $null
if (Test-Path $searchPage) {
  $commitIntro = (git log --diff-filter=A --format=%H -- $searchPage | Select-Object -First 1)
  if ($commitIntro) { Say "Página de busca encontrada. Commit de introdução: $commitIntro" }
}

# 2) Se não achou, procurar por useSearchParams no histórico
if (-not $commitIntro) {
  Say "Buscando commits com 'useSearchParams'..."
  $commitIntro = (git log -S "useSearchParams" --format=%H -- src/app | Select-Object -Last 1)
  if ($commitIntro) { Say "Commit candidato (useSearchParams): $commitIntro" }
}

if (-not $commitIntro) { Fail "Não consegui localizar o commit de introdução da busca automaticamente." }

# 3) Commit estável = anterior ao commit de introdução
$stable = (git rev-parse "$commitIntro~1").Trim()
Say "Commit estável (anterior): $stable"

if ($DryRun) {
  Say "[DryRun] Parando antes de aplicar rollback."
  exit 0
}

# 4) Branch de segurança e reset
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backupBranch = "safety-before-search-$stamp"
git branch $backupBranch | Out-Null
Say "=> Branch de segurança criado: $backupBranch"

git reset --hard $stable
Say "=> Resetado para $stable"

# 5) Push forçado + tag e deploy
$tag = "stable-before-search-$stamp"
git tag -a $tag -m "Volta ao estado anterior à busca ($stable)"
$branch = (git rev-parse --abbrev-ref HEAD).Trim()
git push origin $branch --force
git push origin $tag

$hook = DeployHook
if ($hook) {
  Say '==> Disparando Deploy Hook do Vercel'
  try { Invoke-WebRequest -Method POST -Uri $hook -UseBasicParsing | Out-Null } catch { Warn 'Falha ao chamar Deploy Hook' }
} else {
  Warn 'Sem Deploy Hook — o Vercel deve deployar pelo push.'
}
Say '==> Rollback aplicado.'
