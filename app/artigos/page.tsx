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

// remove acentos e padroniza para a-z0-9-
function slugify(input: string): string {
  if (!input) return "";
  let s = decodeURIComponent(String(input));
  s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); // remove acentos
  s = s.replace(/[+_.]+/g, " "); // + _ . => espaço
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

function mapItem(it: RawArticle): Article | null {
  const fileRaw = it.file ?? it.path ?? "";
  const file = safeFilePath(fileRaw);
  if (!file) return null;
  const title = (it.title ?? it.name ?? baseNameNoExt(file)).trim() || "Artigo";
  const slugSource = it.slug ?? it.title ?? it.name ?? baseNameNoExt(file);
  const slug = slugify(slugSource);
  return { slug, title, file, date: it.date || undefined };
}

async function getArticles(): Promise<Article[]> {
  const origin = originFromHeaders();
  const r = await fetch(`${origin}/data/articles.json`, { cache: "no-store" });
  if (!r.ok) return [];
  const data = await r.json();
  const arr: RawArticle[] = Array.isArray(data) ? data : (Array.isArray((data as any)?.items) ? (data as any).items : []);
  return arr.map(mapItem).filter(Boolean) as Article[];
}

export default async function ArtigosPage() {
  const items = await getArticles();

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Todos os artigos</h1>

      {items.length === 0 ? (
        <p className="opacity-80">Sem resultados agora.</p>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => (
            <Link
              key={a.slug}
              href={`/artigos/${a.slug}`}
              className="block rounded-xl border border-white/10 p-4 hover:border-white/20 transition"
            >
              <div className="text-xs mb-1 opacity-70">PDF</div>
              <h2 className="font-semibold">{a.title}</h2>
              {a.date ? <div className="text-xs opacity-60 mt-1">{a.date}</div> : null}
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}