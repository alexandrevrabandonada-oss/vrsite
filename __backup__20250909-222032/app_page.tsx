import Link from "next/link";
import { getBaseUrl } from "@/src/lib/http";

type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp?: string;
};

async function fetchFeed(limit = 12): Promise<IGItem[]> {
  const base = getBaseUrl();
  try {
    const res = await fetch(`${base}/api/instagram?limit=${limit}`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.items) ? data.items : [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const items = await fetchFeed(12);

  return (
    <main className="max-w-6xl mx-auto p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">VR Abandonada</h1>
        <p className="text-sm text-gray-500">Feed do Instagram • atualização em tempo real</p>
      </header>

      {items.length === 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-lg bg-neutral-200/10 animate-pulse" />
          ))}
          <p className="col-span-full text-sm text-gray-500">
            Não consegui carregar o feed agora. Tente novamente em instantes.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {items.map((it) => {
            const img = it.media_type === "VIDEO" ? (it.thumbnail_url || it.media_url) : it.media_url;
            return (
              <Link
                key={it.id}
                href={`/posts/${it.id}`}
                className="group block focus:outline-none"
              >
                <div className="relative aspect-square overflow-hidden rounded-lg border border-neutral-800 bg-black">
                  <img
                    src={img}
                    alt={it.caption || "Post"}
                    className="h-full w-full object-cover group-hover:opacity-90 transition"
                    loading="lazy"
                  />
                  {it.media_type === "VIDEO" && (
                    <span className="absolute bottom-2 right-2 text-xs bg-black/70 px-2 py-0.5 rounded">
                      vídeo
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}