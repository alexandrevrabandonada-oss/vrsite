// app/posts/[id]/page.tsx — Detalhe do post (server component)
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

type IGItem = {
  id: string;
  caption?: string | null;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string | null;
  permalink?: string | null;
  username?: string | null;
  timestamp?: string | null;
};

async function fetchById(id: string): Promise<IGItem | null> {
  const base = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  // 1) tenta endpoint por id (se existir no projeto)
  const byId = await fetch(`${base}/api/instagram?id=${id}`, { next: { revalidate: 60 } });
  if (byId.ok) {
    const data = await byId.json();
    if (data && data.item && data.item.id) return data.item as IGItem;
  }

  // 2) fallback: pega uma página maior e filtra em memória
  const res = await fetch(`${base}/api/instagram?limit=36`, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  const data = await res.json();
  const items: IGItem[] = Array.isArray(data?.items) ? data.items : [];
  return items.find((x) => x.id === id) || null;
}

function firstSentence(text?: string | null): string {
  if (!text) return "Post VR Abandonada";
  const cleaned = text.replace(/\s+/g, " ").trim();
  const m = cleaned.match(/(.+?[\.!?])(\s|$)/);
  return (m && m[1]) || cleaned.slice(0, 80);
}

export default async function PostPage({ params }: { params: { id: string } }) {
  const item = await fetchById(params.id);
  if (!item) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold">Post não encontrado</h1>
        <p className="mt-2 text-neutral-400">ID: {params.id}</p>
      </main>
    );
  }

  const title = firstSentence(item.caption);
  const dateStr = item.timestamp ? new Date(item.timestamp).toLocaleDateString("pt-BR") : "";

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">{title}</h1>
      <p className="text-sm text-neutral-400 mb-6">
        {dateStr ? <>Publicado em {dateStr}</> : null} {item.username ? <>• @{item.username}</> : null}
      </p>

      <div className="rounded-xl overflow-hidden border border-neutral-800 bg-neutral-900/60">
        {item.media_type === "VIDEO" ? (
          <video src={item.media_url} controls className="w-full h-auto" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.media_url} alt={title} className="w-full h-auto" />
        )}
      </div>

      {item.caption ? (
        <p className="mt-6 leading-relaxed whitespace-pre-wrap">{item.caption}</p>
      ) : null}
    </main>
  );
}

// SEO
export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const item = await fetchById(params.id);
  const title = firstSentence(item?.caption);
  const description = item?.caption?.slice(0, 160) || "Post do VR Abandonada";
  const images = item?.media_url ? [item.media_url] : undefined;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images,
      type: "article",
    },
    alternates: {
      canonical: `/posts/${params.id}`,
    },
  };
}