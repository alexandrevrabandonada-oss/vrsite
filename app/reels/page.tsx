export const dynamic = 'force-dynamic';
import { getBaseUrl } from "@/src/lib/http";

type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
};

async function fetchIG(limit = 20): Promise<IGItem[]> {
  const base = getBaseUrl?.() || process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const url = new URL(`${base}/api/posts?limit=6`);
  url.searchParams.set("limit", String(limit));
  const res = await fetch(url.toString(), { next: { revalidate: 60 } });
  if (!res.ok) return [];
  const data = await res.json();
  const items: IGItem[] = Array.isArray(data?.items) ? data.items : [];

  // Prioriza VIDEO; se poucos vídeos, mantém imagens também
  const videos = items.filter(i => i.media_type === "VIDEO");
  if (videos.length >= 5) return videos;
  return items;
}

export const metadata = {
  title: "Reels",
  description: "Navegação vertical com autoplay estilo TikTok.",
};

export default async function ReelsPage(){
  const items = await fetchIG(20);

  // JSON-LD básico da coleção
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Reels",
    "hasPart": items.map(i => ({
      "@type": i.media_type === "VIDEO" ? "VideoObject" : "ImageObject",
      "name": i.caption || "Reel",
      "url": `/posts/${i.id}`
    }))
  };

  // Importação dinâmica só no client (evita "use client" aqui)
  const ReelsPlayer = (await import("@/src/components/ReelsPlayer")).default;

  return (
    <main className="mx-auto max-w-[480px] sm:max-w-[640px]">
      {/* conteudo full-screen fica dentro do player */}
      {/* @ts-expect-error Async Server Component interop */}
      <ReelsPlayer items={items} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
