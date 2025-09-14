import { notFound } from "next/navigation";
import data from "@/public/data/articles.json";

type Article = {
  id?: string;
  title: string;
  slug?: string;
  path?: string;
  file?: string;
};

function norm(s: string){ return decodeURIComponent(s || "").trim(); }

function findArticle(slug: string): Article | null {
  const items: Article[] = Array.isArray((data as any)) ? (data as any) : (Array.isArray((data as any)?.items) ? (data as any).items : []);
  const needle = norm(slug);
  if (!needle) return null;
  const hit = items.find(a => {
    const keys = [a.slug, a.path, a.id, a.title, a.file].filter(Boolean).map(v => norm(String(v!)));
    return keys.includes(needle);
  });
  return hit || null;
}

export default function ArtigoDetail({ params }: { params: { slug: string } }){
  const art = findArticle(params.slug);
  if (!art) return notFound();

  const file = art.file || art.path || "";
  const title = art.title || "Artigo";

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">{title}</h1>
      {file ? (
        <iframe
          src={`/pdfjs/web/viewer.html?file=${encodeURIComponent(`/` + file.replace(/^\/+/, ""))}`}
          className="w-full h-[80vh] rounded-xl border border-white/10"
        />
      ) : (
        <p className="opacity-80">Arquivo não disponível.</p>
      )}
    </main>
  );
}
