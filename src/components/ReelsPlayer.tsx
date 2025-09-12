"use client";
import * as React from "react";

export type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
};

type Props = { items: IGItem[] };

export default function ReelsPlayer({ items }: Props) {
  const [index, setIndex] = React.useState(0);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const videoRefs = React.useRef<(HTMLVideoElement | null)[]>([]);
  const touchStartY = React.useRef<number | null>(null);

  // play/pause por visibilidade
  React.useEffect(() => {
    const nodes = videoRefs.current.filter(Boolean) as HTMLVideoElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) {
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { root: containerRef.current, threshold: 0.6 }
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [items]);

  // teclado (↑/↓, PgUp/PgDn, Space)
  React.useEffect(() => {
    function onKey(e: KeyboardEvent){
      if (["ArrowDown","PageDown"].includes(e.key)) { e.preventDefault(); go(1); }
      if (["ArrowUp","PageUp"].includes(e.key))     { e.preventDefault(); go(-1); }
      if (e.code === "Space") {
        e.preventDefault();
        const v = videoRefs.current[index];
        if (v) v.paused ? v.play().catch(()=>{}) : v.pause();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index]);

  // swipe touch
  function onTouchStart(e: React.TouchEvent){
    touchStartY.current = e.touches[0].clientY;
  }
  function onTouchEnd(e: React.TouchEvent){
    const s = touchStartY.current;
    if (s == null) return;
    const dy = e.changedTouches[0].clientY - s;
    if (Math.abs(dy) > 50) go(dy > 0 ? -1 : 1);
    touchStartY.current = null;
  }

  function go(delta: number){
    setIndex((i) => {
      const next = Math.max(0, Math.min(items.length - 1, i + delta));
      return next;
    });
  }

  // pre-carrega próximo VIDEO
  React.useEffect(() => {
    const next = items[index + 1];
    if (next && next.media_type === "VIDEO") {
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.as = "video";
      link.href = next.media_url;
      document.head.appendChild(link);
      return () => { document.head.removeChild(link); };
    }
  }, [index, items]);

  // métrica (stub local)
  React.useEffect(() => {
    const item = items[index];
    if (item) {
      console.debug("[metric] reel_impression", item.id);
    }
  }, [index, items]);

  return (
    <div
      ref={containerRef}
      className="h-[calc(100vh-64px)] sm:h-[calc(100vh-80px)] overflow-hidden bg-black"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className="h-full w-full"
        style={{ scrollSnapType: "y mandatory", overflowY: "scroll" }}
      >
        {items.map((it, i) => {
          const active = i === index;
          const isVideo = it.media_type === "VIDEO";
          const mediaSrc = isVideo ? it.media_url : (it.thumbnail_url || it.media_url);
          return (
            <section
              key={it.id}
              className="h-[calc(100vh-64px)] sm:h-[calc(100vh-80px)] w-full relative scroll-snap-align-start"
            >
              {isVideo ? (
                <video
                  ref={(el) => (videoRefs.current[i] = el)}
                  src={mediaSrc}
                  className="h-full w-full object-cover"
                  playsInline
                  muted
                  loop
                  preload="metadata"
                  controls={false}
                />
              ) : (
                <img src={mediaSrc} alt={it.caption || "Reel"} className="h-full w-full object-cover" />
              )}

              {/* overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent text-white">
                <p className="text-sm opacity-90 line-clamp-3 whitespace-pre-line">
                  {it.caption || "Sem legenda"}
                </p>
                <div className="mt-3 flex gap-2">
                  <a
                    href={`/posts/${it.id}`}
                    className="px-3 py-1.5 rounded-md bg-white text-black text-sm"
                  >
                    Abrir post
                  </a>
                  <button
                    className="px-3 py-1.5 rounded-md border border-white/50 text-sm"
                    onClick={async () => {
                      const url = `${location.origin}/posts/${it.id}`;
                      const text = it.caption || "VR Abandonada";
                      try {
                        if (navigator.share) {
                          await navigator.share({ url, text, title: "VR Abandonada" });
                        } else {
                          await navigator.clipboard.writeText(url);
                          alert("Link copiado!");
                        }
                      } catch {}
                    }}
                  >
                    Compartilhar
                  </button>
                </div>
              </div>

              {/* progress (apenas no ativo e se for video) */}
              {active && isVideo && (
                <ProgressBar elRef={() => videoRefs.current[i]} />
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

// barra de progresso sincronizada
function ProgressBar({ elRef }: { elRef: () => HTMLVideoElement | null }) {
  const [p, setP] = React.useState(0);
  React.useEffect(() => {
    const v = elRef();
    if (!v) return;
    function onTime(){ if (v.duration > 0) setP((v.currentTime / v.duration) * 100); }
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("seeked", onTime);
    v.addEventListener("loadedmetadata", onTime);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("seeked", onTime);
      v.removeEventListener("loadedmetadata", onTime);
    };
  }, [elRef]);
  return (
    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
      <div className="h-full bg-white" style={{ width: `${p}%` }} />
    </div>
  );
}