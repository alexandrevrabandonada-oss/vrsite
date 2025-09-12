"use client";
import * as React from "react";

type Props = {
  kind: "image" | "video" | "carousel";
  src: string;
  thumb?: string;
  title?: string;
  index: number;
  autoplay?: boolean;
};

export default function VideoCard({ kind, src, thumb, title = "", index, autoplay = true }: Props) {
  const ref = React.useRef<HTMLVideoElement | null>(null);
  const [isInView, setInView] = React.useState(false);

  React.useEffect(() => {
    if (kind !== "video") return;
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        const v = entries[0]?.isIntersecting ?? false;
        setInView(v);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [kind]);

  React.useEffect(() => {
    if (kind !== "video") return;
    const el = ref.current;
    if (!el) return;
    if (!autoplay) return;

    // Play/pause seguro (muted + playsInline)
    const run = async () => {
      try {
        if (isInView) {
          await el.play().catch(()=>{});
        } else {
          el.pause();
          el.currentTime = 0;
        }
      } catch {}
    };
    run();
  }, [isInView, autoplay, kind]);

  return (
    <article className="snap-start h-[100dvh] w-full flex items-center justify-center bg-black">
      <div className="relative h-full w-full max-w-screen-sm">
        {kind === "video" ? (
          <video
            ref={ref}
            src={src}
            poster={thumb}
            className="h-full w-full object-contain"
            muted
            playsInline
            controls={false}
            preload="metadata"
          />
        ) : (
          <img
            src={src}
            alt={title || `post ${index}`}
            className="h-full w-full object-contain"
            loading="lazy"
          />
        )}
        {title ? (
          <div className="absolute bottom-4 left-4 right-4 bg-black/60 text-white text-sm p-3 rounded">
            {title}
          </div>
        ) : null}
      </div>
    </article>
  );
}