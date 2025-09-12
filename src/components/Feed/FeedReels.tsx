"use client";
import * as React from "react";
import VideoCard from "./VideoCard";

export type FeedPost = {
  id: string;
  kind: "image" | "video" | "carousel";
  src: string;
  thumb?: string;
  title?: string;
  date?: string;
};

type Props = { posts: FeedPost[] };

export default function FeedReels({ posts }: Props) {
  const autoplay = (process.env.NEXT_PUBLIC_FEED_REELS_AUTOPLAY ?? process.env.FEED_REELS_AUTOPLAY) !== "false";

  return (
    <div className="h-[100dvh] w-full overflow-y-auto snap-y snap-mandatory bg-black">
      {posts.map((p, i) => (
        <VideoCard
          key={p.id || i}
          kind={p.kind}
          src={p.src}
          thumb={p.thumb}
          title={p.title}
          index={i}
          autoplay={autoplay}
        />
      ))}
      {posts.length === 0 ? (
        <div className="h-[100dvh] w-full flex items-center justify-center text-white/80">
          Sem posts para exibir.
        </div>
      ) : null}
    </div>
  );
}