"use client";

import { useEffect, useRef, useState } from "react";

type IGItem = {
  id: string;
  media_type: string;
  media_url: string;
  thumbnail_url?: string;
  permalink: string;
  caption?: string;
  timestamp?: string | null;
  username?: string;
};

type ApiRes = {
  items: IGItem[];
  nextCursor?: string | null;
  source: "graph" | "file";
  error?: string;
};

export default function InstaReelFeed({ initialLimit = 6 }: { initialLimit?: number }) {
  const [items, setItems] = useState<IGItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function fetchMore() {
    if (loading || finished) return;
    setLoading(true);
    setError(null);

    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;

    try {
      const url = `/api/posts?limit=6?limit=${initialLimit}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
      const res = await fetch(url, { signal: ac.signal, cache: "no-store" });
      const data: ApiRes = await res.json();

      if (data.error) {
        setError("API error");
      }

      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const fresh = (data.items || []).filter((it) => !seen.has(it.id));
        return [...prev, ...fresh];
      });

      if (!data.nextCursor || (data.items || []).length === 0) {
        setFinished(true);
      }
      setCursor(data.nextCursor || null);
    } catch (e) {
      if ((e as any).name !== "AbortError") {
        setError("Falha ao carregar.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMore();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !loading && !finished) {
          fetchMore();
        }
      },
      { root: null, rootMargin: "300px", threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loading, finished]);

  return (
    <section>
      {error && <p className="text-red-500 mb-2">{error}</p>}

      <div
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
        aria-live="polite"
      >
        {items.map((it) => (
          <article key={it.id} className="rounded-xl border border-white/10 overflow-hidden bg-white/5">
            <div className="aspect-[1/1] w-full overflow-hidden flex items-center justify-center">
              {it.media_type === "VIDEO" ? (
                <video
                  src={it.media_url}
                  poster={it.thumbnail_url || undefined}
                  controls
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={it.media_url}
                  alt={it.caption || "post"}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="px-3 py-2 text-xs opacity-80">
              {it.username ? `@${it.username}` : ""} {it.caption ? " — " + it.caption : ""}
            </div>
          </article>
        ))}
      </div>

      {!finished && (
        <div ref={sentinelRef} className="py-10 text-center text-sm opacity-70">
          {loading ? "Carregando..." : "Rolando…"}
        </div>
      )}

      {finished && (
        <div className="py-10 text-center text-sm opacity-70">acabou</div>
      )}
    </section>
  );
}

