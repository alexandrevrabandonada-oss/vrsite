"use client";

import * as React from "react";

type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp?: string;
};

export default function ReelsClient({ items }: { items: IGItem[] }) {
  const refs = React.useRef<Record<string, HTMLVideoElement | null>>({});

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const el = e.target as HTMLVideoElement;
          if (el.tagName !== "VIDEO") return;
          if (e.isIntersecting && e.intersectionRatio >= 0.6) {
            el.play().catch(() => {});
          } else {
            el.pause();
          }
        });
      },
      { threshold: [0, 0.6, 1] }
    );

    Object.values(refs.current).forEach((v) => v && observer.observe(v));
    return () => observer.disconnect();
  }, [items]);

  return (
    <div className="min-h-[100svh] w-full">
      {items.map((it) => (
        <section
          key={it.id}
          className="h-[100svh] w-full flex items-center justify-center snap-start"
        >
          <article className="w-full h-full max-w-[480px] mx-auto flex items-center justify-center">
            {it.media_type === "VIDEO" ? (
              <video
                ref={(v) => (refs.current[it.id] = v)}
                src={it.media_url}
                className="h-full w-auto rounded-xl"
                playsInline
                muted
                loop
                controls={false}
                preload="metadata"
              />
            ) : (
              <img
                src={it.media_url}
                alt={it.caption || "Post"}
                className="h-full w-auto object-contain rounded-xl"
                loading="lazy"
              />
            )}
          </article>
        </section>
      ))}
    </div>
  );
}