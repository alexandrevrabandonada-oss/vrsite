"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Reel from "@/src/components/Reel";

type IGItem = {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  username?: string;
  timestamp?: string | null;
};

type IGResp = {
  ok: boolean;
  source: "api" | "file";
  items: IGItem[];
  next_cursor?: string | null;
  error?: string;
};

export default function ReelsClient() {
  const [items, setItems] = useState<IGItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [end, setEnd] = useState(false);

  const load = useCallback(async () => {
    if (loading || end) return;
    setLoading(true);
    try {
      const url = new URL("/api/posts", window.location.origin);
      url.searchParams.set("limit", "6");
      if (cursor) url.searchParams.set("cursor", cursor);
      const res = await fetch(url.toString(), { cache: "no-store" });
      const data: IGResp = await res.json();
      if (data?.items?.length) {
        setItems((prev) => [...prev, ...data.items]);
        setCursor(data.next_cursor || null);
        if (!data.next_cursor) setEnd(true);
      } else {
        setEnd(true);
      }
    } catch {
      setEnd(true);
    } finally {
      setLoading(false);
    }
  }, [cursor, loading, end]);

  // primeira carga
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  // infinite scroll sentinela
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const s = sentinelRef.current;
    if (!s) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) load();
      },
      { rootMargin: "1200px 0px 1200px 0px" }
    );
    io.observe(s);
    return () => io.disconnect();
  }, [load]);

  // navegaÃ§Ã£o por teclado
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const snaps = Array.from(document.querySelectorAll<HTMLElement>("[data-snap]"));
      if (!snaps.length) return;
      const y = window.scrollY;
      let idx = 0;
      // encontra o snap mais prÃ³ximo do topo
      let min = Infinity;
      snaps.forEach((el, i) => {
        const d = Math.abs(el.getBoundingClientRect().top);
        if (d < min) { min = d; idx = i; }
      });
      const go = (i: number) =>
        snaps[i]?.scrollIntoView({ behavior: "smooth", block: "start" });

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        go(Math.min(idx + 1, snaps.length - 1));
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        go(Math.max(idx - 1, 0));
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <main className="min-h-[100svh]">
      <header className="mx-auto max-w-5xl px-4 pt-6 pb-2">
        <h1 className="text-2xl font-bold">Ao vivo â€” VR Abandonada</h1>
        <p className="text-sm text-neutral-400">
          Role para ver mais. Fonte: Instagram Graph â†’ fallback em arquivo.
        </p>
      </header>

      <div
        className="snap-y snap-mandatory overflow-y-auto"
        style={{ height: "calc(100svh - 92px)" }}
      >
        <div className="w-full">
          {items.map((it) => (
            <Reel key={it.id} item={it} />
          ))}
          {!end && <div ref={sentinelRef} className="h-24" />}
        </div>

        {loading && (
          <div className="h-20 flex items-center justify-center text-neutral-400">
            carregandoâ€¦
          </div>
        )}
        {end && (
          <div className="h-20 flex items-center justify-center text-neutral-500">
            acabou
          </div>
        )}
      </div>
    </main>
  );
}

