import PostCard, { type Post } from "@/components/PostCard";

async function getPosts(): Promise<Post[]> {
  // usa a própria API do site (proxy de /api/instagram), sem cache
  const base =
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000";
  const res = await fetch(`${base}/api/posts?limit=6`, { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json();
  const arr = Array.isArray(data?.posts) ? data.posts : data?.items || [];
  return arr as Post[];
}

export default async function HomePostsSection() {
  const posts = await getPosts();

  return (
    <section className="mt-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-white">Posts recentes</h2>
        <a
          href="/posts"
          className="rounded-lg bg-white/5 px-3 py-2 text-sm text-white/80 ring-1 ring-white/10 hover:bg-white/10"
        >
          Ver todos
        </a>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl bg-white/5 p-6 text-white/60 ring-1 ring-white/10">
          Sem resultados agora.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </section>
  );
}