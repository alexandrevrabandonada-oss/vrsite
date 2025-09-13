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

const lastSegment = (url?: string) => {
  if (!url || typeof url !== "string") return null;
  try { return decodeURIComponent(url).split("/").filter(Boolean).pop() ?? null; } catch { return null; }
};

const aliases = (p: Post) => {
  const set = new Set<string>();
  const add = (v?: any)=>{ if(v!==undefined&&v!==null) set.add(String(v).toLowerCase()); };
  add(p.id); add(p._id); add(p.slug); add(p.code); add(p.shortcode); add(p.pk);
  const seg = lastSegment(p.permalink || p.url || p.link); if (seg) add(seg);
  const s1 = slugify(p.title); if (s1) add(s1);
  const s2 = slugify(p.caption || p.text || p.name); if (s2) add(s2);
  if (p.seo?.slug) add(p.seo.slug);
  if (p.meta?.slug) add(p.meta.slug);
  return Array.from(set);
};

async function readLocal(): Promise<Post[]>{
  const cand = [
    path.join(process.cwd(), "public", "data", "posts.json"),
    path.join(process.cwd(), "data", "posts.json"),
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

async function fetchIgList(limit: number | undefined){
  try {
    const host = process.env.NEXT_PUBLIC_SITE_URL || `https://${headers().get("host")}`;
    const qs = limit ? `?limit=${limit}` : "";
    const igUrl = `${host}/api/instagram${qs}`;
    const r = await fetch(igUrl, { cache: "no-store" });
    if (!r.ok) return [];
    const data = await r.json();
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.posts)) return data.posts;
    if (Array.isArray(data?.items)) return data.items;
  } catch {}
  return [];
}

export async function GET(req: NextRequest){
  const url = new URL(req.url);
  const qidRaw = (url.searchParams.get("id")||"").trim();
  const limitParam = url.searchParams.get("limit");
  const lim = limitParam ? Math.max(1, Math.min(100, parseInt(limitParam))) : undefined;

  // LISTA: primeiro tenta Instagram; se falhar, local
  if (!qidRaw) {
    const ig = await fetchIgList(lim ?? 24);
    if (ig.length) {
      return NextResponse.json({ posts: ig }, { headers: { "cache-control":"no-store" } });
    }
    const local = await readLocal();
    const out = typeof lim==="number" ? local.slice(0, lim) : local;
    return NextResponse.json({ posts: out }, { headers: { "cache-control":"no-store" } });
  }

  // DETALHE: tenta localizar no feed do Instagram (busca por várias chaves), depois fallback local
  const q = qidRaw.toLowerCase();
  const qSlug = slugify(qidRaw) || undefined;

  const universe = await fetchIgList(48); // o card clicado veio da lista recente
  let found: Post | undefined =
    universe.find(p => aliases(p).includes(q)) ||
    (qSlug ? universe.find(p => aliases(p).includes(qSlug)) : undefined) ||
    universe.find(p => String(p.id) === q) ||
    universe.find(p => Number.isFinite(Number(q)) && Number(p.id) === Number(q));

  if (!found) {
    const local = await readLocal();
    found =
      local.find(p => aliases(p).includes(q)) ||
      (qSlug ? local.find(p => aliases(p).includes(qSlug)) : undefined) ||
      local.find(p => String(p.id) === q) ||
      local.find(p => Number.isFinite(Number(q)) && Number(p.id) === Number(q));
  }

  if (!found) {
    return NextResponse.json({ error:"Post not found", id: qidRaw }, { status:404, headers:{ "cache-control":"no-store" }});
  }
  return NextResponse.json({ post: found }, { headers:{ "cache-control":"no-store" }});
}
