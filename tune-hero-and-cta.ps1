$ErrorActionPreference="Stop"
function OK($m){Write-Host $m -f Green}; function Warn($m){Write-Host $m -f Yellow}; function Err($m){Write-Host $m -f Red}
$utf8 = New-Object System.Text.UTF8Encoding($false); function Save($p,$c){[IO.File]::WriteAllText($p,$c,$utf8);OK "[OK] $p"}

$page = @("app\page.tsx","app\page.jsx") | ?{Test-Path $_} | Select-Object -First 1
if(-not $page){Err "Sem app\page.tsx/.jsx"; exit 1}
$css ="app\globals.css"; if(-not (Test-Path $css)){Err "Sem $css"; exit 1}

Copy-Item $page "$page.bak-$(Get-Date -f 'yyyyMMdd-HHmmss')" -Force
Copy-Item $css  "$css.bak-$(Get-Date -f 'yyyyMMdd-HHmmss')" -Force

# 1) CSS: diminuir hero + estilos dos CTAs (idempotente)
$cssTxt = Get-Content $css -Raw
if($cssTxt -notmatch "VR HERO TUNE START"){
$cssTxt += @"
/* ======= VR HERO TUNE START ======= */
.vr-hero{ margin-top:1.25rem }
@media (min-width:768px){ .vr-hero{ margin-top:2rem } }
.vr-hero img{ max-height:420px; object-fit:cover }
.vr-cta-row{ display:flex; gap:.75rem; margin:.75rem 0 1.25rem; align-items:center }
.vr-cta-row a.btn-secondary{
  display:inline-flex; align-items:center; gap:.5rem;
  background:linear-gradient(180deg,#222a36,#1a212c);
  color:#e6e6e6; border:1px solid var(--vr-border);
  padding:.55rem .85rem; border-radius:.7rem;
  box-shadow:0 1px 0 #0006 inset, 0 6px 18px #0006;
  transition:transform .1s ease, box-shadow .2s ease, background .2s ease;
}
.vr-cta-row a.btn-secondary:hover{ transform:translateY(-1px); box-shadow:0 1px 0 #0006 inset, 0 10px 28px #0008 }
/* ======= VR HERO TUNE END ======= */
"
Save $css $cssTxt; Warn "[css] hero reduzido e CTAs estilizados"
} else { Warn "[css] já tinha ajuste do hero" }

# 2) Página: inserir CTAs logo após o </section> do hero (sem duplicar)
$txt = Get-Content $page -Raw
if($txt -notmatch "VR CTA START"){
  $heroClose = $txt.IndexOf("</section>")
  if($heroClose -gt -1 -and $txt.Substring([Math]::Max(0,$heroClose-250),250) -match "vr-hero"){
    $cta = @"
{/** VR CTA START **/}
<div className="vr-cta-row">
  <a href="/posts" className="btn-secondary">Ver todos os posts</a>
  <a href="/reels" className="btn-secondary">Reels</a>
</div>
{/** VR CTA END **/}
"
    $txt = $txt.Insert($heroClose + 10, "`r`n$cta")
    Save $page $txt; OK "[page] CTAs inseridos após o hero"
  } else {
    Warn "[page] Não achei o hero — inserindo CTAs no topo do JSX"
    $ret = [regex]::Match($txt,'(?is)return\s*\(')
    if($ret.Success){
      $ctaTop = @"
{/** VR CTA START **/}
<div className="vr-cta-row">
  <a href="/posts" className="btn-secondary">Ver todos os posts</a>
  <a href="/reels" className="btn-secondary">Reels</a>
</div>
{/** VR CTA END **/}
"
      $txt = $txt.Insert($ret.Index + $ret.Length, "`r`n$ctaTop")
      Save $page $txt; OK "[page] CTAs inseridos no topo"
    } else { Err "Não encontrei ponto seguro para inserir CTAs"; exit 1 }
  }
} else { Warn "[page] CTAs já presentes — nada a fazer" }

if(Test-Path ".\.next"){ Remove-Item ".\.next" -Recurse -Force; Warn "cache .next limpo" }
Write-Host "`nPronto. Agora: npm run dev (ou npm run dev -- -p 3001) e CTRL+F5." -f Cyan
