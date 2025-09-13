"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FeedCard, { FeedItem } from "./FeedCard";

type ApiResp = { ok: boolean; source: "graph" | "file"; items: FeedItem[] };
const PAGE = 9;

export default function FeedGrid({ initialLimit = PAGE }: { initialLimit?: number }) {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const inflight = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    if (loading || done || inflight.current) return;
    inflight.current = true;
    setLoading(true);
    try {
      const limit = page === 1 ? initialLimit : PAGE;
      const res = await fetch(`/api/posts?limit=6?limit=${limit}`, { cache: "no-store" });
      const data = (await res.json()) as ApiResp;
      if (!data?.items?.length) {
        setDone(true);
      } else {
        setItems((prev) => [...prev, ...data.items]);
        setPage((p) => p + 1);
      }
    } catch {
      setDone(true);
    } finally {
      setLoading(false);
      inflight.current = false;
    }
  }, [page, loading, done, initialLimit]);

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || done) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && load()),
      { rootMargin: "400px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [load, done]);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => <FeedCard key={it.id} item={it} />)}
      </div>

      {!done && (
        <div ref={sentinelRef} className="py-8 text-center text-sm text-white/60">
          {loading ? "carregando…" : "role para ver mais"}
        </div>
      )}

      {done && items.length === 0 && (
        <div className="py-8 text-center text-sm text-red-300">Nenhum post disponível.</div>
      )}
      {done && items.length > 0 && (
        <div className="py-8 text-center text-xs text-white/40">acabou</div>
      )}
    </>
  );
}

