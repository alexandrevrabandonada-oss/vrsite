<#
TOOLBOX DE POWERSHELL — VR ABANDONADA (versão corrigida)
Objetivo: automatizar releases pequenos e reversíveis (F10–F12) em Windows.
Requisitos: Git, Node/npm, Vercel CLI (login feito), PowerShell 7+.
Uso básico:
  . .	oolbox.ps1                 # importar funções (dot-source)
  New-FeatureBranch F10.1-profile-local
  Toggle-FeatureFlag -Name FEATURE_PROFILE_LOCAL -State on
  Run-Preview                     # cria build de preview
  SmokeTest-Endpoints -Urls @('http://localhost:3000')
  Promote-Preview                 # promove preview para produção
  # Em emergência:
  Rollback                        # volta para o último build estável
#>

#=========================
# Configurações globais
#=========================
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

# Aviso se o script NÃO foi carregado via dot-source
if ($MyInvocation.InvocationName -ne '.' -and $MyInvocation.MyCommand.Path) {
  Write-Warning "Carregue com:  . .\toolbox.ps1  (ponto + espaço) para habilitar as funções nesta sessão."
}

# --- Caminhos e Variáveis ---
$RepoRoot    = try { (Resolve-Path (git rev-parse --show-toplevel)).Path } catch { (Get-Location).Path }
$EnvFile     = Join-Path $RepoRoot '.env.local'
$CitiesJson  = Join-Path $RepoRoot 'app' 'data' 'cities.json'
$SitemapPath = Join-Path $RepoRoot 'public' 'sitemap.xml'

#=========================
# Utilitários
#=========================
function Assert-Tool {
  param([Parameter(Mandatory)][string]$Name,[string]$Check = $Name)
  if (-not (Get-Command $Check -ErrorAction SilentlyContinue)) {
    throw "Ferramenta requerida não encontrada: $Name"
  }
}

function New-FeatureBranch {
  param([Parameter(Mandatory)][string]$Name)
  Assert-Tool 'git'
  git fetch --all
  git switch main
  git pull --rebase
  git switch -c $Name
  Write-Host "Branch criada: $Name" -ForegroundColor Green
}

function Commit-And-Push {
  param([string]$Message = 'chore: update')
  Assert-Tool 'git'
  git add -A
  if ((git status --porcelain) -ne '') {
    git commit -m $Message
    git push -u origin (git branch --show-current)
  } else {
    Write-Host 'Nenhuma mudança para commit.' -ForegroundColor Yellow
  }
}

function Vercel-PullEnv {
  Assert-Tool 'vercel'
  vercel env pull $EnvFile | Out-Null
  Write-Host "Env local atualizado: $EnvFile" -ForegroundColor Green
}

function Toggle-FeatureFlag {
  param(
    [Parameter(Mandatory)][string]$Name,
    [Parameter(Mandatory)][ValidateSet('on','off')][string]$State
  )
  # ATENÇÃO: não mais executa Vercel-PullEnv automaticamente para evitar sobrescrever .env.local
  if (-not (Test-Path $EnvFile)) { throw "Arquivo .env.local não encontrado." }
  $content = if (Test-Path $EnvFile) { Get-Content $EnvFile -Raw } else { '' }
  $pattern = "(?m)^(" + [regex]::Escape($Name) + ")=.*$"
  $line = if ($State -eq 'on') { "$Name=1" } else { "$Name=0" }
  if ($content -match $pattern) {
    $content = [regex]::Replace($content,$pattern,$line)
  } else {
    if ($content -and -not $content.EndsWith("`n")) { $content += "`n" }
    $content += $line
  }
  Set-Content -Path $EnvFile -Value $content -Encoding UTF8
  Write-Host "$Name -> $State (sem pull automático)" -ForegroundColor Cyan
}

function Generate-CityList {
  param([string[]]$Cities = @('Volta Redonda','Barra Mansa','Resende','Porto Real','Quatis','Piraí','Rio Claro','Itatiaia'))
  $slug = { param([string]$s) ($s -replace '\s+','-').ToLowerInvariant() }
  $list = $Cities | ForEach-Object { [PSCustomObject]@{ name = $_; slug = (& $slug $_) } }
  $json = $list | ConvertTo-Json -Depth 3
  New-Item -Force -Type Directory (Split-Path $CitiesJson) | Out-Null
  Set-Content -Path $CitiesJson -Value $json -Encoding UTF8
  Write-Host "Gerado: $CitiesJson" -ForegroundColor Green
}

function Build-Local {
  Assert-Tool 'npm'
  Push-Location $RepoRoot
  npm ci
  npm run build
  Pop-Location
}

function Run-Preview {
  Assert-Tool 'vercel'
  Push-Location $RepoRoot
  $previewUrl = (vercel deploy --prebuilt --yes) | Select-Object -Last 1
  Pop-Location
  Write-Host "Preview: $previewUrl" -ForegroundColor Green
  return $previewUrl
}

function Promote-Preview {
  Assert-Tool 'vercel'
  Push-Location $RepoRoot
  $proj = vercel ls --json | ConvertFrom-Json
  $url = $proj.projects.targets.preview.url | Select-Object -First 1
  if (-not $url) { throw 'Nenhum preview encontrado para promover.' }
  vercel promote $url --prod --yes | Out-Null
  Pop-Location
  Write-Host "Promovido para produção: $url" -ForegroundColor Green
}

function Rollback {
  Assert-Tool 'vercel'
  Push-Location $RepoRoot
  $deploys = vercel ls --json | ConvertFrom-Json
  $prev = $deploys.projects.targets.production | Select-Object -Skip 1 -First 1
  if (-not $prev) { throw 'Sem deploy anterior para rollback.' }
  vercel promote $prev.url --prod --yes | Out-Null
  Pop-Location
  Write-Host "Rollback para: $($prev.url)" -ForegroundColor Yellow
}

function Update-Sitemap {
  param([Parameter(Mandatory)][string[]]$CitySlugs)
  New-Item -Force -ItemType Directory (Split-Path $SitemapPath) | Out-Null
  $base = 'https://vrabandonada.com.br'

  $urls = @(
    "$base/",
    "$base/posts",
    "$base/reels",
    "$base/artigos",
    "$base/mobilize"
  ) + ($CitySlugs | ForEach-Object { "$base/cidade/$_" })

  $items = $urls | ForEach-Object { "  <url><loc>$($_)</loc></url>" }
  $itemsStr = $items -join "`n"

  $xml = @"
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
$itemsStr
</urlset>
"@

  Set-Content -Path $SitemapPath -Value $xml -Encoding UTF8
  Write-Host "Sitemap atualizado: $SitemapPath" -ForegroundColor Green
}

function SmokeTest-Endpoints {
  param([Parameter(Mandatory)][string[]]$Urls)
  foreach ($u in $Urls) {
    try {
      $res = Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 20
      Write-Host "OK: $u — $($res.StatusCode)" -ForegroundColor Green
    } catch {
      Write-Host "FALHA: $u — $($_.Exception.Message)" -ForegroundColor Red
      throw
    }
  }
}

function Stamp-ReleaseTag {
  param([string]$Prefix = 'rel')
  Assert-Tool 'git'
  $tag = "$Prefix-" + (Get-Date -Format 'yyyyMMdd-HHmmss')
  git tag $tag
  git push origin $tag
  Write-Host "Tag criado: $tag" -ForegroundColor Cyan
}

#=========================
# Playbooks
#=========================
function Playbook-F10_1 {
  <# F10.1 — Perfil Local + /cidade/[slug] #>
  New-FeatureBranch 'feature/F10.1-profile-local'
  Generate-CityList
  Toggle-FeatureFlag -Name 'FEATURE_PROFILE_LOCAL' -State on
  Commit-And-Push -Message 'feat(F10.1): perfil local + cities.json + flag'
  $preview = Run-Preview
  SmokeTest-Endpoints -Urls @("$preview","$preview/cidade/volta-redonda")
  Promote-Preview
  Stamp-ReleaseTag -Prefix 'F10.1'
}

function Playbook-Rollback { Rollback }
