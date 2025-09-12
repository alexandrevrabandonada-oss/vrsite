import { NextResponse } from "next/server";

type IGItem = {
  id: string;
  caption?: string | null;
  media_url?: string | null;
  thumbnail_url?: string | null;
  media_type?: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  username?: string | null;
  timestamp?: string | null;
  permalink?: string | null;
};

const MOCK: IGItem[] = [
  {
    id: "mock-1",
    caption: "VR Abandonada — post de teste 1",
    media_url: "/favicon.ico",
    thumbnail_url: "/favicon.ico",
    media_type: "IMAGE",
    username: "vrabandonada",
    timestamp: new Date().toISOString(),
    permalink: "#"
  },
  {
    id: "mock-2",
    caption: "VR Abandonada — post de teste 2",
    media_url: "/favicon.ico",
    thumbnail_url: "/favicon.ico",
    media_type: "IMAGE",
    username: "vrabandonada",
    timestamp: new Date().toISOString(),
    permalink: "#"
  }
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") || "12");
  const id = searchParams.get("id");

  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID;

  if (id) {
    try {
      if (token && userId) {
        const u = `https://graph.facebook.com/v19.0/${userId}/media?access_token=${token}&fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,username&limit=25`;
        const r = await fetch(u, { cache: "no-store" });
        if (r.ok) {
          const j = await r.json();
          const found = Array.isArray(j?.data) ? j.data.find((x: any) => String(x.id) === String(id)) : null;
          if (found) return NextResponse.json({ source: "graph", item: found });
        }
      }
    } catch {}
    const mock = MOCK.find(x => x.id === id) || MOCK[0];
    return NextResponse.json({ source: "file", item: mock });
  }

  try {
    if (token && userId) {
      const url = `https://graph.facebook.com/v19.0/${userId}/media?access_token=${token}&fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,username&limit=${limit}`;
      const resp = await fetch(url, { cache: "no-store" });
      if (resp.ok) {
        const data = await resp.json();
        const items = Array.isArray(data?.data) ? data.data : [];
        return NextResponse.json({ source: "graph", items });
      }
    }
  } catch {}

  return NextResponse.json({ source: "file", items: MOCK.slice(0, limit) });
}