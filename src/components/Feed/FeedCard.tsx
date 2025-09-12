"use client";

import Image from "next/image";
import { useAutoPlayVideo } from "@/src/hooks/useAutoPlayVideo";
import { useState } from "react";

export type FeedItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string | null;
  permalink: string;
  caption?: string | null;
  username?: string | null;
  timestamp?: string | null;
};

export default function FeedCard({ item }: { item: FeedItem }) {
  const [expanded, setExpanded] = useState(false);
  const vref = useAutoPlayVideo<HTMLVideoElement>();

  const short = (txt?: string | null) => {
    if (!txt) return "";
    if (expanded) return txt;
    return txt.length > 140 ? txt.slice(0, 140) + "…" : txt;
  };

  const isVideo = item.media_type === "VIDEO";
  const poster = item.thumbnail_url ?? item.media_url;

  return (
    <article className="rounded-xl border border-white/10 bg-white/5 p-2 md:p-3">
      <a href={item.permalink} target="_blank" rel="noopener noreferrer" className="block">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-black/40">
          {isVideo ? (
            <video
              ref={vref}
              src={item.media_url}
              poster={poster}
              muted
              playsInline
              controls
              className="h-full w-full object-cover"
            />
          ) : (
            <Image
              src={item.media_url}
              alt={item.caption || "post"}
              fill
              sizes="(max-width:768px) 100vw, 33vw"
              className="object-cover"
              unoptimized
            />
          )}
        </div>
      </a>

      <div className="mt-2 text-sm text-white/80">
        <div className="mb-1 text-xs text-white/60">
          @{item.username ?? "vrabandonada"}
        </div>
        <p>
          {short(item.caption)}
          {item.caption && item.caption.length > 140 && (
            <button
              className="ml-2 text-xs text-amber-300 hover:underline"
              onClick={() => setExpanded((s) => !s)}
            >
              {expanded ? "ver menos" : "ver mais"}
            </button>
          )}
        </p>
      </div>
    </article>
  );
}
