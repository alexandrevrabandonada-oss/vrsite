import Link from "next/link";
import { headers } from "next/headers";

type Post = {
  id: string;
  slug?: string;
  title: string;
  excerpt: string;
  image?: string;
  type?: "video" | "image";
};

function getOriginFromHeaders(): string {
  const h = headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function getRecent(): Promise<Post[]> {
  const origin = getOriginFromHeaders();
  const r = await fetch(`${origin}/api/posts?limit=6`, { cache: "no-store" });
  if (!r.ok) return [];
  const d = await r.json();
  return Array.isArray(d?.posts) ? d.posts : [];
}

export default async function HomePage() {
  const posts = await getRecent();

  return (
    <main className="container mx-auto px-4 py-8">
      {/* Hero simples (não mexe no resto do site) */}
      <section className="mb-8">
        <h1 className="text-2xl font-bold">
          VOLTA REDONDA <span className="text-orange-400">ABANDONADA</span>
        </h1>
      </section>

      <section className="mb-2 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Posts recentes</h2>
        <Link href="/posts" className="text-sm underline opacity-90 hover:opacity-100">Ver todos</Link>
      </section>

      {posts.length === 0 ? (
        <p className="opacity-80">Sem resultados agora.</p>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <Link
              key={p.id}
              href={`/posts/${p.id}`}
              className="rounded-xl overflow-hidden border border-white/10 hover:border-white/20 transition"
            >
              {p.image ? (
                <div className="relative aspect-video w-full">
                  <img
                    src={p.image}
                    alt={p.title || "post"}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <div className="aspect-video w-full bg-gradient-to-br from-slate-800 to-slate-900" />
              )}

              <div className="p-4">
                <div className="text-xs opacity-70 mb-2">
                  {p.type === "video" ? "🎬 Vídeo" : "🖼️ Imagem"}
                </div>
                <h3 className="font-semibold mb-1 line-clamp-2">{p.title || "post"}</h3>
                <p className="text-sm opacity-80 line-clamp-3">{p.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
