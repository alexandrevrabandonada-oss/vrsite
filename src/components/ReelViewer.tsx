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

export default function ReelViewer({ items }: { items: IGItem[] }) {
  const [idx, setIdx] = React.useState(0);
  const cur = items[idx];

  // navegação por teclado
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown") setIdx(i => Math.min(i + 1, items.length - 1));
      if (e.key === "ArrowUp") setIdx(i => Math.max(i - 1, 0));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items.length]);

  // navegação pela roda do mouse (throttle simples)
  const wheelLock = React.useRef(false);
  function onWheel(e: React.WheelEvent) {
    if (wheelLock.current) return;
    wheelLock.current = true;
    setTimeout(() => (wheelLock.current = false), 250);
    if (e.deltaY > 0) setIdx(i => Math.min(i + 1, items.length - 1));
    else if (e.deltaY < 0) setIdx(i => Math.max(i - 1, 0));
  }

  // swipe touch
  const touchStartY = React.useRef<number | null>(null);
  function onTouchStart(e: React.TouchEvent) {
    touchStartY.current = e.touches[0].clientY;
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartY.current == null) return;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(dy) > 40) {
      if (dy < 0) setIdx(i => Math.min(i + 1, items.length - 1)); // swipe up -> próximo
      else setIdx(i => Math.max(i - 1, 0)); // swipe down -> anterior
    }
    touchStartY.current = null;
  }

  if (!cur) {
    return <p className="text-sm text-gray-400">Nada pra mostrar agora.</p>;
  }

  const isVideo = cur.media_type === "VIDEO";

  return (
    <div className="flex flex-col items-center gap-3" onWheel={onWheel} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="w-full max-w-xl h-[78vh] md:h-[82vh] rounded-2xl overflow-hidden border border-neutral-800 bg-black relative">
        {isVideo ? (
          <video
            key={cur.id}
            src={cur.media_url}
            className="w-full h-full object-contain"
            controls
            autoPlay
            loop
            playsInline
          />
        ) : (
          <img
            key={cur.id}
            src={cur.media_url}
            className="w-full h-full object-contain"
            alt={cur.caption || "Post"}
            loading="lazy"
          />
        )}

        {/* legenda sobreposta */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent text-sm">
          <div className="font-semibold mb-1">VR Abandonada</div>
          <p className="line-clamp-3 whitespace-pre-line opacity-90">{cur.caption}</p>
        </div>

        {/* botões visíveis */}
        <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-2">
          <button
            aria-label="Anterior"
            onClick={() => setIdx(i => Math.max(i - 1, 0))}
            className="text-white/80 hover:text-white text-2xl bg-black/30 rounded-full w-10 h-10 flex items-center justify-center"
          >
            ⟨
          </button>
          <button
            aria-label="Próximo"
            onClick={() => setIdx(i => Math.min(i + 1, items.length - 1))}
            className="text-white/80 hover:text-white text-2xl bg-black/30 rounded-full w-10 h-10 flex items-center justify-center"
          >
            ⟩
          </button>
        </div>
      </div>

      {/* paginador + dica */}
      <div className="flex items-center gap-2">
        {items.map((_, i) => (
          <span
            key={i}
            className={"h-2 w-2 rounded-full " + (i === idx ? "bg-white" : "bg-white/30")}
          />
        ))}
      </div>
      <p className="text-xs text-gray-500">Use ↑ ↓, role o mouse ou arraste (swipe) para navegar.</p>
    </div>
  );
}