"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type Post = { id?: string|number; slug?: string; title?: string; excerpt?: string; cover?: string; url?: string; permalink?: string; media_type?: string };

function internalHref(p: Post): string {
  if (p?.id != null && String(p.id).length>0) return /posts/;
  if (p?.slug) return /posts/;
  const u = String(p?.permalink ?? p?.url ?? "");
  const m = u.match(/(\d{8,})/);
  return m ? /posts/ : "/posts";
}

export default function PostsHome(){
  const [posts, setPosts] = useState<Post[]|null>(null);
  const [err, setErr]     = useState<string|null>(null);

  useEffect(()=>{ let dead=false; (async()=>{
    try{
      const r = await fetch("/api/posts?limit=6", { cache: "no-store" });
      if(r.ok){
        const d:any = await r.json();
        const arr:Post[] = Array.isArray(d?.posts) ? d.posts : [];
        if(!dead){ setPosts(arr); return; }
      }else{
        if(!dead){ setErr(API /api/posts ); setPosts([]); }
      }
    }catch(e:any){
      if(!dead){ setErr("Falha ao carregar"); setPosts([]); }
    }
  })(); return ()=>{ dead=true }; },[]);

  return (
    <section className="container vr-posts-home">
      <div className="vr-posts-header">
        <h2 className="text-2xl md:text-3xl font-semibold">Posts recentes</h2>
        <div className="vr-cta-row">
          <Link href="/posts" className="btn-secondary">Ver todos</Link>
          <Link href="/reels" className="btn-secondary">Reels</Link>
        </div>
      </div>

      {posts===null && (
        <div className="posts-grid" aria-hidden>
          {Array.from({length:6}).map((_,i)=>(<div key={i} className="card skeleton" />))}
        </div>
      )}

      {Array.isArray(posts) && posts.length>0 && (
        <div className="posts-grid">
          {posts.map((p,idx)=>{
            const href    = internalHref(p);
            const title   = p.title   ?? "";
            const excerpt = p.excerpt ?? "";
            const cover   = p.cover   ?? "";
            return (
              <Link key={idx} href={href} className="card card-hover post-card">
                <div className="post-media" data-fallback={!cover ? "1" : undefined}>
                  {cover ? (
                    // mantendo <img> simples para não alterar estrutura existente
                    <img src={cover} alt="" className="post-cover"
                         onError={(e)=>{ const wrap=(e.currentTarget.parentElement as HTMLElement); if(wrap) wrap.setAttribute("data-fallback","1"); }} />
                  ) : (
                    <div className="post-cover-fallback" aria-hidden>Vídeo</div>
                  )}
                </div>
                <div className="post-body">
                  <h3 className="post-title">{title || "post"}</h3>
                  {excerpt && <p className="post-excerpt">{excerpt}</p>}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {Array.isArray(posts) && posts.length===0 && (
        <div className="text-muted" role="status">
          {err ?? "Sem resultados agora."} <Link href="/posts" className="underline">Abrir /posts</Link>
        </div>
      )}
    </section>
  );
}
