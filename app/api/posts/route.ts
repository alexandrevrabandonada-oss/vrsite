import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type Any = any;

function pickId(p: Any): string | undefined {
  if (!p) return undefined;
  const tryKeys = [ "id", "media_id", "pk", "code", "postId" ];
  for (const k of tryKeys) {
    const v = p[k];
    if (v !== undefined && String(v).length > 0) return String(v);
  }
  const perma = String(p.permalink ?? p.url ?? "");
  const m = perma.match(/(\d{8,})/);
  if (m) return m[1];
  return undefined;
}

function norm(p: Any){
  const id = pickId(p);
  const title = String(p?.title ?? p?.caption ?? p?.text ?? "").trim();
  const excerpt = String(p?.excerpt ?? p?.caption ?? "").trim();
  const cover =
    p?.thumbnail_url ?? p?.media_url ?? p?.image ??
    (Array.isArray(p?.images) ? p.images[0] : undefined) ??
    (typeof p?.thumbnail === "string" ? p.thumbnail : undefined);
  const url = p?.url ?? p?.permalink ?? undefined;
  const media_type = p?.media_type ?? p?.type ?? undefined;
  const slug = p?.slug ?? (id ? String(id) : undefined);
  return { id, slug, title, excerpt, cover, url, permalink: p?.permalink, media_type };
}

function base(req: Request){
  const host = process.env.VERCEL_URL || req.headers.get("host") || "localhost:3000";
  const proto = host.includes("localhost") ? "http" : "https";
  return `${proto}://${host}`;
}

export async function GET(req: Request) {
  try{
    const u = new URL(req.url);
    const id = u.searchParams.get("id");
    const limit = u.searchParams.get("limit") || "12";

    const ig = new URL(base(req));
    ig.pathname = "/api/instagram";
    if (id) ig.searchParams.set("id", id);
    else ig.searchParams.set("limit", limit);

    const r = await fetch(ig.toString(), { cache: "no-store" });
    if (!r.ok) return NextResponse.json({ posts: [], error: `upstream ${r.status}` }, { status: 200 });

    if (id) {
      const raw = await r.json();
      const arr = Array.isArray(raw) ? raw : (raw ? [raw] : []);
      const item = arr.length ? norm(arr[0]) : null;
      return NextResponse.json({ post: item }, { status: 200 });
    }

    const data: Any = await r.json();
    const list: Any[] = Array.isArray(data?.data) ? data.data
                    : Array.isArray(data?.posts) ? data.posts
                    : Array.isArray(data) ? data
                    : [];
    const posts = list.map(norm).filter(p => p?.id);
    return NextResponse.json({ posts }, { status: 200 });
  }catch(e){
    return NextResponse.json({ posts: [], error: "exception" }, { status: 200 });
  }
}
