import Link from "next/link";
import { headers } from "next/headers";

type RawArticle = { slug?: string; title?: string; name?: string; file?: string; path?: string; date?: string };
type Article = { slug: string; title: string; file: string; date?: string };

function originFromHeaders() {
  const h = headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
function slugify(input: string): string {
  if (!input) return "";
  let s = decodeURIComponent(String(input));
  s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  s = s.replace(/[+_.]+/g, " ");
  s = s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  s = s.replace(/^-+|-+$/g, "").replace(/-+/g, "-");
  return s;
}
function safeFilePath(f: string): string {
  const file = String(f || "");
  if (!file) return "";
  return file.startsWith("/") ? file : `/artigos/${file.replace(/^\/+/, "")}`;
}
function baseNameNoExt(p: string): string {
  const base = (p || "").split("/").pop() || "";
  return base.replace(/\.[^.]+$/, "");
}
function candidates(it: RawArticle): string[] {
  const file = safeFilePath(it.file ?? it.path ?? "");
  const base = baseNameNoExt(file);
  return [
    slugify(it.slug ?? ""),
    slugify(it.title ?? it.name ?? ""),
    slugify(base),
    slugify(file),
  ].filter(Boolean);
}
async function getArticle(slugParam: string): Promise<Article | null> {
  const origin = originFromHeaders();
  const r = await fetch(`${origin}/data/articles.json`, { cache: "no-store" });
  if (!r.ok) return null;
  const data = await r.json();
  const arr: RawArticle[] = Array.isArray(data) ? data : (Array.isArray((data as any)?.items) ? (data as any).items : []);
  const target = slugify(slugParam);

  let found: RawArticle | undefined;
  for (const it of arr) {
    const cands = candidates(it);
    if (cands.some(c => c === target || c.includes(target) || target.includes(c))) {
      found = it; break;
    }
  }
  if (!found) return null;

  const file = safeFilePath(found.file ?? found.path ?? "");
  if (!file) return null;

  return {
    slug: slugify(found.slug ?? found.title ?? found.name ?? baseNameNoExt(file)) || target,
    title: String(found.title ?? found.name ?? baseNameNoExt(file)),
    file,
    date: found.date ? String(found.date) : undefined,
  };
}

export default async function ArtigoDetail({ params }: { params: { slug: string } }) {
  const artigo = await getArticle(params.slug);

  if (!artigo) {
    return (
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-4">Artigo não encontrado.</h1>
        <Link href="/artigos" className="underline opacity-90">← Ver todos</Link>
      </main>
    );
  }

  // IMPORTANTÍSSIMO: evitar colisão com /artigos:
  // pegamos só o nome do arquivo e servimos via /pdf-assets/<arquivo>
  const filename = (artigo.file || "").split("/").pop() || "";
  const pdfUrl = `/pdf-assets/${encodeURIComponent(filename)}#view=FitH`;

  return (
    <main className="container mx-auto px-4 py-8">
      <Link href="/artigos" className="underline opacity-90">← Ver todos</Link>
      <h1 className="text-2xl font-bold mt-4 mb-2">{artigo.title}</h1>
      {artigo.date ? <div className="opacity-70 mb-4 text-sm">{artigo.date}</div> : null}

      <div className="mt-4 rounded-xl overflow-hidden border border-white/10" style={{height:"80vh"}}>
        <iframe src={pdfUrl} width="100%" height="100%" style={{border:0}} />
      </div>
    </main>
  );
}