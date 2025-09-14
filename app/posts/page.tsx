import Link from "next/link";

export const dynamic = "force-dynamic";

type InstaItem = {
  id?: string | number;
  caption?: string;
  image?: string;
  media_url?: string;
  thumbnail_url?: string;
  code?: string | number;
  pk?: string | number;
};

type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  image?: string;
};

function toSlug(s: string){
  return s
    .normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"")
    .slice(0,80) || "post";
}
function asId(v:any){ return String(v ?? ""); }
function mapItemsToPosts(items: InstaItem[] = []): Post[] {
  return items.map((it) => {
    const id = asId(it.id ?? it.code ?? it.pk);
    const caption = it.caption ?? "";
    const firstLine = caption.split("\n")[0]?.trim() || "Post";
    const title = firstLine.slice(0, 100);
    const excerpt = caption.slice(0, 200);
    const image = (it as any).image ?? (it as any).thumbnail_url ?? (it as any).media_url;
    return id ? { id, slug: toSlug(title || "post"), title, excerpt, image } : null;
  }).filter(Boolean) as Post[];
}

async function getPosts(): Promise<Post[]>{
  // 1) tenta nossa API agregadora
  try{
    const r = await fetch("/api/posts?limit=24", { cache: "no-store" });
    if(r.ok){
      const d = await r.json();
      const arr = Array.isArray(d?.posts) ? d.posts as Post[] : [];
      if(arr.length) return arr;
    }
  }catch{}
  // 2) fallback direto no instagram
  try{
    const r2 = await fetch("/api/instagram?limit=24", { cache: "no-store" });
    if(!r2.ok) return [];
    const d2 = await r2.json();
    const items = Array.isArray(d2?.items) ? d2.items as InstaItem[] : [];
    return mapItemsToPosts(items);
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
