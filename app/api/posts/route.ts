import { NextResponse } from "next/server";

// Normaliza um item IG para um "post" uniforme
function normalize(item: any) {
  const id = String(item?.id ?? item?.pk ?? "");
  const title = item?.title ?? item?.caption ?? "";
  const excerpt = item?.excerpt ?? (typeof title === "string" ? title.slice(0, 140) : "");
  const image = item?.image ?? item?.media_url ?? item?.thumbnail_url ?? "";
  const permalink = item?.permalink ?? item?.url ?? "";
  return { id, title, excerpt, cover: image, url: permalink, permalink, media_type: item?.media_type };
}

async function absoluteFetch(req: Request, path: string, init?: RequestInit) {
  // Resolve URL absoluta em serverless
  const host = process.env.VERCEL_URL || req.headers.get("host") || "localhost:3000";
  const proto = host.includes("localhost") ? "http" : "https";
  const url = `${proto}://${host}${path}`;
  return fetch(url, init);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const limit = Number(searchParams.get("limit") ?? "12") || 12;
  const wantId = searchParams.get("id") || searchParams.get("slug") || "";

  try {
    // 1) Busca da fonte canônica (nossa própria /api/instagram)
    const r = await absoluteFetch(req, `/api/instagram?limit=${encodeURIComponent(String(Math.max(limit, 12)))}`, { cache: "no-store" });
    const data: any = r.ok ? await r.json() : null;

    const arr: any[] =
      Array.isArray(data?.items) ? data.items :
      Array.isArray(data)        ? data :
      Array.isArray((data as any)?.posts) ? (data as any).posts : [];

    const posts = arr.map(normalize);

    if (wantId) {
      const found = posts.find(p =>
        String(p.id) === String(wantId) ||
        String(p.slug ?? "") === String(wantId)
      );
      if (found) {
        return NextResponse.json({ post: found }, { headers: { "Cache-Control": "no-store" } });
      }
      // Não achou no lote: tentar nova busca (se houver endpoint que suporte). Aqui retornamos 404 controlado.
      return NextResponse.json({ post: null, error: "not_found" }, { status: 404, headers: { "Cache-Control": "no-store" } });
    }

    // lista
    return NextResponse.json({ posts }, { headers: { "Cache-Control": "no-store" } });

  } catch (err: any) {
    // Fallback seguro: retorna array vazio para não quebrar a home
    return NextResponse.json({ posts: [], error: "upstream_error" }, { status: 200, headers: { "Cache-Control": "no-store" } });
  }
}
