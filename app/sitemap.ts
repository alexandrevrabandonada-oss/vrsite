import type { MetadataRoute } from "next";
import { getBaseUrl } from "@/src/lib/http";

type IGItem = { id: string; timestamp?: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getBaseUrl();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${base}/`,        changeFrequency: "daily",  priority: 1.0  },
    { url: `${base}/posts`,   changeFrequency: "daily",  priority: 0.8  },
  ];

  try {
    const res = await fetch(`${base}/api/instagram?limit=50`, { next: { revalidate: 300 } });
    if (!res.ok) return staticEntries;

    const data = await res.json();
    const items: IGItem[] = Array.isArray(data?.items) ? data.items : [];

    const postEntries: MetadataRoute.Sitemap = items.map((it) => ({
      url: `${base}/posts/${it.id}`,
      lastModified: it.timestamp ? new Date(it.timestamp) : new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    return [...staticEntries, ...postEntries];
  } catch {
    return staticEntries;
  }
}