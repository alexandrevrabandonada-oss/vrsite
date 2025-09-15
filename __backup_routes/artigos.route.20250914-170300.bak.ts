import { NextResponse } from "next/server";
import path from "path";
import { promises as fs } from "fs";

type Article = { slug?: string; title?: string; excerpt?: string; pdf?: string; image?: string; };

function toSlug(input: string): string {
  const s = (input || "")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-+|-+$)/g, "");
  return s || "artigo";
}

async function loadAll(): Promise<Article[]> {
  const file = path.join(process.cwd(), "public", "data", "articles.json");
  try {
    const raw = await fs.readFile(file, "utf8");
    const data = JSON.parse(raw);
    const arr = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
    return arr.map((a: any) => {
      const base = (a?.slug || a?.title || a?.pdf || "").toString();
      return { ...a, slug: a?.slug || toSlug(base) };
    });
  } catch { return []; }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const qSlug = searchParams.get("slug");
  const limit = Number(searchParams.get("limit") || "0");
  const items = await loadAll();

  if (qSlug) {
    const decoded = decodeURIComponent(qSlug);
    const canon = toSlug(decoded);
    const found =
      items.find(a => a.slug === decoded) ||
      items.find(a => a.slug === canon) ||
      items.find(a => toSlug(a.title || "") === canon) ||
      items.find(a => toSlug(a.pdf || "") === canon) || null;
    return NextResponse.json({ item: found }, { status: 200 });
  }

  const out = limit > 0 ? items.slice(0, limit) : items;
  return NextResponse.json({ items: out }, { status: 200 });
}
