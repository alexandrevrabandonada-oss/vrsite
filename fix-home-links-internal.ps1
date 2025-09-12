# fix-home-links-internal.ps1
# - Força href dos cards da Home -> /posts/{id|slug|id extraído}
# - Mantém CTAs "Ver todos os posts"/"Reels" intocados
# - Idempotente e com backup

$ErrorActionPreference = "Stop"

function OK($m){ Write-Host $m -ForegroundColor Green }
function Warn($m){ Write-Host $m -ForegroundColor Yellow }
function Err($m){ Write-Host $m -ForegroundColor Red }

# UTF-8 sem BOM
$utf8 = New-Object System.Text.UTF8Encoding($false)
function SaveNoBom($p,$c){ [System.IO.File]::WriteAllText($p,$c,$utf8); OK "[OK] $p" }

# Alvo
$cmp = "app\components\PostsHome.tsx"
if (-not (Test-Path $cmp)) { Err "Não encontrei $cmp"; exit 1 }

# Backup
$bak = "$cmp.bak-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
Copy-Item $cmp $bak -Force
Warn "[backup] $bak"

# Leitura
$txt = Get-Content $cmp -Raw

# (A) Garante "use client" na 1ª linha (necessário se o componente usa hooks)
$txt = [regex]::Replace($txt,'(?m)^\s*(["''])use client\1;?\s*\r?\n','')
$header = '"use client"'
if (-not $txt.TrimStart().StartsWith($header)) {
  $txt = $header + "`r`n`r`n" + $txt
  Warn "[fix] 'use client' movido para o topo"
}

# (B) Injeta helper postHref(p) (após imports) — para construir link interno
$helper = @'
// === internal link helper (auto) ===
function postHref(p: any){
  if (p && typeof p.id !== "undefined" && p.id !== null) return `/posts/${p.id}`;
  if (p && p.slug) return `/posts/${p.slug}`;
  const u = (p?.url ?? p?.permalink ?? p?.link ?? "").toString();
  const m = u.match(/(\d{10,})/); // pega um ID numérico longo comum do Instagram
  if (m) return `/posts/${m[1]}`;
  return "/posts";
}
// === end helper ===
'
if ($txt -notmatch "(?m)^\s*function\s+postHref\s*\(") {
  $m = [regex]::Match($txt,"(?s)^(?:\s*import[^\n]*\n)+")
  if ($m.Success) { $txt = $txt.Insert($m.Index + $m.Length, $helper + "`r`n"); Warn "[inject] função postHref(p) adicionada" }
  else { $txt = $helper + "`r`n" + $txt; Warn "[inject] função postHref(p) no topo" }
}

# (C) Troca href externo por interno (anchors e <Link/>)
$changed = $false

# 1) <a ... href={p.url|permalink|link} ...>
$patterns = @(
  '(?is)href\s*=\s*\{\s*p\.\s*url\s*\}',
  '(?is)href\s*=\s*\{\s*p\.\s*permalink\s*\}',
  '(?is)href\s*=\s*\{\s*p\.\s*link\s*\}'
)
foreach($pat in $patterns){
  $newTxt = [regex]::Replace($txt, $pat, 'href={postHref(p)}')
  if ($newTxt -ne $txt){ $txt = $newTxt; $changed = $true }
}

# 2) <Link ... href={p.url|permalink|link} ...>
$patternsLink = @(
  '(?is)<Link([^>]*?)href\s*=\s*\{\s*p\.\s*url\s*\}([^>]*)>',
  '(?is)<Link([^>]*?)href\s*=\s*\{\s*p\.\s*permalink\s*\}([^>]*)>',
  '(?is)<Link([^>]*?)href\s*=\s*\{\s*p\.\s*link\s*\}([^>]*)>'
)
foreach($pat in $patternsLink){
  $newTxt = [regex]::Replace($txt, $pat, '<Link$1href={postHref(p)}$2>')
  if ($newTxt -ne $txt){ $txt = $newTxt; $changed = $true }
}

# 3) Remove target/rel nos anchors internos (pra não abrir fora)
$txt = [regex]::Replace($txt, '(?is)<a([^>]*?)href=\{postHref\(p\)\}([^>]*?)\s+target=["''][^"'']*["'']([^>]*)>', '<a$1href={postHref(p)}$2$3>')
$txt = [regex]::Replace($txt, '(?is)<a([^>]*?)href=\{postHref\(p\)\}([^>]*?)\s+rel=["''][^"'']*["'']([^>]*)>',    '<a$1href={postHref(p)}$2$3>')

if ($changed){ OK "[links] Cards da Home agora apontam para páginas internas (/posts/...)" }
else { Warn "[links] Não encontrei anchors com p.url/permalink/link — talvez já estejam internos." }

# Salva e limpa cache
SaveNoBom $cmp $txt
if (Test-Path ".\.next") { Remove-Item ".\.next" -Recurse -Force; Warn "cache .next limpo" }

Write-Host "`nFeito. Agora rode: npm run dev (ou npm run dev -- -p 3001) e faça CTRL+F5." -ForegroundColor Cyan
Write-Host "Se algum card ainda abrir Instagram, me mande o trecho JSX desse card (do <a ...> ao </a> ou <Link ...>) que eu miro nele." -ForegroundColor DarkGray
