\
# add-reels-cta.ps1
# Uso: no terminal PowerShell, rode a partir da RAIZ do projeto:
#   powershell -ExecutionPolicy Bypass -File .\add-reels-cta.ps1
# Este script injeta o botão flutuante de "Reels" no app/layout.tsx (sem sobrescrever nada mais).

$ErrorActionPreference = "Stop"

function Info($m){ Write-Host $m -ForegroundColor Cyan }
function Ok($m){ Write-Host $m -ForegroundColor Green }
function Warn($m){ Write-Host $m -ForegroundColor Yellow }
function Err($m){ Write-Host $m -ForegroundColor Red }

# 1) Sanity
if (-not (Test-Path ".\package.json")) { Err "Rode na RAIZ do projeto."; exit 1 }

# 2) Localizar layout.tsx
$layout = Join-Path (Get-Location) "app\layout.tsx"
if (-not (Test-Path $layout)) {
  Err "Não encontrei app\layout.tsx (app router). Me avise o caminho correto do layout."
  exit 1
}

# 3) Ler arquivo
$content = Get-Content $layout -Raw

# 4) Garantir import do componente
$importLine = 'import FloatingReelsLink from "@/src/components/FloatingReelsLink";'
if ($content -notmatch [regex]::Escape($importLine)) {
  # inserir depois dos imports existentes
  if ($content -match '(^import .+?\r?\n)+') {
    $content = $content -replace '((?:^import .+?\r?\n)+)', "`$1$importLine`r`n"
  } else {
    # se não houver imports, coloca no topo
    $content = $importLine + "`r`n" + $content
  }
  $didImport = $true
} else { $didImport = $false }

# 5) Inserir o componente antes de </body>
$injection = '      <FloatingReelsLink />'

if ($content -notmatch [regex]::Escape($injection)) {
  if ($content -match '</body>') {
    $content = $content -replace '</body>', "$injection`r`n    </body>"
    $didMount = $true
  } elseif ($content -match '<body[^>]*>') {
    # Se houver <body> mas não </body>, insere logo após a abertura
    $content = $content -replace '(<body[^>]*>)', "`$1`r`n$injection`r`n"
    $didMount = $true
  } else {
    Warn "Não encontrei <body> no layout. Vou tentar inserir perto do fechamento </html>."
    if ($content -match '</html>') {
      $content = $content -replace '</html>', "$injection`r`n</html>"
      $didMount = $true
    } else {
      Err "Não consegui injetar o componente automaticamente. Faça manualmente: adicione <FloatingReelsLink /> dentro de <body> no layout."
      exit 1
    }
  }
} else { $didMount = $false }

# 6) Salvar backup e arquivo final
$backup = "$layout.bak-" + (Get-Date -Format "yyyyMMdd-HHmmss")
Copy-Item $layout $backup -Force
Set-Content -Path $layout -Value $content -Encoding UTF8

Ok ("Atualizado: app/layout.tsx" + ($(if($didImport){" [import adicionado]"}else{""}) + $(if($didMount){" [componente inserido]"}else{""})) )

# 7) Verificar se o arquivo do componente existe no caminho esperado
if (-not (Test-Path ".\src\components\FloatingReelsLink.tsx")) {
  Warn "ATENÇÃO: .\src\components\FloatingReelsLink.tsx não encontrado. Copie o arquivo do pacote para esse caminho."
} else {
  Ok "Componente encontrado: src/components/FloatingReelsLink.tsx"
}

Write-Host "`nPronto! Reinicie o dev (npm run dev) e veja o botão '▶ Reels' no canto inferior direito." -ForegroundColor Cyan
