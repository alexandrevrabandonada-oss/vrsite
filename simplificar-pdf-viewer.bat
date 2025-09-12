@echo off
chcp 65001 >nul
setlocal ENABLEDELAYEDEXPANSION
title Simplificar PDF Viewer (usar iframe) - Next.js

echo.
echo === 1/5: Ir para a pasta do projeto ===
pushd "%~dp0"
echo Pasta atual: %cd%

echo.
echo === 2/5: Remover PdfViewer do projeto (se existir) ===
if exist "src\components\PdfViewer.tsx" (
  del /f /q "src\components\PdfViewer.tsx"
  echo [OK] Removido src\components\PdfViewer.tsx
) else (
  echo [INFO] src\components\PdfViewer.tsx nao existe (ok)
)

echo.
echo === 3/5: Escrever app\artigos\[slug]\page.tsx (server, com iframe) ===
if not exist "app\artigos\[slug]" mkdir "app\artigos\[slug]"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$code = @'
import fs from \"fs\";
import path from \"path\";
import Link from \"next/link\";
import { notFound } from \"next/navigation\";

type Article = {
  id: string;
  title: string;
  summary?: string;
  date?: string;
  slug: string;
  path: string;
};

export async function generateStaticParams() {
  const jsonPath = path.join(process.cwd(), \"public\", \"data\", \"articles.json\");
  let items: Article[] = [];
  try {
    const raw = fs.readFileSync(jsonPath, \"utf8\");
    const j = JSON.parse(raw);
    items = j.items || [];
  } catch {}
  return items.map((it) => ({ slug: it.slug }));
}

export default async function Page({ params }: { params: { slug: string } }) {
  const jsonPath = path.join(process.cwd(), \"public\", \"data\", \"articles.json\");
  if (!fs.existsSync(jsonPath)) notFound();

  const raw = fs.readFileSync(jsonPath, \"utf8\");
  const j = JSON.parse(raw);
  const items: Article[] = j.items || [];
  const item = items.find((x) => x.slug === params.slug);
  if (!item) notFound();

  const pdfUrl = item.path.startsWith(\"/\") ? item.path : \"/\" + item.path;
  const viewerParams = \"#toolbar=0&navpanes=0&view=FitH\";

  return (
    <div className=\"max-w-5xl mx-auto p-4 space-y-4\">
      <Link href=\"/artigos\" className=\"text-sm underline opacity-70 hover:opacity-100\">
        ← Voltar para artigos
      </Link>

      <h1 className=\"text-2xl font-semibold\">{item.title || item.slug}</h1>

      {item.summary ? (
        <p className=\"text-sm opacity-80 leading-relaxed\">{item.summary}</p>
      ) : null}

      <div className=\"w-full h-[80vh] border rounded-md overflow-hidden\">
        <iframe
          src={pdfUrl + viewerParams}
          className=\"w-full h-full\"
          title={item.title || item.slug}
        />
      </div>

      <div className=\"flex gap-3\">
        <a href={pdfUrl} target=\"_blank\" rel=\"noreferrer\" className=\"px-3 py-2 rounded-md border\">
          Abrir em nova aba
        </a>
        <a href={pdfUrl} download className=\"px-3 py-2 rounded-md border\">
          Baixar PDF
        </a>
      </div>
    </div>
  );
}
'@; Set-Content -Path 'app\artigos\[slug]\page.tsx' -Value $code -Encoding UTF8"

if errorlevel 1 (
  echo [ERRO] Falhou ao escrever a pagina. Abra o arquivo manualmente e cole o conteudo.
  goto END
) else (
  echo [OK] app\artigos\[slug]\page.tsx atualizado.
)

echo.
echo === 4/5: Limpar cache do Next ===
if exist ".next" (
  rmdir /s /q ".next"
  echo [OK] .next removida.
) else (
  echo [INFO] .next nao existe (ok).
)

echo.
echo === 5/5: Rodar npm run build ===
call npm run build
if errorlevel 1 (
  echo.
  echo [ERRO] BUILD falhou.
  goto END
)

echo.
echo [SUCESSO] Pronto! Rode "npx vercel dev" e acesse /artigos e /artigos/[slug].
goto END

:END
echo.
echo === FIM ===
endlocal
