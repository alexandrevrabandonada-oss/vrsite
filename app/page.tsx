import Link from "next/link";
import { headers } from "next/headers";

type Post = {
  id: string;
  title: string;
  excerpt: string;
  image?: string;
  type?: "video" | "image";
};

function originFromHeaders() {
  const h = headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function getRecent(): Promise<Post[]> {
  const origin = originFromHeaders();
  const r = await fetch(`${origin}/api/posts?limit=6`, { cache: "no-store" });
  if (!r.ok) return [];
  const d = await r.json();
  return Array.isArray(d?.posts) ? d.posts : [];
}

export default async function HomePage() {
  const posts = await getRecent();

  return (
    <main className="container mx-auto px-4 py-8">
      {/* HERO – estático, sem tocar em APIs */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 mb-10">
        <div
          className="absolute inset-0 bg-[url('/hero.jpg')] bg-cover bg-center opacity-25"
          aria-hidden
        />
        <div className="relative p-8 sm:p-12">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Volta Redonda <span className="text-orange-400">Abandonada</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base sm:text-lg opacity-90">
            Denuncie, compartilhe evidências e acompanhe ações para uma cidade mais justa.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/denunciar" className="rounded-xl bg-orange-500/90 hover:bg-orange-500 text-black font-semibold px-4 py-2">Denunciar</Link>
            <Link href="/artigos" className="rounded-xl border border-white/20 hover:border-white/40 px-4 py-2">Artigos</Link>
            <Link href="/posts" className="rounded-xl border border-white/20 hover:border-white/40 px-4 py-2">Ver posts</Link>
          </div>
        </div>
      </section>

      <section className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Posts recentes</h2>
        <Link href="/posts" className="text-sm underline opacity-90">Ver todos</Link>
      </section>

      {posts.length === 0 ? (
        <p className="opacity-80">Sem resultados agora.</p>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <Link
              key={p.id}
              href={`/posts/${p.id}`}
              className="block rounded-xl border border-white/10 hover:border-white/20 transition overflow-hidden"
            >
              <div className="relative aspect-video w-full bg-white/5">
                {p.image ? (
                  <img
                    src={p.image}
                    alt={p.title}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : null}
                <div className="absolute left-2 top-2 text-xs px-2 py-1 rounded bg-black/60">
                  {p.type === "video" ? "Vídeo" : "Imagem"}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold line-clamp-2">{p.title || "post"}</h3>
                <p className="text-sm opacity-80 line-clamp-3 mt-1">{p.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}