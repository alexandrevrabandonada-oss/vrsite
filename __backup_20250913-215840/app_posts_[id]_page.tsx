import React from "react";

async function getPostById(id: string){
  const r = await fetch(`/api/posts?id=${encodeURIComponent(id)}`, { cache: "no-store" });
  if(!r.ok) return null;
  const d = await r.json();
  if (d?.post) return d.post;
  const arr = Array.isArray(d?.items) ? d.items : (Array.isArray(d?.posts) ? d.posts : []);
  return arr.find((x:any)=> String(x.id)===String(id) || String(x.slug)===String(id)) ?? null;
}

export default async function Page({ params }: { params: { id: string } }){
  const post = await getPostById(params.id);
  if(!post) return <div className="p-6 text-xl">Post não encontrado.</div>;
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-semibold">{post.title || post.caption || "Post"}</h1>
      {post.image ? <img src={post.image} alt={post.title || "imagem"} className="rounded-xl max-w-full" /> : null}
      {post.excerpt ? <p className="opacity-80">{post.excerpt}</p> : null}
    </div>
  );
}
