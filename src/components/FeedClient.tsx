"use client";

import * as React from "react";
import PostCard from "./PostCard";

type ApiResp = {
  ok?: boolean;
  data?: {
    items?: any[];
    paging?: { next?: string; cursors?: { after?: string } };
  };
  error?: string;
};

export default function FeedClient() {
  const [items, setItems] = React.useState<any[]>([]);
  const [after, setAfter] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const sentryRef = React.useRef<HTMLDivElement | null>(null);

  async function fetchPage(cursor?: string | null) {
    if (loading || done) return;
    setLoading(true);
    try {
      const url = cursor ? `/api/posts?limit=6?after=${encodeURIComponent(cursor)}` : `/api/posts?limit=6`;
      const res = await fetch(url, { cache: "no-store" });
      const j: ApiResp = await res.json().catch(() => ({} as any));

      const newItems = j?.data?.items || [];
      setItems((prev) => [...prev, ...newItems]);

      const nextCursor = j?.data?.paging?.cursors?.after || null;
      setAfter(nextCursor);

      if (!nextCursor || newItems.length === 0) setDone(true);
    } catch {
      setDone(true);
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    fetchPage(null);
  }, []);

  React.useEffect(() => {
    if (!sentryRef.current) return;
    const el = sentryRef.current;

    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        fetchPage(after);
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [sentryRef.current, after]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <header className="mb-4">
        <h1 className="text-2xl sm:text-3xl font-bold">VR Abandonada</h1>
        <p className="text-white/70">
          Feed ao vivo com posts e denúncias — role para ver mais.
        </p>
      </header>

      {items.length === 0 && loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-64 rounded-xl bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : null}

      {items.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((p) => (
            <PostCard key={p.id || Math.random()} post={p} />
          ))}
        </div>
      ) : null}

      <div ref={sentryRef} className="h-12 grid place-items-center">
        {done ? (
          <span className="text-sm text-white/60">Fim por enquanto</span>
        ) : loading ? (
          <span className="text-sm text-white/60">Carregando…</span>
        ) : null}
      </div>
    </div>
  );
}

