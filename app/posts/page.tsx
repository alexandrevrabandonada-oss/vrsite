import Link from "next/link";
import { headers } from "next/headers";

type Post = {
  id: string;
  slug?: string;
  title: string;
  excerpt: string;
  image?: string;
  video?: string;
  type?: "video" | "image";
};

function getOriginFromHeaders(): string {
  const h = headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function getPosts(): Promise<Post[]> {
  const origin = getOriginFromHeaders();
  const r = await fetch(`${origin}/api/posts?limit=24`, { cache: "no-store" });
  if (!r.ok) return [];
  const d = await r.json();
  return Array.isArray(d?.posts) ? d.posts : [];
}

export default async function PostsPage() {
  const posts = await getPosts();

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Todos os posts</h1>

      {posts.length === 0 ? (
        <p className="opacity-80">Sem resultados agora.</p>
      ) : (
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <Link
              key={p.id}
              href={`/posts/${p.id}`}
              className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition"
            >
              {/* PREVIEW DA MÍDIA */}
              <div className="relative aspect-video bg-black/20">
                {p.type === "video" && p.video ? (
                  <video
                    src={p.video}
                    preload="metadata"
                    muted
                    playsInline
                    className="w-full h-full object-cover pointer-events-none"
                    poster={p.image || undefined}
                  />
                ) : p.image ? (
                  // Usamos <img> para não depender de next.config.js/domínios remotos
                  <img
                    src={p.image}
                    alt={p.title || "post"}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full grid place-items-center text-xs opacity-60">
                    Sem mídia
                  </div>
                )}

                <span className="absolute left-2 top-2 text-[11px] font-medium px-2 py-0.5 rounded bg-black/60 backdrop-blur group-hover:bg-black/70">
                  {p.type === "video" ? "Vídeo" : "Imagem"}
                </span>
              </div>

              {/* TEXTO */}
              <div className="p-4">
                <h2 className="font-semibold leading-tight line-clamp-2">
                  {p.title || "post"}
                </h2>
                <p className="text-sm opacity-80 mt-2 line-clamp-3">
                  {p.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}