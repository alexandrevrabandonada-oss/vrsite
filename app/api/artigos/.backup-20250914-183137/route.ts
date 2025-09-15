export const runtime = "edge";
export const dynamic = "force-dynamic";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function getOrigin(req: Request) {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "localhost:3000";
  const proto = req.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

function mapArticle(it: any) {
  const title = (it?.title ?? it?.name ?? "").toString() || "artigo";
  const baseId = (it?.slug ?? it?.id ?? it?.file ?? title).toString();
  const id = baseId || Math.random().toString(36).slice(2);
  const slug = (baseId || "")
    .toString()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase();
  return {
    id,
    slug: slug || id,
    title,
    excerpt: (it?.excerpt ?? it?.summary ?? it?.description ?? "").toString(),
    image: it?.image ?? it?.cover ?? "",
    raw: it,
  };
}

export async function GET(req: Request) {
  try {
    const u = new URL(req.url);
    const slug = u.searchParams.get("slug") || "";
    const origin = getOrigin(req);

    const r = await fetch(`${origin}/data/articles.json`, { cache: "no-store" });
    if (!r.ok) return json({ articles: [], error: `articles.json ${r.status}` });

    const data = await r.json();
    const arr: any[] = Array.isArray(data)
      ? data
      : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.articles)
      ? data.articles
      : [];

    if (slug) {
      const found = arr.find((it: any) => {
        const current = mapArticle(it);
        return current.slug === slug || current.id === slug;
      });
      return json({ article: found ? mapArticle(found) : null });
    }

    const mapped = arr.map(mapArticle);
    return json({ articles: mapped });
  } catch (e: any) {
    return json({ articles: [], error: String(e?.message || e) });
  }
}