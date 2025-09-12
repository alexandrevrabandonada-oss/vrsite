import { Metadata } from "next";
import { toFeedPosts } from "@/src/lib/igAdapter";
import FeedReels from "@/src/components/feed/FeedReels";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

async function getPosts() {
  const res = await fetch(`${BASE_URL}/api/instagram?limit=20`, {
    cache: "no-store",
    // Next já injeta headers de server; suficiente para dev local
  });
  if (!res.ok) {
    // fallback vazio, não quebra a página
    return [];
  }
  const data = await res.json();
  return toFeedPosts(data);
}

export const metadata: Metadata = {
  title: "Reels | VR Abandonada",
  description: "Feed vertical com auto-play estilo TikTok",
  robots: { index: true, follow: true },
  alternates: { canonical: "/reels" },
};

export default async function Page() {
  const posts = await getPosts();

  return (
    <main className="min-h-[100dvh] bg-black">
      {/* topo simples com link voltar */}
      <div className="sticky top-0 z-10 bg-black/80 text-white border-b border-neutral-800 px-4 py-3">
        <div className="max-w-screen-sm mx-auto flex items-center justify-between">
          <h1 className="text-base font-semibold">Reels</h1>
          <a href="/" className="text-sm underline underline-offset-4 hover:opacity-80">← Voltar</a>
        </div>
      </div>

      <div className="max-w-screen-sm mx-auto">
        <FeedReels posts={posts} />
      </div>
    </main>
  );
}