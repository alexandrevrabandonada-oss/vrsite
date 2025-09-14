export const dynamic = "force-dynamic";
import * as React from "react";

async function fetchDetail(id: string) {
  const base = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000";
  try {
    const r = await fetch(`${base}/api/posts?id=${encodeURIComponent(id)}`, { cache: "no-store" });
    if (!r.ok) return null;
    const j = await r.json();
    return j?.post ?? null;
  } catch {
    return null;
  }
}

export default async function PostDetail({ params }: { params: { id: string } }) {
  const post = await fetchDetail(params.id);
  if (!post) {
    return (
      <main className="container mx-auto px-4 py-12">
        <h1 className="text-2xl font-semibold mb-3">Post não encontrado</h1>
        <a href="/posts" className="underline text-blue-600">Voltar</a>
      </main>
    );
  }
  const url = post.media_url || post.mediaUrl || post.image || post.thumbnail_url || "";
  const caption = (post.caption || "").toString();

  return (
    <main className="container mx-auto px-4 py-8">
      <article className="prose max-w-none">
        {url ? <img src={url} alt={caption.slice(0,120) || "post"} className="w-full h-auto mb-6" /> : null}
        <p>{caption}</p>
      </article>
      <div className="mt-6">
        <a href="/posts" className="underline text-blue-600">← Ver todos</a>
      </div>
    </main>
  );
}