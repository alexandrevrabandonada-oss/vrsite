import type { Metadata } from "next";
import PostActions from "@/src/components/PostActions";
import Link from "next/link";
import { getBaseUrl } from "@/src/lib/http";

type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  permalink?: string;
  timestamp?: string;
  username?: string;
};

async function fetchPost(id: string): Promise<IGItem | null> {
  const base = getBaseUrl();
  const url = new URL(`${base}/api/instagram`);
  url.searchParams.set("id", id);
  try {
    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return (data?.item || null) as IGItem | null;
  } catch {
    return null;
  }
}

function firstSentence(text?: string): string {
  if (!text) return "Post VR Abandonada";
  const trimmed = text.trim();
  const m = trimmed.match(/(.+?[\.!\?])(\s|$)/);
  return (m?.[1] || trimmed).slice(0, 120).trim();
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const base = getBaseUrl();
  const item = await fetchPost(params.id);
  const title = firstSentence(item?.caption);
  const description = item?.caption?.slice(0, 160) || "Publicação do VR Abandonada";
  const img = item?.media_type === "VIDEO" ? (item?.thumbnail_url || item?.media_url) : (item?.media_url || `${base}/og.png`);
  const url = `${base}/posts/${params.id}`;

  return {
    title,
    description,
    metadataBase: new URL(base),
    alternates: { canonical: `/posts/${params.id}` },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      images: [img],
      siteName: "VR Abandonada",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [img],
    },
  };
}

export default async function PostPage({ params }: { params: { id: string } }) {
  const base = getBaseUrl();
  const item = await fetchPost(params.id);
  if (!item) {
    return (
      <main className="max-w-4xl mx-auto p-4 md:p-6">
        <p className="text-sm text-red-400">Post não encontrado.</p>
        <Link href="/posts" className="underline mt-4 inline-block">Voltar para posts</Link>
        <PostActions />
</main>
    );
  }

  const title = firstSentence(item.caption);
  const when = item.timestamp ? new Date(item.timestamp).toLocaleDateString("pt-BR", { dateStyle: "long" }) : "";
  const img = item.media_type === "VIDEO" ? (item.thumbnail_url || item.media_url) : item.media_url;
  const url = `${base}/posts/${item.id}`;

  // --- JSON-LD: Article + BreadcrumbList
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": title,
      "datePublished": item.timestamp || "",
      "author": { "@type": "Organization", "name": "VR Abandonada" },
      "image": img ? [img] : undefined,
      "mainEntityOfPage": url,
      "publisher": { "@type": "Organization", "name": "VR Abandonada", "logo": { "@type": "ImageObject", "url": base + "/favicon.ico" } },
      "description": item.caption || ""
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Início", "item": base + "/" },
        { "@type": "ListItem", "position": 2, "name": "Posts", "item": base + "/posts" },
        { "@type": "ListItem", "position": 3, "name": title, "item": url }
      ]
    }
  ];

  return (
    <main className="max-w-4xl mx-auto p-4 md:p-6">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="mb-4 text-sm">
        <Link href="/" className="underline">Início</Link>
        <span className="mx-2 text-neutral-500">/</span>
        <Link href="/posts" className="underline">Posts</Link>
      </nav>

      <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
      {when && <p className="text-sm text-neutral-400 mt-1">Publicado em {when}</p>}

      <div className="mt-4 rounded-lg overflow-hidden border border-neutral-800 bg-black">
        {item.media_type === "VIDEO" ? (
          <video src={item.media_url} poster={item.thumbnail_url} controls className="w-full h-auto" />
        ) : (
          <img src={img} alt={title} className="w-full h-auto object-cover" />
        )}
      </div>

      {item.caption && (
        <article className="prose prose-invert mt-4 max-w-none">
          <p className="whitespace-pre-line">{item.caption}</p>
        </article>
      )}
      <PostActions />
</main>
  );
}