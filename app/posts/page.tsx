import { getBaseUrl } from "@/src/lib/http";
import Link from "next/link";

type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
};

type ApiResponse = {
  items: IGItem[];
  paging?: { cursors?: { after?: string } };
};

async function fetchList(limit = 12, after?: string): Promise<ApiResponse> {
  const base = getBaseUrl();
  const url = new URL(`${base}/api/instagram`);
  url.searchParams.set("limit", String(limit));
  if (after) url.searchParams.set("after", after);

  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) return { items: [] };
  return res.json();
}

export default async function PostsPage() {
  const { items } = await fetchList(12);
  return (
    <main className="max-w-6xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Todos os posts</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((post) => {
          const img = post.media_type === "VIDEO" ? (post.thumbnail_url || post.media_url) : post.media_url;
          return (
            <Link key={post.id} href={`/posts/${post.id}`}>
              <img src={img} alt={post.caption || "Post"} className="rounded-lg object-cover w-full h-full" />
            </Link>
          );
        })}
      </div>
    </main>
  );
}
