import { NextResponse } from "next/server";

/** Normaliza item do Instagram para o formato do site */
function mapItem(it: any) {
  const caption: string = it?.caption ?? "";
  const title =
    caption.split(/\r?\n/)[0]?.trim() ||
    (caption.slice(0, 80).trim() || "post");
  const thumb =
    it?.thumbnail_url || it?.media_url || it?.image || it?.thumbnail || "";
  const isVideo =
    (it?.media_type ?? it?.type ?? "").toString().toUpperCase() === "VIDEO";

  return {
    id: String(it?.id ?? it?.pk ?? ""),
    slug: String(it?.id ?? ""),
    title,
    excerpt: caption,
    image: thumb,
    video: isVideo ? (it?.media_url ?? it?.video_url ?? "") : "",
    type: isVideo ? "video" : "image",
    raw: it,
  };
}

// Monta a origem absoluta mesmo em serverless
function getOrigin(req: Request) {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "localhost:3000";
  const proto = req.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id") || searchParams.get("slug") || "";
    const limit = searchParams.get("limit") || "24";
    const origin = getOrigin(req);

    if (id) {
      // Detalhe: busca direta por ID
      const rOne = await fetch(`${origin}/api/instagram?id=${encodeURIComponent(id)}`, { cache: "no-store" });
      if (!rOne.ok) return NextResponse.json({ post: null, error: `upstream ${rOne.status}` }, { status: 200 });

      const oneData = await rOne.json();
      const rawOne = Array.isArray(oneData?.items) ? oneData.items[0] : (oneData?.item ?? oneData);
      const mapped = rawOne ? mapItem(rawOne) : null;
      return NextResponse.json({ post: mapped }, { status: 200 });
    }

    // Lista
    const r = await fetch(`${origin}/api/instagram?limit=${encodeURIComponent(limit)}`, { cache: "no-store" });
    if (!r.ok) return NextResponse.json({ posts: [], error: `upstream ${r.status}` }, { status: 200 });

    const data = await r.json();
    const arr: any[] = Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.posts)
      ? data.posts
      : Array.isArray(data)
      ? data
      : [];
    const mapped = arr.map(mapItem).filter((p: any) => p.id);

    return NextResponse.json({ posts: mapped }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json(
      { posts: [], error: String(e?.message || e) },
      { status: 200 }
    );
  }
}