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

export default function PostsHome(){
  const [posts, setPosts] = useState<Post[]|null>(null);
  const [err, setErr] = useState<string|undefined>(undefined);

  useEffect(()=>{ let dead=false;(async()=>{
    try{
      const r = await fetch("/api/posts?limit=6", { cache: "no-store" });
      if(r.ok){
        const d:any = await r.json();
        const arr:Post[] = Array.isArray(d?.posts) ? d.posts : [];
        if(!dead) setPosts(arr);
      }else{
        if(!dead){ setErr(`API ${r.status}`); setPosts([]); }
      }
    }catch{
      if(!dead){ setErr("Falha ao carregar"); setPosts([]); }
    }
  })(); return ()=>{dead=true}; },[]);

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
            const href = hrefOf(p);
            return (
              <Link key={idx} href={href} className="card card-hover post-card">
                <div className="post-media" data-fallback={!p.cover ? "1" : undefined}>
                  {p.cover ? <img src={p.cover} alt="" className="post-cover" /> : <div className="post-cover-fallback" aria-hidden>Vídeo</div>}
                </div>
                <div className="post-body">
                  <h3 className="post-title">{p.title ?? "post"}</h3>
                  {p.excerpt && <p className="post-excerpt">{p.excerpt}</p>}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {Array.isArray(posts) && posts.length===0 && (
        <div className="text-muted">{err ?? "Sem resultados agora."} <Link href="/posts" className="underline">Abrir /posts</Link></div>
      )}
    </section>
  );
}
