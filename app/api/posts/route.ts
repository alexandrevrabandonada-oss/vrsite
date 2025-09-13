/* eslint-disable */
import { NextResponse, NextRequest } from "next/server";
import { headers } from "next/headers";
import { promises as fs } from "fs";
import path from "path";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type Post = Record<string, any>;

const slugify = (s?: string) =>
  !s ? null :
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
   .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").replace(/-{2,}/g,"-") || null;

const aliases = (p: Post) => {
  const set = new Set<string>();
  const add = (v?: any)=>{ if(v!==undefined&&v!==null) set.add(String(v).toLowerCase()); };
  add(p.id); add(p._id); add(p.slug); add(p.code); add(p.shortcode); add(p.pk);
  const link = p.permalink || p.url || p.link;
  if (typeof link === "string") {
    try{ const last = decodeURIComponent(link).split("/").filter(Boolean).pop(); if(last) add(last) }catch{}
  }
  const s1 = slugify(p.title); if (s1) add(s1);
  const s2 = slugify(p.caption || p.text || p.name); if (s2) add(s2);
  if (p.seo?.slug) add(p.seo.slug); if (p.meta?.slug) add(p.meta.slug);
  return Array.from(set);
};

async function readLocal(): Promise<Post[]>{
  const cand = [
    path.join(process.cwd(), "data", "posts.json"),
    path.join(process.cwd(), "public", "data", "posts.json"),
  ];
  for (const p of cand){
    try{
      const t = await fs.readFile(p, "utf8");
      const j = JSON.parse(t);
      if (Array.isArray(j)) return j as Post[];
      if (Array.isArray(j?.posts)) return j.posts as Post[];
    }catch{}
  }
  return [];
}

export async function GET(req: NextRequest){
  const url = new URL(req.url);
  const qid = (url.searchParams.get("id")||"").trim();
  const limit = url.searchParams.get("limit");
  const lim = limit ? Math.max(1, Math.min(100, parseInt(limit))) : undefined;

  // 1) tenta Instagram em /api/instagram
  try {
    const host = process.env.NEXT_PUBLIC_SITE_URL || `https://${headers().get("host")}`;
    const qs = qid ? `id=${encodeURIComponent(qid)}` : (lim ? `limit=${lim}` : "");
    const igUrl = `${host}/api/instagram${qs ? "?" + qs : ""}`;
    const r = await fetch(igUrl, { cache: "no-store" });
    if (r.ok) {
      const data = await r.json();
      if (data?.posts || data?.post) {
        return NextResponse.json(data, { headers: { "cache-control":"no-store" } });
      }
    }
  } catch {}

  // 2) fallback local
  const items = await readLocal();

  if (qid) {
    const q = qid.toLowerCase();
    let found: Post|undefined = items.find(p => aliases(p).includes(q));
    if (!found) {
      const asNum = Number(q); if(!Number.isNaN(asNum)) found = items.find(p=>Number(p.id)===asNum);
      if (!found){ const s = slugify(q); if (s) found = items.find(p=>aliases(p).includes(s)); }
    }
    if (!found) return NextResponse.json({error:"Post not found", id: qid}, { status:404, headers:{ "cache-control":"no-store" }});
    return NextResponse.json({post: found}, { headers:{ "cache-control":"no-store" }});
  }

  const out = typeof lim==="number" ? items.slice(0, lim) : items;
  return NextResponse.json({posts: out}, { headers:{ "cache-control":"no-store" }});
}
