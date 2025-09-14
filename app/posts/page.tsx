export const dynamic = "force-dynamic";
import * as React from "react";
import { headers } from "next/headers";

async function getBase() {
  const h = headers();
  const host = h.get("host") || "localhost:3000";
  const proto = host.includes("localhost") ? "http" : "https";
  return `${proto}://${host}`;
}

async function fetchPosts(limit = 24) {
  const base = await getBase();
  try {
    const r = await fetch(`${base}/api/posts?limit=${limit}`, { cache: "no-store" });
    if (!r.ok) return [];
    const j = await r.json();
    return Array.isArray(j?.posts) ? j.posts : Array.isArray(j?.items) ? j.items : [];
  } catch { return []; }
}

export default async function PostsPage() {
  const posts = await fetchPosts();
  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-4">Todos os posts</h1>
      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {posts.map((p: any) => (
          <li key={p.id} className="border rounded-lg overflow-hidden">
            <a href={`/posts/${p.id}`} className="block">
              {p.media_url || p.thumbnail_url ? (
                <img src={(p.media_url || p.thumbnail_url)} alt={p.caption || p.id} className="w-full h-auto" />
              ) : null}
              <div className="p-3 text-sm">{(p.caption || p.id || "").toString().slice(0,120)}</div>
            </a>
          </li>
        ))}
      </ul>
      {posts.length === 0 && <p className="text-gray-500">Sem posts para exibir.</p>}
    </main>
  );
}