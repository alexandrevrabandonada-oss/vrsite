"use client";

import * as React from "react";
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

type ApiResponse = {
  items: IGItem[];
  paging?: { next?: string; cursors?: { after?: string } };
};

function pickTitle(caption?: string) {
  if (!caption) return "Post";
  const firstLine = caption.split(/\r?\n/)[0] || caption;
  return (firstLine || caption).trim().slice(0, 120);
}

export default function InfiniteFeed({
  initialItems,
  initialAfter
}: { initialItems: IGItem[]; initialAfter?: string }) {
  const [items, setItems] = React.useState<IGItem[]>(initialItems || []);
  const [after, setAfter] = React.useState<string | undefined>(initialAfter || undefined);
  const [loading, setLoading] = React.useState(false);
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);

  async function loadMore() {
    if (loading || !after) return;
    setLoading(true);
    try {
      const base = getBaseUrl();
      const url = new URL(`${base}/api/posts?limit=6`);
      url.searchParams.set("limit", "18");
      url.searchParams.set("after", after);
      const res = await fetch(url.toString(), { cache: "no-store" });
      const data: ApiResponse = await res.json();
      const next = Array.isArray(data?.items) ? data.items : [];
      if (next.length) setItems(prev => [...prev, ...next]);
      setAfter(data?.paging?.cursors?.after);
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    if (!sentinelRef.current) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) loadMore();
    }, { rootMargin: "400px 0px" });
    io.observe(sentinelRef.current);
    return () => io.disconnect();
  }, [after, loading]);

  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between">
        <h2 className="text-xl md:text-2xl font-bold">Feed</h2>
        <Link href="/posts" className="text-sm underline underline-offset-2 hover:opacity-80">
          ver tudo
        </Link>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        {items.map((it) => {
          const img = it.media_type === "VIDEO" ? (it.thumbnail_url || it.media_url) : it.media_url;
          return (
            <Link key={it.id} href={`/posts/${it.id}`} className="group block">
              <div className="relative aspect-square overflow-hidden rounded-lg border border-neutral-800 bg-black">
                <img
                  src={img}
                  alt={pickTitle(it.caption)}
                  className="h-full w-full object-cover group-hover:opacity-90 transition"
                  loading="lazy"
                />
                {it.media_type === "VIDEO" && (
                  <span className="absolute bottom-2 right-2 text-xs bg-black/70 px-2 py-0.5 rounded">
                    vídeo
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm line-clamp-2">{pickTitle(it.caption)}</p>
            </Link>
          );
        })}
      </div>

      <div ref={sentinelRef} className="h-10 flex items-center justify-center">
        {loading ? (
          <span className="text-sm text-neutral-400">Carregando…</span>
        ) : after ? (
          <span className="text-sm text-neutral-500">Descendo…</span>
        ) : (
          <span className="text-sm text-neutral-500">Fim ✨</span>
        )}
      </div>
    </section>
  );
}
