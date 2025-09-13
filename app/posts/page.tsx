"use client";
import React from "react";

export default function PostsPage() {
  const [posts, setPosts] = React.useState<any[]>([]);
  React.useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/posts?limit=24", { cache: "no-store" });
        const j = await r.json();
        const arr = Array.isArray(j) ? j : (Array.isArray(j?.posts) ? j.posts : []);
        setPosts(arr);
      } catch { setPosts([]); }
    })();
  }, []);
  return (
    <main className="p-4">
      <h1 className="text-2xl mb-4">Todos os posts</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {posts.map((p:any, i:number) => (
          <a key={i} href={`/posts/${p.shortcode || p.slug || p.id || p.pk || p.code || ""}`} className="block p-3 rounded-lg bg-zinc-800/60">
            <div className="font-medium">{p.title || p.caption || "Sem título"}</div>
          </a>
        ))}
      </div>
    </main>
  );
}
