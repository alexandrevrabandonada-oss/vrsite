export const dynamic = "force-dynamic";
import * as React from "react";
import { headers } from "next/headers";

async function getBase() {
  const h = headers();
  const host = h.get("host") || "localhost:3000";
  const proto = host.includes("localhost") ? "http" : "https";
  return `${proto}://${host}`;
}

async function getDetail(id: string) {
  const base = await getBase();
  try {
    const r = await fetch(`${base}/api/posts?id=${encodeURIComponent(id)}`, { cache: "no-store" });
    if (!r.ok) return null;
    const j = await r.json();
    return j?.post ?? null;
  } catch { return null; }
}

export default async function PostDetail({ params }: { params: { id: string } }) {
  const post = await getDetail(params.id);
  if (!post) {
    return (
      <main className="container mx-auto px-4 py-12">
        <h1 className="text-2xl font-semibold mb-4">Post não encontrado.</h1>
        <a href="/posts" className="underline">Voltar</a>
      </main>
    );
  }
  const url = post.media_url || post.mediaUrl || post.image || post.thumbnail_url || "";
  const caption = (post.caption || "").toString();

  return (
    <main className="container mx-auto px-4 py-8">
      {url ? <img src={url} alt={caption.slice(0,120) || "post"} className="w-full h-auto mb-6" /> : null}
      <article className="prose max-w-none"><p>{caption}</p></article>
      <div className="mt-6"><a href="/posts" className="underline">← Ver todos</a></div>
    </main>
  );
}