"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type Post = { id?: string|number; slug?: string; title?: string; excerpt?: string; cover?: string; url?: string; permalink?: string; media_type?: string };

function hrefOf(p: Post): string {
  if (p?.id != null && String(p.id).length>0) return `/posts/${p.id}`;
  if (p?.slug) return `/posts/${p.slug}`;
  const u = String(p?.permalink ?? p?.url ?? "");
  const m = u.match(/(\d{8,})/);
  return m ? `/posts/${m[1]}` : "/posts";
}

export default function PostsPage(){
  const [posts, setPosts] = useState<Post[]|null>(null);

  useEffect(()=>{ let dead=false;(async()=>{
    try{
      const r = await fetch("/api/posts?limit=24", { cache: "no-store" });
      const d = r.ok ? await r.json() : { posts: [] };
      if(!dead) setPosts(Array.isArray(d?.posts) ? d.posts : []);
    }catch{
      if(!dead) setPosts([]);
    }
  })(); return ()=>{dead=true}; },[]);

  const loading = posts===null;
  const list = Array.isArray(posts) ? posts : [];

  return (
    <main className="container">
      <h1 className="text-3xl font-semibold mb-4">Todos os posts</h1>
      {loading && <div className="posts-grid" aria-hidden>{Array.from({length:12}).map((_,i)=><div key={i} className="card skeleton" />)}</div>}
      {!loading && list.length===0 && <div className="text-muted">Nada para mostrar agora.</div>}
      {!loading && list.length>0 && (
        <div className="posts-grid">
          {list.map((p,idx)=>(
            <Link key={idx} href={hrefOf(p)} className="card card-hover post-card">
              <div className="post-media" data-fallback={!p.cover ? "1" : undefined}>
                {p.cover ? <img src={p.cover} alt="" className="post-cover" /> : <div className="post-cover-fallback" aria-hidden>Vídeo</div>}
              </div>
              <div className="post-body">
                <h3 className="post-title">{p.title ?? "post"}</h3>
                {p.excerpt && <p className="post-excerpt">{p.excerpt}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
