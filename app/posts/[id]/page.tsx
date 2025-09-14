type Post = { id?: string|number; slug?: string; title?: string; caption?: string; excerpt?: string; cover?: string; image?: string; url?: string; permalink?: string; media_type?: string };

async function fetchPost(id: string): Promise<Post|null> {
  const r = await fetch(`/api/posts?id=${encodeURIComponent(id)}`, { cache: "no-store" });
  if(!r.ok) return null;
  const d = await r.json();
  if (d?.post) return d.post as Post;
  const arr = Array.isArray(d?.items) ? d.items : (Array.isArray(d?.posts) ? d.posts : []);
  const found = arr.find((x: any) => String(x?.id) === String(id) || String(x?.slug ?? "") === String(id));
  return found ?? null;
}

export default async function Page({ params }: { params: { id: string } }) {
  const post = await fetchPost(params.id);
  if(!post) return <div className="container py-8">Post não encontrado.</div>;

  const title = post.title ?? post.caption ?? "Post";
  const img = post.image ?? post.cover ?? "";
  const excerpt = post.excerpt ?? "";

  return (
    <article className="container py-8 space-y-4">
      <h1 className="text-2xl md:text-3xl font-semibold">{title}</h1>
      {img ? <img src={img} alt="" className="rounded-xl max-w-full" /> : null}
      {excerpt ? <p className="opacity-80">{excerpt}</p> : null}
    </article>
  );
}
