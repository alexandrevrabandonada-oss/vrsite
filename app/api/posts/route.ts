import { NextResponse } from "next/server";
import path from "node:path";
import { promises as fs } from "node:fs";

export const revalidate = 0;

type AnyPost = {
  id?: string | number;
  pk?: string | number;
  code?: string;
  shortcode?: string;
  slug?: string;
  permalink?: string;
  title?: string;
  caption?: string;
  excerpt?: string;
  image?: string;
  [k: string]: any;
};

function normId(p: AnyPost): string | null {
  const cands = [p.shortcode, p.slug, p.id, p.pk, p.code].filter(Boolean) as (string | number)[];
  if (cands.length) return String(cands[0]);
  if (p.permalink) {
    const seg = p.permalink.split("/").filter(Boolean).pop();
    if (seg) return seg;
  }
  return null;
}

async function readFallback(): Promise<AnyPost[]> {
  const p = path.join(process.cwd(), "public", "data", "posts.json");
  try {
    const buf = await fs.readFile(p, "utf8");
    const json = JSON.parse(buf);
    const arr: AnyPost[] = Array.isArray(json) ? json : (Array.isArray(json?.posts) ? json.posts : []);
    return arr;
  } catch {
    // fallback mínimo para não quebrar a home
    return [
      { slug: "post-de-teste-1", title: "VR Abandonada — post de teste 1", excerpt: "Exemplo de post apenas para validar /api/posts.", image: "/images/placeholder.png" },
      { slug: "post-de-teste-2", title: "VR Abandonada — post de teste 2", excerpt: "Segundo exemplo de post para testes.", image: "/images/placeholder.png" }
    ];
  }
}

// (Opcional) tente IG se houver credenciais — mantenho simples/tolerante
async function fetchInstagram(limit: number): Promise<AnyPost[] | null> {
  try {
    const token = process.env.IG_TOKEN || process.env.INSTAGRAM_TOKEN || process.env.IG_ACCESS_TOKEN;
    const userId = process.env.IG_USER_ID || process.env.INSTAGRAM_USER_ID;
    if (!token || !userId) return null;

    const url = `https://graph.instagram.com/${userId}/media?fields=id,caption,permalink,thumbnail_url,media_url,media_type,username,timestamp&access_token=${token}&limit=${limit}`;
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) return null;
    const j = await r.json();
    const data = Array.isArray(j?.data) ? j.data : [];
    const posts: AnyPost[] = data.map((d: any) => ({
      id: d.id,
      code: d.id, // usar id como "code"
      permalink: d.permalink,
      title: d.caption?.slice(0, 80) || "Post",
      caption: d.caption,
      image: d.media_url || d.thumbnail_url
    }));
    return posts;
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  try {
    const u = new URL(req.url);
    const limit = Number(u.searchParams.get("limit") || "12");
    const idParam = u.searchParams.get("id");

    // LISTA
    if (!idParam) {
      let posts: AnyPost[] | null = await fetchInstagram(limit);
      if (!posts || posts.length === 0) posts = await readFallback();
      // limitar
      posts = posts.slice(0, Math.max(1, limit));
      const body = { posts };
      return new NextResponse(JSON.stringify(body), {
        status: 200,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
      });
    }

    // DETALHE
    const id = decodeURIComponent(idParam);
    const norm = (s: string) => s.toLowerCase().trim();

    let posts: AnyPost[] | null = await fetchInstagram(50);
    if (!posts || posts.length === 0) posts = await readFallback();

    let found = posts.find(p => {
      const n = normId(p);
      if (n && norm(n) === norm(id)) return true;
      if (p.slug && norm(String(p.slug)) === norm(id)) return true;
      if (p.code && norm(String(p.code)) === norm(id)) return true;
      if (p.shortcode && norm(String(p.shortcode)) === norm(id)) return true;
      if (p.permalink) {
        const seg = p.permalink.split("/").filter(Boolean).pop();
        if (seg && norm(seg) === norm(id)) return true;
      }
      return false;
    });

    if (!found) {
      return new NextResponse(JSON.stringify({ error: "not_found" }), {
        status: 404,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
      });
    }
    const body = { post: found };
    return new NextResponse(JSON.stringify(body), {
      status: 200,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
    });
  } catch (e: any) {
    return new NextResponse(JSON.stringify({ error: "internal_error", message: e?.message || String(e) }), {
      status: 500,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
    });
  }
}
