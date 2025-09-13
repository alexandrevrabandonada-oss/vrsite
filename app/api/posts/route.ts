/* eslint-disable */
import { NextResponse, NextRequest } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export const dynamic = "force-dynamic";        // evita cache em Vercel
export const revalidate = 0;                   // idem

type Post = {
  id?: string | number;
  slug?: string;
  title?: string;
  excerpt?: string;
  image?: string;
  createdAt?: string;
  [key: string]: any;
};

async function readPosts(): Promise<Post[]> {
  const roots = [
    path.join(process.cwd(), "data", "posts.json"),
    path.join(process.cwd(), "public", "data", "posts.json"),
  ];
  for (const p of roots) {
    try {
      const buf = await fs.readFile(p, "utf8");
      const json = JSON.parse(buf);
      if (Array.isArray(json)) return json as Post[];
      if (Array.isArray((json as any).posts)) return (json as any).posts as Post[];
    } catch {}
  }
  return [];
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const limitStr = searchParams.get("limit");
    const limit = limitStr ? Math.max(1, Math.min(100, parseInt(limitStr))) : undefined;

    const all = await readPosts();

    if (id) {
      const found = all.find(p => String(p.id) === id || String(p.slug) === id);
      if (!found) {
        return new NextResponse(JSON.stringify({ error: "Post not found" }), {
          status: 404,
          headers: { "content-type": "application/json", "cache-control": "no-store" }
        });
      }
      return new NextResponse(JSON.stringify({ post: found }), {
        status: 200,
        headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }

    const posts = typeof limit === "number" ? all.slice(0, limit) : all;
    return new NextResponse(JSON.stringify({ posts }), {
      status: 200,
      headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
  } catch (e: any) {
    return new NextResponse(JSON.stringify({ error: e?.message || "Internal error" }), {
      status: 500,
      headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
  }
}
