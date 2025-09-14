"use client";
import { useEffect, useState } from "react";

type Post = { id?: string|number; slug?: string; title?: string; excerpt?: string; cover?: string; url?: string; permalink?: string; media_type?: string };

function hrefFor(p: Post): string {
  if (p?.id != null && String(p.id).length>0) return `/posts/${p.id}`;
  if (p?.slug) return `/posts/${p.slug}`;
  const u = String(p?.permalink ?? p?.url ?? "");
  const m = u.match(/(\d{10,})/);
  return m ? `/posts/${m[1]}` : "/posts";
}

export default function PostsHome(){
  const [posts, setPosts] = useState<Post[]|null>(null);
  const [err, setErr]     = useState<string|null>(null);

  useEffect(()=>{ let dead=false; (async()=>{
    try{
      const r = await fetch("/api/posts?limit=6", { cache: "no-store" });
      if(r.ok){
        const d:any = await r.json();
        const arr:any[] = Array.isArray(d?.posts) ? d.posts : (Array.isArray(d)? d : []);
        if(!dead){ setPosts(arr as Post[]); return; }
      }
    }catch(e){}
    if(!dead){ setErr("Não foi possível carregar agora."); setPosts([]); }
  })(); return ()=>{ dead=true }; },[]);

  return (
    <section className="container vr-posts-home">
      <div className="vr-posts-header">
        <h2 className="text-2xl md:text-3xl font-semibold">Posts recentes</h2>
        <div className="vr-cta-row">
          <a href="/posts" className="btn-secondary">Ver todos</a>
          <a href="/reels" className="btn-secondary">Reels</a>
        </div>
      </div>

      {posts===null && (
        <div className="posts-grid" aria-hidden>
          {Array.from({length:6}).map((_,i)=>(<div key={i} className="card skeleton" />))}
        </div>
      )}

      {err && posts?.length===0 && (
        <div className="text-muted" role="status">
          {err} <a href="/posts" className="underline">Abrir /posts</a>
        </div>
      )}

      {Array.isArray(posts) && posts.length>0 && (
        <div className="posts-grid">
          {posts.map((p,idx)=>{
            const href = hrefFor(p);
            const title   = p.title   ?? "";
            const excerpt = p.excerpt ?? "";
            const cover   = p.cover   ?? "";
            return (
              <a key={idx} href={href} className="card card-hover post-card">
                <div className="post-media" data-fallback={!cover ? "1" : undefined}>
                  {cover ? (
                    <img src={cover} alt="" className="post-cover" onError={(e)=>{ const wrap=(e.currentTarget.parentElement as HTMLElement); if(wrap) wrap.setAttribute("data-fallback","1"); }} />
                  ) : (
                    <div className="post-cover-fallback" aria-hidden>Vídeo</div>
                  )}
                </div>
                <div className="post-body">
                  <h3 className="post-title">{title || "post"}</h3>
                  {excerpt && <p className="post-excerpt">{excerpt}</p>}
                </div>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}
