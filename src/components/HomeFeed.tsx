"use client";

import { useEffect, useRef, useState } from "react";

type IgItem = {
  id: string;
  media_url: string;
  permalink: string;
  caption?: string | null;
  media_type?: string;
  timestamp?: string | null;
};

// util simples de fetch com fallback
async function loadPage(limit = 6, cursor?: string) {
  const qs = new URLSearchParams();
  qs.set("limit", String(limit));
  if (cursor) qs.set("cursor", cursor);
  const res = await fetch(`/api/instagram?${qs.toString()}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Falha ao carregar feed");
  return res.json() as Promise<{ items: IgItem[]; nextCursor?: string | null; source: string }>;
}

export default function HomeFeed() {
  const [items, setItems] = useState<IgItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // primeira página
    (async () => {
      try {
        setLoading(true);
        const data = await loadPage(6);
        setItems(data.items || []);
        setCursor(data.nextCursor ?? null);
        if (!data.nextCursor || (data.items || []).length === 0) setDone(true);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // infinite scroll
  useEffect(() => {
    if (!sentinelRef.current || done || loading) return;
    const el = sentinelRef.current;
    const io = new IntersectionObserver(async (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        try {
          if (cursor && !loading) {
            setLoading(true);
            const data = await loadPage(6, cursor);
            setItems((prev) => [...prev, ...(data.items || [])]);
            setCursor(data.nextCursor ?? null);
            if (!data.nextCursor || (data.items || []).length === 0) setDone(true);
          } else {
            setDone(true);
          }
        } finally {
          setLoading(false);
        }
      }
    }, { rootMargin: "800px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [cursor, done, loading]);

  return (
    <div className="w-full">
      {/* lista vertical cheia (estilo TikTok simplificado) */}
      <div className="mx-auto max-w-3xl space-y-6 px-4">
        {items.map((it) => (
          <article key={it.id} className="rounded-2xl overflow-hidden border border-white/10 bg-black/30 shadow">
            <a href={it.permalink} target="_blank" rel="noreferrer" className="block">
              {/* Usamos <img> nativo para evitar travas de domínio no Next/Image */}
              <img
                src={it.media_url || "/brand/logo-circle.png"}
                alt={it.caption || "VR Abandonada — post"}
                className="w-full h-[70vh] object-contain bg-black"
                loading="lazy"
              />
            </a>
            {it.caption ? (
              <div className="p-3 text-sm text-gray-300 line-clamp-2">{it.caption}</div>
            ) : null}
          </article>
        ))}

        {!done && (
          <div ref={sentinelRef} className="h-12 w-full flex items-center justify-center">
            {loading ? <span className="text-sm text-gray-400">carregando…</span> : null}
          </div>
        )}

        {items.length === 0 && !loading && (
          <div className="text-center text-sm text-gray-400">Sem posts no momento.</div>
        )}
      </div>
    </div>
  );
}