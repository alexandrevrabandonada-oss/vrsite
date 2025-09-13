import Link from "next/link";

type Post = { id?: string|number; slug?: string; title?: string; excerpt?: string; cover?: string; url?: string; permalink?: string; media_type?: string };

function internalHref(p: Post): string {
  if (p?.id != null && String(p.id).length>0) return /posts/;
  if (p?.slug) return /posts/;
  const u = String(p?.permalink ?? p?.url ?? "");
  const m = u.match(/(\d{8,})/);
  return m ? /posts/ : "/posts";
}

async function getPosts(): Promise<Post[]>{
  const r = await fetch(${process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://localhost:3000"}/api/posts?limit=24, { cache: "no-store" });
  if(!r.ok) return [];
  const d = await r.json();
  return Array.isArray(d?.posts) ? d.posts : [];
}

export default async function PostsPage(){
  const posts = await getPosts();
  return (
    <main className="container">
      <h1 className="text-3xl font-semibold mb-4">Todos os posts</h1>
      {posts.length===0 && <div className="text-muted">Nada para mostrar agora.</div>}
      <div className="posts-grid">
        {posts.map((p,idx)=>{
          const href    = internalHref(p);
          const title   = p.title   ?? "";
          const excerpt = p.excerpt ?? "";
          const cover   = p.cover   ?? "";
          return (
            <Link key={idx} href={href} className="card card-hover post-card">
              <div className="post-media" data-fallback={!cover ? "1" : undefined}>
                {cover ? <img src={cover} alt="" className="post-cover" /> : <div className="post-cover-fallback" aria-hidden>Vídeo</div>}
              </div>
              <div className="post-body">
                <h3 className="post-title">{title || "post"}</h3>
                {excerpt && <p className="post-excerpt">{excerpt}</p>}
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
