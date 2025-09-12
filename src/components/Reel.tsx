"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

type ReelItem = {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;        // para VIDEO: url do mp4; para IMAGE: url da imagem
  thumbnail_url?: string;   // opcional (vídeo)
  username?: string;
  timestamp?: string | null;
};

export default function Reel({ item }: { item: ReelItem }) {
  const ref = useRef<HTMLVideoElement | null>(null);

  // pause/play baseado em visibilidade
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!el) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.7) {
          el.muted = true; // começa mudo
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: [0, 0.7, 1] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const date =
    item.timestamp ? new Date(item.timestamp).toLocaleDateString("pt-BR") : "";

  return (
    <section className="snap-start h-[100svh] w-full flex items-center justify-center" data-snap>
      <article className="relative h-[92svh] w-[min(480px,92vw)] rounded-2xl overflow-hidden border border-neutral-800 bg-black shadow-xl">
        {/* Mídia */}
        {item.media_type === "VIDEO" ? (
          <video
            ref={ref}
            src={item.media_url}
            poster={item.thumbnail_url || "/favicon.ico"}
            className="h-full w-full object-cover"
            playsInline
            controls={false}
            preload="metadata"
            loop
            muted
          />
        ) : (
          <Image
            src={item.media_url}
            alt={item.caption || "Post"}
            fill
            className="object-cover"
            sizes="(max-width: 480px) 92vw, 480px"
            priority={false}
          />
        )}

        {/* Overlay info */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 to-transparent text-white">
          <p className="text-xs opacity-80 mb-1">
            @{item.username || "vrabandonada"} • {date}
          </p>
          <h2 className="text-base font-semibold line-clamp-2">
            {item.caption || "Post VR Abandonada"}
          </h2>
          <div className="pointer-events-auto mt-3 flex gap-2">
            <Link
              className="px-3 py-1.5 rounded-md bg-white text-black text-sm hover:opacity-90"
              href={`/posts/${item.id}`}
              prefetch
            >
              Abrir
            </Link>
            <a
              className="px-3 py-1.5 rounded-md bg-white/20 text-white text-sm hover:bg-white/30"
              href={`https://instagram.com/vrabandonada`}
              target="_blank"
              rel="noreferrer"
            >
              Instagram
            </a>
          </div>
        </div>
      </article>
    </section>
  );
}
