"use client";
import React from "react";

export default function Home() {
  const [posts, setPosts] = React.useState<any[]>([]);
  React.useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/posts?limit=6", { cache: "no-store" });
        const j = await r.json();
        const arr = Array.isArray(j) ? j : (Array.isArray(j?.posts) ? j.posts : []);
        setPosts(arr);
      } catch { setPosts([]); }
    })();
  }, []);
  return (
    <main className="p-4">
      <h2 className="text-xl mb-3">Posts recentes</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {posts.map((p:any, i:number) => (
          <a key={i} href={`/posts/${p.shortcode || p.slug || p.id || p.pk || p.code || ""}`} className="block p-4 rounded-lg bg-zinc-800/60">
            <div className="font-semibold">{p.title || p.caption || "Sem título"}</div>
            <div className="text-sm opacity-80">{p.excerpt || ""}</div>
          </a>
        ))}
      </div>
    </main>
  );
}
