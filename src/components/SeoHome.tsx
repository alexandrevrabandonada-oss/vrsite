import { getBaseUrl } from "@/src/lib/http";

/**
 * Server component que injeta JSON-LD na Home:
 * - WebSite
 * - Organization
 * - ItemList dos últimos posts (linkando para /posts/{id})
 */
export default async function SeoHome() {
  const base = getBaseUrl();

  // Tenta pegar os últimos 12 posts para montar um ItemList
  let items: Array<{ id: string; caption?: string; timestamp?: string }> = [];
  try {
    const res = await fetch(`${base}/api/instagram?limit=12`, { next: { revalidate: 300 } });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.items)) {
        items = data.items.map((it: any) => ({
          id: String(it.id),
          caption: typeof it.caption === "string" ? it.caption : undefined,
          timestamp: it.timestamp,
        }));
      }
    }
  } catch {
    // mantém vazio sem quebrar a página
  }

  // Helpers
  const trim = (s?: string, n: number = 80) => (s ? (s.length > n ? s.slice(0, n) + "…" : s) : undefined);

  // Website
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "url": base,
    "name": "VR Abandonada",
    "alternateName": ["VR Abandonada - Volta Redonda"].join(" | "),
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${base}/search?q={query}`,
      "query-input": "required name=query"
    }
  };

  // Organization
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "VR Abandonada",
    "url": base,
    "logo": `${base}/icons/icon-512x512.png`,
    "sameAs": [
      "https://www.instagram.com/vrabandonada/"
    ]
  };

  // ItemList (últimos posts)
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": items.map((it, idx) => ({
      "@type": "ListItem",
      "position": idx + 1,
      "url": `${base}/posts/${it.id}`,
      "name": trim(it.caption, 100)
    }))
  };

  // Escapar fechamento de script
  const safe = (obj: any) => JSON.stringify(obj).replace(/<\/script/gi, "<\\/script");

  return (
    <>
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: safe(website) }} />
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: safe(organization) }} />
      {items.length > 0 && (
        <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: safe(itemList) }} />
      )}
    </>
  );
}