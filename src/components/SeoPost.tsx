import { getBaseUrl } from "@/src/lib/http";

type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp?: string; // ISO
};

function firstSentence(text?: string, maxLen = 120) {
  if (!text) return undefined;
  const t = text.trim().replace(/\s+/g, " ");
  // corta na primeira pontuação forte
  const m = t.match(/(.+?[\.!\?])(\s|$)/);
  const s = m ? m[1] : t;
  return s.length > maxLen ? s.slice(0, maxLen) + "…" : s;
}

function trimText(text?: string, maxLen = 240) {
  if (!text) return undefined;
  const t = text.trim().replace(/\s+/g, " ");
  return t.length > maxLen ? t.slice(0, maxLen) + "…" : t;
}

function safeJSON(obj: any) {
  return JSON.stringify(obj).replace(/<\/script/gi, "<\\/script");
}

async function fetchPostById(id: string): Promise<IGItem | null> {
  const base = getBaseUrl();
  try {
    const res = await fetch(`${base}/api/instagram?id=${encodeURIComponent(id)}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    // endpoint aceita id único? fallback: buscar nos primeiros 24
    if (data?.item) return data.item as IGItem;
    if (Array.isArray(data?.items)) {
      const found = data.items.find((x: any) => String(x.id) === String(id));
      if (found) return found as IGItem;
    }
    // fallback extra: busca lista e filtra
    const res2 = await fetch(`${base}/api/instagram?limit=24`, { next: { revalidate: 60 } });
    if (res2.ok) {
      const d2 = await res2.json();
      if (Array.isArray(d2?.items)) {
        const f2 = d2.items.find((x: any) => String(x.id) === String(id));
        if (f2) return f2 as IGItem;
      }
    }
  } catch {}
  return null;
}

/**
 * Injeta JSON-LD por post:
 * - Article (headline = 1ª frase da legenda)
 * - SpeakableSpecification (para TTS/assistentes)
 * - BreadcrumbList (Home → Posts → Post)
 */
export default async function SeoPost({ id }: { id: string }) {
  const base = getBaseUrl();
  const canonical = `${base}/posts/${id}`;
  const item = await fetchPostById(id);

  const title = firstSentence(item?.caption) || "Publicação";
  const description = trimText(item?.caption, 220);
  const image = item?.media_type === "VIDEO" ? (item?.thumbnail_url || item?.media_url) : item?.media_url;

  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    "mainEntityOfPage": canonical,
    "headline": title,
    "description": description,
    "image": image ? [image] : undefined,
    "datePublished": item?.timestamp || undefined,
    "dateModified": item?.timestamp || undefined,
    "author": { "@type": "Organization", "name": "VR Abandonada", "url": base },
    "publisher": {
      "@type": "Organization",
      "name": "VR Abandonada",
      "logo": { "@type": "ImageObject", "url": `${base}/icons/icon-512x512.png` }
    }
  };

  const speakable = {
    "@context": "https://schema.org",
    "@type": "SpeakableSpecification",
    "cssSelector": [
      "h1.post-title",
      ".article-body"
    ],
    "xpath": [
      "//*[@class='post-title']",
      "//*[@class='article-body']"
    ]
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Início",
        "item": base
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Posts",
        "item": `${base}/posts`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": title || "Post",
        "item": canonical
      }
    ]
  };

  return (
    <>
      <link rel="canonical" href={canonical} />
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: safeJSON(article) }} />
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: safeJSON(speakable) }} />
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: safeJSON(breadcrumb) }} />
    </>
  );
}