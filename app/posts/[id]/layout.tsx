import type { Metadata } from "next";
import { getBaseUrl } from "@/src/lib/http";

type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp?: string;
  username?: string;
};

async function fetchPost(id: string): Promise<IGItem | null> {
  const base = getBaseUrl();
  try {
    const res = await fetch(`${base}/api/instagram?id=${encodeURIComponent(id)}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return (data && data.item) || null;
  } catch { return null; }
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const base = getBaseUrl();
  const item = await fetchPost(params.id);
  const titleBase = item?.caption?.split(/[\.\n]/)[0]?.trim() || "Post VR Abandonada";
  const title = `${titleBase} • VR Abandonada`;
  const desc  = item?.caption?.slice(0, 160) || "Publicação VR Abandonada";
  const ogImg = item?.thumbnail_url || item?.media_url;

  return {
    title,
    description: desc,
    alternates: { canonical: `/posts/${params.id}` },
    openGraph: {
      title, description: desc,
      url: `${base}/posts/${params.id}`,
      type: item?.media_type === "VIDEO" ? "video.other" : "article",
      images: ogImg ? [{ url: ogImg }] : undefined
    },
    twitter: ogImg ? { card: "summary_large_image", title, description: desc, images: [ogImg] } : undefined
  };
}

export default async function PostIdLayout({
  children, params
}: { children: React.ReactNode, params: { id: string } }) {
  const base = getBaseUrl();
  const item = await fetchPost(params.id);

  const jsonLd =
    item?.media_type === "VIDEO"
      ? {
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: (item.caption || "Post").slice(0, 110),
          description: item.caption || "Publicação de vídeo",
          thumbnailUrl: [ item.thumbnail_url || item.media_url ].filter(Boolean),
          uploadDate: item.timestamp || undefined,
          contentUrl: item.media_url,
          embedUrl: `${base}/posts/${item.id}`
        }
      : {
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: (item?.caption || "Post").slice(0, 110),
          datePublished: item?.timestamp || undefined,
          image: item?.media_url ? [item.media_url] : undefined,
          author: item?.username ? [{ "@type": "Organization", name: item.username }] : undefined,
          mainEntityOfPage: `${base}/posts/${params.id}`
        };

  return (
    <>
      {children}
      {!!item && (
        <script type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
    </>
  );
}