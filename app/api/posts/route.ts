import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";

const noStore = { "cache-control": "no-store" };
const ok = (b: any) => NextResponse.json(b, { status: 200, headers: noStore });

// Normalização para o shape que a UI espera
function pickImage(x: any) {
  return x?.media_url || x?.thumbnail_url || x?.image || x?.mediaUrl || null;
}
function toCard(x: any) {
  const cap = (x?.caption ?? "").toString();
  return {
    id: x?.id ?? x?.slug ?? null,
    title: cap ? cap.slice(0, 80) : (x?.title ?? "post"),
    excerpt: cap ? cap.slice(0, 160) : (x?.excerpt ?? ""),
    image: pickImage(x),
    raw: x,
  };
}
function toDetail(x: any) {
  const cap = (x?.caption ?? "").toString();
  return {
    id: x?.id ?? x?.slug ?? null,
    title: cap ? cap.slice(0, 80) : (x?.title ?? "post"),
    excerpt: cap ? cap.slice(0, 160) : (x?.excerpt ?? ""),
    image: pickImage(x),
    post: x,
  };
}

export async function GET(req: Request) {
  const u = new URL(req.url);
  const id = u.searchParams.get("id");
  const limit = u.searchParams.get("limit") ?? "12";
  const upstream = `${u.origin}/api/instagram`;
  const url = id ? `${upstream}?id=${encodeURIComponent(id)}`
                 : `${upstream}?limit=${encodeURIComponent(limit)}`;

  try {
    const r = await fetch(url, { cache: "no-store", headers: { accept: "application/json" } });
    if (!r.ok) return ok({ posts: [], error: `upstream ${r.status}` });

    const data = await r.json();

    if (id) {
      // /api/instagram?id=... → objeto único
      const obj = Array.isArray(data) ? data[0] : data;
      if (!obj) return ok({ post: null, error: "not-found" });
      return ok({ post: toDetail(obj) });
    }

    // /api/instagram?limit=... → items[] ou posts[]
    const arr = Array.isArray((data as any)?.items) ? (data as any).items
               : Array.isArray((data as any)?.posts) ? (data as any).posts
               : Array.isArray(data) ? data
               : [];
    const cards = arr.map(toCard);
    return ok({ posts: cards });
  } catch (e: any) {
    return ok({ posts: [], error: String(e?.message || e) });
  }
}