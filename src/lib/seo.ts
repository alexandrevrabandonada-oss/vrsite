type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp?: string;
  permalink?: string;
  username?: string;
};

export function firstSentence(text?: string, maxLen = 160) {
  const t = (text || "").replace(/\s+/g, " ").trim();
  if (!t) return "";
  const m = t.match(/^(.*?[\.\!\?])(\s|$)/);
  const s = (m?.[1] || t).trim();
  return s.length <= maxLen ? s : (s.slice(0, maxLen - 1) + "…");
}

export function buildMetaFromPost(post: IGItem, origin: string) {
  const title = firstSentence(post.caption || "") || "Post";
  const desc  = (post.caption || "").slice(0, 200) || title;
  const url   = `${origin}/posts/${post.id}`;

  const image = post.media_type === "VIDEO"
    ? (post.thumbnail_url || post.media_url)
    : post.media_url;

  const meta = {
    title,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: desc,
      url,
      siteName: "VR Abandonada",
      images: image ? [{ url: image, width: 1080, height: 1350 }] : [],
      type: post.media_type === "VIDEO" ? "video.other" : "article"
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: image ? [image] : []
    }
  };
  return meta;
}

export function buildJsonLd(post: IGItem, origin: string) {
  const title = firstSentence(post.caption || "") || "Post";
  const url   = `${origin}/posts/${post.id}`;
  const created = post.timestamp || new Date().toISOString();
  const image = post.media_type === "VIDEO"
    ? (post.thumbnail_url || post.media_url)
    : post.media_url;

  if (post.media_type === "VIDEO") {
    return {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: title,
      description: post.caption || title,
      thumbnailUrl: image ? [image] : [],
      contentUrl: post.media_url,
      uploadDate: created,
      url
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: post.caption || title,
    image: image ? [image] : [],
    datePublished: created,
    mainEntityOfPage: url
  };
}