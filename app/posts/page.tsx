export const dynamic = "force-dynamic";
import Link from "next/link";

type PostCard = {
  id: string;
  title: string;
  excerpt?: string;
  image?: string | null;
};

async function getPosts(): Promise<PostCard[]> {
  const base = process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://localhost:3000";
  const r = await fetch(`${base}/api/posts?limit=24`, { cache: "no-store", headers: { accept: "application/json" } });
  if (!r.ok) return [];
  const d = await r.json();
  return Array.isArray(d?.posts) ? d.posts : [];
}

export default async function PostsPage() {
  const posts = await getPosts();

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Todos os posts</h1>

      {posts.length === 0 && (
        <p className="opacity-70">Sem resultados agora.</p>
      )}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {posts.map(p => (
          <Link key={p.id} href={`/posts/${encodeURIComponent(p.id)}`} className="block rounded-xl border border-white/10 hover:border-white/20 p-4 transition">
            {p.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt={p.title} className="mb-3 w-full h-48 object-cover rounded-lg" />
            )}
            <h2 className="font-semibold mb-2">{p.title || "post"}</h2>
            {p.excerpt && <p className="text-sm opacity-80 line-clamp-3">{p.excerpt}</p>}
          </Link>
        ))}
      </div>
    </main>
  );
}