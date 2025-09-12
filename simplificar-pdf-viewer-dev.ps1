Param(
  [string]$ProjectRoot = "."
)

# ========= Simplificar PDF Viewer (usar <iframe>) + build + vercel dev =========
$ErrorActionPreference = "Stop"

function Info($msg){ Write-Host $msg -ForegroundColor Cyan }
function Ok($msg){ Write-Host $msg -ForegroundColor Green }
function Warn($msg){ Write-Host $msg -ForegroundColor Yellow }
function Err($msg){ Write-Host $msg -ForegroundColor Red }

# 0) Ir para a raiz
$full = Resolve-Path -Path $ProjectRoot
Push-Location $full
Info "Raiz do projeto: $full"

# 1) Remover componente antigo (se existir)
$viewer = "src\components\PdfViewer.tsx"
if (Test-Path $viewer) {
  Remove-Item $viewer -Force
  Ok "[OK] Removido $viewer"
} else {
  Warn "[AVISO] $viewer não encontrado (ok)."
}

# 2) Garantir pasta da rota dinâmica
$slugDir = "app\artigos\[slug]"
New-Item -ItemType Directory -Force -Path $slugDir | Out-Null

# 3) Escrever nova page.tsx baseada em <iframe>
$pageTsx = @'
import fs from "fs";
import path from "path";
import Link from "next/link";

type Article = {
  slug?: string;
  title?: string;
  url?: string;
  publicPath?: string;
  relPath?: string;
  file?: string;
};

// Gera os parâmetros estáticos com base no JSON (se existir) ou scan da pasta public/articles
export async function generateStaticParams() {
  const params: { slug: string }[] = [];
  const jsonPath = path.join(process.cwd(), "public", "data", "articles.json");
  const articlesDir = path.join(process.cwd(), "public", "articles");

  function slugifyBase(name: string) {
    const base = name.replace(/\.[^.]+$/, "");
    return base
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  try {
    if (fs.existsSync(jsonPath)) {
      const data = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
      const items: Article[] = data?.items || [];
      for (const it of items) {
        if (it?.slug) params.push({ slug: it.slug });
      }
    }
  } catch {}

  if (params.length === 0 && fs.existsSync(articlesDir)) {
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.isFile()) {
          if (/\.pdf$/i.test(entry.name)) {
            params.push({ slug: slugifyBase(entry.name) });
          }
        }
      }
    };
    walk(articlesDir);
  }

  // fallback total
  if (params.length === 0) {
    params.push({ slug: "artigo" });
  }

  return params;
}

function resolvePdfBySlug(slug: string): { pdfPath: string | null, title: string } {
  const jsonPath = path.join(process.cwd(), "public", "data", "articles.json");
  const articlesDir = path.join(process.cwd(), "public", "articles");
  let title = slug;

  function pickPath(it: Article): string | null {
    return it?.publicPath || it?.url || (it?.relPath ? `/articles/${it.relPath}` : null) || (it?.file ? `/articles/${it.file}` : null);
  }

  try {
    if (fs.existsSync(jsonPath)) {
      const data = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
      const items: Article[] = data?.items || [];
      const found = items.find((it) => it?.slug === slug);
      if (found) {
        title = found.title || title;
        const p = pickPath(found);
        if (p) return { pdfPath: p, title };
      }
      // tentativa por nome de arquivo slugificado
      for (const it of items) {
        const anyName = it?.file || it?.relPath || it?.publicPath || it?.url || "";
        const base = path.basename(anyName).replace(/\.[^.]+$/, "");
        const s = base
          .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
          .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
        if (s === slug) {
          title = it.title || title;
          const p = pickPath(it);
          if (p) return { pdfPath: p, title };
        }
      }
    }
  } catch {}

  // scan na pasta public/articles
  if (fs.existsSync(articlesDir)) {
    const match = ((): string | null => {
      const walk = (dir: string): string | null => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            const r = walk(full);
            if (r) return r;
          } else if (entry.isFile() && /\.pdf$/i.test(entry.name)) {
            const base = entry.name.replace(/\.[^.]+$/, "");
            const s = base
              .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
              .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
            if (s === slug) {
              const rel = path.relative(path.join(process.cwd(), "public"), full).replace(/\\/g, "/");
              return "/" + rel;
            }
          }
        }
        return null;
      };
      return walk(articlesDir);
    })();
    if (match) return { pdfPath: match, title };
  }

  return { pdfPath: null, title };
}

export default async function Page({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const { pdfPath, title } = resolvePdfBySlug(slug);

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-4">
        <Link href="/artigos" className="text-blue-600 hover:underline">← Voltar</Link>
      </div>

      <h1 className="text-2xl font-semibold mb-4">{title}</h1>

      {pdfPath ? (
        <iframe
          src={pdfPath}
          className="w-full h-[80vh] border rounded"
          title={title}
        />
      ) : (
        <p className="text-red-600">PDF não encontrado para <code>{slug}</code>.</p>
      )}
    </main>
  );
}
'@

$pageFile = Join-Path $slugDir "page.tsx"
Set-Content -Path $pageFile -Value $pageTsx -Encoding UTF8
Ok "[OK] Reescrito $pageFile (usa <iframe>)"

# 4) Limpar cache do Next
if (Test-Path ".next") { 
  Remove-Item ".next" -Recurse -Force
  Ok "[OK] Cache .next limpo"
}

# 5) Build
Info "Rodando npm run build ..."
cmd /c "npm run build"
if ($LASTEXITCODE -ne 0) {
  Err "[ERRO] Build falhou."
  Pop-Location
  exit 1
}

# 6) Dev
Info "Iniciando vercel dev ... (Ctrl+C para parar)"
cmd /c "npx vercel dev"
Pop-Location
