import { NextResponse } from "next/server";

type Raw = any;

function normalizeOne(p: any){
  const id =
    p?.id ?? p?.media_id ?? p?.pk ?? p?.code ??
    (typeof p?.permalink === "string" && (p.permalink.match(/(\d{8,})/)?.[1])) ??
    undefined;

  const title = (p?.title ?? p?.caption ?? "")?.toString().trim();
  const excerpt = (p?.excerpt ?? p?.caption ?? "")?.toString().trim();

  const cover =
    p?.thumbnail_url ??
    p?.media_url ??
    p?.image ??
    (Array.isArray(p?.images) ? p.images[0] : undefined) ??
    (typeof p?.thumbnail === "string" ? p.thumbnail : undefined) ??
    undefined;

  const url = p?.url ?? p?.permalink ?? undefined;
  const media_type = p?.media_type ?? p?.type ?? undefined;

  return { id, slug: p?.slug ?? undefined, title, excerpt, cover, url, permalink: p?.permalink, media_type };
}

function baseUrl(req: Request) {
  // garante URL absoluta em serverless
  const host = process.env.VERCEL_URL || req.headers.get("host") || "localhost:3000";
  const proto = host.includes("localhost") ? "http" : "https";
  return ${proto}://System.Management.Automation.Internal.Host.InternalHost;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const limit = searchParams.get("limit") || "12";

  const url = new URL(baseUrl(req));
  url.pathname = "/api/instagram";
  if (id) url.searchParams.set("id", id);
  else url.searchParams.set("limit", limit);

  const r = await fetch(url.toString(), { cache: "no-store" });
  if (!r.ok) {
    return NextResponse.json({ posts: [], error: upstream  }, { status: 200 });
  }

  // detalhe direto (pass-through) quando id é usado
  if (id) {
    const one = await r.json();
    // protege contra null/empty
    const arr = Array.isArray(one) ? one : (one ? [one] : []);
    const norm = arr.length ? normalizeOne(arr[0]) : null;
    return NextResponse.json({ post: norm }, { status: 200 });
  }

  const data: Raw = await r.json();
  const list: any[] = Array.isArray(data?.data) ? data.data
                  : Array.isArray(data?.posts) ? data.posts
                  : Array.isArray(data) ? data
                  : [];

  const posts = list.map(normalizeOne).filter(p => p?.id);
  return NextResponse.json({ posts }, { status: 200 });
}
