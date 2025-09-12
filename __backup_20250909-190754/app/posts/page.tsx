import Link from "next/link";

type IGItem = {
  id: string;
  caption?: string | null;
  media_url?: string | null;
  thumbnail_url?: string | null;
  media_type?: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  username?: string | null;
  timestamp?: string | null;
};

async function getItems(limit = 12): Promise<IGItem[]> {
  const base = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const res = await fetch(`${base}/api/instagram?limit=${limit}`, { next: { revalidate: 60 } });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data?.items) ? data.items : [];
}

export default async function PostsPage() {
  const items = await getItems(12);
  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">Feed VR Abandonada</h1>
      <p className="text-sm opacity-70 mb-6">Fonte automática: Instagram Graph — fallback em arquivo.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((post) => (
          <Link key={post.id} href={`/post/${post.id}`} className="block rounded-lg border border-white/10 overflow-hidden hover:border-white/30 transition">
            <div className="aspect-[9/16] bg-black/30 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={post.caption || "post"}
                src={post.thumbnail_url || post.media_url || "/favicon.ico"}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-2 text-sm line-clamp-2">{post.caption}</div>
          </Link>
        ))}
        {items.length === 0 && <p>Nenhum post encontrado.</p>}
      </div>
    </main>
  );
}