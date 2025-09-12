import type { Metadata } from "next";
import { getBaseUrl } from "@/src/lib/http";

export const metadata: Metadata = {
  title: "Posts • VR Abandonada",
  description: "Feed de publicações atualizado direto do Instagram.",
  openGraph: {
    title: "Posts • VR Abandonada",
    description: "Feed de publicações atualizado direto do Instagram.",
    url: "/posts",
    type: "website"
  },
  alternates: { canonical: "/posts" }
};

type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp?: string;
};
type ApiResponse = { items: IGItem[] };

async function getFirstBatch(): Promise<IGItem[]> {
  const base = getBaseUrl();
  try {
    const res = await fetch(`${base}/api/instagram?limit=12`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = (await res.json()) as ApiResponse;
    return Array.isArray(data?.items) ? data.items : [];
  } catch { return []; }
}

export default async function PostsLayout({ children }: { children: React.ReactNode }) {
  const base = getBaseUrl();
  const items = await getFirstBatch();
  const itemList = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Posts • VR Abandonada",
    url: `${base}/posts`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((it, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${base}/posts/${it.id}`,
        name: (it.caption || "Post").slice(0, 110)
      }))
    }
  };

  return (
    <>
      {children}
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
    </>
  );
}