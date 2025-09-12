Param(
  [switch]$DryRun = $false,
  [string]$Target = ""
)
$ErrorActionPreference = 'Stop'
function Say($m){ Write-Host $m -ForegroundColor Cyan }
function Warn($m){ Write-Host $m -ForegroundColor Yellow }
function Fail($m){ Write-Host "[ERRO] $m" -ForegroundColor Red; exit 1 }

# 0) Pré-checagens
if (-not (Test-Path '.git')) { Fail 'Repo Git não encontrado. Execute na raiz do projeto.' }
git rev-parse --is-inside-work-tree *> $null

# Helper: Deploy hook
function Get-DeployHook {
  $hook = $env:VERCEL_DEPLOY_HOOK_URL
  if (-not $hook -and (Test-Path '.env.vercel')) {
    foreach ($l in Get-Content '.env.vercel') {
      if ($l -match '^\s*VERCEL_DEPLOY_HOOK_URL\s*=\s*(.+)$') { $hook = $Matches[1].Trim() }
    }
  }
  return $hook
}

# 1) Se Target foi informado, usa ele diretamente
if (-not [string]::IsNullOrWhiteSpace($Target)) {
  Say "Alvo informado manualmente: $Target"
  $commitIntro = $Target
} else {
  Say "==> Localizando commit que introduziu a busca..."

  $commitIntro = $null

  # 1a) Criação de páginas/arquivos de busca
  $searchCandidates = @(
    'src/app/search/page.tsx',
    'src/app/search/page.ts',
    'src/app/search/route.ts',
    'src/app/search/route.tsx',
    'src/components/HomeSearchBar.tsx',
    'src/components/SearchBar.tsx'
  )
  foreach ($p in $searchCandidates) {
    $c = git log --diff-filter=A --format=%H -- $p 2>$null | Select-Object -First 1
    if ($c) {
      Say "Encontrado arquivo de busca criado: $p"
      $commitIntro = $c
      break
    }
  }

  # 1b) Se não achou, procurar por uso de useSearchParams
  if (-not $commitIntro) {
    Say "Buscando primeiro commit com 'useSearchParams' em src/app ..."
    # Lista do mais antigo para o mais novo: usamos Select-Object -First 1
    $list = @(git log -S "useSearchParams" --format=%H --reverse -- src/app 2>$null)
    if ($list.Count -gt 0) {
      $commitIntro = $list[0]
      Say "Commit com 'useSearchParams' (mais antigo): $commitIntro"
    }
  }

  # 1c) Como fallback, procurar strings "Search", "HomeSearchBar" em page/layout
  if (-not $commitIntro) {
    Say "Buscando mudanças relacionadas a 'HomeSearchBar' ou 'Search' ..."
    $list2 = @(git log -S "HomeSearchBar" --format=%H --reverse -- src 2>$null)
    if ($list2.Count -gt 0) {
      $commitIntro = $list2[0]
      Say "Commit com 'HomeSearchBar' (mais antigo): $commitIntro"
    } else {
      $list3 = @(git log -S "Search" --format=%H --reverse -- src/app/page.tsx src/app/layout.tsx 2>$null)
      if ($list3.Count -gt 0) {
        $commitIntro = $list3[0]
        Say "Commit envolvendo 'Search' em page/layout (mais antigo): $commitIntro"
      }
    }
  }

  if (-not $commitIntro) {
    Fail "Não consegui localizar automaticamente o commit de introdução da busca. Use -Target <sha> para informar manualmente."
  }
}

# 2) Calcular commit estável (um antes do commit introduzido)
try {
  $stable = (git rev-parse "$commitIntro~1").Trim()
} catch {
  Fail "Falha ao calcular o commit anterior a $commitIntro. Verifique se o SHA é válido."
}
Say "Commit estável anterior: $stable"

if ($DryRun) {
  Say "[DryRun] Nenhuma alteração aplicada. Este seria o alvo do rollback."
  exit 0
}

# 3) Criar branch de segurança
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backupBranch = "safety-before-search-$stamp"
git branch $backupBranch | Out-Null
Say "=> Branch de segurança criada: $backupBranch"

# 4) Aplicar rollback (reset hard) e push forçado + tag
git reset --hard $stable
Say "=> Resetado para $stable"

$branch = (git rev-parse --abbrev-ref HEAD).Trim()
$tag = "stable-before-search-$stamp"
git tag -a $tag -m "Rollback para estado anterior à busca ($stable)"
git push origin $branch --force
git push origin $tag

# 5) Disparar Deploy Hook (se existir)
$hook = Get-DeployHook
if ($hook) {
  Say '==> Disparando Deploy Hook do Vercel'
  try { Invoke-WebRequest -Method POST -Uri $hook -UseBasicParsing | Out-Null } catch { Warn 'Falha ao chamar Deploy Hook' }
} else {
  Warn 'Sem Deploy Hook — o Vercel deve buildar pelo push.'
}

Say "==> Rollback concluído. Branch: $branch  Tag: $tag"
