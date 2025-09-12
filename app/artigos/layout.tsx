import type { Metadata } from "next";
import { getBaseUrl } from "@/src/lib/http";
import fs from "node:fs";
import path from "node:path";

export const metadata: Metadata = {
  title: "Artigos Científicos • VR Abandonada",
  description: "Acervo de PDFs e publicações acadêmicas relacionadas.",
  alternates: { canonical: "/artigos" },
  openGraph: { title: "Artigos Científicos • VR Abandonada", description: "Acervo público de PDFs.", url: "/artigos", type: "website" }
};

type Artigo = { slug: string; title: string; authors?: string[]; year?: number };

function readCatalog(): Artigo[] {
  try {
    const p = path.join(process.cwd(), "public", "data", "artigos.json");
    if (!fs.existsSync(p)) return [];
    const raw = fs.readFileSync(p, "utf8");
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

export default function ArtigosLayout({ children }: { children: React.ReactNode }) {
  const base = getBaseUrl();
  const items = readCatalog();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Artigos Científicos",
    url: `${base}/artigos`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${base}/artigos/${a.slug}`,
        name: a.title
      }))
    }
  };
  return (
    <>
      {children}
      {!!items.length && (
        <script type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
    </>
  );
}