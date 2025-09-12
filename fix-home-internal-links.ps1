# fix-home-internal-links.ps1
$ErrorActionPreference = "Stop"
function OK($m){ Write-Host $m -ForegroundColor Green }
function Warn($m){ Write-Host $m -ForegroundColor Yellow }
function Err($m){ Write-Host $m -ForegroundColor Red }
$utf8 = New-Object System.Text.UTF8Encoding($false)
function SaveNoBom($p,$c){ [System.IO.File]::WriteAllText($p,$c,$utf8) }

$cmp = "app\components\PostsHome.tsx"
if (-not (Test-Path $cmp)) { Err "Não encontrei $cmp"; exit 1 }

# backup
$bak = "$cmp.bak-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
Copy-Item $cmp $bak -Force; Warn "[backup] $bak"

# lê
$txt = Get-Content $cmp -Raw

# 1) "use client" no topo (remove repetidos e põe na 1ª linha)
$txt = [regex]::Replace($txt,'(?m)^\s*(["'']?)use client\1;?\s*\r?\n','')
$header = '"use client"'
if (-not $txt.TrimStart().StartsWith($header)) { $txt = $header + "`r`n`r`n" + $txt; Warn "[fix] use client no topo" } else { Warn "[skip] use client já no topo" }

# 2) helper postHref(p) após imports (apenas 1 vez)
$helper = @"
// === internal link helper (auto) ===
function postHref(p:any){
  if (p?.id !== undefined && p?.id !== null) return `/posts/${p.id}`;
  if (p?.slug) return `/posts/${p.slug}`;
  const u = (p?.url ?? p?.permalink ?? p?.link ?? '').toString();
  const m = u.match(/(\d{10,})/);
  if (m) return `/posts/${m[1]}`;
  return '/posts';
}
// === end helper ===
"
if ($txt -notmatch "(?m)^\s*function\s+postHref\s*\(") {
  $m = [regex]::Match($txt,"(?s)^(?:\s*import[^\n]*\n)+")
  if ($m.Success) { $txt = $txt.Insert($m.Index + $m.Length, $helper + "`r`n"); Warn "[inject] postHref(p)" }
  else { $txt = $helper + "`r`n" + $txt; Warn "[inject] postHref(p) no topo" }
}

# 3) trocar anchors/Link externos -> postHref(p)
$changed = $false
$patterns = @(
  '(?is)href\s*=\s*\{\s*p\.\s*url\s*\}',
  '(?is)href\s*=\s*\{\s*p\.\s*permalink\s*\}',
  '(?is)href\s*=\s*\{\s*p\.\s*link\s*\}'
)
foreach($pat in $patterns){
  $new = [regex]::Replace($txt, $pat, 'href={postHref(p)}')
  if ($new -ne $txt){ $txt=$new; $changed=$true }
}
$patternsLink = @(
  '(?is)<Link([^>]*?)href\s*=\s*\{\s*p\.\s*url\s*\}([^>]*)>',
  '(?is)<Link([^>]*?)href\s*=\s*\{\s*p\.\s*permalink\s*\}([^>]*)>',
  '(?is)<Link([^>]*?)href\s*=\s*\{\s*p\.\s*link\s*\}([^>]*)>'
)
foreach($pat in $patternsLink){
  $new = [regex]::Replace($txt, $pat, '<Link$1href={postHref(p)}$2>')
  if ($new -ne $txt){ $txt=$new; $changed=$true }
}

# remove target/rel externos quando já é interno
$txt = [regex]::Replace($txt, '(?is)<a([^>]*?)href=\{postHref\(p\)\}([^>]*?)\s+target=["''][^"'']*["'']([^>]*)>', '<a$1href={postHref(p)}$2$3>')
$txt = [regex]::Replace($txt, '(?is)<a([^>]*?)href=\{postHref\(p\)\}([^>]*?)\s+rel=["''][^"'']*["'']([^>]*)>',    '<a$1href={postHref(p)}$2$3>')

if ($changed){ OK "[links] Cards agora apontam para /posts/…" } else { Warn "[links] nada para mudar (talvez já interno)" }

# grava
SaveNoBom $cmp $txt; OK "[OK] $cmp atualizado"

# limpa .next
if (Test-Path ".\.next"){ Remove-Item ".\.next" -Recurse -Force; Warn "cache .next limpo" }

Write-Host "`nFeito. Rode: npm run dev  (ou npm run dev -- -p 3001) e CTRL+F5." -ForegroundColor Cyan
