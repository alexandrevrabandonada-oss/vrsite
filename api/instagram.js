// Vercel Serverless Function (Node 18+)
export default async function handler(req, res) {
  try {
    const { IG_USER_ID, IG_ACCESS_TOKEN, IG_LIMIT = "12" } = process.env;
    if (!IG_USER_ID || !IG_ACCESS_TOKEN) {
      return res.status(500).json({ error: "Faltam IG_USER_ID/IG_ACCESS_TOKEN no ambiente" });
    }

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    if (req.method === "OPTIONS") return res.status(204).end();

    const { after, id } = req.query;

    const FIELDS = [
      "id",
      "caption",
      "media_type",
      "media_url",
      "thumbnail_url",
      "permalink",
      "timestamp",
      "username"
    ].join(",");

    if (id) {
      const u = new URL(`https://graph.instagram.com/${encodeURIComponent(id)}`);
      u.searchParams.set("fields", FIELDS);
      u.searchParams.set("access_token", IG_ACCESS_TOKEN);

      const r = await fetch(u);
      if (!r.ok) throw new Error(`Instagram por ID falhou: ${r.status}`);
      const it = await r.json();

      const item = normalizeItem(it);
      res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=30");
      return res.status(200).json(item);
    }

    const u = new URL(`https://graph.instagram.com/${IG_USER_ID}/media`);
    u.searchParams.set("fields", FIELDS);
    u.searchParams.set("limit", IG_LIMIT);
    if (after) u.searchParams.set("after", after);
    u.searchParams.set("access_token", IG_ACCESS_TOKEN);

    const r = await fetch(u);
    if (!r.ok) throw new Error(`Instagram feed falhou: ${r.status}`);
    const j = await r.json();

    const items = Array.isArray(j.data) ? j.data.map(normalizeItem) : [];
    const pageInfo = {
      endCursor: j?.paging?.cursors?.after || null,
      hasNextPage: Boolean(j?.paging?.next)
    };

    res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=30");
    return res.status(200).json({ items, pageInfo });
  } catch (err) {
    return res.status(500).json({ error: String(err?.message || err) });
  }
}

function normalizeItem(x) {
  return {
    id: x.id,
    mediaType: x.media_type?.toLowerCase(),        // image|video|carousel_album
    permalink: x.permalink,
    caption: x.caption || "",
    accessibilityCaption: x.caption || "",
    mediaUrl: x.media_url,
    thumbnail: x.thumbnail_url || x.media_url,
    takenAt: x.timestamp,
    dimensions: null
  };
}
