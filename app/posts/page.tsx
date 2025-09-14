type Post = { id?: string|number; slug?: string; title?: string; excerpt?: string; cover?: string; url?: string; permalink?: string; media_type?: string };

async function getPosts(): Promise<Post[]> {
  const r = await fetch("/api/posts?limit=24", { cache: "no-store" });
  if(!r.ok) return [];
  const d = await r.json();
  const arr = Array.isArray(d?.posts) ? d.posts : (Array.isArray(d) ? d : []);
  return arr;
}

function hrefFor(p: Post): string {
  if (p?.id != null && String(p.id).length>0) return `/posts/${p.id}`;
  if (p?.slug) return `/posts/${p.slug}`;
  const u = String(p?.permalink ?? p?.url ?? "");
  const m = u.match(/(\d{10,})/);
  return m ? `/posts/${m[1]}` : "/posts";
}

export default async function Page() {
  const posts = await getPosts();

  return (
    <section className="container">
      <h1 className="text-2xl font-semibold mb-4">Todos os posts</h1>

      {posts.length === 0 && (
        <div className="text-muted">Nenhum post no momento.</div>
      )}

      {posts.length > 0 && (
        <div className="posts-grid">
          {posts.map((p, i) => {
            const href = hrefFor(p);
            return (
              <a key={i} href={href} className="card card-hover post-card">
                <div className="post-media" data-fallback={!p.cover ? "1" : undefined}>
                  {p.cover ? (
                    <img src={p.cover} className="post-cover" alt="" />
                  ) : (
                    <div className="post-cover-fallback" aria-hidden>Vídeo</div>
                  )}
                </div>
                <div className="post-body">
                  <h3 className="post-title">{p.title ?? "Post"}</h3>
                  {p.excerpt ? <p className="post-excerpt">{p.excerpt}</p> : null}
                </div>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}
