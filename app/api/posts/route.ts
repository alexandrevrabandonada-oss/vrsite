import { NextRequest } from "next/server";
import fs from "node:fs";
import path from "node:path";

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

function mapItemsToPosts(items: InstaItem[]): Post[] {
  return (items || []).map((it) => {
    const id = String(it.id ?? it.code ?? it.pk ?? "");
    const caption = it.caption ?? "";
    const firstLine = caption.split("\n")[0]?.trim() || "Post";
    const title = firstLine.slice(0, 100);
    const excerpt = caption.slice(0, 200);
    const image = (it as any).image ?? (it as any).thumbnail_url ?? (it as any).media_url;
    return {
      id,
      slug: toSlug(title || "post"),
      title,
      excerpt,
      image,
    };
  }).filter(p => p.id);
}

function readFallback(): { posts: Post[] } {
  try {
    const p = path.join(process.cwd(), "public", "data", "posts.json");
    const raw = fs.readFileSync(p, "utf8");
    const j = JSON.parse(raw);
    const posts = Array.isArray(j?.posts) ? j.posts as Post[] : Array.isArray(j) ? j as Post[] : [];
    return { posts };
  } catch { return { posts: [] }; }
}

function json(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? undefined;
  const limit = url.searchParams.get("limit") ?? undefined;

  // monta URL absoluta para a própria API /api/instagram
  const up = new URL("/api/instagram", url);
  if (limit) up.searchParams.set("limit", limit);
  if (id)    up.searchParams.set("id", id);

  let posts: Post[] = [];
  try {
    const r = await fetch(up.toString(), { cache: "no-store" });
    const body = await r.json();

    if (Array.isArray(body?.items)) {
      posts = mapItemsToPosts(body.items as InstaItem[]);
    } else if (Array.isArray(body?.posts)) {
      posts = body.posts as Post[];
    } else if (body?.post && !Array.isArray(body?.items)) {
      // caso detalhe direto
      const one = body.post as Post;
      return json({ post: one ?? null });
    }
  } catch (e) {
    // segue para fallback
  }

  if (!posts?.length) {
    posts = readFallback().posts;
  }

  if (id) {
    const one = posts.find(p => String(p.id) === id || p.slug === id) ?? null;
    return json({ post: one });
  }

  return json({ posts });
}
