// src/components/ReelsFeed.tsx
"use client";

import * as React from "react";
import Link from "next/link";

type IGItem = {
  id: string;
  media_type: "VIDEO" | "IMAGE" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  permalink: string;
  caption?: string;
  timestamp?: string;
  username?: string;
};

type Props = {
  items: IGItem[];
};

export default function ReelsFeed({ items }: Props) {
  const refs = React.useRef<Map<string, HTMLVideoElement>>(new Map());
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [muted, setMuted] = React.useState(true);

  React.useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const target = entry.target as HTMLVideoElement;
          if (!target) return;
          if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
            refs.current.forEach((v) => { if (v !== target) v.pause(); });
            target.play().catch(() => {});
          } else {
            target.pause();
          }
        });
      },
      { threshold: [0, 0.25, 0.6, 1] }
    );

    refs.current.forEach((v) => io.observe(v));
    return () => { io.disconnect(); };
  }, [items]);

  const setVideoRef = (id: string) => (el: HTMLVideoElement | null) => {
    if (!el) { refs.current.delete(id); return; }
    refs.current.set(id, el);
  };

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const c = containerRef.current;
      if (!c) return;
      if (e.key === "ArrowDown") {
        c.scrollBy({ top: window.innerHeight, behavior: "smooth" });
      } else if (e.key === "ArrowUp") {
        c.scrollBy({ top: -window.innerHeight, behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div ref={containerRef} className="pb-20">
      {items?.length ? (
        items.map((it) => {
          const isVideo = it.media_type === "VIDEO";
          const poster = it.thumbnail_url || it.media_url;
          const caption = it.caption || "";
          const title = caption.split("\n").map((s) => s.trim()).filter(Boolean)[0] || "Post";

          return (
            <article key={it.id} className="snap-start h-[calc(100vh-72px)] flex items-center justify-center px-3 relative">
              <div className="relative w-full h-full rounded-2xl overflow-hidden bg-black">
                {isVideo ? (
                  <video
                    ref={setVideoRef(it.id)}
                    className="w-full h-full object-contain bg-black"
                    src={it.media_url}
                    poster={poster}
                    playsInline
                    loop
                    muted={muted}
                    preload="metadata"
                    controls={false}
                  />
                ) : (
                  <img className="w-full h-full object-contain bg-black" src={it.media_url} alt={title} loading="lazy" />
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/20 to-transparent">
                  <h2 className="text-lg font-semibold line-clamp-2">{title}</h2>
                  <p className="text-sm text-neutral-300 line-clamp-3 mt-1">{caption}</p>
                </div>

                <div className="absolute right-3 bottom-24 flex flex-col gap-3">
                  <button
                    onClick={() => setMuted((m) => !m)}
                    className="btn !px-3 !py-2 rounded-full bg-white/10 backdrop-blur border border-white/20"
                    title={muted ? "Ativar som" : "Mutar"}
                  >
                    {muted ? "🔇" : "🔊"}
                  </button>

                  <Link
                    href={it.permalink || "#"}
                    target="_blank"
                    className="btn !px-3 !py-2 rounded-full bg-white/10 backdrop-blur border border-white/20"
                    title="Ver no Instagram"
                  >
                    🔗
                  </Link>
                </div>
              </div>
            </article>
          );
        })
      ) : (
        <div className="h-[60vh] grid place-items-center text-sm text-neutral-400">
          Nenhum post encontrado. Tente novamente mais tarde.
        </div>
      )}
    </div>
  );
}
