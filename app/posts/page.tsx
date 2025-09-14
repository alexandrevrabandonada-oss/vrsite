import Link from "next/link";

export const dynamic = "force-dynamic";

type Post = { id: string; slug: string; title: string; excerpt?: string; image?: string; };

async function getPosts(): Promise<Post[]>{
  try{
    const r = await fetch("/api/posts?limit=24", { cache: "no-store" });
    if(!r.ok) return [];
    const d = await r.json();
    const arr = Array.isArray(d?.posts) ? d.posts : [];
    return arr as Post[];
  }catch{
    return [];
  }
}

export default async function PostsPage(){
  const posts = await getPosts();
  if(!posts.length){
    return <div className="p-6"><h1 className="text-2xl font-semibold mb-4">Todos os posts</h1><p className="opacity-75">Sem resultados agora.</p></div>;
  }
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Todos os posts</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {posts.map(p => (
          <Link key={p.id} href={`/posts/${encodeURIComponent(p.id)}`} className="block rounded-xl border border-white/10 p-4 hover:bg-white/5">
            <div className="space-y-2">
              {p.image ? <img src={p.image} alt={p.title} className="rounded-lg w-full" /> : null}
              <div className="text-lg font-medium">{p.title}</div>
              {p.excerpt ? <p className="text-sm opacity-75">{p.excerpt}</p> : null}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
