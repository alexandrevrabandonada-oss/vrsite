import { NextResponse } from "next/server";
import { getBaseUrl } from "@/src/lib/http";

type IGItem = {
  id: string;
  caption?: string;
  media_url: string;
  thumbnail_url?: string;
  timestamp?: string;
};

export async function GET() {
  const base = getBaseUrl();
  const url = new URL(`${base}/api/posts?limit=6`);
  url.searchParams.set("limit", "50");

  let items: IGItem[] = [];
  try {
    const res = await fetch(url.toString(), { cache: "no-store" });
    const data = await res.json();
    items = Array.isArray(data?.items) ? data.items : [];
  } catch {}

  const feedTitle = "VR Abandonada – RSS";
  const feedLink = `${base}/rss.xml`;
  const siteLink = `${base}/posts`;

  const xmlItems = items.map((it) => {
    const link = `${base}/posts/${it.id}`;
    const title = (it.caption || "Post").replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const pubDate = it.timestamp ? new Date(it.timestamp).toUTCString() : new Date().toUTCString();
    const desc = `
      <![CDATA[
        <p>${(it.caption || "").replace(/</g,"&lt;")}</p>
        <p><a href="${link}">Ler no site</a></p>
        ${it.thumbnail_url || it.media_url ? `<img src="${it.thumbnail_url || it.media_url}" alt="${title}" />` : ""}
      ]]>`.trim();
    return `
      <item>
        <title>${title}</title>
        <link>${link}</link>
        <guid isPermaLink="false">${it.id}</guid>
        <pubDate>${pubDate}</pubDate>
        <description>${desc}</description>
      </item>`;
  }).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0">
    <channel>
      <title>${feedTitle}</title>
      <link>${siteLink}</link>
      <description>Feed atualizado diretamente do Instagram</description>
      <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
      <generator>VR Abandonada</generator>
      ${xmlItems}
    </channel>
  </rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300"
    }
  });
}
