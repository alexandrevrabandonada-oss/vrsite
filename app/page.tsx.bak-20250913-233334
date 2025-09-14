export const dynamic = "force-dynamic";
import * as React from "react";

let HasPostsHome = false;
let PostsHome: any = null;
try {
  // se existir, usamos o componente existente
  // @ts-ignore
  PostsHome = require("./components/PostsHome").default;
  HasPostsHome = !!PostsHome;
} catch {}

async function getPosts() {
  const base = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000";
  try {
    const r = await fetch(`${base}/api/posts?limit=6`, { cache: "no-store" });
    if (!r.ok) return [];
    const j = await r.json();
    const arr = Array.isArray(j?.posts) ? j.posts : Array.isArray(j?.items) ? j.items : [];
    return arr;
  } catch {
    return [];
  }
}

export default async function Page() {
  const posts = await getPosts();
  return (
    <main className="container mx-auto px-4 py-8">
      {HasPostsHome ? (
        <PostsHome />
      ) : (
        <>
          <h1 className="text-2xl font-semibold mb-4">Últimos posts</h1>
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
          {posts.length === 0 && <p className="text-gray-500">Sem posts no momento.</p>}
        </>
      )}
    </main>
  );
}