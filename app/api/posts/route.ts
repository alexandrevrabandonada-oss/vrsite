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
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

async function fetchInsta(u: URL){
  const r = await fetch(u.toString(), { cache: "no-store" });
  const ct = r.headers.get("content-type") || "";
  const isJson = ct.includes("application/json");
  if (!isJson) throw new Error("upstream not json");
  return await r.json();
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? undefined;
  const limit = url.searchParams.get("limit") ?? undefined;

  // sempre aponta para a própria API interna
  const base = new URL("/api/instagram", url);

  // LISTA
  if (!id) {
    const u = new URL(base);
    if (limit) u.searchParams.set("limit", limit);
    try {
      const body = await fetchInsta(u);
      // aceita tanto {items:[...]} quanto {posts:[...]}
      let posts: Post[] = [];
      if (Array.isArray(body?.items)) posts = mapItemsToPosts(body.items as InstaItem[]);
      else if (Array.isArray(body?.posts)) posts = body.posts as Post[];
      if (!posts.length) posts = readFallback().posts;
      return json({ posts });
    } catch {
      return json(readFallback());
    }
  }

  // DETALHE (id ou slug)
  const wanted = id!;
  // 1ª tentativa: /api/instagram?id=<id> (aceita item ou items[0])
  try {
    const u1 = new URL(base);
    u1.searchParams.set("id", wanted);
    const body = await fetchInsta(u1);
    let post: Post | null = null;
    if (body?.item) {
      post = mapItemsToPosts([body.item as InstaItem])[0] ?? null;
    } else if (Array.isArray(body?.items) && body.items.length > 0) {
      post = mapItemsToPosts([body.items[0] as InstaItem])[0] ?? null;
    } else if (body?.post) {
      post = body.post as Post;
    }
    if (post) return json({ post });
  } catch {}

  // 2ª tentativa: amplia a janela e procura
  try {
    const u2 = new URL(base);
    u2.searchParams.set("limit", "50");
    const body = await fetchInsta(u2);
    const posts = Array.isArray(body?.items) ? mapItemsToPosts(body.items as InstaItem[])
                 : Array.isArray(body?.posts) ? (body.posts as Post[]) : [];
    const found = posts.find(p => p.id === wanted || p.slug === wanted) ?? null;
    if (found) return json({ post: found });
  } catch {}

  // 3ª tentativa: fallback local
  const fb = readFallback().posts;
  const found = fb.find(p => p.id === wanted || p.slug === wanted) ?? null;
  return json({ post: found });
}
