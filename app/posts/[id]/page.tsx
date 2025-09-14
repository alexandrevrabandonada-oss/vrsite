export const dynamic = "force-dynamic";
import Link from "next/link";

type PostDetail = {
  id: string;
  title: string;
  excerpt?: string;
  image?: string | null;
  post?: any; // objeto bruto do Instagram
};

async function getPost(id: string): Promise<PostDetail | null> {
  const base = process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://localhost:3000";
  const r = await fetch(`${base}/api/posts?id=${encodeURIComponent(id)}`, { cache: "no-store", headers: { accept: "application/json" } });
  if (!r.ok) return null;
  const d = await r.json();
  return d?.post ?? null;
}

export default async function PostDetailPage({ params }: { params: { id: string } }) {
  const post = await getPost(params.id);
  if (!post) {
    return (
      <main className="container mx-auto px-4 py-10">
        <p className="text-lg font-semibold mb-4">Post não encontrado.</p>
        <Link href="/posts" className="underline">↩ Voltar</Link>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/posts" className="underline">← Ver todos</Link>
      </div>
      <h1 className="text-2xl font-bold mb-4">{post.title || "post"}</h1>
      {post.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.image} alt={post.title} className="mb-6 w-full max-w-3xl rounded-xl object-cover" />
      )}
      {post.excerpt && <p className="opacity-90 text-lg mb-6">{post.excerpt}</p>}
      {/* Fallback simples com JSON bruto, útil pra debug */}
      <pre className="text-xs opacity-70 overflow-auto border border-white/10 rounded-lg p-4 max-w-3xl">
        {JSON.stringify(post.post ?? post, null, 2)}
      </pre>
    </main>
  );
}