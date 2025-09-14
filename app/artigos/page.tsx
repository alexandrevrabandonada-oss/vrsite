import Link from "next/link";
import data from "@/public/data/articles.json";

type Article = {
  id?: string;
  title: string;
  slug?: string;
  path?: string;
};

function toSlug(a: Article): string {
  const raw = a.slug || a.path || a.title || "";
  return encodeURIComponent(raw.trim());
}

export default function ArtigosPage(){
  const items: Article[] = Array.isArray((data as any)) ? (data as any) : (Array.isArray((data as any)?.items) ? (data as any).items : []);
  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Artigos (PDF)</h1>
      {items.length === 0 ? (
        <p className="opacity-80">Nenhum artigo disponível agora.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((a, idx) => {
            const slug = toSlug(a);
            return (
              <li key={a.id || slug || idx}>
                <Link href={`/artigos/${slug}`} className="underline hover:opacity-80">
                  {a.title || "Artigo"}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
