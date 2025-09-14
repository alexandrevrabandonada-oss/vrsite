/* eslint-disable */
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type IgItem = {
  id: string;
  caption?: string;
  media_url?: string;
  media_type?: string;
  permalink?: string;
  timestamp?: string;
  thumbnail_url?: string;
  username?: string;
};

function mapItem(i: IgItem) {
  return {
    id: i.id,
    slug: i.id,                       // usamos o id como slug
    title: i.caption?.split("\n")[0]?.trim() ?? "Post",
    excerpt: (i.caption ?? "").trim(),
    image: i.media_url ?? i.thumbnail_url ?? "",
    type: i.media_type ?? "",
    url: i.permalink ?? "",
    date: i.timestamp ?? "",
    author: i.username ?? "instagram",
  };
}

function getOrigin(req: Request) {
  // Em serverless, req.headers tem apenas o host; escolhemos https exceto localhost
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || process.env.VERCEL_URL || "localhost:3000";
  const isLocal = host.includes("localhost") || host.startsWith("127.") || host.startsWith("10.") || host.startsWith("192.168.");
  const proto = isLocal ? "http" : "https";
  return `${proto}://${host}`;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const limitParam = searchParams.get("limit");
  const limit = Math.max(1, Math.min(50, Number(limitParam || "12") || 12));
  const origin = getOrigin(req);

  try {
    // Encaminhamos para nossa própria rota /api/instagram (já autenticada no seu projeto)
    const igURL = new URL(`${origin}/api/instagram`);
    if (id) igURL.searchParams.set("id", id);
    else igURL.searchParams.set("limit", String(limit));

    const res = await fetch(igURL.toString(), { cache: "no-store" });

    // Se o upstream falhar, devolvemos shape seguro
    if (!res.ok) {
      if (id) {
        return NextResponse.json({ post: null, error: `upstream ${res.status}` }, { status: 200 });
      }
      return NextResponse.json({ posts: [], error: `upstream ${res.status}` }, { status: 200 });
    }

    const data = await res.json();

    // Dois formatos possíveis da sua /api/instagram: {items:[...]} ou array direto
    const items: IgItem[] = Array.isArray(data)
      ? (data as IgItem[])
      : (Array.isArray(data.items) ? (data.items as IgItem[]) : []);

    if (id) {
      const found = items.find(x => x.id === id) || items[0] || null;
      return NextResponse.json({ post: found ? mapItem(found) : null }, { status: 200 });
    }

    const mapped = items.map(mapItem);
    return NextResponse.json({ posts: mapped }, { status: 200 });
  } catch (e: any) {
    // Nunca derrube a página: responda vazio
    if (id) {
      return NextResponse.json({ post: null, error: "exception" }, { status: 200 });
    }
    return NextResponse.json({ posts: [], error: "exception" }, { status: 200 });
  }
}