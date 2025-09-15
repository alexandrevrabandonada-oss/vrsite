import Link from "next/link";
import { headers } from "next/headers";

type Post = {
  id: string;
  title: string;
  excerpt: string;
  image?: string;
  video?: string;
  type?: "video" | "image";
};

function getOriginFromHeaders(): string {
  const h = headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function getPost(id: string): Promise<Post | null> {
  const origin = getOriginFromHeaders();
  const r = await fetch(`${origin}/api/posts?id=${encodeURIComponent(id)}`, { cache: "no-store" });
  if (!r.ok) return null;
  const d = await r.json();
  return d?.post ?? null;
}

export default async function PostDetail({ params }: { params: { id: string } }) {
  const post = await getPost(params.id);

  if (!post) {
    return (
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-4">Post não encontrado.</h1>
        <Link href="/posts" className="underline opacity-90">← Ver todos</Link>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <Link href="/posts" className="underline opacity-90">← Ver todos</Link>
      <h1 className="text-2xl font-bold mt-4 mb-2">{post.title || "post"}</h1>
      <p className="opacity-80 mb-6 whitespace-pre-wrap">{post.excerpt}</p>

      {post.type === "video" && post.video ? (
        <video src={post.video} controls className="w-full rounded-xl" />
      ) : post.image ? (
        <img src={post.image} alt={post.title} className="w-full rounded-xl" />
      ) : null}
    </main>
  );
}