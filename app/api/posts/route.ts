import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";

function ok(body: any) {
  return NextResponse.json(body, { status: 200, headers: { "cache-control": "no-store" } });
}

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const id = searchParams.get("id");
  const limit = searchParams.get("limit") ?? "12";

  const upstream = `${origin}/api/instagram`;
  const url = id
    ? `${upstream}?id=${encodeURIComponent(id)}`
    : `${upstream}?limit=${encodeURIComponent(limit)}`;

  try {
    const r = await fetch(url, { cache: "no-store", headers: { accept: "application/json" } });
    if (!r.ok) return ok({ posts: [], error: "upstream " + r.status });
    const data = await r.json();

    if (id) return ok({ post: (data as any) });

    const items = Array.isArray((data as any)?.items)
      ? (data as any).items
      : Array.isArray((data as any)?.posts)
        ? (data as any).posts
        : [];
    return ok({ posts: items });
  } catch (e: any) {
    return ok({ posts: [], error: String(e?.message || e) });
  }
}