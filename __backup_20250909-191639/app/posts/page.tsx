type IGItem = {
  id: string;
  caption?: string | null;
  username?: string | null;
  media_type?: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url?: string | null;
  thumbnail_url?: string | null;
  permalink?: string | null;
  timestamp?: string | null;
};

async function fetchList(limit = 12): Promise<IGItem[]> {
  const base = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  try {
    const res = await fetch(${base}/api/instagram?limit=, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.items) ? data.items : [];
  } catch {
    return [];
  }
}

function firstSentence(text?: string | null) {
  if (!text) return '';
  const t = text.trim();
  const cut = t.split(/(?<=[\.!\?])\s+/)[0];
  return cut || t;
}

export default async function PostsPage() {
  const items = await fetchList(12);

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Feed VR Abandonada</h1>
      <p className="text-neutral-400 mb-6">Rola pra ver mais. Fonte automática: Instagram Graph → fallback em arquivo.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {items.map((post) => {
          const title = firstSentence(post.caption) || 'VR Abandonada — post';
          const img = post.media_type === 'VIDEO' ? (post.thumbnail_url || post.media_url) : post.media_url;

          return (
            <a key={post.id} href={/post/} className="block rounded-xl border border-neutral-800 bg-neutral-900/60 shadow overflow-hidden hover:brightness-110 transition">
              {img ? (
                <img src={img} alt={title} className="w-full aspect-[4/5] object-cover" loading="eager" />
              ) : (
                <div className="w-full aspect-[4/5] bg-neutral-800" />
              )}
              <div className="p-3">
                <p className="text-sm line-clamp-2">{title}</p>
                <p className="text-xs text-neutral-400 mt-1">@{post.username ?? 'vrabandonada'}</p>
              </div>
            </a>
          );
        })}
        {items.length === 0 && (
          <p className="text-neutral-400">Nenhum item carregado.</p>
        )}
      </div>
    </main>
  );
}
