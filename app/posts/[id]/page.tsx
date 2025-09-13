export const dynamic = "force-dynamic";

type Post = { id?: string|number; slug?: string; title?: string; excerpt?: string; cover?: string; url?: string; permalink?: string; media_type?: string };

async function getPost(id: string){
  try{
    const r = await fetch(`/api/posts?id=${encodeURIComponent(id)}`, { cache: "no-store" });
    if(!r.ok) return null;
    const d = await r.json();
    return d?.post ?? null;
  }catch{ return null; }
}

export default async function PostDetail({ params }: { params: { id: string } }){
  const post: Post | null = await getPost(params.id);
  if(!post){
    return <main className="container"><h1>Post não encontrado.</h1></main>;
  }
  return (
    <main className="container">
      <article className="prose max-w-none">
        <h1>{post.title || "Post"}</h1>
        {post.cover && <img src={post.cover} alt="" style={{maxWidth:"100%", height:"auto", borderRadius:8}} />}
        {post.excerpt && <p>{post.excerpt}</p>}
        {post.permalink && <p><a href={post.permalink} className="underline" target="_blank" rel="noopener">Abrir no Instagram</a></p>}
      </article>
    </main>
  );
}
