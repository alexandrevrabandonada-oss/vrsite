$ErrorActionPreference = "Stop"
Write-Host "=== VR SITE – Fix+Deploy+Check ===" -ForegroundColor Cyan

# 1) BASE URL (.env.local)
$envPath = ".env.local"
if (-not (Test-Path $envPath)) { New-Item -ItemType File -Path $envPath | Out-Null }
$envText = Get-Content $envPath -Raw
$siteUrl = $env:VERCEL_URL
if ([string]::IsNullOrWhiteSpace($siteUrl)) {
  if ($envText -match "(?m)^NEXT_PUBLIC_BASE_URL=(.+)$") { $siteUrl = $Matches[1] } else { $siteUrl = "https://vrabandonada.com.br" }
}
if ($siteUrl -notmatch "^https?://") { $siteUrl = "https://$siteUrl" }
if ($envText -notmatch "(?m)^NEXT_PUBLIC_BASE_URL=") {
  Add-Content $envPath "`nNEXT_PUBLIC_BASE_URL=$siteUrl"
} else {
  ($envText -replace "(?m)^NEXT_PUBLIC_BASE_URL=.*$", "NEXT_PUBLIC_BASE_URL=$siteUrl") | Set-Content $envPath
}
Write-Host "→ NEXT_PUBLIC_BASE_URL=$siteUrl" -ForegroundColor DarkGray

# 2) Padroniza endpoints /api/posts
$touch = @()
$targets = @(
  "app\posts\page.tsx",
  "app\posts\ClientGrid.tsx",
  "src\components\FeedGrid.tsx",
  "src\components\HomeFeed.tsx"
) | Where-Object { Test-Path $_ }

foreach ($f in $targets) {
  $txt = Get-Content $f -Raw; $orig = $txt
  $txt = $txt -replace "/api/instagram\b", "/api/posts"
  $txt = $txt -replace "/api/home-posts\b", "/api/posts"
  $txt = $txt -replace "/api/posts\?limit=\d+", "/api/posts?limit=24"
  if ($txt -ne $orig) { Set-Content $f $txt; $touch += $f; Write-Host "→ atualizado: $f" -ForegroundColor DarkGray }
}

$detail = "app\posts\[id]\page.tsx"
if (Test-Path $detail) {
  $code = Get-Content $detail -Raw; $orig = $code
  $code = $code -replace "https?://graph[^'"" )]+", "/api/posts"
  $code = $code -replace "/api/instagram", "/api/posts"
  $code = $code -replace "fetch\('/api/posts'", "fetch('/api/posts', { cache: 'no-store' }"
  $code = $code -replace "fetch\(`/api/posts`", "fetch(`/api/posts`, { cache: 'no-store' }"
  if ($code -ne $orig) { Set-Content $detail $code; $touch += $detail; Write-Host "→ ajustado: $detail" -ForegroundColor DarkGray }
}

# 3) Build local
Write-Host "Executando build local..." -ForegroundColor Cyan
if (-not (Test-Path "node_modules")) { npm install }
npm run build

# 4) Commit + deploy
Write-Host "Commitando e publicando na Vercel (prod)..." -ForegroundColor Cyan
git add .
git commit -m "fix(posts): padroniza endpoints p/ /api/posts + no-store no detalhe" | Out-Null
vercel --prod --yes

# 5) Validação produção
function Test-Url([string]$url) {
  try { (Invoke-WebRequest -Method Head -MaximumRedirection 5 -TimeoutSec 30 -Uri $url).StatusCode }
  catch { if ($_.Exception.Response) { $_.Exception.Response.StatusCode.value__ } else { "ERR" } }
}

Write-Host "`n=== Verificando produção ===" -ForegroundColor Yellow
$homeUrl   = "$siteUrl/"
$postsUrl  = "$siteUrl/posts"
$apiUrl    = "$siteUrl/api/posts?limit=3"
$homeCode  = Test-Url $homeUrl
$postsCode = Test-Url $postsUrl
$apiCode   = Test-Url $apiUrl
Write-Host ("Home      {0}  {1}"  -f $homeCode,  $homeUrl)
Write-Host ("Posts     {0}  {1}"  -f $postsCode, $postsUrl)
Write-Host ("API(posts){0}  {1}"  -f $apiCode,   $apiUrl)

$postDetailUrl = $null
try {
  $json = Invoke-WebRequest -Uri $apiUrl -UseBasicParsing -TimeoutSec 30 | Select-Object -ExpandProperty Content | ConvertFrom-Json
  $arr = @(); if ($json.posts) { $arr = $json.posts } elseif ($json -is [System.Array]) { $arr = $json }
  if ($arr.Count -gt 0) {
    $id = $arr[0].id; if (-not $id) { $id = $arr[0].slug }
    if ($id) {
      $postDetailUrl = "$siteUrl/posts/$id"
      $detailCode = Test-Url $postDetailUrl
      Write-Host ("Detalhe   {0}  {1}" -f $detailCode, $postDetailUrl)
    } else { Write-Host "Detalhe   N/A  (nenhum id/slug retornado da API)" -ForegroundColor DarkGray }
  } else { Write-Host "Detalhe   N/A  (API /api/posts sem itens)" -ForegroundColor DarkGray }
} catch { Write-Host "Detalhe   N/A  (falha ao ler JSON de $apiUrl)" -ForegroundColor DarkGray }

Write-Host "`n✅ Pronto! Se algum código não for 200, me mande o código e a URL exibida acima." -ForegroundColor Green
