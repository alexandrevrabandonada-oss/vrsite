import type { MetadataRoute } from "next";
import { getBaseUrl } from "@/src/lib/http";

export default function robots(): MetadataRoute.Robots {
  const base = getBaseUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/*", "/admin*", "/private*"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}